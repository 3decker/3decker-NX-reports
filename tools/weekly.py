#!/usr/bin/env python3
"""Weekly summary of the 3decker-NX reports (issues of this repository made by the app's "Send a report").

Reads the issues opened in the last N days (default 7), takes the "report" box of each (key: value lines the app wrote, format 1) and writes a summary in
Spanish as Markdown: totals by category, average rating, the games with the lowest ratings, the crashes that repeat, GPU + driver results and what to look at.

    python tools/weekly.py                      # the last 7 days, printed
    python tools/weekly.py --days 14 --out resumen.md
    python tools/weekly.py --json               # the parsed reports, for other tools

Needs GITHUB_TOKEN (or GH_TOKEN) for more than 60 requests an hour; GITHUB_REPOSITORY names the repository (default 3decker/3decker-NX-reports).
Only the standard library.
"""
import argparse
import datetime as dt
import json
import os
import re
import statistics
import sys
import urllib.request
from collections import Counter, defaultdict

REPO = os.environ.get("GITHUB_REPOSITORY", "3decker/3decker-NX-reports")
CATEGORIES = {
    "crash": "Crashes (se cerró o se congeló)",
    "build": "No compiló o no se importó",
    "graphics": "Se ve mal",
    "performance": "Va lento",
    "works": "Funciona bien",
}
SUMMARY_LABEL = "resumen"


def fetch(days):
    since = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days))
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    out, page = [], 1
    while True:
        url = f"https://api.github.com/repos/{REPO}/issues?state=all&per_page=100&page={page}&since={since.strftime('%Y-%m-%dT%H:%M:%SZ')}"
        req = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json", "User-Agent": "3decker-nx-weekly"})
        if token:
            req.add_header("Authorization", f"Bearer {token}")
        with urllib.request.urlopen(req, timeout=30) as r:
            batch = json.load(r)
        if not batch:
            break
        for i in batch:
            if "pull_request" in i:
                continue
            if i.get("state_reason") == "not_planned":   # closed as junk or a test: not counted
                continue
            if SUMMARY_LABEL in [l["name"] for l in i.get("labels", [])]:
                continue
            created = dt.datetime.strptime(i["created_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
            if created >= since:
                out.append(i)
        page += 1
    return out


def report_box(body):
    """The key: value lines of the issue's report box (the first code block), or {}"""
    if not body:
        return {}
    m = re.search(r"```(?:text)?\s*\n(.*?)```", body, re.S)
    text = m.group(1) if m else body
    rep = {}
    for line in text.splitlines():
        k, sep, v = line.partition(": ")
        if sep and re.fullmatch(r"[a-z_0-9]+", k.strip()):
            rep[k.strip()] = v.strip()
    return rep


def what_happened(body):
    """The player's own words (the box after the report), short"""
    if not body:
        return ""
    parts = re.split(r"^### .*$", body, flags=re.M)
    if len(parts) >= 3:
        t = re.split(r"^---$", parts[2], flags=re.M)[0].strip()   # the Worker's "Sent from the app" line is not the player's
        if t and t != "_No response_":
            return " ".join(t.split())[:160]
    return ""


def num(v):
    try:
        return float(str(v).split()[0])
    except (ValueError, IndexError, TypeError):
        return None


def parse(issues):
    reps = []
    for i in issues:
        r = report_box(i.get("body"))
        if not r:
            continue
        labels = [l["name"] for l in i.get("labels", [])]
        cat = r.get("category") or next((l for l in labels if l in CATEGORIES), "other")
        reps.append({
            "number": i["number"], "url": i["html_url"], "title": i["title"], "state": i["state"], "category": cat,
            "rating": num(r.get("rating")), "game": r.get("game", "?"), "gpu": r.get("gpu", "?"), "driver": r.get("driver", "System driver"),
            "device": r.get("device", "?"), "app": r.get("app", "?"), "fps_avg": num(r.get("fps_avg")), "fps_low1": num(r.get("fps_low1")),
            "drops": num(r.get("drops")), "thermal": r.get("thermal", ""), "crash": r.get("crash_id") or r.get("crash_kind") or r.get("crash_cause"),
            "crash_cause": r.get("crash_cause", ""), "settings": r.get("settings", ""), "what": what_happened(i.get("body")),
            "settings_code": r.get("settings_code", ""),
        })
    return reps


def avg(xs):
    xs = [x for x in xs if x is not None]
    return statistics.mean(xs) if xs else None


def f1(x, suffix=""):
    return "—" if x is None else f"{x:.1f}{suffix}"


def link(r):
    return f"[#{r['number']}]({r['url']})"


def summary(reps, days):
    today = dt.date.today()
    start = today - dt.timedelta(days=days)
    L = [f"# Resumen semanal de reportes · {start.isoformat()} a {today.isoformat()}", ""]
    if not reps:
        L += ["No llegaron reportes esta semana."]
        return "\n".join(L)
    cats = Counter(r["category"] for r in reps)
    L += [f"**{len(reps)} {'reporte' if len(reps) == 1 else 'reportes'}**, calificación media **{f1(avg(r['rating'] for r in reps), ' ★')}**.", "",
          "| Categoría | Reportes |", "|---|---|"]
    for k, name in CATEGORIES.items():
        if cats.get(k):
            L.append(f"| {name} | {cats[k]} |")
    L.append("")

    # what to look at first
    L += ["## Qué revisar primero", ""]
    todo = []
    crashes = Counter(r["crash"] for r in reps if r["category"] == "crash" and r["crash"])
    for c, n in crashes.most_common(3):
        games = sorted({r["game"] for r in reps if r["crash"] == c})
        todo.append(f"- **Crash repetido ({n}×):** {c} — {', '.join(games[:4])}")
    by_game = defaultdict(list)
    for r in reps:
        by_game[r["game"]].append(r)
    worst = sorted(((avg(x["rating"] for x in rs), g, rs) for g, rs in by_game.items() if avg(x["rating"] for x in rs) is not None), key=lambda t: t[0])
    for a, g, rs in worst[:3]:
        if a <= 3:
            todo.append(f"- **{g}** con {f1(a, ' ★')} de media en {len(rs)} reporte(s): {', '.join(link(x) for x in rs[:5])}")
    hot = [r for r in reps if r["thermal"][:1] in ("3", "4", "5", "6")]
    if hot:
        todo.append(f"- **Calor alto** en {len(hot)} reporte(s): {', '.join(sorted({r['game'] for r in hot})[:4])}")
    L += todo or ["- Nada urgente esta semana."]
    L.append("")

    # games
    L += ["## Por juego", "", "| Juego | Reportes | ★ media | fps media | 1 % bajo | Categorías |", "|---|---|---|---|---|---|"]
    for g, rs in sorted(by_game.items(), key=lambda t: -len(t[1])):
        cs = ", ".join(f"{CATEGORIES.get(k, k).split(' (')[0].lower()} {n}" for k, n in Counter(x["category"] for x in rs).most_common())
        L.append(f"| {g} | {len(rs)} | {f1(avg(x['rating'] for x in rs))} | {f1(avg(x['fps_avg'] for x in rs))} | {f1(avg(x['fps_low1'] for x in rs))} | {cs} |")
    L.append("")

    # GPU + driver: which works better
    L += ["## Por GPU y driver", "", "Sirve para ajustar las recomendaciones: un driver con mejor ★ y fps en la misma GPU es candidato a recomendado "
          "(primero hay que medirlo en un teléfono y anotarlo).", "",
          "| GPU | Driver | Reportes | ★ media | fps media | Crashes |", "|---|---|---|---|---|---|"]
    by_gd = defaultdict(list)
    for r in reps:
        by_gd[(r["gpu"], r["driver"])].append(r)
    for (gpu, drv), rs in sorted(by_gd.items(), key=lambda t: (t[0][0], -len(t[1]))):
        L.append(f"| {gpu} | {drv} | {len(rs)} | {f1(avg(x['rating'] for x in rs))} | {f1(avg(x['fps_avg'] for x in rs))} | {sum(1 for x in rs if x['category'] == 'crash')} |")
    L.append("")

    # every report, by category
    L += ["## Todos los reportes", ""]
    for k, name in CATEGORIES.items():
        rs = [r for r in reps if r["category"] == k]
        if not rs:
            continue
        L += [f"### {name}", ""]
        for r in rs:
            extra = []
            if r["rating"] is not None:
                extra.append("★" * int(r["rating"]))
            if r["fps_avg"] is not None:
                extra.append(f"{f1(r['fps_avg'])} fps")
            if r["crash_cause"]:
                extra.append(r["crash_cause"][:100])
            if r["what"]:
                extra.append(f"“{r['what']}”")
            L.append(f"- {link(r)} {r['game']} · {r['device']} · {r['gpu']} · {r['driver']}" + (" — " + " · ".join(extra) if extra else ""))
        L.append("")
    return "\n".join(L)


GAME_ID = re.compile(r"\(([0-9A-Fa-f]{16})\)")
CODE = re.compile(r"^3DNX1\.[A-Za-z0-9_-]{4,2000}$")


def community(reps, least=2):
    """For each game and GPU, the settings code that `least` or more "works" reports of 4-5 stars used (the most common one): the app's "Works well for
    N players with your GPU" (CommunitySettings.java). A code is only passed on when its title ID is the report's game."""
    import base64
    from collections import Counter, defaultdict
    by = defaultdict(lambda: defaultdict(list))
    for r in reps:
        code, m = r.get("settings_code") or "", GAME_ID.search(r.get("game") or "")
        if r["category"] != "works" or (r["rating"] or 0) < 4 or not m or not CODE.match(code) or not r.get("gpu") or r["gpu"] == "?":
            continue
        gid = m.group(1).upper()
        try:
            body = base64.urlsafe_b64decode(code[6:] + "=" * (-len(code[6:]) % 4)).decode("utf-8")
        except Exception:
            continue
        if not body.upper().startswith(gid + "|"):
            continue
        by[gid][r["gpu"]].append((code, r["rating"]))
    out = {}
    for gid, gpus in by.items():
        for gpu, l in gpus.items():
            code, n = Counter(c for c, _ in l).most_common(1)[0]
            if n < least:
                continue
            stars = sum(s for c, s in l if c == code) / n
            out.setdefault(gid, {})[gpu] = {"code": code, "reports": n, "stars": round(stars, 2)}
    return {"format": 1, "games": out}


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--days", type=int, default=7)
    ap.add_argument("--out")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--community", help="also write the settings that work for others (community.json) from a year of reports, to this path")
    ap.add_argument("--from-file", help="a JSON list of issues (the API's shape), instead of asking GitHub (for tests)")
    a = ap.parse_args()
    issues = json.load(open(a.from_file, encoding="utf-8")) if a.from_file else fetch(a.days)
    reps = parse(issues)
    if a.community:
        year = parse(json.load(open(a.from_file, encoding="utf-8")) if a.from_file else fetch(365))
        open(a.community, "w", encoding="utf-8", newline="\n").write(json.dumps(community(year), ensure_ascii=False, indent=1, sort_keys=True) + "\n")
    text = json.dumps(reps, ensure_ascii=False, indent=1) if a.json else summary(reps, a.days)
    if a.out:
        open(a.out, "w", encoding="utf-8", newline="\n").write(text + "\n")
    else:
        sys.stdout.reconfigure(encoding="utf-8")
        print(text)


if __name__ == "__main__":
    main()
