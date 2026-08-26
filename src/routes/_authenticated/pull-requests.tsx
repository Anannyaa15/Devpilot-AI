import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "../../components/AppShell";
import { pullRequests } from "../../lib/devpilot-data";

export const Route = createFileRoute("/_authenticated/pull-requests")({
  head: () => ({
    meta: [
      { title: "Pull Requests — DevPilot AI" },
      {
        name: "description",
        content: "AI pull request review covering readability, performance, security, naming and architecture.",
      },
      { property: "og:title", content: "Pull Requests — DevPilot AI" },
      { property: "og:description", content: "Automated senior-level code review on every PR." },
    ],
  }),
  component: PullRequestsPage,
});

const dimensions = [
  ["Readability", 8.8],
  ["Performance", 7.4],
  ["Security", 6.1],
  ["Naming", 9.2],
  ["Architecture", 8.0],
] as const;

function PullRequestsPage() {
  return (
    <AppShell title="Pull Requests" subtitle="Every PR gets a structured review before a human looks at it.">
      <div className="dp-cols-2-1">
        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Open pull requests</h3>
            <button className="dp-btn dp-btn-sm">Upload diff</button>
          </div>
          <div className="dp-list">
            {pullRequests.map((pr) => (
              <div key={pr.id} className="dp-row">
                <div>
                  <div className="dp-row-title">
                    #{pr.number} {pr.title}
                  </div>
                  <div className="dp-row-sub">@{pr.author}</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className="dp-tag">{pr.score}/10</span>
                  <span
                    className={`dp-tag ${
                      pr.state === "Approved"
                        ? "dp-tag-green"
                        : pr.state === "Changes requested"
                          ? "dp-tag-red"
                          : "dp-tag-blue"
                    }`}
                  >
                    {pr.state}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <hr className="dp-divider" />

          <h3 style={{ fontSize: 14.5, marginBottom: 12 }}>Review of #482 — multi-currency checkout</h3>
          <div className="dp-list">
            {[
              "Rounding uses floating point in `convert()` — switch to integer minor units.",
              "`applyRate` mutates the input order object; return a copy instead.",
              "Missing authorisation check on POST /orders/:id/currency.",
              "Naming: `tmp2` in checkout.ts:88 hides a tax total.",
            ].map((t) => (
              <div key={t} className="dp-row">
                <div className="dp-row-title" style={{ whiteSpace: "normal" }}>
                  {t}
                </div>
                <button className="dp-btn dp-btn-sm">Fix</button>
              </div>
            ))}
          </div>
        </section>

        <section className="dp-glass dp-panel">
          <div className="dp-panel-head">
            <h3>Review scorecard</h3>
          </div>
          <div className="dp-list">
            {dimensions.map(([label, value]) => (
              <div key={label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                  <span className="dp-muted">{label}</span>
                  <span>{value}</span>
                </div>
                <div className="dp-meter">
                  <span style={{ width: `${value * 10}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
