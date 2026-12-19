"""Texture vẽ bằng code cho model mang nét Việt (miếu, ghe bầu, bia, cọc): ngói âm dương, gỗ ván, vôi vàng, đá,
buồm vải nhuộm củ nâu có nẹp tre, cót tre đan. Mỗi texture 512 px (lũy thừa của 2, docs/BLENDER-PIPELINE.md),
lưu PNG vào art/textures/vn/ rồi gắn vào Principled BSDF bằng node Image Texture (xuất được sang glTF).

Hàm box_uv() trải UV theo hướng mặt (chiếu hộp) với tỉ lệ thật: một ô texture phủ `size` mét, nên ngói, ván gỗ
có cỡ đều nhau trên mọi bộ phận dù to nhỏ khác nhau.
"""

import math
import os

import bmesh
import bpy
import numpy as np

N = 512
HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.normpath(os.path.join(HERE, "..", "..", "..", "art", "textures", "vn"))


def _rgb(hexs):
    h = hexs.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], dtype=np.float32)


def _noise(seed, scale, octaves=4):
    """Nhiễu giá trị lặp kín (tileable) 0..1, kích thước N x N."""
    rng = np.random.default_rng(seed)
    out = np.zeros((N, N), np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        cells = scale * (2 ** o)
        g = rng.random((cells, cells)).astype(np.float32)
        # nội suy song tuyến tính, lặp kín
        x = np.arange(N) * cells / N
        x0 = np.floor(x).astype(int)
        t = x - x0
        t = t * t * (3 - 2 * t)
        x1 = (x0 + 1) % cells
        x0 %= cells
        a = g[np.ix_(x0, x0)] * (1 - t)[None, :] + g[np.ix_(x0, x1)] * t[None, :]
        b = g[np.ix_(x1, x0)] * (1 - t)[None, :] + g[np.ix_(x1, x1)] * t[None, :]
        out += amp * (a * (1 - t)[:, None] + b * t[:, None])
        total += amp
        amp *= 0.5
    return out / total


def _mix(c1, c2, t):
    return c1[None, None, :] * (1 - t[..., None]) + c2[None, None, :] * t[..., None]


def tex_ngoi():
    """Ngói âm dương đỏ nâu: từng hàng ngói ống (gờ tròn) xen máng, mỗi hàng chồng lên hàng dưới, rêu loang."""
    u = np.linspace(0, 1, N, endpoint=False)
    U, V = np.meshgrid(u, u)
    cols, rows = 8, 8
    fu = (U * cols) % 1.0
    fv = (V * rows) % 1.0
    row = np.floor(V * rows)
    # gờ ngói ống: hình bán nguyệt sáng ở giữa ô, máng tối giữa hai gờ
    ridge = np.cos((fu - 0.5) * math.pi) ** 2
    shade = 0.55 + 0.45 * ridge
    # mép dưới mỗi viên ngói đổ bóng lên viên dưới
    lip = np.clip((fv - 0.82) / 0.18, 0, 1)
    shade *= 1 - 0.45 * lip
    n = _noise(11, 6)
    base = _mix(_rgb("#9c3f27"), _rgb("#c2643f"), np.clip(n * 1.3 - 0.15 + (row % 3) * 0.06, 0, 1))
    moss = np.clip((_noise(12, 3) - 0.62) * 4, 0, 1) * (1 - ridge * 0.5)
    img = base * shade[..., None]
    img = img * (1 - moss[..., None] * 0.55) + _rgb("#5f6b3a")[None, None, :] * moss[..., None] * 0.55
    return img


def tex_go(dark=False, planks=6):
    """Gỗ ván: các tấm ván ngang có vân gỗ, khe ván sẫm. dark=True: gỗ trét dầu rái của thân ghe."""
    u = np.linspace(0, 1, N, endpoint=False)
    U, V = np.meshgrid(u, u)
    fv = (V * planks) % 1.0
    plank = np.floor(V * planks)
    rng = np.random.default_rng(7 if dark else 5)
    tone = rng.random(planks)[plank.astype(int)]
    grain = np.sin((U * 3 + _noise(21 + int(dark), 4) * 2.2 + plank * 0.37) * math.pi * 14) * 0.5 + 0.5
    n = _noise(22, 8)
    if dark:
        c1, c2 = _rgb("#2c1d14"), _rgb("#4d3322")
    else:
        c1, c2 = _rgb("#7a4c2c"), _rgb("#a8774a")
    img = _mix(c1, c2, np.clip(0.35 + tone * 0.35 + grain * 0.18 + (n - 0.5) * 0.4, 0, 1))
    seam = np.clip(1 - np.minimum(fv, 1 - fv) / 0.035, 0, 1)
    # đầu ván so le
    joint = (np.abs(((U + plank * 0.37) % 0.5) - 0.25) < 0.004).astype(np.float32)
    img *= (1 - 0.6 * np.maximum(seam, joint))[..., None]
    return img


def tex_voi():
    """Tường vôi vàng hoa cau, ố mưa chảy dọc ở chân tường, vệt rêu nhẹ."""
    u = np.linspace(0, 1, N, endpoint=False)
    U, V = np.meshgrid(u, u)
    n = _noise(31, 5)
    streak = _noise(32, 16, 2)
    streak = np.clip((streak - 0.55) * 3, 0, 1) * np.clip(1 - V * 1.4, 0, 1)
    img = _mix(_rgb("#e7c97a"), _rgb("#f3dd9c"), n)
    img = img * (1 - streak[..., None] * 0.25)
    return img


def tex_da(seed=41, light=False):
    """Đá: xám xanh có hạt lấm tấm và vân loang. light=True: đá ong / đá nền sáng hơn."""
    n = _noise(seed, 6)
    speck = (np.random.default_rng(seed + 1).random((N, N)) > 0.985).astype(np.float32)
    c1, c2 = (_rgb("#a39a8a"), _rgb("#cfc6b2")) if light else (_rgb("#6f7672"), _rgb("#9aa19b"))
    img = _mix(c1, c2, n)
    img = img * (1 - speck[..., None] * 0.35)
    return img


def tex_buom():
    """Buồm vải nhuộm củ nâu: sợi dệt mịn, mảng vá đậm nhạt; nẹp tre vẽ theo UV dọc (v) nằm ở mô hình."""
    u = np.linspace(0, 1, N, endpoint=False)
    U, V = np.meshgrid(u, u)
    weave = (np.sin(U * math.pi * 2 * 128) * np.sin(V * math.pi * 2 * 128)) * 0.5 + 0.5
    n = _noise(51, 3)
    patch = np.clip((_noise(52, 4, 2) - 0.5) * 5, 0, 1)
    img = _mix(_rgb("#7b3f22"), _rgb("#a35a30"), np.clip(n * 0.8 + weave * 0.15, 0, 1))
    img = img * (1 - patch[..., None] * 0.18)
    return img


def tex_cot():
    """Cót tre đan lóng mốt (mui ghe, thuyền thúng): nan chéo vàng rơm."""
    u = np.linspace(0, 1, N, endpoint=False)
    U, V = np.meshgrid(u, u)
    k = 16
    a = ((U + V) * k) % 1.0
    b = ((U - V) * k) % 1.0
    over = ((np.floor((U + V) * k) + np.floor((U - V) * k)) % 2).astype(np.float32)
    strand = np.where(over > 0.5, np.sin(a * math.pi), np.sin(b * math.pi))
    n = _noise(61, 6)
    img = _mix(_rgb("#a77d3c"), _rgb("#d8b06a"), np.clip(strand * 0.7 + n * 0.3, 0, 1))
    return img


TEXTURES = {
    "ngoi": tex_ngoi,
    "go": lambda: tex_go(False),
    "go_ghe": lambda: tex_go(True, 8),
    "voi": tex_voi,
    "da": lambda: tex_da(41),
    "da_nen": lambda: tex_da(45, True),
    "buom": tex_buom,
    "cot": tex_cot,
}


def image(name):
    """Ảnh texture `name` (vẽ một lần mỗi phiên Blender, lưu PNG cạnh dự án để xuất glTF)."""
    key = f"Tex_{name}"
    img = bpy.data.images.get(key)
    if img is not None:
        return img
    px = np.clip(TEXTURES[name](), 0, 1)
    rgba = np.concatenate([px, np.ones((N, N, 1), np.float32)], axis=2)
    img = bpy.data.images.new(key, N, N, alpha=False)
    # Ảnh Blender đếm hàng từ dưới lên
    img.pixels.foreach_set(rgba[::-1].astype(np.float32).ravel())
    os.makedirs(OUT_DIR, exist_ok=True)
    img.filepath_raw = os.path.join(OUT_DIR, f"{name}.png")
    img.file_format = "PNG"
    img.save()
    return img


def tex_material(mat_name, tex, roughness=0.85, tint=None):
    """Principled BSDF với Base Color lấy từ texture `tex` (tint: nhân màu sRGB, để dùng chung một ảnh)."""
    mat = bpy.data.materials.get(mat_name)
    if mat is not None:
        return mat
    mat = bpy.data.materials.new(mat_name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = roughness
    node = nodes.new("ShaderNodeTexImage")
    node.image = image(tex)
    mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def box_uv(obj, size=2.0):
    """UV chiếu hộp theo hướng pháp tuyến từng mặt, tỉ lệ thật: một ô texture = `size` mét."""
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    sx, sy, sz = obj.scale
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            co = loop.vert.co
            x, y, z = co.x * sx, co.y * sy, co.z * sz
            if ax == 0:
                u, v = y, z
            elif ax == 1:
                u, v = x, z
            else:
                u, v = x, y
            loop[uv].uv = (u / size, v / size)
    bm.to_mesh(me)
    bm.free()
