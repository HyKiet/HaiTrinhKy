// 18 Thẻ Di Sản (GDD mục 5). Mỗi thẻ: tên tư liệu, mốc năm, giải thích 50–80 chữ, nguồn trích dẫn,
// dấu "Ghi chú Hải trình" nếu nội dung có lồng phần hư cấu.
// TODO(su): phần giải thích và nguồn của mọi thẻ chờ thầy hướng dẫn / người duyệt sử liệu viết và chốt.
// Không tự viết sự kiện, năm, tên, trích dẫn mới vào đây.
import type { CardId, ChapterId } from '../contracts/ids'

export interface HeritageCard {
  id: CardId
  chapter: ChapterId
  title: string
  years: string
  /** 50–80 chữ */
  text: string
  source: string
  /** Dấu triện "Ghi chú Hải trình": thẻ có lồng phần hư cấu */
  fictionNote: boolean
}

const TODO_TEXT = 'TODO(su): đoạn giải thích 50–80 chữ chờ duyệt sử liệu.'
const TODO_SOURCE = 'TODO(su): nguồn trích dẫn'

const card = (id: CardId, chapter: ChapterId, title: string, years: string, fictionNote = false): HeritageCard => ({
  id,
  chapter,
  title,
  years,
  text: TODO_TEXT,
  source: TODO_SOURCE,
  fictionNote,
})

export const CARDS: HeritageCard[] = [
  // GDD 4, Chương 1: chuyến đi là hư cấu, tổng hợp từ thông lệ trong Phủ Biên Tạp Lục, chú thích rõ trên thẻ
  card(1, 'ch1', 'Bản đồ cổ: Hồng Đức, Thiên Nam Tứ Chí Lộ Đồ Thư', '1490 · 1686'),
  card(2, 'ch1', 'Đội Hoàng Sa – Đội Bắc Hải', 'Thế kỷ XVII', true),
  card(3, 'ch1', 'Chỉ dụ Minh Mạng và đo đạc Vạn Lý Trường Sa', '1833 · 1834'),
  card(4, 'ch1', 'Mười cọc gỗ và Đại Nam Nhất Thống Toàn Đồ', '1836 · 1838'),
  card(5, 'ch2', 'Hiệp ước Patenôtre, Công ước Pháp – Thanh', '1884 · 1887'),
  card(6, 'ch2', 'Khảo sát của tàu De Lanessan', '1925 · 1927'),
  card(7, 'ch2', 'Sáp nhập Trường Sa vào tỉnh Bà Rịa, Hoàng Sa vào tỉnh Thừa Thiên', '1933 · 1938'),
  card(8, 'ch2', 'Hải đăng và trạm khí tượng 48860', '1938', true),
  card(9, 'ch2', 'Thế chiến II và khôi phục trạm', '1939–1947', true),
  card(10, 'ch2', 'Hội nghị San Francisco, Hiệp định Geneva', '1951 · 1954'),
  card(11, 'ch3', 'Sắc lệnh 143/NV', '1956'),
  card(12, 'ch3', 'Sắc lệnh 174/NV, Nghị định 420-BNV-HĐP/26', '1961 · 1973'),
  card(13, 'ch3', 'Tiếp quản các đảo Trường Sa', '4/1975'),
  card(14, 'ch4', 'UNCLOS và thành lập hai huyện đảo', '1982 · 1994'),
  card(15, 'ch4', 'Tuyên bố DOC, Luật Biển Việt Nam', '2002 · 2012'),
  card(16, 'ch4', 'Phán quyết Tòa Trọng tài PCA', '2016'),
  card(17, 'ch4', 'Đệ trình thềm lục địa mở rộng lên CLCS', '07/2024'),
  card(18, 'ch4', 'Xanh hóa Trường Sa và số hóa hiện vật', '2026', true),
]

export const cardDef = (id: CardId) => CARDS.find((c) => c.id === id)!
