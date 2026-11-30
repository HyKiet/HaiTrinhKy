// Nội dung Chương 1 (GDD 4): ghi chép hiện vật trong khoảnh khắc đặt chân 1B và câu khắc trên cọc mốc.
// CHỮ TẠM: mọi câu chữ lịch sử ở đây cần thầy hướng dẫn hoặc người duyệt sử liệu chốt lại trước khi thực nghiệm.

/** Trang ghi chép hiện vật. "Ghi vào Sổ" mở Thẻ Di Sản ghi ở trường card (GDD 3). */
export interface Evidence {
  id: string
  title: string
  source: string
  text: string
  card?: number
}

export const EVIDENCE: Record<string, Evidence> = {
  bando: {
    id: 'bando',
    title: 'Bản đồ cổ: Bãi Cát Vàng',
    source: 'Trang đầu hồ sơ, còn nguyên',
    text: 'Bộ bản đồ Hồng Đức (khoảng năm 1490) được chép lại và bổ sung nhiều lần. Trong bản Toản tập Thiên Nam Tứ Chí Lộ Đồ Thư do Đỗ Bá soạn năm 1686, lời chú ghi: giữa biển, ngoài phủ Quảng Ngãi, có một dải cát dài gọi là Bãi Cát Vàng.',
  },
  lich: {
    id: 'lich',
    title: 'Lịch ra khơi của Đội Hoàng Sa',
    source: 'Phủ Biên Tạp Lục, Lê Quý Đôn, 1776',
    text: 'Đội Hoàng Sa có 70 suất, lấy người xã An Vĩnh sung vào, luân phiên mỗi năm. Tháng Giêng nhận lệnh ra đi, mang lương ăn đủ 6 tháng, đi thuyền ra biển ba ngày ba đêm thì tới đảo. Tháng Tám trở về.',
  },
  trai: {
    id: 'trai',
    card: 2,
    title: 'Lời Chánh đội trưởng ở trại',
    source: 'Ghi chép tại trại, năm 1836',
    text: 'Đội Hoàng Sa do chúa Nguyễn lập từ thế kỷ 17. Người trong đội có tên trong sổ, ra đảo theo lệnh chứ không tự ý đi; mỗi năm ở đảo khoảng 6 tháng. Đến triều Nguyễn, vua tiếp tục sai thủy quân ra Hoàng Sa đo đạc, vẽ bản đồ.',
  },
  khac: {
    id: 'khac',
    title: 'Dòng chữ khắc trên cọc mốc',
    source: 'Cọc gỗ, năm 1836',
    text: '"Minh Mạng thập thất niên Bính Thân, thủy quân chánh đội trưởng suất đội Phạm Hữu Nhật, phụng mệnh vãng Hoàng Sa tương độ chí thử." Nghĩa là: năm Minh Mạng thứ 17 (1836), năm Bính Thân, Chánh đội trưởng suất đội thủy quân Phạm Hữu Nhật vâng mệnh ra Hoàng Sa xem xét đo đạc, đến đây lưu dấu để ghi nhớ.',
  },
  mieu: {
    id: 'mieu',
    card: 3,
    title: 'Miếu Hoàng Sa',
    source: 'Đại Nam Thực Lục',
    text: 'Năm 1833, vua Minh Mạng dụ Bộ Công: sang năm sai người ra Hoàng Sa dựng miếu, lập bia, trồng cây. Năm 1835 miếu được dựng xong, phía trước xây bình phong. Miếu trong game là phỏng dựng vì sử liệu không để lại bản vẽ.',
  },
  bia: {
    id: 'bia',
    title: 'Bia đá bên tả miếu',
    source: 'Đại Nam Thực Lục',
    text: 'Bia đá dựng bên tả miếu năm 1835 theo lệnh vua Minh Mạng, ghi việc triều đình sai người ra đảo xây dựng. Một công trình do nhà nước dựng là dấu hiệu quản lý, không phải việc riêng của ai.',
  },
  dainam: {
    id: 'dainam',
    title: 'Đại Nam Nhất Thống Toàn Đồ (1838)',
    source: 'Bản đồ triều Nguyễn',
    text: 'Năm 1836, vua Minh Mạng chuẩn lời Bộ Công: hằng năm sai thủy quân ra Hoàng Sa đo đạc, vẽ bản đồ, mang theo 10 cọc gỗ khắc chữ để cắm mốc. Hai năm sau, Đại Nam Nhất Thống Toàn Đồ (1838) vẽ Hoàng Sa và Vạn Lý Trường Sa trong cương vực nước Đại Nam.',
  },
}

/** Thứ tự ghi chép hiện trong Sổ. */
export const EVIDENCE_ORDER = ['bando', 'lich', 'trai', 'khac', 'mieu', 'bia', 'dainam']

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
