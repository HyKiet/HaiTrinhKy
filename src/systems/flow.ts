// Luật thứ tự hoạt động trong một màn (GDD 3: "Riêng Chương 1 và Chương 4 cho phép người chơi tự chọn
// thứ tự hoạt động, các chương còn lại đi thẳng một mạch"). Hàm thuần, không đọc store.
import type { ActivityId } from '../contracts/ids'
import type { SceneDef } from '../content/scenes'

/** Những hoạt động người chơi được làm ngay lúc này. Rỗng = màn đã xong. */
export function availableActivities(scene: SceneDef, completed: readonly ActivityId[]): ActivityId[] {
  const done = new Set(completed)
  for (const step of scene.sequence) {
    const ids = Array.isArray(step) ? step : [step]
    const pending = ids.filter((id) => !done.has(id))
    if (pending.length) return pending
  }
  return []
}

export const isSceneComplete = (scene: SceneDef, completed: readonly ActivityId[]) =>
  availableActivities(scene, completed).length === 0

/** Tỉ lệ hoàn thành màn (0–1), tính theo số hoạt động. */
export function sceneProgress(scene: SceneDef, completed: readonly ActivityId[]): number {
  const all = scene.activities.length
  const done = scene.activities.filter((a) => completed.includes(a.id)).length
  return all ? done / all : 1
}
