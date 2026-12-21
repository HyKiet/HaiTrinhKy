# Hải Trình Ký · Ảnh trước và sau khi đổi giao diện · 20/12/2026

[Đọc báo cáo và tra tệp nguồn](../../ui-audit-2026-12-20.md). Có 140 cặp ảnh đối chiếu sáu màn theo nhóm giao diện. Mỗi hàng dùng chung một số ảnh cho hai bản. [Kết quả kiểm tra và giới hạn](../../ui-giao-dien-2d-2026-12-20.md).

Bản gốc `4dae32f` và giao diện `499fe40`, Chrome trên Windows, máy chủ Vite tại `http://localhost:5173`. Các lượt thử dùng hồ sơ trình duyệt riêng và mã giả, không dùng dữ liệu người chơi. Ảnh chụp có nhãn DEV của bản phát triển. Thư mục này nằm ngoài gói game.

- **Có mã** dùng luồng `?code=PLAYTEST1&camera=34` xuyên sáu màn. Bản chụp mở rộng dựa trên `scripts/play-test.mjs`, thêm thời gian đọc và điểm chụp, phát đủ ba bản tin bằng nút và kéo thanh năm đến 2026. Như bài thử gốc, có tự chuyển thoại, mô phỏng trạng thái xoay và chấm tọa độ qua store, bấm nhãn thay kéo ở 3B, xoay bằng nút ở 4D. Công cụ thử tạm nới nhịp qua store khi nện cọc và bia. Không suy ra chế độ Thư thả khả dụng qua giao diện có mã.
- **Tự do** dùng lượt không mã. Thử cả 1B mặc định, chọn hồ sơ, cài đặt, chơi tiếp và các mục sau kết. Dùng tiến độ mẫu qua công cụ phát triển để vào nhanh đảo, mở các trang, thẻ và kiểm tra cuộn. Điểm của các lượt này không dùng để so sánh.
- **Bổ sung** dùng trạng thái theo màn để giữ lời thoại, chờ hết giờ, thử cỡ chữ và các nhánh sai. **Đối chiếu** mở riêng hai trang tưởng niệm và kiểm tra phần tử nhận chuột, hoặc xem đầu ra hàm vẽ thẻ. Ảnh 035 là bản xem trước WebP từ canvas 1080×1350 của game, bản lưu trong game là PNG. 139 ảnh còn lại trong mỗi bộ chụp trực tiếp khung nhìn 1280×720.
- Để xem lại, chạy `npm run dev`, mở URL gốc hoặc thêm `?scene=ch1&nodiary` (đổi thành intro, ch2, ch3, ch4, outro), chọn Tab để mở Sổ. Bỏ `nodiary` trên hồ sơ mới để xem trang dẫn. Chọn `&camera=34` khi cần đối chiếu góc cao 1B. Dùng `?code=PLAYTEST1` trên máy thử không nối dữ liệu thật để đối chiếu giới hạn phiên.

Các lượt chụp độc lập có thể khác về điểm, thời gian, hiệu ứng chuyển cảnh và vị trí 3D. Ở bộ sau, các ảnh 025, 056–058, 075–076, 121 và 127 được chụp lại sau khi chỉnh chỗ cho nút thử lại, hàng mảnh ghép và gợi ý hải âu. Dùng lại thao tác trong kịch bản chính với lối tắt chọn màn hoặc hoạt động, nên số liệu tiến độ ở những ảnh này có thể khác các ảnh liền kề.

## Vào game

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 001 | [Trước](truoc/001-bia.webp) | [Sau](sau/001-bia.webp) | Tự do | Bìa, menu mới · Bản tự do chưa có tiến độ |
| 002 | [Trước](truoc/002-man-vao-game.webp) | [Sau](sau/002-man-vao-game.webp) | Có mã | Bìa, menu mới · Bản có mã thử PLAYTEST1 |
| 003 | [Trước](truoc/003-cai-dat.webp) | [Sau](sau/003-cai-dat.webp) | Tự do | Cài đặt nhanh · Năm điều khiển tại bìa |
| 004 | [Trước](truoc/004-nhap-ma.webp) | [Sau](sau/004-nhap-ma.webp) | Tự do | Mã người chơi · Ô mã trống |
| 005 | [Trước](truoc/005-ma-sai.webp) | [Sau](sau/005-ma-sai.webp) | Tự do | Mã người chơi · Lỗi định dạng |
| 006 | [Trước](truoc/006-chon-nhan-vat.webp) | [Sau](sau/006-chon-nhan-vat.webp) | Tự do | Hồ sơ · Ba nhân vật và tùy chọn Thư thả |
| 007 | [Trước](truoc/007-ho-so-ma.webp) | [Sau](sau/007-ho-so-ma.webp) | Có mã | Hồ sơ · Hồ sơ có mã, không có Thư thả |
| 008 | [Trước](truoc/008-choi-tiep.webp) | [Sau](sau/008-choi-tiep.webp) | Tự do | Tiếp tục và xác nhận xóa · Hồ sơ đang dở |
| 009 | [Trước](truoc/009-choi-lai.webp) | [Sau](sau/009-choi-lai.webp) | Tự do | Tiếp tục và xác nhận xóa · Xác nhận trước khi xóa, chưa xóa |
| 010 | [Trước](truoc/010-lat-bia.webp) | [Sau](sau/010-lat-bia.webp) | Tự do | Chuyển cảnh · Ánh sáng từ bìa |
| 011 | [Trước](truoc/011-chuyen-canh.webp) | [Sau](sau/011-chuyen-canh.webp) | Có mã | Chuyển cảnh · Tên màn trước khi vào |

## Thành phần xuyên suốt

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 012 | [Trước](truoc/012-nhat-ky-intro.webp) | [Sau](sau/012-nhat-ky-intro.webp) | Bổ sung | Trang nhật ký · Bìa sổ |
| 013 | [Trước](truoc/013-nhat-ky-ch1.webp) | [Sau](sau/013-nhat-ky-ch1.webp) | Bổ sung | Trang nhật ký · Trang 1 |
| 014 | [Trước](truoc/014-nhat-ky-ch2.webp) | [Sau](sau/014-nhat-ky-ch2.webp) | Bổ sung | Trang nhật ký · Trang 2 |
| 015 | [Trước](truoc/015-nhat-ky-ch3.webp) | [Sau](sau/015-nhat-ky-ch3.webp) | Bổ sung | Trang nhật ký · Trang 3 |
| 016 | [Trước](truoc/016-nhat-ky-ch4.webp) | [Sau](sau/016-nhat-ky-ch4.webp) | Bổ sung | Trang nhật ký · Trang 4 |
| 017 | [Trước](truoc/017-nhat-ky-outro.webp) | [Sau](sau/017-nhat-ky-outro.webp) | Bổ sung | Trang nhật ký · Trang cuối |
| 018 | [Trước](truoc/018-tap-xoay.webp) | [Sau](sau/018-tap-xoay.webp) | Có mã | Dòng nhiệm vụ và nút Sổ · Nhắc việc và bốn thao tác tập chơi |
| 019 | [Trước](truoc/019-tpp-tu-do.webp) | [Sau](sau/019-tpp-tu-do.webp) | Tự do | Dòng nhiệm vụ và nút Sổ · HUD đi tự do, danh sách thu gọn |
| 020 | [Trước](truoc/020-thoai-mo-dau.webp) | [Sau](sau/020-thoai-mo-dau.webp) | Có mã | Khung thoại, chân dung, lời Sổ · Thực tập sinh đeo kính |
| 021 | [Trước](truoc/021-thoai-nu.webp) | [Sau](sau/021-thoai-nu.webp) | Tự do | Khung thoại, chân dung, lời Sổ · Thực tập sinh tóc buộc cao |
| 022 | [Trước](truoc/022-loi-so.webp) | [Sau](sau/022-loi-so.webp) | Bổ sung | Khung thoại, chân dung, lời Sổ · Biểu tượng người kể là cuốn sổ |
| 023 | [Trước](truoc/023-hai-au-1.webp) | [Sau](sau/023-hai-au-1.webp) | Tự do | Hải âu và hỗ trợ · Gợi ý cấp 1 |
| 024 | [Trước](truoc/024-hai-au-2.webp) | [Sau](sau/024-hai-au-2.webp) | Tự do | Hải âu và hỗ trợ · Gợi ý cấp 2 |
| 025 | [Trước](truoc/025-tu-ho-tro.webp) | [Sau](sau/025-tu-ho-tro.webp) | Tự do | Hải âu và hỗ trợ · Nút nhờ hải âu sau nhiều lần sai |
| 026 | [Trước](truoc/026-thuong-the.webp) | [Sau](sau/026-thuong-the.webp) | Có mã | Phần thưởng · Nhận thẻ 1 và EXP |
| 027 | [Trước](truoc/027-ghi-xong.webp) | [Sau](sau/027-ghi-xong.webp) | Có mã | Phần thưởng · Ghi chép kèm thông báo |
| 028 | [Trước](truoc/028-so-khoa.webp) | [Sau](sau/028-so-khoa.webp) | Có mã | Sổ, khóa, trang, huy hiệu và lưới thẻ · Sổ chưa mở thẻ |
| 029 | [Trước](truoc/029-so-trang-1.webp) | [Sau](sau/029-so-trang-1.webp) | Có mã | Sổ, khóa, trang, huy hiệu và lưới thẻ · Hai số sáng và bốn thẻ |
| 030 | [Trước](truoc/030-so-du-the.webp) | [Sau](sau/030-so-du-the.webp) | Tự do | Sổ, khóa, trang, huy hiệu và lưới thẻ · Mẫu đủ 18 thẻ |
| 031 | [Trước](truoc/031-so-cuoi.webp) | [Sau](sau/031-so-cuoi.webp) | Tự do | Sổ, khóa, trang, huy hiệu và lưới thẻ · Cả hai trang đã cuộn xuống |
| 032 | [Trước](truoc/032-the-tu-do.webp) | [Sau](sau/032-the-tu-do.webp) | Tự do | Chi tiết thẻ và xuất ảnh · Thẻ 1 có nút lưu |
| 033 | [Trước](truoc/033-the-ghichu.webp) | [Sau](sau/033-the-ghichu.webp) | Tự do | Chi tiết thẻ và xuất ảnh · Thẻ 2 có dấu ghi chú |
| 034 | [Trước](truoc/034-the-ma.webp) | [Sau](sau/034-the-ma.webp) | Có mã | Chi tiết thẻ và xuất ảnh · Thẻ 1 ẩn chia sẻ trong lượt có mã |
| 035 | [Trước](truoc/035-xuat-the-2.webp) | [Sau](sau/035-xuat-the-2.webp) | Đối chiếu | Chi tiết thẻ và xuất ảnh · Bản xem trước của hàm vẽ thẻ 2 |
| 036 | [Trước](truoc/036-so-cai-dat.webp) | [Sau](sau/036-so-cai-dat.webp) | Tự do | Cài đặt trong Sổ · Chơi tự do |
| 037 | [Trước](truoc/037-co-chu-lon.webp) | [Sau](sau/037-co-chu-lon.webp) | Tự do | Cài đặt trong Sổ · Cỡ Rất lớn |
| 038 | [Trước](truoc/038-so-hai-trinh.webp) | [Sau](sau/038-so-hai-trinh.webp) | Có mã | Cài đặt trong Sổ · Lượt có mã |
| 039 | [Trước](truoc/039-chon-1bc.webp) | [Sau](sau/039-chon-1bc.webp) | Có mã | Chọn việc trước · Chọn 1B hoặc 1C |
| 040 | [Trước](truoc/040-chon-4bd.webp) | [Sau](sau/040-chon-4bd.webp) | Có mã | Chọn việc trước · Chọn 4B hoặc 4D |
| 041 | [Trước](truoc/041-xong-mo-dau.webp) | [Sau](sau/041-xong-mo-dau.webp) | Có mã | Kết màn · Sang chương đầu |
| 042 | [Trước](truoc/042-xong-chuong-1.webp) | [Sau](sau/042-xong-chuong-1.webp) | Có mã | Kết màn · Mở Trang 1 |
| 043 | [Trước](truoc/043-xong-chuong-2.webp) | [Sau](sau/043-xong-chuong-2.webp) | Có mã | Kết màn · Mở Trang 2 |
| 044 | [Trước](truoc/044-xong-chuong-3.webp) | [Sau](sau/044-xong-chuong-3.webp) | Có mã | Kết màn · Mở Trang 3 |
| 045 | [Trước](truoc/045-xong-chuong-4.webp) | [Sau](sau/045-xong-chuong-4.webp) | Có mã | Kết màn · Mở Trang 4 |

## Mở đầu

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 046 | [Trước](truoc/046-tu-kinh.webp) | [Sau](sau/046-tu-kinh.webp) | Có mã | Đèn pin và tủ kính · Chưa tìm được số |
| 047 | [Trước](truoc/047-soi-den.webp) | [Sau](sau/047-soi-den.webp) | Tự do | Đèn pin và tủ kính · Đèn dừng trên tủ giữa |
| 048 | [Trước](truoc/048-la-ban.webp) | [Sau](sau/048-la-ban.webp) | Có mã | La bàn đồng · Trước khi đặt |
| 049 | [Trước](truoc/049-la-ban-sai.webp) | [Sau](sau/049-la-ban-sai.webp) | Có mã | La bàn đồng · Phản hồi chọn sai |
| 050 | [Trước](truoc/050-la-ban-mo.webp) | [Sau](sau/050-la-ban-mo.webp) | Có mã | La bàn đồng · Đủ ba mảnh |
| 051 | [Trước](truoc/051-sa-ban-dang-len.webp) | [Sau](sau/051-sa-ban-dang-len.webp) | Có mã | Làm quen sa bàn · Mặt bàn bắt đầu tách |
| 052 | [Trước](truoc/052-sa-ban-tu-do.webp) | [Sau](sau/052-sa-ban-tu-do.webp) | Bổ sung | Làm quen sa bàn · Bảng kiểm trước khi thao tác |

## Chương 1

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 053 | [Trước](truoc/053-ghep-hai-do.webp) | [Sau](sau/053-ghep-hai-do.webp) | Có mã | Ghép hải đồ · Ba mảnh và ô nhận |
| 054 | [Trước](truoc/054-ghep-sai.webp) | [Sau](sau/054-ghep-sai.webp) | Có mã | Ghép hải đồ · Đường lệch, dấu sai và lời giải thích |
| 055 | [Trước](truoc/055-chon-luong.webp) | [Sau](sau/055-chon-luong.webp) | Có mã | Lái thuyền và tiếp tế · Đã dò độ sâu |
| 056 | [Trước](truoc/056-thuyen-mac-can.webp) | [Sau](sau/056-thuyen-mac-can.webp) | Có mã | Lái thuyền và tiếp tế · Mắc cạn, cho lùi |
| 057 | [Trước](truoc/057-tiep-te.webp) | [Sau](sau/057-tiep-te.webp) | Có mã | Lái thuyền và tiếp tế · Quyết định ghé cồn cát |
| 058 | [Trước](truoc/058-ghi-chep.webp) | [Sau](sau/058-ghi-chep.webp) | Có mã | Ghi chép phương Tây · Ghép hai trang ghi chép |
| 059 | [Trước](truoc/059-dao-tpp.webp) | [Sau](sau/059-dao-tpp.webp) | Tự do | Dẫn đường, hướng dẫn và danh sách · Góc mặc định có thoại |
| 060 | [Trước](truoc/060-tpp-danh-sach.webp) | [Sau](sau/060-tpp-danh-sach.webp) | Tự do | Dẫn đường, hướng dẫn và danh sách · Mở danh sách ở góc mặc định |
| 061 | [Trước](truoc/061-can-canh-1b.webp) | [Sau](sau/061-can-canh-1b.webp) | Có mã | Dẫn đường, hướng dẫn và danh sách · Hướng dẫn camera 3/4 |
| 062 | [Trước](truoc/062-danh-sach.webp) | [Sau](sau/062-danh-sach.webp) | Có mã | Dẫn đường, hướng dẫn và danh sách · Đồng hồ nước dâng và việc đã xong |
| 063 | [Trước](truoc/063-dat-mieu.webp) | [Sau](sau/063-dat-mieu.webp) | Có mã | Ghi chép tại chỗ · Trang ghi chép hiện vật |
| 064 | [Trước](truoc/064-khac-coc.webp) | [Sau](sau/064-khac-coc.webp) | Có mã | Khắc cọc · Chọn ô năm |
| 065 | [Trước](truoc/065-khac-sai.webp) | [Sau](sau/065-khac-sai.webp) | Có mã | Khắc cọc · Sai một ô |
| 066 | [Trước](truoc/066-khac-xong.webp) | [Sau](sau/066-khac-xong.webp) | Có mã | Khắc cọc · Hoàn thành và đọc giải thích |
| 067 | [Trước](truoc/067-dong-coc.webp) | [Sau](sau/067-dong-coc.webp) | Có mã | Đóng cọc · Bảng nện vồ lần đầu |
| 068 | [Trước](truoc/068-hau-qua.webp) | [Sau](sau/068-hau-qua.webp) | Có mã | Hậu quả và rời đảo · Chưa đủ cây |
| 069 | [Trước](truoc/069-tau-tranh-ran.webp) | [Sau](sau/069-tau-tranh-ran.webp) | Có mã | Hậu quả và rời đảo · Tàu tránh được rạn |
| 070 | [Trước](truoc/070-roi-dao.webp) | [Sau](sau/070-roi-dao.webp) | Có mã | Hậu quả và rời đảo · Thẻ trước khi trở về |
| 071 | [Trước](truoc/071-do-ran.webp) | [Sau](sau/071-do-ran.webp) | Có mã | Đo rạn · Trước lần chấm đầu |
| 072 | [Trước](truoc/072-do-truot.webp) | [Sau](sau/072-do-truot.webp) | Có mã | Đo rạn · Chấm trượt và chân dung |
| 073 | [Trước](truoc/073-toan-do.webp) | [Sau](sau/073-toan-do.webp) | Có mã | Toàn đồ · Ba nhãn trên bàn |

## Chương 2

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 074 | [Trước](truoc/074-chuong-2-ky-thuat-vien.webp) | [Sau](sau/074-chuong-2-ky-thuat-vien.webp) | Có mã | Ghim năm, dựng trạm · Lời dẫn Kỹ thuật viên |
| 075 | [Trước](truoc/075-ghim-moc.webp) | [Sau](sau/075-ghim-moc.webp) | Có mã | Ghim năm, dựng trạm · Bảng năm và mảnh |
| 076 | [Trước](truoc/076-ghim-sai.webp) | [Sau](sau/076-ghim-sai.webp) | Có mã | Ghim năm, dựng trạm · Ghim nhầm, xem đủ mảnh ở bản sau |
| 077 | [Trước](truoc/077-dem-bao-mat-cat.webp) | [Sau](sau/077-dem-bao-mat-cat.webp) | Có mã | Máy phát và điện đài · Bản tin 1 và mặt cắt |
| 078 | [Trước](truoc/078-dem-bao-tau-vao-cho-tru.webp) | [Sau](sau/078-dem-bao-tau-vao-cho-tru.webp) | Có mã | Máy phát và điện đài · Bản tin 2 |
| 079 | [Trước](truoc/079-bao-sai.webp) | [Sau](sau/079-bao-sai.webp) | Bổ sung | Máy phát và điện đài · Tra sai mã |
| 080 | [Trước](truoc/080-ban-tin-cuoi.webp) | [Sau](sau/080-ban-tin-cuoi.webp) | Có mã | Máy phát và điện đài · Đã phát đủ ba bản tin |
| 081 | [Trước](truoc/081-xep-hop.webp) | [Sau](sau/081-xep-hop.webp) | Có mã | Đóng hộp · Hộp trống |
| 082 | [Trước](truoc/082-chon-do.webp) | [Sau](sau/082-chon-do.webp) | Bổ sung | Đóng hộp · Đang chọn đèn |
| 083 | [Trước](truoc/083-hop-chong-nuoc.webp) | [Sau](sau/083-hop-chong-nuoc.webp) | Có mã | Đóng hộp · Bốn món chiếm năm ô |
| 084 | [Trước](truoc/084-khoi-phuc.webp) | [Sau](sau/084-khoi-phuc.webp) | Có mã | Khôi phục trạm · Lời kể trước phiên đối đáp |
| 085 | [Trước](truoc/085-tin-don.webp) | [Sau](sau/085-tin-don.webp) | Có mã | Bác tin đồn · Bộ giấy tờ đã xếp |
| 086 | [Trước](truoc/086-tin-don-dung.webp) | [Sau](sau/086-tin-don-dung.webp) | Có mã | Bác tin đồn · Phản bác có căn cứ |
| 087 | [Trước](truoc/087-thieu-giay.webp) | [Sau](sau/087-thieu-giay.webp) | Bổ sung | Bác tin đồn · Không có giấy phù hợp |
| 088 | [Trước](truoc/088-ke-lai.webp) | [Sau](sau/088-ke-lai.webp) | Bổ sung | Bác tin đồn · Lựa chọn yếu |
| 089 | [Trước](truoc/089-ch2-handover.webp) | [Sau](sau/089-ch2-handover.webp) | Có mã | Phim bàn giao · Câu đầu |
| 090 | [Trước](truoc/090-cuoi-ch2-handover.webp) | [Sau](sau/090-cuoi-ch2-handover.webp) | Có mã | Phim bàn giao · Dấu bàn giao |

## Chương 3

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 091 | [Trước](truoc/091-chuong-3-chuyen-vien.webp) | [Sau](sau/091-chuong-3-chuyen-vien.webp) | Có mã | Băng chuyền và kính lúp · Lời dẫn Văn khố |
| 092 | [Trước](truoc/092-bang-chuyen.webp) | [Sau](sau/092-bang-chuyen.webp) | Có mã | Băng chuyền và kính lúp · Công văn chưa soi |
| 093 | [Trước](truoc/093-soi-giay.webp) | [Sau](sau/093-soi-giay.webp) | Bổ sung | Băng chuyền và kính lúp · Rê kính trên giấy |
| 094 | [Trước](truoc/094-loai-nham.webp) | [Sau](sau/094-loai-nham.webp) | Bổ sung | Đóng dấu và đổi nhịp · Loại nhầm giấy |
| 095 | [Trước](truoc/095-chuyen-nhip.webp) | [Sau](sau/095-chuyen-nhip.webp) | Có mã | Đóng dấu và đổi nhịp · Chờ bắt đầu nhịp hai |
| 096 | [Trước](truoc/096-nhip-2.webp) | [Sau](sau/096-nhip-2.webp) | Có mã | Đóng dấu và đổi nhịp · Đợt nhanh |
| 097 | [Trước](truoc/097-dau-conveyor.webp) | [Sau](sau/097-dau-conveyor.webp) | Có mã | Đóng dấu và đổi nhịp · Dấu trên giấy |
| 098 | [Trước](truoc/098-dung-bia-can-canh.webp) | [Sau](sau/098-dung-bia-can-canh.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Nhãn bia và bệ |
| 099 | [Trước](truoc/099-sua-ho-so.webp) | [Sau](sau/099-sua-ho-so.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Chọn lý do sai |
| 100 | [Trước](truoc/100-dat-dau.webp) | [Sau](sau/100-dat-dau.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Đã đặt bia, chờ con dấu |
| 101 | [Trước](truoc/101-nen-bia.webp) | [Sau](sau/101-nen-bia.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Nện bia ba lần |
| 102 | [Trước](truoc/102-ho-so-1961.webp) | [Sau](sau/102-ho-so-1961.webp) | Có mã | Hồ sơ và lớp bản đồ · Bảng luật mới |
| 103 | [Trước](truoc/103-dau-records.webp) | [Sau](sau/103-dau-records.webp) | Có mã | Hồ sơ và lớp bản đồ · Công văn sau đóng dấu |
| 104 | [Trước](truoc/104-chong-lop.webp) | [Sau](sau/104-chong-lop.webp) | Có mã | Hồ sơ và lớp bản đồ · Ba lớp đã về cùng vị trí |
| 105 | [Trước](truoc/105-ch3-april1975.webp) | [Sau](sau/105-ch3-april1975.webp) | Có mã | Phim tháng 4 · Phụ đề trên sa bàn |
| 106 | [Trước](truoc/106-cuoi-ch3-april1975.webp) | [Sau](sau/106-cuoi-ch3-april1975.webp) | Có mã | Phim tháng 4 · Hết phim |
| 107 | [Trước](truoc/107-tuong-niem-1974.webp) | [Sau](sau/107-tuong-niem-1974.webp) | Có mã | Tưởng niệm 1974 · Khi chuyển từ phim |
| 108 | [Trước](truoc/108-kiem-tra-ch3.webp) | [Sau](sau/108-kiem-tra-ch3.webp) | Đối chiếu | Tưởng niệm 1974 · Kiểm tra “Bỏ qua” và phần thưởng |

## Chương 4

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 109 | [Trước](truoc/109-chuong-4-khao-sat-vien.webp) | [Sau](sau/109-chuong-4-khao-sat-vien.webp) | Có mã | Bản tin · Vai Khảo sát viên |
| 110 | [Trước](truoc/110-ch4-bulletin.webp) | [Sau](sau/110-ch4-bulletin.webp) | Có mã | Bản tin · Bản tin đang chạy |
| 111 | [Trước](truoc/111-cuoi-ch4-bulletin.webp) | [Sau](sau/111-cuoi-ch4-bulletin.webp) | Có mã | Bản tin · Kết thúc bản tin |
| 112 | [Trước](truoc/112-tuong-niem-1988.webp) | [Sau](sau/112-tuong-niem-1988.webp) | Có mã | Tưởng niệm 1988 · Vừa chuyển từ bản tin |
| 113 | [Trước](truoc/113-kiem-tra-ch4.webp) | [Sau](sau/113-kiem-tra-ch4.webp) | Đối chiếu | Tưởng niệm 1988 · Kiểm tra vùng nhận chuột của “Bỏ qua” |
| 114 | [Trước](truoc/114-dao-xanh-can-canh.webp) | [Sau](sau/114-dao-xanh-can-canh.webp) | Có mã | Phủ xanh và bàn số hóa · Các vòng sáng trên đảo |
| 115 | [Trước](truoc/115-quet-vo-tau.webp) | [Sau](sau/115-quet-vo-tau.webp) | Có mã | Phủ xanh và bàn số hóa · Kính quét và nút xoay |
| 116 | [Trước](truoc/116-sac-bang.webp) | [Sau](sau/116-sac-bang.webp) | Có mã | Phủ xanh và bàn số hóa · Bảy cuộn chưa mở |
| 117 | [Trước](truoc/117-mo-cuon.webp) | [Sau](sau/117-mo-cuon.webp) | Có mã | Phủ xanh và bàn số hóa · Đã mở ba cuộn |
| 118 | [Trước](truoc/118-tha-phao.webp) | [Sau](sau/118-tha-phao.webp) | Có mã | Thả phao và ứng phó giông · Chỉ dẫn vùng đầu |
| 119 | [Trước](truoc/119-phao-sai.webp) | [Sau](sau/119-phao-sai.webp) | Có mã | Thả phao và ứng phó giông · Thả trượt |
| 120 | [Trước](truoc/120-giong-loc.webp) | [Sau](sau/120-giong-loc.webp) | Có mã | Thả phao và ứng phó giông · Hai phương án khi có giông |
| 121 | [Trước](truoc/121-moc-phap-ly.webp) | [Sau](sau/121-moc-phap-ly.webp) | Có mã | Mốc pháp lý · Năm ô cần ghép |
| 122 | [Trước](truoc/122-dien-dan.webp) | [Sau](sau/122-dien-dan.webp) | Có mã | Diễn đàn Luật Biển · Vào vòng cùng ba thông báo |
| 123 | [Trước](truoc/123-vong-dau.webp) | [Sau](sau/123-vong-dau.webp) | Bổ sung | Diễn đàn Luật Biển · Không còn thưởng |
| 124 | [Trước](truoc/124-lua-chon-sai.webp) | [Sau](sau/124-lua-chon-sai.webp) | Bổ sung | Diễn đàn Luật Biển · Lời giải thích đầy đủ |
| 125 | [Trước](truoc/125-dien-dan-lon.webp) | [Sau](sau/125-dien-dan-lon.webp) | Bổ sung | Diễn đàn Luật Biển · Cỡ Rất lớn |
| 126 | [Trước](truoc/126-dien-dan-sai.webp) | [Sau](sau/126-dien-dan-sai.webp) | Có mã | Diễn đàn Luật Biển · Sai khi còn thưởng |
| 127 | [Trước](truoc/127-het-gio.webp) | [Sau](sau/127-het-gio.webp) | Bổ sung | Diễn đàn Luật Biển · Quá giờ, hải âu xuất hiện bên cạnh các thẻ |
| 128 | [Trước](truoc/128-dien-dan-bac-bo.webp) | [Sau](sau/128-dien-dan-bac-bo.webp) | Có mã | Diễn đàn Luật Biển · Bác bỏ thành công |

## Màn kết

| Ảnh | Trước | Sau | Lượt | Nội dung |
|---|---|---|---|---|
| 129 | [Trước](truoc/129-thanh-truot.webp) | [Sau](sau/129-thanh-truot.webp) | Có mã | Thanh trượt thời gian · Đầu thanh |
| 130 | [Trước](truoc/130-ket-thanh-truot-cuoi.webp) | [Sau](sau/130-ket-thanh-truot-cuoi.webp) | Có mã | Thanh trượt thời gian · Đã tới năm cuối |
| 131 | [Trước](truoc/131-the-can-cuoc.webp) | [Sau](sau/131-the-can-cuoc.webp) | Có mã | Thẻ Căn Cước Hải Trình · Thẻ cuối lượt đầy đủ |
| 132 | [Trước](truoc/132-cam-ket-tu-do.webp) | [Sau](sau/132-cam-ket-tu-do.webp) | Tự do | Cam kết · Chơi tự do |
| 133 | [Trước](truoc/133-cam-ket-ma.webp) | [Sau](sau/133-cam-ket-ma.webp) | Có mã | Cam kết · Chơi có mã |
| 134 | [Trước](truoc/134-ket-tu-do.webp) | [Sau](sau/134-ket-tu-do.webp) | Tự do | Cảm ơn và đồng bộ · Hai mục tùy chọn |
| 135 | [Trước](truoc/135-ket-ma.webp) | [Sau](sau/135-ket-ma.webp) | Có mã | Cảm ơn và đồng bộ · Thông báo lưu cục bộ |
| 136 | [Trước](truoc/136-kho.webp) | [Sau](sau/136-kho.webp) | Tự do | Kho Tư Liệu Thật · Kệ tư liệu |
| 137 | [Trước](truoc/137-giam-dinh.webp) | [Sau](sau/137-giam-dinh.webp) | Tự do | Góc Giám Định Sử Học · Lựa chọn |
| 138 | [Trước](truoc/138-giam-dinh-sai.webp) | [Sau](sau/138-giam-dinh-sai.webp) | Tự do | Góc Giám Định Sử Học · Giải thích khi sai |
| 139 | [Trước](truoc/139-giam-dinh-dung.webp) | [Sau](sau/139-giam-dinh-dung.webp) | Tự do | Góc Giám Định Sử Học · Giải thích khi đúng |
| 140 | [Trước](truoc/140-diem-giam-dinh.webp) | [Sau](sau/140-diem-giam-dinh.webp) | Tự do | Góc Giám Định Sử Học · Điểm cuối bộ tám thẻ |
