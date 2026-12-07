# Bằng chứng: Cận cảnh 3B dựng bia 1956 trên đảo Trường Sa (07/12/2026)

GDD 4 Chương 3B ("kéo thả bia chủ quyền và con dấu xác nhận lên bệ đá"; lọt giấy giả ở 3A thì Chuyên viên Văn khố
cảnh báo ngay tại hiện trường để sửa lại), GDD 4 bảng chương ("dùng lại thao tác cắm mốc của Chương 1"), ADR-0002.

## Chơi thử trọn game

`npm run test:play` (Chrome headless, vẽ bằng phần mềm swiftshader, 1366×768, mã `PLAYTEST1`). Qua hết 107/107
bước và không có lỗi JS. Các bước mới của 3B (người chơi đã cố tình duyệt một tờ giả ở 3A):

1. Sa bàn lướt xuống cận cảnh đảo Trường Sa: bệ đá giữa đảo, thùng gỗ chở bia và ghế gỗ đặt con dấu bên phải.
2. Chuyên viên Văn khố nói lời dẫn khi máy quay đã xuống cận cảnh.
3. Bấm nhãn "Bia chủ quyền" rồi bấm bệ đá để đặt bia (cách dùng được bằng bàn phím).
4. Bia không đứng được: bảng báo lỗi đúng câu của GDD, Chuyên viên cảnh báo qua khung thoại, bia chưa đứng trên bệ.
5. Sửa giấy tờ tại chỗ rồi đặt lại: bia đứng trên bệ.
6. Bấm nhãn "Con dấu xác nhận" rồi bấm bệ: đã đóng dấu, bảng nện bia mở.
7. Nện ba nhát, xong hoạt động.

Ảnh `20-dung-bia-can-canh.png` (bước 1, lời dẫn đang hiện) và `21-bia-bao-loi.png` (bước 4) là của lượt chơi này.

Kéo thả bằng chuột thì bài chơi thử không làm (nó bấm nhãn). Đã thử riêng bằng một script gửi sự kiện chuột thật qua
DevTools Protocol (nhấn trên vật, rê 20 bước tới bệ, thả): cả ba lần kéo (bia khi hồ sơ còn giấy giả, bia sau khi sửa,
con dấu) đều trúng ngay lần đầu, hoạt động hoàn thành, không lỗi JS. Ảnh dưới đây lấy từ lần thử đó.

## Chất lượng "Thấp", GPU thật (script chụp riêng, 1280×720, `?debug`)

- `30-thap-thung-go-va-be-da.png`: vào cận cảnh. Bệ đá bên trái, thùng gỗ chở bia (nằm ngửa) và ghế đặt con dấu bên
  phải; nhãn giấy trên vật và trên bệ; danh sách ba việc ở góc phải.
- `31-thap-dang-keo-bia.png`: đang kéo bia (bia dựng đứng theo con trỏ), bệ sáng vàng và đổi nhãn "Đặt bia lên bệ".
- `32-thap-bia-khong-dung-duoc.png`: hồ sơ còn tờ giả, bia chao trên bệ rồi đổ về thùng; bảng cạnh phải hiện câu báo
  lỗi của GDD và tờ lọt lưới để chọn chỗ sai.
- `33-thap-bia-tren-be.png`: sửa xong, bia đứng trên bệ (còn nhô khỏi hốc). Việc tiếp theo: con dấu, nhãn đỏ.
- `34-thap-dau-vua-dong.png`: con dấu vừa nện xuống và nhấc lên, vết son đỏ in trên mặt bệ; bảng nện bia mở.
- `35-thap-bang-nen-bia.png`: máy quay sát bệ, bia ở nửa trái, bảng nện bia ở cạnh phải. 146 FPS, 66 lệnh vẽ,
  81 nghìn tam giác. Lúc bảng sửa giấy tờ mở (ảnh 32): 138 FPS, 75 lệnh vẽ.
- `36-thap-bia-dung-vung.png`: nện đủ ba nhát, bia lún chắc xuống hốc bệ.

Máy chụp có cả Intel UHD Graphics lẫn RTX 3050 Laptop và không rõ Chrome headless dùng card nào, nên con số FPS chưa
thay được lần đo trên máy chỉ có Intel UHD (như 2B): cần một người mở `?debug` ở chất lượng "Thấp" trên máy như thế.

## Còn tạm

- Địa hình mượn đảo 1B (`MapHoangSa1836`, bỏ đồ năm 1836) cho tới khi có `MapTruongSaLon` (docs/MAP-DESIGN.md).
- Bia, bệ, thùng gỗ, con dấu, con tàu là khối dựng bằng code. Mặt bia chỉ có vạch khắc, không có chữ đọc được: văn
  bia là dữ kiện lịch sử chưa có trong `src/content` (`TODO(su)`).
