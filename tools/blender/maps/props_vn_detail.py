"""Bản chi tiết của các model mang nét Việt ở đảo Hoàng Sa 1836 (Chương 1B), thay bản khối thô trong props_vn.py.

Phong cách: low-poly có texture vẽ bằng code (vn_textures.py), game phủ thêm đổ bóng theo bậc và viền mực anime.
Tỉ lệ thật (1 đơn vị = 1 m), gốc tọa độ ở chân model (ghe bầu: gốc ở mặt nước, đáy chìm 0,75 m).

Nguồn hình dáng (cần người duyệt sử liệu xem lại, TODO(su)):
- Miếu: kiểu miếu nhỏ ven biển miền Trung, mái ngói âm dương hai tầng (chồng diêm), đầu đao cong, bờ nóc
  "lưỡng long chầu nguyệt", hiên có cột sơn son trên chân tảng đá, cửa bức bàn, hoành phi, câu đối, hương án.
  Hoành phi và câu đối không viết chữ thật (chỉ khối vàng cách điệu) để khỏi sai chữ.
- Bia đá: bia trán cong, viền hoa văn, bệ hoa sen; mặt bia khắc vạch chữ cách điệu.
- Bình phong: tường vôi có mũ ngói, hai trụ biểu đầu sen, giữa là ô tròn đắp nổi.
- Ghe bầu Quảng Ngãi: thân gỗ trét dầu rái, mạn sơn viền đỏ xanh, mắt ghe ở mũi, mui cót tre ở lái, ba cột buồm
  cánh dơi nhuộm củ nâu có nẹp tre, bánh lái lớn.
- Cọc gỗ 1836: cọc đẽo tay dài khoảng 2 m (5 thước), đầu vạt, mũi nhọn cắm xuống cát, mặt trước có ô khắc chữ.
"""

import math

import bmesh
import bpy

import map_kit as k
import vn_textures as T

# --- Vật liệu ---------------------------------------------------------------------------------------------


def mat(name):
    """Vật liệu theo tên: có texture (Tx_*) hoặc màu trơn theo bảng sRGB."""
    tex = {
        "Tx_Ngoi": ("ngoi", 0.8),
        "Tx_Go": ("go", 0.75),
        "Tx_GoGhe": ("go_ghe", 0.8),
        "Tx_Voi": ("voi", 0.95),
        "Tx_Da": ("da", 0.9),
        "Tx_DaNen": ("da_nen", 0.9),
        "Tx_Buom": ("buom", 0.95),
        "Tx_Cot": ("cot", 0.9),
    }
    if name in tex:
        t, r = tex[name]
        return T.tex_material(name, t, r)
    flat = {
        "Mat_SonSon": "#a8281e",  # sơn son đỏ
        "Mat_ThepVang": "#d6a43a",  # thếp vàng
        "Mat_Den": "#17110d",
        "Mat_TrangNga": "#f4ead2",
        "Mat_XanhNgoc": "#2f8a7a",
        "Mat_XanhLam": "#2d5d8c",
        "Mat_DoGach": "#b5492f",
        "Mat_Tre": "#c9a35a",
        "Mat_DayThung": "#8a6a3e",
        "Mat_DongXanh": "#4f7f6a",  # đồng xanh (lư hương)
        "Mat_SanHo": "#e9dcc0",
    }
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        h = flat[name].lstrip("#")
        bsdf.inputs["Base Color"].default_value = (*(k.srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)), 1.0)
        bsdf.inputs["Roughness"].default_value = 0.55 if name in ("Mat_SonSon", "Mat_ThepVang", "Mat_DongXanh") else 0.85
        if name == "Mat_ThepVang":
            bsdf.inputs["Metallic"].default_value = 0.6
    return m


def _new(col, name, mesh, mats, uv=1.5):
    o = bpy.data.objects.new(name, mesh)
    col.objects.link(o)
    for m in mats if isinstance(mats, (list, tuple)) else [mats]:
        mesh.materials.append(mat(m))
    if uv:
        T.box_uv(o, uv)
    return o


def P(col, op, name, m, location=(0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), uv=1.5, **kw):
    """Khối cơ bản (cube, cylinder, cone, sphere…) có vật liệu và UV tỉ lệ thật."""
    getattr(bpy.ops.mesh, op)(location=(0, 0, 0), **kw)
    o = bpy.context.object
    o.name = name
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    o.data.transform(__import__("mathutils").Matrix.Diagonal((*scale, 1.0)))
    o.location = location
    o.rotation_euler = rotation
    o.data.materials.append(mat(m))
    if uv:
        T.box_uv(o, uv)
    return o


def B(col, name, m, center, size, rot=(0, 0, 0), uv=1.5):
    """Hộp chữ nhật theo kích thước thật (mét)."""
    return P(col, "primitive_cube_add", name, m, center, rot, size, uv=uv, size=1)


def build(col, name, mats, fn, uv=1.5):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    fn(bm)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    return _new(col, name, mesh, mats, uv)


def lathe(bm, profile, steps=16, z_axis=True):
    """Tiện tròn: profile [(r, z)] quanh trục z."""
    rings = []
    for i in range(steps):
        a = 2 * math.pi * i / steps
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile])
    for i in range(steps):
        a, b = rings[i], rings[(i + 1) % steps]
        for j in range(len(profile) - 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    return rings


def solidify(o, t, offset=-1.0):
    mod = o.modifiers.new("Day", "SOLIDIFY")
    mod.thickness = t
    mod.offset = offset
    return o


def sweep(bm, path, radius_fn, sides=5):
    """Ống tiết diện đa giác chạy theo đường `path` [(x,y,z)], bán kính radius_fn(t) (thót dần thành mũi)."""
    rings = []
    n = len(path)
    for i, p in enumerate(path):
        a = path[max(0, i - 1)]
        b = path[min(n - 1, i + 1)]
        tx, ty, tz = b[0] - a[0], b[1] - a[1], b[2] - a[2]
        L = math.sqrt(tx * tx + ty * ty + tz * tz) or 1
        tx, ty, tz = tx / L, ty / L, tz / L
        # hai vector vuông góc với tiếp tuyến
        ux, uy, uz = (0, 0, 1) if abs(tz) < 0.9 else (1, 0, 0)
        nx, ny, nz = ty * uz - tz * uy, tz * ux - tx * uz, tx * uy - ty * ux
        Ln = math.sqrt(nx * nx + ny * ny + nz * nz) or 1
        nx, ny, nz = nx / Ln, ny / Ln, nz / Ln
        bx, by, bz = ty * nz - tz * ny, tz * nx - tx * nz, tx * ny - ty * nx
        r = radius_fn(i / (n - 1))
        ring = []
        for s in range(sides):
            a_ = 2 * math.pi * s / sides
            c, d = math.cos(a_) * r, math.sin(a_) * r
            ring.append(bm.verts.new((p[0] + nx * c + bx * d, p[1] + ny * c + by * d, p[2] + nz * c + bz * d)))
        rings.append(ring)
    for i in range(n - 1):
        for s in range(sides):
            bm.faces.new((rings[i][s], rings[i][(s + 1) % sides], rings[i + 1][(s + 1) % sides], rings[i + 1][s]))
    bm.faces.new(list(reversed(rings[0])))
    tip = bm.verts.new(path[-1])
    for s in range(sides):
        bm.faces.new((rings[-1][s], rings[-1][(s + 1) % sides], tip))


# --- Mái cong ----------------------------------------------------------------------------------------------


def curved_hip_roof(bm, hw, hd, z0, h, ridge_half, curl, sag, n_per=10, n_up=7):
    """Mái chảy bốn phía cong lõm (võng), bốn góc vểnh (đầu đao), mép giữa võng xuống.

    hw, hd: nửa rộng, nửa sâu tính tới mép mái; ridge_half: nửa dài bờ nóc (theo trục y).
    Trả về danh sách góc (x, y, z) của mép mái để gắn đầu đao.
    """
    # đi quanh mép mái theo chu vi hình chữ nhật, bắt đầu từ góc (-hw,-hd), ngược chiều kim đồng hồ
    corners = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]
    perim = []
    for c in range(4):
        x0, y0 = corners[c]
        x1, y1 = corners[(c + 1) % 4]
        for i in range(n_per):
            t = i / n_per
            perim.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, t))
    rings = []
    for x, y, t in perim:
        # góc: t = 0; giữa cạnh: t = 0.5
        cw = math.cos(t * math.pi) ** 2  # 1 ở góc, 0 ở giữa cạnh
        lift = curl * cw ** 3 - sag * (1 - cw)
        qy = max(-ridge_half, min(ridge_half, y))
        col = []
        for j in range(n_up + 1):
            s = j / n_up
            px = x + (0 - x) * s
            py = y + (qy - y) * s
            # mặt mái lõm: dốc thoải ở mép, dốc đứng gần nóc
            pz = z0 + h * (s ** 1.7) + lift * (1 - s) ** 2
            col.append(bm.verts.new((px, py, pz)))
        rings.append(col)
    n = len(rings)
    for i in range(n):
        a, b = rings[i], rings[(i + 1) % n]
        for j in range(n_up):
            # bỏ mặt suy biến ở hai đầu hồi (nóc trùng nhau)
            if (a[j + 1].co - b[j + 1].co).length < 1e-5 and (a[j].co - b[j].co).length < 1e-5:
                continue
            if (a[j + 1].co - b[j + 1].co).length < 1e-5:
                bm.faces.new((a[j], b[j], b[j + 1]))
            else:
                bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    return [(cx, cy, z0 + curl) for cx, cy in corners]


def roof_uv(o, size=1.2):
    """UV mái: u theo chu vi mép mái, v theo chiều dốc, để hàng ngói chạy từ nóc xuống."""
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            ang = math.atan2(co.y, co.x)
            r = math.hypot(co.x, co.y)
            loop[uv].uv = (ang * 3.0 / size, (co.z * 1.4 - r) / size)
    bm.to_mesh(me)
    bm.free()


def dau_dao(col, name, at, outward, length=0.6, rise=0.45, r=0.1):
    """Đầu đao kiểu Việt: ngắn, cong lên nhẹ như mũi thuyền rồi cuộn đầu vào trong (không vút dài kiểu mái chùa
    phương Bắc). Đắp vôi viền trắng ở mép cuộn."""
    ox, oy = outward
    L = math.hypot(ox, oy)
    ox, oy = ox / L, oy / L
    path = []
    for i in range(9):
        t = i / 8
        d = length * math.sin(t * math.pi * 0.5)
        z = rise * t ** 1.8
        curl = -0.18 * length * max(0, t - 0.75) / 0.25
        path.append((at[0] + ox * (d + curl), at[1] + oy * (d + curl), at[2] + z))
    return build(col, name, "Tx_Ngoi", lambda bm: sweep(bm, path, lambda t: r * (1 - 0.6 * t) + 0.025, 6), uv=0.8)


def ridge(col, prefix, y_half, z, w=0.22, hgt=0.26, m="Tx_Ngoi"):
    """Bờ nóc: thân bờ, hai đầu kìm cuộn, giữa là mặt nguyệt (đĩa lửa) có hai rồng cách điệu chầu vào."""
    B(col, f"{prefix}BoNoc", m, (0, 0, z + hgt / 2), (w, y_half * 2 + 0.2, hgt), uv=0.8)
    B(col, f"{prefix}BoNocChi", "Mat_TrangNga", (0, 0, z + hgt + 0.02), (w + 0.04, y_half * 2 + 0.24, 0.04), uv=0)
    for s in (-1, 1):
        # kìm nóc: móc cuộn ở hai đầu
        path = [(0, s * (y_half + 0.05 + 0.18 * math.sin(t * math.pi * 0.8)), z + hgt * 0.6 + 0.3 * (1 - math.cos(t * math.pi * 0.9))) for t in [i / 8 for i in range(9)]]
        build(col, f"{prefix}Kim{'T' if s < 0 else 'S'}", "Tx_Ngoi", lambda bm, p=path: sweep(bm, p, lambda t: 0.12 * (1 - 0.6 * t) + 0.02, 5), uv=0.8)
        # rồng: thân uốn lượn từ đầu nóc vào giữa, đầu ngẩng về phía mặt nguyệt
        body = []
        for i in range(16):
            t = i / 15
            y = s * (y_half * 0.85 - t * (y_half * 0.85 - 0.42))
            body.append((0.03 * math.sin(t * 9), y, z + hgt + 0.08 + 0.13 * abs(math.sin(t * math.pi * 2.2)) + 0.12 * t))
        build(col, f"{prefix}Rong{'T' if s < 0 else 'S'}", "Mat_XanhNgoc", lambda bm, p=body: sweep(bm, p, lambda t: 0.06 + 0.03 * math.sin(t * math.pi), 6), uv=0)
        P(col, "primitive_ico_sphere_add", f"{prefix}DauRong{'T' if s < 0 else 'S'}", "Mat_XanhNgoc", body[-1], scale=(0.9, 1.3, 0.9), uv=0, subdivisions=1, radius=0.1)
    # mặt nguyệt: đĩa đỏ viền vàng, tua lửa
    P(col, "primitive_cylinder_add", f"{prefix}MatNguyet", "Mat_SonSon", (0, 0, z + hgt + 0.34), (0, math.pi / 2, 0), uv=0, vertices=16, radius=0.2, depth=0.07)
    P(col, "primitive_torus_add", f"{prefix}VienNguyet", "Mat_ThepVang", (0, 0, z + hgt + 0.34), (0, math.pi / 2, 0), uv=0, major_radius=0.22, minor_radius=0.035, major_segments=16, minor_segments=5)
    for i in range(6):
        a = i / 6 * 2 * math.pi
        P(col, "primitive_cone_add", f"{prefix}Lua{i}", "Mat_ThepVang", (0, math.cos(a) * 0.3, z + hgt + 0.34 + math.sin(a) * 0.3), (a - math.pi / 2, 0, 0), uv=0, vertices=4, radius1=0.06, depth=0.16)


def roof_tier(col, prefix, hw, hd, z0, h, ridge_half, curl, sag, thick=0.14):
    o = build(col, f"{prefix}Mai", "Tx_Ngoi", lambda bm: curved_hip_roof(bm, hw, hd, z0, h, ridge_half, curl, sag), uv=0)
    roof_uv(o)
    solidify(o, thick)
    # diềm mái (lá mái gỗ sơn) chạy quanh mép
    corners = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]
    for i, (cx, cy) in enumerate(corners):
        nx, ny = corners[(i + 1) % 4]
        out = (cx, cy)
        dau_dao(col, f"{prefix}DauDao{i + 1}", (cx * 0.98, cy * 0.98, z0 + curl - 0.02), out, length=0.35 + 0.25 * hw / 3.2, rise=0.3 + 0.2 * hw / 3.2)
    return o


# --- Miếu Hoàng Sa ---------------------------------------------------------------------------------------


def mieu_hoang_sa(root):
    col = k.new_collection(root, "MieuHoangSa")
    # Nền đá hai cấp, có gờ chỉ
    B(col, "NenDuoi", "Tx_DaNen", (0, 0.2, 0.22), (6.0, 6.8, 0.44))
    B(col, "NenTren", "Tx_DaNen", (0, 0.25, 0.55), (5.5, 6.3, 0.22))
    B(col, "NenChi", "Tx_Da", (0, 0.25, 0.45), (5.62, 6.42, 0.05), uv=0.8)
    # Bậc tam cấp phía trước (hướng -y), hai bên có bó vỉa đá cuộn
    for i in range(3):
        B(col, f"Bac{i + 1}", "Tx_DaNen", (0, -3.05 - 0.32 * i, 0.55 - 0.2 * (i + 1) + 0.1), (2.0, 0.34, 0.2 * (3 - i)))
    for s in (-1, 1):
        B(col, f"BoVia{s}", "Tx_Da", (s * 1.14, -3.4, 0.36), (0.26, 1.1, 0.72))
        P(col, "primitive_cylinder_add", f"CuonVia{s}", "Tx_Da", (s * 1.14, -3.95, 0.5), (0, math.pi / 2, 0), vertices=10, radius=0.24, depth=0.27)
    floor = 0.66
    # Thân miếu: tường vôi vàng ba phía, mặt trước lùi vào làm hiên
    B(col, "TuongSau", "Tx_Voi", (0, 2.75, floor + 1.25), (4.2, 0.28, 2.5))
    for s in (-1, 1):
        B(col, f"TuongHoi{s}", "Tx_Voi", (s * 1.96, 0.75, floor + 1.25), (0.28, 4.2, 2.5))
        B(col, f"ChanTuong{s}", "Tx_Da", (s * 1.96, 0.75, floor + 0.12), (0.34, 4.26, 0.24), uv=0.8)
        # cửa sổ tròn chữ thọ cách điệu ở tường hồi
        P(col, "primitive_torus_add", f"OTho{s}", "Mat_DoGach", (s * 2.1, 0.9, floor + 1.55), (0, math.pi / 2, 0), uv=0, major_radius=0.38, minor_radius=0.06, major_segments=16, minor_segments=5)
        P(col, "primitive_cylinder_add", f"OThoTrong{s}", "Mat_Den", (s * 2.08, 0.9, floor + 1.55), (0, math.pi / 2, 0), uv=0, vertices=16, radius=0.33, depth=0.06)
    B(col, "ChanTuongSau", "Tx_Da", (0, 2.75, floor + 0.12), (4.26, 0.34, 0.24), uv=0.8)
    # Mặt tiền: ba gian cửa bức bàn gỗ
    front = -1.35
    B(col, "VachTruoc", "Tx_Go", (0, front, floor + 1.25), (3.64, 0.16, 2.5), uv=1.0)
    for i, x in enumerate((-1.2, 0, 1.2)):
        w = 1.0 if x else 1.1
        for j, hh in enumerate((0.75, 1.15)):
            # ô hộc: bản đặc dưới, song tiện trên
            zc = floor + 0.2 + (hh / 2 if j == 0 else 0.75 + 0.15 + hh / 2)
            B(col, f"Hoc{i}{j}", "Tx_Go", (x, front - 0.1, zc), (w - 0.16, 0.05, hh - 0.12), uv=0.6)
        for s in range(5):
            P(col, "primitive_cylinder_add", f"Song{i}{s}", "Mat_SonSon", (x - w / 2 + 0.2 + s * (w - 0.4) / 4, front - 0.12, floor + 1.67), uv=0, vertices=6, radius=0.03, depth=0.95)
    # cửa giữa hé mở thấy hương án bên trong
    B(col, "LongMieu", "Mat_Den", (0, front + 0.05, floor + 1.0), (0.9, 0.02, 1.8), uv=0)
    B(col, "HuongAn", "Mat_SonSon", (0, front + 0.9, floor + 0.5), (1.2, 0.55, 1.0), uv=0)
    B(col, "HuongAnVien", "Mat_ThepVang", (0, front + 0.62, floor + 0.85), (1.24, 0.04, 0.12), uv=0)
    for s in (-1, 1):
        B(col, f"CanhCua{s}", "Tx_Go", (s * 0.42, front - 0.25, floor + 1.0), (0.46, 0.06, 1.8), (0, 0, s * 0.55), uv=0.6)
    # Hiên: bốn cột sơn son trên chân tảng đá, xà ngang, câu đối, hoành phi
    porch_y = -2.45
    for x in (-1.85, -0.62, 0.62, 1.85):
        P(col, "primitive_cylinder_add", f"ChanTang{x:+.1f}", "Tx_Da", (x, porch_y, floor + 0.09), uv=0.8, vertices=8, radius=0.2, depth=0.18)
        P(col, "primitive_cylinder_add", f"Cot{x:+.1f}", "Mat_SonSon", (x, porch_y, floor + 1.35), uv=0, vertices=10, radius=0.12, depth=2.4)
    for x in (-0.62, 0.62):
        # câu đối: ván đỏ dọc, chữ là khối vàng cách điệu
        B(col, f"CauDoi{x:+.1f}", "Mat_SonSon", (x, porch_y - 0.14, floor + 1.35), (0.22, 0.04, 1.7), uv=0)
        for c in range(5):
            B(col, f"CauDoiChu{x:+.1f}{c}", "Mat_ThepVang", (x, porch_y - 0.17, floor + 0.7 + c * 0.32), (0.12, 0.02, 0.18), uv=0)
    B(col, "XaHien", "Mat_SonSon", (0, porch_y, floor + 2.48), (4.1, 0.2, 0.22), uv=0)
    B(col, "XaHienVang", "Mat_ThepVang", (0, porch_y - 0.11, floor + 2.48), (4.1, 0.02, 0.05), uv=0)
    for x in (-1.85, -0.62, 0.62, 1.85):
        # kẻ hiên: thanh gỗ cong đỡ mái từ cột ra ngoài
        path = [(x, porch_y - 0.05 - 0.6 * t, floor + 2.3 + 0.35 * math.sin(t * math.pi / 2)) for t in [i / 6 for i in range(7)]]
        build(col, f"Ke{x:+.1f}", "Tx_Go", lambda bm, p=path: sweep(bm, p, lambda t: 0.08 * (1 - 0.5 * t), 4), uv=0.6)
    B(col, "SanHien", "Tx_DaNen", (0, -1.95, floor + 0.03), (4.4, 1.3, 0.06), uv=1.0)
    # hoành phi trên cửa giữa
    B(col, "HoanhPhi", "Mat_SonSon", (0, front - 0.14, floor + 2.25), (1.5, 0.06, 0.42), uv=0)
    B(col, "HoanhPhiVien", "Mat_ThepVang", (0, front - 0.12, floor + 2.25), (1.62, 0.05, 0.52), uv=0)
    for c in (-0.45, 0, 0.45):
        B(col, f"HoanhPhiChu{c:+.1f}", "Mat_ThepVang", (c, front - 0.18, floor + 2.25), (0.24, 0.02, 0.26), uv=0)
    # Mái hai tầng chồng diêm
    roof_tier(col, "Duoi", 3.0, 3.75, floor + 2.55, 1.0, 1.3, 0.26, 0.05)
    # cổ diêm: tường lửng giữa hai tầng mái
    B(col, "CoDiem", "Tx_Voi", (0, 0.6, floor + 3.65), (2.6, 3.4, 0.6))
    roof_tier(col, "Tren", 1.85, 2.4, floor + 3.85, 0.9, 0.9, 0.2, 0.04)
    ridge(col, "", 0.9, floor + 4.72)
    # Đỉnh đồng (lư hương) trước miếu, trên bệ đá
    B(col, "BeLu", "Tx_Da", (0, -4.6, 0.3), (0.8, 0.8, 0.6))
    build(col, "LuHuong", "Mat_DongXanh", lambda bm: lathe(bm, [(0.001, 0.6), (0.18, 0.6), (0.3, 0.72), (0.34, 0.9), (0.28, 1.02), (0.31, 1.06), (0.001, 1.06)], 14), uv=0)
    for i in range(3):
        a = i / 3 * 2 * math.pi
        P(col, "primitive_cylinder_add", f"ChanLu{i}", "Mat_DongXanh", (math.cos(a) * 0.2, -4.6 + math.sin(a) * 0.2, 0.62), uv=0, vertices=5, radius=0.04, depth=0.1)
    for s in (-1, 1):
        P(col, "primitive_torus_add", f"QuaiLu{s}", "Mat_DongXanh", (s * 0.34, -4.6, 1.08), (0, math.pi / 2, 0), uv=0, major_radius=0.09, minor_radius=0.025, major_segments=10, minor_segments=4)
    for i in range(3):
        P(col, "primitive_cylinder_add", f"NhangLu{i}", "Mat_DoGach", (-0.1 + i * 0.1, -4.6, 1.25), uv=0, vertices=4, radius=0.01, depth=0.4)
    # Lu-huong đặt trên bệ: dời tâm
    o = bpy.data.objects["LuHuong"]
    o.location = (0, -4.6, 0)


# --- Bia đá ----------------------------------------------------------------------------------------------


def bia_da(root):
    col = k.new_collection(root, "BiaDa")
    # Bệ hoa sen: khối đá, vòng cánh sen ngửa
    B(col, "Be", "Tx_Da", (0, 0, 0.18), (1.5, 0.75, 0.36))
    B(col, "BeChi", "Tx_DaNen", (0, 0, 0.4), (1.36, 0.62, 0.08), uv=0.8)
    for i in range(9):
        x = -0.6 + i * 0.15
        for s in (-1, 1):
            P(col, "primitive_cone_add", f"Sen{i}{s}", "Tx_DaNen", (x, s * 0.29, 0.5), (s * -0.35, 0, 0), uv=0.6, vertices=5, radius1=0.08, depth=0.2)
    # Thân bia trán cong
    def stele(bm):
        w, h, t = 0.92, 1.5, 0.2
        prof = [(-w / 2, 0.44), (w / 2, 0.44), (w / 2, 0.44 + h)]
        for i in range(1, 12):
            a = i / 12 * math.pi
            prof.append((w / 2 * math.cos(a), 0.44 + h + 0.32 * math.sin(a)))
        prof.append((-w / 2, 0.44 + h))
        front = [bm.verts.new((x, -t / 2, z)) for x, z in prof]
        back = [bm.verts.new((x, t / 2, z)) for x, z in prof]
        bm.faces.new(list(reversed(front)))
        bm.faces.new(back)
        n = len(prof)
        for i in range(n):
            bm.faces.new((front[i], front[(i + 1) % n], back[(i + 1) % n], back[i]))

    build(col, "Than", "Tx_Da", stele, uv=0.9)
    # Viền hoa văn mây và trán bia có mặt nhật
    B(col, "VienTrai", "Tx_DaNen", (-0.4, -0.105, 1.2), (0.06, 0.02, 1.4), uv=0.5)
    B(col, "VienPhai", "Tx_DaNen", (0.4, -0.105, 1.2), (0.06, 0.02, 1.4), uv=0.5)
    B(col, "VienDuoi", "Tx_DaNen", (0, -0.105, 0.52), (0.86, 0.02, 0.06), uv=0.5)
    P(col, "primitive_cylinder_add", "MatNhat", "Tx_DaNen", (0, -0.105, 2.08), (math.pi / 2, 0, 0), uv=0.5, vertices=14, radius=0.13, depth=0.03)
    for s in (-1, 1):
        path = [(s * (0.16 + 0.2 * t), -0.11, 2.05 + 0.08 * math.sin(t * math.pi * 2)) for t in [i / 8 for i in range(9)]]
        build(col, f"May{s}", "Tx_DaNen", lambda bm, p=path: sweep(bm, p, lambda t: 0.03, 4), uv=0)
    # Ô chữ khắc: các cột vạch khắc sẫm (chữ cách điệu, không phải chữ thật)
    B(col, "OKhac", "Tx_DaNen", (0, -0.103, 1.2), (0.66, 0.012, 1.15), uv=0.6)
    for c in range(6):
        for r_ in range(9):
            if (c * 7 + r_ * 3) % 11 == 0:
                continue
            B(col, f"Chu{c}{r_}", "Mat_Den", (-0.25 + c * 0.1, -0.11, 1.68 - r_ * 0.12), (0.06, 0.008, 0.07), uv=0)


# --- Bình phong ------------------------------------------------------------------------------------------


def binh_phong(root):
    col = k.new_collection(root, "BinhPhong")
    B(col, "Be", "Tx_DaNen", (0, 0, 0.17), (3.4, 0.7, 0.34))
    B(col, "Tuong", "Tx_Voi", (0, 0, 1.2), (2.7, 0.34, 1.75))
    B(col, "KhungNoi", "Mat_DoGach", (0, -0.18, 1.2), (2.4, 0.04, 1.45), uv=0)
    B(col, "MatKhung", "Tx_Voi", (0, -0.2, 1.2), (2.25, 0.04, 1.3))
    # Ô tròn đắp nổi: mặt nhật có 12 cánh hoa
    P(col, "primitive_cylinder_add", "OTron", "Mat_XanhNgoc", (0, -0.23, 1.2), (math.pi / 2, 0, 0), uv=0, vertices=20, radius=0.42, depth=0.05)
    P(col, "primitive_torus_add", "VienTron", "Mat_ThepVang", (0, -0.25, 1.2), (math.pi / 2, 0, 0), uv=0, major_radius=0.44, minor_radius=0.04, major_segments=20, minor_segments=5)
    for i in range(12):
        a = i / 12 * 2 * math.pi
        P(col, "primitive_cone_add", f"Canh{i}", "Mat_TrangNga", (math.cos(a) * 0.24, -0.27, 1.2 + math.sin(a) * 0.24), (0, a + math.pi / 2, 0), uv=0, vertices=4, radius1=0.07, depth=0.22)
    P(col, "primitive_ico_sphere_add", "Nhuy", "Mat_ThepVang", (0, -0.28, 1.2), uv=0, subdivisions=1, radius=0.1)
    # Hai trụ biểu đầu sen
    for s in (-1, 1):
        B(col, f"Tru{s}", "Tx_Voi", (s * 1.5, 0, 1.25), (0.42, 0.5, 2.5))
        B(col, f"TruChi{s}", "Tx_DaNen", (s * 1.5, 0, 2.15), (0.5, 0.58, 0.1), uv=0.8)
        build(col, f"DauSen{s}", "Mat_DoGach", lambda bm: lathe(bm, [(0.001, 0), (0.18, 0.02), (0.24, 0.16), (0.16, 0.32), (0.06, 0.46), (0.001, 0.52)], 10), uv=0)
        bpy.data.objects[f"DauSen{s}"].location = (s * 1.5, 0, 2.5)
    # Mũ ngói cong
    # mái dựng theo trục y rồi xoay 90° cho nóc chạy dọc bức tường (trục x)
    o = build(col, "MuNgoi", "Tx_Ngoi", lambda bm: curved_hip_roof(bm, 0.42, 1.5, 2.07, 0.3, 1.2, 0.12, 0.02, 8, 4), uv=0)
    roof_uv(o, 0.8)
    o.rotation_euler = (0, 0, math.pi / 2)
    solidify(o, 0.08)


# --- Cọc gỗ 1836 -----------------------------------------------------------------------------------------


def coc_go(root):
    col = k.new_collection(root, "CocGo")

    def post(bm):
        # thân vuông vạt cạnh (bát giác dẹt), mũi nhọn cắm xuống cát, đầu vạt chóp thấp.
        # Nhô 1,28 m khỏi cát: vừa tầm người cầm vồ đứng nện (cảnh đóng cọc ở góc thứ ba)
        hw, hd = 0.12, 0.09
        ch = 0.03
        sec = [(-hw + ch, -hd), (hw - ch, -hd), (hw, -hd + ch), (hw, hd - ch), (hw - ch, hd), (-hw + ch, hd), (-hw, hd - ch), (-hw, -hd + ch)]
        levels = [(-0.25, 0.25), (-0.05, 0.92), (1.12, 1.0), (1.18, 0.96)]
        rings = []
        for z, s in levels:
            # thớ gỗ đẽo tay: mỗi tầng hơi lệch
            rings.append([bm.verts.new((x * s + 0.004 * math.sin(z * 7 + i), y * s, z)) for i, (x, y) in enumerate(sec)])
        for i in range(len(rings) - 1):
            a, b = rings[i], rings[i + 1]
            for j in range(8):
                bm.faces.new((a[j], a[(j + 1) % 8], b[(j + 1) % 8], b[j]))
        top = bm.verts.new((0, 0, 1.28))
        bot = bm.verts.new((0, 0, -0.45))
        for j in range(8):
            bm.faces.new((rings[-1][j], rings[-1][(j + 1) % 8], top))
            bm.faces.new((rings[0][(j + 1) % 8], rings[0][j], bot))

    build(col, "Than", "Tx_Go", post, uv=0.5)
    # ô khắc chữ: khung lõm, vạch chữ sẫm
    B(col, "OKhac", "Tx_Go", (0, -0.092, 0.74), (0.16, 0.01, 0.56), uv=0.4)
    for r_ in range(6):
        B(col, f"Chu{r_}", "Mat_Den", (0, -0.098, 0.96 - r_ * 0.085), (0.08, 0.006, 0.05), uv=0)
    # dây buộc mây quấn quanh đầu cọc
    P(col, "primitive_torus_add", "DayBuoc", "Mat_DayThung", (0, 0, 1.07), uv=0, major_radius=0.135, minor_radius=0.018, major_segments=10, minor_segments=4)


# --- Ghe bầu ---------------------------------------------------------------------------------------------


GHE = {"length": 15.0, "beam": 4.0, "draft": 0.75}


def _ghe_section(u):
    """Mặt cắt ngang của thân ghe tại u (0 lái → 1 mũi): nửa bề ngang, cao mạn, sâu đáy."""
    L, beam, draft = GHE["length"], GHE["beam"], GHE["draft"]
    half = beam / 2 * max(0.05, math.sin(math.pi * min(1.0, u * 1.02)) ** 0.6)
    if u < 0.08:
        half = max(half, beam / 2 * 0.42)  # lái vuông (đuôi bầu)
    # đường mạn: võng giữa, cong vút ở mũi và lái
    sheer = 1.15 + 1.25 * (2 * u - 1) ** 2 + 0.8 * max(0, u - 0.82) / 0.18 + 0.6 * max(0, 0.12 - u) / 0.12
    keel = -draft * max(0.25, math.sin(math.pi * u) ** 0.7)
    return (u - 0.5) * L, half, sheer, keel


def ghe_bau(root):
    col = k.new_collection(root, "GheBau")
    n = 26
    # mặt cắt: mạn trên (sơn viền), mạn giữa, hông, đáy (trét dầu rái)
    def hull(bm):
        rings = []
        for i in range(n + 1):
            u = i / n
            x, half, sheer, keel = _ghe_section(u)
            pts = [
                (half * 1.0, sheer),
                (half * 1.0, sheer - 0.16),  # viền đỏ
                (half * 0.99, sheer - 0.34),  # viền xanh
                (half * 0.97, sheer - 0.42),
                (half * 0.92, 0.15),
                (half * 0.82, -0.1),  # mớn nước: dưới đây là đáy trét dầu rái
                (half * 0.55, keel * 0.8),
                (0.0, keel),
            ]
            full = pts + [(-y, z) for y, z in reversed(pts[:-1])]
            rings.append([bm.verts.new((x, y, z)) for y, z in full])
        # chỉ số vật liệu theo dải: 0 gỗ mạn, 1 viền đỏ, 2 viền xanh, 3 đáy
        band = {0: 1, 1: 2, 5: 3, 6: 3}
        m = len(rings[0])
        for i in range(n):
            a, b = rings[i], rings[i + 1]
            for j in range(m - 1):
                jj = j if j < 7 else m - 2 - j
                f = bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
                f.material_index = band.get(jj, 0)
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])

    h = build(col, "Than", ["Tx_GoGhe", "Mat_SonSon", "Mat_XanhLam", "Mat_Den"], hull, uv=1.2)
    # Sàn ván
    def deck(bm):
        verts = []
        for i in range(2, n - 1):
            u = i / n
            x, half, sheer, _ = _ghe_section(u)
            verts.append((x, half * 0.93, min(sheer - 0.45, 1.35)))
        top = [bm.verts.new((x, y, z)) for x, y, z in verts]
        bot = [bm.verts.new((x, -y, z)) for x, y, z in verts]
        for i in range(len(top) - 1):
            bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))

    build(col, "San", "Tx_Go", deck, uv=1.2)
    # Mắt ghe hai bên mũi: lòng trắng hình hạnh nhân, con ngươi đen, mí đỏ
    u_eye = 0.9
    x, half, sheer, _ = _ghe_section(u_eye)
    for s in (-1, 1):
        y = s * (half + 0.03)
        P(col, "primitive_cylinder_add", f"MatTrang{s}", "Mat_TrangNga", (x, y, sheer - 0.75), (math.pi / 2, 0, 0), (1.7, 1, 0.9), uv=0, vertices=14, radius=0.3, depth=0.05)
        P(col, "primitive_cylinder_add", f"MatDen{s}", "Mat_Den", (x + 0.06, y + s * 0.02, sheer - 0.75), (math.pi / 2, 0, 0), uv=0, vertices=12, radius=0.16, depth=0.05)
        P(col, "primitive_torus_add", f"MiMat{s}", "Mat_SonSon", (x, y, sheer - 0.75), (math.pi / 2, 0, 0), (1.7, 1, 0.9), uv=0, major_radius=0.31, minor_radius=0.03, major_segments=14, minor_segments=4)
    # Mui cót tre ở lái (vòm), mui nhỏ ở mũi
    for name, x0, L, r_ in (("MuiLai", -5.0, 3.6, 1.25), ("MuiMui", 3.2, 1.8, 0.9)):
        def vault(bm, x0=x0, L=L, r_=r_):
            segs = 10
            rows = []
            for i in range(segs + 1):
                a = math.pi * i / segs
                rows.append([bm.verts.new((x0 + dx, math.cos(a) * r_, 1.3 + math.sin(a) * r_ * 0.85)) for dx in (-L / 2, L / 2)])
            for i in range(segs):
                bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))

        o = build(col, name, "Tx_Cot", vault, uv=0.8)
        solidify(o, 0.05)
        for dx in (-L / 2, L / 2):
            P(col, "primitive_torus_add", f"{name}Vanh{dx:+.1f}", "Mat_Tre", (x0 + dx, 0, 1.3), (math.pi / 2, 0, math.pi / 2), (1, 0.85, 1), uv=0, major_radius=r_, minor_radius=0.05, major_segments=16, minor_segments=4)
    # Bánh lái lớn và cần lái
    B(col, "BanhLai", "Tx_GoGhe", (-7.65, 0, 0.3), (1.1, 0.12, 2.4), uv=0.8)
    B(col, "CanLai", "Tx_Go", (-6.6, 0, 2.55), (2.2, 0.1, 0.1), (0, 0.15, 0), uv=0.8)
    # Ba cột buồm cánh dơi, nẹp tre, dây chằng
    for name, x, hm, w in (("Mui", 4.5, 7.2, 3.0), ("Giua", 0.8, 10.0, 4.6), ("Lai", -3.4, 6.4, 2.6)):
        P(col, "primitive_cylinder_add", f"Cot{name}", "Tx_Go", (x, 0, 1.2 + hm / 2), uv=0.6, vertices=8, radius=0.13, depth=hm)

        def sail(bm, w=w, hgt=hm * 0.82):
            # buồm cánh dơi: mép trước thẳng theo cột, mép sau xòe vòng cung như cánh dơi
            cols_, rows_ = 6, 6
            grid = []
            for j in range(rows_ + 1):
                t = j / rows_
                z = 2.0 + hgt * t
                width = w * (0.75 + 0.45 * math.sin(math.pi * (0.25 + 0.7 * t)))
                row = []
                for i in range(cols_ + 1):
                    s = i / cols_
                    belly = 0.25 * math.sin(math.pi * s) * (1 - 0.3 * t)
                    row.append(bm.verts.new((-width * s - 0.1, belly, z + 0.35 * s * (t - 0.4))))
                grid.append(row)
            for j in range(rows_):
                for i in range(cols_):
                    bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))

        o = build(col, f"Buom{name}", "Tx_Buom", sail, uv=1.5)
        o.location = (x + 0.15, 0, 0)
        solidify(o, 0.03, 0)
        for j in range(1, 7):
            t = j / 6
            width = w * (0.75 + 0.45 * math.sin(math.pi * (0.25 + 0.7 * t)))
            z = 2.0 + hm * 0.82 * t
            P(col, "primitive_cylinder_add", f"Nep{name}{j}", "Mat_Tre", (x + 0.05 - width / 2, 0.06, z + 0.35 * 0.5 * (t - 0.4)), (0, math.pi / 2 + 0.07 * (t - 0.4), 0), uv=0, vertices=5, radius=0.035, depth=width + 0.1)
        # dây chằng từ đỉnh cột xuống mạn hai bên
        for s in (-1, 1):
            top = (x, 0, 1.2 + hm)
            foot = (x - 0.6, s * 1.8, 1.6)
            dx, dy, dz = foot[0] - top[0], foot[1] - top[1], foot[2] - top[2]
            L = math.sqrt(dx * dx + dy * dy + dz * dz)
            mid = ((top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2, (top[2] + foot[2]) / 2)
            o = P(col, "primitive_cylinder_add", f"Day{name}{s}", "Mat_DayThung", mid, uv=0, vertices=4, radius=0.015, depth=L)
            o.rotation_mode = "QUATERNION"
            from mathutils import Vector

            o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector((dx, dy, dz)).normalized())
    # Mái chèo gác mạn, neo gỗ treo mũi, chum nước trên sàn
    for s in (-1, 1):
        B(col, f"MaiCheo{s}", "Tx_Go", (-1.0, s * 1.75, 1.75), (5.0, 0.08, 0.06), (0, 0, s * 0.04), uv=0.8)
    B(col, "Neo", "Tx_GoGhe", (7.4, 0, 1.0), (0.12, 0.12, 1.2), (0, 0.4, 0), uv=0.6)
    B(col, "NeoNgang", "Tx_GoGhe", (7.6, 0, 0.5), (0.1, 0.9, 0.1), uv=0.6)
    for i, (x, y) in enumerate(((-1.6, 0.8), (-1.6, -0.8), (-0.7, 0.9))):
        build(col, f"Chum{i}", "Mat_DoGach", lambda bm: lathe(bm, [(0.001, 0), (0.2, 0), (0.3, 0.15), (0.32, 0.35), (0.22, 0.52), (0.16, 0.56), (0.001, 0.56)], 10), uv=0)
        bpy.data.objects[f"Chum{i}"].location = (x, y, 1.3)


# --- Thuyền thúng ----------------------------------------------------------------------------------------


def thuyen_thung(root):
    col = k.new_collection(root, "ThuyenThung")

    def bowl(bm):
        lathe(bm, [(0.001, 0.0), (0.55, 0.03), (0.85, 0.14), (0.98, 0.3), (1.0, 0.44)], 18)

    o = build(col, "Long", "Tx_Cot", bowl, uv=0.6)
    solidify(o, 0.04)
    P(col, "primitive_torus_add", "Vanh", "Mat_Tre", (0, 0, 0.44), uv=0, major_radius=1.0, minor_radius=0.05, major_segments=24, minor_segments=6)
    B(col, "MaiCheo", "Tx_Go", (0.2, 0.1, 0.36), (1.9, 0.08, 0.04), (0, 0.35, 0.6), uv=0.6)
    B(col, "LuoiCheo", "Tx_Go", (0.95, 0.42, 0.15), (0.12, 0.3, 0.02), (0, 0.35, 0.6), uv=0.6)


ALL = [mieu_hoang_sa, bia_da, binh_phong, coc_go, ghe_bau, thuyen_thung]
