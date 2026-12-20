// GDD 6: góc trên màn hình luôn ghim một dòng nhắc nhiệm vụ hiện tại; Sổ Hải Trình nằm ở góc phải.
// Dòng nhắc lấy theo thứ tự: bước của cảnh cận cảnh → bước của hoạt động nhiều bước → dòng nhắc của hoạt động
// (content/quests.ts) → mục tiêu của màn.
import { Icon } from '../kit/Icon'
import { memorialOf } from '../../content/memorials'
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

  if (current && memorialOf(current)) return null
  return (
    <div className="voyage-hud pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between">
      <div className="quest-strip">
        <Icon name="kim" size={40} />
        <p>
          {info.role} · {info.years}
        </p>
        <h1>
          {info.title}
          {act && (
            <span>
              {' '}
              · {act.key}. {act.title}
            </span>
          )}
        </h1>
        <p aria-live="polite">
          <span aria-hidden>◆ </span>
          {quest}
        </p>
      </div>
      <Rewards />
      <NotebookWidget />
    </div>
  )
}
