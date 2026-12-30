// 3decker-NX reports: the app's "Send" button posts a report here, and this Worker opens it as an issue in 3decker/3decker-NX-reports,
// so a player needs no GitHub account. Paste this file and help.js into a Cloudflare Worker (see worker/README.md).
// GET /help (also /ayuda, /ajuda): the help chat page (help.js); GET /compat (also /compatibilidad, /compatibilidade): the compatibility table
// built from the reports (compat.js); POST /ask: a question or an idea from it, opened as an issue labeled pregunta or idea, and chat.
// POST /other (app 1.6.2+): a report about a game run in another emulator, with its logs and pictures (otheremu.js).
// POST /ask also takes the app's Ask the developer (1.6.2+: a topic and the newest log, askdev.js) and answers a follow-up key: the owner's comments on a
// pregunta issue then reach the player in the app (/followup/check), who can reply (/followup).
// POST /request (app 1.6.4+): Request this game, one issue per title ID labeled pedido-juego with a count; GET /request/count?id= answers it (request.js).
// POST /report's continues (app 1.7.0+): the number of an earlier issue the report continues; the new one says "Continúa #N", is labeled continuacion,
// and #N gets one comment linking it (continues.js).
// POST /opinion (app 1.8.0+): 1 to 5 stars and a comment about the app, on one issue a week labeled opinion (opinion.js).
// POST /hit (app 1.8.0+ and the page 3decker.github.io/3decker-NX): totals a day of link shares and visits, in Analytics Engine, about nobody (hit.js).
// GET /community.tsv (app 1.7.0+): what players report per game, the app's community.tsv format (community.js), kept an hour.
//
// Settings the Worker needs (Cloudflare: the Worker > Settings > Variables and Secrets / Bindings):
//   GITHUB_TOKEN  secret: a fine-grained GitHub token for 3decker/3decker-NX-reports only, permission "Issues: Read and write"
//   LIMITS        KV namespace binding (optional but recommended): counts reports per sender, so one phone cannot flood the repo
//   THANKS        Durable Object binding, class ThanksBook, and THANKS_KEY, a secret (thanks.js): the count of installations
//   STATS         Analytics Engine binding, dataset nx_share (optional): the totals of /hit; without it they are not counted
//
// What it accepts: POST /report with JSON {kind, title, report, what, log?}, header X-3decker-NX: 1. log (optional, from app 1.4.4): the part of
// the game's log the app cleaned (no file names, folders, keys or ids), posted as the issue's first comment. What is kept
// besides the issue: README.md, "Qué guarda".
//
// Follow-up (from app 1.5.4): /report also answers a key, an HMAC of the issue number, that only the phone that sent it keeps. When the owner
// labels a report necesita-info and writes a comment, GET /followup?r=<n>.<key>,... (the app, at start) answers that comment, and the app shows it
// in a popup (from 1.8.0 also news, the label aviso: news.js); POST /followup {n, key, text, log?} posts the player's answer (and a cleaned log) as a comment, then swaps the label for respondido.
// Without the key nobody can answer for a report; the app sends only its own report numbers and keys, nothing else about the player.

import { helpPage, pickLang } from "./help.js";
import { compatPage } from "./compat.js";
import { otherReport, scrubLog, scrubNames, readJson } from "./otheremu.js";
import { sendMark, sentBefore, twinIssue, markLine, sent, forget } from "./twice.js";
import { ask, asksFor, ASK_LABEL, REPLY_HEADING } from "./askdev.js";
import { asksOf, newsFor, forgetList, NEWS_LABEL } from "./news.js";
import { requestGame, requestCount } from "./request.js";
import { communityPage } from "./community.js";
import { opinion } from "./opinion.js";
import { hit, hitOptions } from "./hit.js";
import { thanks, thanksStats, countPost } from "./thanks.js";
export { ThanksBook } from "./thanks.js";
import { tutorial, tutorialStats, tutorialOptions } from "./tutorial.js";
import { language, languageStats } from "./language.js";
import { reply, replyCheck } from "./reply.js";
import { grow } from "./grow.js";
import { closeDone } from "./closes.js";
import { answerOf, continuesOf, continuesLine, findEarlier, linkBoth } from "./continues.js";

const REPO = "3decker/3decker-NX-reports";
const KINDS = ["crash", "build", "graphics", "performance", "works"];
const PER_DAY = 30;        // posts of one kind one sender may send a day: a sender is an address, and many phones of one mobile network share it
const ALL_PER_DAY = 300;   // posts everyone together may send a day on one route (and all of them within DAY_WRITES)

export default {
  // every hour: the newest reports are added to what /compat and /community.tsv count (grow.js)
  async scheduled(event, env, ctx) { console.log("grow", JSON.stringify(await grow(env, REPO))); },
  async fetch(req, env, ctx) {
    try { return await route(req, env, ctx); }
    catch (e) {   // the app shows it as "could not be sent, try again" and keeps what the player wrote
      console.error("unexpected", e && e.stack || e);
      return json({ error: "unavailable", message: LATER }, 503);
    }
  },
};

async function route(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === "/" && req.method === "GET") return json({ ok: true, service: "3decker-NX reports" });
    if ((url.pathname === "/help" || url.pathname === "/ayuda" || url.pathname === "/ajuda") && req.method === "GET")
      return new Response(helpPage(url.pathname === "/ayuda" && !url.searchParams.get("lang") ? "es" : url.pathname === "/ajuda" && !url.searchParams.get("lang") ? "pt" : pickLang(req, url)),
        { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
    if ((url.pathname === "/compat" || url.pathname === "/compatibilidad" || url.pathname === "/compatibilidade") && req.method === "GET")
      return compatPage(req, env, ctx, url.pathname === "/compatibilidad" && !url.searchParams.get("lang") ? "es" : url.pathname === "/compatibilidade" && !url.searchParams.get("lang") ? "pt" : pickLang(req, url));
    if (url.pathname === "/ask" && req.method === "POST") return ask(req, env, REPO, { json, overLimit, plain, quiet, reportKey, github, ghGet, hmacHex, keySecret, keepContact, contactNote: CONTACT_NOTE });
    if (url.pathname === "/followup" && req.method === "GET") return followupGet(req, env, ctx, url.searchParams.get("r"));   // 1.5.4's apps
    if (url.pathname === "/followup/check" && req.method === "POST") {   // 1.5.5+: the keys in the body, not in a URL that logs keep
      const { d, error, status } = await readJson(req, 4000);
      if (error || !d) return json({ error: error || "bad json" }, status || 400);
      return followupGet(req, env, ctx, Array.isArray(d.r) ? d.r.join(",") : d.r, d.news === 1);   // news: 1.8.0+
    }
    if (url.pathname === "/followup" && req.method === "POST") return followupPost(req, env);
    // 1.6.2+: Report from another emulator, with logs and up to 3 pictures (otheremu.js; pictures go to the branch adjuntos)
    if (url.pathname === "/other" && req.method === "POST") return otherReport(req, env, REPO, { json, overLimit, plain, quiet, reportKey, ghGet, hmacHex, keySecret });
    // 1.6.4+: Request this game (request.js): one issue per title ID, a +1 and a count for each other phone; the count for the app's sheet
    if (url.pathname === "/request" && req.method === "POST") return requestGame(req, env, REPO, { json, overLimit, plain, quiet, github, ghGet, hmacHex, keySecret });
    if (url.pathname === "/request/count" && req.method === "GET") return requestCount(req, env, ctx, REPO, { json, overLimit, plain, quiet, github, ghGet, hmacHex, keySecret }, url);
    // 1.8.0+: how the app is going for a player, stars and a comment (opinion.js); it takes no KV write
    if (url.pathname === "/opinion" && req.method === "POST") return opinion(req, env, REPO, { json, plain, quiet, github, ghGet, hmacHex, keySecret });
    // 1.8.0+: a share or a visit of the app's link, one more in the day's total (hit.js)
    if (url.pathname === "/hit" && req.method === "OPTIONS") return hitOptions(req);
    if (url.pathname === "/hit" && req.method === "POST") return hit(req, env);
    // 1.8.3+: one thank-you for each installation, and the team's totals (thanks.js)
    if (url.pathname === "/thanks" && req.method === "POST") return thanks(req, env, { json, hmacHex, keySecret });
    if (url.pathname === "/thanks/stats" && req.method === "GET") return thanksStats(req, env, { json, hmacHex });
    // the tutorial page: did it help, and what to improve (tutorial.js)
    if (url.pathname === "/tutorial" && req.method === "OPTIONS") return tutorialOptions(req);
    if (url.pathname === "/tutorial" && req.method === "POST") return tutorial(req, env, { json, hmacHex, keySecret });
    if (url.pathname === "/tutorial/stats" && req.method === "GET") return tutorialStats(req, env, { json, hmacHex });
    // 1.9.1+: which language the app should speak next (language.js)
    if (url.pathname === "/language" && req.method === "POST") return language(req, env, { json, hmacHex, keySecret });
    if (url.pathname === "/language/stats" && req.method === "GET") return languageStats(req, env, { json, hmacHex });
    // 1.9.3+: the team's answers to a comment of an opinion or a thank-you, read by that player's app only (reply.js)
    if (url.pathname === "/reply/check" && req.method === "POST") return replyCheck(req, env, { json, hmacHex, keySecret });
    if (url.pathname === "/reply" && ["GET", "POST", "DELETE"].includes(req.method)) return reply(req, env, { json, hmacHex }, url);
    // 1.7.0+: the players' reports per game as the app's community.tsv (community.js), for Does my game work? once a day
    if (url.pathname === "/community.tsv" && req.method === "GET") return communityPage(req, env, ctx, REPO);
    if (url.pathname !== "/report" || req.method !== "POST") return json({ error: "not found" }, 404);
    if (req.headers.get("X-3decker-NX") !== "1") return json({ error: "forbidden" }, 403);
    const got = await readJson(req, 90000), d = got.d;
    if (got.error || !d) return json({ error: got.error || "bad json" }, got.status || 400);
    const kind = String(d.kind || "").toLowerCase();
    const title = scrubNames(String(d.title || "").replace(/[\r\n]+/g, " ").trim());
    const report = scrubNames(String(d.report || ""));   // its crash_line is a line of the log
    const what = scrubNames(String(d.what || "").trim());
    const log = scrubLog(String(d.log || "").trim());
    if (!KINDS.includes(kind)) return json({ error: "bad kind" }, 400);
    if (!title.startsWith("[") || title.length > 200) return json({ error: "bad title" }, 400);
    if (!report.startsWith("format: ") || report.length > 12000) return json({ error: "bad report" }, 400);
    if (what.length > 3000) return json({ error: "too long" }, 400);
    if (log.length > 60000) return json({ error: "log too long" }, 413);

    // the same report from the same phone again (a second tap, a repeated request): the first one's answer, nothing posted (twice.js)
    const h = { ghGet, reportKey, hmacHex, keySecret };
    const mark = await sendMark(req, env, "report", [kind, title, report, what, log, continuesOf(d)], h);
    const was = await sentBefore(mark);
    if (was) return json(was);
    const limited = await overLimit(req, env, "report", 2 + (/^contact: *\S/m.test(report) ? 1 : 0) + (continuesOf(d) ? 1 : 0));   // the writes it may take
    if (limited) { forget(mark); return json({ error: "limit", message: limited }, 429); }
    if (!env.GITHUB_TOKEN) { forget(mark); return json({ error: "not set up" }, 503); }

    const twin = await twinIssue(env, REPO, mark, h);
    if (twin) return json(twin);

    // 1.7.0+: the earlier report this one continues, only when it is an issue of this repository (not a pull request); else none
    const earlier = await findEarlier(env, REPO, continuesOf(d), { ghGet }).catch(() => null);
    let contact = "";   // a contact: line (the help chat's report form) is kept private, as /ask's
    const reportText = report.replace(/^contact: *(.*)$/m, (m, c) => { contact = c.trim(); return "contact: " + (contact ? "(privado / private)" : ""); });
    // The same shape GitHub's form gives, so the weekly summary reads both alike
    const body = (earlier ? continuesLine(earlier.number) + "\n\n" : "") + "### Datos del reporte (los llenó la app) / Report data (filled in by the app)\n\n```text\n" + reportText.replace(/```/g, "'''") + "\n```\n\n"
      + "### ¿Qué pasó? / What happened?\n\n" + (what ? plain(what) : "_No response_") + "\n\n"
      + "---\n_Enviado desde la app, sin cuenta de GitHub. / Sent from the app, without a GitHub account._\n";

    const labels = log ? [kind, "automatico", "log"] : [kind, "automatico"];
    const gh = await github(env, `https://api.github.com/repos/${REPO}/issues`, { title: quiet(title), body: body + markLine(mark), labels }).catch(e => { forget(mark); throw e; });
    if (!gh.ok) { forget(mark); return json({ error: "github", status: gh.status }, 502); }
    const issue = await gh.json();
    const more = [elsewhereLabel(reportText), soundLabel(reportText), answerOf(reportText)?.label].filter(Boolean);   // labels of their own, apart: if GitHub refuses them, the report is still there
    if (more.length) await github(env, issue.url + "/labels", { labels: more }).catch(() => null);
    if (earlier) await linkBoth(env, REPO, earlier, issue, { github }, answerOf(reportText)).catch(() => null);   // the label continuacion, and one link comment on #N
    if (log) {   // the log as the first comment, folded, so the report stays short to read. If this fails the report is still there
      const c = "<details><summary>Log del juego (partes, limpiado por la app) / Game log (parts, cleaned by the app)</summary>\n\n```text\n"
        + quiet(log.replace(/```/g, "'''")) + "\n```\n</details>\n";
      await github(env, issue.url + "/comments", { body: c }).catch(() => null);
    }
    await keepContact(env, issue.number, contact);
    await closeDone(env, issue, kind, more, { github });   // a [Works] report closes itself (closes.js)
    return json(sent(mark, { number: issue.number, url: issue.html_url, key: await reportKey(env, issue.number) }));
}

// The follow-up key of a report: an HMAC of its number with FOLLOWUP_SECRET (a Worker secret of its own, so a new GitHub token keeps the keys);
// keys made before that secret (from the GitHub token, 1.5.4's first reports) are still accepted
async function hmacHex(secret, msg, len) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const b = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, len);
}
function keySecret(env) { return env.FOLLOWUP_SECRET ? "followup2|" + env.FOLLOWUP_SECRET : "followup|" + (env.GITHUB_TOKEN || ""); }
async function reportKey(env, n) { return hmacHex(keySecret(env), String(n), 32); }

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function keyOk(env, n, key) {
  key = String(key || "");
  if (!/^[0-9a-f]{32}$/.test(key)) return false;
  if (same(await reportKey(env, n), key)) return true;
  return !!env.FOLLOWUP_SECRET && same(await hmacHex("followup|" + (env.GITHUB_TOKEN || ""), String(n), 32), key);
}

const DONE_LABEL = "respondido";
// The heading of an answer from the app (the old one stays known, for answers posted before 1.5.5's Worker)
const ANSWER_HEADING = "### Respuesta de quien reportó (desde la app) / Reporter's answer (from the app)";

// What the developer asks or tells about the phone's reports (news.js); 503 when it cannot be known now: the app asks again at its next start
async function followupGet(req, env, ctx, r, news = false) {
  if (req.headers.get("X-3decker-NX") !== "1") return json({ error: "forbidden" }, 403);
  if (!env.GITHUB_TOKEN) return json({ error: "not set up" }, 503);
  const pairs = String(r || "").split(",").slice(0, 30).map(p => p.split(".")).filter(p => /^\d{1,7}$/.test(p[0]));
  const mine = [];
  for (const [n, k] of pairs) if (await keyOk(env, n, k)) mine.push(Number(n));
  const asks = await asksOf(env, ctx, REPO, mine, news, { ghGet });
  return asks ? json({ asks }) : json({ error: "unavailable" }, 503);
}

async function followupPost(req, env) {
  if (req.headers.get("X-3decker-NX") !== "1") return json({ error: "forbidden" }, 403);
  const got = await readJson(req, 90000), d = got.d;
  if (got.error || !d) return json({ error: got.error || "bad json" }, got.status || 400);
  const n = Number(d.n), text = scrubNames(String(d.text || "").trim()), log = scrubLog(String(d.log || "").trim());
  if (!Number.isInteger(n) || n < 1) return json({ error: "bad number" }, 400);
  if (!(await keyOk(env, n, d.key))) return json({ error: "forbidden" }, 403);
  if (text.length > 3000) return json({ error: "too long" }, 400);
  if (log.length > 60000) return json({ error: "log too long" }, 413);
  if (!text && !log) return json({ error: "empty" }, 400);
  if (!env.GITHUB_TOKEN) return json({ error: "not set up" }, 503);
  const is = await ghGet(env, `https://api.github.com/repos/${REPO}/issues/${n}`);
  if (!is.ok) return json({ error: "github", status: is.status }, 502);
  const i = await is.json();
  const asked = asksFor(i) === "question" ? "question" : (i.labels || []).some(l => l.name === ASK_LABEL) ? "report" : newsFor(i) ? "news" : null;   // a report's: open or closed, as before
  if (!asked) return json({ error: "not asked" }, 409);
  const limited = await overLimit(req, env, "followup");
  if (limited) return json({ error: "limit", message: limited }, 429);
  let body = (asked === "question" ? REPLY_HEADING : ANSWER_HEADING) + "\n\n" + (text ? plain(text) : "_Solo el registro / Log only_") + "\n";
  if (log) body += "\n<details><summary>Log del juego (limpiado por la app) / Game log (cleaned by the app)</summary>\n\n```text\n" + quiet(log.replace(/```/g, "'''")) + "\n```\n</details>\n";
  const c = await github(env, `https://api.github.com/repos/${REPO}/issues/${n}/comments`, { body });
  if (!c.ok) return json({ error: "github", status: c.status }, 502);
  if (asked === "question") {   // the asker replied: marked respondido, and a closed question opened again so the owner sees it among the open ones
    await github(env, `https://api.github.com/repos/${REPO}/issues/${n}/labels`, { labels: log ? [DONE_LABEL, "log"] : [DONE_LABEL] }).catch(() => null);
    if (i.state === "closed") await github(env, `https://api.github.com/repos/${REPO}/issues/${n}`, { state: "open" }, "PATCH").catch(() => null);
    await forgetList();
    return json({ ok: true });
  }
  for (const label of [ASK_LABEL, NEWS_LABEL].filter(x => (i.labels || []).some(l => l.name === x)))
    for (let t = 0; t < 2; t++) {   // the question must end here, or the player's app asks it again
      const r = await ghReq(env, "DELETE", `https://api.github.com/repos/${REPO}/issues/${n}/labels/${label}`).catch(() => null);
      if (r && (r.ok || r.status === 404)) break;
    }
  await github(env, `https://api.github.com/repos/${REPO}/issues/${n}/labels`, { labels: log ? [DONE_LABEL, "log"] : [DONE_LABEL] }).catch(() => null);
  if (asked === "news" && i.state === "closed")   // "it still happens" on a closed report: open again, so it is among the open ones
    await github(env, `https://api.github.com/repos/${REPO}/issues/${n}`, { state: "open" }, "PATCH").catch(() => null);
  await forgetList();
  return json({ ok: true });
}

function ghGet(env, url) { return ghReq(env, "GET", url); }
function ghReq(env, method, url) {
  return fetch(url, { method, headers: { "Authorization": `Bearer ${env.GITHUB_TOKEN}`, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "3decker-NX-reports-worker" } });
}

function github(env, url, payload, method = "POST") {
  return fetch(url, {
    method,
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

// A player's own words in an issue: shown as typed, not as markdown or HTML (no images, links, raw tags, or headings that look like the app's sections)
function plain(s) { return quiet(String(s).replace(/[\\`*_\[\]<>|~!]/g, "\\$&").replace(/^(\s*)([#>+-])/gm, "$1\\$2").replace(/^(\s*\d+)\./gm, "$1\\.")); }
// A player's contact (email, Facebook, @) stays out of the public issue: kept in the LIMITS namespace under contact/<issue> for a year (Cloudflare's dashboard)
async function keepContact(env, n, contact) {
  if (!contact || !env.LIMITS) return;
  await env.LIMITS.put("contact/" + n, contact.slice(0, 160), { expirationTtl: 31536000 }).catch(() => null);
}
const CONTACT_NOTE = "_guardado en privado (KV contact/<número>) / kept private (KV contact/<number>)_";
// No @mentions or #references pinging people from a report
function quiet(s) { return s.replace(/@(?=\w)/g, "@​").replace(/#(?=\d)/g, "#​"); }

function json(o, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
}

// Counts with the KV binding LIMITS when there is one; without it nothing is counted. Cloudflare's free plan allows 1,000 KV writes a day, and past them every
// write fails, so all the routes share one budget: day:<date> = {w: writes used today, <pool>: posts of each route}. A post costs cost writes: this count, the
// sender's, and what its route keeps besides (a contact, a link's count, a requested game's two). The routes other than /report stop at OTHERS_WRITES, so
// questions or answers always leave 500 writes, 250 reports, of the day. An IPv6 sender is counted by its /64 (one phone has many addresses in it); the address is kept only as
// an HMAC with the Worker's secret, which cannot be reversed by trying every address.
// Answers null, or why not: the route answers 429, which every app version shows as "too many today, try again tomorrow". A count that cannot be read or
// written is a no too (it was an exception, so an error 500 for everyone).
const DAY_WRITES = 900, OTHERS_WRITES = 400;
const LATER = "Reports cannot be taken right now. Try again later, or use GitHub.";
const here = new WeakMap();   // KV answers with counts up to a minute old: this copy of the Worker's own counts, so a burst does not slip through

async function overLimit(req, env, pool = "report", cost = 2) {
  const kv = env.LIMITS;
  if (!kv && !env.THANKS) return null;
  const day = new Date().toISOString().slice(0, 10);
  let ip = req.headers.get("CF-Connecting-IP") || "unknown";
  if (ip.includes(":")) ip = ip.split(":").slice(0, 4).join(":") + "::/64";
  const hash = await hmacHex(keySecret(env) + "|ip", day + "|" + ip, 24);
  if (env.THANKS) try {   // counted in the Durable Object, which has room for many more posts than KV (thanks.js countPost); KV's count stays for when it cannot answer
    const full = await countPost(env, { day, who: hash, pool, perSender: PER_DAY });
    return full === "sender" ? "Too many reports from this phone today. Try again tomorrow." : full ? "Too many reports today. Try again tomorrow, or use GitHub." : null;
  } catch (e) { console.error("count", e && e.message || e); }
  if (!kv) return null;
  const mine = `s:${pool === "report" ? "" : pool + ":"}${day}:${hash}`, all = `day:${day}`;
  let m, a;
  try { [m, a] = await Promise.all([kv.get(mine), kv.get(all)]); } catch { return LATER; }
  let own = here.get(kv);
  if (!own || own.day !== day) here.set(kv, own = { day, sent: new Map(), all: {} });
  const sent = Math.max(Number(m) || 0, own.sent.get(mine) || 0);
  let used = {};
  try { used = JSON.parse(a || "{}") || {}; } catch { /* not ours: counted from here */ }
  for (const k of new Set([...Object.keys(used), ...Object.keys(own.all)])) used[k] = Math.max(Number(used[k]) || 0, own.all[k] || 0);
  if (sent >= PER_DAY) return "Too many reports from this phone today. Try again tomorrow.";
  if ((used[pool] || 0) >= ALL_PER_DAY || (used.w || 0) + cost > (pool === "report" ? DAY_WRITES : OTHERS_WRITES))
    return "Too many reports today. Try again tomorrow, or use GitHub.";
  used.w = (used.w || 0) + cost;
  used[pool] = (used[pool] || 0) + 1;
  own.all = used;
  own.sent.set(mine, sent + 1);
  const keep = (k, v) => kv.put(k, v, { expirationTtl: 172800 }).then(() => true, () => false);
  // the shared count may fail when two posts fall in the same second (KV takes one write a second for a key): the next one carries it
  const [ok] = await Promise.all([keep(mine, String(sent + 1)), keep(all, JSON.stringify(used))]);
  if (ok) return null;
  await new Promise(r => setTimeout(r, 1100));   // the same phone twice in a second
  return await keep(mine, String(sent + 1)) ? null : LATER;
}

// The report's works_elsewhere line (app 1.5.5+: "Yes, in another emulator[ <version>][, <n> fps]", "No, it does not work in another emulator either",
// "I did not try"; apps before it named an app there, which counts as a yes) as a label, or null for none and for "I did not try"
export function elsewhereLabel(report) {
  const m = /^works_elsewhere: *(.+)$/m.exec(String(report || ""));
  if (!m) return null;
  const v = m[1].trim().toLowerCase();
  if (!v || v.startsWith("i did not try")) return null;
  if (/^no\b/.test(v)) return "no-funciona-en-otro-emulador";
  return "funciona-en-otro-emulador";
}

// The report's problem line (app 1.8.0+, "The sound is wrong"): such a report is of the kind performance, which every reader of the reports knows, with this label besides
export function soundLabel(report) { return /^problem: *sound$/m.test(String(report || "")) ? "sonido" : null; }
