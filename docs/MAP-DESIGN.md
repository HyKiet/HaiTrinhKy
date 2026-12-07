# Thiết kế map

Game theo **phương án lai**:

- **Sa bàn** (màn chính, nhìn từ trên xuống, bàn 8 x 8): hải trình, đo đạc, toàn cảnh, thấy quan hệ giữa các quần đảo.
- **Cận cảnh 3/4 & mặt cắt** (GDD 3, cập nhật 30/11/2026 lần 2: **bỏ hẳn góc nhìn thứ nhất**, xem ADR-0002; tỉ lệ thật 1 đơn vị = 1 m, 2–3 phút mỗi chương): camera tự lướt zoom chéo 3/4 sát công trình; người chơi nhấp vào chỗ phát sáng để làm việc tận tay và ghi chép hiện vật vào Sổ Hải Trình để mở Thẻ Di Sản. Nhà trạm 48860 nhấc/mờ mái (mesh `roof_`) để lộ bên trong. NPC dẫn chuyện bằng chân dung 2D trong khung thoại.

Điều khiển cận cảnh (GDD 6): nhấp vào vị trí phát sáng, kéo chuột phải để xoay nhẹ quanh tâm công trình, chuột trái hoặc Space để sang lượt thoại. Không đi bộ, không W A S D.

> Map `MapHoangSa1836` dựng cho góc nhìn thứ nhất (đảo 110 × 70 m để đi bộ), nay dùng cho cận cảnh 3/4 của 1B: máy quay nhìn
> từ đông nam, tâm (18, 1, 8), cách 105 m (`scenes3d/Ch1Island.tsx` HOME). Miếu, bình phong, bia đá không dựng sẵn:
> người chơi đặt thì mới nảy lên. Đổi bố cục đảo thì kiểm lại khung hình ở 1280×720.

Map dựng bằng code Blender trong `tools/blender/maps/`, nên sửa bố cục là sửa vài con số rồi chạy `npm run maps`.

Vị trí đảo trên sa bàn là **bố cục cách điệu cho dễ chơi**, không theo tỉ lệ địa lý. Hướng bắc, thứ tự các đảo và quan hệ nhóm đảo được giữ đúng.

## Danh sách map

| Map | Cách xem | Dùng ở | Nội dung | Trạng thái |
| --- | --- | --- | --- | --- |
| `MapCh1` | Sa bàn | Chương 1A, 1C | Bờ biển Quảng Ngãi, Cù Lao Ré, quần đảo Hoàng Sa (nhóm Lưỡi Liềm, nhóm An Vĩnh, Linh Côn, Tri Tôn), khung phụ Vạn Lý Trường Sa | Xong bản khối thô |
| `MapHoangSa1836` | Cận cảnh 3/4 | Chương 1B | Đảo Hoàng Sa năm 1836: bãi đổ bộ, trại Đội Hoàng Sa, miếu, bia, bình phong, 10 chỗ hạ cọc, ghe bầu thả neo (xem mục riêng bên dưới) | Xong bản chơi được |
| `MapDaoHoangSa` | Cận cảnh 3/4 | Chương 2 | Phóng to đảo Hoàng Sa (Pattle): chỗ đặt hải đăng, nhà trạm 48860, bia, cầu tàu. Viền nhóm Lưỡi Liềm mờ phía xa | Chưa làm. Cận cảnh 2B tạm mượn địa hình `MapHoangSa1836` (bỏ đồ năm 1836) |
| `MapToanDo` | Sa bàn | Chương 3, Chương 4, Màn kết | Toàn cảnh: dải bờ biển Việt Nam phía tây, Hoàng Sa phía bắc, Trường Sa phía nam, không cần khung phụ. Chương 3 phủ lớp ranh giới tỉnh, Chương 4 phủ lớp vùng biển | Chưa làm |
| `MapTruongSaLon` | Cận cảnh 3/4 | Chương 3B, 4D | Phóng to đảo Trường Sa Lớn: bãi đất trống giữa đảo đặt bệ bia 1956 (3B); chỗ đặt vườn rau, tuabin gió, cây bàng vuông. Nhà giàn DK1 ở mép thềm lục địa (4D) | Chưa làm. Cận cảnh 3B, 4D tạm mượn địa hình `MapHoangSa1836` (bỏ đồ năm 1836) |
| `PhongLuuTru` | Cận cảnh 3/4 | Mở đầu, Màn kết | Phòng lưu trữ: bàn nghiên cứu, 3 tủ kính, kệ hồ sơ. Sa bàn đặt trên bàn | Chưa làm (khối thô, chị Linh làm bản thật) |

## Map Chương 1

```
   Bắc ↑
   ┌──────────────────────────────────────────┐
   │ Đất   ·            Nhóm An Vĩnh  ○○       │
   │ liền  ·               ○ Phú Lâm  ○        │
   │ Quảng ·                                   │
   │ Ngãi  ·     Hoàng Sa ○ ╮      ○ Linh Côn  │
   │ (núi, ·  Cù    ─ ─ ─ → ○ Lưỡi Liềm        │
   │ cây)  ·  Lao Ré       ○ ╰─○─○             │
   │       ·  ○                                │
   │       ·          ○ Tri Tôn  ┌────────────┤
   │       ·                     │ Trường Sa  │
   │       ·                     │  ◯ rạn  ○  │
   └─────────────────────────────┴────────────┘
```

| Vùng | Tọa độ Blender (x đông, y bắc) | Dùng cho hoạt động |
| --- | --- | --- |
| Đất liền | x từ -4 đến khoảng -3,1 | Nền, không chơi |
| Cù Lao Ré | (-2,3; -0,6) | Điểm xuất phát chặng 1, ghé tiếp tế |
| Nhóm Lưỡi Liềm | vòng quanh (1,0; 0,3), mở về phía bắc | Chặng 2 "làm việc", 1B dựng miếu, bia, 10 cọc ở đảo Hoàng Sa; 1C đo viền rạn Lưỡi Liềm (GDD 03/12, điểm đo chỉ ở khúc vành ngập nước) |
| Nhóm An Vĩnh | quanh (2,45; 2,55) | Trang trí, mở rộng sau |
| Khung phụ Trường Sa | góc đông nam, x > 1,6 và y < -1,6 | Nền. Trước GDD 03/12, 1C đo viền rạn `Ran_TruongSa` ở đây; nay 1C chuyển sang nhóm Lưỡi Liềm |
| Đường đi biển | `Mark_Route_1` → `Mark_Route_5` | 1A lái thuyền, đường đỏ nét đứt |

## Quy ước tên trong map

| Tiền tố | Nghĩa | Ví dụ |
| --- | --- | --- |
| `Dao_` | Một đảo. Mọi mesh của đảo bắt đầu bằng tên đảo | `Dao_HoangSa_Cat`, `Dao_HoangSa_Cay1_La` |
| `Ran_` | Rạn san hô | `Ran_TruongSa` |
| `Mark_Route_N` | Điểm trên đường đi biển, thứ tự N | `Mark_Route_1` |
| `Mark_Label_` | Nhãn tên hiện trên sa bàn. Chữ lấy từ custom property `label` | `Mark_Label_HoangSa` |
| `Mark_` khác | Điểm gameplay, ý nghĩa ghi ở custom property `role` | `Mark_Mieu` (role = shrine) |

Các điểm `Mark_*` được tách ra `src/models/<Map>.marks.ts`: code đọc vị trí từ đó. Dời điểm trong Blender, chạy `npm run maps` là game đổi theo.

## Phân công model trên map

| Loại | Ai làm | Ví dụ |
| --- | --- | --- |
| Địa hình, đảo, rạn, khung | Code Blender (`map_kit.py`) | Mọi thứ trong `MapCh1` |
| Đồ 3D phụ | Kho miễn phí, nhập bằng `npm run library`, tự đổi màu theo bảng màu | Cây dừa, đá, thùng gỗ, tàu buôn nền |
| Hiện vật đặc trưng, nhân vật | Chị Linh (khối thô trước, bản thật sau) | Thuyền Đội Hoàng Sa, cọc gỗ, hải đăng, nhà trạm 48860 |

Khi chị Linh giao khối thô, model đặt lên map theo điểm `Mark_*` tương ứng, không phải đo lại tọa độ.

## Map cận cảnh: đảo Hoàng Sa năm 1836

Dựng bằng `tools/blender/maps/build_map_hoangsa1836.py`, model Việt ở `props_vn.py`. Đảo dài khoảng 110 m, rộng 70 m (thu nhỏ so với đảo thật để đi bộ vài phút là hết).

| Khu vực | Có gì | Căn cứ |
| --- | --- | --- |
| Bãi đổ bộ (nam) | Hai thuyền thúng kéo lên cát, ghe bầu thả neo trên thềm san hô | Thuyền thúng, ghe bầu của ngư dân miền Trung, Lý Sơn |
| Trại (đông nam) | Hai lều lá, chum nước, bếp đá, thùng gỗ, đống củi | Đội Hoàng Sa đi 6 tháng, mang lương thực và nước ngọt (Phủ Biên Tạp Lục) |
| Miếu (giữa đảo) | Miếu mái ngói đỏ đầu đao vểnh, bia đá bên tả, bình phong phía trước, bàng vuông quanh miếu | Đại Nam thực lục, năm 1835 |
| Bờ đông | 10 vòng sáng: chỗ hạ cọc gỗ mốc. Hạ đủ 10 cọc là xong hoạt động 1B | Phạm Hữu Nhật, năm 1836 |
| Khắp đảo | Phong ba sát mép cát, bàng vuông và dừa trong đảo, muống biển hoa tím bò trên cát, cỏ, bụi, đá san hô | Thảm thực vật đặc trưng các đảo Hoàng Sa, Trường Sa |
| Quanh đảo | Thềm san hô nông nước trong, gờ rạn có sóng vỗ trắng, ngoài là biển sâu | Địa hình đảo san hô |

Nguồn model: phong ba, bàng vuông, miếu, bia, bình phong, cọc, ghe bầu, thuyền thúng, lều lá, chum là dựng bằng code Blender (chị Linh có thể sửa tay hoặc thay, giữ tên collection). Dừa, cỏ, bụi, hoa, đá, thùng gỗ, bếp đá lấy từ kho Kenney (CC0), tự đổi màu theo bảng màu chung.

Người chơi đi trên **lưới độ cao** (`public/maps/MapHoangSa1836.height.json`) do script Blender ghi ra, không lội được xuống chỗ sâu hơn 0,45 m, không đi xuyên cây, nhà, đá lớn (bán kính va chạm `r` trên mỗi `Spawn_*`).

### Đặt đồ vật bằng điểm `Spawn_*`

Mỗi cây, đá, đồ vật là một empty `Spawn_*` trong Blender với custom property:

| Property | Nghĩa | Ví dụ |
| --- | --- | --- |
| `src` | `model:Ten` (model Blender) hoặc `lib:goi/ten` (kho miễn phí) | `model:CayPhongBa`, `lib:kenney_nature-kit/tree_palmTall` |
| `h` | Chiều cao mong muốn (m), dùng cho model kho | `9` |
| `r` | Bán kính va chạm (m) | `0.5` |

Xoay và tỉ lệ lấy từ empty. Game vẽ mỗi loại model bằng một InstancedMesh, nên vài trăm cây vẫn nhẹ.

### Xem nhanh khi phát triển

- `?ch1=island`: vào thẳng khoảnh khắc đặt chân của Chương 1 (các pha khác xem docs/CH1-GAMEPLAY.md).
- `?cinematic`: ẩn thẻ hướng dẫn (chụp ảnh, quay video).
- `?cam=x,z,hướng,ngẩng`: đặt camera tại tọa độ three.js (x, z), hướng và góc ngẩng tính bằng độ.
