import { useEffect, useState } from "react";
import api from "../services/api";

// Browser-facing Jenkins URL (not the internal Docker address).
const JENKINS_BROWSER_URL = (
  import.meta.env.VITE_JENKINS_BROWSER_URL || "http://localhost:9090"
).replace(/\/+$/, "");

function getStatus(build) {
  if (build.building) return "running";
  switch (build.result) {
    case "SUCCESS": return "success";
    case "FAILURE": return "failed";
    case "UNSTABLE": return "unstable";
    case "ABORTED": return "aborted";
    case "NOT_BUILT": return "not built";
    default: return "unknown";
  }
}

function formatDuration(ms, building) {
  if (building) return "In progress";
  if (!Number.isFinite(ms) || ms < 0) return "Not available";
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
}

const statusStyles = {
  success: "bg-green-500/10 text-green-400",
  failed: "bg-red-500/10 text-red-400",
  running: "bg-blue-500/10 text-blue-400",
  unstable: "bg-yellow-500/10 text-yellow-400",
  aborted: "bg-slate-700 text-slate-300",
  "not built": "bg-slate-700 text-slate-300",
  unknown: "bg-slate-700 text-slate-300",
};

export default function BuildHistory() {
  const [builds, setBuilds] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedBuild, setSelectedBuild] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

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
          throw new Error("Invalid Jenkins API response");
        }

        setBuilds(data.builds.map((build) => ({
          id: `${data.name}-${build.number}`,
          buildNumber: build.number,
          pipeline: data.name,
          status: getStatus(build),
          timestamp: build.timestamp,
          duration: formatDuration(build.duration, build.building),
          consoleUrl: `${JENKINS_BROWSER_URL}/job/${encodeURIComponent(data.name)}/${build.number}/console`,
        })));
        setLastUpdated(new Date());
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err.response?.status === 401
          ? "Your session has expired. Please sign in again."
          : "Unable to load Jenkins builds. Retrying automatically.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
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

  const filteredBuilds = builds
    .filter(
      (build) =>
        statusFilter === "all" ||
        build.status === statusFilter
    )
    .filter((build) =>
      `${build.pipeline} ${build.buildNumber}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort(
      (a, b) =>
        new Date(b.timestamp) - new Date(a.timestamp)
    );

  const formatDate = (date) =>
    Number.isFinite(date) ? new Date(date).toLocaleString() : "Not available";

  return (
    <main className="p-6 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <header>
          <h1 className="text-3xl font-bold">
            Build History
          </h1>
          <p className="mt-2 text-slate-400">
            Monitor CI/CD build execution and view logs.
          </p>
          <p className="mt-2 text-xs text-cyan-400">
            Live Jenkins build history · Refreshes every 10 seconds after each request.
          </p>
          {lastUpdated && (
            <p className="mt-1 text-xs text-slate-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
          {loading && <p role="status" className="mt-2 text-sm text-slate-400">Loading Jenkins builds...</p>}
          {error && (
            <p role="alert" className="mt-2 text-sm text-red-400">
              {error} {lastUpdated && "Showing last retrieved results."}
            </p>
          )}
        </header>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Builds", value: builds.length },
            {
              label: "Successful",
              value: builds.filter(
                (b) => b.status === "success"
              ).length,
            },
            {
              label: "Failed",
              value: builds.filter(
                (b) => b.status === "failed"
              ).length,
            },
            {
              label: "Running",
              value: builds.filter(
                (b) => b.status === "running"
              ).length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">
                {stat.label}
              </p>
              <p className="mt-3 text-3xl font-bold text-cyan-400">
                {lastUpdated ? stat.value : "—"}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <input
            type="text"
            placeholder="Search pipeline or build number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 p-3 outline-none focus:border-cyan-500"
          />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="rounded-lg border border-slate-700 bg-slate-900 p-3 outline-none focus:border-cyan-500"
          >
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="running">Running</option>
            <option value="unstable">Unstable</option>
            <option value="aborted">Aborted</option>
            <option value="not built">Not built</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>

        {/* Build Table */}
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-5">
            <h2 className="text-xl font-semibold">
              Build Records ({lastUpdated ? filteredBuilds.length : "—"})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800 text-slate-300">
                <tr>
                  <th className="p-4">Build #</th>
                  <th className="p-4">Pipeline</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Started At</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBuilds.map((build) => (
                  <tr
                    key={build.id}
                    className="border-t border-slate-800"
                  >
                    <td className="p-4 font-semibold text-cyan-400">
                      #{build.buildNumber}
                    </td>

                    <td className="p-4">
                      {build.pipeline}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[build.status] ||
                          statusStyles.unknown
                        }`}
                      >
                        {build.status}
                      </span>
                    </td>

                    <td className="p-4 text-slate-400">
                      {formatDate(build.timestamp)}
                    </td>

                    <td className="p-4 text-slate-400">
                      {build.duration}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => setSelectedBuild(build)}
                        className="rounded-lg bg-cyan-500/10 px-3 py-2 font-medium text-cyan-400 hover:bg-cyan-500/20"
                      >
                        View Logs
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredBuilds.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-400"
                    >
                      {loading ? "Loading builds..." : !lastUpdated && error ? "Build history is unavailable." : "No matching build records found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Build Logs Viewer */}
        {selectedBuild && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setSelectedBuild(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="build-logs-title"
              className="w-full max-w-3xl rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2
                    id="build-logs-title"
                    className="text-xl font-bold"
                  >
                    Build #{selectedBuild.buildNumber} Logs
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    {selectedBuild.pipeline}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedBuild(null)}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-slate-300 hover:bg-slate-700"
                  aria-label="Close build logs"
                >
                  ×
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-5 text-sm text-slate-300">
                <p>Open the real console output in Jenkins. Jenkins may ask you to sign in.</p>
                <a
                  href={selectedBuild.consoleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block rounded-lg bg-cyan-500/10 px-4 py-2 font-medium text-cyan-400 hover:bg-cyan-500/20"
                >
                  Open Jenkins Console
                </a>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  onClick={() => setSelectedBuild(null)}
                  className="rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
