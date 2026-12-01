// Bản dựng tạm cho hoạt động chưa có mini-game thật. Hiện đúng mô tả trong GDD và cho chơi xuyên suốt
// để thử luồng 33 phút, log, gợi ý, Auto-resolve và Chế độ Thư thả trước khi từng mini-game xong.
// Khi làm mini-game thật cho một hoạt động: đăng ký component trong chapters/registry.tsx, bản tạm tự thôi hiện.
import { motion } from 'motion/react'
import { useState } from 'react'
import { useGame } from '../../state/gameStore'
import { useIdleHint } from '../../systems/useIdleHint'
import { OpeningLine } from '../dialogue/SpeakerLine'
import { GhostButton, StampButton } from '../kit/parts'
import { Seagull } from '../kit/Seagull'
import type { ActivityProps } from './types'

const STAGE_LABEL = {
  sandtable: 'Sa bàn 3D',
  closeup: 'Cận cảnh 3/4',
  desk: 'Bàn làm việc 2D',
  cutscene: 'Đoạn phim',
} as const

export function ActivityStub({ def }: ActivityProps) {
  const fails = useGame((s) => s.attemptCounts[def.id] ?? 0)
  const hints = useGame((s) => s.hintCounts[def.id] ?? 0)
  const { failAttempt, completeActivity, canAutoResolve } = useGame.getState()
  const [accuracy, setAccuracy] = useState(0.8)
  const [lastFail, setLastFail] = useState(false)
  const interactive = def.kind === 'play'
  const level = useIdleHint(interactive ? def.id : null)
  const assist = interactive && fails + hints > 0 && canAutoResolve(def.id)

  return (
    <>
      <motion.section
        key={def.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="paper absolute bottom-4 left-1/2 z-20 w-[min(94vw,44rem)] -translate-x-1/2 rounded-2xl p-5 text-muc shadow-2xl"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-serif text-sm text-muc/60">
            Hoạt động {def.key} · {STAGE_LABEL[def.stage]} · khoảng {def.minutes.toString().replace('.', ',')} phút
          </p>
          <span className="rounded-full bg-muc/10 px-2 py-0.5 text-xs font-semibold text-muc/70">Bản dựng tạm</span>
        </div>
        <h2 className="mt-1 font-serif text-xl font-semibold">{def.title}</h2>
        <div className="mt-2">
          <OpeningLine def={def} large />
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-muc/70">
          <b>Trong GDD:</b> {def.does}
        </p>
        <p className="mt-2 rounded-lg bg-muc/5 px-3 py-2 text-[15px] text-muc/80">
          <b>Phản hồi:</b> {def.feedback}
        </p>
        {lastFail && (
          <p className="mt-2 rounded-lg border-l-4 border-trien bg-trien/10 px-3 py-2 text-[15px]" role="alert">
            ✗ {def.fail || 'Chưa đúng. Làm lại đoạn vừa rồi.'}
          </p>
        )}
        {def.measured && (
          <label className="mt-3 flex items-center gap-3 text-sm">
            Độ chính xác đo đạc
            <input type="range" min={0} max={1} step={0.05} value={accuracy} onChange={(e) => setAccuracy(Number(e.target.value))} />
            <span className="tabular-nums">{Math.round(accuracy * 100)}%</span>
          </label>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          {interactive && (
            <>
              <span className="mr-auto text-sm text-muc/60">
                Sai {fails} · Gợi ý {hints}
              </span>
              <GhostButton
                onClick={() => {
                  failAttempt(def.id, 'stub')
                  setLastFail(true)
                }}
              >
                Thử làm sai
              </GhostButton>
            </>
          )}
          <StampButton onClick={() => completeActivity({ activityId: def.id, accuracy })}>
            {interactive ? '✓ Làm đúng' : 'Xem xong'}
          </StampButton>
        </div>
      </motion.section>
      <Seagull
        level={level}
        hints={def.hints}
        canAssist={assist}
        onAssist={() => completeActivity({ activityId: def.id, accuracy, assisted: true })}
      />
    </>
  )
}
