# Kiểm tra giao diện 2D Hải Trình Ký · 20/12/2026

**GDD 4–9, 14–16 · Bản gốc `4dae32f` · Giao diện `499fe40` · Nhánh `feat/giao-dien-2d`**

[140 cặp ảnh và cách tái hiện](evidence/giao-dien-2d-2026-12-20/README.md) · [Kiểm kê 53 nhóm trước thay đổi](ui-audit-2026-12-20.md) · [Phong cách đã duyệt](../../design/ui/style-guide.md) · [Danh mục tranh và mô tả tạo ảnh](../../public/ui/manifest.md)

## Phạm vi bàn giao

Áp dụng bản 2 cho sáu màn và 24 hoạt động. Tranh bến cá, chân dung và ký họa là sáng tác cho Hải Trình Ký. Giữ góc quay, luật chơi, dữ liệu thẻ, nhãn và liên kết thực nghiệm của bản đang chạy. Không thêm thư viện. Thay đổi mã chỉ nằm trong `src/ui`, `src/index.css` và `src/app/App.tsx`. Ở bìa, Tab chuyển tiêu điểm. Trong game, Tab vẫn mở hoặc gấp Sổ. Tùy chọn giảm chuyển động của hệ điều hành được chuyển cho Motion.

| Kiểm tra | Kết quả |
|---|---|
| `npm run lint` | Mã thoát 0. 39 cảnh báo trùng với lần chạy trước khi tích hợp. |
| `npm test` | Đạt 185/185 trong 19 tệp. Có 18 ca ghép các đoạn đọc theo đúng nguyên văn từng thẻ và một ca câu dài. |
| `npm run build` | Thành công. Vite vẫn cảnh báo gói `r3f` 1.565,18 kB chưa nén vượt ngưỡng 1.500 kB. |
| `npm run test:play` khi Vite đang chạy | Kịch bản gốc, 117 lần kiểm tra đạt, 0 lỗi JavaScript. Xong sáu màn, mở đủ 18 thẻ, 96 dòng nhật ký đều có mã thử PLAYTEST1. Mã kế tiếp bắt đầu mới trên cùng máy. |
| Dung lượng | 62 WebP, 1.051.706 byte. Cạnh lớn nhất 1024 px. Ảnh minh chứng và mẫu ở ngoài thư mục phát hành. |

## Các trường hợp cần nhìn hoặc bấm trực tiếp

- **Cỡ chữ.** Tại 1280×720, kiểm tra chữ HTML đang hiện trên bìa, chọn nhân vật, thoại mở đầu, Sổ và cài đặt. Mức Vừa, Lớn, Rất lớn có chữ nhỏ nhất lần lượt 16, 18, 20 px. Không thấy tràn ngang ở 15 trường hợp này. Đối chiếu kiểu chữ tại các điểm chụp không thấy chữ HTML đang hiện dưới 16 px. Phép đo không bao gồm chữ nằm trong cảnh 3D hoặc canvas. Danh sách dài trong Sổ cuộn riêng ở từng trang, xem ảnh 030–031.
- **Thẻ.** 72 lượt thoại có tối đa 39 từ. Phần giải thích trên 18 thẻ được chia theo câu thành từng lượt tối đa 40 từ. Đã bấm “Đoạn sau” rồi “Đoạn trước” để kiểm tra thẻ trở về đúng đoạn đầu. Nguồn và ghi chú hư cấu vẫn hiện. Chỉ lượt tự do có nút lưu ảnh thẻ. Xem 032–035.
- **Bảng hoạt động.** Khi mắc cạn, ghim sai và ghép mốc pháp lý, chiều cao nội dung bằng chiều cao vùng hiển thị lần lượt 378, 444 và 341 px. Kiểm tra phần tử ở tâm các nút trong bảng đều trúng nút. Xem 056, 076, 121. Khi hết giờ Diễn đàn, cạnh dưới gợi ý ở y≈309 và hàng thẻ bắt đầu ở y=500. Xem 127.
- **Tưởng niệm.** Ở cả hai trang, gửi chuỗi sự kiện chuột di chuyển, nhấn và thả tại tâm “Bỏ qua” (x≈1220, y=38). Nút nhận chuột và trang đóng ở cả hai lần. HUD và phần thưởng được gỡ khỏi trang. Xem 107–108 và 112–113.
- **Thực nghiệm.** Kiểm tra hồ sơ, cài đặt, chi tiết thẻ và kết thúc có mã. Giữ ẩn Thư thả, chia sẻ, xếp hạng và lối sang mục tự chọn sau kết. Không thay cách xử lý cam kết hoặc dữ liệu nghiên cứu. Chỉ thử cục bộ với mã giả. Xem 007, 034, 038, 131, 133, 135.
- **Giới hạn.** Kịch bản gốc mô phỏng một số thao tác canh nhịp, xoay và kéo qua trạng thái hoặc nút thay thế. Bộ ảnh có thêm các lần chụp theo màn. Không dùng các lượt này để kết luận về thời gian chơi, kết quả học tập hay đồng bộ máy chủ. Phản hồi ghép và đối đáp dùng dấu đúng hoặc sai, màu và lệnh phát âm tương ứng. Kịch bản không kiểm âm qua loa.

## Hiệu năng ở mức Thấp

Chrome chạy không cửa sổ trên Windows, ANGLE Direct3D 11, Intel UHD Graphics (0x46A3), khung nhìn 1280×720, tỉ lệ điểm ảnh 1. Đặt chất lượng Thấp trước khi mở cảnh bằng bản Vite có `?debug`. Sau khi cảnh ổn định, lấy mẫu từng cảnh riêng, mỗi mẫu ít nhất 7 giây. Đếm lần `window.__htkGl.info.render.frame` thay đổi giữa hai lượt `requestAnimationFrame` liên tiếp rồi chia cho số giây thực đo. Không cộng nhiều lượt vẽ trong cùng một khung. Không chạy song song với bài chơi thử.

| Cảnh | Hoạt động | Bộ đệm 3D | Khung ghi nhận | Thời gian (ms) | FPS trung bình |
|---|---|---:|---:|---:|---:|
| Sa bàn | `intro.sandtable` | 1280×720 | 988 | 7006,6 | 141,0 |
| Ghép hải đồ | `ch1.voyage` | 1280×720 | 991 | 7006,7 | 141,4 |
| Đảo | `ch1.markers` | 960×540 | 1009 | 7006,7 | 144,0 |
| Đêm bão | `ch2.storm` | 960×540 | 995 | 7006,7 | 142,0 |
| Dựng bia | `ch3.stele1956` | 960×540 | 1008 | 7006,8 | 143,9 |
| Đảo xanh | `ch4.greenIsland` | 960×540 | 1007 | 7006,5 | 143,7 |

Cả sáu mẫu vượt 30 FPS trung bình trên máy thử. Các cảnh cận dùng bộ đệm nhỏ hơn theo thiết lập 3D hiện hành. Kết quả không đo thời gian nạp, tốc độ tối thiểu trong toàn bộ lượt 33 phút hay hiệu năng của mọi máy Intel UHD.

## Việc còn cần nhóm xử lý

- Duyệt 9 hình có `TODO(su)` trong danh mục trước khi công bố. Các thẻ nháp vẫn giữ cảnh báo sử liệu.
- Giữ riêng [bảng khác biệt giữa GDD và bản chạy](ui-audit-2026-12-20.md#các-điểm-lệch-cần-nhóm-quyết-định-riêng). 1A vẫn chọn ba luồng bằng A/W/D hoặc bấm phao, S thả dây. Diễn đàn đã bổ sung chân dung. Không đổi mốc 1490, camera hay chữ “Boarding Pass” do phần chương cung cấp.
- Hai vấn đề logic trong `src/chapters` vẫn cần chủ sở hữu xem xét, gồm điều kiện kiểm tra vật đã đặt ở ô số 0 (083) và cách tính thẻ yếu khi kể lại theo trí nhớ (088). Không thay luật hoặc kết quả bằng mã giao diện.
