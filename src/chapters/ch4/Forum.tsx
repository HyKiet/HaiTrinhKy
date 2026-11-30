// Chương 4, hoạt động C: Diễn đàn Luật Biển (GDD 4). Nối engine phản biện với store và log.
// Mỗi vòng thắng làm sáng một vùng biển trên sa bàn (TODO(3d): tô vùng biển khi có sa bàn Chương 4).
import { useState } from 'react'
import { FORUM_ROUNDS } from '../../content/ch4Forum'
import { useGame } from '../../state/gameStore'
import { track } from '../../systems/telemetry'
import { useIdleHint } from '../../systems/useIdleHint'
import type { ActivityProps } from '../../ui/activity/types'
import { ArchiveDesk, ArchiveHeader } from '../../ui/kit/parts'
import { Seagull } from '../../ui/kit/Seagull'
import { Debate } from '../../ui/minigames/debate/Debate'

export function Forum({ def }: ActivityProps) {
  const relaxed = useGame((s) => s.isRelaxedMode)
  const { failAttempt, completeActivity, canAutoResolve } = useGame.getState()
  const [roundKey, setRoundKey] = useState(0)
  const [assisted, setAssisted] = useState(false)
  const [reveal, setReveal] = useState(false)
  // Đổi vòng thì đồng hồ đứng yên đếm lại từ đầu
  const hint = useIdleHint(def.id, { resetKey: roundKey })
  const fails = useGame((s) => s.attemptCounts[def.id] ?? 0)
  const assist = fails > 0 && canAutoResolve(def.id) && !reveal

  return (
    <ArchiveDesk>
      <ArchiveHeader kicker="2026 · Chương 4 · Hoạt động C" title="Diễn đàn Luật Biển" />
      <Debate
        rounds={FORUM_ROUNDS}
        timeLimitSec={relaxed ? null : 30}
        hintLevel={hint}
        revealAnswer={reveal}
        onAnswer={(round, o) => {
          track('debate_answer', { round: round + 1, cardChosen: o.id, correct: o.correct }, def.id)
          if (!o.correct) failAttempt(def.id, `debate:r${round + 1}:${o.id}`)
        }}
        onTimeout={(round) => failAttempt(def.id, `debate:r${round + 1}:timeout`)}
        onRoundWon={() => {
          setReveal(false)
          setRoundKey((k) => k + 1)
        }}
        onFinish={() => completeActivity({ activityId: def.id, assisted })}
      />
      <Seagull
        level={hint ? 1 : 0}
        hints={['Luận điệu này sai ở lịch sử hay ở luật? Chọn thẻ có đúng loại căn cứ.', 'Thẻ sáng viền vàng là thẻ cần xem kỹ.']}
        canAssist={assist}
        onAssist={() => {
          setAssisted(true)
          setReveal(true)
        }}
      />
    </ArchiveDesk>
  )
}
