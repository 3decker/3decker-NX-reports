// 3decker-NX help chat (GET /help): a page that answers the common questions in Spanish, English and Portuguese from the list below, with no AI and no cost.
// When it cannot help, the player writes the question (POST /ask) and it opens an issue labeled "pregunta" in 3decker/3decker-NX-reports, which GitHub emails
// to the owner. It can also send a short problem report (POST /report, the app's own endpoint) and an idea for the app (POST /ask, kind "idea").
// Answers are plain text with [label](url) links. Keep them short and true: they speak for the app.

export const RELEASES = "https://github.com/3decker/3decker-NX/releases/latest";
export const README = "https://github.com/3decker/3decker-NX#readme";

// Each entry: id, keywords (any language, no accents, lower case; a keyword may be several words), and the answer in es / en / pt
export const FAQ = [
  { id: "download", k: ["descarg", "download", "baixar", "baixo", "link", "enlace", "apk", "instalar", "install", "donde la consigo", "onde"],
    es: `Descarga la última versión en GitHub: [3decker-NX › Releases](${RELEASES}). Hay tres APK:\n• **3decker-nx-X.apk**: la normal, para Snapdragon (Adreno).\n• **mali**: para MediaTek, Exynos y Tensor (Mali).\n• **legacy**: para Android 10 a 12 o teléfonos con poca memoria; trae el driver Turnip 27.0.\nSi no sabes cuál, prueba la normal y luego la otra.`,
    en: `Get the latest version on GitHub: [3decker-NX › Releases](${RELEASES}). There are three APKs:\n• **3decker-nx-X.apk**: the standard one, for Snapdragon (Adreno).\n• **mali**: for MediaTek, Exynos and Tensor (Mali).\n• **legacy**: for Android 10 to 12 or phones with little memory; it brings the Turnip 27.0 driver.\nIf unsure, try the standard one first.`,
    pt: `Baixe a última versão no GitHub: [3decker-NX › Releases](${RELEASES}). São três APKs:\n• **3decker-nx-X.apk**: a normal, para Snapdragon (Adreno).\n• **mali**: para MediaTek, Exynos e Tensor (Mali).\n• **legacy**: para Android 10 a 12 ou celulares com pouca memória; traz o driver Turnip 27.0.\nSe não souber, teste a normal primeiro.` },
  { id: "keys", k: ["keys", "prod.keys", "llaves", "claves", "chaves", "firmware", "title.keys", "lockpick"],
    es: "Las **prod.keys** y el **firmware** son del sistema de la Switch y no podemos compartirlos ni dar enlaces. Se sacan de tu propia consola (por ejemplo con Lockpick_RCM). Luego, en la app: Ajustes › Claves y firmware, o el paso de configuración que te guía al abrirla por primera vez.",
    en: "The **prod.keys** and **firmware** belong to the Switch's system: we cannot share them or link to them. They come from your own console (for example with Lockpick_RCM). Then in the app: Settings › Keys and firmware, or the setup step the app shows the first time.",
    pt: "As **prod.keys** e o **firmware** são do sistema do Switch: não podemos compartilhá-los nem dar links. Eles vêm do seu próprio console (por exemplo com o Lockpick_RCM). Depois, no app: Configurações › Chaves e firmware, ou o passo de configuração que o app mostra na primeira vez." },
  { id: "which", k: ["que juegos", "cuales juegos", "which games", "quais jogos", "compatible", "compatib", "funciona", "works", "lista", "list", "corre", "roda", "run"],
    es: `La app corre los juegos que tienen **perfil** (más de 200 de Switch 1 y varios de Switch 2), además de 3DS, GameCube, Wii y Wii U. La lista está en el [README](${README}). En la app, «¿Funciona mi juego?» en Ajustes › Ayuda revisa tus archivos.`,
    en: `The app runs the games that have a **profile** (over 200 Switch 1 games and several Switch 2 ones), plus 3DS, GameCube, Wii and Wii U. The list is in the [README](${README}). In the app, Settings › Help › "Does my game work?" checks your files.`,
    pt: `O app roda os jogos que têm **perfil** (mais de 200 de Switch 1 e vários de Switch 2), além de 3DS, GameCube, Wii e Wii U. A lista está no [README](${README}). No app, Configurações › Ajuda › «Meu jogo funciona?» verifica seus arquivos.` },
  { id: "driver", k: ["driver", "turnip", "controlador", "pantalla negra", "black screen", "tela preta", "not ready", "no esta listo", "vulkan 1.3", "purple", "eol"],
    es: "El driver de GPU importa mucho. Lo recomendado:\n• **Adreno 610 a 639** (Snapdragon 680 y parecidos): **Turnip 27.0** (como Mr. Purple T31). Los Turnip 24.x solo dan Vulkan 1.0 y los juegos no inician.\n• **Adreno 640 a 7xx**: Turnip T30/T31 de Mr. Purple.\n• **Adreno 8xx**: el driver del teléfono (System) o Turnip Gen8.\n• **Mali**: el del teléfono, con la APK mali.\nSe cambia en Ajustes › Driver de GPU (o manteniendo pulsado el ícono de la app). Si dice «Not ready for this game», casi siempre es el driver.",
    en: "The GPU driver matters a lot. What we recommend:\n• **Adreno 610 to 639** (Snapdragon 680 and similar): **Turnip 27.0** (such as Mr. Purple T31). Turnip 24.x gives only Vulkan 1.0 and games do not start.\n• **Adreno 640 to 7xx**: Mr. Purple's Turnip T30/T31.\n• **Adreno 8xx**: the phone's own driver (System) or Turnip Gen8.\n• **Mali**: the phone's own, with the mali APK.\nChange it in Settings › GPU driver (or long-press the app icon). \"Not ready for this game\" is almost always the driver.",
    pt: "O driver de GPU importa muito. O recomendado:\n• **Adreno 610 a 639** (Snapdragon 680 e parecidos): **Turnip 27.0** (como o Mr. Purple T31). Os Turnip 24.x só dão Vulkan 1.0 e os jogos não iniciam.\n• **Adreno 640 a 7xx**: Turnip T30/T31 do Mr. Purple.\n• **Adreno 8xx**: o driver do celular (System) ou Turnip Gen8.\n• **Mali**: o do celular, com a APK mali.\nMude em Configurações › Driver de GPU (ou segurando o ícone do app). «Not ready for this game» quase sempre é o driver." },
  { id: "slow", k: ["lento", "lag", "slow", "fps", "trab", "calienta", "caliente", "hot", "esquenta", "rendimiento", "performance", "desempenho", "tirones", "stutter"],
    es: "Para que vaya más fluido:\n• Baja la **Escala de resolución** a 0.75x o 0.5x (Ajustes del juego › Imagen). En una Adreno 610, NSMBU Deluxe pasó de 16-24 a 45 fps a 0.5x.\n• Usa el driver recomendado para tu GPU.\n• Activa la **Protección térmica** si se calienta.\n• Las primeras partidas pueden dar tirones mientras se preparan los sombreados; mejora al jugar más.\nDesde la 1.5.3, el **Modo ligero** hace esto solo en teléfonos más antiguos.",
    en: "To make it smoother:\n• Lower the **Resolution scale** to 0.75x or 0.5x (Game settings › Picture). On an Adreno 610, NSMBU Deluxe went from 16-24 to 45 fps at 0.5x.\n• Use the recommended driver for your GPU.\n• Turn on the **Heat guard** if the phone gets hot.\n• The first sessions can stutter while shaders are prepared; it gets better as you play.\nFrom 1.5.3, **Light mode** does this by itself on older phones.",
    pt: "Para ficar mais fluido:\n• Baixe a **Escala de resolução** para 0.75x ou 0.5x (Configurações do jogo › Imagem). Numa Adreno 610, NSMBU Deluxe foi de 16-24 para 45 fps a 0.5x.\n• Use o driver recomendado para sua GPU.\n• Ligue a **Proteção térmica** se esquentar.\n• As primeiras partidas podem travar enquanto os shaders são preparados; melhora jogando.\nA partir da 1.5.3, o **Modo leve** faz isso sozinho em celulares mais antigos." },
  { id: "galaxy", k: ["galaxy", "mario galaxy", "agua", "water", "surf", "nivel de agua", "manta"],
    es: "**Super Mario Galaxy** se cerraba en los niveles de agua. Ya encontramos la causa; el arreglo llega en la 1.5.3. Mientras tanto, en la 1.5.2: Ajustes del juego › Entorno extra, agrega estas dos líneas:\nDM_CORE_PREEMPT=lock\nDM_CORE_LOCK_SECS=0\nEn Galaxy 2, el giroscopio se activa con R.",
    en: "**Super Mario Galaxy** closed in the water levels. We found the cause; the fix comes in 1.5.3. Meanwhile, on 1.5.2: Game settings › Extra environment, add these two lines:\nDM_CORE_PREEMPT=lock\nDM_CORE_LOCK_SECS=0\nIn Galaxy 2, the gyro pointer turns on with R.",
    pt: "**Super Mario Galaxy** fechava nas fases de água. Já achamos a causa; a correção vem na 1.5.3. Enquanto isso, na 1.5.2: Configurações do jogo › Ambiente extra, adicione estas duas linhas:\nDM_CORE_PREEMPT=lock\nDM_CORE_LOCK_SECS=0\nNo Galaxy 2, o giroscópio liga com R." },
  { id: "crash", k: ["se cierra", "crash", "cierra", "fecha", "closes", "se sale", "se detiene", "stops", "error", "falla"],
    es: "Si un juego se cierra, la app te pregunta si quieres **reportarlo** al volver: acepta, así llega con el registro del juego y lo puedo revisar. También puedes probar otro driver (Ajustes › Driver de GPU) o bajar la escala de resolución. Si quieres, abajo puedes mandarme un reporte desde aquí.",
    en: "When a game closes, the app asks whether to **report** it when you come back: say yes, so it arrives with the game's log and I can look at it. You can also try another driver (Settings › GPU driver) or a lower resolution scale. You can also send me a report from here below.",
    pt: "Quando um jogo fecha, o app pergunta se você quer **reportar** ao voltar: aceite, assim chega com o log do jogo e eu posso analisar. Também dá para testar outro driver (Configurações › Driver de GPU) ou uma escala de resolução menor. Você também pode me mandar um relatório daqui abaixo." },
  { id: "report", k: ["reportar", "reporte", "report", "relatorio", "bug", "problema"],
    es: "Para reportar: en la app, en la página del juego, **Reportar este juego** (o cuando la app te lo pregunta tras un cierre). No necesitas cuenta de GitHub. Si funciona bien, reporta también «Funciona»: ayuda a saber qué ajustes van mejor en cada teléfono. También puedes usar el botón «Reportar un problema» de aquí.",
    en: "To report: in the app, on the game's page, **Report this game** (or when the app asks after a crash). No GitHub account needed. If it works well, report \"Works\" too: it tells everyone which settings suit each phone. You can also use the \"Report a problem\" button here.",
    pt: "Para reportar: no app, na página do jogo, **Reportar este jogo** (ou quando o app pergunta depois de um fechamento). Não precisa de conta no GitHub. Se funcionar bem, reporte «Funciona» também: ajuda a saber quais configurações vão melhor em cada celular. Você também pode usar o botão «Reportar um problema» aqui." },
  { id: "games", k: ["agregar juego", "añadir juego", "add game", "adicionar jogo", "nsp", "xci", "carpeta", "folder", "pasta", "no detecta", "not found", "no aparece", "preparar", "prepare", "build"],
    es: "Pon tus juegos (.nsp o .xci, con su actualización) en una carpeta y elígela en la app (Agregar juego). La app los **prepara** una vez (puede tardar); luego inician rápido. Las actualizaciones y DLC van en la misma carpeta. Los juegos de Switch 2 van en su propia carpeta. Si no aparece, usa Ajustes › Ayuda › «Revisar mis juegos».",
    en: "Put your games (.nsp or .xci, with their update) in a folder and choose it in the app (Add game). The app **prepares** each one once (it can take a while); then it starts fast. Updates and DLC go in the same folder. Switch 2 games go in their own folder. If one does not show, use Settings › Help › \"Check my game files\".",
    pt: "Coloque seus jogos (.nsp ou .xci, com a atualização) numa pasta e escolha-a no app (Adicionar jogo). O app **prepara** cada um uma vez (pode demorar); depois inicia rápido. Atualizações e DLC vão na mesma pasta. Jogos de Switch 2 vão na pasta deles. Se não aparecer, use Configurações › Ajuda › «Verificar meus arquivos de jogo»." },
  { id: "consoles", k: ["3ds", "gamecube", "wii u", "wii", "dolphin", "cemu", "azahar", "switch 2", "otras consolas", "other consoles"],
    es: "Además de Switch 1 y Switch 2, la app trae **3DS** (Azahar), **GameCube y Wii** (Dolphin) y **Wii U** (Cemu) en las tres APK. Solo pon tus juegos en su carpeta y elígela en Todas las consolas.",
    en: "Besides Switch 1 and Switch 2, the app brings **3DS** (Azahar), **GameCube and Wii** (Dolphin) and **Wii U** (Cemu) in all three APKs. Put your games in their folder and choose it in All consoles.",
    pt: "Além de Switch 1 e Switch 2, o app traz **3DS** (Azahar), **GameCube e Wii** (Dolphin) e **Wii U** (Cemu) nas três APKs. Coloque seus jogos na pasta deles e escolha-a em Todos os consoles." },
  { id: "platform", k: ["iphone", "ios", "pc", "windows", "computadora", "computador", "play 4", "ps4", "consola"],
    es: "3decker-NX es solo para **Android** (64 bits, Android 10 o más nuevo). No hay versión para iPhone ni para PC.",
    en: "3decker-NX is **Android** only (64-bit, Android 10 or newer). There is no iPhone or PC version.",
    pt: "O 3decker-NX é só para **Android** (64 bits, Android 10 ou mais novo). Não há versão para iPhone nem PC." },
  { id: "phone", k: ["mi telefono", "mi cel", "my phone", "meu celular", "snapdragon", "mediatek", "dimensity", "helio", "exynos", "tensor", "adreno", "mali", "correra", "will it run", "vai rodar", "requisitos", "requirements"],
    es: "Sirve un Android de 64 bits con **Android 10 o más nuevo** y idealmente **6 GB de RAM** o más. Lo que más cuenta es la GPU: Snapdragon con Adreno 640 o mejor va bien; Adreno 610-630 corre los juegos más ligeros a menor resolución; en MediaTek/Exynos usa la APK mali. Lo mejor es probar y reportar cómo te fue.",
    en: "You need a 64-bit Android phone with **Android 10 or newer**, ideally with **6 GB of RAM** or more. The GPU counts most: Snapdragon with Adreno 640 or better runs well; Adreno 610-630 runs the lighter games at a lower resolution; on MediaTek/Exynos use the mali APK. Best is to try it and report how it went.",
    pt: "Precisa de um Android 64 bits com **Android 10 ou mais novo**, de preferência com **6 GB de RAM** ou mais. O que mais conta é a GPU: Snapdragon com Adreno 640 ou melhor roda bem; Adreno 610-630 roda os jogos mais leves em resolução menor; em MediaTek/Exynos use a APK mali. O melhor é testar e reportar como foi." },
  { id: "saves", k: ["partida", "guardado", "save", "saves", "respaldo", "backup", "importar", "import", "yuzu", "eden", "citron", "sudachi"],
    es: "Tus partidas se pueden respaldar e importar: Ajustes › Partidas › «Exportar todas las partidas», y para traerlas «Importar partida» (también desde carpetas de Eden, yuzu, Citron o Sudachi). Ojo: si las partidas están dentro de la app, desinstalarla las borra; respáldalas antes.",
    en: "Your saves can be backed up and imported: Settings › Saves › \"Export all saves\", and \"Import save\" to bring them in (also from Eden, yuzu, Citron or Sudachi folders). Careful: if the saves are inside the app, uninstalling it deletes them; back them up first.",
    pt: "Seus saves podem ser copiados e importados: Configurações › Saves › «Exportar todos os saves», e «Importar» para trazê-los (também de pastas do Eden, yuzu, Citron ou Sudachi). Cuidado: se os saves estiverem dentro do app, desinstalar apaga; faça backup antes." },
  { id: "update", k: ["actualizar", "actualizacion", "update", "atualizar", "nueva version", "new version", "nova versao"],
    es: `La app avisa cuando hay versión nueva y se actualiza sola desde Ajustes. Si no te deja, descarga la APK nueva de [GitHub](${RELEASES}) e instálala encima: no se pierden tus juegos ni ajustes (no la desinstales).`,
    en: `The app tells you when there is a new version and updates itself from Settings. If it cannot, download the new APK from [GitHub](${RELEASES}) and install it over the old one: your games and settings stay (do not uninstall).`,
    pt: `O app avisa quando há versão nova e se atualiza pelas Configurações. Se não der, baixe a APK nova do [GitHub](${RELEASES}) e instale por cima: seus jogos e ajustes ficam (não desinstale).` },
  { id: "framegen", k: ["generacion de cuadros", "frame gen", "lossless", "lsfg", "120", "zerofg"],
    es: "La **generación de fotogramas** duplica los fps que ves (por ejemplo 60 → 120). La versión Adreno trae una integrada (ZeroFG); también puedes usar Lossless Scaling si pones tu Lossless.dll en Descargas. Se activa en los ajustes del juego.",
    en: "**Frame generation** doubles the fps you see (for example 60 → 120). The Adreno version has one built in (ZeroFG); you can also use Lossless Scaling by putting your Lossless.dll in Downloads. Turn it on in the game's settings.",
    pt: "A **geração de quadros** dobra os fps que você vê (por exemplo 60 → 120). A versão Adreno tem uma integrada (ZeroFG); você também pode usar o Lossless Scaling colocando seu Lossless.dll em Downloads. Ligue nas configurações do jogo." },
  { id: "controls", k: ["control", "mando", "gamepad", "controller", "botones", "buttons", "botoes", "giroscopio", "gyro", "tactil", "touch"],
    es: "Los controles Bluetooth y USB funcionan solos. En pantalla hay controles táctiles que puedes ajustar (Ajustes › Controles). El giroscopio del teléfono funciona como el de los Joy-Con en los juegos que lo usan.",
    en: "Bluetooth and USB controllers work by themselves. There are touch controls on screen you can adjust (Settings › Controls). The phone's gyroscope works as the Joy-Con's in games that use it.",
    pt: "Controles Bluetooth e USB funcionam sozinhos. Há controles na tela que você pode ajustar (Configurações › Controles). O giroscópio do celular funciona como o dos Joy-Con nos jogos que usam." },
  { id: "diff", k: ["diferencia", "difference", "diferenca", "peanuts", "eden", "yuzu", "ryujinx", "mejor que"],
    es: `3decker-NX es una versión de **Peanuts Native** (con todo lo suyo) más juegos y funciones extra: Switch 2, 3DS, GameCube/Wii, Wii U, Android 10+, generación de cuadros integrada, reportes desde la app y más. No es un emulador tradicional: cada juego tiene un perfil que lo corre de forma nativa. Detalles en el [README](${README}).`,
    en: `3decker-NX is a version of **Peanuts Native** (with everything it has) plus extra games and features: Switch 2, 3DS, GameCube/Wii, Wii U, Android 10+, built-in frame generation, reports from the app and more. It is not a traditional emulator: each game has a profile that runs it natively. Details in the [README](${README}).`,
    pt: `O 3decker-NX é uma versão do **Peanuts Native** (com tudo dele) mais jogos e recursos extras: Switch 2, 3DS, GameCube/Wii, Wii U, Android 10+, geração de quadros integrada, relatórios pelo app e mais. Não é um emulador tradicional: cada jogo tem um perfil que o roda de forma nativa. Detalhes no [README](${README}).` },
];

const UI = {
  es: { title: "Ayuda de 3decker-NX", hello: "¡Hola! Soy la ayuda de 3decker-NX. Escribe tu pregunta o toca un tema.", place: "Escribe tu pregunta…", send: "Enviar",
        helped: "¿Te ayudó?", yes: "Sí", no: "No", glad: "¡Qué bien! Si necesitas algo más, pregunta.", none: "No encontré una respuesta para eso.",
        ask: "Mándale tu pregunta al desarrollador y te responderá en cuanto pueda:", contact: "Tu Facebook, email o @ (opcional, para responderte)", device: "Teléfono y juego (opcional)",
        sendq: "Mandar pregunta", sent: "¡Enviado! El desarrollador lo recibió.", fail: "No se pudo enviar. Prueba otra vez más tarde.",
        report: "Reportar un problema", idea: "Sugerir una mejora", game: "Juego", phone: "Teléfono (modelo)", what: "¿Qué pasó?", ideaq: "¿Qué te gustaría que tuviera la app?", kind: "Tipo",
        kinds: { crash: "Se cierra", graphics: "Gráficos", performance: "Lento", build: "No prepara", works: "Funciona" }, topics: "Temas", cancel: "Cancelar" },
  en: { title: "3decker-NX help", hello: "Hi! I'm 3decker-NX's help. Type your question or tap a topic.", place: "Type your question…", send: "Send",
        helped: "Did that help?", yes: "Yes", no: "No", glad: "Great! Ask again if you need anything else.", none: "I did not find an answer for that.",
        ask: "Send your question to the developer, who will answer as soon as possible:", contact: "Your Facebook, email or @ (optional, to answer you)", device: "Phone and game (optional)",
        sendq: "Send question", sent: "Sent! The developer got it.", fail: "It could not be sent. Try again later.",
        report: "Report a problem", idea: "Suggest an improvement", game: "Game", phone: "Phone (model)", what: "What happened?", ideaq: "What would you like the app to have?", kind: "Kind",
        kinds: { crash: "Closes", graphics: "Graphics", performance: "Slow", build: "Won't prepare", works: "Works" }, topics: "Topics", cancel: "Cancel" },
  pt: { title: "Ajuda do 3decker-NX", hello: "Oi! Sou a ajuda do 3decker-NX. Escreva sua pergunta ou toque num tema.", place: "Escreva sua pergunta…", send: "Enviar",
        helped: "Ajudou?", yes: "Sim", no: "Não", glad: "Que bom! Se precisar de algo mais, pergunte.", none: "Não achei uma resposta para isso.",
        ask: "Mande sua pergunta ao desenvolvedor, que vai responder assim que puder:", contact: "Seu Facebook, email ou @ (opcional, para responder)", device: "Celular e jogo (opcional)",
        sendq: "Mandar pergunta", sent: "Enviado! O desenvolvedor recebeu.", fail: "Não foi possível enviar. Tente mais tarde.",
        report: "Reportar um problema", idea: "Sugerir uma melhoria", game: "Jogo", phone: "Celular (modelo)", what: "O que aconteceu?", ideaq: "O que você gostaria que o app tivesse?", kind: "Tipo",
        kinds: { crash: "Fecha", graphics: "Gráficos", performance: "Lento", build: "Não prepara", works: "Funciona" }, topics: "Temas", cancel: "Cancelar" },
};

const TOPICS = { es: { download: "Descargar", keys: "Keys y firmware", driver: "Drivers", slow: "Va lento", galaxy: "Mario Galaxy", games: "Agregar juegos", phone: "¿Corre en mi teléfono?" },
                 en: { download: "Download", keys: "Keys and firmware", driver: "Drivers", slow: "It's slow", galaxy: "Mario Galaxy", games: "Adding games", phone: "Will it run on my phone?" },
                 pt: { download: "Baixar", keys: "Keys e firmware", driver: "Drivers", slow: "Está lento", galaxy: "Mario Galaxy", games: "Adicionar jogos", phone: "Roda no meu celular?" } };

export function helpPage(lang) {
  const data = JSON.stringify({ FAQ, UI, TOPICS, lang });
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${UI[lang].title}</title><meta name="robots" content="noindex">
<style>
:root{color-scheme:dark;--bg:#0b0f14;--card:#151b23;--me:#1f6feb;--text:#e6edf3;--mute:#8b949e;--acc:#7ee787;--line:#30363d}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:flex;flex-direction:column;height:100dvh}
header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line)}header b{flex:1;font-size:17px}
select,button,input,textarea{font:inherit;color:inherit}select{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:4px 6px}
#log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.m{max-width:88%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}.bot{background:var(--card);align-self:flex-start;border-top-left-radius:4px}
.me{background:var(--me);align-self:flex-end;border-top-right-radius:4px}.m a{color:var(--acc)}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:transparent;border:1px solid var(--line);border-radius:999px;padding:6px 11px;cursor:pointer}.chip:hover{border-color:var(--acc)}
form.box{background:var(--card);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;align-self:stretch}
form.box input,form.box textarea,form.box select{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px}form.box textarea{min-height:80px;resize:vertical}
.go{background:var(--acc);color:#04130a;border:0;border-radius:10px;padding:9px 14px;font-weight:600;cursor:pointer}.row{display:flex;gap:8px}
footer{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}footer input{flex:1;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.links{display:flex;gap:8px;padding:0 14px 10px;flex-wrap:wrap}
</style></head><body>
<header><b id="t"></b><select id="lang"><option value="es">Español</option><option value="en">English</option><option value="pt">Português</option></select></header>
<div id="log" aria-live="polite"></div>
<div class="links"><button class="chip" id="rep"></button><button class="chip" id="ide"></button></div>
<footer><input id="q" autocomplete="off" maxlength="600"><button class="go" id="s"></button></footer>
<script>
const D=${data};let L=D.lang;const $=s=>document.querySelector(s),log=$("#log");
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9.+ ]/g," ").replace(/\\s+/g," ").trim();
function esc(s){return s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function rich(s){return esc(s).replace(/\\*\\*(.+?)\\*\\*/g,"<b>$1</b>").replace(/\\[([^\\]]+)\\]\\((https:[^)\\s]+)\\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')}
function say(html,who){const d=document.createElement("div");d.className="m "+(who||"bot");d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
function add(el){log.appendChild(el);log.scrollTop=log.scrollHeight;return el}
function find(q){const n=" "+norm(q)+" ";let best=null,score=0;for(const f of D.FAQ){let s=0;for(const k of f.k){if(n.includes(k.length<4?" "+k+" ":k))s+=k.length>6?2:1}if(s>score){score=s;best=f}}return score?best:null}
function topics(){const c=document.createElement("div");c.className="chips";for(const [id,t] of Object.entries(D.TOPICS[L])){const b=document.createElement("button");b.className="chip";b.textContent=t;b.onclick=()=>{say(esc(t),"me");answer(D.FAQ.find(f=>f.id===id),t)};c.appendChild(b)}add(c)}
function answer(f,q){if(!f){say(esc(D.UI[L].none));askForm(q);return}say(rich(f[L]));const c=document.createElement("div");c.className="chips";
 c.innerHTML='<span style="color:var(--mute);align-self:center">'+D.UI[L].helped+'</span>';const y=document.createElement("button"),n=document.createElement("button");y.className=n.className="chip";y.textContent=D.UI[L].yes;n.textContent=D.UI[L].no;
 y.onclick=()=>{c.remove();say(esc(D.UI[L].glad))};n.onclick=()=>{c.remove();askForm(q)};c.append(y,n);add(c)}
async function post(path,body){try{const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json","X-3decker-NX":"1"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));return r.ok?j:{error:j.message||j.error||r.status}}catch(e){return{error:String(e)}}}
function box(fields,button,send){const f=document.createElement("form");f.className="box";f.innerHTML=fields;const b=document.createElement("button");b.className="go";b.type="submit";b.textContent=button;f.appendChild(b);
 f.onsubmit=async e=>{e.preventDefault();b.disabled=true;const r=await send(f);if(r.error){b.disabled=false;say(esc(D.UI[L].fail+(typeof r.error==="string"&&r.error.length<140?" ("+r.error+")":"")))}else{f.remove();say(esc(D.UI[L].sent))}};add(f);f.querySelector("textarea,input").focus()}
function askForm(q){const U=D.UI[L];say(esc(U.ask));box('<textarea name="q" maxlength="2000" required>'+esc(q||"")+'</textarea><input name="c" maxlength="120" placeholder="'+U.contact+'"><input name="d" maxlength="160" placeholder="'+U.device+'">',U.sendq,
 f=>post("/ask",{kind:"question",lang:L,question:f.q.value,contact:f.c.value,device:f.d.value}))}
function ideaForm(){const U=D.UI[L];box('<textarea name="q" maxlength="2000" required placeholder="'+U.ideaq+'"></textarea><input name="c" maxlength="120" placeholder="'+U.contact+'">',U.idea,
 f=>post("/ask",{kind:"idea",lang:L,question:f.q.value,contact:f.c.value}))}
function reportForm(){const U=D.UI[L];const o=Object.entries(U.kinds).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join("");
 box('<div class="row"><select name="k" aria-label="'+U.kind+'">'+o+'</select><input name="g" maxlength="80" required placeholder="'+U.game+'" style="flex:1"></div><input name="p" maxlength="80" required placeholder="'+U.phone+'"><textarea name="w" maxlength="2000" required placeholder="'+U.what+'"></textarea><input name="c" maxlength="120" placeholder="'+U.contact+'">',U.report,
 f=>{const k=f.k.value,tag={crash:"Crash",graphics:"Graphics",performance:"Performance",build:"Build",works:"Works"}[k];
  const rep="format: 1\\ncategory: "+k+"\\nsource: help chat (web)\\ngame: "+f.g.value.replace(/[\\r\\n]/g," ")+"\\ndevice: "+f.p.value.replace(/[\\r\\n]/g," ")+"\\nlang: "+L+(f.c.value?"\\ncontact: "+f.c.value.replace(/[\\r\\n]/g," "):"");
  return post("/report",{kind:k,title:"["+tag+"] "+f.g.value.slice(0,80)+" · "+f.p.value.slice(0,60)+" (chat)",report:rep,what:f.w.value})})}
function start(){log.innerHTML="";const U=D.UI[L];document.title=U.title;$("#t").textContent=U.title;$("#q").placeholder=U.place;$("#s").textContent=U.send;$("#rep").textContent=U.report;$("#ide").textContent=U.idea;$("#lang").value=L;document.documentElement.lang=L;say(esc(U.hello));topics()}
$("#lang").onchange=e=>{L=e.target.value;start()};
function ask(){const q=$("#q").value.trim();if(!q)return;$("#q").value="";say(esc(q),"me");answer(find(q),q)}
$("#s").onclick=ask;$("#q").onkeydown=e=>{if(e.key==="Enter")ask()};$("#rep").onclick=reportForm;$("#ide").onclick=ideaForm;start();
</script></body></html>`;
}

export function pickLang(req, url) {
  const q = url.searchParams.get("lang");
  if (q && UI[q]) return q;
  const al = (req.headers.get("Accept-Language") || "").toLowerCase();
  for (const part of al.split(",")) { const c = part.trim().slice(0, 2); if (UI[c]) return c; }
  return "es";
}
