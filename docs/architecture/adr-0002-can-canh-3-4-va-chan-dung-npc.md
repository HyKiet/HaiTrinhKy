# ADR-0002: Bỏ góc nhìn thứ nhất, thêm cận cảnh 3/4 và hệ thống chân dung NPC 2D

## Status
Proposed (chờ cả nhóm đọc và chấp nhận; phần đổi `src/contracts/` cần 2 người duyệt)

## Date
2026-11-30

## Context
GDD trên Google Docs được sửa trong ngày 30/11/2026 (revision `AHj4eMSz…`, đã chép lại vào
`design/gdd/hai-trinh-ky-gdd.md`). So với bản ADR-0001 dựa vào:

1. **Bỏ hẳn góc nhìn thứ nhất** (GDD 3 "Khoảnh khắc cận cảnh & mặt cắt"). Bốn cao trào (1B hạ cọc, 2B đêm bão,
   3B dựng bia 1956, 4D đảo xanh 2026) là **camera tự lướt zoom cận cảnh 3/4 trên chính sa bàn**; nhà trạm 48860
   nhấc/mờ mái (mesh `roof_`) để lộ bên trong (Cutaway). Điều khiển: nhấp vào chỗ phát sáng, kéo chuột phải xoay
   nhẹ quanh tâm công trình, chuột trái hoặc Space để sang lượt thoại (GDD 6).
2. **Vòng lặp thứ tư: đối thoại qua chân dung NPC 2D** (GDD 3 mục (4), GDD 7 "Hệ thống chân dung NPC 2D", GDD 10).
   Khung thoại giấy dó ở cạnh dưới, 6 nhân vật (Thực tập sinh Gen Z, Cai thuyền, Kỹ thuật viên trạm 48860, Chuyên
   viên văn khố, Khảo sát viên trẻ, Đại diện phản biện), mỗi người 2–3 biểu cảm (bình tĩnh, lo lắng/khẩn trương,
   tự hào). 4C: hai chân dung đối đầu, rung khung thoại và Đại diện phản biện chuyển biểu cảm lúng túng khi bị bác trúng.

Code hiện có `ActivityStage = 'firstPerson'`, `engine3d/FirstPerson.tsx` (đi bộ, va chạm, tự quay mặt),
`state/fpStore.ts`, `ui/hud/FirstPersonHud.tsx` và cảnh `scenes3d/Ch1Island.tsx` chơi bằng góc nhìn thứ nhất.
Lời dẫn mỗi hoạt động (`ActivityDef.line`) hiện là chữ không gắn người nói.

## Decision
1. **Hợp đồng** (`src/contracts/`):
   - `ActivityStage`: đổi `'firstPerson'` thành `'closeup'` (cận cảnh 3/4 trên sa bàn). Telemetry không ghi stage,
     nên **schema log không đổi**, không tăng `TELEMETRY_SCHEMA_VERSION`.
   - Thêm `contracts/dialogue.ts`: `SpeakerId` (6 nhân vật GDD + `narrator` cho lời dẫn của Sổ, không có chân dung),
     `Expression` (`calm`, `worried`, `proud`, `flustered`), `DialogueLine { speaker, expr?, text }`, `CharacterDef`.
2. **Nội dung** (`src/content/`): `characters.ts` (tên hiển thị, chú thích hư cấu, biểu cảm có tranh, màu nhấn) và
   `dialogues.ts` (ai nói lời dẫn của từng hoạt động, với biểu cảm nào). Lời dẫn vẫn lấy từ `ActivityDef.line` đã có,
   không viết chữ mới; câu thoại mới về sau ghi `TODO(su)` cho tới khi được duyệt.
3. **Trạng thái** (`src/state/dialogueStore.ts`): hàng đợi câu thoại, `say()` / `next()` / `clear()`. Không lưu vào save.
   Khi khung thoại đang mở, đồng hồ gợi ý của hải âu tạm dừng (quy tắc thực nghiệm "đồng hồ gợi ý dừng khi có bảng chữ
   đang mở").
4. **Giao diện** (`src/ui/dialogue/`):
   - `Portrait`: ảnh `public/portraits/<speaker>-<expr>.webp` do artist giao; chưa có ảnh thì vẽ bóng bán thân bằng SVG
     nét mực theo màu nhấn của nhân vật, đổi chân mày/miệng theo biểu cảm.
   - `SpeakerLine`: chân dung nhỏ + tên + lời, gắn vào `SheetFrame` / `DeskFrame` / `ActivityStub` thay cho dòng lời dẫn
     trơn. Khi người chơi vừa làm sai, chân dung chuyển sang `worried` vài giây (phản hồi trực tiếp thao tác, GDD 3 (4)).
   - `DialogueBox`: khung thoại hội thoại nhiều lượt ở cạnh dưới màn hình, gõ chữ dần, chuột trái hoặc Space để sang
     lượt (bấm khi chữ đang chạy thì hiện hết câu). Không phủ tối cả màn hình nên không chặn luồng chơi. Dùng cho các
     khoảnh khắc cận cảnh (PR 3) và 4C (PR 4).
5. **Thứ tự làm** (mỗi bước một PR nhỏ):
   - PR 1 `docs`: chép GDD, ADR này, cập nhật systems-index, MAP-DESIGN.
   - PR 2 `feat`: hợp đồng + hệ thống đối thoại (mục 1–4). Cảnh 1B vẫn chạy bằng `FirstPerson` cho tới PR 3.
   - PR 3 `feat` (luồng 3D): `CloseupRig` (camera lướt tới công trình, chỉ xoay trong cung hẹp quanh tâm),
     `Cutaway` (mờ/nhấc mesh `roof_`), làm lại 1B thành cảnh cận cảnh nhấp trực tiếp (giữ `ch1Store`, `IslandPanels`),
     xóa `FirstPerson`, `FirstPersonHud`, `Npc`; thu `fpStore` lại còn toast / note / tasks.
   - PR 4 `feat` (luồng UI): 4C đối đầu hai chân dung; bàn làm việc 2D trượt lên đè sa bàn; bố cục HUD theo moodboard
     GDD 12 (nhiệm vụ ở trên, Sổ bên trái, thoại ở dưới, hải âu trên khung thoại).

### Tiến độ (01/12/2026)
- PR 1, PR 2: xong.
- PR 3 cho Chương 1: xong. `engine3d/closeup/` (CloseupCamera, ClickSpot), `ui/hud/CloseupHud.tsx`,
  `state/closeupStore.ts` (thay fpStore), 1B làm lại thành cận cảnh 3/4 (đặt miếu, dựng bia, nước dâng thấy được, tàu
  buôn tránh rạn / mắc cạn trên cảnh 3D). Đã gỡ `FirstPerson.tsx`, `Hotspot.tsx`, `FirstPersonHud.tsx`.
  Cận cảnh 2B, 3B, 4D: xong (xem dưới).
- PR 3 cho 2B (07/12/2026): `scenes3d/Ch2Station.tsx` (trạm 48860 đêm bão trên đảo Hoàng Sa, tạm mượn địa hình
  MapHoangSa1836 của 1B), `engine3d/closeup/Cutaway.tsx` (nhấc + làm mờ mọi node `roof_…`, nhận cả node trong file
  .glb), `World mood="storm"` + `engine3d/StormWeather.tsx` (trời navy, mưa, chớp, sấm), `Ocean look` (biển đêm),
  `CloseupCamera polar` (nhìn dốc hơn để thấy sâu vào nhà), `SheetFrame dock="right"` (bảng neo cạnh phải, hải âu
  hiện bên trái bảng), `state/ch2Store.ts` (bảng 2D ghi điện, số bản tin, lần hụt; cảnh 3D đọc).
  Không thêm thao tác 3D: vào cảnh thì mái nhấc, Kỹ thuật viên nói lời dẫn, nói xong bảng máy phát + điện đài tự mở
  và đồng hồ mới chạy. Phát bản tin: sóng vô tuyến tỏa từ cột ăng-ten, máy quay lùi ra, con tàu vòng ngoài rạn vào chỗ
  khuất gió phía tây nam. Bằng chứng: `production/qa/evidence/can-canh-2b/`.
- PR 3 cho 3B (07/12/2026): `scenes3d/Ch3Stele.tsx` (đảo Trường Sa 1956, tạm mượn địa hình MapHoangSa1836 qua
  `scenes3d/borrowedIsland.ts`, dùng chung với 2B). Thao tác 3D đầu tiên ngoài nhấp chuột: **kéo thả** bia chủ quyền
  từ thùng gỗ và con dấu xác nhận từ ghế gỗ lên bệ đá (GDD 4 Chương 3B), bằng pointer capture + tạm tắt xoay máy quay
  trong lúc kéo; cách thay cho bàn phím là bấm nhãn của vật rồi bấm bệ (`ClickSpot`). Lọt giấy giả ở 3A: thả bia lên
  bệ thì bia chao rồi đổ về thùng, Chuyên viên văn khố cảnh báo, bảng 2D (cạnh phải) hiện chỗ sửa giấy tờ, sửa xong
  dựng tiếp tại chỗ. Đóng dấu in vết son lên mặt bệ, rồi nện ba nhát đúng nhịp (nhịp đóng cọc của Chương 1): mỗi nhát
  trúng bia lún xuống hốc bệ, máy quay rung. `state/ch3Store.ts` thêm `stele` (không lưu vào save) cho hai bên đọc.
  Gợi ý hải âu theo từng bước (`content/ch3.ts STELE_HINTS`). Bằng chứng: `production/qa/evidence/can-canh-3b/`.
- PR 3 cho 4D (07/12/2026): `scenes3d/Ch4Island.tsx` (đảo Trường Sa 2026 rực nắng, tạm mượn địa hình
  MapHoangSa1836 qua `borrowedIsland.ts`). Bấm vòng sáng (hoặc nhãn) để lắp vườn rau, dựng hai tuabin gió, trồng ba
  cây bàng vuông non, có đoàn kiều bào đứng cạnh; mỗi lần đặt, vòng xanh tỏa ra và cỏ, hoa, bụi cây quanh chỗ đó mọc
  dần (nửa bán kính rồi đủ bán kính), công trình cùng mọc trên sa bàn (GDD 4D cột Phản hồi). Bấm ống nhòm ở bờ tây
  nam thì máy quay lùi ra thấy nhà giàn DK1 ngoài khơi (khoảng cách thu nhỏ). Xong việc trên đảo thì bấm Bàn số hóa
  dưới mái bạt: bảng 2D cạnh phải mở khung kính lúp `scenes3d/HullScan.tsx` (Canvas nhỏ riêng): giàn laser chạy dọc
  vỏ tàu ĐNa 90152 dựng bằng code nhưng chỉ ghi được điểm trên mặt đang quay về máy quét, người chơi kéo chuột hoặc
  bấm nút xoay cho tới khi đủ 90 % điểm; điểm đã quét hiện thành đám mây điểm. Sau đó mở bảy cuộn sắc bằng (mặt giấy
  chỉ có nét mực tượng trưng, chờ tư liệu đã duyệt, `TODO(su)`). Mỗi việc xong, Khảo sát viên trẻ kể câu của việc đó
  (`content/ch4.ts ISLAND_TASKS`), câu sau chờ câu trước. `state/ch4Store.ts` (không lưu vào save) cho hai bên đọc;
  gợi ý hải âu theo từng bước (`GREEN_HINTS`). Công trình gộp khối thành một lưới mỗi vật (ít lệnh vẽ).
  Bằng chứng: `production/qa/evidence/can-canh-4d/`.
- Dẫn truyện bằng khung thoại từ lúc vào game tới hết Chương 1 (`content/narration.ts`, chữ nháp `TODO(su)`):
  - Bắt đầu mỗi hoạt động của Màn mở đầu và Chương 1, `ActivityHost` cho nhân vật nói lời dẫn (`ActivityDef.line`)
    trong khung thoại; hoạt động đầu màn thêm lời vào màn. Bảng hoạt động không lặp lại lời dẫn, trượt xuống nhường
    chỗ khi đang nói.
  - Lời ở các mốc: soi ra từng con số, xong sa bàn, từng chặng hải trình, ghi chép phương Tây, bảng chọn B/C, xong
    đo rạn, xong việc trên đảo, ghép xong Toàn đồ 1838. Xong hoạt động thì nói hết lượt rồi mới sang việc sau.
  - Làm sai: chân dung người phản ứng (Thực tập sinh ở Màn mở đầu, Cai thuyền ở Chương 1) lo lắng, hiện cạnh lời
    giải thích (`FailNote`, `SlotMatch failSpeaker`).
  - Lời dẫn của Sổ Hải Trình (`narrator`) có hình tạm: cuốn sổ bìa da (`content/characters.ts NARRATOR`).
  - Chương 2–4 (07/12/2026): dẫn truyện cùng cách đó. Đầu chương Thực tập sinh lên tiếng rồi tới NPC của chương
    (Kỹ thuật viên, Chuyên viên văn khố, Khảo sát viên trẻ); mỗi hoạt động có thao tác được NPC chỉ cách làm trong
    một lượt; xong việc thì NPC nói lời kết; Chương 4 hỏi chọn B hoặc D trước. Hoạt động cận cảnh (1B, 2B, 3B, 4D)
    tự nói lời dẫn khi máy quay đã lướt xuống.
  - Đồng hồ trong mini-game dừng khi khung thoại đang mở: băng chuyền 3A/3C, đồng hồ bản tin và máy phát 2B, đồng
    hồ 30 giây mỗi vòng ở 4C. Đoạn phim phụ đề (`ui/activity/Captions`) dừng và ẩn phụ đề khi nhân vật nói.
  - Phim bàn giao 1951–1954 và tháng 4/1975 không đọc lời dẫn trước phim vì phụ đề đã kể đúng nội dung đó
    (`CAPTION_ONLY`).
  - 3B: lọt giấy giả ở 3A thì Chuyên viên văn khố cảnh báo qua khung thoại ngay tại chỗ dựng bia (GDD 4 Chương 3B),
    lúc bia thả lên bệ không đứng được.
  - Màn kết vẫn hiện chữ trong bảng hoạt động (`NARRATED_SCENES` không có `outro`).

### Tranh chân dung cần giao (thay tranh tạm SVG, không phải sửa code)
Thả vào `public/portraits/`, `.webp`, ≤ 1024 px, khung dọc tỉ lệ khoảng 6:7. Thiếu biểu cảm nào thì game dùng `calm`.

| Người nói | File |
| --- | --- |
| Thực tập sinh (4 avatar `a`–`d`) | `intern-a-calm.webp`, `intern-a-worried.webp`, `intern-a-proud.webp` … tới `intern-d-…` |
| Sổ Hải Trình (lời dẫn) | `narrator-calm.webp` |
| Cai thuyền | `caiThuyen-calm.webp`, `caiThuyen-worried.webp`, `caiThuyen-proud.webp` |
| Kỹ thuật viên, Chuyên viên văn khố, Khảo sát viên trẻ | `kyThuatVien-…`, `chuyenVien-…`, `khaoSatVien-…` (calm, worried, proud) |
| Đại diện phản biện | `phanBien-calm.webp`, `phanBien-flustered.webp` |

## Alternatives considered
- **Giữ góc nhìn thứ nhất song song với cận cảnh 3/4**: trái GDD ("loại bỏ hoàn toàn"), gấp đôi việc 3D, nặng hơn cho
  máy Intel UHD. Loại.
- **Gắn người nói thẳng vào `ActivityDef` (thêm trường `speaker`)**: đụng thêm một hợp đồng đang dùng ở mọi chương.
  Chọn để người nói ở `content/dialogues.ts` theo mã hoạt động; nhóm đổi người nói mà không đụng `scenes.ts`.
- **Khung thoại chặn toàn màn hình khi mở hoạt động** (kiểu visual novel thuần): phải bấm qua trước khi thao tác, thêm
  thời gian vào khung 33 phút và làm hỏng `npm run test:play`. Chọn khung không phủ tối; lời dẫn mở đầu nằm ngay trong
  bảng hoạt động.

## Consequences
- Đổi tên stage chạm `content/scenes.ts` (4 hoạt động), `content.test.ts`, `ActivityHost`, `ActivityStub`.
- Chân dung SVG tạm cho phép chơi thử ngay; artist chỉ cần thả file `.webp` đúng tên vào `public/portraits/`
  (≤ 1024 px theo GDD 8), không phải sửa code.
- `docs/MAP-DESIGN.md`: các map trước ghi "Góc nhìn thứ nhất" chuyển thành "Cận cảnh 3/4"; tỉ lệ 1 đơn vị = 1 m giữ
  nguyên, nhưng PR 3 phải xem lại kích thước đảo (110 × 70 m dựng cho đi bộ) khi nhìn từ camera 3/4.
- Dòng mô tả `engine3d/` trong `CLAUDE.md` ("góc nhìn thứ nhất") sửa ở PR 3, khi code FPP thật sự bị gỡ.

## GDD Requirements Addressed
| Mục GDD | Yêu cầu | Phần của ADR |
| --- | --- | --- |
| 3 "Ba vòng lặp" (1), "Khoảnh khắc cận cảnh & mặt cắt" | Bỏ FPP; zoom cận cảnh 3/4 + Cutaway tại 4 cao trào | Quyết định 1 (`closeup`), PR 3 |
| 3 "Ba vòng lặp" (4) | Khung thoại giấy dó cạnh dưới, chân dung bán thân biểu cảm, phản hồi mọi thao tác | Quyết định 1–4 |
| 4 Chương 1B, 2B, 3B, 4D | NPC chương dẫn dắt qua khung thoại tại hiện trường | `content/dialogues.ts`, `DialogueBox` |
| 4 Chương 4C | Hai chân dung đối đầu, rung khung, biểu cảm lúng túng | `Expression.flustered`, PR 4 |
| 6 "Điều khiển" | Chuột trái / Space sang lượt thoại; kéo chuột phải xoay quanh tâm công trình | `DialogueBox`, `CloseupRig` (PR 3) |
| 7 "Giao diện 2D", 10 "Hình ảnh 2D" | 6 nhân vật × 2–3 biểu cảm, nét mực + màu nước | `content/characters.ts`, `Portrait` |
| 7 "Thế giới 3D" | Nhà trạm 48860 tách mesh `roof_` cho Cutaway | `Cutaway` (PR 3) |

## ADR Dependencies
ADR-0001 (cấu trúc thư mục, hợp đồng `ActivityDef`, registry hoạt động).

## Engine Compatibility
Web: Vite 8, TypeScript 7, React 19, three 0.187, React Three Fiber 9, Drei 10, Motion 14, Zustand 5 (theo `package.json`).
Không thêm thư viện.
