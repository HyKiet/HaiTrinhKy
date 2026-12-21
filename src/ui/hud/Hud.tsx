// GDD 6: góc trên màn hình luôn ghim một dòng nhắc nhiệm vụ hiện tại; Sổ Hải Trình nằm ở góc phải.
// Dòng nhắc lấy theo thứ tự: bước của cảnh cận cảnh → bước của hoạt động nhiều bước → dòng nhắc của hoạt động
// (content/quests.ts) → mục tiêu của màn.
import { VITRINES } from '../../content/intro'
import { KEY_NUMBERS } from '../../content/progression'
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

/** Bản ghi tra nhanh. Tủ đã soi do chính nút trong phòng quyết định, không mở khóa thay cho Sổ. */
function CluePage() {
  return (
    <aside className="field-page clue-page" aria-hidden="true">
      <h2>Sổ Hải Trình</h2>
      {VITRINES.map((v, i) => (
        <div key={v.id} data-clue={v.id}>
          <span>0{i + 1}</span>
          <strong>{v.number}</strong>
          <em>?</em>
          <span>{KEY_NUMBERS.find((n) => n.value === v.number)?.meaning}</span>
        </div>
      ))}
    </aside>
  )
}

/** Nhiệm vụ, tiến độ và lối mở Sổ của màn đang chơi. */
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
      {current === 'intro.flashlight' && <CluePage />}
      {current !== 'intro.compass' ? (
        <>
          <div className="voyage-title" title={info.role + ' · ' + info.years}>
            <strong>HẢI TRÌNH KÝ</strong>
            <span>{info.page ? 'Chương ' + info.page : scene === 'intro' ? 'Màn mở đầu' : 'Màn kết'}</span>
          </div>
          <div className="quest-label">
            <h1>
              <span className="sr-only">
                {info.role} · {info.years} · {info.title} ·{' '}
              </span>
              {act && quest !== act.title ? act.title : info.title}
            </h1>
            <p aria-live="polite">{quest}</p>
          </div>
        </>
      ) : (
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
      )}
      <Rewards />
      <NotebookWidget />
    </div>
  )
}
