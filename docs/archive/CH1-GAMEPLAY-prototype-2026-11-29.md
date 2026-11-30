> **Lưu trữ (30/11/2026):** vòng chơi prototype này đã được thay bằng GDD 30/11/2026 (xem `design/gdd/` và `docs/architecture/adr-0001-tai-cau-truc-theo-gdd.md`). Code của bản này nằm trong thư mục sao lưu `../_backup/hai-trinh-ky_2026-11-30_truoc-tai-cau-truc/`.

# Chương 1: vòng chơi "Thu thập → Ghép hồ sơ → Phản biện"

Bản chơi thử để cả nhóm và artist cảm nhận cơ chế mới trước khi sửa GDD. Chơi khoảng 8–10 phút.

## Vì sao đổi

Bản cũ chỉ có đi tới vật, đọc chữ, bấm "Ghi vào sổ" là nhận thẻ. Người chơi không phải chọn gì, cũng không thể sai, và thẻ nhận về không dùng vào việc gì.

Chủ quyền là chuyện lập luận bằng bằng chứng, nên bản mới cho người chơi làm đúng việc đó:

1. Tìm bằng chứng.
2. Hiểu bằng chứng chứng minh điều gì.
3. Dùng bằng chứng bác một luận điểm sai.

Cơ chế học từ **Ace Attorney** (đưa bằng chứng đúng lúc) và **Return of the Obra Dinn** (chỉ báo đúng khi cả nhóm ô cùng đúng).

## Các pha

| Pha | Màn | Người chơi làm gì | Học được gì |
|---|---|---|---|
| `intro` | 2D trên nền sa bàn | Đọc bài đăng sai đang lan truyền ("Hoàng Sa vô chủ trước thời Pháp"), mở hồ sơ 1836 bị rách, thu bằng chứng *Bản đồ cổ* | Biết ngay mục tiêu cả chương |
| `sail` | Sa bàn | Đọc lịch biển, chọn tháng ra khơi. Sai mùa thì gặp bão và phải chọn lại. Đúng thì ghe bầu vượt biển ba ngày ba đêm | Đội Hoàng Sa đi theo lịch của nhà nước (Phủ Biên Tạp Lục) |
| `island` | Góc nhìn thứ nhất | Gặp Chánh đội trưởng Phạm Hữu Nhật nhận lệnh, khắc chữ lên cọc (3 ô: năm, người, mệnh lệnh), nện vồ đóng 10 cọc, ghi chép miếu và bia, ra ghe bầu | Một dấu mốc chủ quyền cần thời điểm, người đại diện nhà nước và mệnh lệnh chính thức |
| `dossier` | 2D, Phòng Lưu trữ 2026 | Kéo mảnh chữ vào 4 trang hồ sơ rách (Ai / Khi nào / Làm gì). Đủ 3 ô đúng thì mở Thẻ Di Sản 1–4 | Nối người, năm, việc của từng bằng chứng |
| `debate` | 2D | Bác 4 ý của bài đăng bằng đúng Thẻ Di Sản. Đưa sai thì mất 1 Uy tín, hết 3 Uy tín thì làm lại. Cuối cùng chọn câu chốt | Quản lý thật sự, liên tục, hòa bình |
| `result` | 2D | Xem điểm, danh hiệu *Người Vẽ Hải Đồ*, sáng số 10 và 1838 | |

Sai không bị phạt nặng mà được giải thích ngay vì sao sai. Đó là lúc người chơi học được nhiều nhất.

## Dữ liệu cho khóa luận

Mỗi lựa chọn đều ghi log, xem `src/systems/telemetry.ts`:

| Pha | Sự kiện ghi lại |
|---|---|
| Ra khơi | Tháng đã chọn |
| Khắc chữ | Số ô sai |
| Đóng cọc | Tỉ lệ nện trúng |
| Ghép hồ sơ | Ô sai ở mỗi lần kiểm tra |
| Phản biện | Thẻ đã đưa cho từng ý, Uy tín còn lại |

Nhóm sẽ thấy người chơi **hiểu sai ở đâu**, chứ không chỉ biết họ đúng hay sai ở bài kiểm tra cuối.

## Thử nhanh

- `http://localhost:5173/?ch1=intro`: chơi lại từ đầu.
- `?ch1=sail`, `?ch1=island`, `?ch1=dossier`, `?ch1=debate`, `?ch1=result`: nhảy thẳng tới một pha. Những gì pha trước lẽ ra đã làm được điền sẵn.
- `npm run test:play`: máy tự chơi trọn chương, cố tình sai mỗi pha một lần (28 bước kiểm tra). Đặt `SHOTS=thư-mục` để chụp ảnh từng bước.
- Sổ Hải Trình → Cài đặt → *Chế độ Thư thả*: nới rộng vùng nện vồ cho người ít chơi game.

## Code nằm ở đâu

| Phần | File |
|---|---|
| Nội dung: bằng chứng, tháng, ô khắc chữ, mảnh hồ sơ, ý phản biện | `src/game/ch1Content.ts` |
| Tiến trình, luật chơi, ghi log | `src/game/ch1Store.ts`, test ở `ch1Store.test.ts` |
| Điều phối pha | `src/ui/ch1/Ch1Flow.tsx` |
| Các màn | `Intro`, `SailPanel`, `IslandPanels`, `Dossier`, `Debate`, `Result` trong `src/ui/ch1/` |
| Cảnh 3D | `src/scenes/Ch1Map.tsx` (thuyền vượt biển), `src/scenes/Ch1Island.tsx` (trên đảo) |

## Còn tạm, cần người chốt

- **Câu chữ lịch sử** trong `ch1Content.ts` cần thầy hướng dẫn hoặc người duyệt sử liệu chốt lại. Cụ thể:
  - Năm, tên người, nguyên văn dòng chữ khắc trên cọc.
  - Lời chú Bãi Cát Vàng.
  - Mốc mùa bão.
- **Chánh đội trưởng** đang là hình người dựng tạm bằng khối (`src/three/Npc.tsx`). Artist thay bằng nhân vật chung bộ xương.
- **Âm thanh** (nện vồ, đóng dấu, sóng) đang tổng hợp bằng code (`src/systems/sfx.ts`). Có file thu thật thì chuyển sang `playSfx`.
- **Giao diện 2D** (trang hồ sơ, Thẻ Di Sản, bài đăng) đang vẽ bằng CSS. Artist làm template giấy dó thì code điền chữ vào như đã thống nhất.
- **Nhân vật bài đăng sai** ("Sử thật 5 phút") là hư cấu, không nhắm tới trang hay người thật nào.
