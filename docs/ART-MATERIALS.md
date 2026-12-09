# Vật liệu "Sa bàn giấy dó" — cách tinh chỉnh

Thế giới 3D trông như sa bàn làm tay bằng gỗ mộc, đất sét mịn và giấy dó bồi màu nước (GDD 7). Không bóng nhựa,
không viền đen kiểu anime. Mọi số chỉnh dưới đây đổi trong code rồi lưu: trang `npm run dev` tự tải lại.

## Gồm những gì

| Phần | File | Núm chỉnh |
| --- | --- | --- |
| Vân giấy dó, màu nước cho mọi vật (cây, cọc, miếu, bia, thuyền, nhân vật, khung sa bàn) | `src/engine3d/materials/doPaperMaterials.ts` | `LOOKS`, `PAPER_TUNING` |
| Tự phủ vật liệu lên cả cảnh, kể cả vật nảy lên giữa chừng | `src/engine3d/materials/DoPaperScene.tsx` | `SANDTABLE_PAPER_SCALE` trong `DioramaCanvas.tsx` |
| Nền đất đảo 1B (cát gợn sóng, cỏ loang, mặt tam giác low-poly) | `src/engine3d/terrain/paintedTerrain.ts` | `PAINT` |
| Mặt biển sa bàn (1A, 1C, mọi chương) | `src/engine3d/diorama/Sea.tsx` | `SEA_LOOK`, màu ở `moods.ts` |
| Mặt biển cận cảnh (1B, 2B, 3B, 4D) | `src/engine3d/Ocean.tsx` | `DAY_SEA`, `OCEAN_PAPER` |
| Khung gỗ, mặt cắt khối nước, san hô, cây sa bàn | `src/engine3d/diorama/Landscape.tsx` | `COLORS`, `LEAF`, `CORAL`, `SECTION_LAYERS` |
| Nắng sớm, trời, sương | `src/engine3d/diorama/moods.ts` (sa bàn), `src/engine3d/World.tsx` `LOOK.day` (cận cảnh) | |
| Màu chung của model Blender và model kho | `src/engine3d/palette.json` | đổi xong chạy `npm run maps` |

Texture được sinh bằng code (512 px hoặc 256 px, lặp liền mạch), không tải file. Một texture gói 3 tín hiệu:
R là vân chính (sớ giấy, gợn cát, thớ gỗ, mảng đá, nét chữ khắc), G là vết loang màu nước, B là hạt mịn.

## Chỉnh nhanh trước buổi demo

**Độ đậm vân giấy dó** (`LOOKS.paper` trong `doPaperMaterials.ts`):
- `grain` 0,1: sớ giấy. An toàn 0–0,3; lớn hơn trông bẩn.
- `wash` 0,22: vết loang màu nước. An toàn 0–0,4.
- `scale` 0,35 ô/m: tăng thì vân mịn hơn. Sa bàn nhân thêm `SANDTABLE_PAPER_SCALE` (3).
- Gỗ, đá, ngói, cát chỉnh ở dòng `wood`, `stone`, `tile`, `sand` cùng bảng. `tile.tint` + `tintAmount` là màu rêu
  loang trên mái ngói.
- `gradient` (chân tối, đỉnh sáng), `ao` (tối ở khe tiếp đất), `rim` (mặt vát nghiêng sáng ấm): đặt 0 để tắt.

**Độ lì** (`PAPER_TUNING`): `roughnessMin` 0,88, `roughnessMax` 0,96, `envMapIntensity` 0,25; metalness luôn 0.

**Màu nước biển**:
- Sa bàn: `moods.ts`, dòng `ch1.sea`: `shallow` #68C7BC (rạn cạn), `mid`, `deep` #1B5675 (biển sâu).
- Cận cảnh: `DAY_SEA` trong `Ocean.tsx`.
- Bọt sóng giấy cắt: trong shader, `r1`, `r2`, `r3` là khoảng cách 3 lớp bọt tới bờ (sa bàn tính bằng đơn vị sa bàn,
  cận cảnh tính bằng mét độ sâu); hệ số `0.18` / `0.2` của `shade` là độ đậm bóng giấy.
- Vân giấy trên mặt nước: `SEA_LOOK.paperGrain` (0,07), `OCEAN_PAPER.grain` (0,06).

**Độ sáng nắng sớm**:
- Sa bàn Chương 1: `moods.ts` → `ch1.sun.intensity` (2,6), màu `#FFF1D6`; trời `hemi.sky` #CDE4EE, cát phản xạ
  `hemi.ground` #E6D5B8, `hemi.intensity` 0,7.
- Cận cảnh: `World.tsx` → `LOOK.day.sun.intensity` (2,6), `hemi[2]` (1,1).
- Sương mù khi dò rạn 1A: `VOYAGE_FOG` trong `moods.ts` (`density` 0,032).

**Nền đất đảo 1B** (`PAINT` trong `paintedTerrain.ts`): `sandStrength`, `grassStrength` (độ đậm vân), `sandTile`,
`grassTile` (cỡ ô, mét), `facetJitter` (độ lộ mặt tam giác low-poly, 0–0,15).

## Ràng buộc hiệu năng và sử liệu đã áp

- Mỗi điểm ảnh vật thường đọc texture 2 lần; nền đất 8 lần; không thêm pass hậu kỳ (tilt-shift và bloom đã có sẵn ở
  sa bàn; bloom ngưỡng 0,9 nên chỉ vòng sáng, phao, đèn lóa).
- Số tam giác đo ngày 08/12/2026: cảnh 1B dựng đủ miếu, bia, 10 cọc, 4 cây ≈ 93.000; sa bàn ≈ 24.000 (dưới 100.000,
  GDD 8). Đo lại sau khi thêm model.
- Đảo Hoàng Sa trong map 1B và trên sa bàn: chỉ phong ba, bàng vuông, muống biển, đá san hô vụn nhỏ; không dừa,
  không tảng đá lớn, không thùng phuy đai kim loại (GDD 14, lưu ý sử liệu). Script: `tools/blender/maps/build_map_hoangsa1836.py`.
- Chữ trên mảng khắc của cọc là nét mực trừu tượng, chưa phải chữ Hán–Nôm thật: TODO(su) chờ bản khắc đã duyệt.
