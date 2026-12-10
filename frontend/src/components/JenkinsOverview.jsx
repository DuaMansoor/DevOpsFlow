import { useEffect, useState } from "react";
import api from "../services/api";

function getStatus(build) {
  if (build.building) return "Running";
  switch (build.result) {
    case "SUCCESS": return "Success";
    case "FAILURE": return "Failed";
    case "UNSTABLE": return "Unstable";
    case "ABORTED": return "Aborted";
    case "NOT_BUILT": return "Not built";
    default: return "Unknown";
  }
}

const statusColors = {
  Success: "text-green-400",
  Failed: "text-red-400",
  Running: "text-blue-400",
  Unstable: "text-yellow-400",
};

export default function JenkinsOverview() {
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let timer;

    async function loadBuilds() {
      try {
        const { data } = await api.get("/jenkins/builds", {
          signal: controller.signal,
          timeout: 15000,
        });
        if (controller.signal.aborted) return;
        if (typeof data.name !== "string" || !Array.isArray(data.builds)) {
          throw new Error("Invalid Jenkins response");
        }
        setSnapshot({
          name: data.name,
          builds: data.builds,
          updatedAt: Date.now(),
        });
        setError("");
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load Jenkins builds. Retrying automatically.");
        }
      } finally {
        if (!controller.signal.aborted) {
          timer = setTimeout(loadBuilds, 10000);
        }
      }
    }

    loadBuilds();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, []);

  const builds = snapshot?.builds ?? [];
  const successful = builds.filter((b) => getStatus(b) === "Success").length;
  const failed = builds.filter((b) => getStatus(b) === "Failed").length;
  const running = builds.filter((b) => b.building).length;
  const completed = builds.filter((b) => !b.building && b.result != null).length;
  const other = builds.length - successful - failed - running;
  const rate = completed ? (successful / completed) * 100 : null;
  const recent = [...builds].sort((a, b) => b.number - a.number).slice(0, 5);
  const cards = [
    { label: "Total Builds", value: builds.length, color: "text-cyan-400" },
    { label: "Successful Builds", value: successful, color: "text-green-400" },
    { label: "Failed Builds", value: failed, color: "text-red-400" },
    { label: "Running Builds", value: running, color: "text-blue-400" },
  ];

  return (
    <section className="mb-8 space-y-4" aria-labelledby="jenkins-overview-title">
      <div>
        <h3 id="jenkins-overview-title" className="text-xl font-semibold">
          Live Jenkins Build Overview
        </h3>
        <p className="mt-1 text-sm text-slate-400">
          {snapshot ? snapshot.name : "Jenkins CI/CD"} - refreshes every 10 seconds after each request.
        </p>
        {snapshot && (
          <p className="mt-1 text-xs text-slate-400">
            Last updated: {new Date(snapshot.updatedAt).toLocaleString()}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error} {snapshot && "Showing last successfully retrieved data."}
        </p>
      )}
      {!snapshot && !error && <p role="status" className="text-slate-400">Loading Jenkins builds...</p>}
      {snapshot && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <div key={card.label} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <p className="text-sm text-slate-400">{card.label}</p>
                <p className={`mt-3 text-3xl font-bold ${card.color}`}>{card.value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h4 className="font-semibold">Build Success Rate</h4>
            <p className="mt-2 text-3xl font-bold text-green-400">
              {rate === null ? "N/A" : `${rate.toFixed(1)}%`}
            </p>
            {rate !== null && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700" aria-hidden="true">
                <div className="h-full rounded-full bg-green-500" style={{ width: `${rate}%` }} />
              </div>
            )}
            <p className="mt-2 text-sm text-slate-400">
              {successful} successful / {completed} completed builds with a recorded result.
            </p>
            {other > 0 && <p className="mt-1 text-xs text-slate-400">Other build statuses: {other}</p>}
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h4 className="mb-4 text-lg font-semibold">Recent Jenkins Activity</h4>
            {recent.length === 0 ? (
              <p className="text-sm text-slate-400">No Jenkins builds returned.</p>
            ) : (
              <div className="space-y-3">
                {recent.map((build) => {
                  const status = getStatus(build);
                  return (
                    <div key={build.number} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
                      <div>
                        <p className="font-medium text-white">Build #{build.number}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {Number.isFinite(build.timestamp) ? new Date(build.timestamp).toLocaleString() : "Time unavailable"}
                        </p>
                      </div>
                      <span className={`text-sm font-semibold ${statusColors[status] || "text-slate-300"}`}>{status}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
