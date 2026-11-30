// Engine đấu trí thẻ bài dùng chung (GDD 4: Chương 2C bác 4 tin đồn, Chương 4C Diễn đàn Luật Biển 5 vòng).
// Mỗi vòng: một luận điệu, 3 thẻ gắn nhãn "Căn cứ lịch sử" / "Căn cứ pháp lý", đồng hồ 30 giây.
// Sai: hiện giải thích ngắn rồi chọn lại (không thua). Đứng yên 10 giây: gợi ý (useIdleHint ở nơi gọi).
// Component chỉ hiển thị và báo kết quả lên qua callback; ghi log là việc của chapters/.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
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
    <p className={`font-semibold tabular-nums ${left <= 10 ? 'text-[#ffb4a8]' : ''}`} aria-live="polite">
      ⏱ {left}s
    </p>
  )
}

export interface DebateProps {
  rounds: DebateRound[]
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

export function Debate({ rounds, timeLimitSec, hintLevel, revealAnswer, onAnswer, onTimeout, onRoundWon, onFinish }: DebateProps) {
  const [round, setRound] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [why, setWhy] = useState<string | null>(null)
  const [won, setWon] = useState(false)
  /** Đổi mỗi khi bắt đầu một lượt chọn mới (sang vòng, chọn sai, hết giờ) để đồng hồ đếm lại */
  const [turn, setTurn] = useState(0)
  const r = rounds[round]

  const timeout = () => {
    onTimeout(round)
    setWhy('Hết giờ. Đọc lại luận điệu và chọn thẻ có căn cứ phù hợp.')
    setTurn((t) => t + 1)
  }

  const pick = (o: DebateOption) => {
    if (won || wrong.includes(o.id)) return
    onAnswer(round, o)
    if (o.correct) {
      sfx('stamp')
      setWon(true)
      setWhy(null)
      onRoundWon(round)
    } else {
      sfx('bad')
      setWrong((w) => [...w, o.id])
      setWhy(o.why ?? null)
      setTurn((t) => t + 1)
    }
  }

  const next = () => {
    if (round + 1 >= rounds.length) return onFinish()
    setRound(round + 1)
    setWrong([])
    setWhy(null)
    setWon(false)
    setTurn((t) => t + 1)
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pb-8">
      <div className="flex items-center justify-between text-giay">
        <p className="font-serif">
          Vòng {round + 1}/{rounds.length}
        </p>
        {timeLimitSec !== null && !won && <RoundTimer key={turn} seconds={timeLimitSec} onExpire={timeout} />}
      </div>
      <motion.blockquote
        key={round}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 rounded-xl border-l-8 border-[#6b6b6b] bg-white/95 p-4 text-lg font-semibold text-[#1d1d1f] shadow-lg"
      >
        <span className="block text-sm font-normal text-black/50">Đại diện phản biện</span>"{r.claim}"
      </motion.blockquote>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {r.options.map((o) => {
          const isWrong = wrong.includes(o.id)
          const highlight = !won && (revealAnswer || hintLevel === 2) && o.correct
          const isWin = won && o.correct
          return (
            <button
              key={o.id}
              onClick={() => pick(o)}
              disabled={isWrong || won}
              className={`paper rounded-xl border-2 p-4 text-left text-muc shadow-lg transition hover:-translate-y-1 disabled:hover:translate-y-0 ${
                isWin ? 'border-[#2f7a4b]' : isWrong ? 'border-trien opacity-50' : highlight ? 'border-[#ffd36b] ring-4 ring-[#ffd36b]/50' : 'border-transparent'
              }`}
            >
              <span className="text-xs font-semibold tracking-wide text-trien uppercase">{BASIS_LABEL[o.basis]}</span>
              <span className="mt-1 block leading-snug">{o.text}</span>
              {isWrong && <span className="mt-2 block text-sm font-semibold text-trien">✗ Chưa bác được</span>}
              {isWin && <span className="mt-2 block text-sm font-semibold text-[#2f7a4b]">✓ Bác bỏ thành công</span>}
            </button>
          )
        })}
      </div>

      <AnimatePresence>
        {why && !won && (
          <motion.p
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, 0] }}
            className="paper mt-4 rounded-lg border-l-4 border-trien px-4 py-2 text-muc"
            role="alert"
          >
            {why}
          </motion.p>
        )}
      </AnimatePresence>

      {won && (
        <div className="mt-5 flex justify-end">
          <button onClick={next} className="rounded-full bg-trien px-6 py-2 font-semibold text-giay shadow hover:brightness-110">
            {round + 1 >= rounds.length ? 'Kết thúc phiên đối đáp' : 'Vòng tiếp theo'}
          </button>
        </div>
      )}
    </div>
  )
}
