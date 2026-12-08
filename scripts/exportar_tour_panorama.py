"""Exporta a geometria ativa dos ambientes para render offline em Cycles.

Use o Python com playwright. Os GLBs intermediários ficam no diretório temporário.
"""

import argparse
import base64
import hashlib
import json
from pathlib import Path
import tempfile
from urllib.request import urlopen

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(tempfile.gettempdir()) / "ap-cycles-models"
EXPORTER = (
    "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/GLTFExporter.js"
)
CHECKSUM = "a228cae09518e5034600a1aec65c3b3453f706f8943e542721c63c5e5727499c"
SOCIAL = {"estar", "jantar", "cozinha", "lavabo", "varanda", "lavanderia"}


def exporter():
    path = CACHE / "GLTFExporter-r128.js"
    if not path.exists():
        with urlopen(EXPORTER, timeout=30) as stream:
            data = stream.read()
        if hashlib.sha256(data).hexdigest() != CHECKSUM:
            raise ValueError("O exportador não corresponde à revisão fixada.")
        path.write_bytes(data)
    return path.read_text("utf-8")


EXPORT = """async () => {
    const out = new THREE.Scene(), materialNames = new Map();
    for(const [k,m] of Object.entries(tourMaterials))materialNames.set(m,k);
    if(typeof acabamentosMidea!=='undefined'){
        for(const [nome,material] of acabamentosMidea){
            materialNames.set(material,'Midea '+nome);
        }
    }
    const converted = new Map();
    function clean(m){
        if(converted.has(m))return converted.get(m);
        const c=m.clone();c.userData={};
        c.name=materialNames.get(m)||m.name||('ProjectMaterial'+converted.size);
        c.envMap=null;
        converted.set(m,c);return c;
    }
    stage.updateMatrixWorld(true);
    stage.traverseVisible(obj=>{
        if(!obj.isMesh || obj.material.visible===false || obj.name==='Reflexo do perfil de LED')return;
        if(obj.material.isMeshBasicMaterial && obj.material.transparent)return;
        const m=Array.isArray(obj.material)?obj.material.map(clean):clean(obj.material);
        const copy=new THREE.Mesh(obj.geometry,m);
        copy.name=obj.name||obj.parent?.name||'Peça';
        copy.matrixAutoUpdate=false;copy.matrix.copy(obj.matrixWorld);out.add(copy);
    });
    const result=await new Promise((res,rej)=>{try {new THREE.GLTFExporter().parse(out,res,{binary:true,onlyVisible:true,forceIndices:true})}catch(e){rej(e)}});
    const data=new Uint8Array(result);let plain='';
    for(let i=0;i<data.length;i+=24576)plain+=String.fromCharCode(...data.subarray(i,i+24576));
    return btoa(plain);
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("rooms", nargs="*")
    args = parser.parse_args()
    CACHE.mkdir(exist_ok=True)
    html = (ROOT / "Projetos" / "Apartamento 161 - Tour 360.html").read_text("utf-8")
    hook = "window.requestTourDraw=redraw;"
    assert html.count(hook) == 1
    html = html.replace(
        hook,
        hook + "window.exportStage=" + EXPORT + ";window.jump=enter;"
        "window.roomPose=()=>({pos:camera.position.toArray(),key:id});",
    )
    target = CACHE / "export.html"
    target.write_text(html, "utf-8")
    models = set()
    poses = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            channel="msedge", args=["--enable-unsafe-swiftshader"]
        )
        page = browser.new_page(offline=True, reduced_motion="reduce")
        page.goto(target.as_uri(), wait_until="load")
        page.wait_for_selector(".way", state="attached")
        page.add_script_tag(content=exporter())
        for key in args.rooms or page.locator("#room option").evaluate_all(
            "a=>a.map(o=>o.value)"
        ):
            page.evaluate("k=>window.jump(k)", key)
            page.wait_for_timeout(80)
            poses[key] = page.evaluate("roomPose().pos")
            model = "social" if key in SOCIAL else key
            if model in models:
                continue
            if model == "social":
                page.wait_for_function(
                    "acabamentosMidea.size === 4 && [...acabamentosMidea.values()]"
                    ".every(m=>m.map?.image?.complete && m.map.image.naturalWidth>0)"
                )
            blob = page.evaluate("exportStage()")
            path = CACHE / (model + ".glb")
            path.write_bytes(base64.b64decode(blob))
            print(path.name, path.stat().st_size, flush=True)
            models.add(model)
        browser.close()
    manifest = CACHE / "cameras.json"
    old = json.loads(manifest.read_text()) if manifest.exists() else {}
    old.update(poses)
    manifest.write_text(json.dumps(old))


if __name__ == "__main__":
    main()
