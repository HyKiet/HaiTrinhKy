// Sáu nhân vật có chân dung 2D (GDD 10 "Bộ chân dung NPC 2D biểu cảm"; GDD 3 vòng lặp (4)). Dữ liệu, không logic.
// Tranh thật: artist thả file vào public/portraits/<id>-<biểu cảm>.webp (≤ 1024 px, GDD 8), ví dụ caiThuyen-worried.webp.
// Chưa có file thì ui/dialogue/Portrait.tsx vẽ chân dung tạm bằng SVG theo `accent`.
// Màu nhấn lấy từ bảng màu theo chương (GDD 7).
// Thực tập sinh có 4 avatar người chơi tự chọn ở màn vào game (GDD 4 "Màn mở đầu"); tranh thật đặt tên
// intern-<avatar>-<biểu cảm>.webp, ví dụ intern-b-proud.webp.
import type { CharacterDef, SpeakerId } from '../contracts/dialogue'

/** Kiểu tóc / phụ kiện của chân dung tạm (ui/dialogue/Portrait.tsx) */
export type AvatarLook = 'short' | 'tied' | 'cap' | 'glasses'
export type AvatarId = 'a' | 'b' | 'c' | 'd'

export interface AvatarDef {
  id: AvatarId
  label: string
  look: AvatarLook
  /** Màu áo */
  accent: string
}

export const AVATARS: AvatarDef[] = [
  { id: 'a', label: 'Tóc ngắn, tai nghe', look: 'short', accent: '#c08a2e' },
  { id: 'b', label: 'Tóc buộc cao', look: 'tied', accent: '#b23a2b' },
  { id: 'c', label: 'Mũ lưỡi trai', look: 'cap', accent: '#2f6f8a' },
  { id: 'd', label: 'Kính tròn', look: 'glasses', accent: '#5b6b3a' },
]

export const avatarDef = (id: AvatarId): AvatarDef => AVATARS.find((a) => a.id === id) ?? AVATARS[0]

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'intern',
    name: 'Thực tập sinh Gen Z',
    title: 'Phòng Lưu trữ, 2026',
    fictional: true,
    expressions: ['calm', 'worried', 'proud'],
    accent: '#c08a2e', // vàng đèn (Mở đầu, màn kết)
  },
  {
    id: 'caiThuyen',
    name: 'Cai thuyền',
    title: 'Đội Hoàng Sa',
    fictional: true,
    expressions: ['calm', 'worried', 'proud'],
    accent: '#a0703c', // vàng cát, nâu gỗ (Chương 1)
  },
  {
    id: 'kyThuatVien',
    name: 'Kỹ thuật viên',
    title: 'Trạm khí tượng 48860',
    fictional: true,
    expressions: ['calm', 'worried', 'proud'],
    accent: '#2c3e66', // xanh navy (Chương 2)
  },
  {
    id: 'chuyenVien',
    name: 'Chuyên viên văn khố',
    title: 'Văn khố, 1954–1975',
    fictional: true,
    expressions: ['calm', 'worried', 'proud'],
    accent: '#5b6b3a', // xanh rêu (Chương 3)
  },
  {
    id: 'khaoSatVien',
    name: 'Khảo sát viên trẻ',
    title: 'Khảo sát và pháp lý, 1975–2026',
    fictional: true,
    expressions: ['calm', 'worried', 'proud'],
    accent: '#2f8a57', // xanh lá (Chương 4)
  },
  {
    // GDD 2: nhân vật phản biện không gắn tên quốc gia
    id: 'phanBien',
    name: 'Đại diện phản biện',
    title: 'Diễn đàn Luật Biển',
    fictional: true,
    expressions: ['calm', 'flustered'],
    accent: '#4a4f5a',
    right: true,
  },
]

/**
 * Lời dẫn của Sổ Hải Trình (`narrator`): không phải nhân vật nên không nằm trong CHARACTERS, nhưng khung thoại vẫn
 * vẽ hình cuốn sổ để mọi lượt đều có tranh (tranh thật: public/portraits/narrator-calm.webp).
 */
export const NARRATOR: CharacterDef = {
  id: 'narrator',
  name: 'Sổ Hải Trình',
  title: 'Lời dẫn',
  fictional: false,
  expressions: ['calm'],
  accent: '#5a3b22',
}

/** Nhân vật theo mã; `narrator` (lời dẫn của Sổ) không có chân dung nên trả undefined. */
export const characterDef = (id: SpeakerId): CharacterDef | undefined => CHARACTERS.find((c) => c.id === id)
