# Hướng dẫn phong cách 2D · Hải Trình Ký

**Đề xuất ngày 20/12/2026 · Bước 2, chờ duyệt · GDD 4–7, 9, 14–16**

Ba hình dưới đây cùng kể chuyện về một cuốn Sổ. Người chơi gặp Sổ trên bàn trong Phòng Lưu trữ, mang ba ô khóa theo mình ở góc màn hình, rồi mở Sổ để đọc lại những gì đã tìm được. Đề xuất dùng bìa vải xanh đậm, mép đồng và dải đánh dấu đỏ son để nhận ra cuốn Sổ ở cả ba kích thước.

[Xem liên tiếp ba mẫu khi chạy Vite](http://localhost:5173/design/ui/mau/) · [Nguồn tranh và câu lệnh tạo ảnh](mau/nguon.md) · [Kiểm kê và danh sách hình cần duyệt](../../production/qa/ui-audit-2026-12-20.md)

Các mẫu tĩnh dựng ở 1280×720, cỡ chữ Vừa. Ảnh xem nhanh thu về 1024×576. [Chữ và biểu tượng](mau/index.html) nằm trên lớp riêng, [kiểu trình bày](mau/mau.css) chỉ dùng cho bản phác. Mọi thao tác bên dưới là đề xuất cho đợt tích hợp sau duyệt.

## 01 · Vào game

![Tựa Hải Trình Ký, ba ô khóa và ba nút bên trái. Ánh đèn chiếu lên Sổ và la bàn bên phải.](mau/xem/01-vao-game.webp)

[Đối chiếu bìa đang chạy](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/001-bia.webp) · [Nền trống](mau/01-vao-game.webp)

- Phần tối bên trái dành cho tựa, lời dẫn và thao tác. Đường nhìn đi từ kim la bàn trên tựa đến ba ô khóa rồi tới **Bắt đầu**. Gáy vải và dải đỏ trên bàn báo trước cách mở Sổ.
- Giữ thời lượng, cách chơi, tai nghe và ghi chú hư cấu ở chân màn hình. Với “Cài đặt”, ô mã, hồ sơ nhân vật hoặc xác nhận xóa, dành một tờ giấy cho biểu mẫu. Khi thiếu chiều cao, cho nội dung cuộn, giữ lối quay lại và hành động chính trong tầm bấm.
- Mẫu là lượt mới chơi tự do. Giữ nhánh tiếp tục, chọn nhân vật và phiên có mã theo [màn vào game hiện hành](../../src/ui/title/TitleScreen.tsx). Lấy chữ từ [nội dung bìa](../../src/content/title.ts).

## 02 · HUD và khung thoại

![Thực tập sinh tóc buộc cao ở trái. Lời thoại nằm dưới sa bàn, nhiệm vụ ở góc trên trái, Sổ và EXP ở góc trên phải.](mau/xem/02-thoai-hud.webp)

[Đối chiếu chân dung](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/021-thoai-nu.webp) · [Sa bàn và thao tác thật](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/052-sa-ban-tu-do.webp) · [Minh họa không chữ](mau/02-thoai-hud.webp)

- Mẫu ghép [lời thứ nhất](../../src/content/narration.ts) của `intro.sandtable` với diện mạo `intern-b`, biểu cảm `worried`. Giữ tên, vai, năm và ghi chú hư cấu. Cảnh phòng sáng và các đảo trong tranh chỉ để thử bố cục. Khi tích hợp, dùng cảnh 3D, ánh sáng, nhãn và vị trí thật của game.
- Ghim nhiệm vụ trái trên, chừa lề khoảng 24 px. Đặt vai và năm trên tên cảnh, nhấn đậm việc cần làm ở dòng cuối. Bên phải là một nút mở Sổ, có ba số và EXP. Dành cả chiều rộng cho số dài nhất là 48860 khi mở khóa. Nút Sổ giữ nhãn truy cập “Mở Sổ Hải Trình”.
- Chân dung bán thân chiếm tối đa khoảng 27% chiều ngang ở mẫu thoại lớn. Nhân vật nhìn vào vùng đọc. Đổi bên theo `right`. Thu nhỏ thành chân dung viền đồng khi cần chừa chỗ cho đích bấm hoặc hướng dẫn. Lời của Sổ dùng biểu tượng Sổ. Chân dung và hoa văn cho chuột đi qua.
- Tên người nói gắn vào mép giấy. Đo chiều cao toàn câu trước khi hiện chữ dần, mở rộng khung lên trên cho câu dài. Tách “Bỏ qua” và “Tiếp” hoặc “Đóng” về hai đầu, giữ số lượt sát hành động chính. Chuột, Space và Enter theo [khung thoại hiện hành](../../src/ui/dialogue/DialogueBox.tsx). Khi giảm chuyển động, hiện trọn câu.
- Ảnh tập trung vào lúc đọc. Khi chơi, bố trí riêng bảng kiểm bốn thao tác, nhãn 3D và phím cận cảnh. Nếu hai khung cùng hiện, chuyển bảng kiểm lên cạnh trái dưới nhiệm vụ và thu nhỏ chân dung. Ưu tiên giữ đích bấm trong cảnh và câu đang đọc.

## 03 · Sổ Hải Trình

![Sổ sau Chương 1. Trang trái có hai số đã sáng, nhật ký và huy hiệu. Trang phải có bốn thẻ mở và hai mặt sau khóa.](mau/xem/03-so-hai-trinh.webp)

[Đối chiếu cùng tiến độ](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/029-so-trang-1.webp) · [Khi mở đủ 18 thẻ](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/030-so-du-the.webp) · [Trang trống](mau/03-so-hai-trinh.webp)

- Lề trong rộng, đường khâu nằm giữa, mỗi trang có vùng đọc riêng. Trang trái giữ thứ tự ba khóa, bốn thế hệ, huy hiệu. Số đã tìm có khóa mở và nét liền. Ô chưa giải mã có khóa đóng, dấu hỏi và nét đứt. Chỉ hiện nội dung nhật ký đã mở.
- Trang phải dành hai cột cho thẻ ở 1280×720. Đổi từ ba sang hai cột giúp đọc trọn các tên dài, đổi lại người chơi cần cuộn thêm. Giữ “Thẻ Di Sản”, “Cài đặt” và “Gấp sổ (Tab)” ở đầu trang khi cuộn. Mẫu cho thấy sáu vị trí đầu trong 18 thẻ, bốn thẻ đã mở.
- Mặt trước dùng dải vải ghi số, mốc năm, hình biểu trưng và tên thẻ. Mặt sau là bìa vải có ổ khóa, không tiết lộ tên. Mở chi tiết phủ cả Sổ. Giữ nguyên nguồn, ghi chú hư cấu và vị trí cuộn khi trở về. Trong Cài đặt, dùng cùng lề giấy cho tên, giá trị và điều khiển của mỗi hàng.
- Khi chữ lớn, cho thẻ cao theo tên, giảm số cột trước khi thu hẹp lề. Khi thiếu chiều ngang, xếp phần nhật ký và bộ thẻ nối tiếp, giữ nút đóng dễ tìm. Không ép cả giao diện game nhỏ lại theo ảnh mẫu.

## Vật liệu và màu

Phòng Lưu trữ là nơi đặt các vật dụng hàng hải Việt Nam. Mặt gỗ nâu đỡ bìa vải, chỉ khâu chạy dọc gáy, đồng hắt một vệt sáng ngắn. Thớ giấy dó mờ dần về vùng đọc. Đường sóng, kim la bàn và dải vải đỏ là ba họa tiết lặp lại. Dấu triện chỉ có viền, chữ và số do mã hiển thị.

Giữ hình khối đơn giản như [sa bàn anime](../../production/qa/evidence/sa-ban-anime/README.md) và [cảnh mẫu 1B](../../production/qa/evidence/canh-mau-1b-anime/README.md). Viền nâu mực 2–3 px ở hình chính, nét bên trong 1–2 px. Mỗi vật có mảng sáng, màu gốc và tối đa một mảng bóng. Dùng bóng tiếp xúc ngắn. Chân dung giữ mắt và miệng rõ ở kích thước nhỏ, nét mực gọn, màu nước nhẹ ở rìa áo, tóc và má.

| Vai trò | Màu | Cách dùng | Tương phản trên nền phẳng |
|---|---|---|---|
| Giấy dó và mực tàu | `#f3ead6` · `#2b2620` | Nền đọc và chữ chính | 12,53∶1 |
| Mực nâu | `#664c39` | Năm, chú thích trên giấy | 6,60∶1 |
| Vải xanh và ngà | `#103e40` · `#fff4d9` | Tên người nói, tiêu đề đảo màu | 10,75∶1 |
| Đỏ triện | `#b23a2b` · `#fff8e5` | Nút chính với chữ ngà sáng | 5,61∶1 |
| Son sẫm | `#932d20` | Số sáng, mục đã chọn trên giấy | 6,66∶1 |
| Ngọc biển | `#5fd3c6` | Tiến độ, điểm nhấn trên vải xanh | 6,51∶1 |
| Đồng sáng | `#eec284` | Kim la bàn, khóa và mép bìa trên vải xanh | 7,11∶1 |
| Xanh xác nhận | `#166250` | Dấu kiểm và chữ đúng trên giấy | 6,06∶1 |

Tỉ số tính từ độ chói tương đối sRGB của các cặp màu trên. Đặt mục tiêu ít nhất 4,5∶1 cho chữ và 3∶1 cho dấu hiệu điều khiển. Trên nền tranh, đặt mảng tối hoặc giấy lót và đo lại ở vùng sáng nhất sau khi ghép. Dành ngọc sáng và đồng sáng cho nền tối.

Theo GDD 7, thay màu nhấn theo cảnh trên dải vải, viền hoặc ánh hắt. Mở đầu và kết dùng nâu, vàng đèn. Chương 1 dùng cát, gỗ và ngọc. Chương 2 dùng kem, xanh hải quân và xám bão. Chương 3 dùng xám giấy, xanh rêu và son. Chương 4 dùng xanh lá, biển sáng và trắng. Giữ cùng màu phản hồi xuyên suốt.

## Chữ và khoảng cách

| Thành phần | Kiểu chữ có sẵn | Cỡ ở mức Vừa |
|---|---|---|
| Tựa game, tên Sổ | Lora 600 | 77 px, 36 px |
| Tên cảnh, tên người nói, tiêu đề nhóm | Lora 600 | 20–24 px |
| Tên thẻ, trích nhật ký | Lora 600, nghiêng riêng phần trích | 17–18 px |
| Lời thoại, lời giải thích | Be Vietnam Pro 400 | 22 px, 18 px |
| Nhiệm vụ, nút, số liệu | Be Vietnam Pro 600 | 16–18 px |
| Phím, nguồn, chú thích hư cấu | Be Vietnam Pro 400 | 16 px |

- Tối thiểu 16 px kể cả chú thích và phím. Giãn dòng thân bài 1,45–1,55. Chừa chỗ cho dấu tiếng Việt ở đầu dòng. Giữ các số, năm và nhịp đếm có độ rộng ổn định.
- Gốc khoảng cách 4 px. Cách các nút 12–16 px, đệm bảng 20–32 px. Khung co giãn bằng chín phần, giữ nguyên góc và vân viền. Rộng hay hẹp đều giữ chữ ngoài đường khâu và họa tiết.
- Mỗi lượt tối đa 40 từ. 72 lượt lồng tiếng hiện có dài nhất 39 từ. Với 18 thẻ có đoạn giải thích dài 62–76 từ, đề xuất chia theo câu thành các phần đọc liên tiếp trên cùng thẻ. Giữ toàn văn, thứ tự, nguồn và cách ghi thời gian đọc. Cần duyệt cách chia trước khi tích hợp.

## Khung, nút và biểu tượng

Bảng lớn dùng giấy nền sáng, viền gỗ 2–3 px, chỉ đồng 1 px, góc bo 6–10 px. Khung thoại gắn biển tên. Khung thẻ có đường lồng mảnh. Nút chính bo 6 px như một dấu triện, nút phụ dùng vải xanh hoặc mực trên giấy. Mỗi nhóm chỉ nhấn một hành động chính. Đề xuất vùng bấm tối thiểu 44×44 px, kể cả nút chữ gạch dưới.

| Trạng thái | Dấu hiệu nhìn thấy |
|---|---|
| Thường | Mép đồng, cạnh dưới sẫm 3–4 px, chữ rõ trên nền kín |
| Rê chuột | Sáng viền và nâng 1–2 px, giữ nguyên vùng nhận chuột |
| Có tiêu điểm bàn phím | Hai nét bao ngoài, ngà sát nền tối và xanh đậm sát nền giấy, cách nút 2 px |
| Đang bấm | Mặt nút hạ 2 px, cạnh dưới ngắn đi, viền trong đậm |
| Đã chọn | Dải son và dấu kiểm hoặc đường gạch dưới, giữ trạng thái sau khi rời chuột |
| Khóa hoặc chưa dùng được | Màu giấy trầm, nét đứt, khóa đóng hoặc lý do bằng chữ. Bỏ hiệu ứng rê, giữ độ tương phản chữ |

Biểu tượng đặt trong ô 24 hoặc 32 px, nét khoảng 2 px, đầu nét tròn. La bàn chỉ nhiệm vụ, Sổ mở bộ sưu tập, ổ khóa biểu thị tiến độ, hải âu gợi ý, bánh răng mở cài đặt. Dùng hình riêng cho các chức năng, ẩn nét trang trí khỏi trình đọc màn hình. Giữ nguyên chữ nút, `aria-label`, phím hiện hành và khả năng chơi bằng chuột. Không thêm tay cầm. Việc Tab hiện mở Sổ trên toàn màn hình cần được xem xét riêng trước khi thay đổi thứ tự tiêu điểm.

## Áp dụng xuyên sáu màn

- **Đúng và sai.** Dùng dấu kiểm xanh và tiếng xác nhận cho đúng, dấu chéo son và tiếng báo sai cho sai. Kèm giải thích hiện có, để màu và hình vẫn đủ phân biệt khi tắt tiếng. Tôn trọng mức âm lượng của người chơi.
- **Hoạt động.** Giấy hướng dẫn nằm ở cạnh, thanh nhịp và đồng hồ có nền kín. Đặt gợi ý cùng vùng nhiệm vụ. Tách thưởng khỏi thẻ đang đọc, luận điểm, mảnh ghép và các điểm tương tác. Với 1A, giữ ba luồng, phao và phím theo bản đang chạy. Với cận cảnh, chừa đường ngắm và nút bấm ở cả góc sau lẫn góc 3/4.
- **Tưởng niệm.** Dùng nền trầm, chữ ngà và khoảng trống. Đặt “Bỏ qua” trên cùng, loại HUD khỏi vùng nhận chuột và tránh hiện thưởng cũ. Không thêm điểm, dấu thắng, âm thưởng hay chuyển động trang trí. Giữ ghi nhận xem và bỏ qua.
- **Thực nghiệm.** Với `?code=`, giữ ẩn Chế độ Thư thả, bảng xếp hạng và chia sẻ. Không lưu lời cam kết. Giữ nguyên đồng hồ, điều kiện, mã hoạt động và nhật ký nghiên cứu.
- **Tư liệu.** Chỉ vẽ đồ vật trung tính và người hư cấu. Không sinh bản đồ có biên giới hoặc địa danh, văn bản cổ có nội dung, cờ, quân phục, người thật hoặc họa tiết gợi sai xuất xứ. Mọi gợi ý thời Nguyễn cần ghi `TODO(su)` để nhóm duyệt. Hình biểu trưng trên thẻ không thay thế tư liệu gốc.
- **Hiệu năng.** Dùng lại khung, mẫu lặp và biểu tượng. Tải lười hình lớn và chân dung theo vai. Chuyển trạng thái ngắn 100–150 ms, tắt dịch chuyển khi giảm chuyển động. Tránh làm mờ diện rộng và hiệu ứng chạy liên tục. Giới hạn cạnh 1024 px, WebP hoặc PNG trong suốt. Tổng dự trù 3.720 kB trong khoảng 4 MB, gồm 23 chân dung và một hình người kể là Sổ.

## Mốc duyệt và kiểm tra

Ba quyết định cần duyệt cùng bộ hình là bìa xanh và nút son ở mẫu 01, kích thước chân dung cùng bố cục HUD ở mẫu 02, lưới hai cột và cách đọc thẻ dài ở mẫu 03. [Các khác biệt với GDD](../../production/qa/ui-audit-2026-12-20.md#các-điểm-lệch-cần-nhóm-quyết-định-riêng) được giữ riêng cho nhóm xử lý.

Bản phác đã được kiểm tra trong Chrome ở 1280×720. Cả ba mẫu tải đúng hai phông, cỡ chữ nhỏ nhất 16 px và các hộp nội dung không tràn. Sau khi được duyệt và tích hợp, cần đối chiếu [ảnh trước thay đổi](../../production/qa/evidence/giao-dien-2d-2026-12-20/README.md), thử cả ba cỡ chữ, nhấp chuột thật ở hai Trang Tưởng niệm, chạy lại các bài thử và đo mục tiêu 30 FPS ở mức Thấp trên Intel UHD.
