"""Chuyển model tải về (FBX, OBJ, GLTF) sang GLB bằng Blender, chạy không giao diện.
scripts/import-library.mjs gọi file này; thường không cần chạy tay.

  blender --background --factory-startup --python tools/blender/convert_to_glb.py -- <vào> <ra.glb>
"""

import os
import sys

import bpy

src, dst = sys.argv[sys.argv.index("--") + 1 :][:2]
ext = os.path.splitext(src)[1].lower()

bpy.ops.wm.read_factory_settings(use_empty=True)
if ext == ".fbx":
    bpy.ops.import_scene.fbx(filepath=src)
elif ext == ".obj":
    bpy.ops.wm.obj_import(filepath=src)
elif ext in (".gltf", ".glb"):
    bpy.ops.import_scene.gltf(filepath=src)
else:
    raise SystemExit(f"Không hỗ trợ định dạng {ext}")

os.makedirs(os.path.dirname(dst), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=dst, export_format="GLB", export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
print("converted", dst)
