// Hợp đồng mô tả một hoạt động (một dòng trong các bảng GDD mục 4) và kết quả mini-game trả về.
import type { ActivityId, CardId } from './ids'

/**
 * Nơi hoạt động diễn ra:
 * - sandtable: sa bàn 3D, bảng 2D đè lên
 * - closeup: khoảnh khắc cận cảnh 3/4 & mặt cắt tại 4 cao trào; camera lướt zoom sát công trình trên chính sa bàn,
 *   NPC dẫn chuyện bằng chân dung 2D (GDD 3, cập nhật 30/11/2026: bỏ hẳn góc nhìn thứ nhất; ADR-0002)
 * - desk: bàn làm việc 2D thay hẳn cảnh 3D (đỡ nặng máy yếu)
 * - cutscene: đoạn phim hoặc tranh tĩnh, chỉ xem
 */
export type ActivityStage = 'sandtable' | 'closeup' | 'desk' | 'cutscene'

/**
 * - play: hoạt động có thao tác, tính EXP
 * - watch: chỉ xem thông tin, không tính điểm (GDD 3: tháng 4/1975; 4A bản tin)
 * - optional: tùy chọn, luôn có nút bỏ qua, không tính điểm (Trang Tưởng niệm)
 */
export type ActivityKind = 'play' | 'watch' | 'optional'

export interface ActivityDef {
  id: ActivityId
  /** Chữ cái trong bảng GDD (A, B, C, D) hoặc tên ngắn */
  key: string
  title: string
  minutes: number
  stage: ActivityStage
  kind: ActivityKind
  /** "Người chơi làm" trong bảng GDD */
  does: string
  /** "Phản hồi" / "Kết quả" trong bảng GDD */
  feedback: string
  /** Hoạt động đo đạc: EXP thêm 0–50 theo độ chính xác (GDD mục 5) */
  measured?: boolean
  /** Thẻ mở khi ghi chép trong hoạt động (GDD 3: ghi hiện vật vào Sổ để mở Thẻ Di Sản) */
  cards?: CardId[]
  /** Lời dẫn khi bắt đầu hoạt động (GDD 4 "Quy chuẩn văn phong": tối đa 40 từ, sắc, giàu hình ảnh) */
  line: string
  /** Thông báo khi làm sai: hậu quả + giải thích, tối đa 2 câu (GDD 5) */
  fail: string
  /** Gợi ý của hải âu: cấp 1 chỉ hướng, cấp 2 chỉ thẳng vào vật (GDD 5) */
  hints: [string, string]
  /** Đảo / vị trí trên sa bàn mà máy quay hướng tới khi hoạt động bắt đầu (id trong content/archipelago.ts) */
  focus?: string
}

/** Nét bút của một thế hệ trên trang Sổ Hải Trình, hiện khi mở màn (GDD 3 "Sợi chỉ đỏ"). */
export interface DiaryPage {
  /** Ai viết trang này (nhân vật hư cấu, GDD 2 "minh bạch phần hư cấu") */
  writer: string
  /** Tối đa 40 từ */
  text: string
}

/**
 * Thứ tự hoạt động trong một màn. Mỗi phần tử là một bước; bước là mảng thì người chơi
 * tự chọn làm cái nào trước (GDD 4: Chương 1 chọn B hoặc C, Chương 4 chọn B hoặc D).
 */
export type ActivitySequence = (ActivityId | ActivityId[])[]

/** Mọi mini-game trả về cùng một dạng kết quả; chỉ chapters/ và state/ gọi log, UI mini-game thì không. */
export interface MinigameResult {
  activityId: ActivityId
  firstTry: boolean
  /** 0–1, chỉ hoạt động đo đạc */
  accuracy?: number
  assisted: boolean
}
