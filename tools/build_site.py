"""Construit le site : insère les cours (tools/cours.json) dans src/body.html, puis génère index.html.

Usage : python3 tools/build_site.py
Les .pptx sont générés séparément par tools/build_cours.js.
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BODY = ROOT / "src" / "body.html"
SKELETON = """<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
"""


def cours_html(cours):
    e = html.escape
    cards = []
    for c in cours:
        cards.append(
            f'''      <article class="course" style="--accent:#{c["accent"]}">
        <span class="meta">{e(c["public"])}</span>
        <h4>{e(c["titre"])}</h4>
        <p class="muted">{e(c["sous_titre"])}</p>
        <ol class="course-toc">{"".join(f"<li>{e(d['t'])}</li>" for d in c["diapos"])}</ol>
        <div class="course-actions">
          <button type="button" class="btn" data-course="{e(c["id"])}">Feuilleter l’aperçu</button>
          <a class="btn btn-quiet" href="assets/cours/{e(c["fichier"])}" download>Télécharger (.pptx)</a>
        </div>
      </article>'''
        )
    data = json.dumps(cours, ensure_ascii=False).replace("</", "<\\/")
    return (
        '    <div class="courses">\n' + "\n".join(cards) + "\n    </div>\n"
        f'    <script type="application/json" id="cours-data">{data}</script>\n'
    )


def main():
    cours = json.loads((ROOT / "tools" / "cours.json").read_text(encoding="utf-8"))
    body = BODY.read_text(encoding="utf-8")
    body = re.sub(
        r"(<!-- cours:debut -->\n).*?(\s*<!-- cours:fin -->)",
        lambda m: m.group(1) + cours_html(cours).rstrip("\n") + m.group(2),
        body,
        flags=re.S,
    )
    BODY.write_text(body, encoding="utf-8")
    head, sep, rest = body.partition("</style>\n\n")
    index = SKELETON + head + sep + "</head>\n<body>\n" + rest + "</body>\n</html>\n"
    (ROOT / "index.html").write_text(index, encoding="utf-8")
    print("index.html régénéré")


if __name__ == "__main__":
    main()
