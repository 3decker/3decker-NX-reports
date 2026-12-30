// The reports /compat and /community.tsv count: the older ones already reduced in snapshot.js (a module deployed with the Worker: no fetch, nothing to go
// missing, and it is not parsed on each request), and the newer ones from GitHub's list of issues, at most PAGES pages of 100. Reports the pages do not
// reach are never left out in silence: gap says how many, and both outputs and the header X-Reports-Missing carry it.
// snapshot.js is written by snapshot-make.mjs (3decker-NX: tools/release/reports_snapshot.py).

import { SNAPSHOT } from "./snapshot.js";

export const PAGES = 8;   // what the 794 reports of 2026-12-24 took; more would cost more CPU than the page did then

// { reports: read(issue) of each newer issue, newest first; newest: the highest number; left: how many more fit before some are missed; gap: null or {from, to, count} }
export async function readReports(env, repo, read, to = SNAPSHOT.to) {
  const reports = [];
  let newest = to, last = Infinity, end = false;   // last: the lowest number read
  for (let page = 1; page <= PAGES && !end; page++) {
    const r = await fetch(`https://api.github.com/repos/${repo}/issues?state=all&per_page=100&page=${page}`, {
      headers: { "Authorization": `Bearer ${env.GITHUB_TOKEN}`, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "3decker-NX-reports-worker" },
    });
    if (!r.ok) throw new Error(`github ${r.status}`);
    const list = await r.json();
    for (const it of list) {
      if (it.number <= to) { end = true; break; }
      if (it.number >= last) continue;   // a report sent between two pages moves the list by one: counted once
      last = it.number;
      if (last > newest) newest = last;
      const p = read(it); if (p) reports.push(p);
    }
    if (list.length < 100 || last === to + 1) end = true;
  }
  return { reports, newest, to, left: to + PAGES * 100 - newest, gap: end ? null : { from: to + 1, to: last - 1, count: last - 1 - to } };
}

// What the timer kept after snapshot.js (grow.js): { to, from: the snapshot.to they follow, rows: [{ n: issue, c: row for /compat or null, m: row for /community.tsv or null }] }. Without it, or
// when KV does not answer, the pages go on from snapshot.js alone; strict: that throws instead
export const KEY = "snap:rows";
export async function kept(env, strict = false) {
  const none = { to: SNAPSHOT.to, rows: [] };
  try {
    const k = env.LIMITS ? await env.LIMITS.get(KEY, "json") : null;
    if (!k || !(k.to > SNAPSHOT.to) || !(k.from <= SNAPSHOT.to) || !Array.isArray(k.rows)) return none;   // from: with an older snapshot.js put back, the reports between are in neither
    return { to: k.to, rows: k.rows.filter(r => r.n > SNAPSHOT.to) };
  } catch (e) { if (strict) throw e; return none; }
}

export function stateHeaders(s) {
  return s ? { "X-Reports-Snapshot": String(s.to), "X-Reports-Left": String(s.left), "X-Reports-Missing": String(s.gap ? s.gap.count : 0) } : {};
}

export function fromRow(fields, row) { const o = {}; for (let i = 0; i < fields.length; i++) o[fields[i]] = row[i]; return o; }
