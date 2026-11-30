// Dữ liệu cho mini-game "kéo vào đúng ô" dùng chung (ui/minigames/slotMatch): ghép la bàn (Mở đầu),
// ghép hải đồ cổ và phân loại ghi chép phương Tây (1A), ghép Toàn đồ 1838, ghim mốc (2A), mốc pháp lý (4B).

export interface SlotItem {
  id: string
  label: string
  /** Dòng nhỏ dưới nhãn (năm, nguồn) */
  sub?: string
}

export interface SlotTarget {
  id: string
  label: string
  /** id của vật đúng cho ô này */
  accepts: string
  /** Vị trí ô trên nền (phần trăm), dùng cho nền bản đồ; bỏ trống thì xếp hàng */
  x?: number
  y?: number
}

export type SlotBackdrop = 'compass' | 'old-map' | 'map-1838' | 'timeline' | 'paper'

export interface SlotMatchSet {
  id: string
  title: string
  prompt: string
  backdrop: SlotBackdrop
  items: SlotItem[]
  slots: SlotTarget[]
  /** Giải thích riêng khi đặt một vật vào sai ô (≤ 2 câu); không có thì dùng `fail` của hoạt động */
  why?: Record<string, string>
}
