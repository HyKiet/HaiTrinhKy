"""Map góc nhìn thứ nhất: đảo Hoàng Sa năm 1836 (Chương 1B, Đội Hoàng Sa dựng mốc).

Tỉ lệ thật: 1 đơn vị = 1 mét, mặt nước ở Z = 0. Đảo dài khoảng 110 m, rộng 70 m (thu nhỏ so với
đảo thật để đi bộ vài phút là hết), quanh đảo có thềm san hô nông màu ngọc rồi tụt xuống biển sâu.

Chạy: npm run maps hoangsa1836
Script này tạo:
  - collection MapHoangSa1836: địa hình (có màu theo độ cao), điểm Spawn_* (vị trí cây, đá, đồ vật)
    và Mark_* (điểm tương tác: 10 chỗ cắm cọc, miếu, bia, trại, nơi xuất phát)
  - các collection model Việt (miếu, cọc, ghe bầu...) từ props_vn.py
  - public/maps/MapHoangSa1836.height.json: lưới độ cao để người chơi đi trên mặt đất
"""

import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402

import map_kit as k  # noqa: E402
import props_vn  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
NAME = "MapHoangSa1836"
OUT_BLEND = os.path.join(ROOT, "art", "blender", f"{NAME}.blend")
OUT_HEIGHT = os.path.join(ROOT, "public", "maps", f"{NAME}.height.json")

# --- Nhiễu (noise) để địa hình tự nhiên, cố định theo seed --------------------------------------


def _hash(ix, iy, seed):
    n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFFFF) / 0xFFFFFFFF


def vnoise(x, y, seed):
    ix, iy = math.floor(x), math.floor(y)
    fx, fy = x - ix, y - iy
    sx, sy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = _hash(ix, iy, seed), _hash(ix + 1, iy, seed)
    c, d = _hash(ix, iy + 1, seed), _hash(ix + 1, iy + 1, seed)
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy


def fbm(x, y, seed, octaves=4):
    s, amp, f, norm = 0.0, 0.5, 1.0, 0.0
    for o in range(octaves):
        s += amp * vnoise(x * f, y * f, seed + o * 17)
        norm += amp
        amp *= 0.5
        f *= 2
    return s / norm


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def hexc(h):
    return tuple(int(h[i : i + 2], 16) / 255 for i in (1, 3, 5))


# --- Hình dạng đảo ------------------------------------------------------------------------------------

RX, RY = 56.0, 36.0
MEAN_R = (RX + RY) / 2


def shore_dist(x, y):
    """Khoảng cách gần đúng tới bờ (mét): dương là ngoài biển, âm là trong đảo."""
    th = math.atan2(y / RY, x / RX)
    r = math.hypot(x / RX, y / RY)
    edge = 1 + 0.24 * (fbm(math.cos(th) * 1.7 + 3, math.sin(th) * 1.7 + 3, 5, 3) - 0.5)
    return (r - edge) * MEAN_R


def point_at(theta_deg, s_target):
    """Điểm trên tia từ tâm đảo (góc theta) có khoảng cách tới bờ = s_target."""
    a = math.radians(theta_deg)
    lo, hi = 0.0, 200.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if shore_dist(math.cos(a) * mid, math.sin(a) * mid) < s_target:
            lo = mid
        else:
            hi = mid
    return math.cos(a) * lo, math.sin(a) * lo


# Khoảng trống: miếu ở giữa đảo, trại ở phía đông nam (san phẳng, không trồng cây).
MIEU = (-6.0, 10.0)
CAMP = (16.0, -10.0)
LANDING_THETA = -80
CLEARINGS = [(MIEU[0], MIEU[1] - 2, 12.0), (CAMP[0], CAMP[1], 9.0)]


def height_raw(x, y):
    s = shore_dist(x, y)
    if s < 0:
        t = -s
        h = 0.12 + 1.2 * smooth(0, 10, t) + 1.6 * smooth(8, 32, t) * fbm(x * 0.035, y * 0.035, 9)
        h += 0.3 * (fbm(x * 0.15, y * 0.15, 13) - 0.5) * smooth(3, 10, t)
        return h
    h = 0.12 - 1.0 * smooth(0, 20, s)  # thềm san hô nông
    h += 0.55 * math.exp(-(((s - 30) / 5) ** 2))  # gờ rạn ngoài cùng
    h += (-8.5 - h) * smooth(34, 78, s)  # tụt xuống biển sâu
    h += 0.25 * (fbm(x * 0.1, y * 0.1, 21) - 0.5)
    return h


_clear_h = [height_raw(cx, cy) for cx, cy, _ in CLEARINGS]


def clearing_weight(x, y):
    w, target = 0.0, 0.0
    for (cx, cy, r), th in zip(CLEARINGS, _clear_h):
        wi = 1 - smooth(r * 0.55, r, math.hypot(x - cx, y - cy))
        if wi > w:
            w, target = wi, th
    return w, target


def height(x, y):
    h = height_raw(x, y)
    w, target = clearing_weight(x, y)
    return h * (1 - w) + target * w


# --- Lối mòn cát: từ bãi đổ bộ tới trại và tới miếu ----------------------------------------------------

LANDING = point_at(LANDING_THETA, -4)
PATHS = [(LANDING, CAMP), (LANDING, (MIEU[0], MIEU[1] - 8.5)), ((MIEU[0] + 4, MIEU[1] - 6), CAMP)]


def path_dist(x, y):
    best = 1e9
    for (ax, ay), (bx, by) in PATHS:
        dx, dy = bx - ax, by - ay
        t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        best = min(best, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return best


# --- Màu địa hình ------------------------------------------------------------------------------------

SAND_DRY = hexc("#f5ecd8")  # cát san hô trắng ngà pha vàng nắng nhạt (bảng màu Sa bàn giấy dó)
SAND_WET = hexc("#e4d1b0")
SEA_SHALLOW = hexc("#efe4c4")
SEA_TURQ = hexc("#68c7bc")  # xanh ngọc bích nhạt trên rạn cạn
SEA_MID = hexc("#3e9fb1")
SEA_DEEP = hexc("#1b5675")  # xanh cổ vịt trầm ngoài khơi
# Rạn san hô dưới nước cạn: cam đất, hồng san hô trầm, vàng nghệ (1A, 1C thả dây dò)
CORALS = (hexc("#c47a4e"), hexc("#c9877f"), hexc("#d9a441"))
GRASS_A = hexc("#93ad6e")  # cỏ dịu màu nước, không xanh chói
GRASS_B = hexc("#6b8d55")
PATH = hexc("#e3d3aa")


def color_at(x, y, h):
    s = shore_dist(x, y)
    if h < 0.3 and s > -2:
        if h >= 0:
            return SAND_WET
        d = -h
        c = lerp(SEA_SHALLOW, SEA_TURQ, smooth(0, 1.0, d))
        c = lerp(c, SEA_MID, smooth(1.0, 3.5, d))
        c = lerp(c, SEA_DEEP, smooth(3.5, 8, d))
        coral = smooth(0.55, 0.7, fbm(x * 0.12, y * 0.12, 41)) * math.exp(-(((s - 28) / 9) ** 2))
        pick = fbm(x * 0.05 + 7.0, y * 0.05 - 3.0, 43)
        tint = CORALS[0] if pick < 0.45 else CORALS[1] if pick < 0.58 else CORALS[2]
        return lerp(c, tint, 0.6 * coral)
    t = -s
    grass_mask = smooth(3, 8, t) * (0.6 + 0.4 * smooth(0.3, 0.5, fbm(x * 0.07, y * 0.07, 31)))
    c = lerp(SAND_DRY, lerp(GRASS_A, GRASS_B, fbm(x * 0.2, y * 0.2, 33)), grass_mask)
    w, _ = clearing_weight(x, y)
    c = lerp(c, PATH, 0.7 * w)
    return lerp(c, PATH, 0.85 * (1 - smooth(0.8, 2.0, path_dist(x, y))))


# --- Dựng địa hình ------------------------------------------------------------------------------------

STEP = 2.0
X0, X1, Y0, Y1 = -140.0, 140.0, -110.0, 110.0
COLS = int((X1 - X0) / STEP) + 1
ROWS = int((Y1 - Y0) / STEP) + 1


def build_terrain(col):
    heights = [[height(X0 + i * STEP, Y0 + j * STEP) for i in range(COLS)] for j in range(ROWS)]
    verts = [(X0 + i * STEP, Y0 + j * STEP, heights[j][i]) for j in range(ROWS) for i in range(COLS)]
    faces = [(j * COLS + i, j * COLS + i + 1, (j + 1) * COLS + i + 1, (j + 1) * COLS + i) for j in range(ROWS - 1) for i in range(COLS - 1)]
    mesh = bpy.data.meshes.new("DiaHinh")
    mesh.from_pydata(verts, [], faces)
    attr = mesh.color_attributes.new("Col", "BYTE_COLOR", "POINT")
    for idx, (x, y, h) in enumerate(verts):
        attr.data[idx].color_srgb = (*color_at(x, y, h), 1.0)
    for p in mesh.polygons:
        p.use_smooth = True
    mat = bpy.data.materials.new("Mat_DiaHinh")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes["Principled BSDF"]
    vc = nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Col"
    mat.node_tree.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.95
    mesh.materials.append(mat)
    obj = bpy.data.objects.new("DiaHinh", mesh)
    col.objects.link(obj)

    os.makedirs(os.path.dirname(OUT_HEIGHT), exist_ok=True)
    with open(OUT_HEIGHT, "w", encoding="utf-8") as f:
        # Lưới độ cao theo hệ Blender (x đông, y bắc), đơn vị cm. Code game đổi sang hệ three.js.
        json.dump({"x0": X0, "y0": Y0, "step": STEP, "cols": COLS, "rows": ROWS, "cm": [round(h * 100) for row in heights for h in row]}, f, separators=(",", ":"))


# --- Đặt cây, đá, đồ vật ------------------------------------------------------------------------------

spawn_count = 0


def spawn(col, src, x, y, yaw=0.0, h=None, r=None, scale=1.0, sink=0.05):
    """Spawn_*: game đặt model `src` tại đây. src = 'model:Ten' (model Blender) hoặc 'lib:goi/ten' (kho miễn phí).
    h = chiều cao mong muốn (mét, cho model kho), r = bán kính va chạm (người chơi không đi xuyên)."""
    global spawn_count
    spawn_count += 1
    props = {"src": src}
    if h is not None:
        props["h"] = round(h, 2)
    if r is not None:
        props["r"] = r
    e = k.empty(col, f"Spawn_{spawn_count:03d}", x, y, height(x, y) - sink, **props)
    e.rotation_euler = (0, 0, yaw)
    e.scale = (scale, scale, scale)
    return e


def scatter(rng, count, accept, min_gap, taken, tries=40000):
    pts = []
    for _ in range(tries):
        if len(pts) >= count:
            break
        x, y = rng.uniform(-75, 75), rng.uniform(-55, 55)
        if not accept(x, y):
            continue
        # Vật nhỏ được mọc gần vật lớn: chỉ xét khoảng cách nhỏ hơn trong hai khoảng cách
        if any(math.hypot(x - px, y - py) < min(g, min_gap) for px, py, g in taken):
            continue
        pts.append((x, y))
        taken.append((x, y, min_gap))
    return pts


def east_shore(x, y):
    """Dải bờ đông nơi đóng 10 cọc mốc (góc -55° tới 70°): để trống cho người chơi đi dọc bờ."""
    a = math.degrees(math.atan2(y, x))
    return -62 < a < 72 and shore_dist(x, y) > -12


def in_clearing(x, y, pad=0.0):
    return any(math.hypot(x - cx, y - cy) < r + pad for cx, cy, r in CLEARINGS) or path_dist(x, y) < 2.2 + pad


def place_vegetation(col):
    rng = random.Random(1836)
    taken = []
    lib = "lib:kenney_nature-kit/"

    # 2026-12-19 (góp ý chơi thử): bớt cây cho đi lại và xoay máy quay góc thứ ba thoáng hơn; cây mọc thành cụm
    # ở rìa đảo, chừa trảng rộng giữa miếu, trại, bãi đổ bộ và bờ đông (chỗ đóng cọc).
    for x, y in scatter(rng, 8, lambda x, y: shore_dist(x, y) < -15 and not in_clearing(x, y, 5) and path_dist(x, y) > 5, 13, taken):
        spawn(col, "model:CayBangVuong", x, y, rng.uniform(0, 6.28), r=0.6, scale=rng.uniform(0.85, 1.15))
    for x, y in scatter(rng, 18, lambda x, y: -9 < shore_dist(x, y) < -2.5 and not in_clearing(x, y, 2) and not east_shore(x, y), 6.5, taken):
        spawn(col, "model:CayPhongBa", x, y, rng.uniform(0, 6.28), r=0.5, scale=rng.uniform(0.8, 1.25))
    # Sử liệu (GDD 14): đảo Hoàng Sa là đảo san hô, chỉ có phong ba, bàng vuông, muống biển. Không trồng dừa,
    # không đặt tảng đá lớn. Phong ba mọc thành cây lớn ở rìa trong và thành bụi thấp chen giữa trảng.
    for x, y in scatter(rng, 7, lambda x, y: -12 < shore_dist(x, y) < -3 and not in_clearing(x, y, 5) and path_dist(x, y) > 4, 8, taken):
        spawn(col, "model:CayPhongBa", x, y, rng.uniform(0, 6.28), r=0.5, scale=rng.uniform(0.9, 1.2))
    for x, y in scatter(rng, 26, lambda x, y: shore_dist(x, y) < -4 and not in_clearing(x, y, 2) and path_dist(x, y) > 3, 4.0, taken):
        spawn(col, "model:CayPhongBa", x, y, rng.uniform(0, 6.28), r=0.4, scale=rng.uniform(0.4, 0.65))
    grass = ["grass_large", "grass_leafsLarge", "grass"]
    # 80 bụi cỏ (mỗi bụi ~190 tam giác): giữ cả cảnh 1B dưới 100.000 tam giác (GDD 8)
    for x, y in scatter(rng, 80, lambda x, y: shore_dist(x, y) < -2 and path_dist(x, y) > 1.2, 1.4, taken):
        spawn(col, lib + rng.choice(grass), x, y, rng.uniform(0, 6.28), h=rng.uniform(0.45, 0.85))
    # Muống biển: dây bò trên cát, hoa tím, phủ mép bãi cát các đảo Hoàng Sa, Trường Sa
    vines = ["flower_purpleA", "flower_purpleB", "flower_purpleC", "plant_flatShort", "plant_flatShort"]
    for x, y in scatter(rng, 110, lambda x, y: -6 < shore_dist(x, y) < -0.8 and path_dist(x, y) > 1.5, 1.1, taken):
        spawn(col, lib + rng.choice(vines), x, y, rng.uniform(0, 6.28), h=rng.uniform(0.25, 0.45))
    # Đá san hô vụn nhỏ dọc mép nước (không phải đá granite)
    rocks = ["rock_smallA", "rock_smallB", "rock_smallC", "rock_smallFlatA", "rock_smallFlatB", "stone_smallFlatA", "stone_smallFlatC"]
    for x, y in scatter(rng, 45, lambda x, y: -1.5 < shore_dist(x, y) < 12 and path_dist(x, y) > 3, 2.5, taken):
        spawn(col, lib + rng.choice(rocks), x, y, rng.uniform(0, 6.28), h=rng.uniform(0.25, 0.7))


def place_sites(col, marks):
    mx, my = MIEU
    # Miếu quay mặt về nam (phía bãi đổ bộ). Bên tả miếu (phía đông khi miếu nhìn ra nam) dựng bia,
    # phía trước xây bình phong, theo Đại Nam thực lục 1835.
    spawn(col, "model:MieuHoangSa", mx, my, 0, r=3.7, sink=0.02)
    spawn(col, "model:BinhPhong", mx, my - 9.5, 0, r=1.5, sink=0.02)
    spawn(col, "model:BiaDa", mx + 5.2, my - 1.5, 0, r=0.8, sink=0.02)
    # Không trồng sẵn cây quanh miếu: người chơi trồng (GDD 1B, scenes3d/Ch1Island.tsx TREE_SPOTS)
    k.empty(marks, "Mark_Mieu", mx, my - 4.2, height(mx, my - 4.2) + 1.5, role="shrine", label="Miếu Hoàng Sa (1835)")
    k.empty(marks, "Mark_Bia", mx + 5.2, my - 2.4, height(mx + 5.2, my - 2.4) + 1.2, role="stele", label="Bia đá")

    cx, cy = CAMP
    spawn(col, "model:LeuLa", cx - 2.5, cy + 2.0, 0.35, r=1.0)
    spawn(col, "model:LeuLa", cx + 3.5, cy - 1.0, -0.45, r=1.0)
    for i, (dx, dy) in enumerate([(-1.0, -3.6), (-0.2, -4.2), (-1.7, -4.4)]):
        spawn(col, "model:ChumNuoc", cx + dx, cy + dy, i, r=0.45, sink=0.03)
    spawn(col, "lib:kenney_nature-kit/campfire_stones", cx + 1.5, cy - 4.5, 0, h=0.5, r=0.7)
    spawn(col, "lib:kenney_nature-kit/log_stack", cx + 5.5, cy + 2.5, 1.2, h=0.8, r=0.9)
    # Đồ tiếp tế: chum sành đựng nước và thùng gỗ (không dùng thùng phuy đai kim loại, GDD 14 lưu ý sử liệu)
    for i, (dx, dy) in enumerate([(-4.8, -2.5), (-5.6, -1.6)]):
        spawn(col, "model:ChumNuoc", cx + dx, cy + dy, i * 0.8, r=0.45, sink=0.03)
    for i, (dx, dy) in enumerate([(-4.6, -1.0), (-5.4, -3.3)]):
        spawn(col, "lib:kenney_pirate-kit/crate", cx + dx, cy + dy, i * 0.8, h=0.85, r=0.45)
    k.empty(marks, "Mark_Trai", cx, cy - 2, height(cx, cy - 2) + 1.2, role="camp", label="Trại Đội Hoàng Sa")

    # Bãi đổ bộ: thuyền thúng kéo lên cát, ghe bầu thả neo trên thềm san hô
    lx, ly = point_at(LANDING_THETA, -1.0)
    spawn(col, "model:ThuyenThung", lx - 3, ly, 0.4, r=1.1, sink=0.0)
    spawn(col, "model:ThuyenThung", lx + 3.5, ly - 0.6, 1.9, r=1.1, sink=0.0)
    gx, gy = point_at(LANDING_THETA - 18, 22)
    e = k.empty(col, "Spawn_GheBau1", gx, gy, 0.0, src="model:GheBau")
    e.rotation_euler = (0, 0, math.radians(LANDING_THETA - 18 + 90))
    gx2, gy2 = point_at(LANDING_THETA + 25, 58)
    e = k.empty(col, "Spawn_GheBau2", gx2, gy2, 0.0, src="model:GheBau")
    e.rotation_euler = (0, 0, math.radians(LANDING_THETA + 25 + 70))
    k.empty(marks, "Mark_GheBau", gx, gy, 2.0, role="boat", label="Ghe bầu của Đội Hoàng Sa")

    # Người chơi bắt đầu ở bãi đổ bộ, nhìn về phía miếu
    sx, sy = point_at(LANDING_THETA, -6)
    yaw = math.atan2(MIEU[1] - sy, MIEU[0] - sx) - math.pi / 2
    e = k.empty(marks, "Mark_Spawn", sx, sy, height(sx, sy), role="player")
    e.rotation_euler = (0, 0, yaw)

    # 10 chỗ hạ cọc mốc dọc bờ đông (Chương 1B)
    for i in range(10):
        theta = -55 + i * 12.5
        px, py = point_at(theta, -7)
        k.empty(marks, f"Mark_Coc_{i + 1}", px, py, height(px, py), role="stake_slot", label=f"Hạ cọc mốc số {i + 1}", order=i + 1)


export_root = k.reset_scene()
col = k.new_collection(export_root, NAME)
spawns = k.new_collection(col, f"{NAME}_Spawns")
marks = k.new_collection(col, f"{NAME}_Marks")
build_terrain(col)
place_sites(spawns, marks)
place_vegetation(spawns)
props_vn.build_all(export_root)
print("spawns", spawn_count)
k.save(OUT_BLEND)
