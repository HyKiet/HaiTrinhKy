# Nền đất đảo low-poly nét cọ sơn dầu (08/12/2026)

Đảo 1B (MapHoangSa1836), cũng là đảo mượn của 2B, 3B, 4D. Chụp bằng Chrome chạy ngầm (SwiftShader, 1366×768),
nên số FPS trong ảnh không phản ánh máy thật.

| Ảnh | Góc máy |
| --- | --- |
| 01-goc34-toan-canh | Góc 3/4 mặc định, vừa vào 1B |
| 02-goc34-gan | Góc 3/4, cuộn gần: nét cọ trên bãi cát và trảng cỏ |
| 03-goc34-xa | Góc 3/4, cuộn xa: cả đảo, nét cọ ở đáy rạn nhìn qua nước nông |
| 04-sau-lung-trai | `?camera=tpp`, sau lưng nhân vật ở trại |
| 05-sau-lung-co-cat | `?camera=tpp`, chỗ cỏ chuyển sang cát |
| 06-sau-lung-sat-dat | `?camera=tpp`, cuộn camera sát đất |

Ảnh trước khi đổi (nền màu trơn): `../camera-hai-tang-1b/`.

Cách làm: texture CC0 Poly Haven → `tools/blender/textures/paint_terrain_textures.py` (Blender, chạy ngầm) →
`public/textures/terrain/*.webp` → vá material `Mat_DiaHinh` ở `src/engine3d/terrain/paintedTerrain.ts`.

Còn phải xem:
- FPS trên Intel UHD ở chất lượng "Thấp" (`?debug`): shader đất đọc 8 lần texture mỗi điểm ảnh, không thêm pass.
- Đất đảo khá phẳng nên mặt tam giác low-poly chỉ lộ nhẹ (núm `facetJitter`); muốn rõ hơn phải dựng map gồ ghề hơn.
