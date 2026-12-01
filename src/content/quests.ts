// Dòng nhắc nhiệm vụ ghim ở góc trên màn hình (GDD 6 "Quy tắc giao diện"): nói rõ việc cần làm NGAY, không chỉ
// tên hoạt động. Chữ hướng dẫn thao tác, không phải dữ kiện lịch sử. Cảnh cận cảnh 1B tự đặt dòng nhắc theo từng bước
// (state/closeupStore quest). Dữ liệu, không logic.
import type { ActivityId, SceneId } from '../contracts/ids'

/** Dòng nhắc mặc định của hoạt động */
export const ACTIVITY_QUEST: Partial<Record<ActivityId, string>> = {
  'intro.flashlight': 'Rê đèn pin lên ba tủ kính để tìm ba con số',
  'intro.compass': 'Kéo ba mảnh đồng vào đúng khe trên la bàn',
  'intro.sandtable': 'Xoay, phóng to sa bàn rồi bấm nhãn Hoàng Sa và Trường Sa',
  'ch1.reef': 'Chấm 6 điểm đo quanh vành rạn Trường Sa',
  'ch1.map1838': 'Đặt Hoàng Sa và Vạn Lý Trường Sa lên Toàn đồ 1838',
}

/** Bảng tự chọn thứ tự hoạt động (GDD 3) */
export const PICK_QUEST: Partial<Record<SceneId, string>> = {
  ch1: 'Chọn việc làm trước: dựng mốc Hoàng Sa hoặc đo rạn Trường Sa',
}

/** 1A Hải trình theo từng bước */
export const VOYAGE_QUEST = {
  map: 'Ghép hải đồ: đặt Bãi Cát Vàng vào đúng chỗ',
  sail: (leg: number, total: number) => `Chặng ${leg}/${total}: thả dây dò rồi chọn luồng nước sâu`,
  resupply: 'Ghé cồn cát lấy nước ngọt, hoặc đi tiếp',
  records: 'Xếp hai trang ghi chép phương Tây theo năm',
}
