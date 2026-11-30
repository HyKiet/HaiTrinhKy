"""Model mang nét Việt dựng bằng code, tỉ lệ thật (1 đơn vị = 1 mét), gốc tọa độ ở chân model.

Đây là bản khối thô có màu, đủ để chơi và chụp demo. Artist có thể mở file .blend và sửa tay,
hoặc thay hẳn bằng model của mình: giữ nguyên TÊN COLLECTION là game tự nhận model mới.

Nguồn chi tiết lịch sử:
- Miếu Hoàng Sa (1835): Đại Nam thực lục chép vua Minh Mạng cho dựng miếu, bên tả miếu dựng bia đá,
  phía trước xây bình phong, trồng cây quanh miếu.
- Cọc gỗ (1836): Phạm Hữu Nhật mang 10 cọc gỗ, mỗi cọc dài 5 thước (khoảng 2 m), có khắc chữ.
- Ghe bầu Quảng Ngãi: thân gỗ sẫm, mắt thuyền ở mũi, buồm cánh dơi nhuộm củ nâu.
- Thuyền thúng: thuyền tròn đan tre, trét dầu rái, dùng để vào bờ.
"""

import math

import bmesh
import bpy

import map_kit as k


def part(col, op, name, mat, location=(0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), **kw):
    getattr(bpy.ops.mesh, op)(location=location, rotation=rotation, **kw)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    for c in list(o.users_collection):
        c.objects.unlink(o)
    col.objects.link(o)
    o.data.materials.append(k.material(mat))
    return o


def mesh_obj(col, name, mat, build):
    """Tạo object từ một hàm build(bm) tự dựng mesh bằng bmesh. mat: tên vật liệu hoặc danh sách
    (khi build gán face.material_index)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    build(bm)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    o = bpy.data.objects.new(name, mesh)
    col.objects.link(o)
    for m in [mat] if isinstance(mat, str) else mat:
        mesh.materials.append(k.material(m))
    return o


# --- Cây --------------------------------------------------------------------------------------------


def cay_phong_ba(root):
    """Phong ba: cây bụi gỗ thấp, thân cong queo, tán bạc xanh, mọc sát mép cát. Cao khoảng 3,5 m."""
    col = k.new_collection(root, "CayPhongBa")
    part(col, "primitive_cylinder_add", "Than1", "Mat_ThanPhongBa", (0, 0, 0.6), (0.25, 0.1, 0), vertices=6, radius=0.16, depth=1.3)
    part(col, "primitive_cylinder_add", "Than2", "Mat_ThanPhongBa", (0.25, 0.1, 1.5), (-0.5, 0.45, 0), vertices=6, radius=0.11, depth=1.1)
    part(col, "primitive_cylinder_add", "Than3", "Mat_ThanPhongBa", (-0.3, 0.05, 1.45), (0.2, -0.7, 0), vertices=6, radius=0.09, depth=1.0)
    for i, (x, y, z, r) in enumerate([(0.3, 0.2, 2.4, 1.05), (-0.6, 0.0, 2.15, 0.85), (0.9, -0.4, 2.0, 0.75), (-0.1, -0.6, 2.6, 0.8), (0.1, 0.7, 2.8, 0.7), (-0.5, 0.6, 2.5, 0.6)]):
        part(col, "primitive_ico_sphere_add", f"Tan{i + 1}", "Mat_LaPhongBa", (x, y, z), (0, 0, i), (1, 1, 0.72), subdivisions=1, radius=r)


def cay_bang_vuong(root):
    """Bàng vuông: cây gỗ lớn, tán tròn rộng, lá to xanh đậm, thường trồng thành bóng mát trên đảo. Cao khoảng 7 m."""
    col = k.new_collection(root, "CayBangVuong")
    part(col, "primitive_cylinder_add", "Than", "Mat_ThanCay", (0, 0, 1.8), vertices=8, radius=0.32, depth=3.6)
    for i, (rot, ln) in enumerate([((0.9, 0, 0.3), 2.2), ((-0.8, 0.3, 2.2), 2.0), ((0.2, -0.9, 4.0), 2.1), ((0.1, 0.85, 1.2), 1.9)]):
        a = rot[2]
        part(col, "primitive_cylinder_add", f"Canh{i + 1}", "Mat_ThanCay", (math.cos(a) * 0.7, math.sin(a) * 0.7, 3.9), (rot[0], rot[1], 0), vertices=6, radius=0.14, depth=ln)
    for i, (x, y, z, r) in enumerate([(0, 0, 5.6, 2.6), (1.7, 0.4, 5.0, 1.9), (-1.6, -0.6, 5.1, 2.0), (0.3, 1.8, 5.2, 1.8), (-0.4, -1.8, 5.3, 1.8), (0.2, 0.1, 6.6, 1.7)]):
        part(col, "primitive_ico_sphere_add", f"Tan{i + 1}", "Mat_LaBang", (x, y, z), (0, 0, i * 0.7), (1, 1, 0.62), subdivisions=1, radius=r)


# --- Miếu, bia, bình phong (1835) ---------------------------------------------------------------------


def _hip_roof(bm, w, d, z0, h, overhang, curl):
    """Mái chảy bốn phía, bốn góc vểnh lên (đầu đao), giữa cạnh võng xuống."""
    hw, hd = w / 2 + overhang, d / 2 + overhang
    ridge = max(0.05, hd - hw * 0.9)
    c = [bm.verts.new(p) for p in [(-hw, -hd, z0 + curl), (hw, -hd, z0 + curl), (hw, hd, z0 + curl), (-hw, hd, z0 + curl)]]
    m = [bm.verts.new(p) for p in [(0, -hd, z0), (hw, 0, z0), (0, hd, z0), (-hw, 0, z0)]]
    r0, r1 = bm.verts.new((0, -ridge, z0 + h)), bm.verts.new((0, ridge, z0 + h))
    tris = [
        (c[0], m[0], r0), (m[0], c[1], r0),  # mái trước
        (c[2], m[2], r1), (m[2], c[3], r1),  # mái sau
        (c[1], m[1], r0), (m[1], r1, r0), (m[1], c[2], r1),  # mái phải
        (c[3], m[3], r1), (m[3], r0, r1), (m[3], c[0], r0),  # mái trái
    ]
    for t in tris:
        bm.faces.new(t)
    bm.faces.new((c[0], m[3], c[3], m[2], c[2], m[1], c[1], m[0]))  # mặt dưới mái


def mieu_hoang_sa(root):
    """Miếu Hoàng Sa: nền đá có bậc, tường vôi vàng, hai cột đỏ, mái ngói đỏ hai tầng, đầu đao vểnh."""
    col = k.new_collection(root, "MieuHoangSa")
    part(col, "primitive_cube_add", "Nen", "Mat_DaNen", (0, 0, 0.25), scale=(5.4, 6.0, 0.5), size=1)
    for i in range(3):
        part(col, "primitive_cube_add", f"Bac{i + 1}", "Mat_DaNen", (0, -3.0 - 0.3 * (i + 1) + 0.15, 0.25 - 0.08 * (i + 1)), scale=(2.2, 0.3, 0.5 - 0.16 * (i + 1)), size=1)
    part(col, "primitive_cube_add", "Tuong", "Mat_Voi", (0, 0.3, 1.7), scale=(4.0, 4.4, 2.4), size=1)
    part(col, "primitive_cube_add", "Cua", "Mat_MatDen", (0, -1.93, 1.45), scale=(1.3, 0.05, 1.9), size=1)
    for side in (-1, 1):
        part(col, "primitive_cylinder_add", f"Cot{'Trai' if side < 0 else 'Phai'}", "Mat_CotDo", (side * 1.75, -2.35, 1.7), vertices=10, radius=0.14, depth=2.4)
    roof = mesh_obj(col, "Mai", "Mat_Ngoi", lambda bm: _hip_roof(bm, 4.0, 5.0, 2.9, 1.0, 0.7, 0.35))
    roof.location = (0, 0.05, 0)
    top = mesh_obj(col, "MaiTren", "Mat_Ngoi", lambda bm: _hip_roof(bm, 2.4, 3.2, 3.65, 0.95, 0.35, 0.22))
    top.location = (0, 0.05, 0)
    part(col, "primitive_cube_add", "BoNoc", "Mat_Ngoi", (0, 0.05, 4.62), scale=(0.18, 1.3, 0.16), size=1)
    part(col, "primitive_ico_sphere_add", "BauRuou", "Mat_Ngoi", (0, 0.05, 4.82), subdivisions=1, radius=0.17)
    part(col, "primitive_cube_add", "BienTen", "Mat_CotDo", (0, -1.95, 2.75), scale=(1.2, 0.06, 0.32), size=1)


def bia_da(root):
    """Bia đá: phiến đá đầu tròn đặt trên bệ, mặt bia có ô khắc chữ."""
    col = k.new_collection(root, "BiaDa")
    part(col, "primitive_cube_add", "Be", "Mat_DaNen", (0, 0, 0.2), scale=(1.3, 0.6, 0.4), size=1)
    part(col, "primitive_cube_add", "Than", "Mat_Da", (0, 0, 1.05), scale=(0.9, 0.22, 1.3), size=1)
    part(col, "primitive_cylinder_add", "Dau", "Mat_Da", (0, 0, 1.7), (math.pi / 2, 0, 0), (1, 0.55, 1), vertices=16, radius=0.45, depth=0.22)
    part(col, "primitive_cube_add", "OKhac", "Mat_DaNen", (0, -0.115, 1.1), scale=(0.62, 0.02, 0.95), size=1)


def binh_phong(root):
    """Bình phong trước miếu: bức tường thấp, giữa có ô tròn trang trí."""
    col = k.new_collection(root, "BinhPhong")
    part(col, "primitive_cube_add", "Be", "Mat_DaNen", (0, 0, 0.15), scale=(3.0, 0.6, 0.3), size=1)
    part(col, "primitive_cube_add", "Tuong", "Mat_Voi", (0, 0, 1.15), scale=(2.6, 0.32, 1.7), size=1)
    part(col, "primitive_cube_add", "Mu", "Mat_Ngoi", (0, 0, 2.08), scale=(2.9, 0.5, 0.16), size=1)
    for y in (-0.17, 0.17):
        part(col, "primitive_cylinder_add", f"OTron{'Truoc' if y < 0 else 'Sau'}", "Mat_CotDo", (0, y, 1.15), (math.pi / 2, 0, 0), vertices=16, radius=0.45, depth=0.02)


def coc_go(root):
    """Cọc gỗ mốc 1836: cao khoảng 2 m (1,7 m trên mặt cát), mặt trước có ô chữ khắc."""
    col = k.new_collection(root, "CocGo")
    part(col, "primitive_cube_add", "Than", "Mat_GoCoc", (0, 0, 0.85), scale=(0.22, 0.14, 1.7), size=1)
    part(col, "primitive_cone_add", "Dau", "Mat_GoCoc", (0, 0, 1.78), (0, 0, math.pi / 4), (1, 0.64, 1), vertices=4, radius1=0.16, depth=0.16)
    part(col, "primitive_cube_add", "ChuKhac", "Mat_ChuKhac", (0, -0.072, 1.2), scale=(0.15, 0.01, 0.75), size=1)


# --- Thuyền ------------------------------------------------------------------------------------------


def _hull(bm, length, beam, depth):
    n = 14
    rings = []
    for i in range(n + 1):
        u = i / n
        x = (u - 0.5) * length
        half = beam / 2 * max(0.04, math.sin(math.pi * u) ** 0.55)
        sheer = 0.55 + 0.75 * ((2 * u - 1) ** 2) + (0.35 if u > 0.8 else 0) * (u - 0.8) * 5
        keel = -depth * max(0.15, math.sin(math.pi * u) ** 0.8)
        pts = [
            (x, half, sheer),
            (x, half * 0.99, sheer - 0.18),  # viền đỏ
            (x, half * 0.97, sheer - 0.3),  # viền xanh
            (x, half * 0.85, keel * 0.45),
            (x, 0, keel),
            (x, -half * 0.85, keel * 0.45),
            (x, -half * 0.97, sheer - 0.3),
            (x, -half * 0.99, sheer - 0.18),
            (x, -half, sheer),
        ]
        rings.append([bm.verts.new(p) for p in pts])
    band_mat = {0: 1, 7: 1, 1: 2, 6: 2}  # 0 = thân gỗ, 1 = viền đỏ, 2 = viền xanh
    for i in range(n):
        a, b = rings[i], rings[i + 1]
        for j in range(8):
            f = bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
            f.material_index = band_mat.get(j, 0)
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])


def _sail(bm, w, h, slant):
    """Buồm cánh dơi: mép sau xòe như quạt, có nẹp tre ngang."""
    pts = [(0, 0, 0), (-w, 0, 0.2), (-w * 1.08, 0, h * 0.55), (-w * 0.9 + slant, 0, h), (slant * 0.4, 0, h * 0.92)]
    vs = [bm.verts.new(p) for p in pts]
    bm.faces.new(vs)


def ghe_bau(root):
    """Ghe bầu: dài khoảng 14 m, ba cột buồm cánh dơi, mắt thuyền hai bên mũi, viền đỏ xanh ở mạn."""
    col = k.new_collection(root, "GheBau")
    mesh_obj(col, "Than", ["Mat_ThanThuyen", "Mat_VienDo", "Mat_VienXanh"], lambda bm: _hull(bm, 14.0, 3.8, 1.3))
    deck = mesh_obj(col, "SanThuyen", "Mat_GoCoc", lambda bm: bm.faces.new([bm.verts.new((x, y, 0.55)) for x, y in [(-6.2, 0), (-4, 1.75), (3.5, 1.8), (6.3, 0.6), (6.3, -0.6), (3.5, -1.8), (-4, -1.75)]]))
    deck.location = (0, 0, 0.02)
    for side in (-1, 1):
        # Mắt thuyền: tục vẽ mắt ở mũi để thuyền "thấy đường", tránh đá ngầm
        part(col, "primitive_cylinder_add", f"MatTrang{side}", "Mat_MatTrang", (5.55, side * 1.08, 1.05), (math.pi / 2, 0, 0), (1.5, 1, 1), vertices=12, radius=0.24, depth=0.04)
        part(col, "primitive_cylinder_add", f"MatDen{side}", "Mat_MatDen", (5.6, side * 1.1, 1.05), (math.pi / 2, 0, 0), vertices=10, radius=0.12, depth=0.04)
    part(col, "primitive_cube_add", "Mui", "Mat_LaDua", (-3.6, 0, 1.15), scale=(2.6, 2.6, 1.1), size=1)
    part(col, "primitive_cube_add", "BanhLai", "Mat_ThanThuyen", (-7.0, 0, 0.0), scale=(0.6, 0.12, 1.6), size=1)
    for name, x, hmast, w, slant in [("Truoc", 4.2, 7.0, 3.2, 0.6), ("Giua", 0.6, 9.5, 4.6, 0.9), ("Lai", -4.2, 6.0, 2.6, 0.4)]:
        part(col, "primitive_cylinder_add", f"Cot{name}", "Mat_GoCoc", (x, 0, 0.6 + hmast / 2), vertices=6, radius=0.12, depth=hmast)
        sail = mesh_obj(col, f"Buom{name}", "Mat_Buom", lambda bm, w=w, h=hmast * 0.82, s=slant: _sail(bm, w, h, s))
        sail.location = (x + 0.3, 0.05, 1.3)
        for j in range(1, 5):
            z = 1.3 + hmast * 0.82 * j / 5
            part(col, "primitive_cube_add", f"Nep{name}{j}", "Mat_NepBuom", (x + 0.3 - w * 0.5, 0.1, z), (0, -0.05 * j, 0), scale=(w * 1.05, 0.05, 0.05), size=1)


def thuyen_thung(root):
    """Thuyền thúng (thúng chai): thuyền tròn đan tre, đường kính khoảng 2 m."""
    col = k.new_collection(root, "ThuyenThung")

    def bowl(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=1.0)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.01], context="VERTS")
        for v in bm.verts:
            v.co.z = v.co.z * 0.42 + 0.42

    mesh_obj(col, "Long", "Mat_Thung", bowl)
    part(col, "primitive_torus_add", "Vanh", "Mat_Tre", (0, 0, 0.43), major_radius=1.0, minor_radius=0.05, major_segments=24, minor_segments=6)
    part(col, "primitive_cube_add", "MaiCheo", "Mat_Tre", (0.2, 0.1, 0.32), (0, 0.35, 0.6), scale=(1.9, 0.08, 0.04), size=1)


# --- Trại của Đội Hoàng Sa -------------------------------------------------------------------------------


def leu_la(root):
    """Lều lá: cột tre, mái lợp lá dừa hai mái, rộng khoảng 3 x 3,4 m."""
    col = k.new_collection(root, "LeuLa")
    for i, (x, y) in enumerate([(-1.4, -1.6), (1.4, -1.6), (-1.4, 1.6), (1.4, 1.6)]):
        part(col, "primitive_cylinder_add", f"Cot{i + 1}", "Mat_Tre", (x, y, 0.9), vertices=6, radius=0.06, depth=1.8)
    for side in (-1, 1):
        part(col, "primitive_cube_add", f"Mai{side}", "Mat_LaDua", (side * 0.85, 0, 2.1), (0, side * 0.62, 0), scale=(2.1, 3.9, 0.12), size=1)
    part(col, "primitive_cylinder_add", "Noc", "Mat_Tre", (0, 0, 2.72), (math.pi / 2, 0, 0), vertices=6, radius=0.07, depth=4.0)


def chum(root):
    """Chum sành đựng nước ngọt: Đội Hoàng Sa mang theo nước và lương thực đủ 6 tháng."""
    col = k.new_collection(root, "ChumNuoc")

    def lathe(bm):
        prof = [(0.001, 0.0), (0.24, 0.0), (0.34, 0.16), (0.38, 0.38), (0.32, 0.58), (0.19, 0.68), (0.2, 0.74), (0.001, 0.74)]
        verts = [bm.verts.new((r, 0, z)) for r, z in prof]
        edges = [bm.edges.new((verts[i], verts[i + 1])) for i in range(len(verts) - 1)]
        bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=12, use_merge=True)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)

    mesh_obj(col, "Than", "Mat_Gom", lathe)


ALL = [cay_phong_ba, cay_bang_vuong, mieu_hoang_sa, bia_da, binh_phong, coc_go, ghe_bau, thuyen_thung, leu_la, chum]


def build_all(root):
    for fn in ALL:
        fn(root)
