# Hải Trình Ký — Claude Code Game Studios

Game giáo dục 3D + 2D trên trình duyệt (~33 phút) về chủ quyền Hoàng Sa – Trường Sa, đồng thời là công cụ
thực nghiệm cho khóa luận (pre/post-test, N-gain, SUS, UEQ, PLS-SEM). Nhóm: 3 vibecoder dùng Claude Code + 1 artist.
Hạn nộp 15/03/2027. Bộ agent, skill, hook của Claude Code Game Studios (CCGS v1.3.0) nằm trong `.claude/`.

## Nguồn sự thật

1. **GDD**: `design/gdd/hai-trinh-ky-gdd.md`, bản sao chỉ đọc của Google Docs (link ở đầu file). Sửa GDD trên Google Docs trước rồi chép lại.
2. `design/gdd/systems-index.md`: mỗi hệ thống của GDD nằm ở file code nào.
3. `docs/*.md` (map, pipeline Blender), rồi tới code.
Thấy hai nguồn mâu thuẫn: DỪNG và hỏi người dùng, không tự chọn.

## Technology Stack

- **Engine**: Web (Vite 8 + TypeScript), 3D bằng React Three Fiber + Drei + postprocessing
- **Language**: TypeScript (React 19)
- **State**: Zustand (persist localStorage, theo mã người chơi)
- **Khác**: dnd-kit, GSAP, Motion, Howler.js, Tailwind 4, Supabase (log), Vercel
- **Version Control**: Git, GitHub; mỗi việc một nhánh, PR nhỏ
- **Build System**: `npm run build` (tsc -b && vite build)
- **Asset Pipeline**: Blender → `art/models/*.glb` → `npm run models` (nén Draco, sinh component vào `src/models/`); map dựng bằng code: `npm run maps`

## Project Structure

@.claude/docs/directory-structure.md

Riêng dự án này (engine Web, code root `src/`, **test đặt cạnh code** `*.test.ts`, không nằm trong `tests/`):

```
src/
  app/          [CHUNG] App, ActivityHost (chọn sân khấu 3D/2D theo hoạt động)
  contracts/    [CHUNG, cần 2 người duyệt] ids, GameState, sự kiện log, ActivityDef, debate — hợp đồng GDD mục 8
  content/      [CHUNG theo chương] dữ liệu GDD: 6 màn, hoạt động, 18 thẻ, EXP/xếp hạng, nội dung chương. Không logic.
  chapters/     [người nhận chương] nối 3D + 2D + state của từng hoạt động; registry.tsx: hoạt động nào đã có mini-game thật
  engine3d/     [Luồng 3D] Canvas sa bàn, cận cảnh 3/4 (closeup/), mặt nước, hậu kỳ, interaction/ (click_/slot_/prop_)
  scenes3d/     [Luồng 3D] cảnh 3D từng màn; index.tsx khai báo sa bàn và cảnh đặt chân của từng hoạt động
  models/       [TỰ SINH] chỉ npm run models / npm run maps được ghi
  ui/           [Luồng UI] kit giấy dó, HUD, Sổ Hải Trình, mini-game (debate…), bản dựng tạm ActivityStub
  state/        [Luồng State] gameStore (GameState GDD), settingsStore, fpStore, store riêng từng chương
  systems/      [Luồng State/Log] session (chế độ thực nghiệm), flow, assist + useIdleHint, telemetry, audio, sfx
  dev/          DevPanel, trang xem kho 3D (?gallery)
```

## Engine Version Reference

@docs/engine-reference/web/VERSION.md

Repo dùng đúng phiên bản trong `package.json` (Vite 8.4, TypeScript 7, three 0.187, R3F 9, Drei 10): bảng ghim
trong VERSION.md chỉ là tham khảo. API của R3F/Drei/postprocessing chưa chắc thì đọc type trong `node_modules`.

## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

## Quy tắc riêng của Hải Trình Ký (ưu tiên hơn quy tắc chung của CCGS khi khác nhau)

**Vùng sở hữu.** Chỉ sửa file trong vùng của việc đang làm. Cần đổi `src/contracts/`, `package.json` hay file
vùng khác: dừng, mô tả thay đổi, chờ đồng ý.

**Cấm**
- Thêm hoặc nâng thư viện (package.json, package-lock.json): chỉ qua PR `chore/deps`.
- Sửa tay `src/models/*`, `public/models/*`: file sinh bởi script.
- Tự viết hoặc sửa dữ kiện lịch sử (năm, tên người, số hiệu văn bản, trích dẫn, nội dung thẻ). Chỉ dùng
  `src/content/`; chữ chưa duyệt ghi `TODO(su)`.
- Ghi tên, email, IP hoặc chữ tự do của người chơi vào log (GDD 8, 9).
- Đổi tên hoặc xóa sự kiện / trường log đã có. Chỉ thêm mới, tăng `TELEMETRY_SCHEMA_VERSION`.

**Kiến trúc**
- `ui/**` không import `three` / `@react-three/*`; `scenes3d/**` không import `ui/**`. Hai bên nói chuyện qua store.
- Mini-game nhận nội dung qua props, báo kết quả qua callback. Chỉ `chapters/**` và `state/**` gọi `track()`.
- Mỗi chương một store riêng (`state/ch1Store.ts`…). Không thêm trường vào gameStore nếu chỉ một chương dùng.
- ID màn, hoạt động, thẻ lấy từ `contracts/ids.ts` và `content/scenes.ts`, không viết chuỗi rời.
- Làm mini-game thật cho một hoạt động: thêm component vào `chapters/registry.tsx` (và cảnh 3D vào
  `scenes3d/index.tsx` nếu là khoảnh khắc đặt chân). Bản dựng tạm tự thôi hiện.

**Thực nghiệm (link `?code=`)**: không hiện Chế độ Thư thả, bảng xếp hạng, chia sẻ; không lưu lời cam kết.
Mọi gợi ý, lần sai, Auto-resolve ghi log kèm `activity_id`. Đồng hồ gợi ý dừng khi có bảng chữ đang mở.

**Hiệu năng** (30 FPS trên Intel UHD, 1280×720): không bật `castShadow` mặc định cho vật mới, không thêm pass
hậu kỳ, texture ≤ 1024 px, vật lặp lại dùng instancing. Đổi 3D thì xem FPS bằng `?debug` ở chất lượng "Thấp".

**Giao diện**: chỉ tiếng Việt (không cần hệ thống đa ngôn ngữ), không hỗ trợ tay cầm. Mỗi lượt chữ ≤ 40 từ,
chữ ≥ 16 px, đúng/sai luôn phân biệt bằng màu + biểu tượng + âm thanh (GDD 6).

**Trước khi báo xong**: `npm run lint && npm test && npm run build`; đổi luồng chơi thì chạy thêm
`npm run test:play` (cần `npm run dev`). Commit nhỏ, ghi mục GDD hoặc story liên quan.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**User-driven collaboration, not autonomous execution.**
Every task follows: **Question -> Options -> Decision -> Draft -> Approval**

- Agents MUST ask "May I write this to [filepath]?" before using Write/Edit tools
  (exempt: `active.md` appends, agent memory, a subagent's new file at the path
  its orchestrating skill named; see `.claude/rules/agent-memory.md`)
- Agents MUST show drafts or summaries before requesting approval
- Multi-file changes require explicit approval for the full changeset
- No commits without user instruction
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

See `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` for full protocol and examples.

> **First session?** Run `/start` hoặc `/project-stage-detect` để CCGS đọc dự án đang có.
> Không dùng `/prototype` (lệnh đó dựng game mới từ đầu).

## Coding Standards

@.claude/docs/coding-standards.md

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)
