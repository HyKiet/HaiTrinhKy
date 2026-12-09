// Sổ đăng ký các chỗ nhấp được (ClickSpot) của cảnh cận cảnh đang mở.
// Bình thường bấm vòng sáng là làm ngay. Khi bản thử góc thứ ba (GDD 14, ADR-0004) gắn một "người đi" vào đây,
// bấm vòng sáng thì nhân vật đi tới trước rồi mới làm, và phím E tìm chỗ gần nhất trong danh sách này.

/** Một chỗ nhấp được; ClickSpot cập nhật các trường mỗi lần vẽ lại nên `run` luôn là hàm mới nhất */
export interface SpotEntry {
  position: readonly number[]
  label: string
  icon: string
  radius: number
  run: () => void
}

type Walker = (spot: SpotEntry) => void

const spots = new Set<SpotEntry>()
const listeners = new Set<() => void>()
let walker: Walker | null = null

const emit = () => listeners.forEach((l) => l())

export const spotRegistry = {
  add(s: SpotEntry) {
    spots.add(s)
  },
  remove(s: SpotEntry) {
    spots.delete(s)
  },
  /** Các chỗ đang hiện trên cảnh */
  all(): Iterable<SpotEntry> {
    return spots
  },
  /** Bấm một chỗ: có người đi thì giao cho người đi, không thì làm ngay */
  press(s: SpotEntry) {
    if (walker) walker(s)
    else s.run()
  },
  /** Gắn hoặc gỡ người đi (null = về cách cận cảnh 3/4 thường) */
  setWalker(w: Walker | null) {
    walker = w
    emit()
  },
  hasWalker(): boolean {
    return walker !== null
  },
  /** Cho useSyncExternalStore */
  subscribe(l: () => void) {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
}
