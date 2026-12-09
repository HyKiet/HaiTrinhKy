"""Bộ hàm dựng map sa bàn bằng code trong Blender. Dùng chung cho mọi chương.

Hệ trục (Blender): X = đông, Y = bắc, Z = lên. Sa bàn rộng 8 x 8 (từ -4 đến 4).
Mặt nước trong game ở độ cao 0,1: mọi thứ thấp hơn 0,1 sẽ chìm dưới nước.
Sang three.js: Y của Blender thành -Z, nên phía bắc nằm ở phía xa camera mặc định.
"""

import json
import math
import os
import random

import bmesh
import bpy

WATER_Z = 0.1

# Bảng màu "Sa bàn giấy dó", dùng chung với game: src/engine3d/palette.json (mã hex sRGB).
# Đổi màu ở file JSON đó là đổi cả map dựng bằng Blender lẫn model kho trong game.
_PALETTE_FILE = os.path.join(os.path.dirname(__file__), "..", "..", "..", "src", "engine3d", "palette.json")
with open(_PALETTE_FILE, encoding="utf-8") as f:
    PALETTE = {k: tuple(int(v[i : i + 2], 16) / 255 for i in (1, 3, 5)) for k, v in json.load(f).items()}


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root = bpy.data.collections.new("EXPORT")
    bpy.context.scene.collection.children.link(root)
    return root


def new_collection(parent, name):
    col = bpy.data.collections.new(name)
    parent.children.link(col)
    return col


def material(name):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes["Principled BSDF"]
        # Bảng màu ghi theo sRGB (như mã màu trong Photoshop); Blender cần giá trị tuyến tính.
        bsdf.inputs["Base Color"].default_value = (*(srgb_to_linear(c) for c in PALETTE[name]), 1.0)
        bsdf.inputs["Roughness"].default_value = 0.9
    return mat


def _link(obj, col, parent=None):
    col.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def empty(col, name, x, y, z=0.0, parent=None, **props):
    """Điểm mốc (Mark_*): code trong game đọc vị trí này, ví dụ điểm xuất phát, điểm cắm cọc."""
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.2
    obj.location = (x, y, z)
    for k, v in props.items():
        obj[k] = v
    return _link(obj, col, parent)


def _blob_points(rng, n, rx, ry, jitter):
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        k = 1 + rng.uniform(-jitter, jitter)
        pts.append((math.cos(a) * rx * k, math.sin(a) * ry * k))
    return pts


def prism(col, name, points, z0, z1, mat_name, parent=None, location=(0, 0, 0), bevel=0.0):
    """Khối lăng trụ từ một đa giác 2D (đỉnh z1, đáy z0). Dùng cho đảo, bờ biển, rạn."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bottom = [bm.verts.new((x, y, z0)) for x, y in points]
    top = [bm.verts.new((x, y, z1)) for x, y in points]
    bm.faces.new(top)
    bm.faces.new(list(reversed(bottom)))
    n = len(points)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((bottom[i], bottom[j], top[j], top[i]))
    bm.normal_update()
    if bevel > 0:
        edges = [e for e in bm.edges if all(abs(v.co.z - z1) < 1e-6 for v in e.verts)]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect="EDGES")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    mesh.materials.append(material(mat_name))
    for p in mesh.polygons:
        p.use_smooth = False
    return _link(obj, col, parent)


def tree(col, name, x, y, z, rng, scale=1.0, parent=None):
    """Cây low-poly: thân trụ + tán khối 20 mặt. Đủ đọc là "cây" khi nhìn từ trên sa bàn."""
    h = 0.16 * scale
    bpy.ops.mesh.primitive_cylinder_add(vertices=5, radius=0.018 * scale, depth=h, location=(x, y, z + h / 2))
    trunk = bpy.context.object
    trunk.name = name + "_Than"
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.07 * scale, location=(x, y, z + h + 0.03 * scale))
    crown = bpy.context.object
    crown.name = name + "_La"
    crown.scale = (1, 1, 0.8)
    crown.rotation_euler = (0, 0, rng.uniform(0, math.pi))
    for obj, mat in ((trunk, "Mat_ThanCay"), (crown, "Mat_LaCay")):
        for c in obj.users_collection:
            c.objects.unlink(obj)
        _link(obj, col, parent)
        obj.data.materials.append(material(mat))
    return crown


def island(col, name, x, y, radius, seed, height=0.2, stretch=(1.0, 1.0), trees=0, hill=0.0, **props):
    """Một đảo: nền cát chìm một phần dưới nước, mặt cỏ nhỏ hơn, có thể thêm đồi và cây.
    Mọi phần của đảo là con của một empty tên `name`, để game gọi cả đảo theo tên."""
    rng = random.Random(seed)
    root = empty(col, name, x, y, 0, **props)
    rx, ry = radius * stretch[0], radius * stretch[1]
    n = max(7, int(10 + radius * 14))
    sand = _blob_points(rng, n, rx, ry, 0.18)
    prism(col, name + "_Cat", sand, -0.05, WATER_Z + 0.06, "Mat_Cat", parent=root, bevel=min(0.03, radius * 0.15))
    if radius >= 0.12:
        grass = [(px * 0.68, py * 0.68) for px, py in _blob_points(rng, n, rx, ry, 0.12)]
        prism(col, name + "_Co", grass, WATER_Z + 0.05, height, "Mat_Co", parent=root, bevel=0.015)
    if hill > 0:
        bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=radius * 0.45, radius2=radius * 0.08, depth=hill, location=(0, 0, height + hill / 2))
        h = bpy.context.object
        h.name = name + "_Doi"
        for c in h.users_collection:
            c.objects.unlink(h)
        _link(h, col, root)
        h.data.materials.append(material("Mat_CoDam"))
    for i in range(trees):
        a = rng.uniform(0, 2 * math.pi)
        d = rng.uniform(0.05, 0.5)
        tree(col, f"{name}_Cay{i + 1}", math.cos(a) * rx * d, math.sin(a) * ry * d, height, rng, rng.uniform(0.8, 1.2), parent=root)
    return root


def reef_ring(col, name, cx, cy, rx, ry, seed, start_deg=0, end_deg=360, width=0.07, **props):
    """Rạn san hô dạng vòng (đủ vòng là đảo vòng san hô, nửa vòng là hình lưỡi liềm).
    Nhô nhẹ trên mặt nước để người chơi nhìn thấy và chấm điểm đo đạc."""
    rng = random.Random(seed)
    root = empty(col, name, cx, cy, 0, **props)
    steps = max(12, int((end_deg - start_deg) / 10))
    closed = (end_deg - start_deg) >= 360
    outer, inner = [], []
    for i in range(steps + (0 if closed else 1)):
        a = math.radians(start_deg + (end_deg - start_deg) * i / steps)
        k = 1 + rng.uniform(-0.08, 0.08)
        w = width * rng.uniform(0.7, 1.3)
        outer.append((math.cos(a) * (rx * k + w / 2), math.sin(a) * (ry * k + w / 2)))
        inner.append((math.cos(a) * (rx * k - w / 2), math.sin(a) * (ry * k - w / 2)))
    mesh = bpy.data.meshes.new(name + "_Ran")
    bm = bmesh.new()
    z0, z1 = -0.02, WATER_Z + 0.07  # cao hơn đỉnh sóng (±0,06)
    ot = [bm.verts.new((x, y, z1)) for x, y in outer]
    it = [bm.verts.new((x, y, z1)) for x, y in inner]
    ob = [bm.verts.new((x, y, z0)) for x, y in outer]
    ib = [bm.verts.new((x, y, z0)) for x, y in inner]
    m = len(outer)
    for i in range(m if closed else m - 1):
        j = (i + 1) % m
        bm.faces.new((it[i], ot[i], ot[j], it[j]))
        bm.faces.new((ot[i], ob[i], ob[j], ot[j]))
        bm.faces.new((ib[i], it[i], it[j], ib[j]))
    if not closed:
        bm.faces.new((ib[0], ob[0], ot[0], it[0]))
        bm.faces.new((it[-1], ot[-1], ob[-1], ib[-1]))
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name + "_Ran", mesh)
    mesh.materials.append(material("Mat_RanSanHo"))
    _link(obj, col, root)
    return root


def save(path):
    bpy.ops.wm.save_as_mainfile(filepath=path)
    print("saved", path)
