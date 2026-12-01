// Ai nói lời dẫn của từng hoạt động, với biểu cảm nào (GDD 3 vòng lặp (4); GDD 4 nêu NPC của từng cảnh cận cảnh).
// Dữ liệu, không logic chơi. Chữ của lời dẫn vẫn nằm ở content/scenes.ts (ActivityDef.line): ở đây chỉ gắn người nói.
// Câu thoại MỚI viết thêm (hội thoại nhiều lượt ở cảnh cận cảnh) phải ghi TODO(su) cho tới khi được duyệt.
import type { ActivityDef } from '../contracts/activity'
import type { DialogueLine, Expression, SpeakerId } from '../contracts/dialogue'
import type { ActivityId, SceneId } from '../contracts/ids'
import { sceneOfActivity } from './scenes'

/** NPC dẫn chuyện mặc định của mỗi màn (GDD 4: Cai thuyền, Kỹ thuật viên, Chuyên viên văn khố, Khảo sát viên trẻ). */
export const SCENE_GUIDE: Record<SceneId, SpeakerId> = {
  intro: 'narrator',
  ch1: 'caiThuyen',
  ch2: 'kyThuatVien',
  ch3: 'chuyenVien',
  ch4: 'khaoSatVien',
  outro: 'narrator',
}

/**
 * Ngoại lệ theo hoạt động. Lời dẫn kể về NPC ở ngôi thứ ba thì để `narrator`; cảnh gấp gáp thì `worried`
 * (GDD 4 2B: "biểu cảm khẩn trương").
 */
export const OPENING_SPEAKER: Partial<Record<ActivityId, { speaker?: SpeakerId; expr?: Expression }>> = {
  'ch1.voyage': { speaker: 'narrator' }, // lời dẫn tả Cai thuyền trải bản đồ
  'ch1.map1838': { expr: 'proud' },
  'ch2.storm': { expr: 'worried' },
  'ch2.archiveBox': { expr: 'worried' },
  'ch2.handover': { speaker: 'narrator' },
  'ch3.conveyor': { expr: 'worried' },
  'ch3.april1975': { speaker: 'narrator' },
  'ch3.memorial1974': { speaker: 'narrator' },
  'ch4.bulletin': { speaker: 'narrator' },
  'ch4.memorial1988': { speaker: 'narrator' },
}

/** Lời dẫn mở đầu hoạt động dưới dạng một lượt thoại; hoạt động không có lời dẫn thì null. */
export function openingLine(def: Pick<ActivityDef, 'id' | 'line'>): DialogueLine | null {
  if (!def.line.trim()) return null
  const o = OPENING_SPEAKER[def.id] ?? {}
  return { speaker: o.speaker ?? SCENE_GUIDE[sceneOfActivity(def.id)], expr: o.expr ?? 'calm', text: def.line }
}

/** Lời báo sai (hậu quả + giải thích, GDD 5) do NPC của hoạt động nói, biểu cảm lo lắng. */
export function failLine(def: Pick<ActivityDef, 'id' | 'line' | 'fail'>): DialogueLine | null {
  if (!def.fail.trim()) return null
  const speaker = openingLine(def)?.speaker ?? SCENE_GUIDE[sceneOfActivity(def.id)]
  return { speaker, expr: speaker === 'phanBien' ? 'calm' : 'worried', text: def.fail }
}
