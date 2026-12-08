// Chương 3 "Chuyên viên Văn khố" (GDD 4): 3A băng chuyền 1956, 3B dựng bia 1956, 3C hồ sơ 1961 và 1973, tháng 4/1975.
// Bàn làm việc học từ Papers, Please: công văn trượt trên băng chuyền, soi kính lúp dòng chữ nhỏ,
// đóng dấu DUYỆT / LOẠI (cộp, in vết mực đỏ), dấu khô thì phải nạp mực.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import {
  APRIL_1975,
  BELT_SECONDS,
  DOCS_1956_A,
  DOCS_1956_B,
  DOCS_1961_1973,
  INK_CHARGES,
  RULES_1956,
  RULES_1961_1973,
  STELE_HINTS,
  isValid,
  type Doc,
  type Rule,
  type SteleStep,
} from '../../content/ch3'
import type { ActivityDef } from '../../contracts/activity'
import { failLine } from '../../content/dialogues'
import { BEATS, activityBeat, isNarrated, reactor } from '../../content/narration'
import { STELE_HITS, useCh3 } from '../../state/ch3Store'
import { useCloseup } from '../../state/closeupStore'
import { dialogueOpen, useDialogue } from '../../state/dialogueStore'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { Captions } from '../../ui/activity/Captions'
import { DeskFrame, FailNote, SheetFrame, useAssist } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'

const game = () => useGame.getState()
const say = (...args: Parameters<ReturnType<typeof useDialogue.getState>['say']>) => useDialogue.getState().say(...args)

// ---------- Bàn làm việc băng chuyền (dùng cho 3A và 3C) ----------

interface Round {
  docs: Doc[]
  speed: 'normal' | 'fast'
  label: string
}

/** Một tờ công văn: tiêu đề đọc được; tỉnh và số hiệu là dòng chữ nhỏ, chỉ rõ dưới kính lúp */
function Paper({ doc, mark, reveal }: { doc: Doc; mark: 'ok' | 'no' | null; reveal: boolean }) {
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const clear = reveal || lens !== null
  return (
    <div
      ref={box}
      onPointerMove={(e) => {
        const b = box.current!.getBoundingClientRect()
        setLens({ x: e.clientX - b.left, y: e.clientY - b.top })
      }}
      onPointerLeave={() => setLens(null)}
      className="paper paper-grain relative w-[min(86vw,22rem)] cursor-none overflow-hidden rounded-sm border border-[#c9b07e] p-5 font-serif text-muc shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
    >
      <p className="text-center text-xs tracking-[0.3em] text-muc/60 uppercase">Công văn · {doc.year}</p>
      <p className="mt-2 text-center text-lg leading-snug font-semibold">{doc.title}</p>
      <div className="mt-4 space-y-1 text-[15px]">
        <p>Về việc: quần đảo {doc.island}</p>
        <p className={`transition ${clear ? '' : 'blur-[3px]'}`}>
          Thuộc tỉnh: <b>{doc.province}</b>
        </p>
        <p className={`transition ${clear ? '' : 'blur-[3px]'}`}>
          Căn cứ văn bản số: <b className="font-sans">{doc.decree}</b>
        </p>
      </div>
      <p className="mt-4 text-right text-xs text-muc/50">Văn khố · bản lưu</p>
      {lens && (
        <span
          className="pointer-events-none absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#6b4a2e] bg-[radial-gradient(circle,rgba(255,255,255,0.12),rgba(255,240,200,0.05))] shadow-[0_0_0_2px_rgba(255,255,255,0.4)]"
          style={{ left: lens.x, top: lens.y }}
        />
      )}
      <AnimatePresence>
        {mark && (
          <motion.span
            initial={{ scale: 2.2, opacity: 0, rotate: -25 }}
            animate={{ scale: 1, opacity: 0.85, rotate: -12 }}
            transition={{ type: 'spring', stiffness: 400, damping: 16 }}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded border-[4px] px-3 py-0.5 font-sans text-2xl font-black tracking-widest ${
              mark === 'ok' ? 'border-trien text-trien' : 'border-[#2c3e5c] text-[#2c3e5c]'
            }`}
          >
            {mark === 'ok' ? 'DUYỆT' : 'LOẠI'}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

function ConveyorDesk({
  def,
  rules,
  rounds,
  onLeak,
  onDone,
}: {
  def: ActivityDef
  rules: Rule[]
  rounds: Round[]
  onLeak?: (doc: Doc) => void
  onDone: () => void
}) {
  const relaxed = useGame((s) => s.isRelaxedMode)
  // Băng chuyền dừng khi Chuyên viên đang nói: tờ giấy không tự trôi qua lúc người chơi còn đọc thoại
  const talking = useDialogue(dialogueOpen)
  const [r, setR] = useState(0)
  const [d, setD] = useState(0)
  const [ink, setInk] = useState(INK_CHARGES)
  const [mark, setMark] = useState<'ok' | 'no' | null>(null)
  const [fail, setFail] = useState<{ text: string; id: number } | null>(null)
  const [assisted, setAssisted] = useState(false)
  const [between, setBetween] = useState(false)
  const round = rounds[r]
  const doc = round?.docs[d]
  const seconds = (round?.speed === 'fast' ? BELT_SECONDS.fast : BELT_SECONDS.normal) * (relaxed ? BELT_SECONDS.relaxedFactor : 1)
  const deciding = useRef(false)

  const advance = () => {
    setMark(null)
    deciding.current = false
    if (d + 1 < round.docs.length) return setD(d + 1)
    if (r + 1 < rounds.length) {
      setBetween(true)
      return
    }
    onDone()
  }

  const decide = (approve: boolean, auto = false) => {
    if (!doc || deciding.current) return
    if (!auto && ink <= 0) {
      sfx('miss')
      setFail({ text: 'Dấu khô mực, không in được. Chấm dấu vào lọ mực đã.', id: Date.now() })
      return
    }
    deciding.current = true
    if (!auto) {
      setInk((x) => x - 1)
      sfx('stamp')
      setMark(approve ? 'ok' : 'no')
    }
    const valid = isValid(doc, rules)
    if (approve !== valid) {
      game().failAttempt(def.id, `${approve ? 'approve' : 'reject'}:${doc.id}${auto ? ':belt' : ''}`)
      setFail({ text: auto ? `Tờ "${doc.title}" trôi qua mà chưa ai kiểm. ${def.fail}` : def.fail, id: Date.now() })
      if (approve && !valid) onLeak?.(doc)
    } else setFail(null)
    setTimeout(advance, auto ? 400 : 750)
  }

  // Băng chuyền: hết giờ mà chưa đóng dấu thì tờ giấy trôi qua (coi như được duyệt)
  useEffect(() => {
    if (!doc || between || talking) return
    const t = setTimeout(() => decide(true, true), seconds * 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r, d, between, talking])

  return (
    <DeskFrame def={def} onAssist={() => setAssisted(true)} resetKey={`${r}-${d}`}>
      <div className="grid gap-5 md:grid-cols-[16rem_1fr]">
        {/* Bảng luật dán trên bàn và lọ mực */}
        <aside className="space-y-3">
          <div className="paper paper-grain rotate-[-1.5deg] rounded-sm p-3 text-sm shadow-lg">
            <p className="font-serif font-semibold text-trien">Bảng luật</p>
            {rules.map((x) => (
              <p key={x.text} className="mt-1 leading-snug">
                {x.text}
              </p>
            ))}
            <p className="mt-2 text-xs text-muc/60">Đối chiếu Toàn đồ 1838: Hoàng Sa, Vạn Lý Trường Sa trong cương vực.</p>
          </div>
          <button
            onClick={() => {
              sfx('ink')
              setInk(INK_CHARGES)
            }}
            className={`flex w-full items-center gap-3 rounded-xl border-2 bg-[#1f2229] px-3 py-2 text-left text-[#f3ead6] ${ink === 0 ? 'border-trien ring-4 ring-trien/30' : 'border-transparent'}`}
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-trien/80 text-xl">🖋</span>
            <span>
              <span className="block font-semibold">Lọ mực dấu</span>
              <span className="block text-xs opacity-70">
                Mực còn {ink}/{INK_CHARGES} lần · bấm để nạp
              </span>
            </span>
          </button>
          <p className="text-sm text-[#f3ead6]/70">
            {round?.label} · tờ {Math.min(d + 1, round?.docs.length ?? 0)}/{round?.docs.length}
          </p>
        </aside>

        {/* Băng chuyền và tờ công văn đang kiểm */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-[repeating-linear-gradient(90deg,#3c4a52_0_14px,#2b353b_14px_28px)]">
            {doc && !between && !talking && (
              <motion.div key={`${r}-${d}`} initial={{ width: '100%' }} animate={{ width: '0%' }} transition={{ duration: seconds, ease: 'linear' }} className="h-full bg-[#ffd36b]/70" />
            )}
          </div>
          {between ? (
            <div className="paper paper-grain rounded-2xl p-6 text-center shadow-xl">
              <p className="font-serif text-xl font-semibold">Nhịp tiếp theo: băng chuyền chạy nhanh hơn</p>
              <button
                className="stamp-btn mt-4"
                onClick={() => {
                  setBetween(false)
                  setR(r + 1)
                  setD(0)
                }}
              >
                Bắt đầu
              </button>
            </div>
          ) : (
            doc && (
              <AnimatePresence mode="wait">
                <motion.div key={doc.id} initial={{ x: -260, rotate: -4, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }} exit={{ x: 280, rotate: 3, opacity: 0 }}>
                  <Paper doc={doc} mark={mark} reveal={assisted} />
                </motion.div>
              </AnimatePresence>
            )
          )}
          {!between && doc && (
            <div className="flex gap-3">
              <button onClick={() => decide(true)} className="stamp-btn text-lg">
                Đóng dấu DUYỆT
              </button>
              <button onClick={() => decide(false)} className="rounded-full bg-[#2c3e5c] px-5 py-2 text-lg font-semibold text-giay shadow transition active:scale-95">
                Đóng dấu LOẠI
              </button>
            </div>
          )}
          {assisted && doc && <p className="text-sm text-[#ffd36b]">Hải âu: {isValid(doc, rules) ? 'tờ này khớp bảng luật.' : 'tờ này sai tên tỉnh hoặc số hiệu.'}</p>}
          {fail && <FailNote text={fail.text} id={fail.id} speaker={reactor(def.id)} />}
        </div>
      </div>
    </DeskFrame>
  )
}

// ---------- 3A Đêm trước chuyến tàu (1956) ----------

export function Conveyor1956({ def }: ActivityProps) {
  return (
    <ConveyorDesk
      def={def}
      rules={RULES_1956}
      rounds={[
        { docs: DOCS_1956_A, speed: 'normal', label: 'Nhịp 1' },
        { docs: DOCS_1956_B, speed: 'fast', label: 'Nhịp 2 · nhanh gấp đôi' },
      ]}
      onLeak={(doc) => useCh3.getState().leak(doc.id)}
      onDone={() => say(BEATS.conveyorDone, () => game().completeActivity({ activityId: def.id }))}
    />
  )
}

// ---------- 3C Hồ sơ 1961 và 1973 ----------

export function Records({ def }: ActivityProps) {
  const [overlay, setOverlay] = useState(false)
  if (overlay)
    return (
      <DeskFrame def={def}>
        <div className="relative mx-auto h-72 w-[min(90vw,30rem)]">
          {[
            { y: '1838', c: '#ead9b2', from: 0 },
            { y: '1961', c: 'rgba(178,58,43,0.18)', from: -180 },
            { y: '1973', c: 'rgba(44,62,92,0.18)', from: 180 },
          ].map((m, i) => (
            <motion.div
              key={m.y}
              initial={{ x: m.from, rotate: m.from ? 8 : 0, opacity: i ? 0 : 1 }}
              animate={{ x: 0, rotate: 0, opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.9, type: 'spring', stiffness: 90, damping: 14 }}
              onAnimationComplete={() => i && sfx('paper')}
              className="absolute inset-0 rounded-lg border-2 border-[#8a6a3e]"
              style={{ background: m.c }}
            >
              <span className="absolute top-2 right-3 font-serif font-semibold text-muc">Bản đồ {m.y}</span>
            </motion.div>
          ))}
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }} className="absolute inset-x-0 -bottom-12 text-center font-serif text-lg text-[#f3ead6]">
            Ba lớp bản đồ chồng khít: cùng một vùng biển, quản lý không đứt quãng.
          </motion.p>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.2 }} className="mt-16 flex justify-center">
          <button className="stamp-btn" onClick={() => say(BEATS.overlayDone, () => game().completeActivity({ activityId: def.id }))}>
            Lưu hồ sơ
          </button>
        </motion.div>
      </DeskFrame>
    )
  return <ConveyorDesk def={def} rules={RULES_1961_1973} rounds={[{ docs: DOCS_1961_1973, speed: 'fast', label: 'Hồ sơ 1961 – 1973' }]} onDone={() => setOverlay(true)} />
}

// ---------- 3B Dựng bia 1956 ----------

/** Chờ máy quay lướt từ sa bàn xuống cận cảnh rồi Chuyên viên Văn khố mới nói lời dẫn (ms) */
const STELE_BRIEF_MS = 2400

/**
 * Cận cảnh 3B (GDD 4 Chương 3B; cảnh 3D: scenes3d/Ch3Stele.tsx). Kéo bia và con dấu lên bệ đá diễn ra trong cảnh 3D;
 * bảng 2D ở cạnh phải chỉ mở khi cần: sửa giấy tờ (bia không đứng được vì lọt giấy giả ở 3A) và nện bia ba nhát.
 */
export function Stele({ def }: ActivityProps) {
  const leaked = useCh3((s) => s.leaked)
  const fixed = useCh3((s) => s.fixed)
  const { placed, sealed, hits, refusedAt } = useCh3((s) => s.stele)
  const doc = [...DOCS_1956_A, ...DOCS_1956_B].find((x) => leaked.includes(x.id))
  const broken = !!doc && !fixed
  const view = useCloseup((s) => s.view)
  const talking = useDialogue(dialogueOpen)
  const [briefed, setBriefed] = useState(false)
  const [msg, setMsg] = useState<{ good: boolean; id: number } | null>(null)
  const [fail, setFail] = useState<{ text: string; id: number } | null>(null)
  const needle = useRef<HTMLDivElement>(null)
  const pos = useRef(0.5)
  const relaxed = useGame((s) => s.isRelaxedMode)
  const zone = relaxed ? 0.6 : 0.26
  const done = hits >= STELE_HITS
  /** Bia không đứng được và giấy tờ chưa sửa: bảng 2D hiện chỗ sửa */
  const fixing = broken && refusedAt > 0
  const hammering = sealed
  const step: SteleStep = fixing ? 'sua' : !placed ? 'bia' : !sealed ? 'dau' : 'nen'
  // Một đồng hồ gợi ý cho cả hoạt động, đếm lại mỗi bước (gợi ý theo bước như 1B). Bảng 2D tắt đồng hồ riêng của nó.
  const { level } = useAssist(def, { resetKey: step, paused: done || view !== 'closeup' })

  // Mỗi lần vào hoạt động dựng lại từ đầu; rời hoạt động thì không để lại trạng thái cho cảnh sau
  useEffect(() => {
    useCh3.getState().resetStele()
    return () => useCh3.getState().resetStele()
  }, [])
  // Cảnh 3D chỉ biết "còn giấy giả chưa sửa" để cho bia đứng hay không
  useEffect(() => useCh3.getState().setSteleBlocked(broken), [broken])
  // Máy quay đã lướt xuống cận cảnh: Chuyên viên Văn khố nói lời dẫn
  useEffect(() => {
    if (view !== 'closeup' || briefed) return
    const t = setTimeout(() => {
      setBriefed(true)
      if (isNarrated(def.id)) say(activityBeat(def, false))
    }, STELE_BRIEF_MS)
    return () => clearTimeout(t)
  }, [view, briefed, def])

  // Bia thả lên bệ mà không đứng được (lọt giấy giả ở 3A): ghi lần sai ngay, cảnh báo qua khung thoại tại chỗ (GDD 4
  // Chương 3B). Đang có người nói (lời dẫn) thì chờ nói xong để câu cảnh báo không bị đè mất.
  useEffect(() => {
    if (!refusedAt) return
    sfx('bad')
    game().failAttempt(def.id, 'stele:leaked-document')
  }, [refusedAt, def.id])
  const warned = useRef(0)
  useEffect(() => {
    if (!refusedAt || warned.current === refusedAt || talking) return
    warned.current = refusedAt
    const line = failLine(def)
    if (line) say(line)
  }, [refusedAt, talking, def])

  useEffect(() => {
    if (placed) sfx('thud')
  }, [placed])
  useEffect(() => {
    if (sealed) sfx('stamp')
  }, [sealed])
  useEffect(() => {
    if (!done) return
    useDiorama.getState().build('bia-1956')
    const t = setTimeout(() => say(BEATS.steleDone, () => game().completeActivity({ activityId: def.id })), 1300)
    return () => clearTimeout(t)
  }, [done, def.id])

  useEffect(() => {
    if (!hammering) return
    let raf = 0
    const t0 = performance.now()
    const loop = (now: number) => {
      pos.current = (Math.sin(((now - t0) / 1000) * 2.4) + 1) / 2
      if (needle.current) needle.current.style.left = `${pos.current * 100}%`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [hammering])

  const strike = () => {
    const good = Math.abs(pos.current - 0.5) <= zone / 2
    sfx(good ? 'thud' : 'miss')
    setMsg({ good, id: Date.now() })
    if (good) useCh3.getState().hitStele()
  }

  const panel = fixing || hammering
  return (
    <>
      {panel && (
        <SheetFrame def={def} dock="right" paused>
          {fixing ? (
            <>
              <p className="rounded-lg border-l-4 border-trien bg-trien/10 px-3 py-2 font-serif text-lg" role="alert">
                <span aria-hidden>✗ </span>
                {def.fail}
              </p>
              <p className="mt-2 text-base">
                Tờ lọt lưới: <b>{doc.title}</b> · tỉnh <b>{doc.province}</b> · số hiệu <b>{doc.decree}</b>. Sai ở đâu?
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['province', 'decree'] as const).map((f) => (
                  <button
                    key={f}
                    className="rounded-full border-2 border-muc/25 px-4 py-1.5 font-semibold hover:border-trien"
                    onClick={() => {
                      if (f === doc.fake) {
                        sfx('stamp')
                        useCh3.getState().fix()
                        useCloseup.getState().showToast('Hồ sơ đã sửa đúng. Kéo bia lên bệ đá lần nữa.')
                      } else {
                        sfx('bad')
                        game().failAttempt(def.id, `stele:fix:${f}`)
                        setFail({ text: 'Chỗ đó khớp bảng luật rồi. Đối chiếu lại: 1956, Phước Tuy, Sắc lệnh 143/NV.', id: Date.now() })
                      }
                    }}
                  >
                    {f === 'province' ? 'Sai tên tỉnh' : 'Sai số hiệu sắc lệnh'}
                  </button>
                ))}
              </div>
              {fail && <FailNote text={fail.text} id={fail.id} speaker={reactor(def.id)} />}
            </>
          ) : (
            <>
              <p className="text-base">Nện đúng nhịp ba lần để bia lún chắc xuống bệ{fixed ? ' (hồ sơ đã sửa lại tại chỗ)' : ''}.</p>
              <div className="relative mt-2 h-6 overflow-hidden rounded-full bg-muc/15">
                <div className="absolute inset-y-0 bg-[#4f9d69]/70" style={{ left: `${(0.5 - zone / 2) * 100}%`, width: `${zone * 100}%` }} />
                <div ref={needle} className="absolute inset-y-0 w-1.5 -translate-x-1/2 rounded bg-muc" />
              </div>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-base">
                  Bia lún {hits}/{STELE_HITS}
                </span>
                {msg && (
                  <motion.span key={msg.id} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className={`text-base font-semibold ${msg.good ? 'text-[#2f7a4b]' : 'text-trien'}`}>
                    {msg.good ? '✓ Chắc tay' : '✗ Lệch nhịp'}
                  </motion.span>
                )}
                <button onClick={strike} disabled={done} className="stamp-btn ml-auto">
                  Nện bia
                </button>
              </div>
            </>
          )}
        </SheetFrame>
      )}
      <Seagull level={level} hints={STELE_HINTS[step]} besidePanel={panel} />
    </>
  )
}

// ---------- Tháng 4/1975 ----------

export function April1975({ def }: ActivityProps) {
  return (
    <Captions
      lines={[...APRIL_1975.map((a) => `${a.date} · ${a.name} sáng đèn, lá cờ được kéo lên.`), 'Từ đó, các đảo luôn có người Việt Nam sinh sống và bảo vệ.']}
      perLineMs={2600}
      onLine={(i) => {
        const a = APRIL_1975[i]
        if (a) useDiorama.getState().build(`co-${a.island}`)
      }}
      onDone={() => say(BEATS.april1975Done, () => game().completeActivity({ activityId: def.id }))}
    />
  )
}
