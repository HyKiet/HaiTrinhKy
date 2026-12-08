// Chương 3 "Chuyên viên Văn khố" (GDD 4): công văn cho băng chuyền 3A (1956) và 3C (1961, 1973), cảnh tháng 4/1975.
// Văn bản thật: Sắc lệnh 143/NV (22/10/1956), Sắc lệnh 174/NV (13/7/1961), Nghị định 420-BNV/HCĐP/26 (06/9/1973).
// Giấy giả trong game là hư cấu (sai tên tỉnh, sai số hiệu). BẢN NHÁP, chờ duyệt sử liệu.

export interface Rule {
  year: number
  island: 'Trường Sa' | 'Hoàng Sa'
  province: string
  decree: string
  /** Dòng dán trên bảng luật của bàn làm việc */
  text: string
}

export const RULES_1956: Rule[] = [
  { year: 1956, island: 'Trường Sa', province: 'Phước Tuy', decree: '143/NV', text: '1956 · Trường Sa thuộc tỉnh Phước Tuy · Sắc lệnh 143/NV' },
]

export const RULES_1961_1973: Rule[] = [
  { year: 1961, island: 'Hoàng Sa', province: 'Quảng Nam', decree: '174/NV', text: '1961 · Hoàng Sa thuộc tỉnh Quảng Nam · Sắc lệnh 174/NV' },
  {
    year: 1973,
    island: 'Trường Sa',
    province: 'Phước Tuy',
    decree: '420-BNV/HCĐP/26',
    text: '1973 · Trường Sa thuộc tỉnh Phước Tuy (xã Phước Hải) · Nghị định 420-BNV/HCĐP/26',
  },
]

export interface Doc {
  id: string
  /** Tiêu đề đọc được bằng mắt thường */
  title: string
  year: number
  island: 'Trường Sa' | 'Hoàng Sa'
  /** Dòng chữ nhỏ, chỉ đọc rõ dưới kính lúp */
  province: string
  decree: string
  /** Giấy giả: sai ở trường nào (hư cấu) */
  fake?: 'province' | 'decree'
}

/** Giấy hợp lệ khi tỉnh và số hiệu khớp luật của đúng năm, đúng quần đảo */
export function isValid(doc: Doc, rules: Rule[]): boolean {
  const rule = rules.find((r) => r.year === doc.year && r.island === doc.island)
  return !!rule && rule.province === doc.province && rule.decree === doc.decree
}

const d = (id: string, title: string, year: number, island: Doc['island'], province: string, decree: string, fake?: Doc['fake']): Doc => ({
  id,
  title,
  year,
  island,
  province,
  decree,
  fake,
})

/** 3A nhịp 1 */
export const DOCS_1956_A: Doc[] = [
  d('a1', 'Công văn chuẩn bị chuyến tàu ra Trường Sa', 1956, 'Trường Sa', 'Phước Tuy', '143/NV'),
  d('a2', 'Danh sách vật liệu dựng bia', 1956, 'Trường Sa', 'Biên Hòa', '143/NV', 'province'),
  d('a3', 'Lệnh cấp lương thực cho đoàn ra đảo', 1956, 'Trường Sa', 'Phước Tuy', '143/NV'),
  d('a4', 'Bản sao địa giới tỉnh mới', 1956, 'Trường Sa', 'Phước Tuy', '134/NV', 'decree'),
  d('a5', 'Phiếu chuyển hồ sơ sang hải quân', 1956, 'Trường Sa', 'Phước Tuy', '143/NV'),
]

/** 3A nhịp 2: băng chuyền nhanh gấp đôi (GDD 4) */
export const DOCS_1956_B: Doc[] = [
  d('b1', 'Biên bản bàn giao bia đá', 1956, 'Trường Sa', 'Phước Tuy', '143/NV'),
  d('b2', 'Lịch trình chuyến tàu', 1956, 'Trường Sa', 'Khánh Hòa', '143/NV', 'province'),
  d('b3', 'Danh sách thủy thủ đoàn', 1956, 'Trường Sa', 'Phước Tuy', '143/NV'),
  d('b4', 'Mẫu chữ khắc trên bia', 1956, 'Trường Sa', 'Phước Tuy', '143/NĐ', 'decree'),
]

/** 3C: luật đổi theo năm, băng chuyền nhanh hơn */
export const DOCS_1961_1973: Doc[] = [
  d('c1', 'Quyết định lập xã Định Hải', 1961, 'Hoàng Sa', 'Quảng Nam', '174/NV'),
  d('c2', 'Công văn chuyển hồ sơ Hoàng Sa', 1961, 'Hoàng Sa', 'Thừa Thiên', '174/NV', 'province'),
  d('c3', 'Bản đồ hành chính xã Định Hải', 1961, 'Hoàng Sa', 'Quảng Nam', '174/NV'),
  d('c4', 'Văn bản sáp nhập vào xã Phước Hải', 1973, 'Trường Sa', 'Phước Tuy', '420-BNV/HCĐP/26'),
  d('c5', 'Bản sao nghị định năm 1973', 1973, 'Trường Sa', 'Phước Tuy', '402-BNV/HCĐP/26', 'decree'),
  d('c6', 'Sổ địa chính quận Đất Đỏ', 1973, 'Trường Sa', 'Phước Tuy', '420-BNV/HCĐP/26'),
]

/** Các bước của cận cảnh dựng bia 3B: bia lên bệ, sửa giấy tờ (khi bia không đứng được), đóng dấu, nện bia */
export type SteleStep = 'bia' | 'sua' | 'dau' | 'nen'

/** Gợi ý của hải âu theo từng bước dựng bia 3B: cấp 1 chỉ hướng, cấp 2 chỉ thẳng việc cần làm (GDD 5 "Gợi ý") */
export const STELE_HINTS: Record<SteleStep, [string, string]> = {
  bia: ['Bia chủ quyền đang nằm trên thùng gỗ. Đưa bia tới bệ đá.', 'Kéo bia từ thùng gỗ thả lên bệ đá. Bấm nhãn Bia chủ quyền rồi bấm bệ cũng được.'],
  sua: ['Tờ lọt lưới có một chỗ không khớp bảng luật năm 1956.', `Bảng luật: ${RULES_1956[0].text}. Chọn chỗ khác bảng luật.`],
  dau: ['Bia đã đứng. Còn thiếu con dấu xác nhận trên ghế gỗ.', 'Kéo con dấu thả lên bệ đá. Bấm nhãn Con dấu xác nhận rồi bấm bệ cũng được.'],
  nen: ['Chỉ nện khi kim nằm trong vùng xanh.', 'Bấm Nện bia khi kim vào vùng xanh, mỗi nhát trúng bia lún sâu hơn.'],
}

/** Băng chuyền: giây để một tờ chạy hết băng; Chế độ Thư thả chậm hơn (GDD 5) */
export const BELT_SECONDS = { normal: 9, fast: 4.5, relaxedFactor: 1.8 }
/** Mực trong dấu: số lần đóng trước khi phải nạp lại */
export const INK_CHARGES = 3

/** Tháng 4/1975: 5 đảo sáng đèn theo thứ tự (id đảo trong content/archipelago.ts) */
export const APRIL_1975 = [
  { island: 'song-tu-tay', date: '14/4/1975', name: 'Song Tử Tây' },
  { island: 'son-ca', date: '25/4/1975', name: 'Sơn Ca' },
  { island: 'nam-yet', date: '27/4/1975', name: 'Nam Yết' },
  { island: 'sinh-ton', date: '28/4/1975', name: 'Sinh Tồn' },
  { island: 'truong-sa-lon', date: '29/4/1975', name: 'Trường Sa' },
]
