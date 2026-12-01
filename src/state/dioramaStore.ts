// Trạng thái hình ảnh của sa bàn 3D, dùng chung giữa hoạt động 2D (chapters/, ui/) và cảnh 3D (engine3d/diorama).
// Không lưu vào save: công trình đã dựng suy ra từ tiến độ trong gameStore; ở đây chỉ là trạng thái tạm thời
// trong lúc một hoạt động đang diễn ra (công trình mọc lên giữa chừng, dải vùng biển, máy quay, chớp…).
import { create } from 'zustand'

export interface ReefPick {
  x: number
  z: number
  hit: boolean
}

interface DioramaState {
  /** Công trình dựng giữa chừng một hoạt động, trước khi hoạt động hoàn thành (id trong structures.tsx) */
  built: string[]
  /** Số dải vùng biển đang sáng (0–5) */
  zoneLevel: number
  /** Dải đang nhấp nháy chờ thả phao (-1: không) */
  zonePulse: number
  zonesVisible: boolean
  /** Năm trên thanh trượt thời gian ở màn kết (null: hiện theo tiến độ) */
  timelineYear: number | null
  /** Nhãn đảo đã bấm (làm quen sa bàn ở Màn mở đầu) */
  labelsClicked: string[]
  /** Đã xoay / đã phóng to sa bàn (Màn mở đầu) */
  orbit: { rotated: boolean; zoomed: boolean }
  /** Lần chớp gần nhất (performance.now()), đêm bão */
  flashAt: number
  /** Hải trình 1A: chặng đang đi (0–2, 3 = tới nơi), luồng đã chọn, trạng thái thuyền.
   *  Lớp 3D tự chạy hoạt ảnh và chỉ báo lại khi tới cuối luồng (arrived) hoặc mắc cạn (grounded). */
  voyage: { leg: number; channel: number | null; phase: 'idle' | 'sailing' | 'arrived' | 'grounded'; sounded: boolean; steering: boolean }
  /** 1A: người chơi bấm phao của một luồng trên sa bàn (lớp 2D quyết định có cho đi không) */
  channelPick: { channel: number; at: number } | null
  /** 1C: các điểm đã chấm khi đo rạn */
  reefPicks: ReefPick[]
  /** 1C: hải âu chỉ chỗ các điểm đo còn thiếu (Auto-resolve) */
  showTargets: boolean
  /** 4B: phao đã thả đúng vùng */
  zoneBuoys: { x: number; z: number }[]
  /** Hoạt động 3D đang nhận cú bấm lên mặt biển */
  pickMode: 'reef' | 'zone' | null
  /** Cú bấm lên mặt biển gần nhất (x, z) */
  lastPick: { x: number; z: number; at: number } | null

  build: (ids: string | string[]) => void
  setZones: (level: number, pulse?: number, visible?: boolean) => void
  setTimelineYear: (y: number | null) => void
  clickLabel: (id: string) => void
  setOrbit: (o: Partial<DioramaState['orbit']>) => void
  flash: () => void
  setVoyage: (v: Partial<DioramaState['voyage']>) => void
  pickChannel: (channel: number) => void
  addReefPick: (p: ReefPick) => void
  addZoneBuoy: (b: { x: number; z: number }) => void
  setShowTargets: (on: boolean) => void
  setPickMode: (m: DioramaState['pickMode']) => void
  pick: (x: number, z: number) => void
  reset: () => void
}

const initial = {
  built: [] as string[],
  zoneLevel: 0,
  zonePulse: -1,
  zonesVisible: false,
  timelineYear: null as number | null,
  labelsClicked: [] as string[],
  orbit: { rotated: false, zoomed: false },
  flashAt: 0,
  voyage: { leg: 0, channel: null, phase: 'idle', sounded: false, steering: false } as DioramaState['voyage'],
  channelPick: null as DioramaState['channelPick'],
  reefPicks: [] as ReefPick[],
  zoneBuoys: [] as { x: number; z: number }[],
  showTargets: false,
  pickMode: null as DioramaState['pickMode'],
  lastPick: null as DioramaState['lastPick'],
}

export const useDiorama = create<DioramaState>()((set) => ({
  ...initial,
  build: (ids) => set((s) => ({ built: [...new Set([...s.built, ...(Array.isArray(ids) ? ids : [ids])])] })),
  setZones: (zoneLevel, zonePulse = -1, zonesVisible = true) => set({ zoneLevel, zonePulse, zonesVisible }),
  setTimelineYear: (timelineYear) => set({ timelineYear }),
  clickLabel: (id) => set((s) => (s.labelsClicked.includes(id) ? s : { labelsClicked: [...s.labelsClicked, id] })),
  setOrbit: (o) => set((s) => ({ orbit: { ...s.orbit, ...o } })),
  flash: () => set({ flashAt: performance.now() }),
  setVoyage: (v) => set((s) => ({ voyage: { ...s.voyage, ...v } })),
  pickChannel: (channel) => set({ channelPick: { channel, at: performance.now() } }),
  addReefPick: (p) => set((s) => ({ reefPicks: [...s.reefPicks, p] })),
  addZoneBuoy: (b) => set((s) => ({ zoneBuoys: [...s.zoneBuoys, b] })),
  setShowTargets: (showTargets) => set({ showTargets }),
  setPickMode: (pickMode) => set({ pickMode }),
  pick: (x, z) => set({ lastPick: { x, z, at: performance.now() } }),
  reset: () => set({ ...initial, orbit: { rotated: false, zoomed: false } }),
}))
