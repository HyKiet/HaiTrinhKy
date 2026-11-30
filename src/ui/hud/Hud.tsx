// GDD 6: góc trên màn hình luôn ghim một dòng nhắc nhiệm vụ hiện tại; Sổ Hải Trình nằm ở góc phải.
import { activityDef, sceneDef } from '../../content/scenes'
import { useFp } from '../../state/fpStore'
import { useGame } from '../../state/gameStore'
import { NotebookWidget } from '../notebook/Notebook'

export function Hud() {
  const scene = useGame((s) => s.currentScene)
  const current = useGame((s) => s.currentActivity)
  const fpQuest = useFp((s) => s.quest)
  const view = useFp((s) => s.view)
  const info = sceneDef(scene)
  const act = current ? activityDef(current) : undefined
  // Trong khoảnh khắc đặt chân, cảnh tự đặt nhiệm vụ chi tiết (từng bước trên đảo)
  const quest = (view === 'world' && fpQuest) || (act ? `${act.key}. ${act.title}` : info.goal)

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 p-4">
      <div className="paper paper-grain pointer-events-auto max-w-md rounded-lg px-4 py-3 shadow-lg">
        <p className="font-serif text-sm text-muc/70">
          {info.role} · {info.years}
        </p>
        <h1 className="font-serif text-lg font-semibold text-muc">{info.title}</h1>
        <p className="mt-1 text-base text-muc">{quest}</p>
      </div>
      <div className="pointer-events-auto">
        <NotebookWidget />
      </div>
    </div>
  )
}
