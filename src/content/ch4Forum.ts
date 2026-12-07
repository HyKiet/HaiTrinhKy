// Diễn đàn Luật Biển (GDD 4, Chương 4 hoạt động C): 5 vòng, mỗi vòng 3 thẻ (1 đúng, 2 sai có giải thích).
// 5 luận điệu lấy nguyên từ GDD. Thẻ đúng vòng 1 là câu mẫu trong GDD 4 "Quy chuẩn văn phong".
// Thẻ sai được viết theo kiểu "đúng sự thật nhưng sai chỗ": người chơi phải phân biệt căn cứ lịch sử với pháp lý,
// không đoán được bằng cách loại câu vô lý. Mỗi thẻ ≤ 40 từ, mỗi giải thích ≤ 2 câu (GDD 5).
// Nhân vật phản biện không gắn tên quốc gia (GDD 2). BẢN NHÁP, chờ duyệt sử liệu.
import type { DebateRound } from '../contracts/debate'

export const FORUM_ROUNDS: DebateRound[] = [
  {
    claim: 'Hai quần đảo là đất vô chủ ở thế kỷ XIX.',
    options: [
      {
        id: 'r1.chau-ban',
        basis: 'history',
        text: 'Châu bản triều Nguyễn và văn bản hành chính năm 1938 chứng minh Việt Nam xác lập chủ quyền từ khi hai quần đảo còn là đất vô chủ và quản lý liên tục, không đứt quãng.',
        correct: true,
      },
      {
        id: 'r1.unclos',
        basis: 'legal',
        text: 'UNCLOS 1982 trao cho mỗi quốc gia ven biển vùng đặc quyền kinh tế 200 hải lý.',
        correct: false,
        why: 'UNCLOS ra đời năm 1982, không trả lời được ai quản lý đảo ở thế kỷ XIX. Luận điệu về quá khứ cần bằng chứng cùng thời.',
      },
      {
        id: 'r1.ngu-dan',
        basis: 'history',
        text: 'Ngư dân miền Trung từ lâu vẫn hay ghé các đảo này để tránh bão.',
        correct: false,
        why: 'Ghé tránh bão là việc tự phát, chưa chứng minh nhà nước quản lý. Cần dấu vết của triều đình: lệnh, cọc mốc, sổ sách.',
      },
    ],
  },
  {
    claim: '"Quyền lịch sử" bao trùm Biển Đông.',
    options: [
      {
        id: 'r2.doi-hoang-sa',
        basis: 'history',
        text: 'Đội Hoàng Sa đã ra đảo đều đặn từ thế kỷ XVII.',
        correct: false,
        why: 'Đúng, nhưng đó là bằng chứng chủ quyền với quần đảo, không trả lời câu hỏi về vùng biển. Luận điệu này cần một phán quyết pháp lý.',
      },
      {
        id: 'r2.pca',
        basis: 'legal',
        text: 'Tòa Trọng tài năm 2016 đã chốt: yêu sách "quyền lịch sử" vượt quá giới hạn UNCLOS không có cơ sở pháp lý. Biển được đo bằng hải lý, không đo bằng lời kể.',
        correct: true,
      },
      {
        id: 'r2.doc',
        basis: 'legal',
        text: 'Tuyên bố DOC 2002 cấm mọi hoạt động trên Biển Đông.',
        correct: false,
        why: 'DOC không cấm mọi hoạt động; nó cam kết giải quyết tranh chấp bằng hòa bình. Thẻ này nói sai nội dung văn bản.',
      },
    ],
  },
  {
    claim: 'Việt Nam không thực thi quản lý liên tục.',
    options: [
      {
        id: 'r3.luat-2012',
        basis: 'legal',
        text: 'Luật Biển Việt Nam được Quốc hội thông qua năm 2012.',
        correct: false,
        why: 'Một đạo luật năm 2012 không chứng minh được sự liên tục suốt ba thế kỷ. "Liên tục" cần một chuỗi mốc nối nhau.',
      },
      {
        id: 'r3.chuoi-moc',
        basis: 'history',
        text: 'Đội Hoàng Sa thế kỷ XVII, cọc mốc 1836, trạm 48860 năm 1938, sắc lệnh 1956, 1961, 1973. Hồ sơ nối nhau qua từng thời kỳ, không một khoảng trống.',
        correct: true,
      },
      {
        id: 'r3.hong-duc',
        basis: 'history',
        text: 'Bản đồ Hồng Đức đã được vẽ từ khoảng năm 1490.',
        correct: false,
        why: 'Một tấm bản đồ chỉ là một mốc đơn lẻ. Muốn bác "không liên tục" phải đưa ra cả chuỗi mốc.',
      },
    ],
  },
  {
    claim: 'Nên dùng sức mạnh để giải quyết tranh chấp.',
    options: [
      {
        id: 'r4.tram-48860',
        basis: 'history',
        text: 'Trạm 48860 từng phát bản tin bão cứu tàu của mọi quốc tịch.',
        correct: false,
        why: 'Câu chuyện đẹp, nhưng không trả lời việc dùng vũ lực đúng hay sai. Luận điệu này cần một nguyên tắc của luật quốc tế.',
      },
      {
        id: 'r4.trong-tai',
        basis: 'legal',
        text: 'Phán quyết của Tòa Trọng tài cho phép bên thắng tự cưỡng chế bằng vũ lực.',
        correct: false,
        why: 'Sai. Phán quyết ràng buộc các bên nhưng không trao quyền dùng vũ lực cho ai.',
      },
      {
        id: 'r4.hoa-binh',
        basis: 'legal',
        text: 'Hiến chương Liên Hợp Quốc, UNCLOS và DOC 2002 cùng chọn một con đường: giải quyết tranh chấp bằng biện pháp hòa bình. Cơ bắp không thay được luật.',
        correct: true,
      },
    ],
  },
  {
    claim: 'Vùng biển Việt Nam chỉ nằm sát bờ.',
    options: [
      {
        id: 'r5.vung-bien',
        basis: 'legal',
        text: 'Theo UNCLOS và Luật Biển 2012: nội thủy, lãnh hải 12 hải lý, vùng đặc quyền kinh tế 200 hải lý, thềm lục địa còn có thể vươn xa hơn. Biển không dừng ở mép sóng.',
        correct: true,
      },
      {
        id: 'r5.toan-do',
        basis: 'history',
        text: 'Đại Nam Nhất Thống Toàn Đồ năm 1838 đã vẽ Hoàng Sa và Vạn Lý Trường Sa.',
        correct: false,
        why: 'Tấm bản đồ chứng minh chủ quyền với các đảo, còn câu hỏi ở đây là chiều rộng vùng biển. Cần căn cứ của luật biển.',
      },
      {
        id: 'r5.lanh-hai',
        basis: 'legal',
        text: 'Lãnh hải rộng 12 hải lý tính từ đường cơ sở.',
        correct: false,
        why: 'Đúng nhưng chưa đủ: lãnh hải chỉ là phần gần bờ nhất. Đưa thẻ này ra là vô tình đồng ý rằng biển chỉ nằm sát bờ.',
      },
    ],
  },
]

/** Vùng biển sáng lên trên sa bàn sau mỗi vòng thắng (GDD 4C), theo thứ tự từ bờ ra khơi. */
export const FORUM_ZONES = ['Nội thủy', 'Lãnh hải', 'Vùng tiếp giáp lãnh hải', 'Vùng đặc quyền kinh tế', 'Thềm lục địa'] as const
