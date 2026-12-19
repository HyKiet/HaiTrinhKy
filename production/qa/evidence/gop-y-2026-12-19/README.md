# Góp ý ngày 19/12/2026: nhân vật, la bàn 3D, nhãn sa bàn, cửa phòng, đảo 1B

Ảnh chụp trong game bằng Chrome headless (GPU RTX 3060, 1578×802), máy chủ `npm run dev`.
URL dev: `?scene=intro|ch1&nodiary&debug` (+ `&camera=34` cho góc 3/4).

| Ảnh | Nội dung | Kiểm tra |
|---|---|---|
| 01-chon-3-nhan-vat | Hồ sơ thực tập sinh: 3 nhân vật (Nam tóc ngắn tai nghe, Nữ tóc buộc cao, Nam kính tròn) | Chỉ còn 3 lựa chọn, 2 nam 1 nữ; save cũ có avatar không hợp lệ thì về nhân vật đầu (profileStore v2) |
| 02-phong-luu-tru-cua | Phòng Lưu trữ có cửa bức bàn hai cánh hé mở, hoành phi đỏ | Tường sau không còn chỉ toàn kệ |
| 03-la-ban-dong-3d | La bàn "Ký" bằng đồng trên bàn: hoa gió, kim đỏ, 3 bánh răng, vành răng, 3 khe khắc hình cọc gỗ / hải đăng / cuộn bản đồ; 3 mảnh đồng khắc 10, 48860, 1838 | Dựng hoàn toàn 3D, không còn bàn kéo thả 2D |
| 04-la-ban-dat-sai-chon-manh | Mảnh 10 đã khớp khe cọc; mảnh 1838 đang chọn (nhấc lên, sáng); đặt sai thì mảnh bật ra, báo sai kèm chân dung | GDD 5: sai có giải thích, không thua; log `compass:<mảnh>` |
| 05-la-ban-mo-khoa | Đủ 3 mảnh: kim quay, bánh răng quay, la bàn bừng sáng (máy quay đẩy nhẹ vào) | Nhịp UNLOCK 1,5 s + chìm 0,7 s |
| 06-mat-ban-tach-sa-ban-dang | Mặt bàn tách đôi, sa bàn dâng, máy quay vút lên | GDD Màn mở đầu: đặt 3 mảnh → bánh răng quay → bàn tách → sa bàn dâng |
| 07-sa-ban-bang-ten-3d | Sa bàn đã dâng, chỉ 2 bảng gỗ 3D "Quần đảo Hoàng Sa", "Quần đảo Trường Sa"; thực tập sinh thốt lên | Nhãn là vật 3D cắm trên sa bàn, không phải thẻ HTML |
| 08-bang-ten-3d-gan | Bảng gỗ hai cọc, tên đảo nhỏ hiện dần khi phóng gần | Tên nhỏ ẩn khi nhìn xa (đỡ rối) |
| 09-mieu-cay-trong | Miếu chi tiết (mái hai tầng ngói, cột đỏ, câu đối, lư hương), bình phong dời xa 9,5 m, cây trồng rải hai bên và sau miếu | Cây trồng cùng cỡ cây trên đảo (0,85), không còn to gấp ba miếu |
| 10-cuoc-dat | Nhân vật cầm cuốc bổ xuống ụ đất, cát văng | Ba nhát cuốc rồi mới trồng; máy quay lượn ra chéo trước mặt |
| 11-cay-con-coc-tre | Cây con mọc lên từ ụ đất, ba cọc tre chụm buộc dây | Nhân vật đứng ngoài gốc, không bị cây trùm |
| 12-dong-coc-vo | Cầm vồ gỗ nện đúng đỉnh cọc mốc (cọc nhô 1,28 m), cát bắn mỗi nhát | Mũi tên của cọc đang đóng ẩn đi |
| 13-ghe-bau-noi | Ghe bầu mới: thân sơn đỏ xanh, mắt ghe, 3 buồm cánh dơi, nổi đúng mặt nước | Hết chìm dưới mặt nước |
| 14-dao-1b-toan-canh | Toàn cảnh đảo sau khi giảm cây (phong ba 126 → 51); 222k tam giác, 165 FPS | Chụp trước lúc dời bình phong |
| 15-bang-go-nho-co-dinh | Hai bảng gỗ tên quần đảo nhỏ lại (chữ 0,09), cắm cố định, chữ khắc hai mặt | Góp ý lần 2 ngày 19/12: không xoay theo máy quay |
| 16-bang-go-goc-khac-khong-xoay | Xoay máy quay sang góc khác: bảng giữ nguyên hướng, nhìn thấy nghiêng | Chứng minh bảng không quay theo camera |

Kiểm tra tự động: `npm run lint` (0 lỗi), `npm test` (166/166), `npm run build` đạt; `npm run test:play` ngày 19/12/2026: 117/117 đạt, 0 lỗi JS (SwiftShader cần ~45 giây để sa bàn dâng, script chờ tối đa 90 giây).
