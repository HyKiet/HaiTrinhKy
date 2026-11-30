// Hợp đồng log thực nghiệm (GDD mục 8: bảng sự kiện + "Cấu trúc bảng telemetry_logs").
// Mỗi sự kiện có payload riêng, gõ kiểu. Chỉ THÊM sự kiện hoặc trường mới, không đổi tên hay xóa cái đã dùng:
// dữ liệu đã thu sẽ không ghép được nữa. Thêm mới thì tăng TELEMETRY_SCHEMA_VERSION.
import type { ActivityId, CardId, OptionalItem } from './ids'

export const TELEMETRY_SCHEMA_VERSION = 1

interface SessionInfo {
  device: string
  browser: string
  /** Chuỗi GPU (WEBGL_debug_renderer_info) để phát hiện máy chạy đồ họa bằng CPU */
  gpu: string
  screen: string
  isRelaxedMode: boolean
  isExperimentMode: boolean
}

export interface TelemetryPayloads {
  session_start: SessionInfo
  session_end: SessionInfo & { reason: 'finished' | 'pagehide' }
  activity_start: Record<string, never>
  activity_end: { durationMs: number; exp: number; firstTry: boolean; assisted: boolean }
  attempt_fail: { errorType: string; attempt: number }
  hint_shown: { level: 1 | 2 }
  /** source: unlock = vừa mở khóa thẻ; notebook = mở đọc lại trong Sổ (readMs là thời gian đọc) */
  card_opened: { cardId: CardId; readMs: number; source: 'unlock' | 'notebook' }
  optional_opened: { item: OptionalItem; skipped: boolean }
  debate_answer: { round: number; cardChosen: string; correct: boolean }
  /** MỞ RỘNG ngoài GDD: Auto-resolve đã làm giúp người chơi (GDD mục 5). */
  auto_resolved: { fails: number; hints: number }
}

export type TelemetryEventName = keyof TelemetryPayloads

/** Một dòng của bảng telemetry_logs trên Supabase (GDD mục 8). */
export interface TelemetryRow {
  /** uuid sinh ở máy người chơi: gửi lại khi mạng chập chờn cũng không bị trùng */
  id: string
  session_code: string
  event_name: TelemetryEventName
  activity_id: ActivityId | null
  payload: Record<string, unknown>
  client_timestamp: string
  synced: boolean
  /** MỞ RỘNG ngoài GDD: một mã cho mỗi lần mở game, tách các lượt chơi của cùng một mã */
  session_id: string
}
