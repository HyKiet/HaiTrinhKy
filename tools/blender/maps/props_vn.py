"""Model mang nét Việt dựng bằng code, tỉ lệ thật (1 đơn vị = 1 mét), gốc tọa độ ở chân model.

Cây, lều, chum là bản khối thô có màu; miếu, bia, bình phong, cọc, ghe bầu, thuyền thúng là bản chi tiết
có texture trong props_vn_detail.py. Artist có thể mở file .blend và sửa tay,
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


# --- Miếu, bia, bình phong, cọc, ghe bầu, thuyền thúng ---------------------------------------------------
# Bản chi tiết có texture nằm ở props_vn_detail.py (thay bản khối thô ngày 2026-12-19).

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


import props_vn_detail as detail  # noqa: E402

ALL = [cay_phong_ba, cay_bang_vuong, *detail.ALL, leu_la, chum]


def build_all(root):
    for fn in ALL:
        fn(root)
