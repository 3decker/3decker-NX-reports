// Games 3decker-NX ships that other apps on the same engine have run on a device, from their own READMEs (GPL-3.0 projects; each row
// links its source). Shown apart from our players' reports on /compat: a result there is a good sign, not a result in 3decker-NX, since
// our builds differ (drivers, 32-bit, Mali). Only device runs are kept: "bundled" lists and "experimental, not confirmed" rows are not.
// Refresh by hand when Asterwake or Cherry Native publish a release (checked: Asterwake 1.3.4, Cherry Native 1.2.0-352, 2026-12-20).

const ASTER = "https://github.com/Link-248/asterwake#games";
const CHERRY = "https://github.com/skoghostz/cherry-native#supported-games";

// status: works | mixed (plays, with problems) | issues (does not play yet)
export const UPSTREAM = [
  { name: "The Legend of Zelda: Ocarina of Time", tid: "0400486024DEC000", status: "mixed", app: "Asterwake 1.0.x", device: "AYN Thor · Turnip", note: "full foliage, ~22–23 fps in Castle Town; white flashes and road textures being fixed", src: ASTER },
  { name: "Kirby Air Riders", tid: "040077201BE50000", status: "mixed", app: "Asterwake 1.0.x", device: "AYN Thor · Turnip", note: "menus and a race at 30 fps; daylight lighting needs a retest", src: ASTER },
  { name: "Pokémon Legends: Z-A", tid: "0100F43008C44000", status: "works", app: "Asterwake 1.0.x", device: "AYN Thor · Turnip", note: "2.0.2 at its 30 fps cap", src: ASTER },
  { name: "DRAGON BALL Sparking! ZERO", tid: "010035F022078000", status: "works", app: "Asterwake 1.0.x", device: "AYN Thor · Turnip", note: "menus 30 fps, battles 55–60 fps", src: ASTER },
  { name: "Metroid Dread", tid: "010093801237C000", status: "works", app: "Asterwake 1.0.x", device: "AYN Thor · Turnip", note: "early gameplay at 60 fps", src: ASTER },
  { name: "Metroid Prime 4: Beyond - Nintendo Switch 2 Edition", tid: "010019A01E2F2000", status: "works", app: "Asterwake 1.0.x", device: "AYN Thor · Turnip", note: "~60 fps over a 17-minute session", src: ASTER },
  { name: "Donkey Kong Bananza", tid: "040074A01BF12000", status: "works", app: "Asterwake 1.3.4", device: "Snapdragon 8 Elite Gen 5 / AYN Odin 3", note: "30 fps", src: ASTER },
  { name: "Fire Emblem: Fortune's Weave", tid: "04007EF01F8AE000", status: "works", app: "Asterwake 1.3.4", device: "Snapdragon 8 Elite Gen 5 / AYN Odin 3", note: "30 fps; on Adreno 740 pick Turnip", src: ASTER },
  { name: "Mario Kart World", tid: "0400C3F00006E000", status: "works", app: "Asterwake 1.3.4", device: "16 GB device", note: "a phone cooler is recommended", src: ASTER },
  { name: "Pokémon Pokopia", tid: "0400A3A01EE4C000", status: "works", app: "Asterwake 1.3.4", device: "Snapdragon 8 Elite Gen 5 / AYN Odin 3", note: "~60 fps", src: ASTER },
  { name: "Star Fox", tid: "0400E88025B1A000", status: "works", app: "Asterwake 1.3.4", device: "a player's phone", note: "played start to finish, no problems reported", src: ASTER },
  { name: "Mario Tennis Fever", tid: "0400D4201C6EA000", status: "mixed", app: "Asterwake 1.3.4", device: "Turnip", note: "60 fps on Turnip; Qualcomm's driver stalls; long first Prepare", src: ASTER },
  { name: "Fast Fusion", tid: "040041E0212AE000", status: "mixed", app: "Asterwake 1.3.4", device: "system driver and Turnip", note: "menus and races ~60 fps; graphics modes have no effect yet", src: ASTER },
  { name: "Hyrule Warriors: Age of Imprisonment", tid: "04003F40232DE000", status: "mixed", app: "Asterwake 1.3.4", device: "16 GB handheld · Turnip", note: "first field at 52–56 fps; battles not tested", src: ASTER },
  { name: "Super Mario Bros. Wonder - Nintendo Switch 2 Edition", tid: "040015100B514001", status: "mixed", app: "Asterwake 1.3.4", device: "Turnip", note: "a first course at 30 fps; needs the edition's own program", src: ASTER },
  { name: "Splatoon Raiders", tid: "0400380020056000", status: "issues", app: "Asterwake 1.3.4", device: "—", note: "boots, not playable yet (very low frame rate)", src: ASTER },
  { name: "Resident Evil 4", tid: "0400569027BF4000", status: "mixed", app: "Cherry Native 1.2.0", device: "players' phones", note: "gameplay reached; scene too dark, some GPUs hang", src: CHERRY },
  { name: "PRAGMATA", tid: "0400C76024710000", status: "issues", app: "Cherry Native 1.2.0", device: "players' phones", note: "crashed at start; a fix waits for a new test", src: CHERRY },
];
