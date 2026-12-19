# Cảnh mẫu 1B phong cách anime low-poly (GDD 15), 17/12/2026

Máy: laptop RTX 3060 (Chrome chạy trên card rời), chất lượng "Cao" tự chọn, khung 1982×1386.

| Ảnh | Nội dung |
|---|---|
| `bo-bien-may-tich.jpg` | Góc thứ ba có dẫn đường: biển ngọc lam chia bậc, nét sóng trắng, mây tích, ghe bầu, cây có viền mực |
| `goc-thu-ba-dan-duong.jpg` | Nhân vật người chơi tạm (nón lá, áo vạt) sau lưng, Chánh đội trưởng chít khăn ở trại |
| `goc-34-camera34.png` | Cùng cảnh ở máy quay 3/4 (`?camera=34`, chụp bởi `npm run test:play`, Chrome headless) |

Đo được:
- 157 FPS ở mức "Cao" trên RTX 3060.
- `npm run test:play` (camera 3/4): 116/116 mục đạt, 0 lỗi JS.
- Chơi tay ở góc thứ ba có dẫn đường:
  - nhận chỉ dụ (bấm nhãn lúc đang thoại vẫn được ghi nhận);
  - đặt miếu;
  - dựng bia;
  - trồng 4 cây;
  - máy quay né tán cây.

Chưa đo: mức "Thấp" trên Intel UHD. Ở mức này cảnh tắt viền mực, còn đổ bóng toon vẫn bật.
