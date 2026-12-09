"""Biến texture ảnh chụp (Poly Haven, CC0) thành texture "nét vẽ tay kiểu sơn dầu" cho nền đất đảo.

Chạy bằng Python của Blender (có numpy), không cần mở giao diện:
    blender --background --factory-startup --python tools/blender/textures/paint_terrain_textures.py

Đọc art/library/polyhaven/<tên>_diff_1k.jpg, ghi public/textures/terrain/<ra>.webp (1024 px, lặp liền mạch).
Ảnh nguồn (CC0, tải ở polyhaven.com, bản 1k): coast_sand_01, sparse_grass. Ghi công ở art/CREDITS.md.
Các bước, đều tính có quấn mép (wrap) để ảnh vẫn lặp liền:
  1. Lọc thông cao: bỏ mảng sáng tối lớn của ảnh chụp từ trên cao, để lặp ô không lộ.
  2. Kuwahara hai lượt (bán kính lớn rồi nhỏ): mảng màu phẳng, mép rõ như vệt cọ.
  3. Vệt cọ có hướng: nhiễu thô (vệt dày) kéo ngắn theo một trường góc chậm đổi, nhân vào ảnh như nét cọ dẹt.
  4. Gom màu (posterize) nhẹ.
  5. Chuẩn hóa: trung bình mỗi kênh = 0,5 để game nhân với màu vùng (cát, cỏ) mà không đổi độ sáng trung bình.
"""

import os

import bpy
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SRC = os.path.join(ROOT, "art", "library", "polyhaven")
OUT = os.path.join(ROOT, "public", "textures", "terrain")

# (ảnh nguồn, file ra, bán kính Kuwahara lượt 1 và 2, độ mạnh vệt cọ, số mức màu)
JOBS = [
    ("coast_sand_01_diff_1k.jpg", "cat_son_dau.webp", 13, 6, 0.16, 10),
    ("sparse_grass_diff_1k.jpg", "co_son_dau.webp", 12, 6, 0.20, 9),
]
# Vệt cọ: bề dày (bán kính nhiễu, px) và nửa chiều dài (px). Dày và ngắn = nét cọ dẹt sơn dầu, mảnh và dài = lông.
STROKE_WIDTH = 3
STROKE_LENGTH = 9
WEBP_QUALITY = 82
SIZE = 1024


def load(path):
    img = bpy.data.images.load(path)
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
    bpy.data.images.remove(img)
    return px


def save(arr, path):
    h, w, _ = arr.shape
    img = bpy.data.images.new("out", w, h, alpha=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(arr, 0, 1)
    img.pixels[:] = rgba.ravel()
    img.filepath_raw = path
    img.file_format = "WEBP"
    img.save(quality=WEBP_QUALITY)
    bpy.data.images.remove(img)


def box(a, r):
    """Trung bình ô vuông cạnh 2r+1, quấn mép. a: (h, w) hoặc (h, w, c)."""
    p = np.pad(a, ((r + 1, r), (r + 1, r)) + ((0, 0),) * (a.ndim - 2), mode="wrap")
    s = p.cumsum(0).cumsum(1)
    n = 2 * r + 1
    h, w = a.shape[:2]
    out = s[n : n + h, n : n + w] - s[0:h, n : n + w] - s[n : n + h, 0:w] + s[0:h, 0:w]
    return out / (n * n)


def shift(a, dy, dx):
    return np.roll(np.roll(a, dy, 0), dx, 1)


def kuwahara(img, r):
    """Kuwahara cổ điển: mỗi điểm lấy trung bình của góc phần tư (trong 4 góc) có phương sai độ sáng nhỏ nhất."""
    lum = img @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    m = box(img, r // 2)
    ml = box(lum, r // 2)
    vl = box(lum * lum, r // 2) - ml * ml
    o = r // 2 + 1
    # Tâm 4 góc phần tư lệch (±o, ±o) so với điểm đang xét
    best = None
    best_v = None
    for dy, dx in ((-o, -o), (-o, o), (o, -o), (o, o)):
        v = shift(vl, dy, dx)
        c = shift(m, dy, dx)
        if best is None:
            best, best_v = c.copy(), v.copy()
        else:
            take = v < best_v
            best[take] = c[take]
            best_v[take] = v[take]
    return best


def strokes(h, w, rng, length=STROKE_LENGTH, width=STROKE_WIDTH):
    """Vệt cọ: nhiễu trắng làm nhòe theo hướng đổi chậm trên ảnh (quấn mép), trung bình 0, biên độ ~1."""
    noise = rng.standard_normal((h, w)).astype(np.float32)
    noise = box(noise, width)
    # Trường góc: nhiễu rất thô, quấn mép
    ang = box(rng.standard_normal((h, w)).astype(np.float32), 96)
    ang = (ang - ang.min()) / (np.ptp(ang) + 1e-6) * np.pi * 1.5
    acc = np.zeros_like(noise)
    yy, xx = np.mgrid[0:h, 0:w]
    for t in range(-length, length + 1):
        sy = (yy + np.round(np.sin(ang) * t).astype(int)) % h
        sx = (xx + np.round(np.cos(ang) * t).astype(int)) % w
        acc += noise[sy, sx]
    acc /= acc.std() + 1e-6
    return acc


def paint(src, r1, r2, stroke_amt, levels, seed):
    rng = np.random.default_rng(seed)
    img = load(os.path.join(SRC, src))
    if img.shape[0] != SIZE:
        raise SystemExit(f"{src}: cần ảnh {SIZE}px")
    # Ảnh Blender đọc từ dưới lên; giữ nguyên chiều vì chỉ dùng làm ô lặp
    # 1. Lọc thông cao (giữ màu trung bình, bỏ mảng lớn)
    low = box(img, 48)
    mean = img.reshape(-1, 3).mean(0)
    img = np.clip(img / np.maximum(low, 1e-3) * mean, 0, 1)
    # 2. Kuwahara hai lượt
    img = kuwahara(img, r1)
    img = kuwahara(img, r2)
    # 3. Vệt cọ
    s = strokes(SIZE, SIZE, rng)
    img = img * (1 + stroke_amt * s[:, :, None])
    # 4. Gom màu nhẹ (giữ chuyển màu, chỉ tạo mảng)
    img = np.round(np.clip(img, 0, 1) * levels) / levels * 0.6 + img * 0.4
    # 5. Chuẩn hóa trung bình mỗi kênh về 0,5
    img = img / img.reshape(-1, 3).mean(0) * 0.5
    return img


os.makedirs(OUT, exist_ok=True)
for i, (src, out, r1, r2, amt, lv) in enumerate(JOBS):
    arr = paint(src, r1, r2, amt, lv, seed=11 + i)
    path = os.path.join(OUT, out)
    save(arr, path)
    print("painted", path, "mean", arr.reshape(-1, 3).mean(0).round(3), "min", arr.min().round(3), "max", arr.max().round(3))
