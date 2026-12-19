<!-- BẢN SAO CHỈ ĐỌC của GDD trên Google Docs (nguồn gốc, sửa ở đó rồi chép lại):
https://docs.google.com/document/d/1vlQpxdS6R6hMRhXQtIT3lxrFAxH_4zaD2Mz0OzeGMnU
Chép ngày 07/12/2026 (lần 3, thêm mục 13 và các chỗ sửa sử liệu ngày 03/12), revision AHj4eMTlPNe9cN2kPFOdwI7tJTUW...
Lần 4 ngày 08/12/2026: thêm mục 14 (đề xuất camera hai tầng và nhân vật 3D), revision AIABs5_Q2lO2aZViHk2P...
Lần 5 ngày 17/12/2026: thêm mục 15 (nâng cấp 3D, nhân vật người chơi, sửa mốc 1490), revision AIABs58Bh_DqqfC2Ik2a...
Lần 6 ngày 19/12/2026: thêm mục 16 (chặng 1A lái ghe góc sau, chỉnh sửa sau buổi chơi thử 1B), revision AIABs58GpM5W_9xj4vBL... Giữ nguyên câu chữ gốc, kể cả lỗi gõ
và đoạn lặp (ví dụ chú thích nghị định 1933/1938 ở 2A, danh sách 5 mốc pháp lý ở 4B): sửa trên Google Docs trước,
không sửa ở đây. Ảnh concept mục 12 nằm trên Google Docs, chưa chép vào repo. -->

# Hải Trình Ký: Tài liệu thiết kế game (GDD)

Cập nhật ngày 30/11/2026

## 1. Tổng quan

Hải Trình Ký là một game giáo dục 3D + 2D Hybrid chơi trực tiếp trên trình duyệt máy tính, thời lượng khoảng 33 phút. Người chơi vào vai một Thực tập sinh số hóa Gen Z vô tình đánh thức Sổ Hải Trình — cuốn nhật ký truyền đời của chính gia tộc mình 4 thế hệ từ thế kỷ XVII đến năm 2026. Qua từng trang sổ, người chơi lần lượt hóa thân vào ký ức của cha ông để tự tay tạo lập, gìn giữ các bằng chứng chủ quyền Hoàng Sa – Trường Sa và dùng lại chính những tư liệu đó để đấu trí bảo vệ lẽ phải ở các giai đoạn sau.

| **Mục** | **Nội dung** |
| --- | --- |
| Thể loại | Serious game kết hợp giải đố, mô phỏng và cốt truyện theo chương |
| Nền tảng | Trình duyệt máy tính (Desktop Web, độ phân giải tối thiểu 1280×720px), mở qua đường link, không cần cài đặt |
| Đối tượng | 16–22 tuổi |
| Thời lượng | Khoảng 33 phút cho một lượt chơi trọn vẹn |
| Ngôn ngữ | Tiếng Việt |
| Phong cách | 3D Low-poly kiểu sa bàn thu nhỏ (góc nhìn 3/4 xuyên suốt, kết hợp zoom cận cảnh & mặt cắt Cutaway tại 4 cao trào) hòa quyện cùng hệ thống chân dung NPC 2D dẫn truyện, bàn làm việc và thẻ bài giấy dó |
| Hạn hoàn thành | Giữa tháng 3/2027 |

**Sau 33 phút trải nghiệm, người chơi sẽ nắm được:**

- **Kiến thức lịch sử:** hiểu rõ quá trình Việt Nam xác lập và quản lý liên tục hai quần đảo Hoàng Sa, Trường Sa từ thế kỷ XVII.
- **Hiểu biết pháp lý:** biết cách đọc và liên hệ các văn bản, căn cứ chính (Châu bản triều Nguyễn, các nghị định sáp nhập hành chính, UNCLOS 1982, phán quyết PCA 2016).
- **Thái độ:** thêm trân trọng, tự hào về chủ quyền biển đảo và biết cách phản bác thông tin sai lệch một cách bình tĩnh, có căn cứ.

Ngoài mục tiêu giáo dục, game còn là công cụ thực nghiệm của khóa luận: hệ thống sẽ tự ghi lại dữ liệu chơi để so sánh với nhóm đối chứng chỉ đọc tài liệu (xem mục 9).

## 2. Trụ cột thiết kế

Thiết kế của game bám theo bốn nguyên tắc cốt lõi dưới đây. Mỗi khi phải chọn giữa hai phương án, nhóm sẽ ưu tiên phương án phù hợp với những trụ cột này hơn.

| **Trụ cột** | **Nghĩa là** | **Thể hiện trong game** |
| --- | --- | --- |
| **Tự tay làm ra bằng chứng** | Người chơi hiểu qua việc tự làm, thay vì chỉ đọc chữ | Tự tay cắm cọc, giữ trạm, xếp công văn; những gì làm được ở chương trước sẽ trở thành chứng cứ ở chương sau |
| **Liền mạch** | Chủ quyền được thực thi liên tục, không đứt quãng | Một sa bàn xuyên suốt cả game, bộ ba con số 10 – 48860 – 1838, bản đồ các thời kỳ ghép khít lên nhau và thanh trượt thời gian ở màn kết |
| **Sai thì sửa, không thua** | Khuyến khích thử và sửa sai, không trừng phạt người chơi | Không có Game Over: làm sai sẽ thấy hậu quả ngay rồi được làm lại đoạn ngắn vừa rồi; có thêm Chế độ Thư thả |
| **Trung thực và trang trọng** | Tôn trọng tư liệu lịch sử và minh bạch phần hư cấu | Mỗi thẻ đều ghi nguồn rõ ràng; nhân vật hư cấu được chú thích rõ; nhân vật phản biện không gắn tên quốc gia; Trang Tưởng niệm không tính điểm |

## 3. Cấu trúc game

Sợi chỉ đỏ xuyên suốt: Cả 6 màn được kết nối thành một vòng tròn khép kín tại Phòng Lưu trữ thông qua cuốn Sổ Hải Trình ghi chép nét bút của 4 thế hệ trong gia đình (thủy thủ thời Minh Mạng, kỹ thuật viên trạm 48860, cán bộ văn khố 1956 và khảo sát viên trẻ). Ba con số khóa trên bìa (10 – 48860 – 1838) là tọa độ ký ức lần lượt được giải mã và phát sáng.

| **Màn** | **Người chơi làm** | **Sổ Hải Trình** |
| --- | --- | --- |
| Mở đầu · Phòng Lưu trữ | Tìm 3 con số, khôi phục la bàn đồng, mở Sổ Hải Trình; tập xoay sa bàn và kéo thả | Ba ô "?" còn khóa: 10 · 48860 · 1838 |
| Chương 1 · Đội Hoàng Sa (1490–1838) | Đi hải trình, sau đó tự chọn dựng mốc hoặc đo rạn trước; tạo ra 10 cọc mốc và ghép xong Toàn đồ 1838 | Số 10 và 1838 sáng lên; mở Trang 1, Thẻ 1–4 |
| Chương 2 · Trạm 48860 (1884–1954) | Dựng trạm và giữ trạm hoạt động qua đêm bão; hồ sơ giữ được thành chứng cứ năm 1951 | Số 48860 sáng lên; mở Trang 2, Thẻ 5–10 |
| Chương 3 · Văn khố (1954–1975) | Phân loại công văn, lọc giấy giả, dựng bia 1956 (dùng lại thao tác cắm mốc của Chương 1) | Trang 3 sáng lên; mở Thẻ 11–13 |
| Chương 4 · Khảo sát viên (1975–2026) | Tự chọn làm Hải đồ pháp lý hoặc Đảo xanh trước; Diễn đàn Luật Biển luôn đặt ở cuối | Trang 4 sáng lên; mở Thẻ 14–18 |
| Màn kết · Phòng Lưu trữ | Kéo thanh trượt thời gian 1490–2026; xem tổng kết và viết lời cam kết 140 ký tự | Cả ba con số cùng sáng lên; nhận huy hiệu Người Ghi Hải Trình |

**Ba vòng lặp gameplay cốt lõi (3D + 2D Hybrid):**

- **(1) Thám hiểm Sa bàn, Zoom Cận cảnh & Mặt cắt 3/4 (3D Low-poly):** Giữ nguyên góc nhìn chéo 3/4 thu nhỏ xuyên suốt cả game; xoay/thu phóng sa bàn, lái tàu dò đá ngầm, thả phao và lướt zoom sát công trình kết hợp hiệu ứng mặt cắt (Cutaway) tại 4 thời khắc cao trào với hiệu ứng nảy khối (pop-up).
- **(2) Bàn làm việc Thẩm định & Sinh tồn (2D Overlay Giấy Dó):** Giao diện bàn gỗ trượt lên khi cần thao tác chi tiết như xếp hộp chống nước dạng lưới ô vuông, soi kính lúp lọc công văn giả trên băng chuyền và đóng dấu mộc đỏ.
- **(3) Đấu trí Thẻ bài Phản biện (2D Card Battle):** 18 Thẻ Di Sản thu thập được biến thành bộ bài chiến thuật để tung ra phản bác trực diện các luận điệu sai lệch, làm sáng rực từng vùng biển trên sa bàn 3D.
- **(4) Đối thoại & Dẫn truyện qua Chân dung NPC 2D (Visual Novel Dialogue):** Khung thoại giấy dó ở cạnh dưới màn hình hiển thị chân dung bán thân 2D biểu cảm của Thực tập sinh Gen Z và các nhân vật cha ông (Cai thuyền, Kỹ thuật viên trạm 48860, Chuyên viên văn khố, Khảo sát viên trẻ, Đại diện phản biện) để dẫn dắt mạch truyện và phản hồi trực tiếp mọi thao tác.

**Vòng lặp của mỗi hoạt động:** nhận nhiệm vụ → thao tác trực tiếp trên sa bàn → thấy ngay phản hồi hoặc hậu quả trong thế giới game → nhận EXP và Thẻ Di Sản. Nếu làm chưa đúng, người chơi chỉ cần quay lại bước thao tác vừa rồi chứ không bị xử thua.

**Vòng lặp của cả game:** hoàn thành một chương → một trang Sổ sáng lên → sa bàn có thêm một lớp bản đồ mới → chương sau dùng lại kết quả từ chương trước. Riêng Chương 1 và Chương 4 cho phép người chơi tự chọn thứ tự hoạt động, các chương còn lại đi thẳng một mạch.

**Khoảnh khắc cận cảnh & mặt cắt (3/4 Diorama Zoom & Cutaway):** Game loại bỏ hoàn toàn góc nhìn thứ nhất (FPP) để giữ sự liền mạch thị giác của sa bàn thu nhỏ và tối ưu thao tác trên trình duyệt. Tại 4 thời khắc cao trào dài 2–3 phút (hạ 10 cọc mốc trên cồn cát Hoàng Sa ở Chương 1, đêm bão trong trạm 48860 ở Chương 2, dựng bia năm 1956 ở Chương 3, phủ xanh đảo Trường Sa năm 2026 ở Chương 4), camera tự động lướt zoom cận cảnh 3/4 vào hiện trường (riêng nhà trạm 48860 tự động nhấc mái/mờ đi theo hiệu ứng mặt cắt Cutaway để lộ không gian bên trong) kết hợp khung thoại chân dung NPC 2D biểu cảm dẫn dắt người chơi ghi chép hiện vật vào Sổ Hải Trình.

## 4. Nội dung từng màn

Mỗi màn gồm 3–4 hoạt động ngắn, mỗi hoạt động dưới 3 phút. Các bảng dưới đây tóm tắt thao tác của người chơi và cách game phản hồi tương ứng.

### Màn mở đầu: Mất tín hiệu ở Phòng Lưu trữ (3 phút)

**Vai:** thực tập sinh số hóa Gen Z (có thể tự chọn avatar). **Bối cảnh:** phòng lưu trữ chìm trong bóng tối, chỉ có ánh sáng từ tia đèn pin. **Mục tiêu:** khôi phục chiếc la bàn đồng cổ và đánh thức Sổ Hải Trình.

| **Hoạt động** | **Người chơi làm** | **Kết quả** |
| --- | --- | --- |
| Soi đèn pin | Soi đèn vào 3 tủ kính để tìm ra 3 con số: số cọc gỗ (10), mã trạm khí tượng (48860) và năm hoàn thành bản đồ (1838) | Mở khóa bàn nghiên cứu |
| Khôi phục la bàn | Đặt đúng 3 hiện vật vào 3 khe trên la bàn | Đặt 3 mảnh đồng vào la bàn, tiếng bánh răng cơ khí vang lên, mặt bàn gỗ tách ra làm dâng lên Sa bàn 3D Hoàng Sa – Trường Sa; Sổ Hải Trình mở ra hé lộ nét bút của cụ tổ thời triều Nguyễn bên lề sổ cùng 3 ô "?" còn khóa. |
| Làm quen sa bàn | Xoay, phóng to/thu nhỏ sa bàn để định vị Hoàng Sa và Trường Sa | Làm quen xong các thao tác cơ bản |

**Nhận được:** Sổ Hải Trình, La bàn "Ký" và mở khóa Chương 1.

### Chương 1: Thủy thủ Đội Hoàng Sa (1490–1838, 7 phút)

**Vai:** thủy thủ học việc dưới quyền Cai thuyền (nhân vật hư cấu). **Mục tiêu:** hoàn thành chuyến đi biển 3 chặng, dựng đủ 10 cọc mốc ở Hoàng Sa và đo xong đường viền rạn Hoàng Sa trước khi mùa bão tới. Lưu ý rằng chuyến đi này là hư cấu, được tổng hợp từ thông lệ đi biển gồm 70 suất lính trong 6 tháng ghi trong Phủ Biên Tạp Lục — điều này cũng được chú thích rõ trên Thẻ Di Sản.

| **Hoạt động** | **Thời lượng** | **Người chơi làm** | **Phản hồi** |
| --- | --- | --- | --- |
| A. Hải trình | 2,5 phút | Giao diện 2D ghép mảnh bản đồ cổ để đặt đúng "Bãi Cát Vàng" (Hồng Đức 1490, Thiên Nam Tứ Chí Lộ Đồ Thư 1686). 3D lái thuyền gỗ qua 3 chặng, thả dây dò độ sâu né rạn san hô và phân loại 2 trang ghi chép phương Tây (tàu Amphitrite 1701–1702, sự kiện cắm cờ 1816). | Đặt sai mảnh bản đồ thì đường gợi ý lệch đi ngay. Thanh lương thực – nước ngọt giảm dần nên cần ghé đảo tiếp tế (hết lương vẫn không bị thua) |
| B. Dựng mốc Hoàng Sa | 2,5 phút | Sa bàn cận cảnh 3/4 trên cồn cát Hoàng Sa (1836): camera zoom sát mép sóng đang dâng, chân dung NPC Cai thuyền 2D hướng dẫn qua khung thoại giấy dó; người chơi nhận chỉ dụ năm 1833, đặt miếu, dựng bia đá, trồng cây (1835), ghép chữ khắc cọc gỗ (Chánh đội trưởng Phạm Hữu Nhật, 1836) và nhấp chuột đóng đủ 10 cọc mốc trực tiếp lên cồn cát trước khi thủy triều dâng. | Đủ cây và cọc mốc: tàu buôn nhận ra đảo từ xa và tránh rạn an toàn. Nếu bỏ trồng cây: tàu mắc cạn, người chơi làm bù ngay tại chỗ |
| C. Đo rạn Hoàng Sa | 1 phút | 3D dùng dây dò chấm các điểm đo rồi nối thành đường viền rạn Hoàng Sa cùng đoàn Trương Phúc Sĩ (1834). | Chấm càng chính xác thì càng nhận nhiều EXP |
| Kết chương | 1 phút | Ghép hoàn chỉnh Đại Nam Nhất Thống Toàn Đồ (1838) với hai nhãn Hoàng Sa và Vạn Lý Trường Sa | Số 10 và 1838 sáng lên trên Sổ |

Sau khi xong hoạt động A, người chơi được tự chọn làm B hoặc C trước. **Phần thưởng:** mở Thẻ 1–4, nhận huy hiệu Người Vẽ Hải Đồ và Trang 1 sáng lên.

### Chương 2: Kỹ thuật viên khí tượng, đêm bão ở Trạm 48860 (1884–1954, 7 phút)

**Vai:** kỹ thuật viên khí tượng người Việt (nhân vật hư cấu). **Bối cảnh:** đảo Pattle (Hoàng Sa) với ngọn hải đăng trắng và nhà trạm mang kiến trúc Đông Dương. **Mục tiêu:** duy trì trạm hoạt động xuyên đêm bão, phát bản tin cảnh báo kịp giờ và bảo vệ an toàn cho tập hồ sơ.

| **Hoạt động** | **Thời lượng** | **Người chơi làm** | **Phản hồi** |
| --- | --- | --- | --- |
| A. Dựng trạm và khảo sát | 1,5 phút | 3D dựng trạm & kiến trúc Đông Dương trên đảo Pattle: ghép hai mảnh giấy ủy nhiệm (Hiệp ước Patenôtre 1884, Công ước Pháp – Thanh 1887); dùng kính lúp soi mẫu vật của tàu De Lanessan (1925, 1927); ghim các mốc sáp nhập 1933 và 1938 rồi đặt hải đăng, bia chủ quyền và trạm 48860.<br>**(Nghị định năm 1933 sáp nhập quần đảo Trường Sa vào tỉnh Bà Rịa**; **Nghị định năm 1938 sáp nhập quần đảo Hoàng Sa vào tỉnh Thừa Thiên)**<br>**(Nghị định năm 1933 sáp nhập quần đảo Trường Sa vào tỉnh Bà Rịa**; **Nghị định năm 1938 sáp nhập quần đảo Hoàng Sa vào tỉnh Thừa Thiên** | Mỗi mốc ghim đúng sẽ giúp công trình tương ứng mọc lên trên sa bàn |
| B. Đêm bão (cao trào) | 3 phút | Sa bàn cận cảnh & mặt cắt (Cutaway) 3/4 đêm bão: camera zoom sát đảo Pattle giữa sấm chớp, mái nhà trạm 48860 tự động nhấc lên/mờ đi để lộ không gian làm việc bên trong; dưới sự dẫn dắt của chân dung NPC Kỹ thuật viên 2D biểu cảm khẩn trương, người chơi bấm theo nhịp giữ máy phát điện, tra bảng mã khí tượng và phát đủ 3 bản tin cảnh báo cứu tàu ngoài khơi trước khi hết giờ. | Kịp giờ: tàu ngoài khơi tìm được chỗ trú. Trễ: thử lại đoạn ngắn vừa rồi. Ở Chế độ Thư thả, máy phát sẽ tự quay |
| C. Hộp hồ sơ | 2,5 phút | 2D Bàn làm việc: xếp hiện vật vào hộp chống nước lưới 6 ô vuông (1939–1945); sửa 4 linh kiện của trạm (1946–1947); dùng chính 4 chứng cứ giữ được để đấu trí bác 4 tin đồn sai tại Hội nghị San Francisco (1951). | Chứng cứ bạn giữ được ở bước sắp hộp sẽ quyết định những gì có trong tay ở bước phản bác |
| Kết chương | Khoảng 30 giây | Xem cutscene 15 giây: Thủ tướng Trần Văn Hữu tuyên bố chủ quyền tại San Francisco Trước đại diện 51 nước dự hội nghị (07/9/1951), rồi đóng dấu bàn giao hộp hồ sơ cho chính quyền Quốc gia Việt Nam (sau Hiệp định Geneva 1954; từ 10/1955 là Việt Nam Cộng hòa) | Số 48860 sáng lên trên Sổ |

**Phần thưởng:** mở Thẻ 5–10, nhận huy hiệu Kỹ Sư Hải Đăng và Trang 2 sáng lên.

### Chương 3: Chuyên viên Văn khố (1954–1975, 6 phút)

**Vai:** chuyên viên thẩm định và số hóa văn khố (nhân vật hư cấu), tiếp nhận hộp hồ sơ bàn giao từ Chương 2. **Mục tiêu:** phân loại công văn về đúng đơn vị hành chính qua từng giai đoạn và chuẩn bị hồ sơ cho chuyến tàu ra dựng bia chủ quyền.

| **Hoạt động** | **Thời lượng** | **Người chơi làm** | **Phản hồi** |
| --- | --- | --- | --- |
| A. Đêm trước chuyến tàu (1956) | 2,5 phút | 2D Bàn làm việc tốc độ cao phong cách Papers, Please: phân loại công văn trên băng chuyền (Sắc lệnh 143/NV 1956). Đối chiếu Toàn đồ 1838, dùng kính lúp soi phát hiện công văn giả sai tên tỉnh/số hiệu. Ở nhịp 2, băng chuyền chạy nhanh gấp đôi, dấu khô phải nạp mực vừa phải lọc bỏ giấy giả. | Nếu để giấy giả lọt qua, bước dựng bia ở hoạt động B sẽ báo lỗi |
| B. Dựng bia 1956 | 1,5 phút | Sa bàn cận cảnh 3/4 dựng bia 1956: camera zoom sát đảo Trường Sa trên sa bàn, người chơi kéo thả bia chủ quyền và con dấu xác nhận lên bệ đá (nếu để lọt giấy giả ở hoạt động A, chân dung NPC Chuyên viên Văn khố 2D sẽ hiện khung thoại cảnh báo lỗi ngay tại hiện trường để sửa lại). | Nếu hồ sơ thiếu hoặc sai, game sẽ báo lỗi để bạn sửa lại giấy tờ rồi dựng tiếp ngay tại chỗ |
| C. Hồ sơ 1961 và 1973 | 1,5 phút | Phân loại nhanh hơn qua hai mốc: Sắc lệnh 174/NV (1961) vàNghị định 420-BNV/HCĐP/26 (06/9/1973). Hiệu ứng tự động ghép chồng khít bản đồ 1961 và 1973 lên bản đồ 1838. | Các bản đồ 1961 và 1973 tự động ghép khít lên bản đồ 1838 |
| Tháng 4/1975 | 30 giây | Xem đoạn phim ngắn: 5 đảo lần lượt sáng đèn và cắm cờ | Đoạn phim ngắn (chỉ xem, không thao tác) |
| Tưởng niệm 1974 | 30 giây, tùy chọn | Không gian tĩnh tưởng nhớ 74 sĩ quan, binh sĩ hy sinh ngày 19/01/1974 | Phần xem thông tin, không tính điểm và luôn có nút bỏ qua |

**Phần thưởng:** mở Thẻ 11–13, nhận huy hiệu Người Giữ Hồ Sơ và Trang 3 sáng lên.

### Chương 4: Khảo sát viên trẻ (1975–2026, 7,5 phút)

**Vai:** khảo sát viên kiêm đại diện pháp lý trẻ (nhân vật hư cấu). **Mục tiêu:** lập bản đồ các vùng biển theo luật quốc tế, bảo vệ lập luận tại Diễn đàn Luật Biển và cùng kiều bào phủ xanh đảo.

| **Hoạt động** | **Thời lượng** | **Người chơi làm** | **Phản hồi** |
| --- | --- | --- | --- |
| A. Bản tin 1982–1994 | 1 phút | Theo dõi các mốc: ký UNCLOS 1982, lập huyện đảo Hoàng Sa và huyện đảo Trường Sa (1982), phê chuẩn UNCLOS 1994; kèm Trang Tưởng niệm Gạc Ma 1988 (tùy chọn) | Phần xem thông tin, không tính điểm |
| B. Hải đồ pháp lý | 2 phút | Lái tàu thả phao đánh dấu nội thủy, lãnh hải, EEZ 200 hải lý và thềm lục địa, rồi gắn 5 mốc pháp lý lên hải đồ. Khi gặp giông lốc bất ngờ, tạm dừng đo để dẫn tàu cá vào âu trú bão<br>**(1) UNCLOS (ký 1982, phê chuẩn 1994), (2) DOC (2002), (3) Luật Biển Việt Nam (2012), (4) Phán quyết PCA (2016), (5) Đệ trình ranh giới thềm lục địa mở rộng ngoài 200 hải lý ở khu vực giữa Biển Đông lên Ủy ban CLCS Liên Hợp Quốc (07/2024)**<br>**(1) UNCLOS (ký 1982, phê chuẩn 1994), (2) DOC (2002), (3) Luật Biển Việt Nam (2012), (4) Phán quyết PCA (2016, không phán xử chủ quyền), (5) Đệ trình ranh giới thềm lục địa mở rộng CLCS (07/2024)** | Mỗi vùng đặt đúng sẽ được tô màu trực tiếp trên sa bàn |
| D. Đảo xanh và số hóa 2026 | 2 phút | Sa bàn cận cảnh 3/4 đảo Trường Sa (đặc khu Trường Sa, tỉnh Khánh Hòa) & nhà giàn DK1 (2026): camera zoom sát cụm đảo rực nắng, chân dung NPC Khảo sát viên trẻ 2D dẫn chuyện; người chơi nhấp đặt vườn rau, tuabin gió, trồng bàng vuông phủ xanh đảo cùng đoàn kiều bào, sau đó mở khung kính lúp 3D xoay quét laser mô hình vỏ tàu ĐNa 90152 và xem 7 sắc bằng thủy quân triều Nguyễn. | Mảng xanh trên đảo lan dần ra trên sa bàn |
| C. Diễn đàn Luật Biển (cao trào, luôn cuối) | 2,5 phút | 2D Đấu trí thẻ bài 5 vòng tại Diễn đàn Luật Biển: tham gia 5 vòng đối đáp với các thẻ lập luận viết theo phong cách fact-check ngắn gọn, sắc bén; mỗi vòng có 30 giây chọn 1 trong 3 thẻ (gắn nhãn "Căn cứ lịch sử" hoặc "Căn cứ pháp lý"). Hiển thị chân dung NPC 2D của Khảo sát viên trẻ đối đầu hai bên khung thoại với Đại diện phản biện (rung khung thoại và chuyển biểu cảm lúng túng khi phản bác trúng). | Mỗi lần chọn thẻ phản bác đúng sẽ làm sáng rực 1 vùng biển hợp pháp tương ứng trên sa bàn 3D. Sai: hiện giải thích ngắn rồi cho chọn lại. Đứng yên quá 10 giây: game hiện gợi ý. |

Người chơi được tự do chọn làm hoạt động B hoặc D trước. **5 luận điệu cần bác bỏ:** hai quần đảo là đất vô chủ ở thế kỷ XIX; "quyền lịch sử" bao trùm Biển Đông; Việt Nam không thực thi quản lý liên tục; nên dùng sức mạnh để giải quyết tranh chấp; vùng biển Việt Nam chỉ nằm sát bờ. **Phần thưởng:** mở Thẻ 14–18, nhận huy hiệu Người Xanh Hóa và Trang 4 sáng lên.

### Quy chuẩn văn phong lời thoại và thẻ bài

Lời thoại và nội dung thẻ bài trong game tuân thủ quy tắc tự nhiên, sắc sảo, giàu hình ảnh, phản ánh đúng tư duy của lứa tuổi 16–22, tránh hoàn toàn lối viết khô khan kiểu sách giáo khoa hay khẩu hiệu hành chính. Giới hạn độ dài tối đa là 40 từ cho mỗi lượt thoại.

- **Lời dẫn nhật ký gia tộc (Màn mở đầu):** "Nét mực triều Nguyễn đã mờ, nhưng mốc sóng thì chưa bao giờ lặng. Hãy giở trang sổ này và tự tay viết tiếp hải trình của cha ông."
- **Thẻ đối đáp fact-check (Diễn đàn Luật Biển):** "Châu bản triều Nguyễn và văn bản hành chính năm 1938 chứng minh Việt Nam xác lập chủ quyền từ khi hai quần đảo còn là đất vô chủ và quản lý liên tục, không đứt quãng."
- **Thông báo lỗi thực tế (Dựng bia 1956):** "Bia đá không thể tự đứng vững trên một hồ sơ giả mạo. Hãy quay lại bàn thẩm định và xác minh đúng số hiệu sắc lệnh!"

### Màn kết: Vòng tròn khép lại (3 phút)

Người chơi quay trở lại Phòng Lưu trữ. Lúc này, sa bàn đã ghép đủ 4 lớp bản đồ nối tiếp nhau từ thế kỷ XVII đến năm 2026 và cả ba con số biểu tượng đều cùng phát sáng.

- **Thanh trượt thời gian:** kéo qua lại để thấy rõ quá trình thực thi và quản lý chủ quyền liên tục qua cả 4 thời kỳ.
- **Tổng kết & Thẻ Căn Cước Hải Trình:** hiển thị số cọc mốc đã dựng (x/10), số thẻ đã mở (x/18), tổng điểm EXP, trao huy hiệu Người Ghi Hải Trình và cấp Thẻ Căn Cước Hải Trình (Digital Boarding Pass) hiển thị xếp hạng S/A/B/C, danh hiệu cá nhân hóa theo lối chơi (như Bậc Thầy Văn Khố, Chiến Thần Luật Biển) kèm mã QR dẫn tới Kho Tư Liệu Thật để dễ chia sẻ.
- **Lời cam kết:** viết lời cam kết tối đa 140 ký tự (có bộ lọc từ ngữ); mặc định lưu riêng tư và chỉ công khai khi người chơi chủ động bấm chia sẻ.
- **Tùy chọn:** xem bảng xếp hạng, chia sẻ bộ thẻ, mở Kho Tư Liệu Thật (ảnh hiện vật gốc) và thử sức với Góc Giám Định Sử Học (gạt thẻ phân biệt sự thật lịch sử với chi tiết hư cấu).

## 5. Hệ thống

Game có các hệ thống dùng chung cho mọi màn (gồm sáu cơ chế cốt lõi và không gian Trang Tưởng niệm). Nhóm nên lập trình xong phần nền tảng này trước rồi mới làm từng màn chơi.

### Sổ Hải Trình

Sổ Hải Trình vừa là menu chính vừa là thanh tiến độ của game. Sổ có 4 trang tương ứng với 4 chương, mỗi trang sẽ sáng lên khi chương đó hoàn thành. Bìa sổ có 3 ô khóa dành cho các số 10, 48860 và 1838; bên trong lưu bộ sưu tập Thẻ Di Sản, các huy hiệu và mục Cài đặt.

### Thẻ Di Sản (18 thẻ)

- Mỗi thẻ gồm tên tư liệu, mốc năm, đoạn giải thích dài 50–80 chữ, nguồn trích dẫn và dấu triện "Ghi chú Hải trình" nếu nội dung có lồng ghép phần hư cấu.
- Thẻ được mở dần theo từng chương: Chương 1 mở Thẻ 1–4, Chương 2 mở Thẻ 5–10, Chương 3 mở Thẻ 11–13 và Chương 4 mở Thẻ 14–18.
- Thẻ có hiệu ứng lấp lánh khi rê chuột vào và cho phép xuất thành ảnh để chia sẻ.
- Hai Trang Tưởng niệm tách biệt, nằm ngoài bộ 18 thẻ này.

### EXP và huy hiệu

EXP chỉ giúp người chơi thấy mình làm tốt đến đâu chứ không dùng để mở khóa nội dung. Sẽ không có màn chơi hay tư liệu nào bị chặn vì thiếu điểm.

| **Nguồn EXP** | **Điểm đề xuất** |
| --- | --- |
| Hoàn thành một hoạt động | 100 |
| Làm đúng ngay lần đầu | +50 |
| Đo đạc chính xác (Chương 1C, 4B) | 0–50 (tùy độ chính xác) |
| Mở một Thẻ Di Sản | 20 |

**Xếp hạng thành tích cuối game:** Hạng S (từ 2.100 EXP trở lên), Hạng A (1.700 – 2.099 EXP), Hạng B (1.300 – 1.699 EXP), Hạng C (dưới 1.300 EXP).

Game có 5 huy hiệu gồm: Người Vẽ Hải Đồ, Kỹ Sư Hải Đăng, Người Giữ Hồ Sơ, Người Xanh Hóa và Người Ghi Hải Trình.

### Không thua, chỉ sửa

Game không có màn hình Game Over; mọi lỗi sai đều được xử lý nhẹ nhàng theo ba bước:

- Thể hiện ngay hậu quả bằng một tình huống hợp lý trong thế giới game, chẳng hạn tàu bị mắc cạn.
- Đưa ra lời giải thích ngắn gọn, tối đa 2 câu.
- Cho làm lại ngay đoạn thao tác ngắn vừa rồi, không bắt người chơi đi lại từ đầu chương.
- **Tự động hỗ trợ hoàn thành (Auto-resolve):** Nếu người chơi làm sai hoặc nhận gợi ý quá 3 lần tại cùng một thao tác, linh vật hải âu sẽ tự động xếp giúp mảnh ghép hoặc làm nổi bật đáp án đúng để người chơi bước tiếp, đảm bảo tổng thời lượng chơi luôn ổn định trong khung 30–35 phút.

### Gợi ý

Nếu người chơi đứng yên quá 10 giây, linh vật hải âu sẽ bay tới đưa gợi ý cấp 1 (chỉ hướng). Đến giây thứ 20 mà vẫn chưa thao tác, nó sẽ đưa gợi ý cấp 2 (chỉ thẳng vào vật cần tương tác). Mọi lần hiện gợi ý đều được ghi vào log. Nếu nhận gợi ý quá 3 lần tại cùng thao tác, cơ chế Auto-resolve sẽ hỗ trợ tự động hoàn thành.

### Chế độ Thư thả

Người chơi có thể bật chế độ này ngay ở màn mở đầu hoặc trong Cài đặt. Khi bật, game sẽ tắt toàn bộ đồng hồ đếm ngược, cho máy phát điện ở Chương 2 tự quay và giảm tốc độ băng chuyền ở Chương 3, còn nội dung học vẫn giữ nguyên. **Lưu ý:** Khi người chơi truy cập qua đường link thực nghiệm có gắn mã ẩn danh (?code=...), hệ thống sẽ tự động khóa cứng độ khó tiêu chuẩn và ẩn nút Chế độ Thư thả để đảm bảo tính đồng nhất dữ liệu nghiên cứu; nút này chỉ mở ở chế độ chơi tự do công khai.

### Trang Tưởng niệm (1974, 1988)

Đây là trang tùy chọn với nút bỏ qua luôn hiện sẵn trên màn hình. Trang không có thao tác chơi, không tính điểm và không phát âm thanh thưởng; nhạc nền sẽ nhỏ dần rồi chuyển sang một bản nhạc tĩnh lặng.

## 6. Điều khiển và UX

Toàn bộ game được thiết kế tối ưu cho trình duyệt máy tính (Desktop Web, tối thiểu 1280×720px), có thể chơi trọn vẹn chỉ bằng chuột, kết hợp bàn phím làm cách điều khiển phụ.

Trong khoảnh khắc cận cảnh & mặt cắt 3/4: camera tự động lướt zoom mượt tới công trình mục tiêu; người chơi chỉ cần nhấp chuột trực tiếp vào các vị trí phát sáng trên sa bàn để tương tác, có thể kéo chuột phải để xoay nhẹ góc nhìn quanh tâm công trình và nhấn Chuột trái hoặc Space để chuyển lượt thoại của NPC 2D.

| **Thao tác** | **Chuột** | **Bàn phím (phụ)** |
| --- | --- | --- |
| Xoay sa bàn | Kéo chuột phải | Q / E |
| Phóng to, thu nhỏ | Cuộn chuột | + / − |
| Chọn, tương tác | Nhấp | Space |
| Kéo thả (bản đồ, công văn, thẻ) | Giữ và kéo | Không có |
| Lái thuyền, lái tàu | Nhấp vào điểm muốn đến | W A S D |
| Bấm theo nhịp (máy phát) | Nhấp | Space |
| Mở Sổ Hải Trình | Nút góc màn hình | Tab |

**Quy tắc giao diện**

- Mỗi lượt chữ hiển thị không quá 40 từ; trên máy tính, cỡ chữ tối thiểu là 16 px.
- Góc trên màn hình luôn ghim một dòng nhắc nhiệm vụ hiện tại.
- Các vật thể tương tác được sẽ sáng viền lên khi rê chuột vào hoặc khi gợi ý được bật.
- Trạng thái đúng và sai luôn phân biệt bằng cả màu sắc, biểu tượng lẫn âm thanh để người mù màu vẫn dễ dàng nhận ra.
- Game tự động lưu sau mỗi hoạt động; nếu đóng trình duyệt rồi mở lại, người chơi sẽ tiếp tục ngay từ hoạt động đang dở.
- Mục Cài đặt cho phép chỉnh âm lượng nhạc và hiệu ứng, bật/tắt Chế độ Thư thả, chọn chất lượng đồ họa (thấp/vừa/cao) và cỡ chữ.

**Hướng dẫn chơi:** game không tách riêng một màn hướng dẫn mà gộp thẳng phần tập chơi vào Màn mở đầu — soi đèn để làm quen thao tác nhấp, đặt hiện vật để tập kéo thả, còn xem sa bàn để tập xoay và phóng to.

## 7. Phong cách hình ảnh và âm thanh

Phong cách hình ảnh đề xuất là **"Sa bàn giấy dó"**, trong đó thế giới 3D là một sa bàn low-poly thu nhỏ còn giao diện 2D lấy chất liệu từ giấy và tư liệu cổ Việt Nam. Phong cách này sẽ được artist xem và chốt lại sau bản demo đầu tiên.

**Thế giới 3D**

- Hình khối đơn giản, mảng màu phẳng, tiết chế texture để nhìn như một mô hình làm tay đặt trên bàn.
- Camera đặt góc nhìn chéo từ trên xuống, làm mờ nhẹ hai rìa khung hình (hiệu ứng tilt-shift) để cảnh trông như mô hình thu nhỏ.
- Nhân vật low-poly, mặt ít chi tiết, tỉ lệ người bình thường.
- Model tại 4 khoảnh khắc zoom cận cảnh 3/4 được quan sát ở cự ly gần nên cần chi tiết hơn model thông thường; riêng nhà trạm 48860 tách riêng phần mái (mesh roof_) để hỗ trợ hiệu ứng mặt cắt Cutaway mượt mà.

**Giao diện 2D**

- Dùng nền giấy dó kết hợp chữ màu mực tàu; dấu triện đỏ được dùng cho nút xác nhận và phần thưởng.
- Font chữ: Be Vietnam Pro cho phần nội dung và Lora (font có chân) cho tiêu đề — cả hai đều hỗ trợ đầy đủ tiếng Việt.
- **Hệ thống chân dung NPC 2D dẫn truyện:** Chân dung bán thân vẽ theo phong cách nét mực tàu kết hợp màu nước nhẹ trên giấy dó; mỗi nhân vật có 2–3 biểu cảm (bình tĩnh, lo lắng/khẩn trương, tự hào) hiển thị trong khung thoại cạnh dưới màn hình.
- **Quy trình sản xuất tranh minh họa:** Artist được phép dùng công cụ AI tạo ảnh dựng phác thảo nền theo phong cách tranh khắc gỗ/giấy dó cho 18 Thẻ Di Sản và tranh cutscene 1951, sau đó vẽ đè (paint-over) đồng bộ bảng màu để đảm bảo tiến độ.

**Bảng màu theo chương**

| **Màn** | **Không khí** | **Màu chủ đạo** | **Ánh sáng** |
| --- | --- | --- | --- |
| Mở đầu, màn kết | Bí ẩn, ấm | Nâu tối, vàng đèn | Tia đèn pin, bụi lơ lửng |
| Chương 1 | Cổ xưa, phiêu lưu | Vàng cát, nâu gỗ, xanh ngọc | Nắng sớm, sương khi dò đá ngầm |
| Chương 2 | Đông Dương, bão tố | Kem, xanh navy, xám bão | Đêm, chớp, tia hải đăng quét |
| Chương 3 | Hành chính, gấp gáp | Xám giấy, xanh rêu, đỏ con dấu | Đèn bàn làm việc |
| Chương 4 | Hiện đại, hy vọng | Xanh lá, xanh biển sáng, trắng | Nắng trưa trong |

**Âm thanh**

- Nhạc nền phong cách lofi pha nhạc cụ dân tộc (sáo trúc, đàn bầu, đàn tranh), gồm 6 bản cho 6 màn và 1 bản tĩnh lặng riêng cho Trang Tưởng niệm.
- Âm thanh môi trường thay đổi theo từng cảnh: tiếng sóng, gió, mưa bão, phòng làm việc.
- Khoảng 30 hiệu ứng cho các thao tác nhỏ như lật giấy, đóng dấu, gõ cọc, thả phao, báo đúng và báo sai.
- Bản MVP chưa lồng tiếng nhân vật; riêng đoạn cutscene 1951 có thể thêm một giọng đọc dẫn chuyện.

Một số game tham khảo về không khí (chỉ tham khảo cảm giác, không sao chép): Townscaper, A Short Hike, Monument Valley, Islanders.

**Cảm giác chạm xúc giác (Tactile Audio & Game Juice):** Mọi tương tác cốt lõi đều đi kèm phản hồi âm thanh và hiệu ứng thị giác tức thì (tiếng bánh răng la bàn cơ khí khè nhẹ, tiếng búa gõ cọc gỗ vang hòa sóng biển, tiếng máy phát điện nổ rền trong mưa bão, tiếng con dấu nện xuống bàn giấy cộp đanh gọn, tiếng thẻ bài đập bàn và hiệu ứng nảy khối pop-up khi công trình mọc lên trên sa bàn).

## 8. Kỹ thuật

Game được làm thẳng trên nền tảng web thay vì dùng Unity, bởi game thiên về giao diện tương tác, cần thật nhẹ để chạy mượt trên máy tính phòng lab lẫn điện thoại và dễ kết nối với cơ sở dữ liệu phục vụ nghiên cứu.

| **Phần** | **Công nghệ** |
| --- | --- |
| Ngôn ngữ, giao diện | TypeScript, React, Vite |
| 3D | React Three Fiber, Drei, postprocessing (bloom, tilt-shift) |
| Kéo thả | dnd-kit |
| Quản lý trạng thái | Zustand, lưu tiến độ vào localStorage |
| Hiệu ứng chuyển động | GSAP và Motion |
| Âm thanh | Howler.js |
| Mô hình 3D | Blender, xuất .glb, nén Draco, tối ưu texture WebP |
| Cơ sở dữ liệu | Supabase (log, bảng xếp hạng, lời cam kết) |
| Đăng game | Vercel |
| Quản lý mã nguồn | Git, GitHub |

**Giới hạn hiệu năng**

| **Chỉ số** | **Mục tiêu** |
| --- | --- |
| Tải lần đầu (tới lúc vào màn mở đầu) | Dưới 10 MB, dưới 8 giây trên mạng 4G |
| Tổng dung lượng game | Dưới 30 MB; các chương sau tải dần trong lúc chơi |
| Tốc độ khung hình | Tối thiểu 30 FPS trên laptop card đồ họa tích hợp (Intel UHD) |
| Đa giác mỗi cảnh | Dưới 100.000 |
| Texture | Ảnh gốc tối đa 2048 px; khi đưa vào game nén về tối đa 1024 px |
| Trình duyệt hỗ trợ | Chrome, Edge, Firefox, Safari (các phiên bản trong 2 năm gần nhất) |

Ánh sáng tĩnh được nướng (bake) sẵn trong Blender; mỗi cảnh chỉ dùng một nguồn sáng động như tia đèn pin hay ánh hải đăng.

**Dữ liệu game tự ghi**

Mỗi người chơi có một mã ẩn danh, nhập ở màn hình đầu hoặc điền sẵn qua đường link dạng ?code=A123 để ghép nối dữ liệu chơi với phiếu pre/post-test.

| **Sự kiện** | **Dữ liệu ghi** |
| --- | --- |
| session_start, session_end | Thời điểm, thiết bị, trình duyệt và trạng thái bật/tắt Chế độ Thư thả |
| activity_start, activity_end | Mã hoạt động, thời gian làm, EXP |
| attempt_fail | Mã hoạt động, loại lỗi, lần thử thứ mấy |
| hint_shown | Mã hoạt động, cấp gợi ý |
| card_opened | Mã thẻ, thời gian đọc |
| optional_opened | Lượt mở Trang Tưởng niệm, Kho Tư Liệu, Góc Giám Định và việc có bấm bỏ qua hay không |
| debate_answer | Vòng số mấy, thẻ đã chọn, đúng hay sai |

Khi mất mạng, log được giữ tạm trên máy và tự gửi lại khi có mạng. Hệ thống không ghi lại tên, email hay địa chỉ IP.

### Quy chuẩn bàn giao mô hình 3D (.glb) cho Artist

- **Tỷ lệ đơn vị:** Chuẩn hóa 1 unit = 1 mét trong Blender.
- **Điểm tâm (Pivot/Origin):** Luôn đặt tại chính giữa mặt đáy của mỗi mô hình để đặt khít lên mặt phẳng sa bàn.
- **Quy ước đặt tên Node/Mesh trong Blender:** Dùng tiền tố chuẩn để React Three Fiber tự động bắt sự kiện tương tác mà không cần dò tọa độ thủ công: click_<ten_vat_the> (vật thể có thể nhấp chuột và phát sáng viền), slot_<ten_vi_tri> (vị trí gắn/thả vật thể), prop_<ten_do_trang_tri> (mô hình tĩnh không tương tác).
- **Định dạng xuất:** File .glb đã nướng sẵn ánh sáng (Baked Lightmap/AO), nén lưới bằng Draco và nén texture sang định dạng WebP tối đa 1024×1024 px.

### Hợp đồng dữ liệu (JSON Schema) cho Zustand và Supabase

- **Cấu trúc GameState (Zustand):** Gồm các trường sessionCode (string hoặc null), isExperimentMode (boolean), isRelaxedMode (boolean), currentScene ('intro' | 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'outro'), completedActivities (mảng string), unlockedNumbers (object gồm ten, station48860, year1838 kiểu boolean), unlockedCards (mảng number), badges (mảng string), exp (number), và attemptCounts (map lưu số lần thử theo mã hoạt động).
- **Cấu trúc bảng telemetry_logs (Supabase):** Gồm các cột id (uuid, khóa chính), session_code (text, đánh chỉ mục), event_name (text), activity_id (text, cho phép null), payload (jsonb — lưu chi tiết loại lỗi, cấp gợi ý, thẻ chọn, thời gian thao tác), client_timestamp (timestamptz), và synced (boolean).

## 9. Thực nghiệm và đạo đức nghiên cứu

Buổi thực nghiệm được thiết kế để so sánh hai nhóm trong cùng khoảng 33 phút: nhóm thực nghiệm chơi game, còn nhóm đối chứng đọc đúng lượng tư liệu đó dưới dạng văn bản và hình ảnh tĩnh.

**Quy trình một buổi**

- Người tham gia nhận mã ẩn danh và xác nhận đồng ý tham gia.
- Làm pre-test (8–10 phút): 10–12 câu tình huống đo kiến thức lịch sử, hiểu biết pháp lý và thái độ tự hào, kèm thang đo động lực nội tại.
- Chơi game hoặc đọc bộ tài liệu tĩnh trong khoảng 33 phút.
- Làm post-test (10–12 phút) với bộ câu hỏi tương đương pre-test; riêng nhóm chơi game làm thêm thang đo SUS và UEQ bản rút gọn.

| **Công cụ** | **Đo gì** | **Ai làm** |
| --- | --- | --- |
| Pre-test, post-test | Kiến thức lịch sử, pháp lý và thái độ (tính chỉ số N-gain) | Cả hai nhóm |
| Thang đo động lực và niềm tự hào | Mức độ thay đổi trước và sau trải nghiệm | Cả hai nhóm |
| SUS (Brooke, 1996) | Mức độ dễ sử dụng của game | Nhóm chơi game |
| UEQ rút gọn | Trải nghiệm người dùng | Nhóm chơi game |
| Log trong game | Biến nhiễu: thời gian chơi, số lần thử lại, số gợi ý đã xem và mục tùy chọn đã mở | Nhóm chơi game |

Dữ liệu thu được sẽ được phân tích bằng chỉ số N-gain và mô hình cấu trúc PLS-SEM.

**Đạo đức nghiên cứu**

- Người dưới 18 tuổi cần có sự đồng ý của phụ huynh hoặc nhà trường.
- Dữ liệu chỉ gắn với mã ẩn danh, tuyệt đối không thu thập thông tin định danh cá nhân.
- Điểm pre-test và post-test không hiện trên bảng xếp hạng; bảng xếp hạng chỉ tính theo điểm EXP trong game.
- Trong buổi thực nghiệm, bảng xếp hạng và nút chia sẻ sẽ được tạm tắt qua cờ cấu hình phía server để người chơi không bị phân tâm.
- Trong buổi thực nghiệm (khi truy cập qua link ?code=...), hệ thống khóa cứng độ khó tiêu chuẩn (tắt Chế độ Thư thả) và áp dụng cơ chế tự động hỗ trợ sau 3 lần sai để đảm bảo mọi người tham gia đều hoàn thành trong khoảng 33 phút, giữ tính đồng nhất biến số cho mô hình PLS-SEM.

## 10. Danh sách asset

Artist phụ trách toàn bộ hình ảnh 2D và các mô hình 3D chính; chỉ những mô hình 3D phụ (cây cối, đá, đồ nội thất, tàu thuyền nền) mới lấy từ các kho miễn phí chuẩn CC0 như Kenney, Quaternius hay Poly Pizza. Nhóm lập trình lo phần âm thanh và đưa asset vào game.

### Nội dung và tư liệu cần chuẩn bị

- Nội dung 18 Thẻ Di Sản (mỗi thẻ 50–80 chữ, kèm nguồn trích dẫn)
- Ảnh tư liệu thật cho Kho Tư Liệu (Châu bản, Mộc bản, bản đồ cổ, Trạm 48860, UNCLOS) kèm nguồn và quyền sử dụng
- Lời thoại của Cai thuyền và các nhân vật dẫn chuyện trong từng chương
- 5 luận điệu sai lệch kèm 3 thẻ lập luận cho mỗi vòng (1 thẻ đúng, 2 thẻ sai có kèm câu giải thích)
- 4 tin đồn sai và 4 chứng cứ phản bác tương ứng cho Chương 2C
- Nội dung công văn thật và giả cho băng chuyền ở Chương 3 (khoảng 20 tờ)
- Nội dung hai Trang Tưởng niệm 1974 và 1988
- 15–20 câu cho Góc Giám Định Sử Học (sự thật và hư cấu)
- Bộ câu hỏi pre-test, post-test và các thang đo

### Mô hình 3D

| **Màn** | **Artist dựng** | **3D phụ lấy từ kho miễn phí** |
| --- | --- | --- |
| Dùng chung | Đế sa bàn, linh vật hải âu | Mặt nước, đá, cây, mây |
| Mở đầu | La bàn đồng "Ký", Sổ Hải Trình, 3 tủ kính | Kệ hồ sơ, bàn, đèn pin |
| Chương 1 | Thuyền gỗ Đội Hoàng Sa, cọc gỗ khắc chữ, miếu, bia đá | Đảo cát, san hô, tàu buôn phương Tây |
| Chương 2 | Hải đăng, nhà trạm 48860, máy phát, hộp chống nước | Thiết bị khí tượng, tàu De Lanessan (đơn giản hóa), mẫu sinh vật |
| Chương 3 | Con dấu, bia chủ quyền 1956 | Phòng văn khố, băng chuyền |
| Chương 4 | Nhà giàn DK1, vỏ tàu ĐNa 90152 | Tàu khảo sát, phao, tàu cá, tuabin gió, vườn rau, cây bàng vuông |
| Nhân vật | Tượng gỗ/quân cờ cách điệu (pawn/meeple) tĩnh cho Thực tập sinh, thủy thủ, Cai thuyền, kỹ thuật viên, chuyên viên, khảo sát viên và Đại diện phản biện (không gắn xương rigging) | Không dùng góc nhìn thứ nhất và không dùng hoạt ảnh xương 3D; toàn bộ phần dẫn truyện và đối thoại sử dụng bộ chân dung NPC 2D biểu cảm trong khung thoại giấy dó. |

### Hình ảnh 2D

- Bộ giao diện giấy dó: khung thoại, nút, bảng, dấu triện, biểu tượng
- **Bộ chân dung NPC 2D biểu cảm:** 6 nhân vật gồm Thực tập sinh Gen Z, Cai thuyền, Kỹ thuật viên trạm 48860, Chuyên viên văn khố, Khảo sát viên trẻ, Đại diện phản biện (mỗi nhân vật 2–3 sắc thái biểu cảm).
- Khung Thẻ Di Sản và 18 hình minh họa cho 18 thẻ
- 5 huy hiệu
- Các mảnh bản đồ cổ để ghép, vẽ lại theo phong cách của game dựa trên bản đồ gốc
- Mẫu công văn và mẫu giấy giả
- 3–4 tranh tĩnh cho cutscene 1951 (có làm thêm chuyển động nhẹ)
- Bộ biểu tượng cho các vật phẩm trong hộp hồ sơ (khoảng 10 món)

### Âm thanh

| **Loại** | **Số lượng** | **Nguồn** |
| --- | --- | --- |
| Nhạc nền | 7 bản (6 màn và 1 bản tưởng niệm) | Pixabay Music hoặc nhờ người sáng tác |
| Âm thanh nền | Khoảng 6 (sóng, gió, mưa, sấm, văn phòng, phòng lưu trữ) | Freesound (CC0) |
| Hiệu ứng | Khoảng 30 | Freesound, Kenney |
| Giọng đọc dẫn (tùy chọn) | 1 đoạn cho cutscene 1951 | Thành viên nhóm tự thu |

## 11. Phạm vi và lộ trình

Hạn nộp sản phẩm là ngày 15/3/2027. Trừ đi hai tuần nghỉ Tết, nhóm còn khoảng 13 tuần làm việc thực tế. Nhóm sẽ hoàn thiện các hệ thống dùng chung trước, sau đó làm lần lượt từng chương.

| **Giai đoạn** | **Thời gian** | **Kết quả** |
| --- | --- | --- |
| Khởi động, hệ thống chung, demo | 27/11–10/12/2026 | Bản demo sa bàn chốt phong cách: Vibecode 1 dựng khung R3F + sa bàn khối trắng 4 lớp; Vibecode 2 dựng UI giấy dó + Sổ Hải Trình + Zustand; Vibecode 3 dựng Supabase + luồng Pre/Post-test + log; Artist chốt bảng màu, xuất 3 mô hình .glb Màn mở đầu và bộ tượng nhân vật mẫu. |
| Artist giao asset Chương 1–2 | 15/12/2026 | Đủ asset cho Chương 1–2 |
| Mở đầu, Chương 1, Chương 2 | 11/12/2026–7/1/2027 | Nửa game chơi được |
| Artist giao asset Chương 3–4 | 10/1/2027 | Đủ asset cho Chương 3–4 |
| Chương 3, Chương 4 | 8/1–31/1/2027 | Đủ 4 chương |
| Nghỉ Tết | 1/2–14/2/2027 | Tạm nghỉ Tết |
| Màn kết, thẻ, âm thanh, làm đẹp | 15/2–7/3/2027 | Bản hoàn chỉnh |
| Duyệt toàn bộ chữ trong game | 7/3/2027 | Chốt toàn bộ câu chữ |
| Chơi thử với học sinh, sửa lỗi | 8/3–14/3/2027 | Bản đã sửa lỗi |
| Nộp bản hoàn chỉnh bản hoàn chỉnh | 15/3/2027 | Nộp bản hoàn chỉnh |

Cuối mỗi giai đoạn sẽ có một bản chơi thử đăng lên Vercel để artist mở link xem trực tiếp. Mốc ngày 10/12 là bản demo sa bàn dùng để chốt phong cách hình ảnh.

**Bắt buộc có trong bản nộp**

- Đủ 6 màn và 18 Thẻ Di Sản
- Hệ thống ghi log và mã ẩn danh cho thực nghiệm
- Chế độ Thư thả, gợi ý, tự lưu
- Hai Trang Tưởng niệm
- Chạy được 30 FPS trên máy phòng lab

**Nếu trễ tiến độ, cắt theo thứ tự sau**

- Góc Giám Định Sử Học
- Bảng xếp hạng và chia sẻ thẻ
- Hoạt động D của Chương 4: rút gọn chỉ còn phần xem mô hình vỏ tàu và 7 sắc bằng
- Phần sửa 4 linh kiện ở Chương 2C: thay bằng một đoạn cutscene ngắn

Tuyệt đối không cắt phần log nghiên cứu, nội dung 18 thẻ và hai Trang Tưởng niệm; nếu cắt, khóa luận sẽ thiếu dữ liệu hoặc hụt nội dung cốt lõi.

## 12. Concept Art & Minh họa giao diện (Moodboard)

Bộ ảnh minh họa giao diện thực tế (tỷ lệ 16:9 Desktop Web) thể hiện sự kết hợp giữa sa bàn 3D low-poly góc nhìn 3/4, hiệu ứng mặt cắt công trình (Cutaway) và hệ thống khung thoại chân dung NPC 2D trên nền giấy dó:

- **Concept 1 — Chương 1: Thủy thủ Đội Hoàng Sa (1836):** Sa bàn cận cảnh 3/4 cồn cát Hoàng Sa với miếu, bia đá, 10 cọc gỗ khắc chữ, Sổ Hải Trình bên trái và chân dung NPC Cai thuyền 2D dẫn nhiệm vụ. Xem ảnh gốc tại HaiTrinhKy_Concept_Chuong1_DoiHoangSa.png.
- **Concept 2 — Chương 2: Đêm bão ở Trạm Khí tượng 48860 (1884–1954):** Sa bàn đảo Pattle trong giông bão với hải đăng quét sáng, hiệu ứng mặt cắt mái nhà trạm 48860 lộ không gian máy phát điện bên trong, Thẻ Di Sản lấp lánh và chân dung NPC Kỹ thuật viên 2D. Xem ảnh gốc tại HaiTrinhKy_Concept_Chuong2_Tram48860.png.
- **Concept 3 — Chương 4: Khảo sát viên trẻ & Số hóa di sản (1975–2026):** Sa bàn quần đảo Trường Sa rực nắng với mảng xanh bàng vuông, vườn rau, tuabin gió, nhà giàn DK1, mô hình quét laser 3D vỏ tàu ĐNa 90152 và chân dung NPC Khảo sát viên trẻ 2D. Xem ảnh gốc tại HaiTrinhKy_Concept_Chuong4_DaoXanh2026.png.

## 13. Đề xuất cơ chế bổ sung (chờ nhóm duyệt, 03/12/2026)

Sáu cơ chế dưới đây học từ các serious game đã thành công, cộng thêm bộ quy tắc dễ chơi. Các mục 1–11 chưa thay đổi cho tới khi nhóm và artist duyệt. Mọi câu chữ lịch sử mới đều ghi TODO(su), chờ người duyệt sử liệu chốt.

### Nguyên tắc

- Dùng lại hệ thống đã có: khung thoại chân dung NPC, cận cảnh 3/4, máy đấu trí thẻ bài, Sổ Hải Trình.
- Không làm game khó hơn: mỗi cơ chế chỉ thêm tối đa một thao tác bấm chuột, hoặc không thêm thao tác nào.
- Tổng thời lượng giữ quanh 33 phút; phần tăng thêm phải được rút bù ở chỗ khác (xem cuối mục).

### Sáu cơ chế đề xuất

#### 1. Gọi tên thủ đoạn

- Học từ: Bad News (Đại học Cambridge, 2018).
- Áp dụng ở: 4C Diễn đàn Luật Biển và phần bác tin đồn ở 2C.
- Người chơi làm: ngoài chọn thẻ phản bác, người chơi nhận ra thủ đoạn của luận điệu sai, ví dụ cắt xén ngữ cảnh, đánh tráo khái niệm, dùng sức mạnh thay lý lẽ, bịa nguồn (TODO(su): chốt danh sách thủ đoạn).
- Giữ cho dễ: vòng 1–2 game tự gắn nhãn thủ đoạn để người chơi chỉ cần đọc; vòng 3–5 người chơi chọn 1 trong 2 nhãn; chọn sai thì hiện giải thích 1 câu rồi đi tiếp.
- Giá trị cho khóa luận: dạy kỹ năng nhận diện tin sai dùng lại được (lý thuyết tiêm chủng tâm lý). Post-test có thể thêm 2 câu về luận điệu mới chưa gặp trong game để đo khả năng chuyển giao.

#### 2. Kiểm chứng sau mỗi chương

- Học từ: Attentat 1942 (Charles Games, làm cùng nhà sử học Đại học Charles).
- Người chơi làm: cuối mỗi chương trả lời 1 câu "Có thật hay hư cấu?", ví dụ "Cai thuyền là người có thật?" → Hư cấu, tổng hợp từ Phủ Biên Tạp Lục.
- Giữ cho dễ: 1 câu mỗi chương, chỉ có 2 nút.
- Giá trị cho khóa luận: thể hiện trụ cột Trung thực và trang trọng; trả lời trước câu hỏi "game hư cấu có làm sai lệch nhận thức không". Thay cho Góc Giám Định Sử Học đang đứng đầu danh sách cắt ở mục 11. Thêm màn ghi công tên người duyệt sử liệu.

#### 3. Thư gửi đời sau

- Học từ: Valiant Hearts, This War of Mine (kể lịch sử qua con người).
- Người chơi làm: cuối mỗi chương, cha ông để lại 2 dòng viết tay bên lề Sổ Hải Trình gửi con cháu, nhắc đúng việc người chơi vừa làm (TODO(su)). Lời cam kết 140 ký tự ở Màn kết trở thành thư trả lời của người chơi.
- Giữ cho dễ: chỉ đọc, không thao tác.
- Giá trị cho khóa luận: tạo mạch cảm xúc gia tộc, hỗ trợ thang đo niềm tự hào và thái độ.

#### 4. Bằng chứng do chính bạn làm ra

- Học từ: Valiant Hearts (hiện vật gắn với hành trình của nhân vật).
- Người chơi thấy: ở 2C và 4C, thẻ ghi đúng những gì người chơi đã làm, ví dụ "10 cọc bạn dựng năm 1836", "3 bản tin bạn phát đêm bão".
- Giữ cho dễ: không thêm thao tác; chữ trên thẻ tự đổi theo dữ liệu đã lưu.
- Giá trị cho khóa luận: biến trụ cột Tự tay làm ra bằng chứng thành cảm giác sở hữu thật.

#### 5. Hiện vật cầm tay

- Học từ: Valiant Hearts (thẻ tư liệu mở ra từ đồ vật).
- Người chơi làm: với 4 thẻ chính (mỗi chương 1 thẻ), bấm vào chỗ sáng trên hiện vật như chữ khắc trên cọc hay số hiệu trên con dấu, rồi thẻ mới lật ra.
- Giữ cho dễ: không xoay vật 3D, chỉ một cú bấm.
- Chi phí: cần artist làm 4 hiện vật cận cảnh; ưu tiên thấp nhất.

#### 6. Gói cho giáo viên (ngoài game)

- Học từ: Mission US (đài THIRTEEN, Mỹ).
- Nội dung: mỗi chương 1 trang gồm mục tiêu, 3 câu hỏi thảo luận và liên hệ chương trình Lịch sử THPT; kèm ma trận mục tiêu học → hoạt động → câu pre/post-test → sự kiện log.
- Giá trị cho khóa luận: chứng minh mục tiêu, hoạt động và cách đo khớp nhau (constructive alignment). Chỉ cần viết tài liệu, không cần code.

### Quy tắc dễ chơi (đề xuất thêm vào mục 6)

- Mỗi hoạt động chỉ giới thiệu một thao tác mới, do NPC nói trong 1 câu rồi người chơi làm thử ngay; không có màn hướng dẫn riêng.
- Mỗi lần chọn có tối đa 3 lựa chọn.
- Chơi trọn game chỉ bằng chuột trái; bàn phím là cách phụ.
- Luôn thấy việc tiếp theo nhờ dòng nhắc nhiệm vụ ghim ở góc trên, áp dụng cho cả 4 chương.
- Đo độ dễ: mục tiêu SUS từ 68 trở lên. Trước buổi thực nghiệm cho 3–5 người ít chơi game thử; chỗ nào họ đứng yên quá 20 giây (đã có trong log) thì sửa.

### Thứ tự ưu tiên và thời lượng

- Làm sớm vì ảnh hưởng tới bộ câu hỏi test: cơ chế 1 và 6.
- Rẻ, làm khi dựng từng chương: cơ chế 3 và 4.
- Làm nếu kịp: cơ chế 2 và 5.
- Đủ 6 cơ chế làm game dài thêm khoảng 3 phút. Nhóm cần chốt phần rút bù, ví dụ 4A Bản tin từ 1 phút xuống 30 giây hoặc rút ngắn cutscene kết Chương 2.

### Khung lý thuyết gợi ý cho khóa luận

- Thuyết tự quyết (Self-Determination Theory): tự chủ (tự chọn thứ tự hoạt động), năng lực (không thua, nhìn thấu thủ đoạn), gắn kết (mạch gia tộc, thư gửi đời sau).
- Chu trình học trải nghiệm Kolb: vòng làm → thấy hậu quả → nghe giải thích → làm lại.
- Lý thuyết tiêm chủng tâm lý (Roozenbeek và van der Linden): cơ sở cho cơ chế 1.
- Constructive alignment (Biggs): cơ sở cho ma trận ở cơ chế 6.
- Cần kiểm tra lại trích dẫn trước khi đưa vào khóa luận.

## 14. Đề xuất camera hai tầng và nhân vật 3D (chờ nhóm duyệt, 08/12/2026)

Artist đề xuất dựng nhân vật bằng 3D, biểu cảm 2D giữ vai trò bổ trợ. Nhóm đề xuất kèm theo cách quay hai tầng dưới đây. Các mục 1–11 giữ nguyên cho tới khi nhóm và artist duyệt. Ảnh tham khảo (6 ảnh do nhóm tạo ngày 08/12/2026) lưu trong repo tại design/art/reference/, kèm danh sách lỗi sử liệu cần tránh.

### Hai tầng camera

- **Tầng 1, góc 3/4 từ trên cao:** sa bàn, 1A Hải trình, 1C Đo rạn, 4B Hải đồ pháp lý. Khi ghép hải đồ, lái thuyền dò độ sâu và né rạn san hô, góc nhìn cao giúp người chơi làm chủ không gian và hiểu giá trị địa lý của hải trình. Giữ cách chơi hiện tại, nâng phong cách theo ảnh tham khảo.
- **Tầng 2, góc thứ ba sau lưng nhân vật:** 4 cao trào 1B, 2B, 3B, 4D. Khi thuyền cập cồn cát Hoàng Sa, camera trượt mượt xuống sau lưng nhân vật. Người chơi đi tới từng vị trí để đóng cọc, trồng cây, dựng bia, nên mỗi việc thành một trải nghiệm tại hiện trường thay vì bấm nút trên bản đồ.
- **Giữ nguyên:** khung thoại chân dung NPC 2D, các mini-game bàn làm việc 2D (2C, 3A, 3C, 4C) và Sổ Hải Trình.

### Điều khiển ở góc thứ ba

- Nhấp chuột vào mặt đất để đi tới; nhấp vào vật phát sáng thì nhân vật tự đi tới và làm. W A S D để đi, E hoặc Space để tương tác là cách phụ.
- Camera tự đi theo nhân vật; kéo chuột phải để xoay nhẹ. Không cần nhắm, không có thao tác nhảy hay chạy.
- Khung nhiệm vụ giấy dó ở góc trên trái giữ một dòng nhắc; bộ đếm (ví dụ cọc mốc 4/10) chỉ hiện cho việc đang làm, để không dồn nhiều nhiệm vụ cùng lúc.

### Phạm vi và tài nguyên

- **Nhân vật:** một thân người gốc low-poly có xương, thay trang phục theo vai (thủy binh, Cai thuyền, kỹ thuật viên, chuyên viên, khảo sát viên, kiều bào). Khoảng 3.000–5.000 tam giác mỗi nhân vật, dùng chung một ảnh bảng màu.
- **Hoạt ảnh:** đứng, đi, đóng cọc, trồng cây, cầm vật, chèo thuyền. Mượn thư viện hoạt ảnh có sẵn (ví dụ Mixamo) rồi chỉnh lại.
- **Hiệu năng:** mỗi cảnh cận cảnh tối đa 4–6 NPC, ánh sáng nướng sẵn; vẫn giữ mục tiêu 30 FPS trên Intel UHD và dưới 100.000 đa giác ở mục 8.
- **Mục sẽ sửa nếu duyệt:** mục 1 (Phong cách), 3 (Khoảnh khắc cận cảnh), 6 (Điều khiển), 7 (Thế giới 3D), 10 (dòng Nhân vật, bỏ ghi chú "không gắn xương rigging") và 11 (lịch giao asset của artist).

### Lưu ý sử liệu cho ảnh tham khảo

- Máy kinh vĩ ba chân là dụng cụ hiện đại. Năm 1836 dùng dây dò quả chì, la bàn và cọc tiêu.
- Đảo Hoàng Sa là đảo san hô, cát trắng, cây phong ba, bàng vuông, muống biển. Không có tảng đá granite lớn hay rừng dừa dày.
- Lá cờ hình thoi đỏ vàng xanh và tháp canh đá ở cửa Tư Dung không có căn cứ; cần thay theo tư liệu (TODO(su)).
- Tháp gỗ dựng giữa biển trong cảnh hải trình không có thật.
- Bình tưới và xô kim loại trông hiện đại; thay bằng gàu, chum, thùng gỗ.
- Cách thể hiện mộc bài, bia và cọc mốc năm 1836 cần người duyệt sử liệu xác nhận (TODO(su)).

### Bước tiếp theo

- Viết ADR-0004 trong repo cho quyết định camera hai tầng.
- Dựng bản thử 1B ở góc thứ ba với nhân vật tạm, đo FPS ở chất lượng Thấp.
- Trình bày tại buổi demo chốt phong cách ngày 10/12/2026 cùng ảnh tham khảo đã sửa lỗi sử liệu.

## 15. Đề xuất nâng cấp 3D, nhân vật người chơi và sửa mốc thời gian (đã duyệt, 17/12/2026)

Nhóm và artist thống nhất các hướng dưới đây ngày 17/12/2026. Mục này bổ sung và điều chỉnh mục 14. Các mục 1–11 giữ nguyên cho tới khi nhóm duyệt.

### Sửa mốc khởi đầu (sử liệu)

- Năm 1490 là năm của bộ bản đồ Hồng Đức, khi đó chưa có Bãi Cát Vàng. Bãi Cát Vàng xuất hiện lần đầu trong Toản tập Thiên Nam Tứ Chí Lộ Đồ Thư của Đỗ Bá (khoảng 1686), sau được chép vào tập Hồng Đức bản đồ. Đội Hoàng Sa ra đời ở thế kỷ XVII. Đây là góp ý của artist, nhóm đã đối chiếu nguồn.
- Đề xuất đổi mốc bắt đầu từ 1490 sang thế kỷ XVII ở: bảng cấu trúc mục 3 (Chương 1 và Màn kết), tiêu đề Chương 1 ở mục 4 (1490–1838) và thanh trượt thời gian của Màn kết (1490–2026). Thẻ Di Sản 1 giữ nguyên vì đã ghi đúng cả 1490 và 1686.
- Cách ghi mốc mới (ví dụ "thế kỷ XVII – 2026" hay bắt đầu từ 1686) chờ người duyệt sử liệu chốt (TODO(su)).

### Nhân vật người chơi

- Người chơi chọn 1 trong 3 nhân vật 3D do artist làm, thay cho 4 avatar hiện có ở Màn mở đầu. Chân dung 2D trong khung thoại vẽ theo đúng 3 nhân vật này.
- Ba nhân vật dùng chung một bộ xương người tiêu chuẩn với NPC (tương thích Mixamo) và xuất định dạng GLB, để mọi nhân vật dùng chung một bộ hoạt ảnh.

### Di chuyển có dẫn đường (thay phần "Điều khiển ở góc thứ ba" của mục 14)

- Người chơi không đi lại tự do và không dùng W A S D. NPC hoặc Sổ Hải Trình giao việc, rồi một điểm sáng hiện ở nơi cần tới.
- Người chơi nhấp vào điểm sáng, nhân vật tự đi theo lối định sẵn tới nơi, camera bám sau lưng. Tới nơi thì hiện thao tác của việc đó.
- Áp dụng cho các cảnh đặt chân 1B, 2B, 3B, 4D. Các cảnh khác giữ góc 3/4 như mục 14. Cách này giữ khung 33 phút và cách ghi log hiện có.

### NPC, cảnh vật và nguồn asset

- NPC, cảnh vật và mặt nước do 3 thành viên lập trình làm, dựa trên asset miễn phí, ưu tiên giấy phép CC0 (Quaternius, Kenney, Poly Haven) và Mixamo cho hoạt ảnh. Poly Pizza và Sketchfab chỉ dùng model có giấy phép rõ; model CC-BY phải ghi tên tác giả.
- Blender dùng để chỉnh asset (tỉ lệ, hình dáng cho đúng thời kỳ, bảng màu chung, giảm đa giác, nướng ánh sáng) rồi xuất GLB. three.js lo ghép cảnh, mặt nước, camera và tương tác.
- Asset mang phong cách phương Tây hoặc cướp biển phải sửa hoặc bỏ. Trang phục NPC thời Nguyễn và đồ vật riêng như ghe bầu, miếu, bia cần người duyệt sử liệu xem (TODO(su)).
- Mọi asset được ghi vào một bảng nguồn và giấy phép, đưa vào phụ lục khóa luận.

### Máy chạy và hiệu năng

- Game chạy trên máy của nhóm (Core i9-12900H, RTX 3060 Laptop, màn hình 2560×1600), không phát hành công khai. Chrome phải được đặt dùng card RTX trong cài đặt đồ họa của Windows.
- Thêm mức đồ họa "Cao" cho máy này: cho phép thêm hiệu ứng ánh sáng, bóng đổ và texture lớn hơn, mục tiêu 60 FPS. Mức "Thấp" giữ nguyên làm phương án dự phòng.
- Nếu duyệt, sửa giới hạn hiệu năng ở mục 8 và mục 14: mục tiêu 30 FPS trên Intel UHD không còn là mức chính.

### Bước tiếp theo

- Làm hoàn chỉnh một cảnh mẫu là đảo 1B: Cai thuyền, Chánh đội trưởng, nhân vật người chơi tạm, di chuyển có dẫn đường, nâng chất cảnh vật và mặt nước.
- Nhóm và artist xem cảnh mẫu rồi mới làm 2B, 3B, 4D.
- Chốt phiên bản game trước buổi thực nghiệm, không thay đổi game trong lúc thu số liệu.

## 16. Chặng 1A lái ghe góc sau và các chỉnh sửa sau buổi chơi thử (đã chốt, 19/12/2026)

Sau khi chơi thử cảnh mẫu 1B, nhóm chốt các thay đổi dưới đây ngày 19/12/2026. Mục này bổ sung và điều chỉnh mục 14 và 15. Các mục 1–11 giữ nguyên cho tới khi nhóm duyệt.

### Chặng 1A: lái ghe góc sau (thay phần 1A ở tầng 1 của mục 14)

- Chặng 1A không còn nhìn sa bàn góc 3/4. Người chơi ra biển cỡ thật như ở 1B, máy quay đặt sau lái ghe bầu, người chơi tự cầm lái.
- Phím A và D bẻ lái né rạn. Phím S thả dây dò quả chì để đo độ sâu. Ghe chạy với tốc độ cố định.
- Phao hoặc vệt nước báo luồng đi. Vào luồng cạn thì ghe cọ san hô và lùi lại, không mất gì.
- Hết mỗi chặng, máy quay nâng lên cho thấy đường đã đi rồi hạ lại sau lái. Có 3 chặng, tổng 2,5 phút.
- Phần ghép mảnh bản đồ 2D và 2 trang nhật ký hàng hải phương Tây giữ nguyên dạng bảng 2D.
- Chặng 1C và 4B vẫn giữ góc 3/4.

### Cùng đợt

- Còn 3 nhân vật để chọn, 2 nam 1 nữ, chỉ cho vai năm 2026.
- Ở 1B, người chơi đi tự do bằng W A S D hoặc bấm xuống đất (thay cách đi có dẫn đường ở mục 15, chốt ngày 18/12). Mũi tên 3D chỉ xuống đánh dấu việc cần làm.
- La bàn đồng làm hoàn toàn bằng 3D: đặt 3 mảnh đồng vào 3 khe, bánh răng quay, la bàn chìm xuống, mặt bàn tách ra và sa bàn dâng lên.
- Bảng gỗ 3D nhỏ, cắm cố định trên sa bàn, chỉ ghi tên hai quần đảo. Tên các đảo nhỏ hiện khi phóng to.
- Miếu, bia và ghe làm chi tiết, có texture, mang dáng Việt Nam. Cây, đất và cỏ giữ low-poly. TODO(su): cần duyệt cách thể hiện miếu, bia và ghe năm 1836.

### Mục sẽ sửa nếu duyệt

- Mục 4 Chương 1 (cột hoạt động A), mục 6 (thêm phím A, D, S), mục 14 (bỏ 1A khỏi tầng 1).
