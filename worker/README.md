# Envío automático de reportes / Automatic report sending

El botón **Enviar** de la app manda el reporte a este pequeño servidor (un Cloudflare Worker), que lo publica aquí como un issue con la etiqueta `automatico`. Así el jugador no necesita cuenta de GitHub. El botón **Abrir GitHub** sigue funcionando como antes.

The app's **Send** button posts the report to this small server (a Cloudflare Worker), which opens it here as an issue labeled `automatico`, so the player needs no GitHub account. **Open GitHub** still works as before.

## Chat de ayuda / Help chat

`/help` (también `/ayuda` en español y `/ajuda` en portugués) es una página de ayuda tipo chat (`help.js`): responde las preguntas comunes y, si no sabe, manda la pregunta a `/ask`, que la abre aquí como issue con las etiquetas `pregunta` y `chat` (GitHub te la manda por email). Las ideas para la app (el chat, o **Ajustes › Ayuda › Sugerir una mejora** en la app) llegan con `idea` y `chat`. Los reportes del chat van a `/report` como los de la app.

`/help` (also `/ayuda` in Spanish and `/ajuda` in Portuguese) is a chat-style help page (`help.js`): it answers the common questions and, when it cannot, sends the question to `/ask`, which opens it here labeled `pregunta` and `chat` (GitHub emails it to you). Ideas for the app (the chat, or **Settings › Help › Suggest an improvement** in the app) come labeled `idea` and `chat`. Reports from the chat go to `/report` like the app's.

Las respuestas están en `help.js` (`FAQ`, en español, inglés y portugués): edítalas ahí. Para publicar hay que subir los dos archivos como módulos (el editor de Cloudflare: *Edit code*, agrega `help.js` junto a `worker.js`).

The answers are in `help.js` (`FAQ`, in Spanish, English and Portuguese): edit them there. Deploying takes both files as modules (Cloudflare's editor: *Edit code*, add `help.js` beside `worker.js`).

## Qué guarda / What it keeps

Nada. Solo cuenta cuántos reportes manda cada conexión al día (con la dirección cifrada y la fecha, y se borra a los 2 días) para que nadie pueda llenar el repositorio. Límite: 10 por teléfono y 300 en total al día.

Nothing. It only counts reports per connection per day (a hash of the address with the date, deleted after 2 days). Limits: 10 per phone and 300 in all a day.

## Montarlo / Setting it up

1. **Worker:** Cloudflare → *Workers & Pages* → *Create* → *Create Worker*. Nombre: `3decker-nx-reports` → *Deploy*. Luego *Edit code*, borra todo, pega `worker.js`, agrega el archivo `help.js` y pulsa *Deploy*.
2. **Llave de GitHub:** github.com → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens* → *Generate new token*.
   - *Repository access*: *Only select repositories* → `3decker-NX-reports`.
   - *Permissions* → *Repository permissions* → *Issues*: **Read and write**. Nada más.
   - Copia la llave (solo se ve una vez).
3. **Guardar la llave en el Worker:** el Worker → *Settings* → *Variables and Secrets* → *Add* → tipo **Secret**, nombre `GITHUB_TOKEN`, pega la llave → *Deploy*.
4. **Límites (recomendado):** *Storage & Databases* → *KV* → *Create* → nombre `reports-limits`. Luego el Worker → *Bindings* → *Add binding* → *KV namespace* → nombre de variable `LIMITS`, namespace `reports-limits` → *Deploy*.
5. Abre `https://3decker-nx-reports.<tu-subdominio>.workers.dev/` en el navegador: debe decir `{"ok":true,...}`. Esa dirección más `/report` es la que va en la app (`Feedback.SEND_URL`).

## Tabla de compatibilidad / Compatibility table

`GET /compat` (también `/compatibilidad` y `/compatibilidade`, o `?lang=es|en|pt`) muestra una tabla hecha con los reportes de este repositorio:
juego, estado, reportes por tipo, GPUs donde funciona, FPS medio y la última versión de la app reportada. Se lee de GitHub con el mismo
`GITHUB_TOKEN` y se guarda una hora en la caché de Cloudflare. Solo usa los datos que llena la app (sin modelo de teléfono, driver ni texto del jugador).
Los reportes cerrados como `invalid` o `duplicate` y los de prueba (title id 0) no cuentan. Al desplegar, sube también `compat.js`.

Debajo va **lo que se ha trabajado en cada juego**: el mismo `history.json` que lleva la app (lo escribe `tools/history/history.py build` en 3decker-NX),
leído de la rama `main` del repositorio público (`raw.githubusercontent.com`, sin llave) y guardado una hora como la tabla. Cada versión publicada lo
actualiza sola. Si no se puede leer, la página sale sin esa parte. Al desplegar, sube también `history.js`. Pruebas: `node --test history.test.mjs`.

Below it, **what was worked on in each game**: the app's own `history.json`, read from the public repository's `main` branch (no token) and cached an hour
like the table, so each release updates it. Deploying takes `history.js` too. Tests: `node --test history.test.mjs`.
