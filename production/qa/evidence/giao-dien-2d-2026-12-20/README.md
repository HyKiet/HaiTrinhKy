# Hải Trình Ký · Ảnh trước khi đổi giao diện · 20/12/2026

[Đọc báo cáo và tra tệp nguồn](../../ui-audit-2026-12-20.md). Có 140 ảnh, đánh số theo nhóm giao diện. Chưa có ảnh sau tích hợp vì đang chờ duyệt mẫu.

Bản gốc `4dae32f`, Chrome trên Windows, máy chủ Vite tại `http://localhost:5173`. Các lượt thử dùng hồ sơ trình duyệt riêng và mã giả, không dùng dữ liệu người chơi. Ảnh chụp có nhãn DEV của bản phát triển. Thư mục này nằm ngoài gói game.

- **Có mã** dùng luồng `?code=PLAYTEST1&camera=34` xuyên sáu màn. Bản chụp mở rộng dựa trên `scripts/play-test.mjs`, thêm thời gian đọc và điểm chụp, phát đủ ba bản tin bằng nút và kéo thanh năm đến 2026. Như bài thử gốc, có tự chuyển thoại, mô phỏng trạng thái xoay và chấm tọa độ qua store, bấm nhãn thay kéo ở 3B, xoay bằng nút ở 4D. Công cụ thử tạm nới nhịp qua store khi nện cọc và bia. Không suy ra chế độ Thư thả khả dụng qua giao diện có mã.
- **Tự do** dùng lượt không mã. Thử cả 1B mặc định, chọn hồ sơ, cài đặt, chơi tiếp và các mục sau kết. Dùng tiến độ mẫu qua công cụ phát triển để vào nhanh đảo, mở các trang, thẻ và kiểm tra cuộn. Điểm của các lượt này không dùng để so sánh.
- **Bổ sung** dùng trạng thái theo màn để giữ lời thoại, chờ hết giờ, thử cỡ chữ và các nhánh sai. **Đối chiếu** mở riêng hai trang tưởng niệm và kiểm tra phần tử nhận chuột, hoặc xem đầu ra hàm vẽ thẻ. Ảnh 035 là bản xem trước WebP từ canvas 1080×1350 của game, bản lưu trong game là PNG. 139 ảnh còn lại chụp trực tiếp khung nhìn 1280×720.
- Để xem lại, chạy `npm run dev`, mở URL gốc hoặc thêm `?scene=ch1&nodiary` (đổi thành intro, ch2, ch3, ch4, outro), chọn Tab để mở Sổ. Bỏ `nodiary` trên hồ sơ mới để xem trang dẫn. Chọn `&camera=34` khi cần đối chiếu góc cao 1B. Dùng `?code=PLAYTEST1` trên máy thử không nối dữ liệu thật để đối chiếu giới hạn phiên.

## Vào game

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [001-bia.webp](truoc/001-bia.webp) | Tự do | Bìa, menu mới · Bản tự do chưa có tiến độ |
| [002-man-vao-game.webp](truoc/002-man-vao-game.webp) | Có mã | Bìa, menu mới · Bản có mã thử PLAYTEST1 |
| [003-cai-dat.webp](truoc/003-cai-dat.webp) | Tự do | Cài đặt nhanh · Năm điều khiển tại bìa |
| [004-nhap-ma.webp](truoc/004-nhap-ma.webp) | Tự do | Mã người chơi · Ô mã trống |
| [005-ma-sai.webp](truoc/005-ma-sai.webp) | Tự do | Mã người chơi · Lỗi định dạng |
| [006-chon-nhan-vat.webp](truoc/006-chon-nhan-vat.webp) | Tự do | Hồ sơ · Ba nhân vật và tùy chọn Thư thả |
| [007-ho-so-ma.webp](truoc/007-ho-so-ma.webp) | Có mã | Hồ sơ · Hồ sơ có mã, không có Thư thả |
| [008-choi-tiep.webp](truoc/008-choi-tiep.webp) | Tự do | Tiếp tục và xác nhận xóa · Hồ sơ đang dở |
| [009-choi-lai.webp](truoc/009-choi-lai.webp) | Tự do | Tiếp tục và xác nhận xóa · Xác nhận trước khi xóa, chưa xóa |
| [010-lat-bia.webp](truoc/010-lat-bia.webp) | Tự do | Chuyển cảnh · Ánh sáng từ bìa |
| [011-chuyen-canh.webp](truoc/011-chuyen-canh.webp) | Có mã | Chuyển cảnh · Tên màn trước khi vào |

## Thành phần xuyên suốt

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [012-nhat-ky-intro.webp](truoc/012-nhat-ky-intro.webp) | Bổ sung | Trang nhật ký · Bìa sổ |
| [013-nhat-ky-ch1.webp](truoc/013-nhat-ky-ch1.webp) | Bổ sung | Trang nhật ký · Trang 1 |
| [014-nhat-ky-ch2.webp](truoc/014-nhat-ky-ch2.webp) | Bổ sung | Trang nhật ký · Trang 2 |
| [015-nhat-ky-ch3.webp](truoc/015-nhat-ky-ch3.webp) | Bổ sung | Trang nhật ký · Trang 3 |
| [016-nhat-ky-ch4.webp](truoc/016-nhat-ky-ch4.webp) | Bổ sung | Trang nhật ký · Trang 4 |
| [017-nhat-ky-outro.webp](truoc/017-nhat-ky-outro.webp) | Bổ sung | Trang nhật ký · Trang cuối |
| [018-tap-xoay.webp](truoc/018-tap-xoay.webp) | Có mã | Dòng nhiệm vụ và nút Sổ · Nhắc việc và bốn thao tác tập chơi |
| [019-tpp-tu-do.webp](truoc/019-tpp-tu-do.webp) | Tự do | Dòng nhiệm vụ và nút Sổ · HUD đi tự do, danh sách thu gọn |
| [020-thoai-mo-dau.webp](truoc/020-thoai-mo-dau.webp) | Có mã | Khung thoại, chân dung, lời Sổ · Thực tập sinh đeo kính |
| [021-thoai-nu.webp](truoc/021-thoai-nu.webp) | Tự do | Khung thoại, chân dung, lời Sổ · Thực tập sinh tóc buộc cao |
| [022-loi-so.webp](truoc/022-loi-so.webp) | Bổ sung | Khung thoại, chân dung, lời Sổ · Biểu tượng người kể là cuốn sổ |
| [023-hai-au-1.webp](truoc/023-hai-au-1.webp) | Tự do | Hải âu và hỗ trợ · Gợi ý cấp 1 |
| [024-hai-au-2.webp](truoc/024-hai-au-2.webp) | Tự do | Hải âu và hỗ trợ · Gợi ý cấp 2 |
| [025-tu-ho-tro.webp](truoc/025-tu-ho-tro.webp) | Tự do | Hải âu và hỗ trợ · Nút nhờ hải âu sau nhiều lần sai |
| [026-thuong-the.webp](truoc/026-thuong-the.webp) | Có mã | Phần thưởng · Nhận thẻ 1 và EXP |
| [027-ghi-xong.webp](truoc/027-ghi-xong.webp) | Có mã | Phần thưởng · Ghi chép kèm thông báo |
| [028-so-khoa.webp](truoc/028-so-khoa.webp) | Có mã | Sổ, khóa, trang, huy hiệu và lưới thẻ · Sổ chưa mở thẻ |
| [029-so-trang-1.webp](truoc/029-so-trang-1.webp) | Có mã | Sổ, khóa, trang, huy hiệu và lưới thẻ · Hai số sáng và bốn thẻ |
| [030-so-du-the.webp](truoc/030-so-du-the.webp) | Tự do | Sổ, khóa, trang, huy hiệu và lưới thẻ · Mẫu đủ 18 thẻ |
| [031-so-cuoi.webp](truoc/031-so-cuoi.webp) | Tự do | Sổ, khóa, trang, huy hiệu và lưới thẻ · Cả hai trang đã cuộn xuống |
| [032-the-tu-do.webp](truoc/032-the-tu-do.webp) | Tự do | Chi tiết thẻ và xuất ảnh · Thẻ 1 có nút lưu |
| [033-the-ghichu.webp](truoc/033-the-ghichu.webp) | Tự do | Chi tiết thẻ và xuất ảnh · Thẻ 2 có dấu ghi chú |
| [034-the-ma.webp](truoc/034-the-ma.webp) | Có mã | Chi tiết thẻ và xuất ảnh · Thẻ 1 ẩn chia sẻ trong lượt có mã |
| [035-xuat-the-2.webp](truoc/035-xuat-the-2.webp) | Đối chiếu | Chi tiết thẻ và xuất ảnh · Bản xem trước của hàm vẽ thẻ 2 |
| [036-so-cai-dat.webp](truoc/036-so-cai-dat.webp) | Tự do | Cài đặt trong Sổ · Chơi tự do |
| [037-co-chu-lon.webp](truoc/037-co-chu-lon.webp) | Tự do | Cài đặt trong Sổ · Cỡ Rất lớn |
| [038-so-hai-trinh.webp](truoc/038-so-hai-trinh.webp) | Có mã | Cài đặt trong Sổ · Lượt có mã |
| [039-chon-1bc.webp](truoc/039-chon-1bc.webp) | Có mã | Chọn việc trước · Chọn 1B hoặc 1C |
| [040-chon-4bd.webp](truoc/040-chon-4bd.webp) | Có mã | Chọn việc trước · Chọn 4B hoặc 4D |
| [041-xong-mo-dau.webp](truoc/041-xong-mo-dau.webp) | Có mã | Kết màn · Sang chương đầu |
| [042-xong-chuong-1.webp](truoc/042-xong-chuong-1.webp) | Có mã | Kết màn · Mở Trang 1 |
| [043-xong-chuong-2.webp](truoc/043-xong-chuong-2.webp) | Có mã | Kết màn · Mở Trang 2 |
| [044-xong-chuong-3.webp](truoc/044-xong-chuong-3.webp) | Có mã | Kết màn · Mở Trang 3 |
| [045-xong-chuong-4.webp](truoc/045-xong-chuong-4.webp) | Có mã | Kết màn · Mở Trang 4 |

## Mở đầu

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [046-tu-kinh.webp](truoc/046-tu-kinh.webp) | Có mã | Đèn pin và tủ kính · Chưa tìm được số |
| [047-soi-den.webp](truoc/047-soi-den.webp) | Tự do | Đèn pin và tủ kính · Đèn dừng trên tủ giữa |
| [048-la-ban.webp](truoc/048-la-ban.webp) | Có mã | La bàn đồng · Trước khi đặt |
| [049-la-ban-sai.webp](truoc/049-la-ban-sai.webp) | Có mã | La bàn đồng · Phản hồi chọn sai |
| [050-la-ban-mo.webp](truoc/050-la-ban-mo.webp) | Có mã | La bàn đồng · Đủ ba mảnh |
| [051-sa-ban-dang-len.webp](truoc/051-sa-ban-dang-len.webp) | Có mã | Làm quen sa bàn · Mặt bàn bắt đầu tách |
| [052-sa-ban-tu-do.webp](truoc/052-sa-ban-tu-do.webp) | Bổ sung | Làm quen sa bàn · Bảng kiểm trước khi thao tác |

## Chương 1

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [053-ghep-hai-do.webp](truoc/053-ghep-hai-do.webp) | Có mã | Ghép hải đồ · Ba mảnh và ô nhận |
| [054-ghep-sai.webp](truoc/054-ghep-sai.webp) | Có mã | Ghép hải đồ · Đường lệch, dấu sai và lời giải thích |
| [055-chon-luong.webp](truoc/055-chon-luong.webp) | Có mã | Lái thuyền và tiếp tế · Đã dò độ sâu |
| [056-thuyen-mac-can.webp](truoc/056-thuyen-mac-can.webp) | Có mã | Lái thuyền và tiếp tế · Mắc cạn, cho lùi |
| [057-tiep-te.webp](truoc/057-tiep-te.webp) | Có mã | Lái thuyền và tiếp tế · Quyết định ghé cồn cát |
| [058-ghi-chep.webp](truoc/058-ghi-chep.webp) | Có mã | Ghi chép phương Tây · Ghép hai trang ghi chép |
| [059-dao-tpp.webp](truoc/059-dao-tpp.webp) | Tự do | Dẫn đường, hướng dẫn và danh sách · Góc mặc định có thoại |
| [060-tpp-danh-sach.webp](truoc/060-tpp-danh-sach.webp) | Tự do | Dẫn đường, hướng dẫn và danh sách · Mở danh sách ở góc mặc định |
| [061-can-canh-1b.webp](truoc/061-can-canh-1b.webp) | Có mã | Dẫn đường, hướng dẫn và danh sách · Hướng dẫn camera 3/4 |
| [062-danh-sach.webp](truoc/062-danh-sach.webp) | Có mã | Dẫn đường, hướng dẫn và danh sách · Đồng hồ nước dâng và việc đã xong |
| [063-dat-mieu.webp](truoc/063-dat-mieu.webp) | Có mã | Ghi chép tại chỗ · Trang ghi chép hiện vật |
| [064-khac-coc.webp](truoc/064-khac-coc.webp) | Có mã | Khắc cọc · Chọn ô năm |
| [065-khac-sai.webp](truoc/065-khac-sai.webp) | Có mã | Khắc cọc · Sai một ô |
| [066-khac-xong.webp](truoc/066-khac-xong.webp) | Có mã | Khắc cọc · Hoàn thành và đọc giải thích |
| [067-dong-coc.webp](truoc/067-dong-coc.webp) | Có mã | Đóng cọc · Bảng nện vồ lần đầu |
| [068-hau-qua.webp](truoc/068-hau-qua.webp) | Có mã | Hậu quả và rời đảo · Chưa đủ cây |
| [069-tau-tranh-ran.webp](truoc/069-tau-tranh-ran.webp) | Có mã | Hậu quả và rời đảo · Tàu tránh được rạn |
| [070-roi-dao.webp](truoc/070-roi-dao.webp) | Có mã | Hậu quả và rời đảo · Thẻ trước khi trở về |
| [071-do-ran.webp](truoc/071-do-ran.webp) | Có mã | Đo rạn · Trước lần chấm đầu |
| [072-do-truot.webp](truoc/072-do-truot.webp) | Có mã | Đo rạn · Chấm trượt và chân dung |
| [073-toan-do.webp](truoc/073-toan-do.webp) | Có mã | Toàn đồ · Ba nhãn trên bàn |

## Chương 2

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [074-chuong-2-ky-thuat-vien.webp](truoc/074-chuong-2-ky-thuat-vien.webp) | Có mã | Ghim năm, dựng trạm · Lời dẫn Kỹ thuật viên |
| [075-ghim-moc.webp](truoc/075-ghim-moc.webp) | Có mã | Ghim năm, dựng trạm · Bảng năm và mảnh |
| [076-ghim-sai.webp](truoc/076-ghim-sai.webp) | Có mã | Ghim năm, dựng trạm · Cần cuộn sau khi ghim nhầm |
| [077-dem-bao-mat-cat.webp](truoc/077-dem-bao-mat-cat.webp) | Có mã | Máy phát và điện đài · Bản tin 1 và mặt cắt |
| [078-dem-bao-tau-vao-cho-tru.webp](truoc/078-dem-bao-tau-vao-cho-tru.webp) | Có mã | Máy phát và điện đài · Bản tin 2 |
| [079-bao-sai.webp](truoc/079-bao-sai.webp) | Bổ sung | Máy phát và điện đài · Tra sai mã |
| [080-ban-tin-cuoi.webp](truoc/080-ban-tin-cuoi.webp) | Có mã | Máy phát và điện đài · Đã phát đủ ba bản tin |
| [081-xep-hop.webp](truoc/081-xep-hop.webp) | Có mã | Đóng hộp · Hộp trống |
| [082-chon-do.webp](truoc/082-chon-do.webp) | Bổ sung | Đóng hộp · Đang chọn đèn |
| [083-hop-chong-nuoc.webp](truoc/083-hop-chong-nuoc.webp) | Có mã | Đóng hộp · Bốn món chiếm năm ô |
| [084-khoi-phuc.webp](truoc/084-khoi-phuc.webp) | Có mã | Khôi phục trạm · Lời kể trước phiên đối đáp |
| [085-tin-don.webp](truoc/085-tin-don.webp) | Có mã | Bác tin đồn · Bộ giấy tờ đã xếp |
| [086-tin-don-dung.webp](truoc/086-tin-don-dung.webp) | Có mã | Bác tin đồn · Phản bác có căn cứ |
| [087-thieu-giay.webp](truoc/087-thieu-giay.webp) | Bổ sung | Bác tin đồn · Không có giấy phù hợp |
| [088-ke-lai.webp](truoc/088-ke-lai.webp) | Bổ sung | Bác tin đồn · Lựa chọn yếu |
| [089-ch2-handover.webp](truoc/089-ch2-handover.webp) | Có mã | Phim bàn giao · Câu đầu |
| [090-cuoi-ch2-handover.webp](truoc/090-cuoi-ch2-handover.webp) | Có mã | Phim bàn giao · Dấu bàn giao |

## Chương 3

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [091-chuong-3-chuyen-vien.webp](truoc/091-chuong-3-chuyen-vien.webp) | Có mã | Băng chuyền và kính lúp · Lời dẫn Văn khố |
| [092-bang-chuyen.webp](truoc/092-bang-chuyen.webp) | Có mã | Băng chuyền và kính lúp · Công văn chưa soi |
| [093-soi-giay.webp](truoc/093-soi-giay.webp) | Bổ sung | Băng chuyền và kính lúp · Rê kính trên giấy |
| [094-loai-nham.webp](truoc/094-loai-nham.webp) | Bổ sung | Đóng dấu và đổi nhịp · Loại nhầm giấy |
| [095-chuyen-nhip.webp](truoc/095-chuyen-nhip.webp) | Có mã | Đóng dấu và đổi nhịp · Chờ bắt đầu nhịp hai |
| [096-nhip-2.webp](truoc/096-nhip-2.webp) | Có mã | Đóng dấu và đổi nhịp · Đợt nhanh |
| [097-dau-conveyor.webp](truoc/097-dau-conveyor.webp) | Có mã | Đóng dấu và đổi nhịp · Dấu trên giấy |
| [098-dung-bia-can-canh.webp](truoc/098-dung-bia-can-canh.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Nhãn bia và bệ |
| [099-sua-ho-so.webp](truoc/099-sua-ho-so.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Chọn lý do sai |
| [100-dat-dau.webp](truoc/100-dat-dau.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Đã đặt bia, chờ con dấu |
| [101-nen-bia.webp](truoc/101-nen-bia.webp) | Có mã | Bia, bệ và hồ sơ lọt lưới · Nện bia ba lần |
| [102-ho-so-1961.webp](truoc/102-ho-so-1961.webp) | Có mã | Hồ sơ và lớp bản đồ · Bảng luật mới |
| [103-dau-records.webp](truoc/103-dau-records.webp) | Có mã | Hồ sơ và lớp bản đồ · Công văn sau đóng dấu |
| [104-chong-lop.webp](truoc/104-chong-lop.webp) | Có mã | Hồ sơ và lớp bản đồ · Ba lớp đã về cùng vị trí |
| [105-ch3-april1975.webp](truoc/105-ch3-april1975.webp) | Có mã | Phim tháng 4 · Phụ đề trên sa bàn |
| [106-cuoi-ch3-april1975.webp](truoc/106-cuoi-ch3-april1975.webp) | Có mã | Phim tháng 4 · Hết phim |
| [107-tuong-niem-1974.webp](truoc/107-tuong-niem-1974.webp) | Có mã | Tưởng niệm 1974 · Khi chuyển từ phim |
| [108-kiem-tra-ch3.webp](truoc/108-kiem-tra-ch3.webp) | Đối chiếu | Tưởng niệm 1974 · Sau khi tách khỏi thưởng |

## Chương 4

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [109-chuong-4-khao-sat-vien.webp](truoc/109-chuong-4-khao-sat-vien.webp) | Có mã | Bản tin · Vai Khảo sát viên |
| [110-ch4-bulletin.webp](truoc/110-ch4-bulletin.webp) | Có mã | Bản tin · Bản tin đang chạy |
| [111-cuoi-ch4-bulletin.webp](truoc/111-cuoi-ch4-bulletin.webp) | Có mã | Bản tin · Kết thúc bản tin |
| [112-tuong-niem-1988.webp](truoc/112-tuong-niem-1988.webp) | Có mã | Tưởng niệm 1988 · Vừa chuyển từ bản tin |
| [113-kiem-tra-ch4.webp](truoc/113-kiem-tra-ch4.webp) | Đối chiếu | Tưởng niệm 1988 · Kiểm tra nút bị che |
| [114-dao-xanh-can-canh.webp](truoc/114-dao-xanh-can-canh.webp) | Có mã | Phủ xanh và bàn số hóa · Các vòng sáng trên đảo |
| [115-quet-vo-tau.webp](truoc/115-quet-vo-tau.webp) | Có mã | Phủ xanh và bàn số hóa · Kính quét và nút xoay |
| [116-sac-bang.webp](truoc/116-sac-bang.webp) | Có mã | Phủ xanh và bàn số hóa · Bảy cuộn chưa mở |
| [117-mo-cuon.webp](truoc/117-mo-cuon.webp) | Có mã | Phủ xanh và bàn số hóa · Đã mở ba cuộn |
| [118-tha-phao.webp](truoc/118-tha-phao.webp) | Có mã | Thả phao và ứng phó giông · Chỉ dẫn vùng đầu |
| [119-phao-sai.webp](truoc/119-phao-sai.webp) | Có mã | Thả phao và ứng phó giông · Thả trượt |
| [120-giong-loc.webp](truoc/120-giong-loc.webp) | Có mã | Thả phao và ứng phó giông · Hai phương án khi có giông |
| [121-moc-phap-ly.webp](truoc/121-moc-phap-ly.webp) | Có mã | Mốc pháp lý · Năm ô cần ghép |
| [122-dien-dan.webp](truoc/122-dien-dan.webp) | Có mã | Diễn đàn Luật Biển · Vào vòng cùng ba thông báo |
| [123-vong-dau.webp](truoc/123-vong-dau.webp) | Bổ sung | Diễn đàn Luật Biển · Không còn thưởng |
| [124-lua-chon-sai.webp](truoc/124-lua-chon-sai.webp) | Bổ sung | Diễn đàn Luật Biển · Lời giải thích đầy đủ |
| [125-dien-dan-lon.webp](truoc/125-dien-dan-lon.webp) | Bổ sung | Diễn đàn Luật Biển · Cỡ Rất lớn |
| [126-dien-dan-sai.webp](truoc/126-dien-dan-sai.webp) | Có mã | Diễn đàn Luật Biển · Sai khi còn thưởng |
| [127-het-gio.webp](truoc/127-het-gio.webp) | Bổ sung | Diễn đàn Luật Biển · Quá giờ, hải âu xuất hiện |
| [128-dien-dan-bac-bo.webp](truoc/128-dien-dan-bac-bo.webp) | Có mã | Diễn đàn Luật Biển · Bác bỏ thành công |

## Màn kết

| Ảnh | Lượt | Nội dung |
|---|---|---|
| [129-thanh-truot.webp](truoc/129-thanh-truot.webp) | Có mã | Thanh trượt thời gian · Đầu thanh |
| [130-ket-thanh-truot-cuoi.webp](truoc/130-ket-thanh-truot-cuoi.webp) | Có mã | Thanh trượt thời gian · Đã tới năm cuối |
| [131-the-can-cuoc.webp](truoc/131-the-can-cuoc.webp) | Có mã | Thẻ Căn Cước Hải Trình · Thẻ cuối lượt đầy đủ |
| [132-cam-ket-tu-do.webp](truoc/132-cam-ket-tu-do.webp) | Tự do | Cam kết · Chơi tự do |
| [133-cam-ket-ma.webp](truoc/133-cam-ket-ma.webp) | Có mã | Cam kết · Chơi có mã |
| [134-ket-tu-do.webp](truoc/134-ket-tu-do.webp) | Tự do | Cảm ơn và đồng bộ · Hai mục tùy chọn |
| [135-ket-ma.webp](truoc/135-ket-ma.webp) | Có mã | Cảm ơn và đồng bộ · Thông báo lưu cục bộ |
| [136-kho.webp](truoc/136-kho.webp) | Tự do | Kho Tư Liệu Thật · Kệ tư liệu |
| [137-giam-dinh.webp](truoc/137-giam-dinh.webp) | Tự do | Góc Giám Định Sử Học · Lựa chọn |
| [138-giam-dinh-sai.webp](truoc/138-giam-dinh-sai.webp) | Tự do | Góc Giám Định Sử Học · Giải thích khi sai |
| [139-giam-dinh-dung.webp](truoc/139-giam-dinh-dung.webp) | Tự do | Góc Giám Định Sử Học · Giải thích khi đúng |
| [140-diem-giam-dinh.webp](truoc/140-diem-giam-dinh.webp) | Tự do | Góc Giám Định Sử Học · Điểm cuối bộ tám thẻ |
