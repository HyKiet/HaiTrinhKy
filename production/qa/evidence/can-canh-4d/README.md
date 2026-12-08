# Bằng chứng: Cận cảnh 4D đảo xanh và số hóa 2026 trên đảo Trường Sa (07/12/2026)

GDD 4 Chương 4D ("thăm nhà giàn DK1, cùng kiều bào lắp vườn rau, dựng tuabin gió, trồng bàng vuông; quét laser 3D vỏ
tàu ĐNa 90152, xem 7 sắc bằng thủy quân triều Nguyễn"; cột Phản hồi: "mảng xanh trên đảo lan dần ra trên sa bàn";
"mở khung kính lúp 3D xoay quét laser"), GDD 3 "Khoảnh khắc cận cảnh & mặt cắt", ADR-0002.

## Chơi thử trọn game

`npm run test:play` (Chrome headless, vẽ bằng phần mềm swiftshader, 1366×768, mã `PLAYTEST1`). Qua hết 116/116
bước và không có lỗi JS. Các bước mới của 4D:

1. Chọn D ở bảng chọn Chương 4, sa bàn lướt xuống cận cảnh đảo Trường Sa 2026.
2. Khảo sát viên trẻ nói lời dẫn khi máy quay đã xuống cận cảnh.
3. Bấm nhãn của vòng sáng: lắp vườn rau, dựng hai tuabin, trồng ba cây bàng vuông, nhìn ra nhà giàn DK1 (cách bấm nhãn
   dùng được bằng bàn phím; ba cây bàng vuông đứng sát nhau nên chỉ cây chưa trồng đầu tiên hiện nhãn).
4. Bảy vật đều mọc lên trên sa bàn (`vuon-rau`, `tuabin`, `tuabin-2`, `bang-vuong-1…3`, `dk1`).
5. Xong việc trên đảo thì bấm "Bàn số hóa": bảng cạnh phải mở khung kính lúp quét vỏ tàu.
6. Bấm "Xoay phải" cho tới khi laser quét đủ mọi mặt (bản chơi thử không kéo chuột).
7. Mở đủ bảy cuộn sắc bằng; Khảo sát viên kể xong từng việc rồi nói lời kết, mở Thẻ 18.

Ảnh `20-dao-xanh-can-canh.png` (bước 1: vòng sáng và nhãn trên đảo, danh sách sáu việc ở góc phải) và
`21-quet-vo-tau.png` (bước 5: vừa mở kính lúp, cỏ hoa đã lan quanh các chỗ vừa làm) là của lượt chơi này.

Kéo chuột trên khung kính lúp thì bài chơi thử không làm. Đã thử riêng bằng một script gửi sự kiện chuột thật qua
DevTools Protocol (nhấn giữa khung, rê sang phải 120 px, thả): hai lần kéo là quét xong, hoạt động hoàn thành, không lỗi
JS. Các nhãn trên đảo cũng bấm bằng chuột thật trong script đó. Ảnh dưới đây lấy từ lần thử đó.

## Chất lượng "Thấp", GPU thật (script chụp riêng, 1280×720, `?debug`)

- `30-thap-vong-sang.png`: vào cận cảnh. Vòng sáng vàng (vườn rau, hai tuabin, ống nhòm) và xanh (ba cây bàng vuông,
  chỉ cây đầu hiện nhãn), đoàn kiều bào đứng cạnh, mái bạt bàn số hóa giữa sân. 147 FPS, 87 lệnh vẽ,
  73 nghìn tam giác.
- `31-thap-vuon-rau-moc.png`: vừa lắp vườn rau: khung đất, bốn luống rau, giàn lưới nảy lên, vòng xanh tỏa ra, cỏ hoa
  mọc trong nửa bán kính; Khảo sát viên kể câu của việc này. 145 FPS, 89 lệnh vẽ.
- `32-thap-co-hoa-lan-xanh.png`: một giây sau, cỏ hoa lan ra đủ bán kính quanh vườn rau. 148 FPS, 97 lệnh vẽ.
- `33-thap-dao-xanh.png`: đủ hai tuabin (cánh quay), ba cây bàng vuông non, sân giữa đảo đã phủ cỏ hoa. 141 FPS,
  88 lệnh vẽ, 90 nghìn tam giác.
- `34-thap-nha-gian-dk1.png`: bấm ống nhòm, máy quay lùi ra thấy nhà giàn DK1 (chân thép, nhà trắng mái đỏ, cờ đỏ sao
  vàng) ngoài khơi, bờ đảo ở mép phải. 152 FPS, 44 lệnh vẽ.
- `35-thap-kinh-lup.png`: bàn số hóa mở: mái bạt, máy tính, máy quét ở nửa trái; bảng cạnh phải có khung kính lúp,
  giàn laser đỏ chạy dọc vỏ tàu, điểm đã quét màu ngọc, thanh "Đã quét", nút xoay. 145 FPS, 67 lệnh vẽ (bảng
  `?debug` chỉ đo khung 3D chính, không tính khung kính lúp).
- `36-thap-sac-bang.png`: quét xong (✓ xanh), đã mở bốn trong bảy cuộn sắc bằng (viền xanh, ✓, nét mực tượng trưng).
- `37-thap-mo-the-18.png`: xong hoạt động: về sa bàn, mở Thẻ Di Sản 18, +150 EXP, Khảo sát viên dẫn sang 4B.

Máy chụp có cả Intel UHD Graphics lẫn RTX 3050 Laptop và không rõ Chrome headless dùng card nào, nên con số FPS chưa
thay được lần đo trên máy chỉ có Intel UHD (như 2B, 3B): cần một người mở `?debug` ở chất lượng "Thấp" trên máy như thế.
Khung kính lúp là một Canvas WebGL thứ hai (nhỏ, `dpr 1`), chỉ chạy lúc bàn số hóa mở.

## Còn tạm

- Địa hình mượn đảo 1B (`MapHoangSa1836`, bỏ đồ năm 1836) cho tới khi có `MapTruongSaLon` (docs/MAP-DESIGN.md).
- Vườn rau, tuabin, nhà giàn DK1, mái bạt, bàn số hóa, đoàn kiều bào là khối dựng bằng code. Vỏ tàu trong kính lúp
  dựng bằng code từ các mặt cắt ngang, không theo bản vẽ hay hiện trạng thật của con tàu ĐNa 90152.
- Nhà giàn DK1 đặt ngoài khơi phía tây, cách đảo khoảng 85 m (thật ra cách rất xa): thu nhỏ như trên sa bàn.
- Mặt bảy cuộn sắc bằng chỉ có nét mực tượng trưng và ô dấu, không có chữ đọc được: nội dung sắc bằng là dữ kiện lịch
  sử chưa có trong `src/content` (`TODO(su)`).
