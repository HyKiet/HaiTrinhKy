// Địa hình sa bàn "Sa bàn giấy dó" (GDD 7): bờ biển miền Trung – Nam, quần đảo Hoàng Sa, quần đảo Trường Sa, nhà giàn DK1.
// Tọa độ sa bàn: mặt biển 8 × 8 đơn vị, x hướng đông, z hướng nam (bắc ở phía -z).
// Bờ biển đổi từ kinh độ / vĩ độ thật (geo()); các đảo trong cụm được giãn cách cho dễ nhìn ở tỉ lệ sa bàn
// (mô hình thu nhỏ, không phải bản đồ đo đạc). Chỉ ghi tên các đảo có trong GDD.

export const BOARD = 8
export const HALF = BOARD / 2
/** Mặt nước ở độ cao này */
export const SEA_Y = 0.1

/** Kinh độ, vĩ độ thật → tọa độ sa bàn */
export const geo = (lon: number, lat: number): [number, number] => [(lon - 111) * 0.62, -(lat - 12.6) * 0.75]

export type IslandKind = 'island' | 'cay' | 'reef'

export interface IslandDef {
  id: string
  name?: string
  group: 'hoang-sa' | 'truong-sa' | 'ven-bo'
  x: number
  z: number
  /** Bán kính (đơn vị sa bàn) */
  r: number
  /** island: đảo có cây; cay: cồn cát; reef: rạn san hô ngập nước */
  kind: IslandKind
  /** Nhãn tên luôn hiện (đảo nổi bật) */
  featured?: boolean
}

export const ISLANDS: IslandDef[] = [
  // Ven bờ
  { id: 'ly-son', name: 'Lý Sơn (Cù Lao Ré)', group: 'ven-bo', ...xz(geo(109.12, 15.38)), r: 0.11, kind: 'island', featured: true },
  { id: 'con-dao', name: 'Côn Đảo', group: 'ven-bo', ...xz(geo(106.6, 8.68)), r: 0.12, kind: 'island' },
  // Quần đảo Hoàng Sa: nhóm Lưỡi Liềm (tây) và nhóm An Vĩnh (đông)
  { id: 'hoang-sa', name: 'Đảo Hoàng Sa (Pattle)', group: 'hoang-sa', x: 0.3, z: -2.7, r: 0.21, kind: 'island', featured: true },
  { id: 'quang-anh', name: 'Quang Ảnh', group: 'hoang-sa', x: -0.02, z: -2.45, r: 0.09, kind: 'island' },
  { id: 'huu-nhat', name: 'Hữu Nhật', group: 'hoang-sa', x: 0.14, z: -2.22, r: 0.08, kind: 'cay' },
  { id: 'duy-mong', name: 'Duy Mộng', group: 'hoang-sa', x: 0.62, z: -2.28, r: 0.09, kind: 'island' },
  { id: 'quang-hoa', name: 'Quang Hòa', group: 'hoang-sa', x: 0.86, z: -2.56, r: 0.1, kind: 'island' },
  { id: 'luoi-liem', group: 'hoang-sa', x: 0.42, z: -2.5, r: 0.36, kind: 'reef' },
  { id: 'phu-lam', name: 'Phú Lâm', group: 'hoang-sa', x: 1.36, z: -3.1, r: 0.17, kind: 'island', featured: true },
  { id: 'dao-cay', name: 'Đảo Cây', group: 'hoang-sa', x: 1.12, z: -3.42, r: 0.08, kind: 'island' },
  { id: 'dao-bac', group: 'hoang-sa', x: 1.46, z: -3.5, r: 0.06, kind: 'cay' },
  { id: 'tri-ton', name: 'Tri Tôn', group: 'hoang-sa', x: 0.18, z: -1.85, r: 0.06, kind: 'cay' },
  { id: 'hs-ran-1', group: 'hoang-sa', x: 1.7, z: -2.6, r: 0.13, kind: 'reef' },
  // Quần đảo Trường Sa
  { id: 'song-tu-tay', name: 'Song Tử Tây', group: 'truong-sa', x: 2.05, z: 0.75, r: 0.14, kind: 'island', featured: true },
  { id: 'son-ca', name: 'Sơn Ca', group: 'truong-sa', x: 2.58, z: 1.32, r: 0.1, kind: 'island' },
  { id: 'nam-yet', name: 'Nam Yết', group: 'truong-sa', x: 2.24, z: 1.56, r: 0.13, kind: 'island' },
  { id: 'sinh-ton', name: 'Sinh Tồn', group: 'truong-sa', x: 2.06, z: 2.05, r: 0.13, kind: 'island' },
  { id: 'gac-ma', name: 'Gạc Ma', group: 'truong-sa', x: 1.7, z: 2.36, r: 0.12, kind: 'reef' },
  { id: 'co-lin', name: 'Cô Lin', group: 'truong-sa', x: 1.96, z: 2.58, r: 0.1, kind: 'reef' },
  { id: 'len-dao', name: 'Len Đao', group: 'truong-sa', x: 2.32, z: 2.46, r: 0.1, kind: 'reef' },
  { id: 'truong-sa-lon', name: 'Trường Sa Lớn', group: 'truong-sa', x: 0.65, z: 2.95, r: 0.22, kind: 'island', featured: true },
  { id: 'ts-ran-1', group: 'truong-sa', x: 0.65, z: 2.95, r: 0.42, kind: 'reef' },
  { id: 'ts-ran-2', group: 'truong-sa', x: 2.92, z: 2.62, r: 0.15, kind: 'reef' },
  { id: 'ts-ran-3', group: 'truong-sa', x: 3.22, z: 1.62, r: 0.12, kind: 'reef' },
  { id: 'ts-ran-4', group: 'truong-sa', x: 1.22, z: 1.62, r: 0.1, kind: 'reef' },
  { id: 'ts-con-1', group: 'truong-sa', x: 1.32, z: 2.62, r: 0.06, kind: 'cay' },
  { id: 'ts-con-2', group: 'truong-sa', x: 3.3, z: 3.2, r: 0.07, kind: 'cay' },
  { id: 'ts-ran-5', group: 'truong-sa', x: 2.7, z: 3.42, r: 0.12, kind: 'reef' },
]

function xz([x, z]: [number, number]) {
  return { x, z }
}

/** Nhãn tên cả quần đảo */
export const GROUP_LABELS = [
  { id: 'hoang-sa', name: 'Quần đảo Hoàng Sa', x: 0.7, z: -3.65 },
  { id: 'truong-sa', name: 'Quần đảo Trường Sa', x: 2.2, z: 0.25 },
]

/** Bờ biển Việt Nam từ bắc xuống mũi Cà Mau (kinh độ, vĩ độ thật) */
const COAST_LONLAT: [number, number][] = [
  [106.45, 18.1],
  [106.75, 17.5],
  [107.1, 17.0],
  [107.55, 16.6],
  [108.2, 16.08],
  [108.65, 15.5],
  [108.9, 15.0],
  [109.05, 14.4],
  [109.25, 13.8],
  [109.3, 13.1],
  [109.45, 12.7],
  [109.2, 12.25],
  [109.25, 11.7],
  [109.0, 11.4],
  [108.7, 11.05],
  [108.1, 10.8],
  [107.5, 10.55],
  [107.1, 10.35],
  [106.8, 10.2],
  [106.6, 9.8],
  [106.3, 9.5],
  [105.9, 9.2],
  [105.4, 8.8],
  [104.9, 8.6],
  [104.75, 8.75],
  [104.85, 9.3],
  [104.6, 9.9],
]
export const COAST: [number, number][] = COAST_LONLAT.map(([lon, lat]) => geo(lon, lat))

/** Đất liền: bờ biển khép lại theo mép tây của sa bàn */
export const MAINLAND: [number, number][] = [...COAST, [-HALF - 0.3, COAST[COAST.length - 1][1]], [-HALF - 0.3, -HALF - 0.3], [COAST[0][0], -HALF - 0.3]]

/** Nhãn địa danh đất liền */
export const PLACE_LABELS = [
  { name: 'Đà Nẵng', ...xz(geo(108.05, 16.05)) },
  { name: 'Vũng Tàu', ...xz(geo(107.0, 10.4)) },
]

export interface FocusPoint {
  x: number
  z: number
  /** Khoảng cách máy quay */
  dist: number
}

/** Điểm máy quay hướng tới khi hoạt động bắt đầu (ActivityDef.focus) */
export const FOCUS: Record<string, FocusPoint> = {
  center: { x: 0.2, z: 0, dist: 11 },
  'ly-son': { x: -0.45, z: -2.4, dist: 4.6 },
  'hoang-sa': { x: 0.5, z: -2.6, dist: 4.2 },
  // 1B: sa bàn lướt sát đảo Hoàng Sa ngay trước khi chuyển sang cảnh cận cảnh 3/4
  'dao-hoang-sa': { x: 0.3, z: -2.7, dist: 2.3 },
  'truong-sa-lon': { x: 1.4, z: 2.3, dist: 5 },
  // 1C: nhìn vào vành Lưỡi Liềm ở Hoàng Sa (luoi-liem, tâm z -2.5; GDD 03/12 chuyển 1C từ Trường Sa sang Hoàng Sa).
  // Điểm nhìn lùi về nam 0.35 để cả vành nằm ở nửa trên màn hình, không bị bảng hoạt động ở đáy che (kể cả khi bảng
  // cao lên vì hiện câu báo sai)
  'ran-luoi-liem': { x: 0.42, z: -2.15, dist: 4.2 },
  shelf: { x: -0.8, z: 1.2, dist: 9.5 },
}

/** Nhà giàn DK1 trên thềm lục địa phía nam */
export const DK1 = { x: -0.55, z: 3.55 }

export const islandById = (id: string) => ISLANDS.find((i) => i.id === id)
