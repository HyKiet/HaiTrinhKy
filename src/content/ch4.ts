// Chương 4 "Khảo sát viên trẻ" (GDD 4): bản tin 1982–1994, hải đồ pháp lý (4B), đảo xanh 2026 (4D).
// Diễn đàn Luật Biển (4C) nằm ở ch4Forum.ts. BẢN NHÁP, chờ duyệt sử liệu. Mỗi lượt chữ ≤ 40 từ.
import type { SlotMatchSet } from '../contracts/slotMatch'

export const BULLETIN_CAPTIONS = [
  '10/12/1982 · Việt Nam ký Công ước Liên Hợp Quốc về Luật Biển.',
  'Tháng 12/1982 · Thành lập huyện đảo Hoàng Sa và huyện đảo Trường Sa.',
  '23/6/1994 · Quốc hội phê chuẩn UNCLOS.',
]

/** 4B: 4 vùng biển theo GDD, thả phao lần lượt từ bờ ra khơi */
export const SEA_ZONES = [
  { id: 'noi-thuy', label: 'Nội thủy', note: 'phía trong đường cơ sở' },
  { id: 'lanh-hai', label: 'Lãnh hải', note: '12 hải lý từ đường cơ sở' },
  { id: 'eez', label: 'Vùng đặc quyền kinh tế', note: '200 hải lý' },
  { id: 'them-luc-dia', label: 'Thềm lục địa', note: 'có thể vươn xa hơn 200 hải lý' },
] as const

export const LEGAL_MILESTONES: SlotMatchSet = {
  id: 'legal-milestones',
  title: 'Năm mốc pháp lý trên hải đồ',
  prompt: 'Gắn mỗi văn bản vào đúng mốc thời gian.',
  backdrop: 'timeline',
  items: [
    { id: 'unclos', label: 'Công ước UNCLOS', sub: 'ký và phê chuẩn' },
    { id: 'doc', label: 'Tuyên bố DOC' },
    { id: 'luat-bien', label: 'Luật Biển Việt Nam' },
    { id: 'pca', label: 'Phán quyết Tòa Trọng tài' },
    { id: 'clcs', label: 'Đệ trình thềm lục địa mở rộng lên CLCS' },
  ],
  slots: [
    { id: 'y1982', label: '1982 · 1994', accepts: 'unclos' },
    { id: 'y2002', label: '2002', accepts: 'doc' },
    { id: 'y2012', label: '2012', accepts: 'luat-bien' },
    { id: 'y2016', label: '2016', accepts: 'pca' },
    { id: 'y2024', label: '07/2024', accepts: 'clcs' },
  ],
}

/** Giông lốc bất ngờ giữa lúc đo (GDD 4B) */
export const SQUALL = {
  title: 'Giông lốc kéo tới',
  text: 'Mây đen sập xuống, sóng dựng đứng. Một tàu cá nhỏ đang chòng chành ngay mạn phải. Bạn làm gì?',
  options: [
    { id: 'cuu', label: 'Tạm dừng đo, dẫn tàu cá vào âu trú bão', ok: true, why: '' },
    { id: 'do-tiep', label: 'Đo tiếp cho kịp tiến độ', ok: false, why: 'Không số đo nào quan trọng hơn mạng người trên biển. Dẫn tàu cá vào âu trước đã.' },
  ],
  done: 'Tàu cá đã vào âu an toàn. Giông tan, tàu khảo sát quay lại thả phao.',
}

export interface IslandTask {
  id: string
  label: string
  /** Lời dẫn khi làm (≤ 40 từ) */
  line: string
  /** Công trình mọc lên trên sa bàn (id trong scenes3d/diorama/structures.tsx) */
  build?: string
}

/** 4D: việc trên đảo Trường Sa năm 2026 (phần hư cấu, GDD 4; Thẻ 18 có dấu Ghi chú Hải trình) */
export const ISLAND_TASKS: IslandTask[] = [
  {
    id: 'dk1',
    label: 'Nhìn về nhà giàn DK1',
    line: 'Ngoài khơi, nhà giàn DK1 đứng trên những chân thép cắm xuống thềm lục địa. Chỗ không có đảo, người ta dựng nhà giữa sóng để giữ biển.',
    build: 'dk1',
  },
  {
    id: 'vuon-rau',
    label: 'Lắp vườn rau',
    line: 'Đất trên đảo phải chở từ đất liền ra, từng bao một. Hôm nay luống rau muống đầu tiên của đoàn đã lên mầm.',
    build: 'vuon-rau',
  },
  {
    id: 'tuabin',
    label: 'Dựng tuabin gió',
    line: 'Gió Trường Sa thổi không nghỉ. Ba cánh quạt quay lên, đèn trong nhà văn hóa sáng mà không tốn một giọt dầu.',
    build: 'tuabin',
  },
  {
    id: 'bang-vuong',
    label: 'Trồng cây bàng vuông',
    line: 'Bàng vuông chịu được gió mặn và nắng gắt. Lớn lên, tán lá của nó che cho cả một khoảng sân.',
    build: 'bang-vuong',
  },
  {
    id: 'quet-tau',
    label: 'Quét 3D vỏ tàu ĐNa 90152',
    line: 'Tia laser lướt qua từng vết xước trên vỏ tàu. Chứng tích được lưu thành bản số, không mục theo năm tháng.',
  },
  {
    id: 'sac-bang',
    label: 'Xem 7 sắc bằng thủy quân triều Nguyễn',
    line: 'Bảy sắc bằng hiện lên trên màn hình, từng nét chữ rõ như mới. Nét mực hai trăm năm trước gặp ánh sáng hôm nay.',
  },
]

/** 4D: số sắc bằng thủy quân triều Nguyễn được số hóa (GDD 4 Chương 4D). Mặt giấy chưa có chữ: chờ tư liệu đã duyệt, TODO(su) */
export const DECREE_COUNT = 7

/** Các bước của cận cảnh đảo xanh 4D: việc trên đảo, tới bàn số hóa, quét vỏ tàu, xem sắc bằng */
export type GreenStep = 'dao' | 'ban' | 'quet' | 'sac'

/** Gợi ý của hải âu theo từng bước 4D: cấp 1 chỉ hướng, cấp 2 chỉ thẳng việc cần làm (GDD 5 "Gợi ý") */
export const GREEN_HINTS: Record<GreenStep, [string, string]> = {
  dao: ['Vòng sáng trên đảo là chỗ cần làm. Danh sách việc ở góc phải.', 'Bấm vòng sáng hoặc nhãn: vườn rau, hai tuabin gió, ba cây bàng vuông, và chỗ nhìn ra nhà giàn DK1.'],
  ban: ['Việc trên đảo xong rồi. Còn phần số hóa di sản.', 'Bấm nhãn Bàn số hóa dưới mái bạt cạnh sân để mở khung kính lúp.'],
  quet: ['Tia laser chỉ quét được mặt vỏ tàu đang quay về phía nó.', 'Kéo chuột trên khung kính lúp, hoặc bấm nút xoay, cho tới khi quét đủ mọi mặt.'],
  sac: ['Bảy cuộn sắc bằng còn cuộn lại.', 'Bấm lần lượt từng cuộn sắc bằng cho tới khi mở đủ bảy cuộn.'],
}
