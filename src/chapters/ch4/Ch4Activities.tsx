// Chương 4 "Khảo sát viên trẻ" (GDD 4): 4A bản tin, 4B hải đồ pháp lý, 4D đảo xanh 2026, 4C Diễn đàn Luật Biển.
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BULLETIN_CAPTIONS, DECREE_COUNT, GREEN_HINTS, ISLAND_TASKS, LEGAL_MILESTONES, SEA_ZONES, SQUALL, type GreenStep } from '../../content/ch4'
import { FORUM_ROUNDS, FORUM_ZONES } from '../../content/ch4Forum'
import { BEATS, activityBeat, isNarrated, reactor } from '../../content/narration'
import { expandBuild } from '../../engine3d/diorama/structures'
import { zoneIndexAt } from '../../engine3d/diorama/zones'
import { HullScan } from '../../scenes3d/HullScan'
import { useCh4 } from '../../state/ch4Store'
import { useCloseup } from '../../state/closeupStore'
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

/** Máy quay lướt xuống cận cảnh xong thì Khảo sát viên mới nói lời dẫn (ms) */
const GREEN_BRIEF_MS = 2400

/** Việc đã xong, theo thứ tự hoàn thành: việc trên đảo xong khi mọi vật của nó đã đặt (tuabin 2, bàng vuông 3) */
function finishedTasks(placed: string[], scanned: boolean, decrees: number[]): string[] {
  const out: string[] = []
  placed.forEach((_, i) => {
    const sofar = placed.slice(0, i + 1)
    for (const t of ISLAND_TASKS) if (t.build && !out.includes(t.id) && expandBuild(t.build).every((id) => sofar.includes(id))) out.push(t.id)
  })
  if (scanned) out.push('quet-tau')
  if (decrees.length >= DECREE_COUNT) out.push('sac-bang')
  return out
}

/**
 * Cận cảnh 3/4 đảo Trường Sa 2026 (GDD 4 Chương 4D, ADR-0002). Cảnh 3D (scenes3d/Ch4Island.tsx) lo vòng sáng, công
 * trình mọc lên, mảng xanh lan dần. Ở đây: lời dẫn và lời kể từng việc của Khảo sát viên, dựng công trình lên sa bàn,
 * bảng 2D cạnh phải của bàn số hóa (kính lúp quét laser vỏ tàu, rồi bảy cuộn sắc bằng).
 */
export function GreenIsland({ def }: ActivityProps) {
  const { placed, desk, scanned, decrees } = useCh4((s) => s.island)
  const view = useCloseup((s) => s.view)
  const talking = useDialogue(dialogueOpen)
  const [briefed, setBriefed] = useState(false)
  const [turn, setTurn] = useState(0)
  const [scan, setScan] = useState(0)
  const finished = useMemo(() => finishedTasks(placed, scanned, decrees), [placed, scanned, decrees])
  const islandDone = ISLAND_TASKS.every((t) => !t.build || finished.includes(t.id))
  const allDone = finished.length === ISLAND_TASKS.length
  const step: GreenStep = !islandDone ? 'dao' : !desk ? 'ban' : !scanned ? 'quet' : 'sac'
  const panel = desk && !allDone
  // Một đồng hồ gợi ý cho cả hoạt động, đếm lại mỗi bước (như 1B, 3B). Bảng 2D tắt đồng hồ riêng của nó.
  const { level } = useAssist(def, { resetKey: step, paused: allDone || view !== 'closeup' })

  // Mỗi lần vào hoạt động làm lại từ đầu; rời hoạt động thì không để lại trạng thái cho lần sau
  useEffect(() => {
    useCh4.getState().resetIsland()
    return () => useCh4.getState().resetIsland()
  }, [])
  useEffect(() => {
    if (view !== 'closeup' || briefed) return
    const t = setTimeout(() => {
      setBriefed(true)
      if (isNarrated(def.id)) say(activityBeat(def, false))
    }, GREEN_BRIEF_MS)
    return () => clearTimeout(t)
  }, [view, briefed, def])

  // Vật vừa đặt trên đảo cũng mọc lên trên sa bàn (structures.tsx dùng cùng id)
  const seen = useRef(0)
  useEffect(() => {
    const fresh = placed.slice(Math.min(seen.current, placed.length))
    seen.current = placed.length
    if (!fresh.length) return
    useDiorama.getState().build(fresh)
    if (fresh.includes('dk1')) sfx('wave')
  }, [placed])
  const cheered = useRef(0)
  useEffect(() => {
    if (finished.length > cheered.current) sfx('ok')
    cheered.current = finished.length
  }, [finished])

  // Mỗi việc xong, Khảo sát viên kể một câu (content/ch4 ISLAND_TASKS). Lời thoại mới thay lời đang nói, nên câu sau chờ
  // câu trước nói xong. Đủ mọi việc và kể hết thì nói lời kết rồi hoàn thành hoạt động.
  const spoken = useRef(0)
  const ended = useRef(false)
  useEffect(() => {
    if (!briefed || talking) return
    if (spoken.current < finished.length) {
      const task = ISLAND_TASKS.find((t) => t.id === finished[spoken.current])
      spoken.current += 1
      if (task) say([{ speaker: 'khaoSatVien', expr: 'calm', text: task.line }])
      return
    }
    if (allDone && !ended.current) {
      ended.current = true
      say(BEATS.greenIslandDone, () => game().completeActivity({ activityId: def.id }))
    }
  }, [briefed, talking, finished, allDone, def.id])

  const onScan = (p: number) => {
    setScan(Math.floor(p * 50) / 50)
    if (p >= 1 && !useCh4.getState().island.scanned) useCh4.getState().finishScan()
  }
  const rotate = (dir: number) => {
    sfx('click')
    setTurn((n) => n + dir)
  }

  return (
    <>
      {panel && (
        <SheetFrame def={def} dock="right" paused hideLine>
          {!scanned ? (
            <>
              <p className="text-base">Xoay vỏ tàu ĐNa 90152 dưới kính lúp. Tia laser chỉ quét được mặt đang quay về phía nó.</p>
              <div className="relative mx-auto mt-3 aspect-square w-[min(100%,18rem)] overflow-hidden rounded-full border-[6px] border-[#b08a4a] shadow-[inset_0_0_24px_rgba(0,0,0,0.5)]">
                <HullScan turn={turn} onProgress={onScan} />
              </div>
              <div className="mt-3 flex items-center gap-2 text-base">
                <span className="w-28 shrink-0">Đã quét {Math.round(scan * 100)}%</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-muc/15">
                  <motion.div className="h-full bg-[#2fa3a8]" animate={{ width: `${scan * 100}%` }} />
                </div>
              </div>
              <div className="mt-3 flex justify-center gap-2">
                <button className="rounded-full border-2 border-muc/25 px-4 py-1.5 font-semibold hover:border-trien" onClick={() => rotate(-1)}>
                  ⟲ Xoay trái
                </button>
                <button className="rounded-full border-2 border-muc/25 px-4 py-1.5 font-semibold hover:border-trien" onClick={() => rotate(1)}>
                  Xoay phải ⟳
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-base">
                <span className="font-semibold text-[#2f7a4b]">✓ Vỏ tàu đã thành bản số.</span> Mở từng cuộn sắc bằng thủy quân triều Nguyễn.
              </p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {Array.from({ length: DECREE_COUNT }, (_, i) => {
                  const open = decrees.includes(i)
                  return (
                    <button
                      key={i}
                      aria-label={`Sắc bằng ${i + 1}${open ? ', đã mở' : ''}`}
                      onClick={() => {
                        if (open) return
                        sfx('paper')
                        useCh4.getState().openDecree(i)
                      }}
                      className={`relative flex h-24 flex-col items-center justify-center rounded-lg border-2 text-base transition ${open ? 'border-[#2f7a4b] bg-[#f6ecd0]' : 'border-muc/25 bg-white/50 hover:-translate-y-0.5 hover:border-trien'}`}
                    >
                      {open ? (
                        <motion.span initial={{ scaleY: 0.2 }} animate={{ scaleY: 1 }} className="flex h-full w-full flex-col items-center justify-center gap-1 p-2">
                          {/* Mặt chữ chờ tư liệu đã duyệt: chỉ vẽ nét mực tượng trưng, không chép chữ. TODO(su) */}
                          {[0, 1, 2].map((k) => (
                            <span key={k} className="h-1 w-3/4 rounded bg-muc/30" />
                          ))}
                          <span className="mt-1 h-4 w-4 rounded-sm border-2 border-trien/80" aria-hidden />
                          <span className="absolute top-1 right-1.5 text-[#2f7a4b]" aria-hidden>
                            ✓
                          </span>
                        </motion.span>
                      ) : (
                        <>
                          <span className="h-14 w-5 rounded-full bg-gradient-to-r from-[#c9a86a] via-[#efdcae] to-[#c9a86a] shadow" aria-hidden />
                          <span className="mt-1">{i + 1}</span>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-base">
                Đã mở {decrees.length}/{DECREE_COUNT} cuộn
              </p>
            </>
          )}
        </SheetFrame>
      )}
      <Seagull level={level} hints={GREEN_HINTS[step]} besidePanel={panel} />
    </>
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
