// Each game's history ("Lo que se ha trabajado en este juego") on /compat: the same history.json the app carries, read from the public repository's
// main branch (a release pushes it there with the code) and kept an hour in Cloudflare's cache, so it costs nothing and follows each release by itself.
// Written by tools/history/history.py build in 3decker-NX; only the players' texts are in it (no internal notes).

export const HISTORY_URL = "https://raw.githubusercontent.com/3decker/3decker-NX/main/android/app/src/main/assets/3decker-nx/history.json";

const KIND = {
  en: { nuevo: "new", arreglo: "fix", rendimiento: "speed", "gráficos": "graphics", sonido: "sound", controles: "controls", estabilidad: "stability" },
  pt: { nuevo: "novo", arreglo: "correção", rendimiento: "desempenho", "gráficos": "gráficos", sonido: "som", controles: "controles", estabilidad: "estabilidade" },
};
const STATUS = {
  en: { arreglado: "fixed", mejorado: "improved", "en prueba": "being tested", "problema conocido": "known problem" },
  pt: { arreglado: "corrigido", mejorado: "melhorado", "en prueba": "em teste", "problema conocido": "problema conhecido" },
};
export const kindName = (lang, k) => (KIND[lang] || {})[k] || k;
export const statusName = (lang, s) => (STATUS[lang] || {})[s] || s;

// history.json -> [{ tid, name, console, items: [{ version, date, kind, status, text }] }], by name; items newest first (the file's order).
// Only entries that name a game: the app's own changes and "every game of a console" rows are in the app's notes.
export function historyByGame(data, lang) {
  const games = (data && data.games) || {}, by = new Map();
  for (const e of (data && data.entries) || []) {
    for (const tid of e.games || []) {
      const g = games[tid];
      if (!g) continue;
      const t = e.text_by_game || {};
      const text = t[`${lang}@${tid}`] || t[`es@${tid}`] || (e.text || {})[lang] || (e.text || {}).es || "";
      if (!by.has(tid)) by.set(tid, { tid, name: g.name, console: g.console, items: [] });
      by.get(tid).items.push({ version: e.version, date: e.date, kind: e.kind, status: e.status, text });
    }
  }
  return [...by.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchHistory() {
  const r = await fetch(HISTORY_URL, { cf: { cacheTtl: 3600, cacheEverything: true }, headers: { "User-Agent": "3decker-NX-reports-worker" } });
  if (!r.ok) throw new Error(`history ${r.status}`);
  return r.json();
}
