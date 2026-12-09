# Systems Index — Hải Trình Ký

GDD gốc là một tài liệu duy nhất: `hai-trinh-ky-gdd.md` (bản sao chỉ đọc của Google Docs, chép lại lần 3 ngày 07/12/2026:
sửa sử liệu ngày 03/12 và thêm mục 13 "Đề xuất cơ chế bổ sung" đang chờ nhóm duyệt, chưa làm vào code. Lần 2 ngày
30/11/2026: bỏ góc nhìn thứ nhất, thêm cận cảnh 3/4 + mặt cắt và chân dung NPC 2D, xem ADR-0002).
Bảng này nối từng hệ thống trong GDD với nơi nó nằm trong code và trạng thái hiện tại.
Khi tách một hệ thống ra GDD riêng (`/design-system`), đặt file trong thư mục này và thêm link ở cột "GDD riêng".

Trạng thái: **Có** = đã chạy được · **Tạm** = bản dựng tạm (ActivityStub) theo mô tả GDD · **Chưa** = chưa có gì.

## Hệ thống dùng chung (GDD 5, 6, 8)

| Hệ thống | GDD | Code | Trạng thái | GDD riêng |
| --- | --- | --- | --- | --- |
| 6 màn, hoạt động, thứ tự tự chọn | 3, 4 | `src/content/scenes.ts`, `src/systems/flow.ts`, `src/app/ActivityHost.tsx` | Có | |
| Sổ Hải Trình (menu, 3 ô khóa, 4 trang, thẻ, huy hiệu, cài đặt) | 5, 6 | `src/ui/notebook/Notebook.tsx` | Có | |
| Thẻ Di Sản (18 thẻ) | 5 | `src/content/cards.ts`, `src/ui/notebook/cardImage.ts` (xuất ảnh, ẩn khi `?code=`) | Có khung, chữ TODO(su) | |
| EXP, xếp hạng S/A/B/C, 5 huy hiệu | 5 | `src/content/progression.ts`, `src/state/gameStore.ts`, `src/ui/hud/Rewards.tsx` (+EXP, mở thẻ hiện ngay) | Có | |
| Dòng nhắc nhiệm vụ ghim ở góc trên | 6 | `src/content/quests.ts`, `src/state/questStore.ts`, `src/ui/hud/Hud.tsx` | Có cho Mở đầu và cả 4 chương; Màn kết hiện tên hoạt động | |
| Vật liệu 3D "Sa bàn giấy dó" (vân giấy, màu nước, biển, khung sa bàn) | 7 | `src/engine3d/materials/`, `src/engine3d/diorama/Sea.tsx`, `src/engine3d/Ocean.tsx`, `src/engine3d/terrain/paintedTerrain.ts`; chỉnh: `docs/ART-MATERIALS.md` | Có (chờ artist duyệt ở buổi demo) | |
| Nhạc nền, âm thanh môi trường theo màn | 7 | `src/content/audio.ts`, `src/systems/ambience.ts` (nền âm tổng hợp tạm), `src/systems/audio.ts` | Nền âm: Có (tạm, chờ file thu); nhạc: Chưa có file | |
| Không thua, chỉ sửa; Auto-resolve | 5 | `src/systems/assist.ts`, `gameStore.failAttempt / canAutoResolve` | Có | |
| Gợi ý hải âu 10 s / 20 s | 5 | `src/systems/useIdleHint.ts`, `src/ui/kit/Seagull.tsx` | Có | |
| Chế độ Thư thả, khóa khi `?code=` | 5, 9 | `src/systems/session.ts`, `gameStore.setRelaxedMode`, Notebook | Có | |
| Trang Tưởng niệm 1974, 1988 | 5 | `src/content/memorials.ts`, `src/ui/memorial/MemorialPage.tsx` | Có khung, chữ TODO(su) | |
| GameState (Zustand) | 8 | `src/contracts/gameState.ts`, `src/state/gameStore.ts` | Có | |
| Log thực nghiệm `telemetry_logs` | 8 | `src/contracts/events.ts`, `src/systems/telemetry.ts`, `supabase/schema.sql` | Có | |
| Quy chuẩn `.glb` (`click_`, `slot_`, `prop_`) | 8 | `src/engine3d/interaction/` | Có (chưa model nào dùng) | |
| Cài đặt (âm lượng nhạc / hiệu ứng, đồ họa, cỡ chữ) | 6 | `src/state/settingsStore.ts` | Có | |
| Tự lưu sau mỗi hoạt động | 6 | persist trong `gameStore`, theo mã người chơi | Có | |
| Chân dung NPC 2D dẫn truyện (6 nhân vật, biểu cảm, khung thoại) | 3 (4), 6, 7, 10 | `src/contracts/dialogue.ts`, `src/content/characters.ts`, `src/content/dialogues.ts`, `src/content/narration.ts` (dẫn truyện Mở đầu tới hết Chương 4), `src/state/dialogueStore.ts`, `src/ui/dialogue/` | Có (chân dung SVG tạm, chờ tranh artist; chữ thoại nháp TODO(su); Màn kết chưa dẫn bằng khung thoại) | |
| Màn hình vào game (bìa, hồ sơ, avatar, nhập mã, Thư thả, Chơi tiếp) | 4, 5, 6, 8 | `src/ui/title/`, `src/state/profileStore.ts`, `src/content/title.ts` (ADR-0003) | Có | |
| Cận cảnh 3/4 + mặt cắt (Cutaway) tại 4 cao trào | 3, 6, 7 | `src/engine3d/closeup/`, `src/ui/hud/CloseupHud.tsx` (ADR-0002) | Có cho 1B, 2B (mặt cắt mái `roof_`), 3B (kéo thả lên bệ), 4D (vòng sáng, kính lúp quét vỏ tàu) | |
| Camera hai tầng: góc thứ ba sau lưng ở 4 cao trào (đề xuất) | 14 | `src/engine3d/thirdPerson/`, `src/engine3d/closeup/spotRegistry.ts`, `src/systems/cameraMode.ts` (ADR-0004) | Tạm: bản thử 1B sau cờ `?camera=tpp`, chờ duyệt GDD 14 | |
| Bảng xếp hạng | 4, 9 | — | Chưa (cắt được, GDD 11) | |
| Góc Giám Định Sử Học, Kho Tư Liệu Thật | 4 | — | Chưa | |

## Hoạt động theo màn (GDD 4)

| Hoạt động | Mã | Sân khấu | Trạng thái |
| --- | --- | --- | --- |
| Mở đầu: soi đèn pin, khôi phục la bàn, làm quen sa bàn | `intro.*` | bàn 2D, sa bàn (`chapters/intro/`) | Có (Thực tập sinh dẫn truyện qua khung thoại) |
| 1A Hải trình | `ch1.voyage` | sa bàn (`scenes3d/layers`, `chapters/ch1/Ch1Activities.tsx`) | Có (ghép hải đồ có đường lệch khi sai, bấm phao / A W D, dây dò, tiếp tế, ghi chép phương Tây) |
| 1B Dựng mốc Hoàng Sa | `ch1.markers` | cận cảnh (`scenes3d/Ch1Island.tsx`, `chapters/ch1/`) | Có (cận cảnh 3/4, Cai thuyền dẫn, nước dâng, tàu buôn) |
| 1C Đo rạn Hoàng Sa | `ch1.reef` | sa bàn (`scenes3d/layers/geometry.ts`) | Có (vành Lưỡi Liềm theo GDD 03/12; dây dò theo chuột, khúc vành ngập nước sáng khi rê) |
| Kết chương 1: Đại Nam Nhất Thống Toàn Đồ | `ch1.map1838` | bàn 2D | Có |
| 2A Dựng trạm và khảo sát | `ch2.station` | sa bàn | Tạm |
| 2B Đêm bão | `ch2.storm` | cận cảnh (`scenes3d/Ch2Station.tsx`, `chapters/ch2/Ch2Activities.tsx`, `state/ch2Store.ts`) | Có (mặt cắt mái trạm 48860, đèn theo điện máy phát, tàu vào chỗ trú; địa hình mượn map 1B, nhà trạm khối tạm) |
| 2C Hộp hồ sơ (xếp lưới, sửa linh kiện, bác 4 tin đồn) | `ch2.archiveBox` | bàn 2D | Tạm (engine phản biện có sẵn) |
| Kết chương 2: San Francisco 1951, Geneva 1954 | `ch2.handover` | đoạn phim | Tạm |
| 3A Đêm trước chuyến tàu (băng chuyền) | `ch3.conveyor` | bàn 2D | Tạm |
| 3B Dựng bia 1956 | `ch3.stele1956` | cận cảnh (`scenes3d/Ch3Stele.tsx`, `chapters/ch3/Ch3Activities.tsx`, `state/ch3Store.ts`) | Có (kéo thả bia và con dấu lên bệ đá, bia không đứng được khi lọt giấy giả, nện ba nhát; địa hình mượn map 1B, bia và bệ khối tạm) |
| 3C Hồ sơ 1961 và 1973 | `ch3.records` | bàn 2D | Tạm |
| Tháng 4/1975 | `ch3.april1975` | đoạn phim | Tạm |
| Tưởng niệm 1974 | `ch3.memorial1974` | đoạn phim | Có |
| 4A Bản tin 1982–1994 | `ch4.bulletin` | đoạn phim | Tạm |
| Tưởng niệm Gạc Ma 1988 | `ch4.memorial1988` | đoạn phim | Có |
| 4B Hải đồ pháp lý | `ch4.legalChart` | sa bàn | Tạm |
| 4D Đảo xanh và số hóa 2026 | `ch4.greenIsland` | cận cảnh (`scenes3d/Ch4Island.tsx`, `scenes3d/HullScan.tsx`, `chapters/ch4/Ch4Activities.tsx`, `state/ch4Store.ts`) | Có (bấm vòng sáng đặt vườn rau, tuabin, bàng vuông, cỏ hoa lan xanh dần; nhìn ra nhà giàn DK1; kính lúp xoay vỏ tàu cho laser quét; 7 cuộn sắc bằng chưa có chữ, `TODO(su)`; địa hình mượn map 1B, công trình khối tạm) |
| 4C Diễn đàn Luật Biển | `ch4.forum` | bàn 2D (`chapters/ch4/Forum.tsx`) | Có (thẻ TODO(su)) |
| Màn kết: thanh trượt thời gian | `outro.timeline` | sa bàn | Tạm |
| Màn kết: Thẻ Căn Cước Hải Trình | `outro.summary` | bàn 2D | Có (thiếu QR, danh hiệu) |
| Màn kết: lời cam kết | `outro.pledge` | bàn 2D | Có |
