// Tests for history.js and the history part of compat.js: node --test history.test.mjs (beside worker.js, compat.js, upstream.js, history.js).
// HISTORY_JSON=<path to 3decker-NX's history.json> also renders the real file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { historyByGame, kindName, statusName, HISTORY_URL } from "./history.js";
import { compatHtml, buildTable } from "./compat.js";

const GAL = "010099C022B96000", MKW = "0400C3F00006E000";
const DATA = {
  versions: [{ version: "1.5.8", date: "-" }, { version: "1.5.7", date: "2026-12-21" }],
  games: { [GAL]: { console: "Switch 1", name: "Super Mario Galaxy" }, [MKW]: { console: "Switch 2", name: "Mario Kart World" } },
  entries: [
    { id: "1.5.8-app", version: "1.5.8", date: "-", games: [], kind: "nuevo", status: "mejorado", tier: ["todas"], text: { es: "Algo de la app." } },
    { id: "1.5.8-all", version: "1.5.8", date: "-", games: ["*switch1"], kind: "arreglo", status: "mejorado", tier: ["todas"], text: { es: "Todos los juegos." } },
    { id: "1.5.8-agua", version: "1.5.8", date: "-", games: [GAL], kind: "estabilidad", status: "en prueba", tier: ["todas"],
      text: { es: "Ya no se cierra en el agua <b>.", pt: "Não fecha mais na água.", en: "No longer closes in the water." } },
    { id: "1.5.7-nuevos", version: "1.5.7", date: "2026-12-21", games: [GAL, MKW], kind: "nuevo", status: "arreglado", tier: ["gama alta"],
      text: { es: "Perfil nuevo.", pt: "Perfil novo.", en: "New profile." }, text_by_game: { [`es@${MKW}`]: "Perfil nuevo de Switch 2." } },
  ],
};

test("one list per game, newest first, only entries that name a game", () => {
  const h = historyByGame(DATA, "es");
  assert.deepEqual(h.map(g => g.tid), [MKW, GAL]);   // by name: Mario Kart World, Super Mario Galaxy
  const gal = h[1];
  assert.equal(gal.console, "Switch 1");
  assert.deepEqual(gal.items.map(i => i.version), ["1.5.8", "1.5.7"]);
  assert.equal(h[0].items[0].text, "Perfil nuevo de Switch 2.");
});

test("the player's language, then es", () => {
  const en = historyByGame(DATA, "en");
  assert.equal(en[1].items[0].text, "No longer closes in the water.");
  assert.equal(en[0].items[0].text, "Perfil nuevo de Switch 2.");   // es@<game> beats the general en text, as in the app's history.tsv
  assert.equal(historyByGame({ games: DATA.games, entries: [{ ...DATA.entries[2], text: { es: "Solo español." } }] }, "pt")[0].items[0].text, "Solo español.");
  assert.equal(kindName("en", "gráficos"), "graphics");
  assert.equal(statusName("pt", "en prueba"), "em teste");
  assert.equal(statusName("es", "en prueba"), "en prueba");
});

test("empty or odd data gives no history", () => {
  assert.deepEqual(historyByGame(null, "es"), []);
  assert.deepEqual(historyByGame({}, "es"), []);
  assert.deepEqual(historyByGame({ games: {}, entries: [{ games: [GAL], text: { es: "x" } }] }, "es"), []);
});

test("the page: a section, a link from the reports row, text escaped", () => {
  const rows = buildTable([{ name: "Super Mario Galaxy", tid: GAL, cat: "works", gpu: "Adreno 750", rating: 5, fps: 30, app: "1.5.7", elsewhere: "" }]);
  const html = compatHtml("es", rows, false, historyByGame(DATA, "es"));
  assert.match(html, /<h2>Lo que se ha trabajado en cada juego<\/h2>/);
  assert.match(html, new RegExp(`<details id="h-${GAL}" data-n="super mario galaxy ${GAL.toLowerCase()}">`));
  assert.match(html, new RegExp(`<a href="#h-${GAL}">Lo que se ha trabajado</a>`));
  assert.ok(!html.includes(`href="#h-${MKW}"`));   // no reports row for it
  assert.match(html, /2 cambios · 1\.5\.8/);
  assert.match(html, /1\.5\.7 \(2026-12-21\) · nuevo · arreglado/);
  assert.match(html, /1\.5\.8 · estabilidad · en prueba/);   // no "(-)" for the version not published yet
  assert.ok(html.includes("el agua &lt;b&gt;."));
  assert.ok(!html.includes("Algo de la app") && !html.includes("Todos los juegos"));
  assert.match(compatHtml("en", rows, false, historyByGame(DATA, "en")), /What was worked on in each game.*stability · being tested/s);
});

test("no history: the page is as before", () => {
  const html = compatHtml("es", [], false);
  assert.ok(!html.includes("Lo que se ha trabajado") && !html.includes("<details"));
  assert.ok(compatHtml("es", [], true, historyByGame(DATA, "es")).includes("Lo que se ha trabajado en cada juego"));   // reports failed, history still shown
});

test("reads the public repository's main branch", () => {
  assert.equal(HISTORY_URL, "https://raw.githubusercontent.com/3decker/3decker-NX/main/android/app/src/main/assets/3decker-nx/history.json");
});

test("the real history.json", { skip: !process.env.HISTORY_JSON && "HISTORY_JSON not set" }, () => {
  const data = JSON.parse(readFileSync(process.env.HISTORY_JSON, "utf8"));
  for (const lang of ["es", "en", "pt"]) {
    const h = historyByGame(data, lang);
    assert.equal(h.length, Object.keys(data.games).length);
    assert.ok(h.every(g => g.items.length && g.items.every(i => i.text)));
    const html = compatHtml(lang, [], false, h);
    assert.equal((html.match(/<details /g) || []).length, h.length);
    console.log(`${lang}: ${h.length} games, page ${Math.round(html.length / 1024)} KB`);
  }
});
