// Chương 2 "Đêm bão ở Trạm 48860" (GDD 4): 2A dựng trạm, 2B đêm bão, 2C hộp hồ sơ, kết chương bàn giao.
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { DebateOption, DebateRound } from '../../contracts/debate'
import {
  BOX_COLS,
  BOX_ITEMS,
  BOX_ROWS,
  BULLETIN_SECONDS,
  BULLETINS,
  CODEBOOK,
  GENERATOR,
  HANDOVER_CAPTIONS,
  REPAIR_LINES,
  RUMOR_FRAME,
  RUMORS,
  STATION_BUILDS,
  STATION_PINS,
  WEAK_REPLY,
} from '../../content/ch2'
import { activityBeat, BEATS, isNarrated, reactor } from '../../content/narration'
import { expandBuild } from '../../engine3d/diorama/structures'
import { useCh2 } from '../../state/ch2Store'
import { useCloseup } from '../../state/closeupStore'
import { dialogueOpen, useDialogue } from '../../state/dialogueStore'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { track } from '../../systems/telemetry'
import { Captions } from '../../ui/activity/Captions'
import { DeskFrame, FailNote, Meter, SheetFrame, useAssist } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'
import { Debate } from '../../ui/minigames/debate/Debate'
import { SlotMatch } from '../../ui/minigames/slotMatch/SlotMatch'

const game = () => useGame.getState()
const say = (...args: Parameters<ReturnType<typeof useDialogue.getState>['say']>) => useDialogue.getState().say(...args)

// ---------- 2A Dựng trạm và khảo sát ----------

export function Station({ def }: ActivityProps) {
  const [assisted, setAssisted] = useState(false)
  return (
    <SheetFrame def={def} wide onAssist={() => setAssisted(true)}>
      <SlotMatch
        set={STATION_PINS}
        reveal={assisted}
        failText={def.fail}
        failSpeaker={reactor(def.id)}
        onWrong={(_, item) => game().failAttempt(def.id, `pin:${item.id}`)}
        onCorrect={(slot) => {
          const b = STATION_BUILDS[slot.id]
          if (b) useDiorama.getState().build(expandBuild(b))
        }}
        onDone={() => setTimeout(() => say(BEATS.stationDone, () => game().completeActivity({ activityId: def.id, assisted })), 900)}
      />
    </SheetFrame>
  )
}

// ---------- 2B Đêm bão ----------
// Cận cảnh 3/4 trạm 48860 (scenes3d/Ch2Station.tsx): bảng này ghi điện, số bản tin, lần hụt vào ch2Store để đèn trong
// trạm, bánh đà, sóng vô tuyến và ba con tàu phản ứng. Không thêm thao tác 3D: vào cảnh thì máy quay lướt xuống, mái
// nhấc lên, Kỹ thuật viên nói lời dẫn, nói xong bảng tự mở ở cạnh phải và đồng hồ mới chạy.

/** Vào cận cảnh bao lâu thì Kỹ thuật viên lên tiếng (ms): mái nhà trạm nhấc lên ở giây thứ 2 (Ch2Station) */
const STORM_BRIEF_MS = 2400
/** Phát xong bản tin cuối, chờ con tàu bẻ lái vào chỗ trú rồi mới nói lời kết (ms) */
const STORM_DONE_MS = 2600

/**
 * Máy phát: kim chạy qua lại, bấm khi kim ở vùng xanh để nạp điện. Chế độ Thư thả: máy tự quay (GDD 4).
 * `paused`: nhân vật đang nói, điện không tụt và Space để sang lượt thoại chứ không quay máy.
 */
function Generator({
  power,
  setPower,
  relaxed,
  paused,
}: {
  power: number
  setPower: (f: (p: number) => number) => void
  relaxed: boolean
  paused: boolean
}) {
  const needle = useRef<HTMLDivElement>(null)
  const pos = useRef(0.5)
  const [msg, setMsg] = useState<{ good: boolean; id: number } | null>(null)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    let last = t0
    const loop = (now: number) => {
      pos.current = (Math.sin(((now - t0) / 1000) * 2.6) + 1) / 2
      if (needle.current) needle.current.style.left = `${pos.current * 100}%`
      const dt = (now - last) / 1000
      last = now
      if (!paused) setPower((p) => Math.max(0, Math.min(100, relaxed ? p + dt * 10 : p - dt * GENERATOR.drainPerSec)))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [relaxed, paused, setPower])
  const crank = () => {
    if (paused) return
    const good = Math.abs(pos.current - 0.5) <= GENERATOR.zone / 2
    sfx(good ? 'generator' : 'miss')
    setMsg({ good, id: Date.now() })
    if (good) setPower((p) => Math.min(100, p + GENERATOR.boost))
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault()
        crank()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })
  return (
    <div className="rounded-xl bg-muc/5 p-3">
      <div className="flex items-center justify-between">
        <p className="font-semibold">Máy phát điện {relaxed && <span className="text-sm font-normal text-muc/60">(tự quay)</span>}</p>
        {msg && (
          <motion.span key={msg.id} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className={`text-sm font-semibold ${msg.good ? 'text-[#2f7a4b]' : 'text-trien'}`}>
            {msg.good ? '✓ Đúng nhịp' : '✗ Lệch nhịp'}
          </motion.span>
        )}
      </div>
      <div className="relative mt-2 h-6 overflow-hidden rounded-full bg-muc/15">
        <div className="absolute inset-y-0 bg-[#4f9d69]/70" style={{ left: `${(0.5 - GENERATOR.zone / 2) * 100}%`, width: `${GENERATOR.zone * 100}%` }} />
        <div ref={needle} className="absolute inset-y-0 w-1.5 -translate-x-1/2 rounded bg-muc" />
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="flex-1">
          <Meter value={power / 100} label={`Điện ${Math.round(power)}%`} />
        </div>
        {!relaxed && (
          <button onClick={crank} className="stamp-btn" aria-keyshortcuts="Space">
            Quay máy
          </button>
        )}
      </div>
    </div>
  )
}

export function Storm({ def }: ActivityProps) {
  const relaxed = useGame((s) => s.isRelaxedMode)
  // Đồng hồ bản tin và máy phát dừng khi Kỹ thuật viên đang nói (đọc thoại không bị tính trễ giờ)
  const talking = useDialogue(dialogueOpen)
  const view = useCloseup((s) => s.view)
  const consoleOpen = useCh2((s) => s.consoleOpen)
  const [briefed, setBriefed] = useState(false)
  const [power, setPower] = useState(70)
  const [i, setI] = useState(0)
  const [turn, setTurn] = useState(0)
  const [left, setLeft] = useState(BULLETIN_SECONDS)
  const [fail, setFail] = useState<{ text: string; id: number } | null>(null)
  const [assisted, setAssisted] = useState(false)
  const b = BULLETINS[Math.min(i, BULLETINS.length - 1)]

  // Mỗi lần vào hoạt động làm lại từ đầu; rời hoạt động thì cảnh sau không thấy trạng thái cũ
  useEffect(() => {
    useCh2.getState().reset()
    return () => useCh2.getState().reset()
  }, [])
  // Cảnh 3D đọc điện máy phát để đèn trong trạm sáng tối, bánh đà quay nhanh chậm
  useEffect(() => useCh2.getState().setPower(power), [power])
  // Máy quay đã lướt xuống cận cảnh: Kỹ thuật viên nói lời dẫn
  useEffect(() => {
    if (view !== 'closeup' || briefed) return
    const t = setTimeout(() => {
      setBriefed(true)
      if (isNarrated(def.id)) say(activityBeat(def, false))
    }, STORM_BRIEF_MS)
    return () => clearTimeout(t)
  }, [view, briefed, def])
  // Nói xong thì bảng máy phát + điện đài mở (không gắn vào onDone: lượt thoại khác chen vào cũng không kẹt)
  useEffect(() => {
    if (briefed && !talking) useCh2.getState().openConsole()
  }, [briefed, talking])

  useEffect(() => {
    if (!consoleOpen || relaxed || talking || i >= BULLETINS.length) return
    const t = setInterval(() => setLeft((x) => x - 1), 1000)
    return () => clearInterval(t)
  }, [i, turn, relaxed, talking, consoleOpen])

  useEffect(() => {
    if (left > 0 || relaxed) return
    game().failAttempt(def.id, `storm:timeout:${i + 1}`)
    useCh2.getState().fail()
    setFail({ text: def.fail, id: Date.now() })
    setTurn((t) => t + 1)
    setLeft(BULLETIN_SECONDS)
  }, [left, relaxed, def.id, def.fail, i])

  const send = (code: string) => {
    if (power < 25) {
      sfx('bad')
      game().failAttempt(def.id, `storm:power:${i + 1}`)
      useCh2.getState().fail()
      setFail({ text: def.fail, id: Date.now() })
      return
    }
    if (code !== b.answer) {
      sfx('bad')
      game().failAttempt(def.id, `storm:code:${i + 1}:${code}`)
      useCh2.getState().fail()
      setFail({ text: 'Mã sai: tàu nhận được cảnh báo không đúng cấp gió hoặc hướng gió. Tra lại bảng mã.', id: Date.now() })
      return
    }
    sfx('radio')
    useCh2.getState().send()
    setPower((p) => Math.max(0, p - 18))
    setFail(null)
    setLeft(BULLETIN_SECONDS)
    if (i + 1 >= BULLETINS.length) setTimeout(() => say(BEATS.stormDone, () => game().completeActivity({ activityId: def.id, assisted })), STORM_DONE_MS)
    setI(i + 1)
  }

  if (!consoleOpen) return null
  return (
    // Neo cạnh phải: nhà trạm và ba con tàu ở nửa trái màn hình, khung thoại ở dưới vẫn trống
    <SheetFrame def={def} dock="right" onAssist={() => setAssisted(true)} resetKey={i}>
      <div className="grid gap-3">
        <Generator power={power} setPower={setPower} relaxed={relaxed} paused={talking} />
        <div className="rounded-xl bg-muc/5 p-3">
          <div className="flex items-baseline justify-between">
            <p className="font-semibold">
              Bản tin {Math.min(i + 1, BULLETINS.length)}/{BULLETINS.length}
            </p>
            {!relaxed && i < BULLETINS.length && <span className={`text-sm font-semibold tabular-nums ${left <= 10 ? 'text-trien' : ''}`}>⏱ {left}s</span>}
          </div>
          {i < BULLETINS.length ? (
            <>
              <p className="text-[15px]">
                {b.ship}: <b>{b.observation}</b>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {b.options.map((o) => (
                  <button
                    key={o}
                    onClick={() => send(o)}
                    className={`rounded-lg border-2 px-3 py-1 font-mono font-semibold ${assisted && o === b.answer ? 'border-[#ffd36b] ring-4 ring-[#ffd36b]/50' : 'border-muc/25 hover:border-trien'}`}
                  >
                    📡 {o}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="text-[#2f7a4b]">✓ Ba bản tin đã phát. Tàu ngoài khơi tìm được chỗ trú.</p>
          )}
        </div>
      </div>
      <details className="mt-2 rounded-lg bg-white/40 px-3 py-1 text-sm" open>
        <summary className="cursor-pointer font-semibold">Bảng mã khí tượng (rút gọn cho game)</summary>
        <div className="mt-1 grid grid-cols-2 gap-x-6">
          {CODEBOOK.wind.map((w) => (
            <span key={w.code}>
              {w.label} → <b className="font-mono">{w.code}</b>
            </span>
          ))}
          {CODEBOOK.direction.map((d) => (
            <span key={d.code}>
              Hướng {d.label} → <b className="font-mono">{d.code}</b>
            </span>
          ))}
        </div>
      </details>
      {fail && <FailNote text={fail.text} id={fail.id} speaker={reactor(def.id)} />}
    </SheetFrame>
  )
}

// ---------- 2C Hộp hồ sơ ----------

type Placed = Record<string, number> // id → ô đầu (row * cols + col)

function fits(placed: Placed, id: string, cell: number): boolean {
  const item = BOX_ITEMS.find((x) => x.id === id)!
  const row = Math.floor(cell / BOX_COLS)
  const col = cell % BOX_COLS
  if (col + item.w > BOX_COLS || row >= BOX_ROWS) return false
  const taken = new Set(Object.entries(placed).flatMap(([pid, c]) => (pid === id ? [] : Array.from({ length: BOX_ITEMS.find((x) => x.id === pid)!.w }, (_, k) => c + k))))
  return Array.from({ length: item.w }, (_, k) => cell + k).every((c) => !taken.has(c))
}

export function ArchiveBox({ def }: ActivityProps) {
  const [phase, setPhase] = useState<'pack' | 'repair' | 'rumors'>('pack')
  const [placed, setPlaced] = useState<Placed>({})
  const [sel, setSel] = useState<string | null>(null)
  const [reveal, setReveal] = useState(false)
  const [roundKey, setRoundKey] = useState(0)
  const { level } = useAssist(def, { resetKey: `${phase}${roundKey}` })
  const packed = Object.keys(placed)

  const rounds: DebateRound[] = useMemo(
    () =>
      RUMORS.map((r) => {
        const has = packed.includes(r.evidence)
        const options: DebateOption[] = BOX_ITEMS.filter((it) => packed.includes(it.id) && it.evidence).map((it) => ({
          id: it.id,
          basis: 'history' as const,
          tag: 'Giấy tờ trong hộp',
          text: it.label,
          correct: it.id === r.evidence,
          why: 'Tờ giấy này nói chuyện khác, chưa trúng tin đồn. Tìm tờ có đúng nội dung bị xuyên tạc.',
        }))
        if (!has) options.push({ id: `nho-${r.id}`, basis: 'history', tag: 'Không có giấy tờ', text: WEAK_REPLY.label, correct: false, why: WEAK_REPLY.why, weak: true })
        return { claim: r.claim, options, reply: r.reply }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase],
  )

  const putAt = (cell: number) => {
    if (!sel || !fits(placed, sel, cell)) {
      if (sel) sfx('miss')
      return
    }
    sfx('paper')
    setPlaced({ ...placed, [sel]: cell })
    setSel(null)
  }

  if (phase === 'repair')
    return (
      <DeskFrame def={def}>
        <div className="paper paper-grain mx-auto max-w-2xl rounded-2xl p-6 shadow-2xl">
          <p className="font-serif text-sm text-muc/60">1946–1947 · Khôi phục trạm</p>
          {REPAIR_LINES.map((l, i) => (
            <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.9 }} className="mt-2 font-serif text-lg">
              {l}
            </motion.p>
          ))}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: REPAIR_LINES.length * 0.9 }} className="mt-5 flex justify-end">
            <button className="stamp-btn" onClick={() => setPhase('rumors')}>
              Mang hộp hồ sơ tới San Francisco
            </button>
          </motion.div>
        </div>
      </DeskFrame>
    )

  if (phase === 'rumors')
    return (
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#4a3828_0%,#2a211a_60%,#1c1612_100%)]">
        <p className="absolute top-28 left-1/2 w-[min(92vw,46rem)] -translate-x-1/2 text-center font-serif text-[#f3ead6]/80">{RUMOR_FRAME}</p>
        <Debate
          rounds={rounds}
          speaker="Tin đồn trong hành lang"
          timeLimitSec={null}
          hintLevel={level}
          revealAnswer={reveal}
          onAnswer={(round, o) => {
            track('debate_answer', { round: round + 1, cardChosen: o.id, correct: o.correct }, def.id)
            if (!o.correct) game().failAttempt(def.id, o.weak ? `rumor:${round + 1}:weak` : `rumor:${round + 1}:${o.id}`)
          }}
          onTimeout={() => undefined}
          onRoundWon={() => {
            setReveal(false)
            setRoundKey((k) => k + 1)
          }}
          onFinish={() => say(BEATS.rumorsDone, () => game().completeActivity({ activityId: def.id }))}
        />
      </div>
    )

  const cells = Array.from({ length: BOX_COLS * BOX_ROWS }, (_, c) => c)
  const occupant = (c: number) => Object.entries(placed).find(([id, start]) => c >= start && c < start + BOX_ITEMS.find((x) => x.id === id)!.w)?.[0]
  return (
    <DeskFrame def={def} onAssist={() => setReveal(true)}>
      <div className="grid gap-5 md:grid-cols-[1fr_auto]">
        <div className="paper paper-grain rounded-2xl p-4 shadow-xl">
          <p className="font-serif font-semibold">Đồ trong trạm, năm 1939</p>
          <p className="text-sm text-muc/60">Bấm một món, rồi bấm ô trong hộp. Món dài chiếm 2 ô. Bấm món đã xếp để lấy ra.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {BOX_ITEMS.filter((it) => !placed[it.id]).map((it) => (
              <li key={it.id}>
                <button
                  onClick={() => setSel(sel === it.id ? null : it.id)}
                  className={`w-full rounded-lg border-2 bg-white/60 px-3 py-2 text-left transition ${sel === it.id ? 'border-trien ring-4 ring-trien/20' : 'border-muc/20 hover:border-trien'} ${
                    (reveal || level === 2) && it.evidence ? 'ring-4 ring-[#ffd36b]' : ''
                  }`}
                >
                  <span className="font-semibold">{it.label}</span>
                  <span className="ml-2 text-xs text-muc/60">{it.w} ô</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-center font-serif text-[#f3ead6]">Hộp chống nước · {packed.reduce((t, id) => t + BOX_ITEMS.find((x) => x.id === id)!.w, 0)}/6 ô</p>
          <div
            className="grid gap-1.5 rounded-xl border-4 border-[#3c4a52] bg-[#1d262c] p-2 shadow-[inset_0_0_20px_rgba(0,0,0,0.7)]"
            style={{ gridTemplateColumns: `repeat(${BOX_COLS}, 5.5rem)` }}
          >
            {cells.map((c) => {
              const id = occupant(c)
              const item = id ? BOX_ITEMS.find((x) => x.id === id) : undefined
              const isStart = id && placed[id] === c
              if (id && !isStart) return null
              return (
                <button
                  key={c}
                  onClick={() => (id ? setPlaced(Object.fromEntries(Object.entries(placed).filter(([k]) => k !== id))) : putAt(c))}
                  style={item ? { gridColumn: `span ${item.w}` } : undefined}
                  className={`h-20 rounded-md border text-xs font-semibold ${
                    item ? 'border-[#c9b07e] bg-[#ead9b2] px-2 text-muc shadow' : `border-dashed ${sel && fits(placed, sel, c) ? 'border-[#ffd36b] bg-[#ffd36b]/10' : 'border-[#5d6f78]'}`
                  }`}
                >
                  {item?.label}
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex justify-center">
            <button
              className="stamp-btn"
              disabled={packed.length === 0}
              onClick={() => {
                sfx('stamp')
                setPhase('repair')
              }}
            >
              Đóng nắp hộp
            </button>
          </div>
        </div>
      </div>
    </DeskFrame>
  )
}

// ---------- Kết chương: San Francisco 1951, Geneva 1954 ----------

export function Handover({ def }: ActivityProps) {
  return <Captions lines={HANDOVER_CAPTIONS} seal="ĐÃ BÀN GIAO" onDone={() => say(BEATS.handoverDone, () => game().completeActivity({ activityId: def.id }))} />
}
