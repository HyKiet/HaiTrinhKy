// Chương 2 "Đêm bão ở Trạm 48860" (GDD 4): dữ liệu cho 2A dựng trạm, 2B đêm bão, 2C hộp hồ sơ, cảnh bàn giao.
// BẢN NHÁP: chờ duyệt sử liệu. Mỗi lượt chữ ≤ 40 từ.
import type { SlotMatchSet } from '../contracts/slotMatch'

// ---------- 2A Dựng trạm và khảo sát ----------

export const STATION_PINS: SlotMatchSet = {
  id: 'station-pins',
  title: 'Bảng ghim hồ sơ đảo Hoàng Sa',
  prompt: 'Ghim mỗi tờ giấy vào đúng năm của nó. Ghim đúng, công trình sẽ mọc lên trên sa bàn.',
  backdrop: 'timeline',
  items: [
    { id: 'patenotre', label: 'Hiệp ước Patenôtre', sub: 'mảnh giấy ủy nhiệm thứ nhất' },
    { id: 'phap-thanh', label: 'Công ước Pháp – Thanh', sub: 'mảnh giấy ủy nhiệm thứ hai' },
    { id: 'de-lanessan', label: 'Mẫu san hô của tàu De Lanessan', sub: 'nhãn mẫu vật khảo sát' },
    { id: 'ba-ria', label: 'Trường Sa vào tỉnh Bà Rịa', sub: 'nghị định sáp nhập' },
    { id: 'thua-thien', label: 'Hoàng Sa vào tỉnh Thừa Thiên', sub: 'văn bản sáp nhập' },
  ],
  slots: [
    { id: 'y1884', label: '1884', accepts: 'patenotre' },
    { id: 'y1887', label: '1887', accepts: 'phap-thanh' },
    { id: 'y1925', label: '1925', accepts: 'de-lanessan' },
    { id: 'y1933', label: '1933', accepts: 'ba-ria' },
    { id: 'y1938', label: '1938', accepts: 'thua-thien' },
  ],
  why: {
    'ba-ria': '1933 là năm Trường Sa vào tỉnh Bà Rịa. Hoàng Sa vào Thừa Thiên muộn hơn.',
    'thua-thien': 'Hoàng Sa vào tỉnh Thừa Thiên năm 1938, cùng năm trạm và hải đăng được dựng.',
  },
}

/** Ghim đúng ô nào thì công trình nào mọc lên trên sa bàn (id trong scenes3d/diorama/structures.tsx) */
export const STATION_BUILDS: Record<string, string> = {
  y1925: 'tau-de-lanessan',
  y1933: 'bia-truong-sa',
  y1938: 'tram-48860',
}

// ---------- 2B Đêm bão ----------

/** Bảng mã khí tượng rút gọn cho game (hư cấu, không phải bảng mã thật) */
export const CODEBOOK = {
  wind: [
    { label: 'Gió cấp 6–7', code: 'G7' },
    { label: 'Gió cấp 8–9', code: 'G9' },
    { label: 'Gió cấp 10 trở lên', code: 'GX' },
  ],
  direction: [
    { label: 'Bắc', code: 'N' },
    { label: 'Đông Bắc', code: 'NE' },
    { label: 'Đông', code: 'E' },
  ],
}

export interface Bulletin {
  ship: string
  observation: string
  answer: string
  options: string[]
}

export const BULLETINS: Bulletin[] = [
  { ship: 'Tàu đánh cá phía bắc đảo', observation: 'Gió cấp 8, hướng Đông Bắc', answer: 'G9-NE', options: ['G7-NE', 'G9-NE', 'G9-E'] },
  { ship: 'Tàu buôn hướng về Đà Nẵng', observation: 'Gió cấp 10, hướng Đông', answer: 'GX-E', options: ['GX-E', 'GX-N', 'G9-E'] },
  { ship: 'Ghe chài neo ở rạn ngoài', observation: 'Gió cấp 7, hướng Bắc', answer: 'G7-N', options: ['G9-N', 'G7-NE', 'G7-N'] },
]

/** Máy phát: điện tụt mỗi giây (%), mỗi nhát đúng nhịp nạp thêm (%), độ rộng vùng xanh */
export const GENERATOR = { drainPerSec: 9, boost: 16, zone: 0.26 }
/** Giây cho mỗi bản tin (Chế độ Thư thả: không giới hạn, máy phát tự quay) */
export const BULLETIN_SECONDS = 45

// ---------- 2C Hộp hồ sơ ----------

export interface BoxItem {
  id: string
  label: string
  /** Chiều rộng trên lưới (ô) */
  w: 1 | 2
  /** Là giấy tờ dùng được khi phản bác */
  evidence: boolean
}

/** Hộp chống nước 3 × 2 = 6 ô (GDD: lưới 6 ô vuông) */
export const BOX_COLS = 3
export const BOX_ROWS = 2

export const BOX_ITEMS: BoxItem[] = [
  { id: 'chau-ban', label: 'Bản sao Châu bản triều Nguyễn', w: 1, evidence: true },
  { id: 'nghi-dinh', label: 'Nghị định sáp nhập 1933 và 1938', w: 1, evidence: true },
  { id: 'so-truc', label: 'Sổ trực trạm khí tượng 48860', w: 1, evidence: true },
  { id: 'toan-do', label: 'Bản sao Đại Nam Nhất Thống Toàn Đồ', w: 2, evidence: true },
  { id: 'den-bao', label: 'Đèn bão dự phòng', w: 1, evidence: false },
  { id: 'ao-mua', label: 'Áo mưa cao su', w: 2, evidence: false },
  { id: 'am-tra', label: 'Ấm trà của trạm', w: 1, evidence: false },
]

/** Sửa trạm 1946–1947: GDD 11 cho thay bằng đoạn cutscene ngắn */
export const REPAIR_LINES = [
  '1946. Trạm trở lại sau chiến tranh: cửa kính vỡ, máy móc gỉ sét.',
  'Thay ăng-ten, nối lại dây điện, lau cột đo gió, lắp lại phong vũ biểu.',
  'Bản tin thời tiết đầu tiên sau chiến tranh lại phát đi đúng giờ.',
]

export interface Rumor {
  id: string
  claim: string
  /** id giấy tờ trong hộp bác được tin đồn này */
  evidence: string
  reply: string
}

export const RUMORS: Rumor[] = [
  {
    id: 'vo-chu',
    claim: 'Trước khi người Pháp tới, chưa ai quản lý Hoàng Sa.',
    evidence: 'chau-ban',
    reply: 'Châu bản triều Nguyễn ghi lệnh sai người ra Hoàng Sa từ đầu thế kỷ XIX. Quản lý có giấy trắng mực đen.',
  },
  {
    id: 'hanh-chinh',
    claim: 'Hai quần đảo chưa từng thuộc tỉnh nào.',
    evidence: 'nghi-dinh',
    reply: 'Năm 1933 Trường Sa vào Bà Rịa, năm 1938 Hoàng Sa vào Thừa Thiên. Có tỉnh, có số hiệu văn bản.',
  },
  {
    id: 'khong-nguoi',
    claim: 'Trên đảo chẳng có ai làm việc thường xuyên.',
    evidence: 'so-truc',
    reply: 'Sổ trực trạm 48860 ghi bản tin đều đặn từng ngày. Không có người, ai viết những dòng này?',
  },
  {
    id: 'ban-do',
    claim: 'Bản đồ Việt Nam xưa không hề vẽ hai quần đảo.',
    evidence: 'toan-do',
    reply: 'Đại Nam Nhất Thống Toàn Đồ khoảng năm 1838 đã vẽ Hoàng Sa và Vạn Lý Trường Sa.',
  },
]

/** Không giữ được giấy tờ đúng thì chỉ còn kể theo trí nhớ: vẫn đi tiếp được nhưng tính một lần sai (GDD 5) */
export const WEAK_REPLY = {
  label: 'Kể lại theo trí nhớ',
  why: 'Lời kể không có giấy tờ gốc đi kèm. Người nghe gật đầu, nhưng không ai ghi vào biên bản.',
}

/** Khung chuyện 2C (hư cấu): phái đoàn chuẩn bị hồ sơ, bác tin đồn trước thềm hội nghị */
export const RUMOR_FRAME = 'Tháng 9/1951, trước thềm Hội nghị San Francisco. Bốn tin đồn đang lan trong hành lang.'

// ---------- Kết chương: San Francisco 1951, Geneva 1954 ----------

export const HANDOVER_CAPTIONS = [
  'San Francisco, ngày 7/9/1951.',
  'Trước đại diện 51 nước, Thủ tướng Trần Văn Hữu khẳng định chủ quyền lâu đời với Hoàng Sa và Trường Sa.',
  'Không một đại biểu nào phản đối.',
  'Sau Hiệp định Geneva 1954, hộp hồ sơ được đóng dấu bàn giao cho chính quyền Quốc gia Việt Nam (từ 10/1955 là Việt Nam Cộng hòa).',
]
