// Hợp đồng trạng thái game (GDD mục 8, "Cấu trúc GameState (Zustand)").
// `GameState` giữ đúng tên và kiểu trường như GDD. Trường thêm ngoài GDD nằm riêng ở `GameStateExtras`
// để thấy rõ chỗ nào là mở rộng; muốn đưa vào GDD thì sửa GDD trước.
import type { ActivityId, BadgeId, CardId, KeyNumberId, SceneId } from './ids'

export interface GameState {
  /** Mã ẩn danh của người chơi (nhập ở màn đầu hoặc ?code=). null khi chơi tự do chưa nhập mã. */
  sessionCode: string | null
  /** Vào bằng link thực nghiệm ?code=...: khóa độ khó tiêu chuẩn, ẩn Chế độ Thư thả, tắt bảng xếp hạng và chia sẻ. */
  isExperimentMode: boolean
  isRelaxedMode: boolean
  currentScene: SceneId
  completedActivities: ActivityId[]
  unlockedNumbers: Record<KeyNumberId, boolean>
  unlockedCards: CardId[]
  badges: BadgeId[]
  exp: number
  /** Số lần làm sai theo mã hoạt động (dùng cho Auto-resolve và log attempt_fail). */
  attemptCounts: Partial<Record<ActivityId, number>>
}

/** MỞ RỘNG ngoài GDD: những gì game cần để chạy mà hợp đồng GDD chưa có. */
export interface GameStateExtras {
  /** Số lần đã hiện gợi ý theo hoạt động. GDD mục 5: "sai hoặc nhận gợi ý quá 3 lần" thì Auto-resolve. */
  hintCounts: Partial<Record<ActivityId, number>>
  /** Hoạt động đã được Auto-resolve làm giúp (để phân tích như biến kiểm soát). */
  assistedActivities: ActivityId[]
  /** Hoạt động đang làm; null = đang chọn hoạt động tiếp theo hoặc giữa hai màn. */
  currentActivity: ActivityId | null
  /** Thời điểm bắt đầu hoạt động đang làm (ms, Date.now()). */
  activityStartedAt: number
  completedScenes: SceneId[]
  /** Màn đã đọc trang nhật ký mở màn (GDD 3 "Sợi chỉ đỏ") */
  diarySeen: SceneId[]
}

export type FullGameState = GameState & GameStateExtras

export const initialGameState = (): FullGameState => ({
  sessionCode: null,
  isExperimentMode: false,
  isRelaxedMode: false,
  currentScene: 'intro',
  completedActivities: [],
  unlockedNumbers: { ten: false, station48860: false, year1838: false },
  unlockedCards: [],
  badges: [],
  exp: 0,
  attemptCounts: {},
  hintCounts: {},
  assistedActivities: [],
  currentActivity: null,
  activityStartedAt: 0,
  completedScenes: [],
  diarySeen: [],
})
