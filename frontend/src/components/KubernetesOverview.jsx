
import { useEffect, useState } from "react";
import api from "../services/api";

export default function KubernetesOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let timer;

    async function loadKubernetes() {
      try {
        const response = await api.get(
          "/kubernetes/overview",
          { timeout: 15000 }
        );

        if (active) {
          setData(response.data);
          setError("");
        }
      } catch {
        if (active) {
          setError("Unable to connect to Kubernetes.");
          setData(null);
        }
      } finally {
        if (active) {
          timer = setTimeout(loadKubernetes, 10000);
        }
      }
    }

    loadKubernetes();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const cardStyle = {
    padding: "20px",
    border: "1px solid #334155",
    borderRadius: "12px",
    background: "#111827",
    color: "#e2e8f0",
  };

  const tableStyle = {
    width: "100%",
    textAlign: "left",
    borderCollapse: "collapse",
  };

  const cellStyle = {
    padding: "12px",
    borderBottom: "1px solid #334155",
  };

  const desired = data?.deployments.reduce(
    (total, d) => total + d.desiredReplicas, 0
  ) ?? 0;

  const ready = data?.deployments.reduce(
    (total, d) => total + d.readyReplicas, 0
  ) ?? 0;

  const cards = data ? [
    { label: "Running Pods", value: data.runningPods },
    { label: "Ready Replicas", value: `${ready}/${desired}` },
    { label: "Deployments", value: data.deployments.length },
    { label: "Services", value: data.services.length },
  ] : [];

  return (
    <section style={{ margin: "24px 0" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "16px",
      }}>
        <h2>Kubernetes Overview</h2>

        <span style={{
          color: error ? "#f87171" : data ? "#4ade80" : "inherit",
          fontWeight: "bold",
        }}>
          {error ? "● Disconnected" :
            data ? "● Connected" : "Connecting..."}
        </span>
      </div>

      {error && <p style={{ color: "#f87171" }}>{error}</p>}

      {!data && !error && <p>Loading Kubernetes data...</p>}

      {data && (
        <>
          <p>
            Cluster: {data.cluster} | Namespace: {data.namespace}
          </p>

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "16px",
            margin: "16px 0",
          }}>
            {cards.map((card) => (
              <div key={card.label} style={cardStyle}>
                <p>{card.label}</p>
                <h2 style={{ color: "#22d3ee" }}>
                  {card.value}
                </h2>
              </div>
            ))}
          </div>

          <div style={{
            ...cardStyle,
            marginBottom: "16px",
            overflowX: "auto",
          }}>
            <h3>Kubernetes Pods</h3>

            <table style={tableStyle}>
              <thead>
                <tr>
                  {["Pod Name", "Status", "Ready", "Restarts", "Node"]
                    .map((heading) => (
                      <th key={heading} style={cellStyle}>
                        {heading}
                      </th>
                    ))}
                </tr>
              </thead>

              <tbody>
                {data.pods.map((pod) => (
                  <tr key={pod.name}>
                    <td style={cellStyle}>{pod.name}</td>
                    <td style={{
                      ...cellStyle,
                      color: pod.status === "Running"
                        ? "#4ade80" : "#fbbf24",
                    }}>
                      {pod.status}
                    </td>
                    <td style={cellStyle}>
                      {pod.ready ? "Yes" : "No"}
                    </td>
                    <td style={cellStyle}>{pod.restarts}</td>
                    <td style={cellStyle}>{pod.node}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data.pods.length === 0 && <p>No pods found.</p>}
          </div>

          <div style={{
            ...cardStyle,
            marginBottom: "16px",
          }}>
            <h3>Kubernetes Deployments</h3>

            {data.deployments.map((deployment) => (
              <div key={deployment.name} style={{
                borderBottom: "1px solid #334155",
                padding: "12px 0",
              }}>
                <strong>{deployment.name}</strong>
                <p>Image: {deployment.image}</p>
                <p>
                  Ready Replicas: {deployment.readyReplicas}/
                  {deployment.desiredReplicas}
                </p>
                <p>
                  Available Replicas: {deployment.availableReplicas}
                </p>
              </div>
            ))}
          </div>

          <div style={cardStyle}>
            <h3>Kubernetes Services</h3>

            {data.services.map((service) => (
              <div key={service.name}>
                <strong>{service.name}</strong>
                <p>Type: {service.type}</p>
                <p>Cluster IP: {service.clusterIP}</p>

                {service.ports.map((port, index) => (
                  <p key={index}>
                    Port: {port.port} |
                    NodePort: {port.nodePort ?? "N/A"}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <p style={{
            fontSize: "12px",
            opacity: 0.7,
            marginTop: "12px",
          }}>
            Last updated: {new Date(data.updatedAt).toLocaleString()}
            {" | "}Auto-refresh: every 10 seconds
          </p>
        </>
      )}
    </section>
  );
}
