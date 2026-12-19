// Sáu nhân vật có chân dung 2D (GDD 10 "Bộ chân dung NPC 2D biểu cảm"; GDD 3 vòng lặp (4)). Dữ liệu, không logic.
// Tranh thật: artist thả file vào public/portraits/<id>-<biểu cảm>.webp (≤ 1024 px, GDD 8), ví dụ caiThuyen-worried.webp.
// Chưa có file thì ui/dialogue/Portrait.tsx vẽ chân dung tạm bằng SVG theo `accent`.
// Màu nhấn lấy từ bảng màu theo chương (GDD 7).
// Thực tập sinh có 3 nhân vật người chơi tự chọn ở màn vào game, 2 nam 1 nữ (GDD 4 "Màn mở đầu"; GDD 15
// "Nhân vật người chơi"). Chỉ dùng cho vai năm 2026 (Màn mở đầu, Màn kết, chân dung khung thoại); vai lịch sử ở
// từng chương giữ cố định cho đúng sử liệu. Tranh thật đặt tên intern-<avatar>-<biểu cảm>.webp, ví dụ intern-b-proud.webp.
import type { CharacterDef, SpeakerId } from '../contracts/dialogue'

/** Kiểu tóc / phụ kiện của chân dung tạm (ui/dialogue/Portrait.tsx) */
export type AvatarLook = 'short' | 'tied' | 'glasses'
export type AvatarId = 'a' | 'b' | 'c'

export interface AvatarDef {
  id: AvatarId
  label: string
  /** Giới tính nhân vật (chọn giọng lồng tiếng, dáng người 3D) */
  gender: 'nam' | 'nu'
  look: AvatarLook
  /** Màu áo */
  accent: string
}

export const AVATARS: AvatarDef[] = [
  { id: 'a', label: 'Nam, tóc ngắn, tai nghe', gender: 'nam', look: 'short', accent: '#c08a2e' },
  { id: 'b', label: 'Nữ, tóc buộc cao', gender: 'nu', look: 'tied', accent: '#b23a2b' },
  { id: 'c', label: 'Nam, kính tròn', gender: 'nam', look: 'glasses', accent: '#2f6f8a' },
]

/** Mã avatar có trong danh sách hiện hành (save cũ có thể còn 'd' từ lúc có 4 avatar) */
export const isAvatarId = (id: unknown): id is AvatarId => AVATARS.some((a) => a.id === id)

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
