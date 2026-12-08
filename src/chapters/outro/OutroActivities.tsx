// Màn kết "Vòng tròn khép lại" (GDD 4): thanh trượt thời gian, Thẻ Căn Cước Hải Trình (Digital Boarding Pass),
// lời cam kết; sau cùng là Kho Tư Liệu Thật và Góc Giám Định Sử Học (tùy chọn, ngoài thời lượng thực nghiệm).
// Thực nghiệm (?code=): ẩn bảng xếp hạng và chia sẻ, không lưu lời cam kết (GDD 9).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CARD_COUNT, SCENE_IDS } from '../../contracts/ids'
import { PLEDGE_MAX, pledgeAllowed } from '../../content/pledge'
import { BADGES, KEY_NUMBERS, rankOf } from '../../content/progression'
import { APPRAISAL, ARCHIVE, DIARY_SPAN, TIMELINE_END, TIMELINE_MARKS, TIMELINE_START, TITLES } from '../../content/outro'
import { STAKES, useCh1 } from '../../state/ch1Store'
import { useCh3 } from '../../state/ch3Store'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { track } from '../../systems/telemetry'
import { DeskFrame, SheetFrame } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'

const game = () => useGame.getState()

// ---------- Thanh trượt thời gian ----------

export function Timeline({ def }: ActivityProps) {
  const [year, setYear] = useState(TIMELINE_START)
  const [max, setMax] = useState(TIMELINE_START)
  useEffect(() => {
    useDiorama.getState().setTimelineYear(TIMELINE_START)
    return () => useDiorama.getState().setTimelineYear(null)
  }, [])
  const reached = max >= TIMELINE_END
  const mark = [...TIMELINE_MARKS].reverse().find((m) => m.year <= year)
  return (
    <SheetFrame def={def} wide>
      <div className="flex items-baseline justify-between">
        <p className="font-serif text-3xl font-bold text-trien tabular-nums">{year}</p>
        <p className="font-serif text-lg">{mark?.label}</p>
      </div>
      <input
        type="range"
        min={TIMELINE_START}
        max={TIMELINE_END}
        value={year}
        aria-label="Năm"
        onChange={(e) => {
          const y = Number(e.target.value)
          if (TIMELINE_MARKS.some((m) => m.year > year && m.year <= y)) sfx('pop', { volume: 0.6 })
          setYear(y)
          setMax((m) => Math.max(m, y))
          useDiorama.getState().setTimelineYear(y)
        }}
        className="mt-2 w-full accent-[#b23a2b]"
      />
      <div className="mt-1 flex justify-between text-xs text-muc/60">
        {TIMELINE_MARKS.map((m) => (
          <span key={m.year} className={m.year <= year ? 'font-semibold text-muc' : ''}>
            {m.year}
          </span>
        ))}
      </div>
      <div className="mt-3 flex justify-end">
        <button className="stamp-btn" disabled={!reached} onClick={() => game().completeActivity({ activityId: def.id })}>
          Hải trình liền mạch 1490 – 2026
        </button>
      </div>
    </SheetFrame>
  )
}

// ---------- Thẻ Căn Cước Hải Trình (Digital Boarding Pass) ----------

/** Danh hiệu theo lối chơi (GDD 4 "Màn kết") */
function titleFor(attempts: Record<string, number | undefined>, completed: string[], leaked: number) {
  const clean = (id: string) => completed.includes(id) && !attempts[id]
  if (clean('ch4.forum')) return TITLES.forum
  if (clean('ch3.conveyor') && clean('ch3.records') && leaked === 0) return TITLES.archive
  if (clean('ch1.markers')) return TITLES.markers
  if (clean('ch2.storm')) return TITLES.storm
  return TITLES.default
}

export function Summary({ def }: ActivityProps) {
  const g = useGame()
  const planted = useCh1((s) => s.planted.length)
  const leaked = useCh3((s) => s.leaked.length)
  const rank = rankOf(g.exp)
  const title = titleFor(g.attemptCounts, g.completedActivities, leaked)
  const gates = SCENE_IDS.filter((s) => s.startsWith('ch'))
  return (
    <DeskFrame def={def}>
      <motion.article
        initial={{ y: 40, rotate: -2, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        className="mx-auto flex w-[min(94vw,52rem)] overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        aria-label="Thẻ Căn Cước Hải Trình"
      >
        <div className="paper paper-grain flex-1 p-6 text-muc">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] text-muc/60 uppercase">Thẻ Căn Cước Hải Trình · Boarding Pass</p>
              <p className="mt-1 font-serif text-3xl font-semibold">{title}</p>
              <p className="text-sm text-muc/60">Hành khách: {g.sessionCode ?? 'Thực tập sinh số hóa'}</p>
            </div>
            <span className="rounded-lg border-[4px] border-trien px-3 font-serif text-5xl font-bold text-trien" aria-label={`Xếp hạng ${rank}`}>
              {rank}
            </span>
          </div>
          <div className="mt-5 flex items-center gap-3 font-serif">
            <span className="text-2xl font-bold">{DIARY_SPAN.from}</span>
            <span className="flex-1 border-t-2 border-dashed border-muc/40 text-center text-base text-muc/60">⛵ {DIARY_SPAN.label}</span>
            <span className="text-4xl font-bold">{DIARY_SPAN.to}</span>
          </div>
          <dl className="mt-5 grid grid-cols-4 gap-3 text-center text-sm">
            <div>
              <dt className="text-muc/60">Cọc mốc</dt>
              <dd className="font-serif text-2xl font-semibold">
                {planted}/{STAKES}
              </dd>
            </div>
            <div>
              <dt className="text-muc/60">Thẻ Di Sản</dt>
              <dd className="font-serif text-2xl font-semibold">
                {g.unlockedCards.length}/{CARD_COUNT}
              </dd>
            </div>
            <div>
              <dt className="text-muc/60">EXP</dt>
              <dd className="font-serif text-2xl font-semibold">{g.exp}</dd>
            </div>
            <div>
              <dt className="text-muc/60">Cổng</dt>
              <dd className="font-serif text-2xl font-semibold">
                {gates.filter((x) => g.completedScenes.includes(x)).length}/4
              </dd>
            </div>
          </dl>
          <ul className="mt-4 flex flex-wrap gap-2">
            {g.badges.map((b) => (
              <li key={b} className="rounded-full bg-trien/10 px-3 py-1 text-xs font-semibold text-trien">
                {BADGES[b]}
              </li>
            ))}
          </ul>
        </div>
        {/* Cuống vé */}
        <div className="relative w-44 border-l-2 border-dashed border-[#8a6a3e] bg-[#e9dcbc] p-4 text-center text-muc">
          <p className="text-xs tracking-widest text-muc/60 uppercase">Mã hải trình</p>
          <div className="mt-2 flex flex-col items-center gap-1">
            {KEY_NUMBERS.map((n) => (
              <span key={n.id} className="glow-number rounded border-2 border-trien px-2 font-serif text-lg font-bold text-trien">
                {n.value}
              </span>
            ))}
          </div>
          {/* Vạch trang trí (không phải mã vạch thật). TODO(ui): mã QR dẫn tới Kho Tư Liệu Thật (GDD 4). */}
          <div className="mt-4 flex h-12 justify-center gap-[2px]" aria-hidden>
            {Array.from({ length: 28 }, (_, i) => (
              <span key={i} className="bg-muc" style={{ width: (i * 7) % 3 === 0 ? 3 : 1 }} />
            ))}
          </div>
        </div>
      </motion.article>
      <div className="mt-6 flex justify-center">
        <button
          className="stamp-btn"
          onClick={() => {
            sfx('stamp')
            game().completeActivity({ activityId: def.id })
          }}
        >
          Nhận thẻ · Viết lời cam kết
        </button>
      </div>
    </DeskFrame>
  )
}

// ---------- Lời cam kết ----------

export function Pledge({ def }: ActivityProps) {
  const [text, setText] = useState('')
  const [bad, setBad] = useState(false)
  const experiment = useGame((s) => s.isExperimentMode)
  const stamp = () => {
    if (!pledgeAllowed(text)) {
      setBad(true)
      return
    }
    sfx('stamp')
    // Chữ tự do có thể chứa thông tin cá nhân: buổi thực nghiệm không lưu (GDD 9: không thu thập thông tin định danh)
    if (!experiment && typeof localStorage !== 'undefined') localStorage.setItem('htk-pledge', text.trim())
    game().completeActivity({ activityId: def.id })
  }
  return (
    <DeskFrame def={def}>
      <section className="paper paper-grain mx-auto max-w-2xl rounded-2xl p-6 text-muc shadow-2xl">
        <label htmlFor="pledge" className="font-serif text-lg font-semibold">
          Trang cuối Sổ Hải Trình
        </label>
        <textarea
          id="pledge"
          maxLength={PLEDGE_MAX}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setBad(false)
          }}
          rows={3}
          className="mt-3 w-full rounded-lg border border-muc/30 bg-white/70 p-3 font-serif text-lg italic"
        />
        <p className="text-right text-sm text-muc/60">
          {text.length}/{PLEDGE_MAX}
        </p>
        {bad && <p className="text-sm text-trien">✗ {def.fail}</p>}
        <p className="mt-2 text-sm text-muc/70">
          {experiment ? 'Lời cam kết chỉ để bạn tự viết cho mình, game không lưu lại.' : 'Lời cam kết được lưu riêng tư trên máy này.'} Đừng ghi tên hay thông tin cá nhân.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={() => game().completeActivity({ activityId: def.id })} className="px-4 text-sm underline">
            Bỏ qua
          </button>
          <button className="stamp-btn" disabled={!text.trim()} onClick={stamp}>
            Đóng dấu cam kết
          </button>
        </div>
      </section>
    </DeskFrame>
  )
}

// ---------- Kho Tư Liệu Thật và Góc Giám Định Sử Học (sau màn kết) ----------

export function ArchiveShelf({ onClose }: { onClose: () => void }) {
  useEffect(() => track('optional_opened', { item: 'archive', skipped: false }), [])
  return (
    <div className="paper paper-grain mx-auto max-w-2xl rounded-2xl p-6 text-muc shadow-2xl">
      <h3 className="font-serif text-2xl font-semibold">Kho Tư Liệu Thật</h3>
      <p className="text-sm text-muc/60">Tư liệu gốc được nhắc tới trong game. Ảnh hiện vật sẽ được bổ sung kèm nguồn.</p>
      <ul className="mt-3 divide-y divide-muc/10">
        {ARCHIVE.map((a) => (
          <li key={a.title} className="flex items-baseline justify-between gap-4 py-2">
            <span className="font-serif font-semibold">{a.title}</span>
            <span className="shrink-0 text-sm text-muc/60">
              {a.kind} · {a.year}
            </span>
          </li>
        ))}
      </ul>
      <button className="mt-4 underline" onClick={onClose}>
        Đóng
      </button>
    </div>
  )
}

/** Gạt thẻ: sự thật lịch sử hay chi tiết hư cấu (GDD 4, học từ Attentat 1942) */
export function Appraisal({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  useEffect(() => track('optional_opened', { item: 'appraisal', skipped: false }), [])
  const item = APPRAISAL[i]
  const choose = (fact: boolean) => {
    if (answer !== null) return
    const ok = fact === item.fact
    sfx(ok ? 'ok' : 'bad')
    setAnswer(fact)
    if (ok) setScore((s) => s + 1)
  }
  return (
    <div className="mx-auto max-w-xl text-center">
      <h3 className="font-serif text-2xl font-semibold text-[#f3ead6]">Góc Giám Định Sử Học</h3>
      {item ? (
        <>
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ y: 30, opacity: 0, rotate: -2 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ x: answer ? 300 : -300, opacity: 0, rotate: answer ? 12 : -12 }}
              className="paper paper-grain holo mt-4 rounded-2xl p-6 text-left text-muc shadow-2xl"
            >
              <p className="font-serif text-xl leading-snug">{item.text}</p>
              {answer !== null && (
                <p className={`mt-3 font-semibold ${answer === item.fact ? 'text-[#2f7a4b]' : 'text-trien'}`}>
                  {answer === item.fact ? '✓ Chính xác.' : '✗ Chưa đúng.'} {item.fact ? 'Sự thật lịch sử' : 'Chi tiết hư cấu'}: {item.why}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 flex justify-center gap-3">
            {answer === null ? (
              <>
                <button className="rounded-full bg-[#2c3e5c] px-5 py-2 font-semibold text-giay" onClick={() => choose(false)}>
                  ← Hư cấu
                </button>
                <button className="stamp-btn" onClick={() => choose(true)}>
                  Sự thật →
                </button>
              </>
            ) : (
              <button
                className="stamp-btn"
                onClick={() => {
                  setAnswer(null)
                  setI(i + 1)
                }}
              >
                Thẻ tiếp
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="paper mt-4 rounded-2xl p-6 font-serif text-xl text-muc">
          Bạn phân biệt đúng {score}/{APPRAISAL.length} thẻ.
        </p>
      )}
      <button className="mt-4 text-[#f3ead6] underline" onClick={onClose}>
        Đóng
      </button>
    </div>
  )
}
