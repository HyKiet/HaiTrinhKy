# Hướng dẫn phong cách 2D · Hải Trình Ký

## Bản 3 · Ngày 21/12/2026

Ba [mẫu được duyệt](duyet-2d-2026-12-21/README.md) là **01 Tủ kính**, **03 Văn khố** và **04 Diễn đàn**. Riêng hoạt động `intro.compass` giữ hình, giao diện và điều khiển bản 2. [Ảnh trong game](../../production/qa/evidence/giao-dien-2d-2026-12-21/README.md) · [Kết quả thử](../../production/qa/ui-giao-dien-2d-2026-12-21.md).

- Đặt tên chương bên trái, phiếu nhiệm vụ ở giữa, nút mở Sổ và EXP bên phải. Để trống phần giữa cho người chơi thao tác. Khi thiếu chỗ, ưu tiên câu hỏi, lựa chọn, thời gian và lời phản hồi.
- Ánh sáng trong phòng tủ đi theo con trỏ. Ánh đèn hổ phách tại bàn công văn hướng mắt về tờ đang soi. Ở Diễn đàn, giữ sa bàn 3D sau thẻ và chân dung hai bên.
- Dùng giấy ngà, nét mực nâu đen, dấu son, viền giấy xước nhẹ, chân dung bán thân có biểu cảm. Cỡ chữ cơ bản 16, 18 hoặc 20 px tùy thiết lập. Mọi lời dẫn, mốc năm và số liệu lấy từ trò chơi.
- Sổ bên mép cảnh chỉ tóm lược thông tin đã có. Bấm Tab để mở Sổ đầy đủ. Nền và chân dung dùng theo cảnh, xem [danh mục và nguồn tranh](../../public/ui/manifest.md#v3-a).

## Các quyết định trước đợt 3

**Bản 2 · Ngày 20/12/2026 · Đã duyệt và tích hợp · GDD 4–7, 9, 14–16**

Người chơi nhìn qua vai cô thực tập sinh ra bến cá lúc chiều xuống. Khi nước dâng trên sa bàn, ánh nắng ngoài cửa sổ lại xuất hiện trong phòng, lần này phản chiếu trên mặt nước. Mở Sổ, người chơi gặp lại chiếc la bàn trên bàn qua một nét ký họa. Ba hình nối với nhau bằng ánh sáng và những đồ vật thân thuộc.

Theo yêu cầu mới, bản phác lấy cảm hứng từ chất hội họa ấn tượng Bắc Âu mà [DON’T NOD giới thiệu cho Gerda: A Flame in Winter](https://dont-nod.com/en/games/gerda-a-flame-in-winter/). Áp dụng cách chia mảng sáng tối, nét cọ và chân dung nhỏ bên giấy thoại vào một câu chuyện ven biển Việt Nam. Bản đã duyệt thay hướng anime của **phần 2D** ở bản đầu. Cảnh 3D và dữ liệu trò chơi vẫn giữ nguyên.

[Mở bộ mẫu khi chạy Vite](http://localhost:5173/design/ui/mau/) · [Nguồn tranh và mô tả tạo ảnh](mau/an-tuong/nguon.md) · [Kiểm kê trước khi thay đổi](../../production/qa/ui-audit-2026-12-20.md)

Cuộn để xem ba màn. Nhấn **1** để xem [bản đầu](http://localhost:5173/design/ui/mau/?ban=1), **2** để trở về bản này ngay tại màn đang xem. Đây là phím của trang duyệt. Các mẫu tĩnh dựng ở 1280×720, cỡ chữ Vừa. Ảnh xem nhanh thu về 1024×576. [Chữ và biểu tượng](mau/index.html) nằm trên lớp riêng với [kiểu trình bày bản 2](mau/an-tuong/mau.css).

## 01 · Vào game

![Thực tập sinh nhìn ra bến cá lúc chiều xuống. Phần tối bên trái dành cho tựa, ba khóa và các lệnh.](mau/an-tuong/xem/01-vao-game.webp)

[Đối chiếu bìa lúc kiểm kê](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/001-bia.webp) · [Tranh bìa](mau/an-tuong/01-vao-game.webp) · [Bản đầu](mau/xem/01-vao-game.webp)

- Phần tối bên trái dành cho tựa, lời dẫn và thao tác. Dấu hỏi nằm trong ba ô nét mảnh, nút **Bắt đầu** là một vệt giấy sáng. Đặt điểm nhấn đỏ ở gạch chân, ruy băng của Sổ và áo khoác. Tranh bìa minh họa một nhân vật đại diện. Người chơi vẫn chọn được cả ba diện mạo.
- Giữ thời lượng, cách chơi, tai nghe và ghi chú hư cấu ở chân màn hình. Với “Cài đặt”, ô mã, hồ sơ nhân vật hoặc xác nhận xóa, dành một tờ giấy cho biểu mẫu. Khi thiếu chiều cao, cho nội dung cuộn, giữ lối quay lại và hành động chính trong tầm bấm.
- Mẫu là lượt mới chơi tự do. Giữ nhánh tiếp tục, chọn nhân vật và phiên có mã theo [màn vào game hiện hành](../../src/ui/title/TitleScreen.tsx). Lấy chữ từ [nội dung bìa](../../src/content/title.ts).

## 02 · HUD và khung thoại

![Cảnh sa bàn lúc chiều. Nhiệm vụ và Sổ ở hai góc trên. Chân dung thực tập sinh nằm ở đầu khung thoại giấy sáng.](mau/an-tuong/xem/02-thoai-hud.webp)

[Đối chiếu chân dung](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/021-thoai-nu.webp) · [Sa bàn và thao tác thật](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/052-sa-ban-tu-do.webp) · [Cảnh minh họa](mau/an-tuong/02-thoai-hud.webp) · [Chân dung](mau/an-tuong/chan-dung.webp) · [Bản đầu](mau/xem/02-thoai-hud.webp)

- Mẫu ghép [lời thứ nhất](../../src/content/narration.ts) của `intro.sandtable` với diện mạo `intern-b`, biểu cảm `worried`. Giữ tên, vai, năm và ghi chú hư cấu. Cảnh phòng, hình người đứng bên bàn và các đảo trong tranh chỉ để thử bố cục. Khi tích hợp, dùng cảnh 3D, ánh sáng, nhãn và vị trí thật của game.
- Ghim dải mực tối ở góc trái trên, chừa khoảng 20 px ở đầu màn hình. Đặt vai và năm trên tên cảnh, nhấn việc cần làm bằng màu nắng. Bên phải là một phiếu mở Sổ màu ngà, có ba số và EXP. Dành đủ chiều rộng cho số 48860 khi mở khóa. Nút giữ nhãn truy cập “Mở Sổ Hải Trình”.
- Chân dung cao khoảng 160 px đặt chồng lên đầu khung thoại. Ưu tiên mắt, lông mày và miệng để biểu cảm vẫn rõ khi thu nhỏ. Đổi bên theo `right`. Lời của Sổ dùng biểu tượng Sổ. Chân dung và hoa văn cho chuột đi qua.
- Tên người nói in nghiêng màu son sát vai và năm. Chỉ để đuôi khung thoại khi có thể chỉ đúng người trong cảnh. Đo chiều cao toàn câu trước khi hiện chữ dần, mở rộng khung lên trên cho câu dài. Tách “Bỏ qua” và “Tiếp” hoặc “Đóng” về hai đầu. Giữ số lượt sát hành động chính, chuột, Space và Enter theo [khung thoại hiện hành](../../src/ui/dialogue/DialogueBox.tsx). Khi giảm chuyển động, hiện trọn câu.
- Ảnh tập trung vào lúc đọc. Khi chơi, bố trí riêng bảng kiểm bốn thao tác, nhãn 3D và phím cận cảnh. Nếu hai khung cùng hiện, chuyển bảng kiểm lên cạnh trái dưới nhiệm vụ và thu nhỏ chân dung. Ưu tiên giữ đích bấm trong cảnh và câu đang đọc.

## 03 · Sổ Hải Trình

![Sổ sau Chương 1. Trang trái có hai số đã sáng, nhật ký và huy hiệu. Trang phải có bốn thẻ mở và hai mặt sau khóa.](mau/an-tuong/xem/03-so-hai-trinh.webp)

[Đối chiếu cùng tiến độ](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/029-so-trang-1.webp) · [Khi mở đủ 18 thẻ](../../production/qa/evidence/giao-dien-2d-2026-12-20/truoc/030-so-du-the.webp) · [Trang trống](mau/an-tuong/03-so-hai-trinh.webp) · [Bốn ký họa](mau/an-tuong/bon-ky-hoa.webp) · [Bản đầu](mau/xem/03-so-hai-trinh.webp)

- Lề trong rộng, đường khâu nằm giữa, mỗi trang có vùng đọc riêng. Trang trái giữ thứ tự ba khóa, bốn thế hệ, huy hiệu. Số đã tìm có khóa mở và mực son. Ô chưa giải mã có khóa đóng, dấu hỏi và chữ giải thích. Chỉ hiện nội dung nhật ký đã mở.
- Trang phải dành hai cột cho thẻ ở 1280×720. Đổi từ ba sang hai cột giúp đọc trọn các tên dài, đổi lại người chơi cần cuộn thêm. Giữ “Thẻ Di Sản”, “Cài đặt” và “Gấp sổ (Tab)” ở đầu trang khi cuộn. Mẫu cho thấy sáu vị trí đầu trong 18 thẻ, bốn thẻ đã mở.
- Mặt trước là một tờ phiếu ngà, số đóng khung son ở trái, năm ở phải, ký họa ở giữa và tên thẻ ở dưới. Mặt sau là bìa vải có ổ khóa, giữ kín nội dung. Mở chi tiết phủ cả Sổ. Giữ nguyên nguồn, ghi chú hư cấu và vị trí cuộn khi trở về. Trong Cài đặt, dùng cùng lề giấy cho tên, giá trị và điều khiển của mỗi hàng.
- Khi chữ lớn, cho thẻ cao theo tên, giảm số cột trước khi thu hẹp lề. Khi thiếu chiều ngang, xếp phần nhật ký và bộ thẻ nối tiếp, giữ nút đóng dễ tìm. Không ép cả giao diện game nhỏ lại theo ảnh mẫu.

## Vật liệu và màu

Dùng góc chéo và khối lớn để nối với [sa bàn hiện hành](../../production/qa/evidence/sa-ban-anime/README.md) và [cảnh mẫu 1B](../../production/qa/evidence/canh-mau-1b-anime/README.md). Đặt màu đậm ở tiền cảnh, viền sáng theo hướng nắng và để hậu cảnh lùi trong sương. Mô tả chất gỗ, mặt vải, tóc và nước bằng nhát cọ bẹt theo hướng của vật. Giữ đường nét sắc ở mắt, mép la bàn và ngọn sóng bắt sáng.

Giấy dó sáng và sạch ở vùng chữ. Thớ giấy, rìa khô và chỉ khâu tập trung ở mép. Gỗ, đồng và xanh ngọc nằm trong tranh, nhất là ánh phản chiếu trên mặt nước. Đề xuất giữ son cho dấu số, lựa chọn và lệnh tiếp tục. Không đưa chữ vào tranh.

| Vai trò | Màu | Cách dùng | Tương phản trên nền phẳng |
|---|---|---|---|
| Mực và giấy ngà | `#302c32` · `#fcf4e4` | Lời thoại và nội dung thẻ | 12,53∶1 |
| Chàm và ngà | `#222733` · `#fcf4e4` | Chữ nút trên giấy, chữ sáng trên nền tối | 13,66∶1 |
| Xanh biển trầm | `#244b52` · `#f3ead6` | Tên Sổ trên giấy dó | 7,97∶1 |
| Son đất | `#94382b` · `#fcf4e4` | Tên nhân vật, “Tiếp” | 6,71∶1 |
| Son đất trên giấy sẫm | `#94382b` · `#eed8b8` | Số sáng, thẻ đang chọn | 5,30∶1 |
| Nắng chiều | `#f4cb92` · `#222733` | Viền la bàn, ô khóa bìa | 9,82∶1 |
| Mực phụ | `#635450` · `#fcf4e4` | Vai, năm, chú thích | 6,59∶1 |
| Xanh xác nhận | `#166250` · `#fcf4e4` | Dấu kiểm và chữ đúng trên giấy | 6,63∶1 |

Tỉ số tính từ độ chói tương đối sRGB của các cặp màu trên. Đặt mục tiêu ít nhất 4,5∶1 cho chữ và 3∶1 cho dấu hiệu điều khiển. Trên nền tranh, đặt mảng tối hoặc giấy lót và đo lại ở vùng sáng nhất sau khi ghép. Dành ngọc sáng và đồng sáng cho nền tối.

Theo GDD 7, thay màu nhấn theo cảnh trên dải vải, viền hoặc ánh hắt. Mở đầu và kết dùng nâu, vàng đèn. Chương 1 dùng cát, gỗ và ngọc. Chương 2 dùng kem, xanh hải quân và xám bão. Chương 3 dùng xám giấy, xanh rêu và son. Chương 4 dùng xanh lá, biển sáng và trắng. Giữ cùng màu phản hồi xuyên suốt.

## Chữ và khoảng cách

| Thành phần | Kiểu chữ có sẵn | Cỡ ở mức Vừa |
|---|---|---|
| Tựa game, tên Sổ | Lora 600 | 68 px, 36 px |
| Tên cảnh, tên người nói, tiêu đề nhóm | Lora 600 | 20–24 px |
| Tên thẻ, trích nhật ký | Lora 600, nghiêng riêng phần trích | 17–18 px |
| Lời thoại, lời giải thích | Be Vietnam Pro 400 | 22 px, 18 px |
| Nhiệm vụ, số liệu | Be Vietnam Pro 600 | 16–18 px |
| Lệnh ở bìa | Lora 600 | 20–25 px |
| Phím, nguồn, chú thích hư cấu | Be Vietnam Pro 400 | 16 px |

- Tối thiểu 16 px kể cả chú thích và phím. Giãn dòng thân bài 1,45–1,55. Chừa chỗ cho dấu tiếng Việt ở đầu dòng. Giữ các số, năm và nhịp đếm có độ rộng ổn định.
- Gốc khoảng cách 4 px. Cách các nút 12–16 px, đệm bảng 20–32 px. Khung co giãn bằng chín phần, giữ nguyên góc và vân viền. Rộng hay hẹp đều giữ chữ ngoài đường khâu và họa tiết.
- Mỗi lượt tối đa 40 từ. 72 lượt lồng tiếng hiện có dài nhất 39 từ. Với 18 thẻ có đoạn giải thích dài 62–76 từ, chia theo câu thành các phần đọc liên tiếp trên cùng thẻ. Giữ toàn văn, thứ tự, nguồn và cách ghi thời gian đọc.

## Khung, nút và biểu tượng

Bảng lớn dùng giấy nền sáng, nét mực 1–2 px và bóng ngắn. Khung thoại có mép trên và dưới cong nhẹ, chân dung viền kép. Phiếu trong Sổ nghiêng dưới 1 độ. Trên nền tối, nút chính dùng giấy sáng với hình thoi và mũi tên. Trên giấy, dùng vệt son với chữ ngà. Mỗi nhóm chỉ nhấn một hành động chính. Đề xuất vùng bấm tối thiểu 44×44 px kể cả nút chữ gạch dưới.

| Trạng thái | Dấu hiệu nhìn thấy |
|---|---|
| Thường | Lệnh chính nằm trên vệt cọ có độ tương phản cao. Lệnh phụ có biểu tượng cạnh chữ. |
| Rê chuột | Hiện vạch son dưới nhãn hoặc đổi độ sáng của giấy, giữ nguyên vùng nhận chuột |
| Có tiêu điểm bàn phím | Hai nét bao ngoài, ngà sát nền tối và xanh đậm sát nền giấy, cách nút 2 px |
| Đang bấm | Mặt nút hạ 2 px, vệt cọ sẫm hơn |
| Đã chọn | Dải son và dấu kiểm hoặc đường gạch dưới, giữ trạng thái sau khi rời chuột |
| Khóa hoặc chưa dùng được | Màu giấy trầm, nét đứt, khóa đóng hoặc lý do bằng chữ. Bỏ hiệu ứng rê, giữ độ tương phản chữ |

Biểu tượng đặt trong ô 24 hoặc 32 px, nét khoảng 2 px, đầu nét tròn. La bàn chỉ nhiệm vụ, Sổ mở bộ sưu tập, ổ khóa biểu thị tiến độ, hải âu gợi ý, bánh răng mở cài đặt. Dùng hình riêng cho các chức năng, ẩn nét trang trí khỏi trình đọc màn hình. Giữ nguyên chữ nút, `aria-label`, phím hiện hành và khả năng chơi bằng chuột. Không thêm tay cầm. Tab chuyển tiêu điểm trên bìa và mở hoặc gấp Sổ khi đang chơi.

## Áp dụng xuyên sáu màn

- **Đúng và sai.** Dùng dấu kiểm xanh và tiếng xác nhận cho đúng, dấu chéo son và tiếng báo sai cho sai. Kèm giải thích hiện có, để màu và hình vẫn đủ phân biệt khi tắt tiếng. Tôn trọng mức âm lượng của người chơi.
- **Hoạt động.** Giấy hướng dẫn nằm ở cạnh, thanh nhịp và đồng hồ có nền kín. Đặt gợi ý cùng vùng nhiệm vụ. Tách thưởng khỏi thẻ đang đọc, luận điểm, mảnh ghép và các điểm tương tác. Với 1A, giữ ba luồng, phao và phím theo bản đang chạy. Với cận cảnh, chừa đường ngắm và nút bấm ở cả góc sau lẫn góc 3/4.
- **Tưởng niệm.** Dùng nền trầm, chữ ngà và khoảng trống. Đặt “Bỏ qua” trên cùng, loại HUD khỏi vùng nhận chuột và tránh hiện thưởng cũ. Không thêm điểm, dấu thắng, âm thưởng hay chuyển động trang trí. Giữ ghi nhận xem và bỏ qua.
- **Thực nghiệm.** Với `?code=`, giữ ẩn Chế độ Thư thả, bảng xếp hạng và chia sẻ. Không lưu lời cam kết. Giữ nguyên đồng hồ, điều kiện, mã hoạt động và nhật ký nghiên cứu.
- **Tư liệu.** Chỉ vẽ đồ vật trung tính và người hư cấu. Không sinh bản đồ có biên giới hoặc địa danh, văn bản cổ có nội dung, cờ, quân phục, người thật hoặc họa tiết gợi sai xuất xứ. Mọi gợi ý thời Nguyễn cần ghi `TODO(su)` để nhóm duyệt. Hình biểu trưng trên thẻ không thay thế tư liệu gốc.
- **Hiệu năng.** Dùng lại khung, mẫu lặp và biểu tượng. Tải lười hình lớn và chân dung theo vai. Chuyển trạng thái ngắn 100–150 ms, tắt dịch chuyển khi giảm chuyển động. Tránh làm mờ diện rộng và hiệu ứng chạy liên tục. Giới hạn cạnh 1024 px, WebP hoặc PNG trong suốt. Tổng dự trù 3.720 kB trong khoảng 4 MB, gồm 23 chân dung và một hình người kể là Sổ.

## Mốc duyệt và kiểm tra

Bản 2 đã được duyệt. Trong game có 18 ký họa cho các thẻ và 23 chân dung, cùng hình Sổ ở lượt kể chuyện. Xem [bảng 62 ảnh, mô tả tạo tranh và ghi chú sử liệu](../../public/ui/manifest.md). [Các khác biệt với GDD](../../production/qa/ui-audit-2026-12-20.md#các-điểm-lệch-cần-nhóm-quyết-định-riêng) được giữ riêng cho nhóm xử lý.

Bản phác đã được kiểm tra trong Chrome. Ở khung thiết kế 1280×720, cỡ chữ nhỏ nhất 16 px và các hộp nội dung không tràn. Đã thử chuyển qua lại giữa hai bản ở 1280×720, 1366×768, 1920×1080, 1024×768 và 720×900. Trang duyệt thu phóng cả khung để xem tranh. Xem [ảnh trong game trước và sau](../../production/qa/evidence/giao-dien-2d-2026-12-20/README.md) và [báo cáo kiểm tra](../../production/qa/ui-giao-dien-2d-2026-12-20.md).
