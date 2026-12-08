"""Empacota em um HTML offline a cozinha atual e as peças vigentes da sala de dezembro."""
import base64
import json
import re
import struct
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[1]
PROJECTS = ROOT / "Projetos"
SOCIAL = PROJECTS / "Área social"
KITCHEN = PROJECTS / "Cozinha e jantar"
VIEWER = PROJECTS / "Office do Stenio" / "viewer"


def encoded(data):
    return base64.b64encode(data).decode("ascii")


def berlin_texture():
    asset = PROJECTS / "Arquitetura" / "Ceusa Berlin Bege - textura 2x2.jpg"
    return "data:image/jpeg;base64," + encoded(asset.read_bytes())


def living_room():
    source = PROJECTS / "Sala e lavabo" / "Sala e painéis - comparar MDF em 3D.html"
    match = re.search(r'<script\b[^>]*id="model"[^>]*>([^<]+)</script>', source.read_text("utf-8"))
    data = base64.b64decode(match[1])
    size = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + size])
    binary = bytearray(data[28 + size:])
    roots = gltf["scenes"][0]["nodes"]
    originals = gltf["nodes"]
    # Integram-se as peças ativas do GLB. A porta A, sua alvenaria e o piso vêm da cozinha.
    keep = [i for i in roots if i < 108 or 122 <= i <= 137 or i in
            {175, 186, 187, 188, 189, 191} or 180 <= i <= 185 or i >= 197]
    keep = [i for i in keep if not originals[i]["name"].startswith(("Ambiente.Porcelanato", "Ambiente.Juntas"))]
    gltf["scenes"][0]["nodes"] = keep
    for i in keep:
        node = originals[i]
        node.setdefault("extras", {})["nomeOriginal"] = node["name"]
        if "mesh" not in node or node.get("scale") or node.get("rotation"):
            continue
        # Acerta o topo do painel e da estante ao pé-direito medido. Preserva rack, TV e lareira.
        for primitive in gltf["meshes"][node["mesh"]]["primitives"]:
            acc = gltf["accessors"][primitive["attributes"]["POSITION"]]
            if acc["max"][1] < 2.21:
                continue
            assert acc["componentType"] == 5126 and acc["type"] == "VEC3"
            view = gltf["bufferViews"][acc["bufferView"]]
            offset = view.get("byteOffset", 0) + acc.get("byteOffset", 0) + 4
            heights = []
            for k in range(acc["count"]):
                position = offset + k * view.get("byteStride", 12)
                y = struct.unpack_from("<f", binary, position)[0]
                if i == 188 and abs(y - 2.205) < .001:
                    y = 2.15
                if y > 2.205:
                    y = 2.205 + (y - 2.205) * (.251 / .275)
                struct.pack_into("<f", binary, position, y)
                heights.append(y)
            acc["min"][1], acc["max"][1] = min(heights), max(heights)
    metadata = json.dumps(gltf, separators=(",", ":")).encode()
    metadata += b" " * (-len(metadata) % 4)
    size = 28 + len(metadata) + len(binary)
    return encoded(struct.pack("<4sII", b"glTF", 2, size) +
                   struct.pack("<I4s", len(metadata), b"JSON") + metadata +
                   struct.pack("<I4s", len(binary), b"BIN\0") + binary)


def main():
    from html import escape
    template = (SOCIAL / "area-social.template.html").read_text("utf-8")
    kitchen = "\n".join((KITCHEN / file).read_text("utf-8") for file in ("eletros-midea.js", "cozinha-jantar.js"))
    pdf = PROJECTS / "Arquitetura" / "ACS - MARCENARIA R02.pdf"
    with fitz.open(pdf) as doc:
        sheet = doc[23].get_pixmap(matrix=fitz.Matrix(1.25, 1.25))
    license_text = escape((VIEWER / "LICENSE").read_text("utf-8"))
    content = {
        "BERLIN": berlin_texture(),
        "SALA": json.dumps(living_room()),
        "WOOD": "data:image/jpeg;base64," + encoded((VIEWER / "Carvalho Brun - Duratex.jpg").read_bytes()),
        "SHEET": "data:image/png;base64," + encoded(sheet.tobytes("png")),
        "PLAN": (KITCHEN / "Planta de implantação.svg").read_text("utf-8").replace('id="title"', 'id="titulo-planta"').replace('id="desc"', 'id="descricao-planta"').replace('aria-labelledby="title desc"', 'aria-labelledby="titulo-planta descricao-planta"'),
        "THREE": (VIEWER / "three.min.js").read_text("utf-8"),
        "ORBIT": (VIEWER / "OrbitControls.js").read_text("utf-8"),
        "LOADER": (SOCIAL / "GLTFLoader-r128.js").read_text("utf-8"),
        "INTEGRATION": (SOCIAL / "area-social.js").read_text("utf-8"),
        "SOFA": (SOCIAL / "sofa.js").read_text("utf-8"),
        "KITCHEN": kitchen,
        "LICENSE": license_text,
    }
    page = re.sub(r"@@([A-Z]+)@@", lambda m: content[m[1]], template)
    out = SOCIAL / "Apartamento 161 - Área social em 3D.html"
    out.write_text(page, encoding="utf-8")
    print(out.name, out.stat().st_size)


if __name__ == "__main__":
    main()
