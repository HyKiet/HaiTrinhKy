# Hải Trình Ký · So sánh giao diện 2D ngày 21/12/2026

[Mở trình xem trên máy](index.html) · [Kết quả kiểm tra](../../ui-giao-dien-2d-2026-12-21.md) · [53 nhóm giao diện](../../../../design/ui/duyet-2d-2026-12-21/kiem-ke.md)

Có 140 cặp ảnh. Cột **Trước** dùng lại ảnh bản 20/12 (`4cfeb7b`) ở thư mục liền kề. Cột **Sau** là ảnh chụp game đã tích hợp. Tủ kính ở ảnh 020 và 046–047, Văn khố ở 091–097, Diễn đàn ở 122–128. La bàn ở 048–050 giữ nguyên giao diện và thao tác. Điểm số, thứ tự thẻ, đồng hồ và vị trí chuyển động có thể khác giữa hai lượt.

Mở `index.html` bằng Chrome, dùng **← →** để chuyển ảnh, **C** để đổi bản hoặc chọn mục trong danh sách. Để tự chơi, chạy `npm run dev`, vào địa chỉ Vite in ra và dùng **Tab** mở Sổ. Có thể vào nhanh bằng `?scene=ch3&nodiary&notitle` hoặc thay `ch3` bằng `intro`, `ch1`, `ch2`, `ch4`, `outro`.

## Cách ghi hình

- **Có mã** dùng mã thử PLAYTEST1, không kết nối dữ liệu người chơi. Lượt mở rộng dựa trên `scripts/play-test.mjs`, có tự chuyển thoại, chọn hoạt động và mô phỏng một số thao tác trên sa bàn qua trạng thái trò chơi. Lượt chụp riêng phần kết (131, 133, 135) dùng QA20 và tiến độ mẫu.
- **Tự do** dùng hồ sơ thử không mã, gồm cả góc máy mặc định 1B, mở Sổ, cuộn các trang và xem mục sau kết. Ảnh 030 hiển thị đầu trang Sổ, ảnh 031 hiển thị phần sau khi cuộn đến cuối.
- **Bổ sung** dùng lối vào nhanh và tiến độ mẫu để thử từng tình huống như chọn sai, chờ hết giờ, đổi cỡ chữ. Các ảnh Diễn đàn dùng trạng thái đã mở 18 thẻ. Không dùng điểm trong bộ ảnh để đánh giá kết quả chơi.
- **Đối chiếu** gồm kiểm tra nút bỏ qua ở hai trang tưởng niệm và bản xuất thẻ. Ảnh 035 là bản WebP từ canvas 1080×1350 của game, tệp người chơi lưu là PNG. 139 ảnh còn lại là toàn khung nhìn Chrome 1280×720 trên Windows, gồm cả nhãn DEV.

## Vào game

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 001 | [Trước](../giao-dien-2d-2026-12-20/sau/001-bia.webp) | [Sau](sau/001-bia.webp) | Tự do | Bìa, menu mới · Bản tự do chưa có tiến độ |
| 002 | [Trước](../giao-dien-2d-2026-12-20/sau/002-man-vao-game.webp) | [Sau](sau/002-man-vao-game.webp) | Có mã | Bìa, menu mới · Bản có mã thử PLAYTEST1 |
| 003 | [Trước](../giao-dien-2d-2026-12-20/sau/003-cai-dat.webp) | [Sau](sau/003-cai-dat.webp) | Tự do | Cài đặt nhanh · Năm điều khiển tại bìa |
| 004 | [Trước](../giao-dien-2d-2026-12-20/sau/004-nhap-ma.webp) | [Sau](sau/004-nhap-ma.webp) | Tự do | Mã người chơi · Ô mã trống |
| 005 | [Trước](../giao-dien-2d-2026-12-20/sau/005-ma-sai.webp) | [Sau](sau/005-ma-sai.webp) | Tự do | Mã người chơi · Lỗi định dạng |
| 006 | [Trước](../giao-dien-2d-2026-12-20/sau/006-chon-nhan-vat.webp) | [Sau](sau/006-chon-nhan-vat.webp) | Tự do | Hồ sơ · Ba nhân vật và tùy chọn Thư thả |
| 007 | [Trước](../giao-dien-2d-2026-12-20/sau/007-ho-so-ma.webp) | [Sau](sau/007-ho-so-ma.webp) | Có mã | Hồ sơ · Hồ sơ có mã, không có Thư thả |
| 008 | [Trước](../giao-dien-2d-2026-12-20/sau/008-choi-tiep.webp) | [Sau](sau/008-choi-tiep.webp) | Tự do | Tiếp tục và xác nhận xóa · Hồ sơ đang dở |
| 009 | [Trước](../giao-dien-2d-2026-12-20/sau/009-choi-lai.webp) | [Sau](sau/009-choi-lai.webp) | Tự do | Tiếp tục và xác nhận xóa · Xác nhận trước khi xóa, chưa xóa |
| 010 | [Trước](../giao-dien-2d-2026-12-20/sau/010-lat-bia.webp) | [Sau](sau/010-lat-bia.webp) | Tự do | Chuyển cảnh · Ánh sáng từ bìa |
| 011 | [Trước](../giao-dien-2d-2026-12-20/sau/011-chuyen-canh.webp) | [Sau](sau/011-chuyen-canh.webp) | Có mã | Chuyển cảnh · Tên màn trước khi vào |

## Thành phần xuyên suốt

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 012 | [Trước](../giao-dien-2d-2026-12-20/sau/012-nhat-ky-intro.webp) | [Sau](sau/012-nhat-ky-intro.webp) | Bổ sung | Trang nhật ký · Bìa sổ |
| 013 | [Trước](../giao-dien-2d-2026-12-20/sau/013-nhat-ky-ch1.webp) | [Sau](sau/013-nhat-ky-ch1.webp) | Bổ sung | Trang nhật ký · Trang 1 |
| 014 | [Trước](../giao-dien-2d-2026-12-20/sau/014-nhat-ky-ch2.webp) | [Sau](sau/014-nhat-ky-ch2.webp) | Bổ sung | Trang nhật ký · Trang 2 |
| 015 | [Trước](../giao-dien-2d-2026-12-20/sau/015-nhat-ky-ch3.webp) | [Sau](sau/015-nhat-ky-ch3.webp) | Bổ sung | Trang nhật ký · Trang 3 |
| 016 | [Trước](../giao-dien-2d-2026-12-20/sau/016-nhat-ky-ch4.webp) | [Sau](sau/016-nhat-ky-ch4.webp) | Bổ sung | Trang nhật ký · Trang 4 |
| 017 | [Trước](../giao-dien-2d-2026-12-20/sau/017-nhat-ky-outro.webp) | [Sau](sau/017-nhat-ky-outro.webp) | Bổ sung | Trang nhật ký · Trang cuối |
| 018 | [Trước](../giao-dien-2d-2026-12-20/sau/018-tap-xoay.webp) | [Sau](sau/018-tap-xoay.webp) | Có mã | Dòng nhiệm vụ và nút Sổ · Nhắc việc và bốn thao tác tập chơi |
| 019 | [Trước](../giao-dien-2d-2026-12-20/sau/019-tpp-tu-do.webp) | [Sau](sau/019-tpp-tu-do.webp) | Tự do | Dòng nhiệm vụ và nút Sổ · HUD đi tự do, danh sách thu gọn |
| 020 | [Trước](../giao-dien-2d-2026-12-20/sau/020-thoai-mo-dau.webp) | [Sau](sau/020-thoai-mo-dau.webp) | Có mã | Khung thoại, chân dung, lời Sổ · Thực tập sinh đeo kính |
| 021 | [Trước](../giao-dien-2d-2026-12-20/sau/021-thoai-nu.webp) | [Sau](sau/021-thoai-nu.webp) | Tự do | Khung thoại, chân dung, lời Sổ · Thực tập sinh tóc buộc cao |
| 022 | [Trước](../giao-dien-2d-2026-12-20/sau/022-loi-so.webp) | [Sau](sau/022-loi-so.webp) | Bổ sung | Khung thoại, chân dung, lời Sổ · Biểu tượng người kể là cuốn sổ |
| 023 | [Trước](../giao-dien-2d-2026-12-20/sau/023-hai-au-1.webp) | [Sau](sau/023-hai-au-1.webp) | Tự do | Hải âu và hỗ trợ · Gợi ý cấp 1 |
| 024 | [Trước](../giao-dien-2d-2026-12-20/sau/024-hai-au-2.webp) | [Sau](sau/024-hai-au-2.webp) | Tự do | Hải âu và hỗ trợ · Gợi ý cấp 2 |
| 025 | [Trước](../giao-dien-2d-2026-12-20/sau/025-tu-ho-tro.webp) | [Sau](sau/025-tu-ho-tro.webp) | Tự do | Hải âu và hỗ trợ · Nút nhờ hải âu sau nhiều lần sai |
| 026 | [Trước](../giao-dien-2d-2026-12-20/sau/026-thuong-the.webp) | [Sau](sau/026-thuong-the.webp) | Có mã | Phần thưởng · Nhận thẻ 1 và EXP |
| 027 | [Trước](../giao-dien-2d-2026-12-20/sau/027-ghi-xong.webp) | [Sau](sau/027-ghi-xong.webp) | Có mã | Phần thưởng · Ghi chép kèm thông báo |
| 028 | [Trước](../giao-dien-2d-2026-12-20/sau/028-so-khoa.webp) | [Sau](sau/028-so-khoa.webp) | Có mã | Sổ, khóa, trang, huy hiệu và lưới thẻ · Sổ chưa mở thẻ |
| 029 | [Trước](../giao-dien-2d-2026-12-20/sau/029-so-trang-1.webp) | [Sau](sau/029-so-trang-1.webp) | Có mã | Sổ, khóa, trang, huy hiệu và lưới thẻ · Hai số sáng và bốn thẻ |
| 030 | [Trước](../giao-dien-2d-2026-12-20/sau/030-so-du-the.webp) | [Sau](sau/030-so-du-the.webp) | Tự do | Sổ, khóa, trang, huy hiệu và lưới thẻ · Mẫu đủ 18 thẻ |
| 031 | [Trước](../giao-dien-2d-2026-12-20/sau/031-so-cuoi.webp) | [Sau](sau/031-so-cuoi.webp) | Tự do | Sổ, khóa, trang, huy hiệu và lưới thẻ · Cả hai trang đã cuộn xuống |
| 032 | [Trước](../giao-dien-2d-2026-12-20/sau/032-the-tu-do.webp) | [Sau](sau/032-the-tu-do.webp) | Tự do | Chi tiết thẻ và xuất ảnh · Thẻ 1 có nút lưu |
| 033 | [Trước](../giao-dien-2d-2026-12-20/sau/033-the-ghichu.webp) | [Sau](sau/033-the-ghichu.webp) | Tự do | Chi tiết thẻ và xuất ảnh · Thẻ 2 có dấu ghi chú |
| 034 | [Trước](../giao-dien-2d-2026-12-20/sau/034-the-ma.webp) | [Sau](sau/034-the-ma.webp) | Có mã | Chi tiết thẻ và xuất ảnh · Thẻ 1 ẩn chia sẻ trong lượt có mã |
| 035 | [Trước](../giao-dien-2d-2026-12-20/sau/035-xuat-the-2.webp) | [Sau](sau/035-xuat-the-2.webp) | Đối chiếu | Chi tiết thẻ và xuất ảnh · Bản xem trước của hàm vẽ thẻ 2 |
| 036 | [Trước](../giao-dien-2d-2026-12-20/sau/036-so-cai-dat.webp) | [Sau](sau/036-so-cai-dat.webp) | Tự do | Cài đặt trong Sổ · Chơi tự do |
| 037 | [Trước](../giao-dien-2d-2026-12-20/sau/037-co-chu-lon.webp) | [Sau](sau/037-co-chu-lon.webp) | Tự do | Cài đặt trong Sổ · Cỡ Rất lớn |
| 038 | [Trước](../giao-dien-2d-2026-12-20/sau/038-so-hai-trinh.webp) | [Sau](sau/038-so-hai-trinh.webp) | Có mã | Cài đặt trong Sổ · Lượt có mã |
| 039 | [Trước](../giao-dien-2d-2026-12-20/sau/039-chon-1bc.webp) | [Sau](sau/039-chon-1bc.webp) | Có mã | Chọn việc trước · Chọn 1B hoặc 1C |
| 040 | [Trước](../giao-dien-2d-2026-12-20/sau/040-chon-4bd.webp) | [Sau](sau/040-chon-4bd.webp) | Có mã | Chọn việc trước · Chọn 4B hoặc 4D |
| 041 | [Trước](../giao-dien-2d-2026-12-20/sau/041-xong-mo-dau.webp) | [Sau](sau/041-xong-mo-dau.webp) | Có mã | Kết màn · Sang chương đầu |
| 042 | [Trước](../giao-dien-2d-2026-12-20/sau/042-xong-chuong-1.webp) | [Sau](sau/042-xong-chuong-1.webp) | Có mã | Kết màn · Mở Trang 1 |
| 043 | [Trước](../giao-dien-2d-2026-12-20/sau/043-xong-chuong-2.webp) | [Sau](sau/043-xong-chuong-2.webp) | Có mã | Kết màn · Mở Trang 2 |
| 044 | [Trước](../giao-dien-2d-2026-12-20/sau/044-xong-chuong-3.webp) | [Sau](sau/044-xong-chuong-3.webp) | Có mã | Kết màn · Mở Trang 3 |
| 045 | [Trước](../giao-dien-2d-2026-12-20/sau/045-xong-chuong-4.webp) | [Sau](sau/045-xong-chuong-4.webp) | Có mã | Kết màn · Mở Trang 4 |

## Mở đầu

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 046 | [Trước](../giao-dien-2d-2026-12-20/sau/046-tu-kinh.webp) | [Sau](sau/046-tu-kinh.webp) | Có mã | Đèn pin và tủ kính · Chưa tìm được số |
| 047 | [Trước](../giao-dien-2d-2026-12-20/sau/047-soi-den.webp) | [Sau](sau/047-soi-den.webp) | Có mã | Đèn pin và tủ kính · Rê chuột lên tủ thứ ba, Sổ hiện số 1838 |
| 048 | [Trước](../giao-dien-2d-2026-12-20/sau/048-la-ban.webp) | [Sau](sau/048-la-ban.webp) | Có mã | La bàn đồng · Trước khi đặt |
| 049 | [Trước](../giao-dien-2d-2026-12-20/sau/049-la-ban-sai.webp) | [Sau](sau/049-la-ban-sai.webp) | Có mã | La bàn đồng · Phản hồi chọn sai |
| 050 | [Trước](../giao-dien-2d-2026-12-20/sau/050-la-ban-mo.webp) | [Sau](sau/050-la-ban-mo.webp) | Có mã | La bàn đồng · Đủ ba mảnh |
| 051 | [Trước](../giao-dien-2d-2026-12-20/sau/051-sa-ban-dang-len.webp) | [Sau](sau/051-sa-ban-dang-len.webp) | Có mã | Làm quen sa bàn · Mặt bàn bắt đầu tách |
| 052 | [Trước](../giao-dien-2d-2026-12-20/sau/052-sa-ban-tu-do.webp) | [Sau](sau/052-sa-ban-tu-do.webp) | Bổ sung | Làm quen sa bàn · Bảng kiểm trước khi thao tác |

## Chương 1

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 053 | [Trước](../giao-dien-2d-2026-12-20/sau/053-ghep-hai-do.webp) | [Sau](sau/053-ghep-hai-do.webp) | Có mã | Ghép hải đồ · Ba mảnh và ô nhận |
| 054 | [Trước](../giao-dien-2d-2026-12-20/sau/054-ghep-sai.webp) | [Sau](sau/054-ghep-sai.webp) | Có mã | Ghép hải đồ · Đường lệch, dấu sai và lời giải thích |
| 055 | [Trước](../giao-dien-2d-2026-12-20/sau/055-chon-luong.webp) | [Sau](sau/055-chon-luong.webp) | Có mã | Lái thuyền và tiếp tế · Đã dò độ sâu |
| 056 | [Trước](../giao-dien-2d-2026-12-20/sau/056-thuyen-mac-can.webp) | [Sau](sau/056-thuyen-mac-can.webp) | Có mã | Lái thuyền và tiếp tế · Mắc cạn, cho lùi |
| 057 | [Trước](../giao-dien-2d-2026-12-20/sau/057-tiep-te.webp) | [Sau](sau/057-tiep-te.webp) | Có mã | Lái thuyền và tiếp tế · Quyết định ghé cồn cát |
| 058 | [Trước](../giao-dien-2d-2026-12-20/sau/058-ghi-chep.webp) | [Sau](sau/058-ghi-chep.webp) | Có mã | Ghi chép phương Tây · Ghép hai trang ghi chép |
| 059 | [Trước](../giao-dien-2d-2026-12-20/sau/059-dao-tpp.webp) | [Sau](sau/059-dao-tpp.webp) | Tự do | Dẫn đường, hướng dẫn và danh sách · Góc mặc định có thoại |
| 060 | [Trước](../giao-dien-2d-2026-12-20/sau/060-tpp-danh-sach.webp) | [Sau](sau/060-tpp-danh-sach.webp) | Tự do | Dẫn đường, hướng dẫn và danh sách · Mở danh sách ở góc mặc định |
| 061 | [Trước](../giao-dien-2d-2026-12-20/sau/061-can-canh-1b.webp) | [Sau](sau/061-can-canh-1b.webp) | Có mã | Dẫn đường, hướng dẫn và danh sách · Hướng dẫn camera 3/4 |
| 062 | [Trước](../giao-dien-2d-2026-12-20/sau/062-danh-sach.webp) | [Sau](sau/062-danh-sach.webp) | Có mã | Dẫn đường, hướng dẫn và danh sách · Đồng hồ nước dâng và việc đã xong |
| 063 | [Trước](../giao-dien-2d-2026-12-20/sau/063-dat-mieu.webp) | [Sau](sau/063-dat-mieu.webp) | Có mã | Ghi chép tại chỗ · Trang ghi chép hiện vật |
| 064 | [Trước](../giao-dien-2d-2026-12-20/sau/064-khac-coc.webp) | [Sau](sau/064-khac-coc.webp) | Có mã | Khắc cọc · Chọn ô năm |
| 065 | [Trước](../giao-dien-2d-2026-12-20/sau/065-khac-sai.webp) | [Sau](sau/065-khac-sai.webp) | Có mã | Khắc cọc · Sai một ô |
| 066 | [Trước](../giao-dien-2d-2026-12-20/sau/066-khac-xong.webp) | [Sau](sau/066-khac-xong.webp) | Có mã | Khắc cọc · Hoàn thành và đọc giải thích |
| 067 | [Trước](../giao-dien-2d-2026-12-20/sau/067-dong-coc.webp) | [Sau](sau/067-dong-coc.webp) | Có mã | Đóng cọc · Bảng nện vồ lần đầu |
| 068 | [Trước](../giao-dien-2d-2026-12-20/sau/068-hau-qua.webp) | [Sau](sau/068-hau-qua.webp) | Có mã | Hậu quả và rời đảo · Chưa đủ cây |
| 069 | [Trước](../giao-dien-2d-2026-12-20/sau/069-tau-tranh-ran.webp) | [Sau](sau/069-tau-tranh-ran.webp) | Có mã | Hậu quả và rời đảo · Tàu tránh được rạn |
| 070 | [Trước](../giao-dien-2d-2026-12-20/sau/070-roi-dao.webp) | [Sau](sau/070-roi-dao.webp) | Có mã | Hậu quả và rời đảo · Thẻ trước khi trở về |
| 071 | [Trước](../giao-dien-2d-2026-12-20/sau/071-do-ran.webp) | [Sau](sau/071-do-ran.webp) | Có mã | Đo rạn · Trước lần chấm đầu |
| 072 | [Trước](../giao-dien-2d-2026-12-20/sau/072-do-truot.webp) | [Sau](sau/072-do-truot.webp) | Có mã | Đo rạn · Chấm trượt và chân dung |
| 073 | [Trước](../giao-dien-2d-2026-12-20/sau/073-toan-do.webp) | [Sau](sau/073-toan-do.webp) | Có mã | Toàn đồ · Ba nhãn trên bàn |

## Chương 2

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 074 | [Trước](../giao-dien-2d-2026-12-20/sau/074-chuong-2-ky-thuat-vien.webp) | [Sau](sau/074-chuong-2-ky-thuat-vien.webp) | Có mã | Ghim năm, dựng trạm · Lời dẫn Kỹ thuật viên |
| 075 | [Trước](../giao-dien-2d-2026-12-20/sau/075-ghim-moc.webp) | [Sau](sau/075-ghim-moc.webp) | Có mã | Ghim năm, dựng trạm · Bảng năm và mảnh |
| 076 | [Trước](../giao-dien-2d-2026-12-20/sau/076-ghim-sai.webp) | [Sau](sau/076-ghim-sai.webp) | Có mã | Ghim năm, dựng trạm · Ghim nhầm, xem các mảnh còn lại |
| 077 | [Trước](../giao-dien-2d-2026-12-20/sau/077-dem-bao-mat-cat.webp) | [Sau](sau/077-dem-bao-mat-cat.webp) | Có mã | Máy phát và điện đài · Bản tin 1 và mặt cắt |
| 078 | [Trước](../giao-dien-2d-2026-12-20/sau/078-dem-bao-tau-vao-cho-tru.webp) | [Sau](sau/078-dem-bao-tau-vao-cho-tru.webp) | Có mã | Máy phát và điện đài · Bản tin 2 |
| 079 | [Trước](../giao-dien-2d-2026-12-20/sau/079-bao-sai.webp) | [Sau](sau/079-bao-sai.webp) | Bổ sung | Máy phát và điện đài · Tra sai mã |
| 080 | [Trước](../giao-dien-2d-2026-12-20/sau/080-ban-tin-cuoi.webp) | [Sau](sau/080-ban-tin-cuoi.webp) | Có mã | Máy phát và điện đài · Đã phát đủ ba bản tin |
| 081 | [Trước](../giao-dien-2d-2026-12-20/sau/081-xep-hop.webp) | [Sau](sau/081-xep-hop.webp) | Có mã | Đóng hộp · Hộp trống |
| 082 | [Trước](../giao-dien-2d-2026-12-20/sau/082-chon-do.webp) | [Sau](sau/082-chon-do.webp) | Bổ sung | Đóng hộp · Đang chọn đèn |
| 083 | [Trước](../giao-dien-2d-2026-12-20/sau/083-hop-chong-nuoc.webp) | [Sau](sau/083-hop-chong-nuoc.webp) | Có mã | Đóng hộp · Bốn món chiếm năm ô |
| 084 | [Trước](../giao-dien-2d-2026-12-20/sau/084-khoi-phuc.webp) | [Sau](sau/084-khoi-phuc.webp) | Có mã | Khôi phục trạm · Lời kể trước phiên đối đáp |
| 085 | [Trước](../giao-dien-2d-2026-12-20/sau/085-tin-don.webp) | [Sau](sau/085-tin-don.webp) | Có mã | Bác tin đồn · Bộ giấy tờ đã xếp |
| 086 | [Trước](../giao-dien-2d-2026-12-20/sau/086-tin-don-dung.webp) | [Sau](sau/086-tin-don-dung.webp) | Có mã | Bác tin đồn · Phản bác có căn cứ |
| 087 | [Trước](../giao-dien-2d-2026-12-20/sau/087-thieu-giay.webp) | [Sau](sau/087-thieu-giay.webp) | Bổ sung | Bác tin đồn · Không có giấy phù hợp |
| 088 | [Trước](../giao-dien-2d-2026-12-20/sau/088-ke-lai.webp) | [Sau](sau/088-ke-lai.webp) | Bổ sung | Bác tin đồn · Lựa chọn yếu |
| 089 | [Trước](../giao-dien-2d-2026-12-20/sau/089-ch2-handover.webp) | [Sau](sau/089-ch2-handover.webp) | Có mã | Phim bàn giao · Câu đầu |
| 090 | [Trước](../giao-dien-2d-2026-12-20/sau/090-cuoi-ch2-handover.webp) | [Sau](sau/090-cuoi-ch2-handover.webp) | Có mã | Phim bàn giao · Dấu bàn giao |

## Chương 3

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 091 | [Trước](../giao-dien-2d-2026-12-20/sau/091-chuong-3-chuyen-vien.webp) | [Sau](sau/091-chuong-3-chuyen-vien.webp) | Có mã | Băng chuyền và kính lúp · Lời dẫn Văn khố |
| 092 | [Trước](../giao-dien-2d-2026-12-20/sau/092-bang-chuyen.webp) | [Sau](sau/092-bang-chuyen.webp) | Có mã | Băng chuyền và kính lúp · Công văn chưa soi |
| 093 | [Trước](../giao-dien-2d-2026-12-20/sau/093-soi-giay.webp) | [Sau](sau/093-soi-giay.webp) | Bổ sung | Băng chuyền và kính lúp · Rê kính trên giấy |
| 094 | [Trước](../giao-dien-2d-2026-12-20/sau/094-loai-nham.webp) | [Sau](sau/094-loai-nham.webp) | Bổ sung | Đóng dấu và đổi nhịp · Loại nhầm giấy |
| 095 | [Trước](../giao-dien-2d-2026-12-20/sau/095-chuyen-nhip.webp) | [Sau](sau/095-chuyen-nhip.webp) | Có mã | Đóng dấu và đổi nhịp · Chờ bắt đầu nhịp hai |
| 096 | [Trước](../giao-dien-2d-2026-12-20/sau/096-nhip-2.webp) | [Sau](sau/096-nhip-2.webp) | Có mã | Đóng dấu và đổi nhịp · Đợt nhanh |
| 097 | [Trước](../giao-dien-2d-2026-12-20/sau/097-dau-conveyor.webp) | [Sau](sau/097-dau-conveyor.webp) | Có mã | Đóng dấu và đổi nhịp · Dấu trên giấy |
| 098 | [Trước](../giao-dien-2d-2026-12-20/sau/098-dung-bia-can-canh.webp) | [Sau](sau/098-dung-bia-can-canh.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Nhãn bia và bệ |
| 099 | [Trước](../giao-dien-2d-2026-12-20/sau/099-sua-ho-so.webp) | [Sau](sau/099-sua-ho-so.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Chọn lý do sai |
| 100 | [Trước](../giao-dien-2d-2026-12-20/sau/100-dat-dau.webp) | [Sau](sau/100-dat-dau.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Đã đặt bia, chờ con dấu |
| 101 | [Trước](../giao-dien-2d-2026-12-20/sau/101-nen-bia.webp) | [Sau](sau/101-nen-bia.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Nện bia ba lần |
| 102 | [Trước](../giao-dien-2d-2026-12-20/sau/102-ho-so-1961.webp) | [Sau](sau/102-ho-so-1961.webp) | Có mã | Hồ sơ và lớp bản đồ · Bảng luật mới |
| 103 | [Trước](../giao-dien-2d-2026-12-20/sau/103-dau-records.webp) | [Sau](sau/103-dau-records.webp) | Có mã | Hồ sơ và lớp bản đồ · Công văn sau đóng dấu |
| 104 | [Trước](../giao-dien-2d-2026-12-20/sau/104-chong-lop.webp) | [Sau](sau/104-chong-lop.webp) | Có mã | Hồ sơ và lớp bản đồ · Ba lớp đã về cùng vị trí |
| 105 | [Trước](../giao-dien-2d-2026-12-20/sau/105-ch3-april1975.webp) | [Sau](sau/105-ch3-april1975.webp) | Có mã | Phim tháng 4 · Phụ đề trên sa bàn |
| 106 | [Trước](../giao-dien-2d-2026-12-20/sau/106-cuoi-ch3-april1975.webp) | [Sau](sau/106-cuoi-ch3-april1975.webp) | Có mã | Phim tháng 4 · Hết phim |
| 107 | [Trước](../giao-dien-2d-2026-12-20/sau/107-tuong-niem-1974.webp) | [Sau](sau/107-tuong-niem-1974.webp) | Có mã | Tưởng niệm 1974 · Khi chuyển từ phim |
| 108 | [Trước](../giao-dien-2d-2026-12-20/sau/108-kiem-tra-ch3.webp) | [Sau](sau/108-kiem-tra-ch3.webp) | Đối chiếu | Tưởng niệm 1974 · Kiểm tra “Bỏ qua” và phần thưởng |

## Chương 4

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 109 | [Trước](../giao-dien-2d-2026-12-20/sau/109-chuong-4-khao-sat-vien.webp) | [Sau](sau/109-chuong-4-khao-sat-vien.webp) | Có mã | Bản tin · Vai Khảo sát viên |
| 110 | [Trước](../giao-dien-2d-2026-12-20/sau/110-ch4-bulletin.webp) | [Sau](sau/110-ch4-bulletin.webp) | Có mã | Bản tin · Bản tin đang chạy |
| 111 | [Trước](../giao-dien-2d-2026-12-20/sau/111-cuoi-ch4-bulletin.webp) | [Sau](sau/111-cuoi-ch4-bulletin.webp) | Có mã | Bản tin · Kết thúc bản tin |
| 112 | [Trước](../giao-dien-2d-2026-12-20/sau/112-tuong-niem-1988.webp) | [Sau](sau/112-tuong-niem-1988.webp) | Có mã | Tưởng niệm 1988 · Vừa chuyển từ bản tin |
| 113 | [Trước](../giao-dien-2d-2026-12-20/sau/113-kiem-tra-ch4.webp) | [Sau](sau/113-kiem-tra-ch4.webp) | Đối chiếu | Tưởng niệm 1988 · Kiểm tra vùng nhận chuột của “Bỏ qua” |
| 114 | [Trước](../giao-dien-2d-2026-12-20/sau/114-dao-xanh-can-canh.webp) | [Sau](sau/114-dao-xanh-can-canh.webp) | Có mã | Phủ xanh và bàn số hóa · Các vòng sáng trên đảo |
| 115 | [Trước](../giao-dien-2d-2026-12-20/sau/115-quet-vo-tau.webp) | [Sau](sau/115-quet-vo-tau.webp) | Có mã | Phủ xanh và bàn số hóa · Kính quét và nút xoay |
| 116 | [Trước](../giao-dien-2d-2026-12-20/sau/116-sac-bang.webp) | [Sau](sau/116-sac-bang.webp) | Có mã | Phủ xanh và bàn số hóa · Bảy cuộn chưa mở |
| 117 | [Trước](../giao-dien-2d-2026-12-20/sau/117-mo-cuon.webp) | [Sau](sau/117-mo-cuon.webp) | Có mã | Phủ xanh và bàn số hóa · Đã mở ba cuộn |
| 118 | [Trước](../giao-dien-2d-2026-12-20/sau/118-tha-phao.webp) | [Sau](sau/118-tha-phao.webp) | Có mã | Thả phao và ứng phó giông · Chỉ dẫn vùng đầu |
| 119 | [Trước](../giao-dien-2d-2026-12-20/sau/119-phao-sai.webp) | [Sau](sau/119-phao-sai.webp) | Có mã | Thả phao và ứng phó giông · Thả trượt |
| 120 | [Trước](../giao-dien-2d-2026-12-20/sau/120-giong-loc.webp) | [Sau](sau/120-giong-loc.webp) | Có mã | Thả phao và ứng phó giông · Hai phương án khi có giông |
| 121 | [Trước](../giao-dien-2d-2026-12-20/sau/121-moc-phap-ly.webp) | [Sau](sau/121-moc-phap-ly.webp) | Có mã | Mốc pháp lý · Năm ô cần ghép |
| 122 | [Trước](../giao-dien-2d-2026-12-20/sau/122-dien-dan.webp) | [Sau](sau/122-dien-dan.webp) | Bổ sung | Diễn đàn Luật Biển · Mở vòng 1 khi còn thông báo nhận thẻ |
| 123 | [Trước](../giao-dien-2d-2026-12-20/sau/123-vong-dau.webp) | [Sau](sau/123-vong-dau.webp) | Bổ sung | Diễn đàn Luật Biển · Không còn thưởng |
| 124 | [Trước](../giao-dien-2d-2026-12-20/sau/124-lua-chon-sai.webp) | [Sau](sau/124-lua-chon-sai.webp) | Bổ sung | Diễn đàn Luật Biển · Lời giải thích đầy đủ |
| 125 | [Trước](../giao-dien-2d-2026-12-20/sau/125-dien-dan-lon.webp) | [Sau](sau/125-dien-dan-lon.webp) | Bổ sung | Diễn đàn Luật Biển · Cỡ Rất lớn |
| 126 | [Trước](../giao-dien-2d-2026-12-20/sau/126-dien-dan-sai.webp) | [Sau](sau/126-dien-dan-sai.webp) | Bổ sung | Diễn đàn Luật Biển · Chọn sai, thẻ bị đánh dấu |
| 127 | [Trước](../giao-dien-2d-2026-12-20/sau/127-het-gio.webp) | [Sau](sau/127-het-gio.webp) | Bổ sung | Diễn đàn Luật Biển · Hết giờ ở vòng 2, hải âu xuất hiện bên cạnh các thẻ |
| 128 | [Trước](../giao-dien-2d-2026-12-20/sau/128-dien-dan-bac-bo.webp) | [Sau](sau/128-dien-dan-bac-bo.webp) | Bổ sung | Diễn đàn Luật Biển · Bác bỏ thành công |

## Màn kết

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 129 | [Trước](../giao-dien-2d-2026-12-20/sau/129-thanh-truot.webp) | [Sau](sau/129-thanh-truot.webp) | Có mã | Thanh trượt thời gian · Đầu thanh |
| 130 | [Trước](../giao-dien-2d-2026-12-20/sau/130-ket-thanh-truot-cuoi.webp) | [Sau](sau/130-ket-thanh-truot-cuoi.webp) | Có mã | Thanh trượt thời gian · Đã tới năm cuối |
| 131 | [Trước](../giao-dien-2d-2026-12-20/sau/131-the-can-cuoc.webp) | [Sau](sau/131-the-can-cuoc.webp) | Có mã | Thẻ Căn Cước Hải Trình · Mẫu đã mở 18 thẻ, mã QA20 |
| 132 | [Trước](../giao-dien-2d-2026-12-20/sau/132-cam-ket-tu-do.webp) | [Sau](sau/132-cam-ket-tu-do.webp) | Tự do | Cam kết · Chơi tự do |
| 133 | [Trước](../giao-dien-2d-2026-12-20/sau/133-cam-ket-ma.webp) | [Sau](sau/133-cam-ket-ma.webp) | Có mã | Cam kết · Chơi có mã |
| 134 | [Trước](../giao-dien-2d-2026-12-20/sau/134-ket-tu-do.webp) | [Sau](sau/134-ket-tu-do.webp) | Tự do | Cảm ơn và đồng bộ · Hai mục tùy chọn |
| 135 | [Trước](../giao-dien-2d-2026-12-20/sau/135-ket-ma.webp) | [Sau](sau/135-ket-ma.webp) | Có mã | Cảm ơn và đồng bộ · Thông báo lưu cục bộ |
| 136 | [Trước](../giao-dien-2d-2026-12-20/sau/136-kho.webp) | [Sau](sau/136-kho.webp) | Tự do | Kho Tư Liệu Thật · Kệ tư liệu |
| 137 | [Trước](../giao-dien-2d-2026-12-20/sau/137-giam-dinh.webp) | [Sau](sau/137-giam-dinh.webp) | Tự do | Góc Giám Định Sử Học · Lựa chọn |
| 138 | [Trước](../giao-dien-2d-2026-12-20/sau/138-giam-dinh-sai.webp) | [Sau](sau/138-giam-dinh-sai.webp) | Tự do | Góc Giám Định Sử Học · Giải thích khi sai |
| 139 | [Trước](../giao-dien-2d-2026-12-20/sau/139-giam-dinh-dung.webp) | [Sau](sau/139-giam-dinh-dung.webp) | Tự do | Góc Giám Định Sử Học · Giải thích khi đúng |
| 140 | [Trước](../giao-dien-2d-2026-12-20/sau/140-diem-giam-dinh.webp) | [Sau](sau/140-diem-giam-dinh.webp) | Tự do | Góc Giám Định Sử Học · Điểm cuối bộ tám thẻ |
