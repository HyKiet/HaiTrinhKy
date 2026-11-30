# Systems Index — Hải Trình Ký

GDD gốc là một tài liệu duy nhất: `hai-trinh-ky-gdd.md` (bản sao chỉ đọc của Google Docs, chép 30/11/2026).
Bảng này nối từng hệ thống trong GDD với nơi nó nằm trong code và trạng thái hiện tại.
Khi tách một hệ thống ra GDD riêng (`/design-system`), đặt file trong thư mục này và thêm link ở cột "GDD riêng".

Trạng thái: **Có** = đã chạy được · **Tạm** = bản dựng tạm (ActivityStub) theo mô tả GDD · **Chưa** = chưa có gì.

## Hệ thống dùng chung (GDD 5, 6, 8)

| Hệ thống | GDD | Code | Trạng thái | GDD riêng |
| --- | --- | --- | --- | --- |
| 6 màn, hoạt động, thứ tự tự chọn | 3, 4 | `src/content/scenes.ts`, `src/systems/flow.ts`, `src/app/ActivityHost.tsx` | Có | |
| Sổ Hải Trình (menu, 3 ô khóa, 4 trang, thẻ, huy hiệu, cài đặt) | 5, 6 | `src/ui/notebook/Notebook.tsx` | Có | |
| Thẻ Di Sản (18 thẻ) | 5 | `src/content/cards.ts` | Có khung, chữ TODO(su) | |
| EXP, xếp hạng S/A/B/C, 5 huy hiệu | 5 | `src/content/progression.ts`, `src/state/gameStore.ts` | Có | |
| Không thua, chỉ sửa; Auto-resolve | 5 | `src/systems/assist.ts`, `gameStore.failAttempt / canAutoResolve` | Có | |
| Gợi ý hải âu 10 s / 20 s | 5 | `src/systems/useIdleHint.ts`, `src/ui/kit/Seagull.tsx` | Có | |
| Chế độ Thư thả, khóa khi `?code=` | 5, 9 | `src/systems/session.ts`, `gameStore.setRelaxedMode`, Notebook | Có | |
| Trang Tưởng niệm 1974, 1988 | 5 | `src/content/memorials.ts`, `src/ui/memorial/MemorialPage.tsx` | Có khung, chữ TODO(su) | |
| GameState (Zustand) | 8 | `src/contracts/gameState.ts`, `src/state/gameStore.ts` | Có | |
| Log thực nghiệm `telemetry_logs` | 8 | `src/contracts/events.ts`, `src/systems/telemetry.ts`, `supabase/schema.sql` | Có | |
| Quy chuẩn `.glb` (`click_`, `slot_`, `prop_`) | 8 | `src/engine3d/interaction/` | Có (chưa model nào dùng) | |
| Cài đặt (âm lượng nhạc / hiệu ứng, đồ họa, cỡ chữ) | 6 | `src/state/settingsStore.ts` | Có | |
| Tự lưu sau mỗi hoạt động | 6 | persist trong `gameStore`, theo mã người chơi | Có | |
| Bảng xếp hạng, chia sẻ thẻ | 4, 9 | — | Chưa (cắt được, GDD 11) | |
| Góc Giám Định Sử Học, Kho Tư Liệu Thật | 4 | — | Chưa | |

## Hoạt động theo màn (GDD 4)

| Hoạt động | Mã | Sân khấu | Trạng thái |
| --- | --- | --- | --- |
| Mở đầu: soi đèn pin, khôi phục la bàn, làm quen sa bàn | `intro.*` | sa bàn | Tạm |
| 1A Hải trình | `ch1.voyage` | sa bàn (`scenes3d/Ch1Map.tsx`) | Tạm (sa bàn, ghe bầu chạy khi xong) |
| 1B Dựng mốc Hoàng Sa | `ch1.markers` | đặt chân (`scenes3d/Ch1Island.tsx`, `chapters/ch1/`) | Có (thiếu trồng cây, nước dâng) |
| 1C Đo rạn Trường Sa | `ch1.reef` | sa bàn | Tạm |
| Kết chương 1: Đại Nam Nhất Thống Toàn Đồ | `ch1.map1838` | bàn 2D | Tạm |
| 2A Dựng trạm và khảo sát | `ch2.station` | sa bàn | Tạm |
| 2B Đêm bão | `ch2.storm` | đặt chân | Tạm |
| 2C Hộp hồ sơ (xếp lưới, sửa linh kiện, bác 4 tin đồn) | `ch2.archiveBox` | bàn 2D | Tạm (engine phản biện có sẵn) |
| Kết chương 2: San Francisco 1951, Geneva 1954 | `ch2.handover` | đoạn phim | Tạm |
| 3A Đêm trước chuyến tàu (băng chuyền) | `ch3.conveyor` | bàn 2D | Tạm |
| 3B Dựng bia 1956 | `ch3.stele1956` | đặt chân | Tạm |
| 3C Hồ sơ 1961 và 1973 | `ch3.records` | bàn 2D | Tạm |
| Tháng 4/1975 | `ch3.april1975` | đoạn phim | Tạm |
| Tưởng niệm 1974 | `ch3.memorial1974` | đoạn phim | Có |
| 4A Bản tin 1982–1994 | `ch4.bulletin` | đoạn phim | Tạm |
| Tưởng niệm Gạc Ma 1988 | `ch4.memorial1988` | đoạn phim | Có |
| 4B Hải đồ pháp lý | `ch4.legalChart` | sa bàn | Tạm |
| 4D Đảo xanh và số hóa 2026 | `ch4.greenIsland` | đặt chân | Tạm |
| 4C Diễn đàn Luật Biển | `ch4.forum` | bàn 2D (`chapters/ch4/Forum.tsx`) | Có (thẻ TODO(su)) |
| Màn kết: thanh trượt thời gian | `outro.timeline` | sa bàn | Tạm |
| Màn kết: Thẻ Căn Cước Hải Trình | `outro.summary` | bàn 2D | Có (thiếu QR, danh hiệu) |
| Màn kết: lời cam kết | `outro.pledge` | bàn 2D | Có |
