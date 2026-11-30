# Source Directory

When writing or editing game code in this directory, follow these standards.

## Engine Version Warning

The LLM's training data predates the pinned engine version.
**Always check `docs/engine-reference/` before using any engine API.**
Do not guess at post-cutoff API signatures — look them up first.

## Coding Standards

- All public APIs require doc comments
- Gameplay values must be **data-driven** (external config files), never hardcoded
- Prefer dependency injection over singletons for testability
- Architecture decisions go in `docs/architecture/` as ADRs — **how many depends on
  `modes.workflow`**: all at `full`, critical only at `standard`, none required at
  `minimal` (the decision log carries them)
- Commits must reference the relevant story ID or design document (ví dụ "GDD 4 Chương 2B")
- Quy tắc riêng của dự án (vùng sở hữu, log, nội dung lịch sử): xem CLAUDE.md ở gốc repo

## File Routing

Match the engine-specialist agent to the file type being written.
`/setup-engine` records which specialist handles code, shaders and UI in the
`specialists` block of `project.yaml`.

When in doubt, use `specialists.code` from `project.yaml`.

## Tests

Hải Trình Ký: test Vitest đặt CẠNH code (`*.test.ts` trong `src/`; `engine.test_root: src` trong project.yaml).
Chơi thử trọn game bằng Chrome: `npm run test:play` (scripts/play-test.mjs, cần `npm run dev` đang chạy).
Every gameplay system should have unit tests covering its formulas and edge cases.

## Verification-Driven Development

Write tests first when adding gameplay systems.
For UI changes, verify with screenshots.
Compare expected output to actual output before marking work complete.
