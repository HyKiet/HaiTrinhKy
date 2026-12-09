# ADR-0004: Camera hai tầng (3/4 trên cao + góc thứ ba sau lưng) và nhân vật 3D ở 4 cao trào

## Status
Proposed (chờ cả nhóm và artist duyệt GDD mục 14; chưa đổi `src/contracts/`)

## Date
2026-12-08

## Context
Artist đề xuất dựng nhân vật bằng 3D, biểu cảm 2D giữ vai trò bổ trợ. Nhóm tạo 5 ảnh tham khảo
(`design/art/reference/`) cho hướng này: nhân vật low-poly nhìn từ sau lưng, khung nhiệm vụ giấy dó, nhãn `[E] …`.
GDD trên Google Docs đã thêm **mục 14 "Đề xuất camera hai tầng và nhân vật 3D" (chờ nhóm duyệt, 08/12/2026)**,
chép vào `design/gdd/hai-trinh-ky-gdd.md`. Mục 1–11 chưa đổi: GDD 3 vẫn ghi cận cảnh 3/4, GDD 10 vẫn ghi nhân vật
"không gắn xương rigging".

Góc thứ ba khác góc thứ nhất mà ADR-0002 đã bỏ: người chơi vẫn thấy nhân vật và cảnh xung quanh, không phải nhắm,
và vẫn chơi trọn bằng chuột trái.

## Decision
1. **Hai tầng camera** (GDD 14):
   - Tầng 1, 3/4 trên cao: sa bàn, 1A, 1C, 4B. Giữ `CloseupCamera` / sa bàn như hiện tại.
   - Tầng 2, góc thứ ba sau lưng: 4 cao trào 1B, 2B, 3B, 4D. Vào cảnh thì máy quay lướt từ tư thế 3/4 xuống sau lưng.
   - Giữ nguyên khung thoại chân dung 2D, bàn làm việc 2D, Sổ Hải Trình.
2. **Điều khiển** (thêm vào GDD 6 khi duyệt): nhấp mặt đất để đi; nhấp vòng sáng thì nhân vật tự đi tới mép vòng rồi
   làm; W A S D đi theo hướng máy quay, E làm việc ở chỗ gần nhất; kéo chuột phải xoay, cuộn để gần / xa. Không nhảy,
   không chạy. Đang có bảng 2D, trang ghi chép hay khung thoại thì đứng yên.
3. **Code** (bản thử, sau cờ `?camera=tpp`; mặc định tắt):
   - `engine3d/closeup/spotRegistry.ts`: sổ đăng ký các `ClickSpot`. Không có "người đi" thì bấm là làm ngay (như cũ);
     có thì giao cho người đi. Nhờ vậy cảnh không phải viết lại các vòng sáng.
   - `engine3d/thirdPerson/walk.ts` (+ test): bước đi, trượt dọc bờ nước theo heightmap, chỗ đứng trước vòng sáng,
     chỗ gần nhất, vị trí máy quay. Thông số trong `WALK`, `CAMERA`.
   - `engine3d/thirdPerson/ThirdPerson.tsx`: nhân vật, máy quay sau lưng, cú lướt vào cảnh, nhãn `[E]`, cảnh rộng tạm
     (`overview`, ví dụ tàu buôn ngoài khơi). `Walker.tsx`: nhân vật tạm bằng khối, vung tay chân, vệt bóng mờ.
   - `systems/cameraMode.ts`: đọc cờ. `ui/hud/CloseupHud.tsx` đổi chữ hướng dẫn theo cờ.
   - 1B (`scenes3d/Ch1Island.tsx`) là cảnh đầu tiên dùng; 2B, 3B, 4D giữ cận cảnh 3/4 tới khi nhóm duyệt.
4. **Tài nguyên** khi duyệt: một thân người gốc có xương, thay trang phục theo vai, 3.000–5.000 tam giác mỗi nhân vật;
   hoạt ảnh đứng, đi, đóng cọc, trồng cây, cầm vật, chèo (mượn thư viện có sẵn rồi chỉnh); tối đa 4–6 NPC mỗi cảnh.
   `Walker` được thay bằng model `.glb` có hoạt ảnh qua `npm run models`.

## Consequences
- Không đổi hợp đồng, log hay save: `ActivityStage` vẫn là `'closeup'`; telemetry không ghi cách quay.
- Thực nghiệm (`?code=`): cờ không tự bật. Nếu nhóm duyệt thì bật mặc định cho cả hai chế độ để dữ liệu đồng nhất.
- Hiệu năng: thêm một nhân vật ~30 khối, không bóng thật; máy quay gần mặt đất nên số vật trong khung hình ít hơn góc
  3/4. Phải đo FPS ở chất lượng "Thấp" trên máy chỉ có Intel UHD trước khi bật mặc định (Chrome chạy ngầm dùng
  SwiftShader, không đo được).
- Chưa có va chạm với công trình (nhân vật đi xuyên lều, miếu, cây) và máy quay chưa tránh vật che; cần làm trước khi
  bật mặc định.
- Nếu nhóm không duyệt: xóa `engine3d/thirdPerson/`, `systems/cameraMode.ts` và các nhánh `TPP`; `spotRegistry` vẫn
  dùng được cho phím tắt tương tác.

## ADR Dependencies
- ADR-0002 (cận cảnh 3/4, `ClickSpot`, chân dung NPC 2D): ADR này thêm tầng thứ hai lên trên, không thay ADR-0002.
  Nếu được chấp nhận, ADR-0002 mục "Bỏ góc nhìn thứ nhất" vẫn đúng; phần "camera tự lướt zoom 3/4" ở 4 cao trào
  được thay bằng góc thứ ba.

## Engine Compatibility
- three 0.187, @react-three/fiber 9, @react-three/drei 10 (theo `package.json`). Chỉ dùng API đã có trong repo:
  `useFrame`, `useThree`, `ThreeEvent`, Drei `Html`; không thêm thư viện (không cần pathfinding hay physics).
- Không thêm pass hậu kỳ, không bật `castShadow` cho vật mới (CLAUDE.md, hiệu năng).

## GDD Requirements Addressed
- GDD 14 (đề xuất, 08/12/2026): camera hai tầng, điều khiển góc thứ ba, phạm vi tài nguyên.
- GDD 6: chơi trọn bằng chuột trái, bàn phím là cách phụ; dòng nhắc nhiệm vụ ghim ở góc trên.
- GDD 3 (4): khung thoại chân dung 2D giữ nguyên.
- Liên quan: `design/art/reference/README.md`, `production/qa/evidence/camera-hai-tang-1b/`.
