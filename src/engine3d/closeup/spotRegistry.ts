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
/** Nhãn vòng sáng: luôn hiện / chỉ khi rê chuột / chỉ khi nhân vật ở gần (đi tự do) */
export type LabelMode = 'always' | 'hover' | 'near'
/** Chế độ 'near': nhãn hiện khi nhân vật cách chỗ đó dưới mức này (m) */
export const LABEL_NEAR = 16
let mode: LabelMode = 'always'
/** Chỗ nhân vật đang đứng (x, z), ThirdPerson cập nhật mỗi khung */
const player = { x: 0, z: 0 }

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
  /**
   * Gắn hoặc gỡ người đi (null = về cách cận cảnh 3/4 thường, nhãn luôn hiện).
   * `labels`: cách hiện nhãn vòng sáng khi có người đi; mặc định chỉ hiện ở chỗ gần nhân vật để màn hình đỡ rối.
   */
  setWalker(w: Walker | null, labels: LabelMode = 'near') {
    walker = w
    mode = w === null ? 'always' : labels
    emit()
  },
  /** Cách hiện nhãn vòng sáng hiện tại */
  labelMode(): LabelMode {
    return mode
  },
  /** ThirdPerson báo chỗ nhân vật đứng */
  setPlayer(x: number, z: number) {
    player.x = x
    player.z = z
  },
  /** Khoảng cách mặt phẳng từ nhân vật tới một điểm (m) */
  distanceToPlayer(p: readonly number[]): number {
    return Math.hypot(p[0] - player.x, p[2] - player.z)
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
