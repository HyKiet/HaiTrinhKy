"""Map Chương 1: Đội Hoàng Sa ra Bãi Cát Vàng (1490–1838).

Chạy (tạo art/blender/MapCh1.blend):
  blender --background --factory-startup --python tools/blender/maps/build_map_ch1.py
Sau đó xuất như mọi model: add-on "Hải Trình Ký" hoặc
  blender art/blender/MapCh1.blend --background --python tools/blender/hai_trinh_ky_export.py -- --out art/models

Bố cục (xem docs/MAP-DESIGN.md): đất liền ở mép tây, Cù Lao Ré gần bờ, quần đảo Hoàng Sa ở giữa và
đông bắc (nhóm Lưỡi Liềm, nhóm An Vĩnh), Trường Sa đặt trong khung phụ góc đông nam vì ở rất xa về phía nam.
Vị trí đảo là bố cục cách điệu cho dễ chơi, không theo tỉ lệ thật.
"""

import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import map_kit as k  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "art", "blender", "MapCh1.blend")

export_root = k.reset_scene()
col = k.new_collection(export_root, "MapCh1")

# --- Đất liền miền Trung (mép tây) ---------------------------------------------------------------
rng = random.Random(1)
coast = [(-4.0, -4.0)]
for i in range(17):
    y = -4.0 + 8.0 * i / 16
    bay = -0.35 * math.exp(-((y + 0.6) ** 2) / 0.5)  # vịnh nhỏ đối diện Cù Lao Ré
    coast.append((-3.15 + bay + rng.uniform(-0.12, 0.12), y))
coast.append((-4.0, 4.0))
land = k.empty(col, "DatLien", 0, 0, 0)
k.prism(col, "DatLien_Cat", [(x + (0.14 if x > -4 else 0), y) for x, y in coast], -0.05, k.WATER_Z + 0.05, "Mat_Cat", parent=land)
k.prism(col, "DatLien_Co", coast, k.WATER_Z + 0.04, 0.3, "Mat_Co", parent=land, bevel=0.03)
import bpy  # noqa: E402

for i, (hx, hy, hr, hh) in enumerate([(-3.7, 2.6, 0.35, 0.35), (-3.65, 1.4, 0.28, 0.25), (-3.7, -2.4, 0.4, 0.4), (-3.6, -3.4, 0.25, 0.22)]):
    bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=hr, radius2=hr * 0.15, depth=hh, location=(hx, hy, 0.3 + hh / 2))
    hill = bpy.context.object
    hill.name = f"DatLien_Nui{i + 1}"
    for c in hill.users_collection:
        c.objects.unlink(hill)
    col.objects.link(hill)
    hill.parent = land
    hill.data.materials.append(k.material("Mat_CoDam"))
for i in range(10):
    k.tree(col, f"DatLien_Cay{i + 1}", rng.uniform(-3.9, -3.35), rng.uniform(-3.8, 3.8), 0.3, rng, rng.uniform(0.9, 1.4), parent=land)

# --- Cù Lao Ré (Lý Sơn): nơi Đội Hoàng Sa xuất phát ------------------------------------------------
k.island(col, "Dao_LySon", -2.3, -0.6, 0.3, seed=11, height=0.22, stretch=(1.3, 0.8), trees=4, hill=0.16, role="port")

# --- Quần đảo Hoàng Sa: nhóm Lưỡi Liềm (quanh một vụng nước, mở về phía bắc) ------------------------
cx, cy, rx, ry = 1.0, 0.3, 0.85, 0.65
k.reef_ring(col, "Ran_LuoiLiem", cx, cy, rx, ry, seed=21, start_deg=150, end_deg=390, width=0.08)


def on_crescent(deg):
    a = math.radians(deg)
    return cx + rx * math.cos(a), cy + ry * math.sin(a)


crescent = [
    ("Dao_HoangSa", 160, 0.22, 4, "station"),  # đảo Hoàng Sa (Pattle): sau này là trạm 48860
    ("Dao_HuuNhat", 195, 0.15, 2, ""),  # mang tên Chánh đội trưởng Phạm Hữu Nhật
    ("Dao_QuangAnh", 235, 0.16, 2, ""),
    ("Dao_QuangHoa", 290, 0.18, 3, ""),
    ("Dao_DuyMong", 345, 0.14, 1, ""),
]
for i, (name, deg, r, trees, role) in enumerate(crescent):
    x, y = on_crescent(deg)
    props = {"role": role} if role else {}
    k.island(col, name, x, y, r, seed=30 + i, height=0.19, trees=trees, **props)

# --- Nhóm An Vĩnh (đông bắc) và các đảo lẻ -----------------------------------------------------------
k.reef_ring(col, "Ran_AnVinh", 2.45, 2.55, 0.8, 0.6, seed=41, start_deg=200, end_deg=500, width=0.07)
for i, (name, x, y, r, trees) in enumerate(
    [("Dao_PhuLam", 2.3, 2.1, 0.28, 6), ("Dao_Cay", 1.8, 2.7, 0.14, 2), ("Dao_Bac", 2.4, 3.0, 0.1, 1), ("Dao_Trung", 2.8, 2.8, 0.1, 1), ("Dao_Nam", 3.05, 2.45, 0.1, 1)]
):
    k.island(col, name, x, y, r, seed=50 + i, height=0.2, trees=trees)
k.island(col, "Dao_LinhCon", 3.3, 1.2, 0.16, seed=61, height=0.19, trees=2)
k.island(col, "Dao_TriTon", 0.25, -1.35, 0.1, seed=62, height=0.17, trees=0)

# --- Khung phụ Trường Sa (góc đông nam) --------------------------------------------------------------
frame = k.empty(col, "KhungTruongSa", 0, 0, 0)
k.prism(col, "KhungTruongSa_Doc", [(1.55, -4.0), (1.65, -4.0), (1.65, -1.55), (1.55, -1.55)], -0.05, 0.22, "Mat_GoKhung", parent=frame)
k.prism(col, "KhungTruongSa_Ngang", [(1.55, -1.65), (4.0, -1.65), (4.0, -1.55), (1.55, -1.55)], -0.05, 0.22, "Mat_GoKhung", parent=frame)
k.reef_ring(col, "Ran_TruongSa", 2.8, -2.85, 0.6, 0.42, seed=71, width=0.09, role="measure")  # Ch1C: đo viền rạn
k.island(col, "Dao_TruongSaLon", 3.12, -2.62, 0.13, seed=72, height=0.18, trees=2)
k.reef_ring(col, "Ran_TruongSaNho", 2.1, -3.55, 0.25, 0.16, seed=73, width=0.06)

# --- Điểm mốc cho code (đường đi biển, nhãn tên) -------------------------------------------------------
marks = k.new_collection(col, "MapCh1_Marks")
route = [(-2.0, -0.35), (-1.2, 0.05), (-0.4, 0.55), (0.6, 0.45), (1.0, 0.75)]
for i, (x, y) in enumerate(route):
    k.empty(marks, f"Mark_Route_{i + 1}", x, y, k.WATER_Z, order=i + 1)
for name, x, y, label in [
    ("Mark_Label_HoangSa", 1.3, 1.45, "Hoàng Sa"),
    ("Mark_Label_AnVinh", 2.5, 3.45, "Nhóm An Vĩnh"),
    ("Mark_Label_LuoiLiem", 1.0, -0.6, "Nhóm Lưỡi Liềm"),
    ("Mark_Label_LySon", -2.3, -1.15, "Cù Lao Ré"),
    ("Mark_Label_DatLien", -3.6, 0.2, "Quảng Ngãi"),
    ("Mark_Label_TruongSa", 2.8, -1.95, "Vạn Lý Trường Sa"),
]:
    k.empty(marks, name, x, y, 0.45, label=label)
k.empty(marks, "Mark_Mieu", -0.05, 0.15, 0.19, role="shrine")  # Ch1B: đặt miếu, bia (tọa độ trong đảo Hoàng Sa)
marks_obj = bpy.data.objects["Mark_Mieu"]
marks_obj.parent = bpy.data.objects["Dao_HoangSa"]

k.save(OUT)
