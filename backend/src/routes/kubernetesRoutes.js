const express = require("express");
const https = require("node:https");
const tls = require("node:tls");
const { readFile } = require("node:fs/promises");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

async function kubernetesRequest(path) {
  const configFile =
    process.env.KUBERNETES_CONFIG_FILE ||
    "/run/devopsflow-kubernetes/config.json";

  const config = JSON.parse(
    await readFile(configFile, "utf8")
  );

  return new Promise((resolve, reject) => {
    const url = new URL(path, config.url);

    if (url.protocol !== "https:") {
      reject(new Error("HTTPS is required"));
      return;
    }

    const request = https.get(
      url,
      {
        ca: Buffer.from(config.ca, "base64"),
        rejectUnauthorized: true,

        checkServerIdentity: (_, cert) =>
          tls.checkServerIdentity("127.0.0.1", cert),

        headers: {
          Authorization: `Bearer ${config.token}`,
          Accept: "application/json",
        },
      },
      (response) => {
        let body = "";

        response.on("data", (chunk) => {
          body += chunk;
        });

        response.on("error", reject);

        response.on("end", () => {
          if (response.statusCode !== 200) {
            reject(
              new Error(`Kubernetes HTTP ${response.statusCode}`)
            );
            return;
          }

          try {
            resolve(JSON.parse(body));
          } catch (error) {
            reject(error);
          }
        });
      }
    );

    request.setTimeout(10000, () => {
      request.destroy(new Error("Kubernetes request timed out"));
    });

    request.on("error", reject);
  });
}

router.get("/overview", authMiddleware, async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    const selector = "?labelSelector=app%3Ddevopsflow-demo";

    const [podData, deploymentData, serviceData] =
      await Promise.all([
        kubernetesRequest(
          "/api/v1/namespaces/default/pods" + selector
        ),
        kubernetesRequest(
          "/apis/apps/v1/namespaces/default/deployments"
        ),
        kubernetesRequest(
          "/api/v1/namespaces/default/services"
        ),
      ]);

    const pods = podData.items.map((pod) => ({
      name: pod.metadata.name,
      status: pod.status.phase,
      node: pod.spec.nodeName,
      createdAt: pod.metadata.creationTimestamp,

      ready:
        pod.status.conditions?.some(
          (condition) =>
            condition.type === "Ready" &&
            condition.status === "True"
        ) || false,

      restarts:
        pod.status.containerStatuses?.reduce(
          (total, container) =>
            total + container.restartCount,
          0
        ) || 0,
    }));

    const deployments = deploymentData.items
      .filter(
        (item) => item.metadata.name === "devopsflow-demo"
      )
      .map((item) => ({
        name: item.metadata.name,
        desiredReplicas: item.spec.replicas ?? 0,
        readyReplicas: item.status.readyReplicas ?? 0,
        availableReplicas: item.status.availableReplicas ?? 0,
        image: item.spec.template.spec.containers[0].image,
      }));

    const services = serviceData.items
      .filter(
        (item) =>
          item.metadata.name === "devopsflow-demo-service"
      )
      .map((item) => ({
        name: item.metadata.name,
        type: item.spec.type,
        clusterIP: item.spec.clusterIP,
        ports: item.spec.ports,
      }));

    res.json({
      cluster: "minikube",
      namespace: "default",
      status: "Connected",
      totalPods: pods.length,
      runningPods: pods.filter(
        (pod) => pod.status === "Running"
      ).length,
      readyPods: pods.filter((pod) => pod.ready).length,
      pods,
      deployments,
      services,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Kubernetes API error:", error.message);

    res.status(503).json({
      status: "Disconnected",
      message: "Unable to retrieve Kubernetes information.",
    });
  }
});

module.exports = router;