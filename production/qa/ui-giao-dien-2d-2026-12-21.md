# Kiểm tra giao diện 2D Hải Trình Ký · 21/12/2026

**GDD 4–9, 14–16 · Nhánh `feat/giao-dien-2d` · Bản trước `4cfeb7b` · Bản sau `cd65019`**

[So sánh 140 cặp ảnh](evidence/giao-dien-2d-2026-12-21/README.md) · [Trình xem cục bộ](evidence/giao-dien-2d-2026-12-21/index.html) · [Bảng kiểm kê](../../design/ui/duyet-2d-2026-12-21/kiem-ke.md) · [Danh mục tranh và mô tả tạo ảnh](../../public/ui/manifest.md)

## Các thay đổi đã kiểm tra

Đối chiếu 53 nhóm giao diện ở sáu màn. Trong 24 hoạt động của bản đang chạy có 7 hoạt động trên bàn 2D, 8 trên sa bàn, 4 cận cảnh và 5 đoạn kể chuyện. Đợt này dùng ba mẫu 01, 03, 04. Mẫu 02 chỉ lưu trong [hồ sơ duyệt](../../design/ui/duyet-2d-2026-12-21/README.md).

| Phạm vi | Thay đổi và cách kiểm tra |
|---|---|
| [Tủ kính](evidence/giao-dien-2d-2026-12-21/sau/047-soi-den.webp) | Quầng sáng đi theo con trỏ. Rê lần lượt qua ba tủ, kiểm tra số hiện trong trang Sổ và chuyển sang la bàn. Điều kiện soi đủ 700 ms do hoạt động gốc xử lý. |
| [La bàn](evidence/giao-dien-2d-2026-12-21/sau/048-la-ban.webp) | Giữ mô hình, lớp nhiệm vụ, Sổ và bộ chân dung cũ ở `intro.compass`. Thử đặt sai để xem lời giải thích, đặt đủ ba mảnh và đi tiếp tới sa bàn. |
| [Văn khố](evidence/giao-dien-2d-2026-12-21/sau/091-chuong-3-chuyen-vien.webp) | Bàn gỗ dưới đèn vàng, Sổ quy tắc, kính lúp, công văn và dấu. Thử khi nhân vật nói, soi giấy, chọn sai, chuyển nhịp và đóng dấu. |
| [Diễn đàn](evidence/giao-dien-2d-2026-12-21/sau/123-vong-dau.webp) | Hai chân dung, câu hỏi, thẻ đối đáp và trang Sổ lấy từ tiến độ. Giữ sa bàn 3D. Thử cỡ chữ lớn, chọn sai, bác bỏ đúng và hết thời gian ở vòng 2. Khi hải âu xuất hiện, chân dung không che thẻ. |
| Các lớp còn lại | Kiểm tra bìa, chọn nhân vật, cài đặt, nhật ký, thoại, nhiệm vụ, phần thưởng, Sổ, xuất thẻ, bảng chọn hoạt động, ghép mảnh, hướng dẫn cận cảnh, phụ đề, tưởng niệm, tổng kết, lời cam kết và hai mục sau kết. Thử nút bỏ qua ở cả hai trang tưởng niệm. |

Mã thay đổi trong `src/ui`, `src/index.css`, `src/app/App.tsx` và `src/app/ActivityHost.tsx`. Không sửa dữ kiện, chương, mô hình, hợp đồng dữ liệu, GDD hay thư viện. Giữ chữ trên nút và nhãn truy cập. Phiên thực nghiệm ẩn Thư thả, xếp hạng, chia sẻ và mục tự chọn sau kết.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| `npm run lint` | Thành công, 39 cảnh báo như lượt trước. |
| `npm test` | 185/185, 19 tệp. |
| `npm run build` | Thành công. Vite cảnh báo gói 3D `r3f` 1.565,18 kB vượt ngưỡng 1.500 kB. |
| `npm run test:play` | Kịch bản gốc đạt 117/117, đi đủ sáu màn, đủ 18 thẻ và 0 lỗi JavaScript. Cả 96 dòng nhật ký có mã thử PLAYTEST1. Người tiếp theo bắt đầu với tiến độ mới. |
| Kiểm tra bổ sung | Hồ sơ thử riêng, 3 cỡ 16, 18 và 20 px trên bìa, chọn nhân vật, thoại, Sổ và cài đặt ở 1280×720. Đã kiểm tra canvas xuất 18 thẻ. Trình xem 140 cặp ảnh mở được trực tiếp và qua Vite, chuyển trước và sau bằng nút hoặc phím C. |
| Ảnh | Thêm 23 ảnh bán thân theo biểu cảm và 7 phông cảnh. Tổng cộng 92 WebP trong `public/ui`, 2.458.646 byte, mỗi cạnh tối đa 1024 px. Mẫu duyệt và ảnh kiểm tra nằm ngoài gói chơi. |

Các lượt chụp tách riêng khỏi bài thử gốc. Một lần quay lại màn đầu trong hồ sơ đã mở nhật ký bị hết thời gian chờ câu “Nét mực”. Lượt thử hồ sơ mới hiển thị đúng câu dẫn. Ảnh 030 có một mục dưới nếp cuộn của Sổ. Đã kiểm tra lại phần cuối trong ảnh 031. [Điều kiện chụp và thao tác mô phỏng](evidence/giao-dien-2d-2026-12-21/README.md#cách-ghi-hình).

## Hiệu năng ở mức Thấp

Chrome trên Windows, Intel UHD Graphics, khung nhìn 1280×720. Dùng lối vào hoạt động của bản phát triển. Chờ cảnh ổn định rồi đếm số lần bộ đếm khung của WebGL thay đổi qua `requestAnimationFrame` trong khoảng 7 giây. Không ghi hình trong lúc đo.

| Hoạt động | Bộ đệm 3D | Số khung | Thời gian (ms) | FPS trung bình |
|---|---|---:|---:|---:|
| Đêm bão | 960×540 | 988 | 7006,6 | 141,0 |
| Dựng bia | 960×540 | 1010 | 7006,7 | 144,1 |
| Đảo xanh | 960×540 | 1010 | 7006,5 | 144,2 |
| Diễn đàn | 1280×720 | 1001 | 7006,8 | 142,9 |

Cả bốn mẫu vượt 30 FPS trung bình trên máy thử. Phép đo không bao gồm lúc tải và không xác lập FPS tối thiểu suốt một lượt chơi.

## Phần cần nhóm xem xét

- Có 14 ảnh gắn `TODO(su)`, gồm 9 ảnh đã có và 5 ảnh mới liên quan đến Cai thuyền, khoang tàu và tủ kính. Cần nhóm sử liệu duyệt trước khi công bố.
- Theo quyết định dùng bản chạy, giữ [các điểm khác GDD](ui-audit-2026-12-20.md#các-điểm-lệch-cần-nhóm-quyết-định-riêng), gồm cách chọn ba luồng 1A, góc máy, mốc 1490 và dòng “Boarding Pass” do mã chương cung cấp. Hai vấn đề logic chương 2 về ô đầu tiên và thẻ yếu đã ghi trong [báo cáo trước](ui-giao-dien-2d-2026-12-20.md#việc-còn-cần-nhóm-xử-lý).
