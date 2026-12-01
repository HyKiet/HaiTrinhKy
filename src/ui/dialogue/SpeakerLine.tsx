// Một lượt thoại gắn trong bảng hoạt động: chân dung nhỏ + tên + lời (GDD 3 vòng lặp (4)).
// OpeningLine: lời dẫn mở đầu hoạt động do NPC của màn nói; vừa làm sai thì chân dung chuyển lo lắng vài giây
// rồi về lại (GDD 3 (4): "phản hồi trực tiếp mọi thao tác"). Chữ báo sai vẫn hiện ở FailNote như cũ.
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { ActivityDef } from '../../contracts/activity'
import type { DialogueLine, Expression } from '../../contracts/dialogue'
import { characterDef } from '../../content/characters'
import { openingLine } from '../../content/dialogues'
import { useGame } from '../../state/gameStore'
import { Portrait } from './Portrait'

/** Chân dung giữ vẻ lo lắng bao lâu sau một lần sai (ms) */
const WORRY_MS = 4000

export function SpeakerLine({ line, large }: { line: DialogueLine; large?: boolean }) {
  const c = characterDef(line.speaker)
  const text = <p className={`font-serif leading-snug ${large ? 'text-lg' : ''}`}>{line.text}</p>
  if (!c) return <div className="mt-1 mb-2 border-l-2 border-muc/20 pl-3 italic">{text}</div>
  return (
    <div className="mt-1 mb-2 flex items-start gap-3">
      <Portrait speaker={line.speaker} expr={line.expr} size="sm" />
      <div className="min-w-0">
        <p className="text-sm font-semibold" style={{ color: c.accent }}>
          {c.name}
          {c.fictional && <span className="ml-1 font-normal text-muc/50">(nhân vật hư cấu)</span>}
        </p>
        {text}
      </div>
    </div>
  )
}

export function OpeningLine({ def, large }: { def: ActivityDef; large?: boolean }) {
  const line = openingLine(def)
  const fails = useGame((s) => s.attemptCounts[def.id] ?? 0)
  const worried = useWorriedAfterFail(fails)
  const reduce = useReducedMotion()
  if (!line) return null
  const canWorry = characterDef(line.speaker)?.expressions.includes('worried')
  const expr: Expression = worried && canWorry ? 'worried' : (line.expr ?? 'calm')
  return (
    <motion.div key={`${fails}`} animate={worried && !reduce ? { x: [0, -5, 5, -3, 0] } : undefined} transition={{ duration: 0.35 }}>
      <SpeakerLine line={{ ...line, expr }} large={large} />
    </motion.div>
  )
}

/** true trong WORRY_MS sau mỗi lần số lần sai tăng lên */
function useWorriedAfterFail(fails: number) {
  const [seen, setSeen] = useState(fails)
  const [worried, setWorried] = useState(false)
  // Đổi state theo prop ngay trong render (mẫu "lưu giá trị trước" của React), không cần effect
  if (fails !== seen) {
    setSeen(fails)
    setWorried(fails > seen)
  }
  useEffect(() => {
    if (!worried) return
    // Sai thêm lần nữa trong lúc đang lo: seen đổi, đếm lại từ đầu
    const t = setTimeout(() => setWorried(false), WORRY_MS)
    return () => clearTimeout(t)
  }, [worried, seen])
  return worried
}
