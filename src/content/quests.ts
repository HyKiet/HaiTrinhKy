// Dòng nhắc nhiệm vụ ghim ở góc trên màn hình (GDD 6 "Quy tắc giao diện"): nói rõ việc cần làm NGAY, không chỉ
// tên hoạt động. Chữ hướng dẫn thao tác, không phải dữ kiện lịch sử. Cảnh cận cảnh 1B tự đặt dòng nhắc theo từng bước
// (state/closeupStore quest). Dữ liệu, không logic.
import type { ActivityId, SceneId } from '../contracts/ids'

/** Dòng nhắc mặc định của hoạt động */
export const ACTIVITY_QUEST: Partial<Record<ActivityId, string>> = {
  'intro.flashlight': 'Rê đèn pin lên ba tủ kính để tìm ba con số',
  'intro.compass': 'Kéo ba mảnh đồng vào đúng khe trên la bàn',
  'intro.sandtable': 'Xoay, phóng to sa bàn rồi bấm nhãn Hoàng Sa và Trường Sa',
  'ch1.reef': 'Chấm 6 điểm đo quanh vành rạn Hoàng Sa',
  'ch1.map1838': 'Đặt Hoàng Sa và Vạn Lý Trường Sa lên Toàn đồ 1838',
  'ch2.station': 'Ghim mỗi tờ giấy vào đúng mốc năm trên bảng',
  'ch2.storm': 'Giữ điện cho máy phát, tra mã và phát đủ 3 bản tin',
  'ch2.archiveBox': 'Xếp đồ vào hộp chống nước 6 ô rồi đóng nắp',
  'ch3.conveyor': 'Soi kính lúp, đóng dấu DUYỆT hoặc LOẠI từng công văn',
  'ch3.stele1956': 'Đặt bia và con dấu lên bệ đá, rồi nện bia ba nhát',
  'ch3.records': 'Đối chiếu bảng luật 1961 và 1973, đóng dấu từng công văn',
  'ch4.legalChart': 'Thả phao từ bờ ra khơi cho từng vùng biển',
  'ch4.greenIsland': 'Làm từng việc ở vòng sáng trên đảo, rồi tới bàn số hóa',
  'ch4.forum': 'Chọn thẻ bác bỏ đúng luận điệu ở mỗi vòng',
}

/** Bảng tự chọn thứ tự hoạt động (GDD 3) */
export const PICK_QUEST: Partial<Record<SceneId, string>> = {
  ch1: 'Chọn việc làm trước ở Hoàng Sa: dựng mốc hoặc đo rạn',
  ch4: 'Chọn việc làm trước: đo hải đồ pháp lý hoặc phủ xanh đảo',
}

/** 1A Hải trình theo từng bước */
export const VOYAGE_QUEST = {
  map: 'Ghép hải đồ: đặt Bãi Cát Vàng vào đúng chỗ',
  sail: (leg: number, total: number) => `Chặng ${leg}/${total}: thả dây dò rồi chọn luồng nước sâu`,
  resupply: 'Ghé cồn cát lấy nước ngọt, hoặc đi tiếp',
  records: 'Xếp hai trang ghi chép phương Tây theo năm',
}
