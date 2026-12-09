# Bằng chứng: bản thử camera hai tầng ở 1B (08/12/2026)

GDD 14, ADR-0004. Chụp bằng Chrome chạy ngầm (SwiftShader, 1366×768) với `?camera=tpp&debug`, nhảy thẳng vào 1B
qua store (không qua Mở đầu và 1A). FPS trên ảnh là của trình kết xuất phần mềm, không phản ánh máy thật.

| Ảnh | Thấy gì |
| --- | --- |
| `01-luot-xuong-tu-goc-3-4.png` | Giữa cú lướt: máy quay từ góc 3/4 trên cao đang hạ xuống sau lưng nhân vật |
| `02-sau-lung-nhan-vat.png` | Hết cú lướt: sau lưng nhân vật, Cai thuyền nói lời dẫn, bảng hướng dẫn đổi sang cách đi bộ |
| `03-tu-di-toi-vong-sang.png` | Bấm vòng sáng Chánh đội trưởng: nhân vật tự đi tới, máy quay theo sau |
| `04-toi-noi-nhan-chi-du.png` | Tới mép vòng thì mở chỉ dụ; xong nhận chỉ dụ (Thẻ 2, +20 EXP) |
| `05-di-bang-phim-wasd.png` | Đi bằng W rồi D; chưa có va chạm nên đi xuyên mái lều (ghi trong ADR-0004) |

Không có lỗi JS trong lần chạy. Chưa đo FPS trên máy Intel UHD.

## Lượt chụp thứ hai (không bật debug)

`06`–`15`: vào cảnh, đi tới Chánh đội trưởng, đặt miếu, trồng cây, xoay máy quay bằng chuột phải. Lỗi thấy được:
máy quay chui vào trong khối miếu khi miếu nảy lên sát nhân vật (`11`); cây và đồ vật to hơn người nhiều vì được dựng
cho tầm nhìn sa bàn (`13`–`15`); nhân vật đứng lẫn trong thân cây (chưa có va chạm).
