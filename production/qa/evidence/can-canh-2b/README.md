# Bằng chứng: Cận cảnh 2B đêm bão, mặt cắt mái nhà trạm 48860 (07/12/2026)

GDD 4 Chương 2B, GDD 3 "Khoảnh khắc cận cảnh & mặt cắt", ADR-0002.

## Chơi thử trọn game

`npm run test:play` (Chrome headless, vẽ bằng phần mềm swiftshader, 1366×768, mã `PLAYTEST1`). Qua hết 100/100
bước và không có lỗi JS. Năm bước mới của 2B:

1. Sa bàn lướt xuống cận cảnh trạm 48860 giữa đêm bão.
2. Kỹ thuật viên dẫn chuyện khi mái nhà trạm nhấc lên.
3. Nói xong thì bảng máy phát + điện đài tự mở; trong cảnh không có gì phải nhấp.
4. Bấm mã G9-NE cho tàu đánh cá phía bắc đảo.
5. Phát đúng mã thì sang bản tin của con tàu thứ hai.

Hai bản tin còn lại vẫn hoàn thành qua store, như trước: canh nhịp máy phát thì người chơi thật thử tay.

Ảnh cần xem:

- `15-dem-bao-mat-cat.png`: mái đã nhấc, lộ gian máy phát (bánh đà) và gian điện đài (máy phát tin, bảng mã, đèn bàn,
  Kỹ thuật viên). Đèn trong trạm và cửa sổ sáng theo điện máy phát. Bảng neo cạnh phải.
- `16-dem-bao-tau-vao-cho-tru.png`: vừa phát bản tin 1, máy quay lùi ra nhìn trọn phía tây đảo. Đèn tàu hắt quầng sáng
  xuống mặt nước; vòng xanh đánh dấu chỗ trú khuất gió phía tây nam; tia hải đăng quét qua.

## Chất lượng "Thấp", GPU thật (script chụp riêng, 1280×720, `?debug`)

- `30-thap-mai-nhac-ky-thuat-vien-noi.png`: mái đang nhấc lên và mờ dần trong lúc Kỹ thuật viên nói lời dẫn. 90 FPS,
  159 lệnh vẽ, 86 nghìn tam giác.
- `31-thap-fps-tau-vao-cho-tru.png`: khung nhìn xa sau khi phát bản tin. 106 FPS, 176 lệnh vẽ.

Máy chụp có cả Intel UHD Graphics lẫn RTX 3050 Laptop, và không rõ Chrome headless đã dùng card nào. Vì vậy con số
FPS ở trên chưa thay được lần đo trên máy chỉ có Intel UHD: cần một người mở `?debug` ở chất lượng "Thấp" trên máy
như thế và ghi lại.

Ảnh chụp đúng lúc chớp lóe sẽ sáng như ban ngày: chớp làm đèn môi trường bừng lên trong khoảng nửa giây. Đó là hiệu
ứng có chủ ý, không phải lỗi ánh sáng.

Các ảnh còn lại là các bước khác của cùng lượt chơi.
