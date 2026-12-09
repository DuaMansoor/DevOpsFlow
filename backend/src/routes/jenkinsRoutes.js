
const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/builds", authMiddleware, async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    const jenkinsUrl = (
      process.env.JENKINS_URL ||
      "http://host.docker.internal:9090"
    ).replace(/\/+$/, "");

    const username = process.env.JENKINS_USERNAME;
    const token = process.env.JENKINS_API_TOKEN;

    const jobName =
      process.env.JENKINS_JOB || "DevOpsFlow-CICD";

    if (!username || !token) {
      return res.status(503).json({
        message: "Jenkins credentials are not configured.",
      });
    }

    const authorization = Buffer.from(
      `${username}:${token}`
    ).toString("base64");

    const apiUrl =
      `${jenkinsUrl}/job/${encodeURIComponent(jobName)}` +
      "/api/json?tree=name,builds[number,result,building,timestamp,duration]";

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${authorization}`,
        Accept: "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error("Jenkins API status:", response.status);

      return res.status(502).json({
        message: "Unable to retrieve Jenkins builds.",
      });
    }

    const data = await response.json();

    const builds = data.builds.map((build) => ({
      number: build.number,
      result: build.result,
      building: build.building,
      timestamp: build.timestamp,
      duration: build.duration,
    }));

    return res.json({
      name: data.name,
      builds,
    });
  } catch (error) {
    console.error("Jenkins integration request failed.");

    return res.status(502).json({
      message: "Unable to connect to Jenkins.",
    });
  }
});

module.exports = router;
