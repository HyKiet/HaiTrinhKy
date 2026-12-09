# Đưa model từ Blender vào game

Hướng dẫn cho artist. Làm một lần phần cài đặt, sau đó mỗi lần xuất chỉ cần bấm một nút.

## Cài add-on (một lần)

1. Blender: **Edit > Preferences > Add-ons**, bấm mũi tên góc trên bên phải, chọn **Install from Disk...**
2. Chọn file `tools/blender/hai_trinh_ky_export.py` trong thư mục dự án, bật add-on "Hải Trình Ký Export".
3. Trong 3D View bấm **N**, chọn tab **Hải Trình Ký**. Ở ô **Thư mục xuất**, chọn thư mục `art/models` của dự án.

## Sắp xếp file .blend

- File `.blend` lưu trong `art/blender/`. Có sẵn file mẫu `DaoMau.blend`.
- Tạo một collection tên **EXPORT**. Mỗi model của game là **một collection con** trong đó.
- **Tên collection = tên file trong game.** Không dấu, viết liền, chữ đầu viết hoa: `LaBanKy`, `HaiDang48860`, `CocGo`, `NhaGianDK1`.
- Tên object cũng không dấu. Lập trình viên gọi đến object qua tên này, ví dụ `nodes.HaiDang`.

```
Scene Collection
└── EXPORT
    ├── LaBanKy        → art/models/LaBanKy.glb
    ├── CocGo          → art/models/CocGo.glb
    └── HaiDang48860   → art/models/HaiDang48860.glb
```

## Quy tắc dựng model cho web

| Mục | Quy tắc |
| --- | --- |
| Đơn vị | 1 đơn vị Blender = 1 mét. Sa bàn rộng khoảng 8 x 8 |
| Gốc tọa độ | Đặt ở đáy model, chính giữa. Model đứng trên mặt phẳng Z = 0 |
| Đa giác | Hiện vật nhỏ dưới 3.000 tam giác, cả cảnh dưới 100.000 |
| Vật liệu | Chỉ dùng Principled BSDF. Node khác (noise, procedural) không sang được web: phải bake ra texture |
| Texture | PNG hoặc JPG, cạnh là lũy thừa của 2 (512, 1024, 2048). Game tự đổi sang WebP và thu về tối đa 1024 px |
| Ánh sáng | Bake ánh sáng và bóng vào texture (Cycles > Bake) cho vật đứng yên. Đèn trong Blender không được xuất |
| Modifier | Được giữ, add-on tự áp khi xuất |
| Hoạt ảnh | Đặt trong Action, đặt tên rõ (`Quay`, `Mo`, `HaDuoi`). Nhân vật có thể lấy hoạt ảnh từ Mixamo |
| Vật tương tác | Thêm Custom Property `interactive = 1` (Object Properties > Custom Properties). Game đọc được thuộc tính này |

## Xuất và xem trong game

1. Trong tab **Hải Trình Ký**: bấm **Xuất collection đang chọn**, hoặc **Xuất tất cả (EXPORT)**.
2. Lập trình viên chạy `npm run models` (hoặc để sẵn `npm run models:watch`).
3. Model nén xong nằm ở `public/models/<Ten>.glb`, component ở `src/models/<Ten>.tsx`. Dùng trong cảnh: `<LaBanKy position={[0, 0, 0]} />`.

Khi `npm run dev` và `npm run models:watch` cùng chạy, artist bấm Xuất trong Blender là vài giây sau trình duyệt hiện model mới.

Xuất bằng dòng lệnh, không mở Blender:

```
blender art/blender/DaoMau.blend --background --python tools/blender/hai_trinh_ky_export.py -- --out art/models
```

## Texture nền đất kiểu sơn dầu (bản thay thế)

Mặc định nền đất giờ dùng vân giấy dó / màu nước sinh bằng code (`docs/ART-MATERIALS.md`). Phần dưới giữ cách dựng
bản nét cọ sơn dầu để so sánh: đổi lại bằng cách truyền texture `OIL_TEXTURES` vào `paintTerrainMaterial`.

Nền đất đảo (mesh `DiaHinh` của map) giữ màu đỉnh từ script dựng map; game nhân thêm hai texture "nét cọ" và bật
mặt phẳng từng tam giác (low-poly). Code: `src/engine3d/terrain/paintedTerrain.ts` (núm chỉnh `PAINT`), gắn vào cảnh
qua `src/scenes3d/PaintedIsland.tsx`.

Dựng lại texture nét cọ:

1. Tải ảnh CC0 bản 1k (diffuse, jpg) từ [Poly Haven](https://polyhaven.com) vào `art/library/polyhaven/`
   (thư mục này không lên git): hiện dùng `coast_sand_01_diff_1k.jpg`, `sparse_grass_diff_1k.jpg`.
2. Chạy:
   ```
   blender --background --factory-startup --python tools/blender/textures/paint_terrain_textures.py
   ```
   Script lọc ảnh chụp thành mảng màu (Kuwahara), thêm vệt cọ dẹt có hướng, chuẩn hóa trung bình 0,5 và ghi
   `public/textures/terrain/*.webp` (1024 px, lặp liền). Vệt dày và ngắn hơn: sửa `STROKE_WIDTH`, `STROKE_LENGTH`.
3. Ghi nguồn ảnh mới vào `art/CREDITS.md`.

## Kiểm tra trước khi giao

- Kéo file `.glb` vào [gltf.report](https://gltf.report) để xem model đúng màu, đúng hướng, dung lượng hợp lý.
- Mở game với `?debug` (ví dụ `http://localhost:5173/?debug`) để chỉnh ánh sáng và xem FPS.
