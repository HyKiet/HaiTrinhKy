// Bảng công cụ cho nhóm khi phát triển: nhảy màn, xong nhanh hoạt động đang làm, xem thời lượng so với 33 phút,
// xóa save. Chỉ hiện khi chạy npm run dev hoặc mở game với ?debug.
// Mặc định thu gọn thành nút "DEV" nhỏ ở góc dưới trái, để không che bảng hoạt động (màn 1280×720).
import { useState } from 'react'
import { SCENE_IDS } from '../contracts/ids'
import { failLine, openingLine } from '../content/dialogues'
import { activityDef, plannedMinutes } from '../content/scenes'
import { useCh1 } from '../state/ch1Store'
import { useDialogue } from '../state/dialogueStore'
import { useGame } from '../state/gameStore'
import { pendingLogs } from '../systems/telemetry'

export function DevPanel() {
  const g = useGame()
  const [open, setOpen] = useState(false)
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="absolute bottom-2 left-2 z-50 rounded bg-black/60 px-2 py-1 text-xs font-semibold text-white hover:bg-black/80"
        title="Mở bảng công cụ phát triển"
      >
        DEV {g.isExperimentMode ? `· ${g.sessionCode}` : ''}
      </button>
    )
  return (
    <div className="absolute top-1/2 left-4 z-50 flex w-72 -translate-y-1/2 flex-col gap-2 rounded-lg bg-black/80 p-3 text-xs text-white">
      <div className="flex items-center justify-between">
        <span className="font-semibold">DEV {g.isExperimentMode ? `· thực nghiệm ${g.sessionCode}` : '· tự do'}</span>
        <button onClick={() => setOpen(false)} className="rounded bg-white/15 px-2 py-0.5 hover:bg-white/25" aria-label="Thu gọn">
          ✕
        </button>
      </div>
      <div className="flex flex-wrap gap-1">
        {SCENE_IDS.map((id) => (
          <button
            key={id}
            onClick={() => g.goTo(id)}
            className={`rounded px-2 py-1 ${id === g.currentScene ? 'bg-white text-black' : 'bg-white/15 hover:bg-white/25'}`}
          >
            {id}
          </button>
        ))}
      </div>
      {g.currentActivity && (
        <button
          onClick={() => g.completeActivity({ activityId: g.currentActivity!, accuracy: 1 })}
          className="rounded bg-emerald-600 px-2 py-1 hover:bg-emerald-500"
        >
          Xong {g.currentActivity}
        </button>
      )}
      {g.currentActivity && (
        <button
          onClick={() => {
            // Thử khung thoại bằng lời dẫn + câu báo sai có sẵn của hoạt động (không viết chữ mới)
            const def = activityDef(g.currentActivity!)!
            useDialogue.getState().say([openingLine(def), failLine(def)].filter((l) => l !== null))
          }}
          className="rounded bg-white/15 px-2 py-1 hover:bg-white/25"
        >
          Thử khung thoại NPC
        </button>
      )}
      <span className="opacity-80">
        Kế hoạch {plannedMinutes(g.currentScene)}′ màn này · {plannedMinutes()}′ cả game · log chờ gửi {pendingLogs()}
      </span>
      <button
        onClick={() => {
          g.reset()
          useCh1.getState().reset()
        }}
        className="rounded bg-red-700 px-2 py-1 hover:bg-red-600"
      >
        Xóa save
      </button>
    </div>
  )
}
