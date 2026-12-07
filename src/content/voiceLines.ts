// Danh sách mọi lượt thoại có thể hiện trong khung thoại chân dung: nguồn để scripts/voice-gen.mjs tạo giọng
// (docs/VOICE-PIPELINE.md). Chỉ gom lại câu đã có ở content/, không viết câu mới. Câu ghép lúc chơi mà không có
// trong danh sách này thì khung thoại im lặng (không lỗi).
import type { DialogueLine } from '../contracts/dialogue'
import { ORDER_LINES, ORDER_SPEAKER } from './ch1Island'
import { LEGS } from './ch1Voyage'
import { activityBeat, AFTER_OPENING, BEATS, BEFORE_OPENING, legLine, NARRATED_SCENES, SCENE_ENTRY } from './narration'
import { sceneDef } from './scenes'

const isLine = (x: unknown): x is DialogueLine =>
  typeof x === 'object' && x !== null && typeof (x as DialogueLine).speaker === 'string' && typeof (x as DialogueLine).text === 'string'

/** Gom mọi lượt thoại nằm sâu trong một object / mảng (BEATS có cả mảng, bản ghi theo mã, bản ghi theo màn) */
function collect(x: unknown, out: DialogueLine[]) {
  if (isLine(x)) out.push(x)
  else if (Array.isArray(x)) for (const v of x) collect(v, out)
  else if (typeof x === 'object' && x !== null) for (const v of Object.values(x)) collect(v, out)
}

/** Mọi lượt thoại của các màn dẫn truyện bằng khung thoại, không trùng (cùng người nói, biểu cảm, chữ) */
export function voiceLines(): DialogueLine[] {
  const out: DialogueLine[] = []
  collect([SCENE_ENTRY, BEFORE_OPENING, AFTER_OPENING, BEATS], out)
  for (const id of NARRATED_SCENES)
    for (const a of sceneDef(id).activities) out.push(...activityBeat(a, true), ...activityBeat(a, false))
  out.push(...LEGS.map((l) => legLine(l.line)))
  // Chỉ dụ ở 1B: lượt cuối tự hào (khớp với chapters/ch1/IslandPanels.tsx OrderTalk)
  out.push(...ORDER_LINES.map((text, i): DialogueLine => ({ speaker: ORDER_SPEAKER, expr: i === ORDER_LINES.length - 1 ? 'proud' : 'calm', text })))
  const seen = new Set<string>()
  return out.filter((l) => {
    const k = `${l.speaker}|${l.expr ?? 'calm'}|${l.text}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
