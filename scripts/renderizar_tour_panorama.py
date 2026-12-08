"""Renderiza panoramas do tour em Cycles (bpy 4.5), a partir de exportar_tour_panorama.py.

Uso: python scripts/renderizar_tour_panorama.py closet estar --width 2048 --samples 16
Longitude central = -Z no Three.js; direita = +X; norte da imagem = +Y.
"""

import argparse
import json
import math
from pathlib import Path
import tempfile
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(tempfile.gettempdir()) / "ap-cycles-models"
DEST = ROOT / "Projetos" / "Panoramas"
SOCIAL = {"estar", "jantar", "cozinha", "lavabo", "varanda", "lavanderia"}


def to_blender(v):
    return Vector((v[0], -v[2], v[1]))


def area(name, pos, target, energy, rgb, size, width=None):
    light = bpy.data.lights.new(name, "AREA")
    light.energy, light.color = energy, rgb
    light.shape = "RECTANGLE" if width else "DISK"
    light.size = size
    if width:
        light.size_y = width
    obj = bpy.data.objects.new(name, light)
    bpy.context.collection.objects.link(obj)
    obj.location = to_blender(pos)
    obj.rotation_euler = (
        (to_blender(target) - obj.location).to_track_quat("-Z", "Y").to_euler()
    )
    return obj


def principled(mat):
    if mat and mat.use_nodes:
        return next(
            (n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None
        )


def surface_details():
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        name = obj.name.lower()
        mat = obj.active_material
        node = principled(mat)
        if not node:
            continue
        if "espelho" in name and (
            "espelho de" in name or "espelho da" in name or "espelho · porta" in name
        ):
            node.inputs["Metallic"].default_value = 0.99
            node.inputs["Roughness"].default_value = 0.035
            node.inputs["Base Color"].default_value = (0.92, 0.95, 0.95, 1)
        if mat.name.startswith("glass") or "vidro temperado" in name:
            node.inputs["Transmission Weight"].default_value = 1
            node.inputs["Alpha"].default_value = 0.28
            node.inputs["IOR"].default_value = 1.45
            node.inputs["Roughness"].default_value = 0.045
    for mat in bpy.data.materials:
        node = principled(mat)
        if not node:
            continue
        nt = mat.node_tree
        if mat.name in {"white", "wood", "lightwood", "dark", "stone", "trim", "metal"}:
            edge = nt.nodes.new("ShaderNodeBevel")
            edge.inputs["Radius"].default_value = 0.0018
            edge.samples = 2
            nt.links.new(edge.outputs[0], node.inputs["Normal"])
        if mat.name in {"fabric", "linen", "beige"} or mat.name.startswith("shirt"):
            coords = nt.nodes.new("ShaderNodeTexCoord")
            grain = nt.nodes.new("ShaderNodeTexNoise")
            nt.links.new(coords.outputs["Object"], grain.inputs[0])
            grain.inputs["Scale"].default_value = (
                670 if mat.name.startswith("shirt") else 470
            )
            grain.inputs["Detail"].default_value = 1.5
            bump = nt.nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = 0.14
            bump.inputs["Distance"].default_value = 0.0016
            nt.links.new(grain.outputs[0], bump.inputs["Height"])
            nt.links.new(bump.outputs["Normal"], node.inputs["Normal"])
            node.inputs["Sheen Weight"].default_value = 0.38


def lights(scene, room, day):
    for obj in list(scene.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)
    sky = scene.world.node_tree.nodes["Background"]
    sky.inputs[0].default_value = (
        (0.78, 0.85, 1.0, 1) if day else (0.08, 0.155, 0.35, 1)
    )
    sky.inputs[1].default_value = 0.36 if day else 0.025
    white = (0.91, 0.94, 1.0)
    warm = (1.0, 0.65, 0.34)
    neutral = (1.0, 0.86, 0.67)
    if room in SOCIAL:
        area(
            "Luz da sacada",
            (-5.48, 1.69, 3.30),
            (-2.80, 0.75, 3.8),
            300 if day else 16,
            white if day else (0.18, 0.36, 1),
            1.95,
            2.03,
        )
        for i, (x, z) in enumerate(
            [
                (-4.62, 3.50),
                (-2.27, 3.78),
                (0.79, 2.32),
                (3.35, 1.87),
                (-1.50, 0.82),
                (-6.8, 4.32),
                (7.18, 0.75),
            ]
        ):
            area(
                "Iluminação do teto " + str(i),
                (x, 2.40, z),
                (x, 0, z),
                (17 if day else 16) if i != 4 else (11 if day else 9),
                neutral if day else warm,
                0.65 if day else 0.19,
            )
        if not day:
            area(
                "Luz do cortineiro",
                (-3.75, 2.36, 5.18),
                (-3.75, 1.62, 5.35),
                24,
                (1, 0.54, 0.22),
                2.88,
                0.025,
            )
            area(
                "Luz junto ao sofá",
                (-4.8, 2.36, 4.92),
                (-5.10, 0.38, 4.2),
                16,
                (1, 0.64, 0.34),
                0.13,
            )
        for i in range(6):
            y = [0.885, 1.191, 1.498, 1.804, 2.111, 2.439][i]
            area(
                "LED da estante " + str(i),
                (-1.443, y - 0.014, 1.94),
                (-1.443, y - 0.17, 1.78),
                2.0 if day else 4.3,
                (1, 0.62, 0.30),
                0.88,
                0.012,
            )
        for x in [0.031, 0.91]:
            area(
                "LED da cristaleira",
                (x, 1.22, 0.70),
                (0.47, 1.20, 0.2),
                3 if day else 5,
                warm,
                0.025,
                1.98,
            )
        for y in [1.51, 1.87, 2.38]:
            area(
                "LED do café",
                (1.54, y - 0.015, 0.47),
                (1.54, y - 0.29, 0.15),
                2.3 if day else 3.5,
                warm,
                1.09,
                0.014,
            )
    else:
        dims = {
            "closet": (1.6, 2.63),
            "suite": (3.54, 3.95),
            "sacada": (2.76, 0.96),
            "office-stenio": (3, 3.82),
            "office-carol": (3.24, 3.34),
            "banho-suite": (1.6, 2.54),
            "banho-social": (1.46, 2.38),
            "corredor": (3.18, 0.98),
        }
        w, d = dims[room]
        if room == "office-stenio":
            # Janela da ZC1 na parede oeste, entre o peitoril a 0,90 e a verga a 2,10 m.
            area(
                "Luz da janela oeste",
                (-1.475, 1.50, 0),
                (1.18, 1.02, 0.05),
                128 if day else 2.5,
                white if day else (0.22, 0.38, 1),
                1.37,
                1.16,
            )
        else:
            key_x = 0 if room == "closet" else -0.18 * w
            area(
                "Luz difusa do ambiente",
                (key_x, 2.30, d * 0.32),
                (0, 0.7, -d * 0.28),
                w * d * (7.0 if day else 0.42),
                white if day else neutral,
                0.66 * w,
                0.32 * d,
            )
        downlights = (
            ((-0.80, 0), (0.80, 0))
            if room == "corredor"
            else ((0, -d * 0.26), (0, d * 0.24))
        )
        for x, z in downlights:
            area(
                "Luz de teto",
                (x, 2.425, z),
                (x if room == "corredor" else -0.20 * w, 0.65, z),
                w * d * (1.5 if day else 2.2),
                neutral if day else warm,
                0.28 if day else 0.14,
            )
        if room == "closet":
            area(
                "Luz do espelho",
                (w / 2 - 0.17, 1.72, 0),
                (0.2, 1.02, 0),
                3 if day else 8,
                (1, 0.66, 0.36),
                0.72,
                0.018,
            )
            for z, length in [(-0.985, 0.64), (-0.165, 1.0), (0.82, 0.97)]:
                area(
                    "LED sob o varão",
                    (-0.505, 1.919, z),
                    (-0.59, 1.25, z),
                    1.8 if day else 4.1,
                    (1, 0.70, 0.41),
                    length - 0.05,
                    0.012,
                )
    for mat in bpy.data.materials:
        node = principled(mat)
        if not node:
            continue
        if mat.name == "sky":
            node.inputs["Base Color"].default_value = (
                (0.63, 0.77, 0.90, 1) if day else (0.025, 0.05, 0.11, 1)
            )
            node.inputs["Emission Color"].default_value = (
                (0.64, 0.83, 1, 1) if day else (0.07, 0.14, 0.36, 1)
            )
            node.inputs["Emission Strength"].default_value = 1.3 if day else 0.26
        elif mat.name == "light" or mat.get("luminary"):
            node.inputs["Emission Color"].default_value = (1, 0.72, 0.43, 1)
            node.inputs["Emission Strength"].default_value = 2.3 if day else 4.0


def load(name, args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    bpy.ops.import_scene.gltf(
        filepath=str(CACHE / (name + ".glb")), import_pack_images=True
    )
    for mat in bpy.data.materials:
        node = principled(mat)
        if (
            node
            and node.inputs["Emission Strength"].default_value > 0.1
            and any(node.inputs["Emission Color"].default_value[:3])
        ):
            mat["luminary"] = True
    surface_details()
    scene.render.engine = "CYCLES"
    scene.cycles.device = "GPU" if use_gpu() else "CPU"
    print("CYCLES:", scene.cycles.device, flush=True)
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 3
    scene.cycles.sample_clamp_indirect = 3
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.width // 2
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    scene.world = bpy.data.worlds.new("Ambiente")
    scene.world.use_nodes = True
    scene.view_settings.view_transform = "AgX"
    cam = bpy.data.cameras.new("Tour 360")
    cam.type = "PANO"
    cam.panorama_type = "EQUIRECTANGULAR"
    cam.clip_start = 0.015
    obj = bpy.data.objects.new("Câmera da visita", cam)
    scene.collection.objects.link(obj)
    scene.camera = obj
    obj.rotation_euler = (math.pi / 2, 0, 0)
    return scene


def use_gpu():
    prefs = bpy.context.preferences.addons["cycles"].preferences
    gpu = False
    for backend in ["OPTIX", "CUDA"]:
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
            for device in prefs.devices:
                device.use = device.type == backend
                if device.use:
                    gpu = True
            if gpu:
                print("DISPOSITIVO:", backend, flush=True)
                break
        except TypeError:
            pass
    return gpu


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("rooms", nargs="*")
    parser.add_argument("--width", type=int, default=2048)
    parser.add_argument("--samples", type=int, default=16)
    parser.add_argument("--output", type=Path, default=DEST)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    cameras = json.loads((CACHE / "cameras.json").read_text())
    current = None
    for room in args.rooms or cameras:
        name = "social" if room in SOCIAL else room
        if current != name:
            scene = load(name, args)
            current = name
        scene.camera.location = to_blender(cameras[room])
        for day in [True, False]:
            lights(scene, room, day)
            scene.view_settings.exposure = -0.12 if day else -0.58
            path = args.output / (room + ("-dia" if day else "-noite") + ".jpg")
            scene.render.filepath = str(path)
            bpy.ops.render.render(write_still=True)
            print("PANORAMA:", path, flush=True)


if __name__ == "__main__":
    main()
