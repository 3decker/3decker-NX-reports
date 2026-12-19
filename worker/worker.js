// 3decker-NX reports: the app's "Send" button posts a report here, and this Worker opens it as an issue in 3decker/3decker-NX-reports,
// so a player needs no GitHub account. Paste this file into a Cloudflare Worker (see worker/README.md).
//
// Settings the Worker needs (Cloudflare: the Worker > Settings > Variables and Secrets / Bindings):
//   GITHUB_TOKEN  secret: a fine-grained GitHub token for 3decker/3decker-NX-reports only, permission "Issues: Read and write"
//   LIMITS        KV namespace binding (optional but recommended): counts reports per sender, so one phone cannot flood the repo
//
// What it accepts: POST /report with JSON {kind, title, report, what, log?}, header X-3decker-NX: 1. log (optional, from app 1.4.4): the part of
// the game's log the app cleaned (no file names, folders, keys or ids), posted as the issue's first comment. Nothing else is stored: the sender's
// address is only hashed (with today's date) to count, and the count expires the next day.

const REPO = "3decker/3decker-NX-reports";
const KINDS = ["crash", "build", "graphics", "performance", "works"];
const PER_DAY = 10;        // reports one sender may send a day
const ALL_PER_DAY = 300;   // reports everyone together may send a day

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/" && req.method === "GET") return json({ ok: true, service: "3decker-NX reports" });
    if (url.pathname !== "/report" || req.method !== "POST") return json({ error: "not found" }, 404);
    if (req.headers.get("X-3decker-NX") !== "1") return json({ error: "forbidden" }, 403);
    if (Number(req.headers.get("content-length") || 0) > 90000) return json({ error: "too big" }, 413);

    let d;
    try { d = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const kind = String(d.kind || "").toLowerCase();
    const title = String(d.title || "").replace(/[\r\n]+/g, " ").trim();
    const report = String(d.report || "");
    const what = String(d.what || "").trim();
    const log = String(d.log || "").trim();
    if (!KINDS.includes(kind)) return json({ error: "bad kind" }, 400);
    if (!title.startsWith("[") || title.length > 200) return json({ error: "bad title" }, 400);
    if (!report.startsWith("format: ") || report.length > 12000) return json({ error: "bad report" }, 400);
    if (what.length > 3000) return json({ error: "too long" }, 400);
    if (log.length > 60000) return json({ error: "log too long" }, 413);

    const limited = await overLimit(req, env);
    if (limited) return json({ error: "limit", message: limited }, 429);
    if (!env.GITHUB_TOKEN) return json({ error: "not set up" }, 503);

    // The same shape GitHub's form gives, so the weekly summary reads both alike
    const body = "### Datos del reporte (los llenó la app) / Report data (filled in by the app)\n\n```text\n" + report.replace(/```/g, "'''") + "\n```\n\n"
      + "### ¿Qué pasó? / What happened?\n\n" + (what ? quiet(what) : "_No response_") + "\n\n"
      + "---\n_Enviado desde la app, sin cuenta de GitHub. / Sent from the app, without a GitHub account._\n";

    const labels = log ? [kind, "automatico", "log"] : [kind, "automatico"];
    const gh = await github(env, `https://api.github.com/repos/${REPO}/issues`, { title: quiet(title), body, labels });
    if (!gh.ok) return json({ error: "github", status: gh.status }, 502);
    const issue = await gh.json();
    if (log) {   // the log as the first comment, folded, so the report stays short to read. If this fails the report is still there
      const c = "<details><summary>Log del juego (partes, limpiado por la app) / Game log (parts, cleaned by the app)</summary>\n\n```text\n"
        + quiet(log.replace(/```/g, "'''")) + "\n```\n</details>\n";
      await github(env, issue.url + "/comments", { body: c }).catch(() => null);
    }
    return json({ number: issue.number, url: issue.html_url });
  },
};

function github(env, url, payload) {
  return fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "3decker-NX-reports-worker",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

// No @mentions or #references pinging people from a report
function quiet(s) { return s.replace(/@(?=\w)/g, "@​").replace(/#(?=\d)/g, "#​"); }

function json(o, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
}

// Counts with the KV binding LIMITS when there is one; without it nothing is counted
async function overLimit(req, env) {
  if (!env.LIMITS) return null;
  const day = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const hash = await sha256(day + "|" + ip);
  const mine = `s:${day}:${hash}`, all = `all:${day}`;
  const [m, a] = await Promise.all([env.LIMITS.get(mine), env.LIMITS.get(all)]);
  if (Number(m || 0) >= PER_DAY) return "Too many reports from this phone today. Try again tomorrow.";
  if (Number(a || 0) >= ALL_PER_DAY) return "Too many reports today. Try again tomorrow, or use GitHub.";
  await Promise.all([
    env.LIMITS.put(mine, String(Number(m || 0) + 1), { expirationTtl: 172800 }),
    env.LIMITS.put(all, String(Number(a || 0) + 1), { expirationTtl: 172800 }),
  ]);
  return null;
}

async function sha256(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 24);
}
