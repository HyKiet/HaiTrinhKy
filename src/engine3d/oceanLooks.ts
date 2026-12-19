// Bảng màu mặt biển dùng riêng từng cảnh (tách khỏi Ocean.tsx để Fast Refresh chỉ thấy component ở đó).
import type { OceanLook } from './Ocean'

/** Biển anime cảnh mẫu 1B (GDD 15): ngọc lam sáng sát rạn → xanh biển → xanh thẫm ngoài khơi, bọt trắng tinh */
export const ANIME_SEA: OceanLook = { shallow: '#5fe0d2', mid: '#22a6d8', deep: '#1557b8', sky: '#c9ecff', chop: 1, glint: 2.4, foam: '#ffffff', toon: true }
