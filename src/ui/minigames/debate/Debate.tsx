// Bàn đấu thẻ bài dùng chung (GDD 4: Chương 2C bác 4 tin đồn, Chương 4C Diễn đàn Luật Biển 5 vòng; học từ Ace Attorney).
// Trên: luận điệu trong bong bóng thoại của bên phản biện. Dưới: các thẻ trong tay xòe ra.
// Đúng: thẻ đập xuống bàn, màn hình rung, dấu "BÁC BỎ" (Game Juice, GDD 7). Sai: thẻ rung, giải thích ngắn, chọn lại (GDD 5).
// Component chỉ hiển thị và báo kết quả qua callback; log và EXP ở chapters/.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cardDef } from '../../../content/cards'
import { characterDef } from '../../../content/characters'
import { dialogueOpen, useDialogue } from '../../../state/dialogueStore'
import { useGame } from '../../../state/gameStore'
import { Portrait } from '../../dialogue/Portrait'
import type { DebateOption, DebateRound } from '../../../contracts/debate'
import type { HintLevel } from '../../../systems/assist'
import { sfx } from '../../../systems/sfx'

const BASIS_LABEL = { history: 'Căn cứ lịch sử', legal: 'Căn cứ pháp lý' } as const

/** Đồng hồ một lượt chọn. Gắn key mới mỗi lượt để đếm lại từ đầu. */
function RoundTimer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(seconds)
  const expire = useRef(onExpire)
  useEffect(() => {
    expire.current = onExpire
  })
  useEffect(() => {
    const t = setInterval(
      () =>
        setLeft((x) => {
          if (x <= 1) {
            clearInterval(t)
            setTimeout(() => expire.current(), 0)
            return 0
          }
          return x - 1
        }),
      1000,
    )
    return () => clearInterval(t)
  }, [])
  return (
    <span
      className={`rounded-full px-3 py-1 font-semibold tabular-nums ${left <= 10 ? 'bg-trien text-giay' : 'bg-black/40 text-[#f3ead6]'}`}
      aria-live="polite"
    >
      ⏱ {left}s
    </span>
  )
}

/** Rung cả màn hình một nhịp (tắt khi người dùng chọn giảm chuyển động) */
function shakeScreen() {
  const root = document.getElementById('root')
  if (!root) return
  root.classList.remove('shake')
  void root.offsetWidth
  root.classList.add('shake')
  setTimeout(() => root.classList.remove('shake'), 400)
}

export interface DebateProps {
  rounds: DebateRound[]
  /** Tên bên phản biện (không gắn tên quốc gia, GDD 2) */
  speaker?: string
  /** null = không giới hạn (Chế độ Thư thả tắt mọi đồng hồ đếm ngược, GDD 5) */
  timeLimitSec: number | null
  /** Cấp gợi ý hiện tại; cấp 2 làm nổi thẻ đúng (GDD 5: gợi ý cấp 2 chỉ thẳng vào vật cần tương tác) */
  hintLevel: HintLevel
  /** Auto-resolve: làm nổi đáp án đúng để người chơi bước tiếp (GDD 5) */
  revealAnswer: boolean
  onAnswer: (round: number, option: DebateOption) => void
  onTimeout: (round: number) => void
  onRoundWon: (round: number) => void
  onFinish: () => void
}

/** Chỉ xem các thẻ đã mở, giữ nguyên bộ lựa chọn và quy tắc gợi ý. */
function ForumCast({ won, wrong, speaker }: { won: boolean; wrong: boolean; speaker: string }) {
  const owned = useGame((s) => s.unlockedCards)
  return (
    <>
      <aside className="field-page forum-page">
        <h2>Sổ Hải Trình</h2>
        <p>Thẻ Di Sản · {owned.length}</p>
        {owned.slice(-2).map((id) => (
          <div key={id}>
            <img width="48" height="48" alt="" src={`${import.meta.env.BASE_URL}ui/the/the-${id}.webp`} />
            {cardDef(id).title}
          </div>
        ))}
      </aside>
      <div className="delegate delegate-player">
        <Portrait speaker="khaoSatVien" expr={won ? 'proud' : wrong ? 'worried' : 'calm'} />
        <strong>{characterDef('khaoSatVien')?.name}</strong>
      </div>
      <div className="delegate delegate-rival">
        <Portrait speaker="phanBien" flip expr={won ? 'flustered' : 'calm'} />
        <strong>{speaker}</strong>
      </div>
    </>
  )
}

/** Bàn đối đáp với bộ thẻ, thời gian và phản hồi theo từng chương. */
export function Debate({
  rounds,
  speaker = 'Đại diện phản biện',
  timeLimitSec,
  hintLevel,
  revealAnswer,
  onAnswer,
  onTimeout,
  onRoundWon,
  onFinish,
}: DebateProps) {
  const talking = useDialogue(dialogueOpen)
  const forum = useGame((s) => s.currentActivity === 'ch4.forum')
  const [round, setRound] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [why, setWhy] = useState<{ text: string; id: number } | null>(null)
  const [won, setWon] = useState<DebateOption | null>(null)
  const [turn, setTurn] = useState(0)
  const r = rounds[round]

  const timeout = () => {
    sfx('bad')
    onTimeout(round)
    setWhy({ text: 'Hết giờ. Đọc lại luận điệu và chọn thẻ có căn cứ phù hợp.', id: Date.now() })
    setTurn((t) => t + 1)
  }

  const pick = (o: DebateOption) => {
    if (won || wrong.includes(o.id)) return
    onAnswer(round, o)
    if (o.correct || o.weak) {
      sfx('card')
      setTimeout(() => {
        sfx('stamp')
        shakeScreen()
      }, 260)
      setWon(o)
      setWhy(o.weak && o.why ? { text: o.why, id: Date.now() } : null)
      onRoundWon(round)
    } else {
      sfx('bad')
      setWrong((w) => [...w, o.id])
      setWhy({ text: o.why ?? 'Thẻ này chưa trúng điểm yếu của luận điệu.', id: Date.now() })
      setTurn((t) => t + 1)
    }
  }

  const next = () => {
    if (round + 1 >= rounds.length) return onFinish()
    sfx('paper')
    setRound(round + 1)
    setWrong([])
    setWhy(null)
    setWon(null)
    setTurn((t) => t + 1)
  }

  const n = r.options.length
  return (
    <div
      data-forum={forum}
      data-speaking={talking}
      data-won={!!won}
      data-wrong={!!why}
      className="debate-board absolute inset-0 z-20 flex flex-col justify-between overflow-y-auto pb-4"
    >
      {forum && <ForumCast won={!!won} wrong={!!why} speaker={speaker} />}
      {/* Bên phản biện */}
      <div className="argument pointer-events-auto mx-auto w-[min(94vw,46rem)]">
        <div className="round-line mb-2 flex items-center justify-between text-[#f3ead6]">
          <span className="rounded-full bg-black/40 px-3 py-1 font-serif text-sm">
            Vòng {round + 1}/{rounds.length}
            {forum && (
              <span className="zone-progress" aria-hidden>
                {rounds.map((item, i) => (
                  <i key={item.claim} data-lit={i < round + Number(!!won)} />
                ))}
              </span>
            )}
          </span>
          {timeLimitSec !== null && !won && <RoundTimer key={turn} seconds={timeLimitSec} onExpire={timeout} />}
        </div>
        <motion.blockquote
          key={round}
          initial={{ opacity: 0, y: -12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="debate-claim relative"
        >
          <span className="font-serif italic text-[#f4cb92]">{speaker}</span>
          <span className="mt-1 block font-serif text-xl leading-snug">"{r.claim}"</span>
          <span className="absolute -bottom-2 left-10 h-4 w-4 rotate-45 bg-[#1f2229]/92" />
          <AnimatePresence>
            {won && (
              <motion.span
                initial={{ scale: 2.6, opacity: 0, rotate: -24 }}
                animate={{ scale: 1, opacity: 1, rotate: -10 }}
                transition={{ type: 'spring', stiffness: 320, damping: 15, delay: 0.25 }}
                className="ui-seal absolute -top-7 right-2 bg-giay"
              >
                BÁC BỎ
              </motion.span>
            )}
          </AnimatePresence>
        </motion.blockquote>
      </div>

      {/* Thẻ vừa đập xuống bàn và lời đáp */}
      <div className="response pointer-events-auto mx-auto flex w-[min(94vw,46rem)] flex-col items-center gap-3">
        <AnimatePresence>
          {won && (
            <motion.div
              key={`won-${round}`}
              initial={{ y: 220, scale: 1.25, rotate: 4, opacity: 0.6 }}
              animate={{ y: 0, scale: 1, rotate: -1.5, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className="paper paper-grain w-full border-2 border-[#166250] p-4 text-muc"
            >
              <span className="text-base font-semibold tracking-wide text-[#166250] uppercase">✓ {won.tag ?? BASIS_LABEL[won.basis]}</span>
              <p className="mt-1 leading-snug">{won.text}</p>
              {r.reply && (
                <div className="mt-2 flex items-center gap-4 border-t border-muc/15 pt-2 font-serif italic">
                  <p>{r.reply}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {why && (
            <motion.p
              key={why.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x: [0, -6, 6, 0] }}
              exit={{ opacity: 0 }}
              className="paper w-full rounded-lg border-l-4 border-trien px-4 py-2 text-muc"
              role="alert"
            >
              ✗ {why.text}
            </motion.p>
          )}
        </AnimatePresence>
        {won && (
          <button onClick={next} className="stamp-btn">
            {round + 1 >= rounds.length ? 'Kết thúc phiên đối đáp' : 'Vòng tiếp theo'}
          </button>
        )}
      </div>

      {/* Thẻ trong tay */}
      {!won && (
        <div className="pointer-events-auto flex justify-center gap-3 px-4" aria-label="Thẻ trong tay">
          {r.options.map((o, i) => {
            const isWrong = wrong.includes(o.id)
            const glow = (revealAnswer || hintLevel === 2) && (o.correct || o.weak)
            const tilt = (i - (n - 1) / 2) * 1.5
            return (
              <motion.button
                key={`${round}-${o.id}`}
                initial={{ y: 160, rotate: 0, opacity: 0 }}
                animate={
                  isWrong ? { y: 0, rotate: 0, opacity: 1, x: [0, -10, 10, -6, 0] } : { y: Math.abs(tilt) * 1.6, rotate: tilt, opacity: 1 }
                }
                whileHover={isWrong ? undefined : { y: -6, rotate: 0, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.05 }}
                onClick={() => pick(o)}
                disabled={isWrong}
                className={`paper paper-grain holo w-[min(30vw,18rem)] border-2 p-3 text-left text-muc shadow-2xl ${
                  glow ? 'border-[#ffd36b] ring-4 ring-[#ffd36b]/60' : 'border-[#8a6a3e]/40'
                }`}
              >
                <span className="text-xs font-semibold tracking-wide text-trien uppercase">{o.tag ?? BASIS_LABEL[o.basis]}</span>
                <span className="mt-1 block text-base leading-snug">{o.text}</span>
                {isWrong && <span className="mt-2 block text-sm font-semibold text-trien">✗ Chưa bác được</span>}
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}
