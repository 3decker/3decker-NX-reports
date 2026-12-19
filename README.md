# 3decker-NX · Reportes

**Español.** Aquí llegan los reportes que los jugadores envían desde la app [3decker-NX](https://github.com/3decker/3decker-NX) con **Enviar reporte**: cuando un juego se cierra, no compila, se ve mal, va lento o funciona bien. La app llena sola el juego, el teléfono, la GPU, el driver, los ajustes y cómo funcionó la última partida (fps, bajones, calor). No incluye nombres de archivos, carpetas ni cuentas.

Cada lunes se publica un **Resumen semanal** (etiqueta `resumen`) con los crashes que se repiten, los juegos con peor calificación y qué driver va mejor en cada GPU. Sirve para mejorar los ajustes y las recomendaciones de la app.

Para enviar un reporte, usa el botón de la app: así llegan todos los datos. Los reportes son públicos.

**English.** Reports players send from the 3decker-NX app with **Send a report**: a game that crashed, did not build, draws wrong, runs slowly or works well. The app fills in the game, phone, GPU, driver, settings and how the last session ran; no file names, folders or accounts. A weekly summary is opened every Monday (label `resumen`). Please report from the app, so every detail is there.

## Categorías / Categories

| Etiqueta | Qué significa |
|---|---|
| `crash` | Se cerró o se congeló |
| `build` | No compiló o no se importó |
| `graphics` | Se ve mal |
| `performance` | Va lento o da tirones |
| `works` | Funciona bien |

## Resumen a mano / Summary by hand

```
python tools/weekly.py --days 7
```
