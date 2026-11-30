// Diễn đàn Luật Biển (GDD 4, Chương 4 hoạt động C): 5 vòng, mỗi vòng 3 thẻ (1 đúng, 2 sai có giải thích).
// 5 luận điệu lấy nguyên từ GDD. Thẻ đúng của vòng 1 lấy từ "Quy chuẩn văn phong" trong GDD.
// TODO(su): các thẻ còn lại và câu giải thích chờ duyệt sử liệu. Văn phong: fact-check ngắn, sắc, ≤ 40 từ.
// Nhân vật phản biện không gắn tên quốc gia (GDD 2).
import type { DebateRound } from '../contracts/debate'

const todo = (n: number, k: string) => `TODO(su): thẻ ${k} vòng ${n}`

export const FORUM_ROUNDS: DebateRound[] = [
  {
    claim: 'Hai quần đảo là đất vô chủ ở thế kỷ XIX.',
    options: [
      {
        id: 'r1.lichsu',
        basis: 'history',
        text: 'Lịch sử không nói bằng lời đồn. Công văn 1938 và Châu bản triều Nguyễn chứng minh chúng tôi quản lý liên tục khi quần đảo chưa từng là đất vô chủ.',
        correct: true,
      },
      { id: 'r1.sai1', basis: 'legal', text: todo(1, 'sai 1'), correct: false, why: 'TODO(su): vì sao thẻ này chưa bác được luận điệu.' },
      { id: 'r1.sai2', basis: 'history', text: todo(1, 'sai 2'), correct: false, why: 'TODO(su): vì sao thẻ này chưa bác được luận điệu.' },
    ],
  },
  {
    claim: '"Quyền lịch sử" bao trùm Biển Đông.',
    options: [
      { id: 'r2.dung', basis: 'legal', text: todo(2, 'đúng'), correct: true },
      { id: 'r2.sai1', basis: 'history', text: todo(2, 'sai 1'), correct: false, why: 'TODO(su)' },
      { id: 'r2.sai2', basis: 'legal', text: todo(2, 'sai 2'), correct: false, why: 'TODO(su)' },
    ],
  },
  {
    claim: 'Việt Nam không thực thi quản lý liên tục.',
    options: [
      { id: 'r3.sai1', basis: 'legal', text: todo(3, 'sai 1'), correct: false, why: 'TODO(su)' },
      { id: 'r3.dung', basis: 'history', text: todo(3, 'đúng'), correct: true },
      { id: 'r3.sai2', basis: 'history', text: todo(3, 'sai 2'), correct: false, why: 'TODO(su)' },
    ],
  },
  {
    claim: 'Nên dùng sức mạnh để giải quyết tranh chấp.',
    options: [
      { id: 'r4.sai1', basis: 'history', text: todo(4, 'sai 1'), correct: false, why: 'TODO(su)' },
      { id: 'r4.sai2', basis: 'legal', text: todo(4, 'sai 2'), correct: false, why: 'TODO(su)' },
      { id: 'r4.dung', basis: 'legal', text: todo(4, 'đúng'), correct: true },
    ],
  },
  {
    claim: 'Vùng biển Việt Nam chỉ nằm sát bờ.',
    options: [
      { id: 'r5.dung', basis: 'legal', text: todo(5, 'đúng'), correct: true },
      { id: 'r5.sai1', basis: 'history', text: todo(5, 'sai 1'), correct: false, why: 'TODO(su)' },
      { id: 'r5.sai2', basis: 'legal', text: todo(5, 'sai 2'), correct: false, why: 'TODO(su)' },
    ],
  },
]
