# Bằng chứng: NPC dẫn truyện Chương 2–4 (07/12/2026)

Chụp bằng `npm run test:play` (Chrome headless, 1366×768, mã `PLAYTEST1`). Lượt chạy qua hết 95/95 bước và không có
lỗi JS.

Ảnh cần xem cho thay đổi này:

- `14-chuong-2-ky-thuat-vien.png`: vào Chương 2, Kỹ thuật viên nói lời vào chương qua khung thoại chân dung (lượt
  2/4, sau Thực tập sinh). Bảng ghim 2A trượt xuống nhường chỗ.
- `18-chuong-3-chuyen-vien.png`: vào Chương 3, Chuyên viên văn khố dẫn chuyện. Vạch thời gian của băng chuyền không
  chạy khi đang nói. Script giữ khung thoại mở hơn 10 giây (lâu hơn một lượt băng chuyền 9 giây) rồi kiểm tra rằng
  không tờ nào tự trôi qua.
- `21-chuong-4-khao-sat-vien.png`: vào Chương 4, Khảo sát viên trẻ dẫn chuyện. Phim bản tin 4A giữ hai dải đen và
  chờ nói xong mới hiện phụ đề.
- `19-bia-bao-loi.png`: 3B khi có giấy giả lọt qua 3A. Script kiểm tra thêm rằng Chuyên viên văn khố đã nói câu cảnh
  báo của GDD qua khung thoại.

Lời kết của từng chương (Kỹ thuật viên sau phim bàn giao, Khảo sát viên sau Diễn đàn) được script kiểm bằng nhật ký
lượt thoại, không chụp ảnh riêng. Các ảnh còn lại là các bước khác của cùng lượt chơi.

Chân dung vẫn là tranh tạm SVG, chờ tranh của artist (ADR-0002).
