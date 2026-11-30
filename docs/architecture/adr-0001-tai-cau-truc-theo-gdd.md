# ADR-0001: Tái cấu trúc code theo GDD 30/11/2026

## Status
Proposed (chờ cả nhóm đọc và chấp nhận)

## Date
2026-11-30

## Context
Prototype trước đó dựng Chương 1 theo vòng "Thu thập → Ghép hồ sơ → Phản biện bài đăng sai" (bản cũ, sao lưu tại
`../_backup/hai-trinh-ky_2026-11-30_truoc-tai-cau-truc/`). GDD cập nhật 30/11/2026 quay về cấu trúc 6 màn với hoạt động
A/B/C/D từng chương, hợp đồng GameState và bảng `telemetry_logs` cụ thể (GDD 8). Ba vibecoder cần chia việc song song
mà không đụng nhau, và cả game phải chơi xuyên suốt được sớm để đo thời lượng 33 phút và kiểm tra log thực nghiệm.

## Decision
1. **Nội dung là dữ liệu**: mọi màn và hoạt động trong GDD 3–4 nằm ở `src/content/scenes.ts` (thời lượng, sân khấu,
   loại hoạt động, thẻ mở). Thứ tự (kể cả bước tự chọn của Chương 1 và 4) là dữ liệu `sequence`, luật ở `systems/flow.ts`.
2. **Bản dựng tạm cho mọi hoạt động**: hoạt động chưa có mini-game thật hiện `ActivityStub` theo mô tả GDD, có làm sai,
   gợi ý, Auto-resolve và log thật. Làm xong mini-game thì đăng ký ở `chapters/registry.tsx`.
3. **Hợp đồng ở `src/contracts/`**: `GameState` giữ đúng tên trường GDD 8; phần thêm ngoài GDD nằm riêng ở
   `GameStateExtras` và các trường "MỞ RỘNG" trong `events.ts`.
4. **Phiên theo mã người chơi**: tiến độ lưu theo `htk-save:<mã>`, mã thực nghiệm giữ theo tab, chế độ thực nghiệm
   quyết định ở máy (không cần server), `?lab=reset` dọn máy giữa các lượt.
5. **Log**: bảng `telemetry_logs` theo GDD 8, uuid sinh ở máy và upsert bỏ trùng; thêm cột `session_id`, `received_at`.
6. **Chia thư mục theo luồng**: `engine3d/` + `scenes3d/` (3D), `ui/` (UI, mini-game), `state/` + `systems/` +
   `contracts/` (State/Log), `chapters/` nối ba luồng cho từng hoạt động.

## Consequences
- Chạy được trọn game ngay (kiểm bằng `npm run test:play`), đo được thời lượng và log trước khi có mini-game thật.
- Vòng "Ghép hồ sơ / Phản biện bài đăng" của prototype Chương 1 bị gỡ khỏi luồng chơi. Khắc chữ, đóng cọc, ghi chép
  trên đảo được giữ làm hoạt động 1B. Engine phản biện viết lại dùng chung cho 2C và 4C.
- Bảng `events` cũ trên Supabase không còn dùng; cần chạy lại `supabase/schema.sql`.
- Chỗ GDD còn mơ hồ được chốt tạm trong code và ghi rõ: Auto-resolve "quá 3 lần" = từ lần thứ 4 (`systems/assist.ts`).

## ADR Dependencies
Không có.

## Engine Compatibility
Web: Vite 8, TypeScript 7, React 19, three 0.187, React Three Fiber 9, Drei 10, Zustand 5 (theo `package.json`).

## GDD Requirements Addressed
GDD 3 (cấu trúc 6 màn, thứ tự hoạt động), 4 (hoạt động từng màn), 5 (Sổ, thẻ, EXP, không thua, gợi ý, Thư thả,
Tưởng niệm), 6 (Tab mở Sổ, cài đặt, tự lưu, dòng nhiệm vụ), 8 (GameState, telemetry_logs, quy chuẩn .glb), 9 (khóa
độ khó khi thực nghiệm, tắt bảng xếp hạng và chia sẻ).
