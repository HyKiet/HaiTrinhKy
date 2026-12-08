// Màn kết (GDD 4 "Màn kết"): thanh trượt thời gian, danh hiệu, Kho Tư Liệu Thật, Góc Giám Định Sử Học.
// BẢN NHÁP, chờ duyệt sử liệu.

/** Thanh trượt thời gian 1490–2026: mỗi mốc làm hiện một lớp công trình trên sa bàn */
export const TIMELINE_MARKS = [
  { year: 1490, label: 'Bản đồ Hồng Đức' },
  { year: 1686, label: 'Bãi Cát Vàng trên hải đồ' },
  { year: 1836, label: '10 cọc mốc Hoàng Sa' },
  { year: 1938, label: 'Trạm 48860, hải đăng' },
  { year: 1956, label: 'Bia chủ quyền Trường Sa' },
  { year: 1975, label: '5 đảo sáng đèn' },
  { year: 1989, label: 'Nhà giàn DK1' },
  { year: 2026, label: 'Đảo xanh' },
]
export const TIMELINE_START = 1490
export const TIMELINE_END = 2026

/**
 * Khoảng thời gian của cuốn Sổ in trên Thẻ Căn Cước. GDD 1 (bản 03/12): nhật ký 4 thế hệ "từ thế kỷ XVII đến năm
 * 2026". Thanh trượt vẫn bắt đầu từ 1490 vì GDD 3 và 4 "Màn kết" còn ghi 1490–2026.
 */
export const DIARY_SPAN = { from: 'Thế kỷ XVII', to: '2026', label: '4 thế hệ' }

/** Danh hiệu cá nhân hóa trên Thẻ Căn Cước (GDD 4 "Màn kết") */
export const TITLES = {
  forum: 'Chiến Thần Luật Biển',
  archive: 'Bậc Thầy Văn Khố',
  markers: 'Người Giữ Mốc',
  storm: 'Người Gác Sóng',
  default: 'Người Ghi Hải Trình',
} as const

/** Kho Tư Liệu Thật: tư liệu gốc được nhắc trong game. TODO(asset): ảnh hiện vật gốc kèm nguồn và quyền sử dụng (GDD 10). */
export const ARCHIVE = [
  { title: 'Toản tập Thiên Nam Tứ Chí Lộ Đồ Thư', year: '1686', kind: 'Bản đồ cổ' },
  { title: 'Phủ Biên Tạp Lục', year: '1776', kind: 'Sách' },
  { title: 'Châu bản triều Nguyễn về Hoàng Sa', year: 'Thế kỷ XIX', kind: 'Văn bản hành chính' },
  { title: 'Đại Nam Nhất Thống Toàn Đồ', year: 'Khoảng 1838', kind: 'Bản đồ' },
  { title: 'Trạm khí tượng Hoàng Sa (mã 48860)', year: '1938', kind: 'Hồ sơ' },
  { title: 'Sắc lệnh 143/NV', year: '1956', kind: 'Văn bản pháp lý' },
  { title: 'Sắc lệnh 174/NV · Nghị định 420-BNV/HCĐP/26', year: '1961 · 1973', kind: 'Văn bản pháp lý' },
  { title: 'Công ước Liên Hợp Quốc về Luật Biển (UNCLOS)', year: '1982', kind: 'Điều ước quốc tế' },
]

/** Góc Giám Định Sử Học: gạt thẻ phân biệt sự thật lịch sử với chi tiết hư cấu (GDD 4, Attentat 1942) */
export const APPRAISAL = [
  { text: 'Năm 1836, Chánh đội trưởng Phạm Hữu Nhật vâng mệnh ra Hoàng Sa cắm mốc.', fact: true, why: 'Có trong sử liệu triều Nguyễn.' },
  { text: 'Người thủy thủ học việc mà bạn hóa thân ở Chương 1 có tên trong sử sách.', fact: false, why: 'Nhân vật hư cấu, dựng theo thông lệ của Đội Hoàng Sa.' },
  { text: 'Trạm khí tượng trên đảo Hoàng Sa mang mã số 48860.', fact: true, why: 'Mã trạm có trong danh mục khí tượng.' },
  { text: 'Chuyện cất hồ sơ vào hộp chống nước sáu ô xảy ra đúng như trong game.', fact: false, why: 'Chi tiết hư cấu, giúp bạn thấy giá trị của giấy tờ.' },
  { text: 'Sắc lệnh 143/NV năm 1956 đặt Trường Sa thuộc tỉnh Phước Tuy.', fact: true, why: 'Văn bản hành chính có thật.' },
  { text: 'Đại diện phản biện ở Diễn đàn Luật Biển là một nhà ngoại giao có thật.', fact: false, why: 'Nhân vật hư cấu, không gắn tên quốc gia.' },
  { text: 'Năm 2016, Tòa Trọng tài bác yêu sách "quyền lịch sử" vượt quá giới hạn UNCLOS.', fact: true, why: 'Phán quyết ngày 12/7/2016.' },
  { text: 'Chuyến phủ xanh đảo cùng kiều bào năm 2026 trong game là chuyện đã xảy ra.', fact: false, why: 'Phần hư cấu, lấy cảm hứng từ các chương trình thực tế.' },
]
