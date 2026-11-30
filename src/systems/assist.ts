// Gợi ý và Auto-resolve (GDD 5 "Gợi ý", "Không thua, chỉ sửa").
// - Đứng yên quá 10 giây: hải âu đưa gợi ý cấp 1 (chỉ hướng). Đến giây 20: gợi ý cấp 2 (chỉ thẳng vào vật).
// - Làm sai hoặc nhận gợi ý QUÁ 3 lần tại cùng một thao tác: hải âu làm giúp để người chơi đi tiếp.
//   Đọc theo câu chữ GDD 5 ("quá 3 lần" = từ lần thứ 4). GDD 9 viết "sau 3 lần sai": nếu nhóm chốt cách đọc
//   khác thì chỉ sửa AUTO_RESOLVE_AFTER.
// - Đồng hồ đứng yên DỪNG khi người chơi đang đọc (bảng chữ đang mở): đọc thẻ không bị tính là đứng yên.

export const ASSIST = {
  hintLevel1Ms: 10_000,
  hintLevel2Ms: 20_000,
  /** Auto-resolve khi số lần sai + số lần gợi ý vượt quá số này */
  AUTO_RESOLVE_AFTER: 3,
} as const

export type HintLevel = 0 | 1 | 2

export function hintLevelFor(idleMs: number): HintLevel {
  if (idleMs >= ASSIST.hintLevel2Ms) return 2
  if (idleMs >= ASSIST.hintLevel1Ms) return 1
  return 0
}

export const shouldAutoResolve = (fails: number, hints: number) => fails + hints > ASSIST.AUTO_RESOLVE_AFTER
