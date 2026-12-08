"""Gera uma página offline com o índice e as fichas de marcenaria do apê."""

from html import escape
from pathlib import Path
import re
import unicodedata
from urllib.parse import quote, unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "Planejados do apê.md"
OUTPUT = ROOT / "Abrir projetos.html"
PROJECTS = ROOT / "Projetos"


def slug(value):
    letters = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", letters.lower()).strip("-")


def page_id(file):
    return "inicio" if file == INDEX else slug(file.parent.name)


def link_url(source, address, documents):
    url = urlsplit(address.strip("<>"))
    if url.scheme in {"https", "http", "mailto"}:
        return address
    if url.scheme or url.netloc:
        raise ValueError(f"Endereço inesperado em {source.name}: {address}")
    target = (source.parent / unquote(url.path)).resolve() if url.path else source
    fragment = unquote(url.fragment)
    if target in documents:
        anchor = page_id(target)
        return "#" + (f"{anchor}--{slug(fragment)}" if fragment else anchor)
    relative = target.relative_to(ROOT).as_posix()
    return quote(relative) + ("#" + quote(fragment) if fragment else "")


# As fichas usam links, ênfase, código, parágrafos, listas, cabeçalhos e tabelas.
INLINE = re.compile(r"(\[[^\]]+\]\((?:<[^>]+>|[^)]+)\)|\*\*[^*]+\*\*|`[^`]+`)")


def inline(line, source, documents):
    rendered = []
    for token in INLINE.split(line):
        if token.startswith("[") and "](" in token and token.endswith(")"):
            label, address = token[1:-1].split("](", 1)
            href = escape(link_url(source, address, documents), quote=True)
            rendered.append(f'<a href="{href}">{inline(label, source, documents)}</a>')
        elif token.startswith("**") and token.endswith("**"):
            rendered.append(f"<strong>{escape(token[2:-2])}</strong>")
        elif token.startswith("`") and token.endswith("`"):
            rendered.append(f"<code>{escape(token[1:-1])}</code>")
        else:
            rendered.append(escape(token))
    return "".join(rendered)


def split_cells(line):
    return [cell.strip() for cell in line.strip().strip("|").split("|")]


def markdown(source, documents):
    lines = source.read_text(encoding="utf-8-sig").splitlines()
    result = []
    section = page_id(source)
    pos = 0
    while pos < len(lines):
        line = lines[pos].strip()
        pos += 1
        if not line:
            continue
        heading = re.match(r"^(#{1,6})\s+(.+)", line)
        if heading:
            depth, title = len(heading[1]), heading[2]
            tag = min(6, depth + (source != INDEX))
            anchor = section if depth == 1 else f"{section}--{slug(title)}"
            result.append(f'<h{tag} id="{anchor}">{inline(title, source, documents)}</h{tag}>')
        elif line.startswith("|") and pos < len(lines) and re.fullmatch(r"[\s|:\-]+", lines[pos]):
            columns = split_cells(line)
            pos += 1
            result.append('<div class="table-wrap"><table><thead><tr>')
            for cell in columns:
                result.append(f'<th scope="col">{inline(cell, source, documents)}</th>')
            result.append("</tr></thead><tbody>")
            while pos < len(lines) and lines[pos].lstrip().startswith("|"):
                cells = split_cells(lines[pos])
                if len(cells) != len(columns):
                    raise ValueError(f"{source.name}, linha {pos + 1}: número de colunas diferente")
                result.append("<tr>")
                for label, cell in zip(columns, cells):
                    result.append(f'<td data-label="{escape(label, quote=True)}">{inline(cell, source, documents)}</td>')
                result.append("</tr>")
                pos += 1
            result.append("</tbody></table></div>")
        elif re.match(r"^(?:[-*]|\d+\.)\s+", line):
            ordered = line[0].isdigit()
            style = "ol" if ordered else "ul"
            pattern = r"^\d+\.\s+" if ordered else r"^[-*]\s+"
            result.append(f"<{style}>")
            while True:
                result.append(f"<li>{inline(re.sub(pattern, '', line), source, documents)}</li>")
                if pos == len(lines) or not re.match(pattern, lines[pos].strip()):
                    break
                line = lines[pos].strip()
                pos += 1
            result.append(f"</{style}>")
        else:
            paragraph = [line]
            while pos < len(lines) and lines[pos].strip() and not re.match(r"^(?:#|\||[-*]\s|\d+\.\s)", lines[pos].strip()):
                paragraph.append(lines[pos].strip())
                pos += 1
            result.append(f"<p>{inline(' '.join(paragraph), source, documents)}</p>")
    return "\n".join(result)


STYLE = """
* { box-sizing: border-box }
html { scroll-padding-top: 1.5rem }
body { margin: 0; background: #f6f5f1; color: #202c26; font: 1rem/1.58 "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif }
a { color: #215944; text-decoration-thickness: 1px; text-underline-offset: .18em; overflow-wrap: anywhere }
a:hover { color: #0c3424; text-decoration-thickness: 2px }
a:focus-visible { outline: 3px solid #9a541f; outline-offset: 3px }
.layout { max-width: 1380px; margin: auto; padding: 3rem clamp(1rem,4vw,4rem); display: grid; grid-template-columns: 13rem minmax(0,1fr); gap: clamp(1.5rem,4vw,4rem) }
nav { align-self: start; position: sticky; top: 2rem; padding: 1rem 0 }
nav strong { font-size: .82rem; color: #55665d }
nav ul { list-style: none; padding: 0; margin: .6rem 0 }
nav a { display: block; padding: .45rem .65rem; text-decoration: none; border-left: 2px solid #c4cec5 }
nav a:hover, nav a[aria-current] { background: #e7ece5; border-color: #30674e }
article { border: 1px solid #d8ded6; border-radius: .75rem; background: #fffefa; padding: clamp(1rem,3.2vw,2.7rem); margin-bottom: 1.5rem }
h1,h2,h3,h4 { line-height: 1.18; margin: 1.65em 0 .55em; color: #203d2e; text-wrap: balance }
article > :first-child { margin-top: 0 }
h1 { font-size: clamp(2rem,4.5vw,3.5rem); letter-spacing: -.045em }
h2 { font-size: clamp(1.55rem,2.75vw,2.25rem); letter-spacing: -.03em }
h3 { font-size: 1.25rem } p { margin: .85em 0; max-width: 90ch } li + li { margin-top: .45em }
.table-wrap { margin: 1.15rem 0; overflow-x: auto }
table { width: 100%; border-collapse: collapse; font-size: .91rem }
th, td { padding: .65rem .7rem; text-align: left; vertical-align: top; border-bottom: 1px solid #dce2da }
th { color: #2e4839; background: #eaf0e8; font-weight: 650 }
td:first-child { font-weight: 600 }
code { background: #eff2ec; padding: .08em .25em; border-radius: .2em; font-size: .92em; overflow-wrap: anywhere }
@media(max-width:800px) { .layout { display: block; padding-top: .8rem } nav { position: static } nav ul { display:flex; flex-wrap:wrap; gap:.4rem } nav a { border: 1px solid #c4cec5; border-radius:.3rem; padding:.35rem .55rem } }
@media(max-width:600px) { body { font-size: .97rem } article { padding: 1.05rem; border-radius: .45rem } table,tbody,tr,td { display:block } thead { position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden } tr { padding:.45rem 0; border-bottom:1px solid #c3cfc2 } td { border:0; padding:.16rem 0 .35rem; overflow-wrap:anywhere } td:before { content:attr(data-label); display:block; font-weight:600; font-size:.78rem; color:#516658 } }
@media print { body { background:white; font-size:10pt } .layout { display:block; padding:0 } nav { display:none } article { border:0; padding:0; margin:0 } article + article { break-before: page } a { color:inherit } tr { break-inside:avoid } }
"""


def main():
    fichas = sorted(
        (file for file in PROJECTS.glob("*/*.md")
         if file.name == "Ficha.md" or not (file.parent / "Ficha.md").is_file()),
        key=lambda file: slug(file.parent.name),
    )
    documents = [INDEX, *fichas]
    if len({page_id(file) for file in documents}) != len(documents):
        raise ValueError("Cada ambiente precisa de uma única ficha na pasta principal.")
    names = ["Visão geral"] + [file.parent.name for file in fichas]
    nav = "".join(f'<li><a href="#{page_id(doc)}">{escape(name)}</a></li>' for doc, name in zip(documents, names))
    body = "\n".join(f'<article>{markdown(doc, documents)}</article>' for doc in documents)
    html = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Móveis planejados do apê</title>
<style>{STYLE}</style></head><body><div class="layout"><nav aria-label="Índice dos projetos"><strong>Projetos do apê</strong><ul>{nav}</ul></nav>
<main>{body}</main></div></body></html>"""
    OUTPUT.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    main()
