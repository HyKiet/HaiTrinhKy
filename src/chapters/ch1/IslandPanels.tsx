// Chương 1, hoạt động B "Dựng mốc Hoàng Sa" (GDD 4): các bảng 2D đè lên cảnh cận cảnh 3/4.
// Nhận chỉ dụ (khung thoại Cai thuyền), ghép chữ khắc lên cọc, đóng cọc, hậu quả tàu mắc cạn, rời đảo.
// Cảnh 3D nằm ở scenes3d/Ch1Island.tsx.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { AGROUND, BLANKS, INSCRIPTION_PARTS, LEAVE_CARD, LEAVE_LINES, NOTES, ORDER_LINES, ORDER_SPEAKER, SAFE_PASS, type Blank } from '../../content/ch1Island'
import { STAKES, useCh1 } from '../../state/ch1Store'
import { useCloseup } from '../../state/closeupStore'
import { useDialogue } from '../../state/dialogueStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { Portrait } from '../../ui/dialogue/Portrait'

const Backdrop = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/45 p-4"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    {children}
  </motion.div>
)

// ---------- Nhận chỉ dụ ----------

/** Cai thuyền giảng chỉ dụ qua khung thoại chân dung (GDD 4 Chương 1B, GDD 3 vòng lặp (4)); nói xong thì nhận lệnh. */
function OrderTalk() {
  useEffect(() => {
    useDialogue.getState().say(
      ORDER_LINES.map((text, i) => ({ speaker: ORDER_SPEAKER, expr: i === ORDER_LINES.length - 1 ? 'proud' : 'calm', text })),
      () => {
        useCh1.getState().receiveOrder()
        useCloseup.getState().showToast(`Đã ghi vào Sổ Hải Trình: ${NOTES.trai.title}`)
      },
    )
    return () => {
      // Rời cảnh giữa chừng: đóng khung thoại, không tính là đã nhận lệnh
      if (useCh1.getState().overlay === 'order') useDialogue.getState().clear()
    }
  }, [])
  return null
}

// ---------- Khắc chữ ----------

/** Đảo vòng thứ tự lựa chọn theo vị trí ô, để đáp án đúng không luôn đứng đầu mà vẫn cố định giữa các lần chơi. */
const shuffled = (b: Blank) => {
  const k = (BLANKS.indexOf(b) + 1) % b.options.length
  return [...b.options.slice(k), ...b.options.slice(0, k)]
}

function InscriptionPuzzle() {
  const [picked, setPicked] = useState<Record<string, string>>({})
  const [active, setActive] = useState(BLANKS[0].id)
  const [feedback, setFeedback] = useState<{ blank: Blank; why: string }[]>([])
  const [done, setDone] = useState(false)
  const blank = BLANKS.find((b) => b.id === active)!
  const complete = BLANKS.every((b) => picked[b.id])

  const pick = (text: string) => {
    sfx('paper')
    const next = { ...picked, [active]: text }
    setPicked(next)
    setFeedback([])
    const empty = BLANKS.find((b) => !next[b.id])
    if (empty) setActive(empty.id)
  }

  const carve = () => {
    const wrong = BLANKS.flatMap((b) => {
      const o = b.options.find((x) => x.text === picked[b.id])
      return o && !o.ok ? [{ blank: b, why: o.why ?? '' }] : []
    })
    if (wrong.length) {
      sfx('bad')
      useCh1.getState().inscriptionWrong(wrong.map((w) => w.blank.id))
      setFeedback(wrong)
      const cleared = { ...picked }
      for (const w of wrong) delete cleared[w.blank.id]
      setPicked(cleared)
      setActive(wrong[0].blank.id)
      return
    }
    sfx('stamp')
    setDone(true)
  }

  return (
    <Backdrop>
      <motion.section initial={{ y: 20 }} animate={{ y: 0 }} className="paper w-full max-w-2xl rounded-2xl p-6 text-muc shadow-2xl">
        <p className="font-serif text-sm text-muc/60">Khắc chữ lên cọc mốc</p>
        <h2 className="font-serif text-xl font-semibold">
          {done ? 'Dòng chữ đã khắc xong' : 'Chọn chữ cho từng ô trống, rồi khắc lên cọc'}
        </h2>

        {/* Mặt cọc gỗ */}
        <div className="mt-4 rounded-xl border-4 border-[#5a3b22] bg-[linear-gradient(90deg,#a87a4d,#c4935f_30%,#b58552_60%,#9c6f43)] p-4 font-serif text-lg leading-loose text-[#2a1a0c] shadow-inner">
          {INSCRIPTION_PARTS.map((p, i) =>
            typeof p === 'string' ? (
              <span key={i}>{p}</span>
            ) : (
              <button
                key={i}
                disabled={done}
                onClick={() => setActive(p.blank)}
                className={`mx-0.5 inline-block min-w-28 rounded-md border-b-2 px-2 text-center align-baseline font-semibold transition ${
                  picked[p.blank] ? 'border-[#2a1a0c] bg-[#f3e2c2]/70' : 'border-dashed border-[#2a1a0c]/60 bg-[#2a1a0c]/10'
                } ${active === p.blank && !done ? 'ring-2 ring-[#ffd36b]' : ''}`}
              >
                {picked[p.blank] ?? '…'}
              </button>
            ),
          )}
        </div>

        {!done ? (
          <>
            <p className="mt-4 text-sm text-muc/70">
              Ô đang chọn cần ghi rõ <b>{blank.meaning}</b>:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {shuffled(blank).map((o) => (
                <button
                  key={o.text}
                  onClick={() => pick(o.text)}
                  className={`rounded-full border-2 px-4 py-1.5 font-semibold transition hover:-translate-y-0.5 ${
                    picked[active] === o.text ? 'border-trien bg-trien text-giay' : 'border-muc/25 bg-white/60 hover:border-trien'
                  }`}
                >
                  {o.text}
                </button>
              ))}
            </div>
            <AnimatePresence>
              {feedback.length > 0 && (
                <motion.ul initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, 0] }} className="mt-4 space-y-2">
                  {feedback.map((f) => (
                    <li key={f.blank.id} className="rounded-lg border-l-4 border-trien bg-trien/10 px-3 py-2 text-[15px]">
                      <b>Ô {f.blank.meaning} chưa ổn.</b> {f.why}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
            <div className="mt-5 flex justify-end">
              <button
                onClick={carve}
                disabled={!complete}
                className="stamp-btn"
              >
                Khắc lên cọc
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm text-muc/70">Nguyên văn chữ Hán, đọc theo âm Hán Việt:</p>
            <p className="font-serif italic">
              "Minh Mạng thập thất niên Bính Thân, thủy quân chánh đội trưởng suất đội Phạm Hữu Nhật, phụng mệnh vãng Hoàng Sa tương độ chí
              thử."
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
              {BLANKS.map((b) => (
                <div key={b.id} className="rounded-lg bg-trien/10 px-2 py-2">
                  <p className="font-semibold">{picked[b.id]}</p>
                  <p className="text-muc/70">→ chứng minh {b.meaning}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 leading-relaxed">
              Ba thứ này gộp lại cho thấy cọc mốc là <b>hành động của nhà nước</b>, không phải việc riêng của ai. Đó là điều làm nên một dấu
              mốc chủ quyền.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => {
                  useCh1.getState().finishInscription()
                  useCloseup.getState().showToast('Mang cọc ra bờ đông. Bấm vào vòng sáng vàng để đóng cọc.')
                }}
                className="stamp-btn"
              >
                Mang cọc ra bờ đông
              </button>
            </div>
          </>
        )}
      </motion.section>
    </Backdrop>
  )
}

// ---------- Đóng cọc ----------

function HammerGame() {
  const relaxed = useGame((s) => s.isRelaxedMode)
  const depth = useCh1((s) => s.hammerDepth)
  const slot = useCh1((s) => s.hammerSlot)
  const needle = useRef<HTMLDivElement>(null)
  const pos = useRef(0.5)
  const [msg, setMsg] = useState<{ text: string; good: boolean; id: number } | null>(null)
  const strikeRef = useRef<() => void>(() => {})
  const zone = relaxed ? 0.8 : 0.26

  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const loop = (now: number) => {
      // Kim chạy qua lại, nhanh dần một chút theo độ lún để nhát cuối khó hơn
      const speed = 2.2 + useCh1.getState().hammerDepth * 1.2
      pos.current = (Math.sin(((now - t0) / 1000) * speed) + 1) / 2
      if (needle.current) needle.current.style.left = `${pos.current * 100}%`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const strike = () => {
      const good = Math.abs(pos.current - 0.5) <= zone / 2
      sfx(good ? 'thud' : 'miss')
      useCloseup.getState().kick()
      setMsg({ text: good ? 'Chuẩn!' : 'Lệch tay, cọc lún ít', good, id: performance.now() })
      const before = useCh1.getState()
      const n = before.hammerSlot
      useCh1.getState().hit(good)
      const after = useCh1.getState()
      if (after.hammerSlot === null && n !== null) {
        const left = STAKES - after.planted.length
        useCloseup.getState().showToast(left ? `Đã đóng cọc số ${n}. Còn ${left} cọc.` : 'Đủ 10 cọc mốc dọc bờ đông!')
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault()
        if (!e.repeat) strike()
      }
    }
    strikeRef.current = strike
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [zone])

  return (
    <motion.section
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="paper absolute bottom-4 left-1/2 z-30 w-[min(94vw,34rem)] -translate-x-1/2 rounded-2xl p-4 text-muc shadow-2xl"
    >
      <div className="flex items-baseline justify-between">
        <p className="font-serif text-lg font-semibold">Đóng cọc số {slot}</p>
        <button
          onClick={() => useCh1.setState({ overlay: null, hammerSlot: null, hammerDepth: 0 })}
          className="text-sm text-muc/60 underline"
        >
          Để sau
        </button>
      </div>
      <p className="text-sm text-muc/70">Nện vồ khi kim nằm trong vùng xanh: bấm nút "Nện vồ" hoặc phím Space.</p>
      <div className="relative mt-3 h-8 overflow-hidden rounded-full bg-muc/15">
        <div className="absolute inset-y-0 bg-[#4f9d69]/70" style={{ left: `${(0.5 - zone / 2) * 100}%`, width: `${zone * 100}%` }} />
        <div ref={needle} className="absolute inset-y-0 w-1.5 -translate-x-1/2 rounded bg-muc shadow" />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muc/15">
          <div className="h-full bg-trien transition-all" style={{ width: `${depth * 100}%` }} />
        </div>
        <span className="text-sm">Cọc lún {Math.round(depth * 100)}%</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <AnimatePresence mode="wait">
          {msg && (
            <motion.span
              key={msg.id}
              initial={{ scale: 1.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`font-semibold ${msg.good ? 'text-[#2f7a4b]' : 'text-trien'}`}
            >
              {msg.text}
            </motion.span>
          )}
        </AnimatePresence>
        <button
          onClick={() => strikeRef.current()}
          className="ml-auto rounded-full bg-trien px-6 py-2 font-semibold text-giay shadow active:scale-95"
        >
          Nện vồ
        </button>
      </div>
    </motion.section>
  )
}

// ---------- Tàu buôn mắc cạn (GDD 1B: thiếu cây) ----------

/** Tàu buôn chạy từ ngoài khơi tới rạn mất khoảng ngần này (ms); bảng hậu quả hiện sau đó */
const SHIP_MS = 6500

function AgroundScene() {
  const [hit, setHit] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => {
      sfx('bad')
      sfx('wave')
      setHit(true)
    }, SHIP_MS)
    return () => clearTimeout(t)
  }, [])
  if (!hit) return <ShipCaption text="Chiều tối, một tàu buôn xuất hiện ngoài khơi…" />
  return (
    <motion.section
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1, x: [0, -8, 8, -4, 0] }}
      className="paper absolute bottom-4 left-1/2 z-30 w-[min(94vw,36rem)] -translate-x-1/2 rounded-2xl border-l-8 border-trien p-5 text-muc shadow-2xl"
      role="alert"
    >
      <div className="flex items-start gap-4">
        {/* Cai thuyền lo lắng nhìn con tàu mắc cạn (GDD 3 vòng lặp (4)) */}
        <Portrait speaker="caiThuyen" expr="worried" size="md" />
        <div>
          <p className="font-serif text-sm text-trien">✗ Hậu quả</p>
          <h2 className="font-serif text-2xl font-semibold">{AGROUND.title}</h2>
          <p className="mt-2 text-lg leading-relaxed">{AGROUND.text}</p>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button onClick={() => useCh1.setState({ overlay: null })} className="stamp-btn">
          Quay lại trồng cây
        </button>
      </div>
    </motion.section>
  )
}

/** Dòng chữ nhỏ trong lúc xem tàu buôn trên cảnh 3D */
function ShipCaption({ text }: { text: string }) {
  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pointer-events-none absolute bottom-8 left-1/2 z-30 -translate-x-1/2 rounded-full bg-black/55 px-5 py-2 font-serif text-lg text-giay"
    >
      {text}
    </motion.p>
  )
}

// ---------- Rời đảo ----------

function LeaveScene() {
  const [step, setStep] = useState(-1)
  useEffect(() => {
    // Trước hết xem tàu buôn nhận ra đảo và tránh rạn trên cảnh 3D (GDD 1B), rồi mới sang đoạn kết
    const t = [setTimeout(() => setStep(0), SHIP_MS), setTimeout(() => setStep(1), SHIP_MS + 1800), setTimeout(() => setStep(2), SHIP_MS + 3800)]
    return () => t.forEach(clearTimeout)
  }, [])
  if (step < 0) return <ShipCaption text={SAFE_PASS} />
  return (
    <motion.div
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#120e0a] p-4 text-giay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
    >
      <div className="w-full max-w-xl text-center">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="font-serif text-2xl">
          {LEAVE_LINES[0]}
        </motion.p>
        {step >= 1 && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 font-serif text-xl text-giay/80">
            {LEAVE_LINES[1]}
          </motion.p>
        )}
        {step >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="paper mt-6 rounded-2xl p-5 text-left text-muc shadow-2xl"
          >
            <p className="font-serif text-lg font-semibold">{LEAVE_CARD.title}</p>
            <p className="mt-2 leading-relaxed">{LEAVE_CARD.text}</p>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  sfx('paper')
                  useCh1.getState().leave()
                }}
                className="stamp-btn"
              >
                Trở về sa bàn
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export function IslandPanels() {
  const overlay = useCh1((s) => s.overlay)
  // Cảnh tàu buôn và cảnh rời đảo chiếm trọn màn hình: lời đang nói dở thì đóng lại
  useEffect(() => {
    if (overlay === 'aground' || overlay === 'leave') useDialogue.getState().clear()
  }, [overlay])
  return (
    <AnimatePresence>
      {overlay === 'order' && <OrderTalk key="order" />}
      {overlay === 'inscription' && <InscriptionPuzzle key="inscription" />}
      {overlay === 'hammer' && <HammerGame key="hammer" />}
      {overlay === 'aground' && <AgroundScene key="aground" />}
      {overlay === 'leave' && <LeaveScene key="leave" />}
    </AnimatePresence>
  )
}
