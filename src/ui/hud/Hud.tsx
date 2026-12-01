// GDD 6: góc trên màn hình luôn ghim một dòng nhắc nhiệm vụ hiện tại; Sổ Hải Trình nằm ở góc phải.
// Dòng nhắc lấy theo thứ tự: bước của cảnh cận cảnh → bước của hoạt động nhiều bước → dòng nhắc của hoạt động
// (content/quests.ts) → mục tiêu của màn.
import { ACTIVITY_QUEST, PICK_QUEST } from '../../content/quests'
import { activityDef, sceneDef } from '../../content/scenes'
import { useCloseup } from '../../state/closeupStore'
import { useGame } from '../../state/gameStore'
import { useQuest } from '../../state/questStore'
import { availableActivities } from '../../systems/flow'
import { NotebookWidget } from '../notebook/Notebook'
import { Rewards } from './Rewards'

export function Hud() {
  const scene = useGame((s) => s.currentScene)
  const current = useGame((s) => s.currentActivity)
  const completed = useGame((s) => s.completedActivities)
  const closeupQuest = useCloseup((s) => s.quest)
  const view = useCloseup((s) => s.view)
  const step = useQuest((s) => s.step)
  const info = sceneDef(scene)
  const act = current ? activityDef(current) : undefined
  const picking = !act && availableActivities(info, completed).length > 1
  const quest =
    (view === 'closeup' && closeupQuest) ||
    step ||
    (act ? (ACTIVITY_QUEST[act.id] ?? act.title) : (picking && PICK_QUEST[scene]) || info.goal)

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 p-4">
      <div className="paper paper-grain pointer-events-auto max-w-md rounded-lg px-4 py-3 shadow-lg">
        <p className="font-serif text-sm text-muc/70">
          {info.role} · {info.years}
        </p>
        <h1 className="font-serif text-lg font-semibold text-muc">
          {info.title}
          {act && (
            <span className="font-normal text-muc/60">
              {' '}
              · {act.key}. {act.title}
            </span>
          )}
        </h1>
        <p className="mt-1 flex gap-1.5 text-base font-semibold text-muc" aria-live="polite">
          <span className="text-trien" aria-hidden>
            ▸
          </span>
          {quest}
        </p>
      </div>
      <Rewards />
      <div className="pointer-events-auto">
        <NotebookWidget />
      </div>
    </div>
  )
}
