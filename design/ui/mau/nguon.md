# Nguồn ba bản phác đầu tiên · Hải Trình Ký

Đây là bản 1 để đối chiếu với [bản 2 theo hướng tranh ấn tượng](an-tuong/nguon.md).

Ngày 20/12/2026, tạo ba hình bằng công cụ tạo ảnh tích hợp của OpenAI (`image_gen`) từ các mô tả nguyên văn bên dưới. Các hình chỉ dùng để duyệt [hướng dẫn phong cách](../style-guide.md). Mỗi hình nền được thu về WebP 1024×576. Chữ, ký hiệu phím và biểu tượng giao diện do [HTML và SVG](index.html) cùng [CSS](mau.css) hiển thị.

| Mẫu | Tranh nền không chữ | Ảnh chụp sau khi ghép chữ | Lưu ý cho nhóm |
|---|---|---|---|
| 01 · Vào game | [Bàn và bìa Sổ](01-vao-game.webp) | [Tựa và các nút](xem/01-vao-game.webp) | Phòng Lưu trữ hư cấu, la bàn trang trí. |
| 02 · Thoại và HUD | [Chân dung và cảnh minh họa](02-thoai-hud.webp) | [Lượt 1/2](xem/02-thoai-hud.webp) | Hình thực tập sinh năm 2026 theo vai `intern-b`. Các đảo giả định và vật trang trí trên kệ không dùng làm tư liệu. `TODO(su)` nếu định dùng lại hình thuyền trên kệ trong bối cảnh lịch sử. |
| 03 · Sổ Hải Trình | [Trang đôi trống](03-so-hai-trinh.webp) | [Tiến độ sau Chương 1](xem/03-so-hai-trinh.webp) | Bìa vải, góc đồng và giấy minh họa cho vật dụng trong game. Các biểu tượng trên thẻ mang tính quy ước. |

Khi chạy `npm run dev`, mở [bản phác trong trình duyệt](http://localhost:5173/design/ui/mau/?ban=1) và cuộn dọc. Ba ảnh trong `xem/` là ảnh chụp Chrome ở 1280×720, thu nhỏ để xem nhanh. Không đưa bản chụp có chữ vào game. Danh mục tài nguyên của game sẽ được lập riêng ở bước 3 sau khi duyệt.

## 01 · Vào game

```text
Minh họa nền cho bản phác màn hình tựa một game phiêu lưu học đường Việt Nam. Ảnh khổ ngang rộng 16:9, tràn cạnh. Một khung hình điện ảnh anime vẽ tay, đồ vật hình khối low-poly bo vát, đường nét mực nâu đậm vừa, bóng toon phẳng 2–3 cấp, màu sống động, chi tiết được chọn lọc như key art game. Tại phòng lưu trữ hàng hải Việt Nam đương đại bên bờ biển. Góc nhìn ngang tầm bàn hơi từ trên. Bố cục bất đối xứng rõ rệt. Toàn bộ 43% BÊN TRÁI là khoảng tối xanh cổ vịt rất đậm, vách gỗ và kệ sách chìm trong bóng, yên tĩnh, tương phản thấp để sau này đặt giao diện bằng mã. Điểm nhấn ở 70% bề ngang, 68% bề cao: trên mặt bàn gỗ màu hạt dẻ ngập nắng, một cuốn nhật ký khổ lớn đặt nằm nghiêng phối cảnh tự nhiên, bìa vải xanh ngọc sẫm có chìm nét sóng vàng, gáy khâu chỉ và dải đánh dấu vải đỏ son xõa xuống mép bàn, xấp trang giấy dó màu ngà. Một chiếc la bàn đồng tròn nổi bật mở nắp với hoa gió và kim đỏ trắng đặt trên bìa, chỉ có vạch khắc không tên hướng. Một vài tờ giấy trắng kẹp ghim đồng, chiếc bút máy. Phía sau góc phải có đèn bàn chụp men xanh lục kiểu thủ thư tỏa ánh mật ong, và khung cửa sổ gỗ lớn nhìn ra biển ngọc lam đầy vệt sáng, mây tích nắng, hai con hải âu bé phía xa. Chùm nắng xiên và vài hạt bụi vàng. Cảm giác khám phá bí mật gia đình, bình yên. Không nhân vật, không tàu, không bản đồ, không cờ, không họa tiết văn hóa ngoại lai. TUYỆT ĐỐI không một chữ nào, không kí tự, không con số, không ghi chép, không logo, không nhãn, không nút, không khung viền ngoài, không hình mờ.
```

## 02 · Thoại và HUD

```text
Một bản phác giao diện đối thoại anime 16:9 nằm ngang tràn khung, hoàn toàn KHÔNG CHỮ, của game phiêu lưu giáo dục hàng hải Việt Nam. Toàn cảnh nội thất Phòng Lưu trữ năm 2026 có những kệ gỗ sẫm màu với sách không có chữ, cửa sổ khung gỗ nhìn ra bầu trời xanh và mây bông, đèn chụp xanh lục rọi nắng mật ong. Giữa cảnh là một sa bàn biển xanh ngọc hình chữ nhật lớn có mép gỗ hạt dẻ rất rõ trên bàn. Nhìn xuống sa bàn ở góc chéo 3/4 như game 3D low-poly. Trên nước xanh lam có vài mô hình đảo cát tưởng tượng tí hon với cây lá đa giác, cạn dần thành ba dải ngọc lam, gợn nét sóng trắng, vài cụm mây tí hon nổi lơ lửng. Tuyệt đối không phải bản đồ, không địa danh, không đường nối, không cờ, không biển tên, không hình dáng đất nước. Thế giới 3D ánh sáng ấm, khối đơn giản, viền nâu mực vừa, cel shading phẳng, tối đa ba cấp bóng.
Đặc biệt quan trọng ở lớp giao diện tiền cảnh: sát GÓC TRÁI DƯỚI khung hình là một hình chân dung bán thân 2D lớn sắc nét vẽ tay anime Việt Nam của một thực tập sinh nữ Việt Nam 21 tuổi hư cấu, người hiện đại mặc áo sơ mi cổ bẻ kín màu kem và áo khoác đỏ son, đeo dây thẻ xanh ngọc trơn, mắt nâu đen rất sinh động mở to, miệng nhỏ hơi hé, biểu cảm ngạc nhiên hơi lo lắng dễ mến khi nhìn chếch sang phải về sa bàn, tóc đen buộc đuôi ngựa cao bằng dây đỏ, ánh vàng viền tóc. Chân dung nằm trọn trong 26% bề ngang từ bên trái, đỉnh đầu ở 42% chiều cao, bán thân chạm đáy hình. Đây là chân dung đối thoại hướng về người xem, không đứng trên sa bàn. Phần bên phải nhân vật ở 30% dưới hình để đơn giản, mặt bàn gỗ đậm, sẽ phủ khung thoại sau. Không vẽ giao diện khác, tuyệt đối không có chữ, số, ký tự, hộp thoại, nút, ô trống, không logo hay watermark.
```

## 03 · Sổ Hải Trình

```text
Bản phác toàn màn hình giao diện Sổ nhật ký trong game phiêu lưu hàng hải Việt Nam. Bố cục ngang 16:9. Máy nhìn TRỰC DIỆN từ trên thẳng xuống vuông góc, đối xứng chính xác, không nghiêng, không xiên phối cảnh. Một quyển sổ khổ ngang rất lớn mở phẳng ở giữa bàn gỗ hạt dẻ, chiếm 90% chiều ngang và 91% chiều cao khung hình, lề bàn gỗ rất hẹp. Cả hai trang giấy dó dày màu kem ngà sáng đều ấm dịu, bề mặt có sợi rất nhẹ, RỖNG HOÀN TOÀN 100% để tôi tự chèn giao diện bằng code. Gáy dọc cực hẹp ở giữa ảnh có các mũi khâu tinh tế, không cuộn giấy, không có vật nằm trên hai mặt giấy. Bìa dày bọc vải xanh cổ vịt đậm hơi ló ra ngoài các lớp giấy, bốn góc bọc đồng thau dập họa tiết sóng tối giản, một dải vải đánh dấu trang màu đỏ son thò ra mép dưới gáy. Trên bàn sát mép ngoài bên trái lộ một góc la bàn đồng kim đỏ và vài tờ giấy trống, mép phải có bút máy xanh đen nắp đồng, tất cả chỉ thấy một phần, không chồng lên sổ. Nét vẽ tay anime sạch sẽ, viền mực nâu vừa phải, khối low-poly, cel shading mảng phẳng hai ba bậc, bóng tiếp xúc gọn, đèn vàng từ góc trái trên, ánh phản chiếu ngọc lam. Sổ tay đẹp có cảm giác được dùng qua nhiều thế hệ, đường cắt thủ công tinh xảo, không bẩn rách. TUYỆT ĐỐI không văn bản, không chữ giả, không ghi chú, không ký tự, không số, không dòng kẻ, không hình vẽ hay vết ố trên giấy, không bản đồ, không cờ, không vật dụng lịch sử, không họa tiết ngoại lai, không nút hoặc đồ họa màn hình, không watermark.
```
