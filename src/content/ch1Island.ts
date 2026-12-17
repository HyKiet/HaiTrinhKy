// Chương 1, hoạt động B "Dựng mốc Hoàng Sa" (GDD 4): lời thoại, ghi chép hiện vật, câu khắc trên cọc mốc,
// trồng cây trước khi nước dâng và hậu quả tàu buôn mắc cạn.
// BẢN NHÁP: câu chữ lịch sử chờ thầy hướng dẫn / người duyệt sử liệu chốt trước buổi thực nghiệm.
// Văn phong GDD 4: mỗi lượt thoại tối đa 40 từ.

/** Trang ghi chép hiện vật. "Ghi vào Sổ Hải Trình" mở Thẻ Di Sản ghi ở trường card (GDD 3). */
export interface IslandNote {
  id: string
  title: string
  source: string
  text: string
  card?: number
}

export const NOTES: Record<string, IslandNote> = {
  trai: {
    id: 'trai',
    card: 2,
    title: 'Trại Đội Hoàng Sa',
    source: 'Theo Phủ Biên Tạp Lục (1776)',
    text: 'Người trong đội có tên trong sổ, ra đảo theo lệnh chứ không tự ý đi. Tháng Giêng nhận lệnh, tháng Tám trở về. Đến đời Minh Mạng, thủy quân vẫn ra đây đo đạc, vẽ bản đồ.',
  },
  khac: {
    id: 'khac',
    title: 'Dòng chữ khắc trên cọc mốc',
    source: 'Cọc gỗ, năm 1836',
    text: 'Năm Minh Mạng thứ 17 (1836), Chánh đội trưởng suất đội thủy quân Phạm Hữu Nhật vâng mệnh ra Hoàng Sa xem xét đo đạc, đến đây lưu dấu để ghi nhớ.',
  },
  mieu: {
    id: 'mieu',
    card: 3,
    title: 'Miếu Hoàng Sa',
    source: 'Theo Đại Nam Thực Lục',
    text: 'Năm 1833 vua dụ dựng miếu, lập bia, trồng cây. Năm 1835 miếu xong, phía trước có bình phong. Miếu trong game là phỏng dựng, vì sử liệu không để lại bản vẽ.',
  },
  bia: {
    id: 'bia',
    title: 'Bia đá bên tả miếu',
    source: 'Theo Đại Nam Thực Lục',
    text: 'Bia ghi việc triều đình sai người ra đảo xây dựng. Một công trình nhà nước dựng giữa biển là lời tuyên bố không cần micro: nơi này có người quản lý.',
  },
}

/**
 * Lời giảng chỉ dụ khi gặp Chánh đội trưởng ở trại: mỗi phần tử là một lượt thoại (≤ 40 từ).
 * GDD 30/11/2026 (lần 2): NPC dẫn chuyện 1B là Cai thuyền (hư cấu) qua khung thoại chân dung, nên các lượt này do
 * Cai thuyền nói thay vì gán lời cho nhân vật lịch sử Phạm Hữu Nhật. TODO(su): duyệt lại người nói.
 */
export const ORDER_LINES = [
  'Ra tới đây đâu phải để ngắm biển, con. Đội mình phụng mệnh vua: đo đạc, vẽ bản đồ, cắm mốc.',
  'Mười cái cọc này phải nói được ba điều: năm nào, ai cắm, cắm để làm chi. Thiếu một điều thôi, trăm năm sóng gió là mất dấu hết.',
  'Khắc xong thì đem đóng dọc bờ đông. Rồi trồng cây quanh miếu, để ghe thuyền ngoài xa còn nhận ra đảo.',
]

export const ORDER_SPEAKER = 'caiThuyen' as const

// ---------- Trồng cây, nước dâng (GDD 1B) ----------

/** Số cây cần trồng quanh miếu */
export const TREES = 4
/** Thời gian trước khi nước dâng (giây). Chế độ Thư thả tắt đồng hồ (GDD 5). */
export const TIDE_SECONDS = 150

export const TREE_TOAST = 'Một cây bàng vuông nữa đã bén đất.'
export const TIDE_WARNING = 'Nước bắt đầu dâng. Cọc và cây phải xong trước khi bãi cát chìm.'

/** Hậu quả khi rời đảo mà thiếu cây (GDD 1B: tàu buôn mắc cạn, làm bù ngay tại chỗ) */
export const AGROUND = {
  title: 'Tàu buôn mắc cạn',
  text: 'Chiều tối, một tàu buôn lướt qua. Không có hàng cây làm mốc, họ không nhận ra đảo và đâm thẳng vào rạn. Quay lại trồng đủ cây đã.',
}

/** Đủ cây và cọc: tàu buôn nhận ra đảo từ xa và tránh rạn (GDD 4 Chương 1B, cột Phản hồi). TODO(su): duyệt câu chữ. */
export const SAFE_PASS = 'Chiều tối, một tàu buôn lướt qua. Thấy hàng cây và cọc mốc từ xa, họ bẻ lái tránh rạn an toàn.'

/** Gợi ý cấp 1 của hải âu theo bước đang dở trên đảo (chữ hướng dẫn, không phải dữ kiện lịch sử) */
export const ISLAND_HINTS = {
  order: 'Chánh đội trưởng đứng trước trại, phía bãi đổ bộ. Nhấp vào vòng sáng dưới chân ông để nhận chỉ dụ.',
  mieu: 'Vòng sáng giữa đảo là chỗ đặt miếu.',
  bia: 'Bia đá dựng bên tả miếu, ở vòng sáng cạnh miếu.',
  trees: 'Mầm cây quanh miếu đang chờ được trồng.',
  inscribe: 'Quay lại trại để khắc chữ lên cọc.',
  stakes: 'Còn cọc chưa đóng ở bờ đông, tìm vòng sáng vàng.',
  record: 'Còn miếu hoặc bia đá chưa ghi chép vào Sổ. Nhấp vào nhãn của nó.',
  leave: 'Xong việc rồi, ra ghe bầu để trở về.',
}

/** Cảnh rời đảo */
export const LEAVE_LINES = ['Tháng Tám, đội thuyền về tới đất liền.', 'Hai năm sau, năm 1838…']
export const LEAVE_CARD = {
  title: 'Tấm toàn đồ đang chờ',
  text: 'Mọi số đo, mọi cọc mốc từ Hoàng Sa đã về kinh. Triều đình chuẩn bị vẽ một tấm bản đồ cho cả nước, và ngoài biển còn hai khoảng trống.',
}

// ---------- Khắc chữ lên cọc ----------

export interface BlankOption {
  text: string
  ok: boolean
  /** Vì sao chọn này thì sai: đây là chỗ người chơi học được */
  why?: string
}

export interface Blank {
  id: string
  /** Ô này chứng minh điều gì */
  meaning: string
  options: BlankOption[]
}

/** Câu khắc: chữ thường xen với ô trống {id}. */
export const INSCRIPTION_PARTS: (string | { blank: string })[] = [
  'Năm ',
  { blank: 'nam' },
  ', năm Bính Thân, ',
  { blank: 'nguoi' },
  ' vâng ',
  { blank: 'lenh' },
  ' ra Hoàng Sa xem xét đo đạc, đến đây lưu dấu để ghi nhớ.',
]

export const BLANKS: Blank[] = [
  {
    id: 'nam',
    meaning: 'thời điểm',
    options: [
      { text: 'Minh Mạng thứ 17', ok: true },
      {
        text: 'nào đó không rõ',
        ok: false,
        why: 'Không ghi năm thì đời sau không biết dấu mốc có từ bao giờ. Mốc chủ quyền phải có thời điểm rõ ràng.',
      },
      {
        text: 'đầu tiên ta tới',
        ok: false,
        why: '"Năm đầu tiên ta tới" không chỉ ra năm nào cả. Cần niên hiệu của triều đình để ai đọc cũng biết.',
      },
    ],
  },
  {
    id: 'nguoi',
    meaning: 'người đại diện nhà nước',
    options: [
      { text: 'Chánh đội trưởng Phạm Hữu Nhật', ok: true },
      {
        text: 'một người đi buôn',
        ok: false,
        why: 'Người đi buôn không đại diện cho triều đình. Cọc do người có chức vụ cắm mới là hành động của nhà nước.',
      },
      { text: 'mấy người bạn chài', ok: false, why: 'Ngư dân ra đảo là việc riêng. Dấu mốc cần ghi rõ quan chức được giao việc.' },
    ],
  },
  {
    id: 'lenh',
    meaning: 'mệnh lệnh chính thức',
    options: [
      { text: 'mệnh vua', ok: true },
      { text: 'ý riêng', ok: false, why: 'Tự ý ra đảo thì chỉ là chuyện cá nhân. "Vâng mệnh vua" cho thấy đây là việc nhà nước giao.' },
      { text: 'lời rủ của bạn', ok: false, why: 'Lời rủ rê không có giá trị pháp lý. Phải là mệnh lệnh của triều đình.' },
    ],
  },
]
