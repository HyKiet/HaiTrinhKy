// Cờ chọn máy quay của cảnh cận cảnh: góc thứ ba sau lưng nhân vật (GDD 14, ADR-0004) hay máy quay 3/4 (GDD 3).
// ?camera=tpp bật góc thứ ba ở mọi cảnh; ?camera=34 ép về 3/4. Không có cờ thì theo mặc định của từng cảnh
// (cảnh mẫu 1B mặc định góc thứ ba có dẫn đường, GDD 15).

import type { ActivityId } from '../contracts/ids'

/** Cảnh cận cảnh mặc định dùng góc thứ ba có dẫn đường (GDD 15: cảnh mẫu 1B) */
export const TPP_SCENES: ReadonlySet<ActivityId> = new Set<ActivityId>(['ch1.markers'])

/** Đọc cờ ?camera= của URL: 'tpp', '34' hoặc null */
export function cameraParam(search: string = typeof location !== 'undefined' ? location.search : ''): 'tpp' | '34' | null {
  const v = new URLSearchParams(search).get('camera')
  return v === 'tpp' || v === '34' ? v : null
}

/** Có dùng góc thứ ba không; `sceneDefault`: mặc định của cảnh khi URL không có cờ */
export const thirdPersonEnabled = (sceneDefault = false, search?: string): boolean => {
  const p = cameraParam(search)
  return p ? p === 'tpp' : sceneDefault
}

/** Cảnh cận cảnh của hoạt động này có dùng góc thứ ba không (cờ URL thắng mặc định của cảnh) */
export const thirdPersonFor = (activity: ActivityId | null, search?: string): boolean =>
  thirdPersonEnabled(activity !== null && TPP_SCENES.has(activity), search)
