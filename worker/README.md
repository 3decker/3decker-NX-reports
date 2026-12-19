# Envío automático de reportes / Automatic report sending

El botón **Enviar** de la app manda el reporte a este pequeño servidor (un Cloudflare Worker), que lo publica aquí como un issue con la etiqueta `automatico`. Así el jugador no necesita cuenta de GitHub. El botón **Abrir GitHub** sigue funcionando como antes.

The app's **Send** button posts the report to this small server (a Cloudflare Worker), which opens it here as an issue labeled `automatico`, so the player needs no GitHub account. **Open GitHub** still works as before.

## Qué guarda / What it keeps

Nada. Solo cuenta cuántos reportes manda cada conexión al día (con la dirección cifrada y la fecha, y se borra a los 2 días) para que nadie pueda llenar el repositorio. Límite: 10 por teléfono y 300 en total al día.

Nothing. It only counts reports per connection per day (a hash of the address with the date, deleted after 2 days). Limits: 10 per phone and 300 in all a day.

## Montarlo / Setting it up

1. **Worker:** Cloudflare → *Workers & Pages* → *Create* → *Create Worker*. Nombre: `3decker-nx-reports` → *Deploy*. Luego *Edit code*, borra todo, pega `worker.js` y pulsa *Deploy*.
2. **Llave de GitHub:** github.com → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens* → *Generate new token*.
   - *Repository access*: *Only select repositories* → `3decker-NX-reports`.
   - *Permissions* → *Repository permissions* → *Issues*: **Read and write**. Nada más.
   - Copia la llave (solo se ve una vez).
3. **Guardar la llave en el Worker:** el Worker → *Settings* → *Variables and Secrets* → *Add* → tipo **Secret**, nombre `GITHUB_TOKEN`, pega la llave → *Deploy*.
4. **Límites (recomendado):** *Storage & Databases* → *KV* → *Create* → nombre `reports-limits`. Luego el Worker → *Bindings* → *Add binding* → *KV namespace* → nombre de variable `LIMITS`, namespace `reports-limits` → *Deploy*.
5. Abre `https://3decker-nx-reports.<tu-subdominio>.workers.dev/` en el navegador: debe decir `{"ok":true,...}`. Esa dirección más `/report` es la que va en la app (`Feedback.SEND_URL`).
