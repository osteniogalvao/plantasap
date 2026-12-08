"""Empacota o tour offline com os modelos vigentes e a planta do caderno R02."""
from pathlib import Path
import re
import json
import fitz
from gerar_area_social import ROOT, PROJECTS, KITCHEN, SOCIAL, VIEWER, living_room, encoded, berlin_texture


def main():
    scripts = ROOT / "scripts"
    with fitz.open(PROJECTS / "Arquitetura" / "ACS - MARCENARIA R02.pdf") as doc:
        # A folha 27 tem a planta completa e apenas quatro chamadas de marcenaria.
        clip = fitz.Rect(83, 123, 814, 541) / fitz.Matrix(1.15, 1.15)
        plan = doc[26].get_pixmap(matrix=fitz.Matrix(2.4, 2.4), clip=clip)
    with fitz.open(PROJECTS / "Arquitetura" / "Final 01 - planta cotada.pdf") as doc:
        measured = doc[0].get_pixmap(matrix=fitz.Matrix(2.6, 2.6))
    panoramas = {}
    for day in sorted((PROJECTS / "Panoramas").glob("*-dia.jpg")):
        room = day.name.removesuffix("-dia.jpg")
        night = day.with_name(room + "-noite.jpg")
        if night.is_file():
            panoramas[room] = {mode: encoded(file.read_bytes()) for mode, file in (("dia", day), ("noite", night))}
    parts = {
        "VINYL": "data:image/jpeg;base64," + encoded((PROJECTS / "Arquitetura" / "Nuova Viterno - textura 2x6.jpg").read_bytes()),
        "PANORAMAS": json.dumps(panoramas, separators=(",", ":")),
        "BERLIN": berlin_texture(),
        "PLAN": "data:image/png;base64," + encoded(plan.tobytes("png")),
        "COTAS": "data:image/png;base64," + encoded(measured.tobytes("png")),
        "SALA": json.dumps(living_room()),
        "WOOD": "data:image/jpeg;base64," + encoded((VIEWER / "Carvalho Brun - Duratex.jpg").read_bytes()),
    }
    sources = {"THREE": VIEWER / "three.min.js", "LOADER": SOCIAL / "GLTFLoader-r128.js",
               "SOCIAL": SOCIAL / "area-social.js", "SOFA": SOCIAL / "sofa.js", "KITCHEN": KITCHEN / "cozinha-jantar.js",
               "ADAPTER": scripts / "tour-social.js", "SERVICE": scripts / "tour-servico.js",
               "PRIVATE": scripts / "tour-intimos.js", "ROOMS": scripts / "tour-rooms.js",
               "BUILDER": scripts / "tour-builder.js", "TOUR": scripts / "tour-view.js",
               "LIGHT": scripts / "tour-light.js", "PANOVIEW": scripts / "tour-panorama.js"}
    parts.update({name: path.read_text("utf-8") for name, path in sources.items()})
    parts["KITCHEN"] = (KITCHEN / "eletros-midea.js").read_text("utf-8") + "\n" + parts["KITCHEN"]
    html = re.sub(r"@@([A-Z]+)@@", lambda m: parts[m[1]], (scripts / "tour.template.html").read_text("utf-8"))
    target = PROJECTS / "Apartamento 161 - Tour 360.html"
    target.write_text(html, encoding="utf-8")
    print(target.name, target.stat().st_size)


if __name__ == "__main__":
    main()
