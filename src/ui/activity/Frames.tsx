// Khung giao diện dùng chung cho mọi hoạt động (GDD 7 "Giao diện 2D": giấy dó, mực tàu, dấu triện đỏ).
// - DeskFrame: bàn làm việc 2D (stage desk), học từ Papers, Please.
// - SheetFrame: bảng trượt ở đáy màn hình, sa bàn 3D vẫn nhìn thấy phía trên (stage sandtable, cutscene); `dock="right"`
//   neo bảng vào cạnh phải cho khoảnh khắc cận cảnh 3/4 (công trình ở nửa trái, khung thoại ở dưới vẫn trống).
// Cả hai hiện lời dẫn (ActivityDef.line) qua chân dung NPC của màn (ui/dialogue, ADR-0002) và hải âu gợi ý /
// Auto-resolve (GDD 5). Màn đã dẫn truyện bằng khung thoại (content/narration.ts) thì lời dẫn nằm ở khung thoại, bảng
// chỉ còn thao tác; bảng trượt xuống nhường chỗ khi nhân vật đang nói.
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import type { ActivityDef } from '../../contracts/activity'
import type { SpeakerId } from '../../contracts/dialogue'
import { isNarrated } from '../../content/narration'
import { sceneDef, sceneOfActivity } from '../../content/scenes'
import { dialogueOpen, useDialogue } from '../../state/dialogueStore'
import { useGame } from '../../state/gameStore'
import { useIdleHint } from '../../systems/useIdleHint'
import { Portrait } from '../dialogue/Portrait'
import { OpeningLine } from '../dialogue/SpeakerLine'
import { ArchiveDesk } from '../kit/parts'
import { Seagull } from '../kit/Seagull'

/** Gợi ý theo đồng hồ đứng yên và quyền nhờ hải âu làm giúp (sau hơn 3 lần sai + gợi ý) */
export function useAssist(def: ActivityDef, opts: { paused?: boolean; resetKey?: unknown } = {}) {
  const level = useIdleHint(def.kind === 'play' ? def.id : null, opts)
  const fails = useGame((s) => s.attemptCounts[def.id] ?? 0)
  const hints = useGame((s) => s.hintCounts[def.id] ?? 0)
  const canAssist = def.kind === 'play' && fails > 0 && useGame.getState().canAutoResolve(def.id)
  return { level, canAssist, fails, hints }
}

function Kicker({ def }: { def: ActivityDef }) {
  const scene = sceneDef(sceneOfActivity(def.id))
  return (
    <p className="font-serif text-sm text-muc/60">
      {scene.years} · Hoạt động {def.key} · {def.title}
    </p>
  )
}

export function DeskFrame({
  def,
  children,
  onAssist,
  paused,
  resetKey,
}: {
  def: ActivityDef
  children: ReactNode
  onAssist?: () => void
  paused?: boolean
  resetKey?: unknown
}) {
  const { level, canAssist } = useAssist(def, { paused, resetKey })
  return (
    <ArchiveDesk>
      <div className="mx-auto w-full max-w-5xl px-5 pb-10">
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="paper paper-grain mb-5 rounded-xl px-5 py-3 shadow-lg">
          <Kicker def={def} />
          {!isNarrated(def.id) && <OpeningLine def={def} large />}
        </motion.header>
        {children}
      </div>
      <Seagull level={level} hints={def.hints} canAssist={canAssist && !!onAssist} onAssist={onAssist} />
    </ArchiveDesk>
  )
}

export function SheetFrame({
  def,
  children,
  onAssist,
  paused,
  resetKey,
  wide,
  hideLine,
  dock = 'bottom',
}: {
  def: ActivityDef
  children: ReactNode
  onAssist?: () => void
  paused?: boolean
  resetKey?: unknown
  wide?: boolean
  /** Không hiện lời dẫn mở đầu (hoạt động đã có lời NPC riêng cho từng bước) */
  hideLine?: boolean
  /** bottom: đáy màn hình (mặc định); right: cạnh phải, dưới dòng nhiệm vụ (cận cảnh 3/4) */
  dock?: 'bottom' | 'right'
}) {
  const { level, canAssist } = useAssist(def, { paused, resetKey })
  const talking = useDialogue(dialogueOpen)
  const right = dock === 'right'
  return (
    <>
      <motion.section
        initial={right ? { opacity: 0, x: 40 } : { opacity: 0, y: 30 }}
        animate={talking ? (right ? { opacity: 0, x: 60 } : { opacity: 0, y: 60 }) : { opacity: 1, x: 0, y: 0 }}
        aria-hidden={talking}
        className={`paper paper-grain absolute z-20 overflow-y-auto rounded-2xl p-4 text-muc shadow-2xl ${
          right
            ? 'top-20 right-4 max-h-[calc(100vh-6rem)] w-[min(94vw,26rem)]'
            : `bottom-3 left-1/2 max-h-[46vh] -translate-x-1/2 ${wide ? 'w-[min(96vw,58rem)]' : 'w-[min(94vw,40rem)]'}`
        } ${talking ? 'pointer-events-none' : ''}`}
      >
        <Kicker def={def} />
        {!hideLine && !isNarrated(def.id) && <OpeningLine def={def} />}
        {children}
      </motion.section>
      <Seagull level={level} hints={def.hints} canAssist={canAssist && !!onAssist} onAssist={onAssist} besidePanel={right} />
    </>
  )
}

/** Thông báo sai: hậu quả + giải thích (GDD 5), rung nhẹ. Có `speaker` thì kèm chân dung NPC đang lo lắng (GDD 3 (4)). */
export function FailNote({ text, id, speaker }: { text: string | null; id?: number | string; speaker?: SpeakerId }) {
  if (!text) return null
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, x: [0, -6, 6, 0] }}
      className="mt-2 flex items-start gap-3 rounded-lg border-l-4 border-trien bg-trien/10 px-3 py-2 text-[15px]"
      role="alert"
    >
      {speaker && <Portrait speaker={speaker} expr="worried" size="sm" />}
      <p>✗ {text}</p>
    </motion.div>
  )
}

/** Thanh tiến độ nhỏ */
export function Meter({ value, label, tone = 'trien' }: { value: number; label: string; tone?: 'trien' | 'ngoc' }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-28 shrink-0 text-muc/70">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muc/15">
        <motion.div className={`h-full ${tone === 'trien' ? 'bg-trien' : 'bg-[#2fa3a8]'}`} animate={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
      </div>
    </div>
  )
}
