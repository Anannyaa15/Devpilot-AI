export type Project = {
  id: string;
  name: string;
  repo: string;
  language: string;
  health: number;
  files: number;
  favorite: boolean;
  status: "active" | "analyzing" | "archived";
  updated: string;
};

export const projects: Project[] = [
  {
    id: "p1",
    name: "Atlas Payments",
    repo: "acme/atlas-payments",
    language: "TypeScript",
    health: 92,
    files: 1284,
    favorite: true,
    status: "active",
    updated: "12 min ago",
  },
  {
    id: "p2",
    name: "Nimbus Dashboard",
    repo: "acme/nimbus-web",
    language: "React",
    health: 78,
    files: 642,
    favorite: false,
    status: "analyzing",
    updated: "1 h ago",
  },
  {
    id: "p3",
    name: "Orbit API",
    repo: "acme/orbit-api",
    language: "Node.js",
    health: 85,
    files: 913,
    favorite: true,
    status: "active",
    updated: "yesterday",
  },
  {
    id: "p4",
    name: "Legacy Billing",
    repo: "acme/billing-legacy",
    language: "Java",
    health: 54,
    files: 2310,
    favorite: false,
    status: "archived",
    updated: "3 weeks ago",
  },
];

export const conversations = [
  { id: "c1", title: "Explain the authentication flow", project: "Atlas Payments", when: "8 min ago" },
  { id: "c2", title: "Find security issues in the API layer", project: "Orbit API", when: "42 min ago" },
  { id: "c3", title: "How is state managed across the app?", project: "Nimbus Dashboard", when: "2 h ago" },
  { id: "c4", title: "Generate tests for checkout service", project: "Atlas Payments", when: "yesterday" },
];

export const imports = [
  { id: "i1", repo: "acme/atlas-payments", branch: "main", files: 1284, state: "Indexed" },
  { id: "i2", repo: "acme/nimbus-web", branch: "develop", files: 642, state: "Analyzing" },
  { id: "i3", repo: "acme/orbit-api", branch: "main", files: 913, state: "Indexed" },
];

export const suggestions = [
  { id: "s1", text: "Extract duplicated validation logic in 4 checkout handlers", impact: "Maintainability" },
  { id: "s2", text: "Add input sanitisation to /api/webhooks/stripe", impact: "Security" },
  { id: "s3", text: "Memoise the transaction table — 38 re-renders per keystroke", impact: "Performance" },
];

export const activity = [
  { id: "a1", text: "Repository acme/orbit-api finished indexing", when: "6 min ago" },
  { id: "a2", text: "AI review posted on PR #482", when: "34 min ago" },
  { id: "a3", text: "Maya invited to Atlas Payments", when: "1 h ago" },
  { id: "a4", text: "Bug scan detected 3 new high-severity issues", when: "3 h ago" },
];

export const scores = [
  { label: "Health", value: 92 },
  { label: "Security", value: 74 },
  { label: "Maintainability", value: 81 },
  { label: "Complexity", value: 66 },
  { label: "Performance", value: 88 },
];

export const bugs = [
  { id: "b1", title: "Possible null dereference on session.user", file: "src/api/session.ts:42", severity: "high" },
  { id: "b2", title: "Unsanitised query interpolation (SQL injection)", file: "src/db/reports.ts:118", severity: "critical" },
  { id: "b3", title: "Unused variable `retryCount`", file: "src/lib/queue.ts:12", severity: "low" },
  { id: "b4", title: "Missing cleanup in interval effect (memory leak)", file: "src/hooks/usePoll.ts:27", severity: "medium" },
  { id: "b5", title: "Unescaped HTML rendered from user input (XSS)", file: "src/views/Comment.tsx:56", severity: "critical" },
  { id: "b6", title: "Race condition on concurrent invoice writes", file: "src/services/invoice.ts:203", severity: "high" },
];

export const pullRequests = [
  { id: "pr1", title: "feat: multi-currency checkout", number: 482, author: "maya", state: "Review ready", score: 8.6 },
  { id: "pr2", title: "refactor: extract billing gateway", number: 479, author: "leo", state: "Changes requested", score: 6.2 },
  { id: "pr3", title: "fix: webhook retry backoff", number: 476, author: "sam", state: "Approved", score: 9.1 },
];

export const files = [
  { path: "src/api/auth.ts", loc: 214 },
  { path: "src/api/session.ts", loc: 96 },
  { path: "src/db/reports.ts", loc: 188 },
  { path: "src/services/invoice.ts", loc: 341 },
  { path: "src/views/Comment.tsx", loc: 74 },
];

export const sampleCode = `import { sign } from "jsonwebtoken";
import { compare } from "bcryptjs";
import { findUserByEmail } from "../db/users";

// Issues an access token for a verified credential pair.
export async function login(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) throw new HttpError(401, "Invalid credentials");

  const ok = await compare(password, user.passwordHash);
  if (!ok) throw new HttpError(401, "Invalid credentials");

  return sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: "15m",
  });
}`;

export const testSuites = [
  { id: "t1", name: "auth.login — unit", cases: 14, coverage: 96 },
  { id: "t2", name: "invoice.service — integration", cases: 22, coverage: 84 },
  { id: "t3", name: "/api/webhooks — API", cases: 9, coverage: 71 },
];

export const docs = [
  { id: "d1", title: "README", note: "Overview, badges, quick start" },
  { id: "d2", title: "Installation", note: "Local setup and env vars" },
  { id: "d3", title: "Architecture", note: "Layers, data flow, boundaries" },
  { id: "d4", title: "API Reference", note: "38 endpoints, typed payloads" },
  { id: "d5", title: "Database Schema", note: "11 tables, relations, indexes" },
  { id: "d6", title: "Deployment Guide", note: "Containers, migrations, rollout" },
];
