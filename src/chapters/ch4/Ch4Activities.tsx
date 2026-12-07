// Chương 4 "Khảo sát viên trẻ" (GDD 4): 4A bản tin, 4B hải đồ pháp lý, 4D đảo xanh 2026, 4C Diễn đàn Luật Biển.
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { BULLETIN_CAPTIONS, ISLAND_TASKS, LEGAL_MILESTONES, SEA_ZONES, SQUALL } from '../../content/ch4'
import { FORUM_ROUNDS, FORUM_ZONES } from '../../content/ch4Forum'
import { BEATS, reactor } from '../../content/narration'
import { expandBuild } from '../../engine3d/diorama/structures'
import { zoneIndexAt } from '../../engine3d/diorama/zones'
import { dialogueOpen, useDialogue } from '../../state/dialogueStore'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { track } from '../../systems/telemetry'
import { Captions } from '../../ui/activity/Captions'
import { FailNote, Meter, SheetFrame, useAssist } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'
import { Debate } from '../../ui/minigames/debate/Debate'
import { SlotMatch } from '../../ui/minigames/slotMatch/SlotMatch'

const game = () => useGame.getState()
const say = (...args: Parameters<ReturnType<typeof useDialogue.getState>['say']>) => useDialogue.getState().say(...args)

// ---------- 4A Bản tin 1982–1994 ----------

export function Bulletin({ def }: ActivityProps) {
  return <Captions lines={BULLETIN_CAPTIONS} onDone={() => game().completeActivity({ activityId: def.id })} />
}

// ---------- 4B Hải đồ pháp lý ----------

/** Dải vùng biển (zones.ts) ứng với 4 vùng GDD: nội thủy 0, lãnh hải 1, EEZ 3, thềm lục địa 4 */
const BAND = [0, 1, 3, 4]
/** Số dải sáng sau khi đặt đúng k vùng */
const LIT = [0, 1, 2, 4, 5]

export function LegalChart({ def }: ActivityProps) {
  const [k, setK] = useState(0)
  const [phase, setPhase] = useState<'zones' | 'squall' | 'milestones'>('zones')
  const [squallDone, setSquallDone] = useState(false)
  const [misses, setMisses] = useState(0)
  const [fail, setFail] = useState<{ text: string; id: number } | null>(null)
  const [assisted, setAssisted] = useState(false)
  const lastPick = useDiorama((s) => s.lastPick)

  useEffect(() => {
    useDiorama.getState().setPickMode('zone')
    useDiorama.getState().setZones(0, BAND[0])
    return () => useDiorama.getState().setPickMode(null)
  }, [])

  useEffect(() => {
    if (!lastPick || phase !== 'zones' || k >= SEA_ZONES.length) return
    const z = zoneIndexAt(lastPick.x, lastPick.z)
    if (z === BAND[k]) {
      sfx('pop')
      useDiorama.getState().addZoneBuoy({ x: lastPick.x, z: lastPick.z })
      const n = k + 1
      setK(n)
      setFail(null)
      useDiorama.getState().setZones(LIT[n], n < SEA_ZONES.length ? BAND[n] : -1)
      if (n === 2 && !squallDone) setTimeout(() => setPhase('squall'), 600)
      if (n === SEA_ZONES.length) setTimeout(() => setPhase('milestones'), 900)
    } else {
      sfx('miss')
      setMisses((m) => m + 1)
      game().failAttempt(def.id, `zone:${SEA_ZONES[k].id}:got${z}`)
      setFail({ text: def.fail, id: lastPick.at })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastPick])

  if (phase === 'squall')
    return (
      <SheetFrame def={def}>
        <p className="font-serif text-lg font-semibold">{SQUALL.title}</p>
        <p className="leading-snug">{SQUALL.text}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SQUALL.options.map((o) => (
            <button
              key={o.id}
              className={o.ok ? 'stamp-btn' : 'rounded-full border border-muc/30 px-4 py-2 font-semibold'}
              onClick={() => {
                if (!o.ok) {
                  sfx('bad')
                  game().failAttempt(def.id, 'squall:ignore')
                  setFail({ text: o.why, id: Date.now() })
                  return
                }
                sfx('wave')
                setFail({ text: '', id: 0 })
                setSquallDone(true)
                setPhase('zones')
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
        {fail?.text && <FailNote text={fail.text} id={fail.id} speaker={reactor(def.id)} />}
      </SheetFrame>
    )

  if (phase === 'milestones')
    return (
      <SheetFrame def={def} wide onAssist={() => setAssisted(true)}>
        <p className="mb-2 font-serif font-semibold">Gắn 5 mốc pháp lý lên hải đồ</p>
        <SlotMatch
          set={LEGAL_MILESTONES}
          reveal={assisted}
          failText="Mốc thời gian chưa khớp văn bản. Đọc lại thẻ đã mở trong Sổ Hải Trình."
          failSpeaker={reactor(def.id)}
          onWrong={(_, item) => game().failAttempt(def.id, `milestone:${item.id}`)}
          onDone={() =>
            say(BEATS.legalChartDone, () =>
              game().completeActivity({ activityId: def.id, accuracy: SEA_ZONES.length / (SEA_ZONES.length + misses), assisted }),
            )
          }
        />
      </SheetFrame>
    )

  return (
    <SheetFrame def={def} onAssist={() => setAssisted(true)} resetKey={k}>
      {squallDone && k === 2 && <p className="mb-1 text-sm text-[#2f7a4b]">✓ {SQUALL.done}</p>}
      <p className="text-[15px]">
        Thả phao cho vùng: <b className="text-trien">{SEA_ZONES[Math.min(k, SEA_ZONES.length - 1)].label}</b>{' '}
        <span className="text-muc/60">({SEA_ZONES[Math.min(k, SEA_ZONES.length - 1)].note})</span>
      </p>
      <p className="text-sm text-muc/60">Bấm lên dải nước đang nhấp nháy trên sa bàn.{assisted ? ' Hải âu đã khoanh vùng sáng giúp bạn.' : ''}</p>
      <div className="mt-2">
        <Meter value={k / SEA_ZONES.length} label={`Vùng ${k}/${SEA_ZONES.length}`} />
      </div>
      {fail?.text && <FailNote text={fail.text} id={fail.id} speaker={reactor(def.id)} />}
    </SheetFrame>
  )
}

// ---------- 4D Đảo xanh và số hóa 2026 ----------

export function GreenIsland({ def }: ActivityProps) {
  const [done, setDone] = useState<string[]>([])
  const [line, setLine] = useState<string | null>(null)
  const [scan, setScan] = useState(0)
  const all = done.length === ISLAND_TASKS.length

  useEffect(() => {
    if (!all) return
    const t = setTimeout(() => say(BEATS.greenIslandDone, () => game().completeActivity({ activityId: def.id })), 1200)
    return () => clearTimeout(t)
  }, [all, def.id])

  const doTask = (id: string) => {
    const task = ISLAND_TASKS.find((t) => t.id === id)!
    if (done.includes(id)) return
    if (id === 'quet-tau') {
      sfx('click')
      let p = 0
      const t = setInterval(() => {
        p += 0.08
        setScan(Math.min(1, p))
        if (p >= 1) {
          clearInterval(t)
          sfx('ok')
          setDone((d) => [...d, id])
        }
      }, 120)
      setLine(task.line)
      return
    }
    sfx('paper')
    if (task.build) useDiorama.getState().build(expandBuild(task.build))
    setLine(task.line)
    setDone((d) => [...d, id])
  }

  return (
    <SheetFrame def={def} wide>
      <div className="grid gap-2 sm:grid-cols-3">
        {ISLAND_TASKS.map((t) => (
          <button
            key={t.id}
            onClick={() => doTask(t.id)}
            className={`rounded-xl border-2 px-3 py-2 text-left text-[15px] transition ${done.includes(t.id) ? 'border-[#2f7a4b] bg-[#2f7a4b]/10' : 'border-muc/20 bg-white/50 hover:-translate-y-0.5 hover:border-trien'}`}
          >
            {done.includes(t.id) ? '✓ ' : ''}
            {t.label}
          </button>
        ))}
      </div>
      {scan > 0 && scan < 1 && (
        <div className="mt-2">
          <Meter value={scan} label="Quét laser 3D" tone="ngoc" />
        </div>
      )}
      {line && (
        <motion.p key={line} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 font-serif leading-snug">
          {line}
        </motion.p>
      )}
    </SheetFrame>
  )
}

// ---------- 4C Diễn đàn Luật Biển ----------

/** Bàn đấu thẻ bài trước sa bàn: mỗi vòng thắng làm sáng rực một dải vùng biển hợp pháp (GDD 4C) */
export function Forum({ def }: ActivityProps) {
  const relaxed = useGame((s) => s.isRelaxedMode)
  // Đồng hồ 30 giây của vòng chỉ chạy khi Khảo sát viên thôi nói; nói xong thì vòng đó được tính lại đủ giờ
  const talking = useDialogue(dialogueOpen)
  const [roundKey, setRoundKey] = useState(0)
  const [assisted, setAssisted] = useState(false)
  const [reveal, setReveal] = useState(false)
  const [lit, setLit] = useState<string | null>(null)
  const { level, canAssist } = useAssist(def, { resetKey: roundKey })

  useEffect(() => {
    useDiorama.getState().setZones(0, -1, true)
  }, [])

  return (
    <>
      <Debate
        rounds={FORUM_ROUNDS}
        timeLimitSec={relaxed || talking ? null : 30}
        hintLevel={level}
        revealAnswer={reveal}
        onAnswer={(round, o) => {
          track('debate_answer', { round: round + 1, cardChosen: o.id, correct: o.correct }, def.id)
          if (!o.correct) game().failAttempt(def.id, `debate:r${round + 1}:${o.id}`)
        }}
        onTimeout={(round) => game().failAttempt(def.id, `debate:r${round + 1}:timeout`)}
        onRoundWon={(round) => {
          setReveal(false)
          setRoundKey((k) => k + 1)
          useDiorama.getState().setZones(round + 1, -1, true)
          setLit(FORUM_ZONES[round])
          setTimeout(() => sfx('pop'), 500)
        }}
        onFinish={() => say(BEATS.forumDone, () => game().completeActivity({ activityId: def.id, assisted }))}
      />
      {lit && (
        <motion.p
          key={lit}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: [0, 1, 1, 0], y: 0 }}
          transition={{ duration: 2.6, times: [0, 0.15, 0.75, 1] }}
          className="pointer-events-none absolute top-[45%] left-1/2 z-30 -translate-x-1/2 rounded-full bg-[#ffd36b] px-5 py-1.5 font-serif text-lg font-semibold text-muc shadow-2xl"
        >
          ✦ {lit} sáng lên trên sa bàn
        </motion.p>
      )}
      <Seagull
        level={level ? 1 : 0}
        hints={def.hints}
        canAssist={canAssist && !reveal}
        onAssist={() => {
          setAssisted(true)
          setReveal(true)
        }}
      />
    </>
  )
}
