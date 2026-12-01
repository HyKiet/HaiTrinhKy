# ADR-0003: Màn hình vào game (bìa Sổ Hải Trình, hồ sơ thực tập sinh)

## Status
Proposed (chờ cả nhóm đọc và chấp nhận)

## Date
2026-12-01

## Context
Trước đây game mở thẳng vào trang nhật ký của Màn mở đầu. GDD yêu cầu thêm mấy thứ phải có trước khi chơi:
- GDD 8: mã ẩn danh "nhập ở màn hình đầu hoặc điền sẵn qua đường link dạng ?code=A123"
- GDD 4 Màn mở đầu: vai thực tập sinh "có thể tự chọn avatar"
- GDD 5: Chế độ Thư thả "bật ngay ở màn mở đầu hoặc trong Cài đặt", ẩn khi có `?code=`
- GDD 6: tự lưu, "mở lại thì tiếp tục ngay từ hoạt động đang dở"; Cài đặt âm lượng, đồ họa, cỡ chữ
- GDD 9: thực nghiệm không cho làm sai lệch log; bảng xếp hạng, chia sẻ tắt. Bước đồng ý tham gia làm trên giấy
  (nhóm chốt 01/12/2026), game không thêm sự kiện log mới.

## Decision
1. **Màn hình vào game** `ui/title/TitleScreen.tsx`, mở mỗi lần tải trang (`settingsStore.titleOpen`, không lưu).
   Khi màn này mở, App chưa gắn sa bàn / hoạt động / HUD, nên đồng hồ (nước dâng, băng chuyền, phản biện) chưa chạy.
   - Chưa có tiến độ: **Bắt đầu** → **Hồ sơ thực tập sinh** (4 avatar; Chế độ Thư thả nếu chơi tự do) → trang nhật ký.
   - Có tiến độ: **Chơi tiếp** (màn đang dở, EXP). Chơi tự do thêm **Chơi lại từ đầu** (`state/resetProgress.ts`).
   - Chơi tự do: **Tôi có mã người chơi** → mã đúng dạng (`normalizeCode`) thì mở lại trang với `?code=` để vào chế độ
     thực nghiệm (phiên quyết định lúc tải trang ở `systems/session.ts`, không đổi giữa chừng).
   - Thực nghiệm: hiện mã người chơi, không có Thư thả, không có Chơi lại, không có ô nhập mã khác.
   - **Cài đặt** nhanh dùng chung `ui/settings/SettingsPanel.tsx` với Sổ Hải Trình.
2. **Avatar**: `content/characters.ts AVATARS` (4 kiểu), lưu ở `state/profileStore.ts` theo mã người chơi, không ghi
   log. Chân dung thực tập sinh trong khung thoại vẽ theo avatar; tranh thật đặt `public/portraits/intern-<avatar>-<biểu cảm>.webp`.
3. **Chữ** trên màn này ở `content/title.ts`, chỉ nhắc lại thông tin đã có trong GDD 1, 2, 6.
4. Bản dev bỏ qua màn này khi mở bằng `?notitle`, `?scene=`, `?activity=` hoặc `?nodiary`.

## Consequences
- `npm run test:play` qua màn này bằng cách bấm Bắt đầu → chọn avatar → Vào Phòng Lưu trữ.
- Không đổi `src/contracts/`, không đổi schema log.

## GDD Requirements Addressed
| Mục GDD | Yêu cầu | Phần của ADR |
| --- | --- | --- |
| 4 Màn mở đầu | Tự chọn avatar thực tập sinh | Quyết định 2 |
| 5 Chế độ Thư thả | Bật ngay ở màn mở đầu, ẩn khi `?code=` | Quyết định 1 |
| 6 Quy tắc giao diện | Tự lưu, mở lại thì tiếp tục; Cài đặt | Quyết định 1 |
| 8 Dữ liệu game tự ghi | Nhập mã ở màn hình đầu | Quyết định 1 |
| 9 Đạo đức nghiên cứu | Thực nghiệm không chơi lại giữa chừng | Quyết định 1 |

## ADR Dependencies
ADR-0001 (phiên theo mã người chơi), ADR-0002 (chân dung NPC 2D).

## Engine Compatibility
Web: React 19, Motion 14, Zustand 5 (theo `package.json`). Không thêm thư viện.
