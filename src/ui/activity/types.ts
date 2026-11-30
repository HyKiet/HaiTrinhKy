import type { ActivityDef } from '../../contracts/activity'

/** Mọi component hoạt động nhận cùng props. Ghi tiến trình và log qua gameStore, không gọi telemetry trực tiếp. */
export interface ActivityProps {
  def: ActivityDef
}
