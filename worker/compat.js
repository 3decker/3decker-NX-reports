// GET /compat (also /compatibilidad, /compatibilidade): a compatibility table built from the reports the app sent (issues of this repo labeled
// works, performance, graphics, crash, build), read from GitHub and kept an hour in Cloudflare's cache, so it follows new reports by itself.
// Only the report data the app fills in is used: game and title id, GPU, stars, average fps, app version and category. No phone model, driver
// or text the player wrote appears. Below it, each game's history from the app's history.json (history.js), the same text the app's game page shows.

import { UPSTREAM } from "./upstream.js";
import { historyByGame, fetchHistory, kindName, statusName } from "./history.js";

const CATS = ["works", "performance", "graphics", "crash", "build"];

const T = {
  es: {
    title: "Compatibilidad de juegos", sub: "Hecha sola con los reportes que manda la app. Se actualiza cada hora.",
    game: "Juego", status: "Estado", reports: "Reportes", gpus: "GPUs donde funciona", fps: "FPS medio", last: "Última versión",
    s_works: "Funciona", s_mixed: "Funciona con problemas", s_issues: "Problemas", s_unknown: "Sin datos",
    cat: { works: "funciona", performance: "lento", graphics: "gráficos", crash: "se cierra", build: "no compila" },
    games: (n, r) => `${n} juegos, ${r} reportes`, foot: "¿Tu juego no está? Pruébalo y usa «Reportar este juego» en la app.", none: "Aún no hay reportes.",
    err: "No se pudieron leer los reportes ahora mismo. Prueba en unos minutos.",
    up: "Probado por la comunidad en otros emuladores", upsub: "Juegos que 3decker-NX trae y que otros emuladores con el mismo motor corrieron en un dispositivo. Es una buena señal, no una prueba en 3decker-NX: nuestras versiones cambian drivers y GPUs. Si lo pruebas aquí, repórtalo.",
    else_yes: n => `${n} dice${n === 1 ? "" : "n"} que funciona en otro emulador`, else_no: n => `${n} dice${n === 1 ? "" : "n"} que tampoco funciona en otro emulador`,
    device: "Dispositivo", note: "Resultado (en inglés, de su fuente)", u_works: "Funciona", u_mixed: "Funciona con problemas", u_issues: "Aún no se puede jugar",
    h: "Lo que se ha trabajado en cada juego", hsub: "Lo mismo que muestra la página del juego en la app, de las notas de cada versión. «En prueba»: aún no se probó en un teléfono; si lo pruebas, repórtalo.",
    hlink: "Lo que se ha trabajado", hn: n => `${n} cambio${n === 1 ? "" : "s"}`,
  },
  en: {
    title: "Game compatibility", sub: "Built by itself from the reports the app sends. Updated every hour.",
    game: "Game", status: "Status", reports: "Reports", gpus: "GPUs where it works", fps: "Avg FPS", last: "Latest version",
    s_works: "Works", s_mixed: "Works with issues", s_issues: "Issues", s_unknown: "No data",
    cat: { works: "works", performance: "slow", graphics: "graphics", crash: "crashes", build: "won't build" },
    games: (n, r) => `${n} games, ${r} reports`, foot: "Your game is missing? Try it and use “Report this game” in the app.", none: "No reports yet.",
    err: "The reports could not be read right now. Try again in a few minutes.",
    up: "Tested by the community in other emulators", upsub: "Games 3decker-NX ships that other emulators on the same engine ran on a device. A good sign, not a test in 3decker-NX: our builds differ in drivers and GPUs. If you try it here, report it.",
    else_yes: n => `${n} say${n === 1 ? "s" : ""} it works in another emulator`, else_no: n => `${n} say${n === 1 ? "s" : ""} it does not work in another emulator either`,
    device: "Device", note: "Result (from its source)", u_works: "Works", u_mixed: "Works with issues", u_issues: "Not playable yet",
    h: "What was worked on in each game", hsub: "The same the game's page shows in the app, from each version's notes. “Being tested”: not tried on a phone yet; if you try it, report it.",
    hlink: "What was worked on", hn: n => `${n} change${n === 1 ? "" : "s"}`,
  },
  pt: {
    title: "Compatibilidade de jogos", sub: "Feita sozinha com os relatórios que o app envia. Atualizada a cada hora.",
    game: "Jogo", status: "Estado", reports: "Relatórios", gpus: "GPUs onde funciona", fps: "FPS médio", last: "Última versão",
    s_works: "Funciona", s_mixed: "Funciona com problemas", s_issues: "Problemas", s_unknown: "Sem dados",
    cat: { works: "funciona", performance: "lento", graphics: "gráficos", crash: "fecha", build: "não compila" },
    games: (n, r) => `${n} jogos, ${r} relatórios`, foot: "Seu jogo não está aqui? Teste e use «Reportar este jogo» no app.", none: "Ainda não há relatórios.",
    err: "Não foi possível ler os relatórios agora. Tente em alguns minutos.",
    up: "Testado pela comunidade em outros emuladores", upsub: "Jogos que o 3decker-NX traz e que outros emuladores com o mesmo motor rodaram num dispositivo. É um bom sinal, não um teste no 3decker-NX: nossas versões mudam drivers e GPUs. Se testar aqui, envie um relatório.",
    else_yes: n => `${n} diz${n === 1 ? "" : "em"} que funciona em outro emulador`, else_no: n => `${n} diz${n === 1 ? "" : "em"} que também não funciona em outro emulador`,
    device: "Dispositivo", note: "Resultado (em inglês, da fonte)", u_works: "Funciona", u_mixed: "Funciona com problemas", u_issues: "Ainda não jogável",
    h: "O que foi trabalhado em cada jogo", hsub: "O mesmo que a página do jogo mostra no app, das notas de cada versão. «Em teste»: ainda não testado num celular; se testar, envie um relatório.",
    hlink: "O que foi trabalhado", hn: n => `${n} mudança${n === 1 ? "" : "s"}`,
  },
};

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

// The "key: value" lines of the report's text block
export function parseReport(body) {
  const m = /```text\n([\s\S]*?)```/.exec(body || "");
  if (!m) return null;
  const f = {};
  for (const line of m[1].split("\n")) { const i = line.indexOf(": "); if (i > 0) f[line.slice(0, i).trim()] = line.slice(i + 2).trim(); }
  const g = /^(.*) \(([0-9A-Fa-f]{16})\)$/.exec(f.game || "");
  if (!g || !CATS.includes(f.category) || /^0+$/.test(g[2])) return null;   // (title id 0: the app's test reports)
  const app = /3decker-NX (\d+(?:\.\d+)+)/.exec(f.app || "");
  return {
    name: g[1], tid: g[2].toUpperCase(), cat: f.category, gpu: (f.gpu || "").slice(0, 60),
    rating: Number(f.rating) || 0, fps: Number(f.fps_avg) || 0, app: app ? app[1] : "", elsewhere: elsewhere(f.works_elsewhere),
  };
}

// works_elsewhere (app 1.5.5+: "Yes, in another emulator…", "No, it does not work in another emulator either", "I did not try"; before it an app's name,
// which counts as a yes): "yes", "no" or "" (none, or not tried)
export function elsewhere(v) {
  const s = String(v || "").trim().toLowerCase();
  if (!s || s.startsWith("i did not try")) return "";
  return /^no\b/.test(s) ? "no" : "yes";
}

function verCmp(a, b) {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
}

export function buildTable(reports) {
  const games = new Map();
  for (const r of reports) {
    let g = games.get(r.tid);
    if (!g) games.set(r.tid, g = { name: r.name, tid: r.tid, n: 0, cats: {}, gpus: new Set(), fps: [], last: "", lastCat: {}, elseYes: 0, elseNo: 0 });
    g.n++; g.cats[r.cat] = (g.cats[r.cat] || 0) + 1;
    if (r.elsewhere === "yes") g.elseYes++; else if (r.elsewhere === "no") g.elseNo++;
    if (r.cat === "works" && r.gpu) g.gpus.add(r.gpu);
    if ((r.cat === "works" || r.cat === "performance") && r.fps > 0) g.fps.push(r.fps);
    if (r.app && (!g.last || verCmp(r.app, g.last) > 0)) g.last = r.app;
    if (r.app && (!g.lastCat[r.cat] || verCmp(r.app, g.lastCat[r.cat]) > 0)) g.lastCat[r.cat] = r.app;
  }
  for (const g of games.values()) {
    const good = g.cats.works || 0, bad = (g.cats.crash || 0) + (g.cats.build || 0), meh = (g.cats.performance || 0) + (g.cats.graphics || 0);
    g.status = good && !bad && !meh ? "s_works" : good ? "s_mixed" : bad || meh ? "s_issues" : "s_unknown";
    g.avg = g.fps.length ? Math.round(g.fps.reduce((a, b) => a + b, 0) / g.fps.length) : 0;
  }
  const order = { s_works: 0, s_mixed: 1, s_issues: 2, s_unknown: 3 };
  return [...games.values()].sort((a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name));
}

async function fetchReports(env) {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://api.github.com/repos/3decker/3decker-NX-reports/issues?state=all&per_page=100&page=${page}`, {
      headers: { "Authorization": `Bearer ${env.GITHUB_TOKEN}`, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "3decker-NX-reports-worker" },
    });
    if (!r.ok) throw new Error(`github ${r.status}`);
    const list = await r.json();
    for (const it of list) {
      if (it.pull_request) continue;
      const labels = (it.labels || []).map(l => l.name);
      if (labels.includes("invalid") || labels.includes("duplicate")) continue;
      const p = parseReport(it.body); if (p) out.push(p);
    }
    if (list.length < 100) break;
  }
  return out;
}

export function compatHtml(lang, rows, failed, hist = []) {
  const t = T[lang] || T.en;
  const has = new Set(hist.map(h => h.tid));
  const nrep = rows.reduce((a, g) => a + g.n, 0);
  const color = { s_works: "#2ea043", s_mixed: "#d29922", s_issues: "#da3633", s_unknown: "#8b949e" };
  const body = failed ? `<p class="note">${esc(t.err)}</p>` : !rows.length ? `<p class="note">${esc(t.none)}</p>` : `
<p class="sum">${esc(t.games(rows.length, nrep))}</p>
<input id="q" type="search" placeholder="🔎 ${esc(t.game)}…" oninput="f(this.value)">
<table><thead><tr><th>${esc(t.game)}</th><th>${esc(t.status)}</th><th>${esc(t.reports)}</th><th>${esc(t.gpus)}</th><th>${esc(t.fps)}</th><th>${esc(t.last)}</th></tr></thead><tbody>
${rows.map(g => `<tr data-n="${esc(g.name.toLowerCase())}"><td data-l="${esc(t.game)}"><b>${esc(g.name)}</b><br><small>${esc(g.tid)}</small>${has.has(g.tid) ? `<br><small><a href="#h-${esc(g.tid)}">${esc(t.hlink)}</a></small>` : ""}</td>`
  + `<td data-l="${esc(t.status)}"><span class="st" style="background:${color[g.status]}">${esc(t[g.status])}</span></td>`
  + `<td data-l="${esc(t.reports)}">${CATS.filter(c => g.cats[c]).map(c => `${g.cats[c]} ${esc(t.cat[c])}${c !== "works" && g.lastCat[c] ? ` <small>(${esc(g.lastCat[c])})</small>` : ""}`).join("<br>")}`
  + `${g.elseYes ? `<br><small>${esc(t.else_yes(g.elseYes))}</small>` : ""}${g.elseNo ? `<br><small>${esc(t.else_no(g.elseNo))}</small>` : ""}</td>`
  + `<td data-l="${esc(t.gpus)}">${[...g.gpus].map(esc).join(", ") || "—"}</td><td data-l="${esc(t.fps)}">${g.avg || "—"}</td><td data-l="${esc(t.last)}">${esc(g.last || "—")}</td></tr>`).join("\n")}
</tbody></table>`;
  const hs = !hist.length ? "" : `<h2>${esc(t.h)}</h2><p class="sub">${esc(t.hsub)}</p>
${hist.map(h => `<details id="h-${esc(h.tid)}" data-n="${esc((h.name + " " + h.tid).toLowerCase())}"><summary><b>${esc(h.name)}</b> <small>${esc(h.console)} · ${esc(t.hn(h.items.length))} · ${esc(h.items[0].version)}</small></summary><ul>`
  + h.items.map(i => `<li><small>${esc(i.version)}${i.date && i.date !== "-" ? ` (${esc(i.date)})` : ""} · ${esc(kindName(lang, i.kind))} · ${esc(statusName(lang, i.status))}</small><br>${esc(i.text)}</li>`).join("")
  + `</ul></details>`).join("\n")}`;
  const ucol = { works: "#2ea043", mixed: "#d29922", issues: "#da3633" };
  const up = `<h2>${esc(t.up)}</h2><p class="sub">${esc(t.upsub)}</p>
<table class="up"><thead><tr><th>${esc(t.game)}</th><th>${esc(t.status)}</th><th>${esc(t.device)}</th><th>${esc(t.note)}</th></tr></thead><tbody>
${UPSTREAM.map(u => `<tr data-n="${esc(u.name.toLowerCase())}"><td data-l="${esc(t.game)}"><b>${esc(u.name)}</b><br><small>${esc(u.tid)}</small></td>`
  + `<td data-l="${esc(t.status)}"><span class="st" style="background:${ucol[u.status]}">${esc(t["u_" + u.status])}</span></td>`
  + `<td data-l="${esc(t.device)}">${esc(u.device)}</td><td data-l="${esc(t.note)}">${esc(u.note)}</td></tr>`).join("\n")}
</tbody></table>`;
  return `<!DOCTYPE html><html lang="${lang === "pt" ? "pt-BR" : lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>3decker-NX · ${esc(t.title)}</title>
<style>
:root{color-scheme:light dark;--bg:#0d1117;--fg:#e6edf3;--mut:#8b949e;--line:#30363d;--card:#161b22}
@media (prefers-color-scheme:light){:root{--bg:#fff;--fg:#1f2328;--mut:#656d76;--line:#d0d7de;--card:#f6f8fa}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1000px;margin:0 auto;padding:20px 14px}
h1{font-size:1.5em;margin:0 0 4px}.sub,.sum,small,.note{color:var(--mut)}
#q{width:100%;box-sizing:border-box;padding:10px;margin:10px 0;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--fg);font-size:1em}
table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:8px 6px;border-bottom:1px solid var(--line)}
th{font-size:.85em;color:var(--mut)}.st{color:#fff;border-radius:10px;padding:2px 8px;font-size:.85em;white-space:nowrap}
h2{font-size:1.2em;margin:28px 0 4px}a{color:#58a6ff}
details{border-bottom:1px solid var(--line);padding:8px 0}summary{cursor:pointer}details ul{margin:6px 0;padding-left:20px}details li{margin:4px 0}
@media (max-width:640px){thead{display:none}tr{display:block;padding:8px 0;border-bottom:1px solid var(--line)}td{display:block;border:0;padding:2px 0}td[data-l]:not(:first-child)::before{content:attr(data-l) ": ";color:var(--mut);font-size:.85em}}
</style></head><body><main>
<h1>${esc(t.title)}</h1><p class="sub">${esc(t.sub)}</p>
${body}
${hs}
${up}
<p class="note">${esc(t.foot)}</p>
</main>
<script>function f(v){v=v.toLowerCase();document.querySelectorAll("[data-n]").forEach(function(r){r.style.display=r.dataset.n.indexOf(v)<0?"none":""})}
function o(){var d=location.hash.indexOf("#h-")==0&&document.getElementById(location.hash.slice(1));if(d)d.open=true}addEventListener("hashchange",o);o()</script>
</body></html>`;
}

export async function compatPage(req, env, ctx, lang) {
  const cache = caches.default;
  const key = new Request(`https://compat.cache/v4/${lang}`);
  const hit = await cache.match(key);
  if (hit) return hit;
  let rows = [], failed = false, hist = [];
  // the history is extra: when it cannot be read the page still shows the reports (and is kept only a minute, as when they fail)
  const [rep, his] = await Promise.allSettled([fetchReports(env), fetchHistory()]);
  if (rep.status === "fulfilled") rows = buildTable(rep.value); else failed = true;
  if (his.status === "fulfilled") { try { hist = historyByGame(his.value, lang); } catch (e) { hist = []; } }
  const short = failed || his.status !== "fulfilled";
  const res = new Response(compatHtml(lang, rows, failed, hist), {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": `public, max-age=${short ? 60 : 3600}` },
  });
  if (!short) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
