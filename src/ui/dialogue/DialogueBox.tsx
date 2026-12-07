// Khung thoại giấy dó ở cạnh dưới màn hình, chân dung NPC 2D nhô lên mép trên (GDD 3 vòng lặp (4), GDD 7, GDD 12).
// Đọc hàng đợi trong state/dialogueStore; chapters/ gọi say() để NPC nói. Chữ hiện dần; chuột trái hoặc Space:
// đang chạy chữ thì hiện hết câu, hết câu thì sang lượt tiếp (GDD 6). Không phủ tối cả màn hình nên không chặn
// thao tác khác. Người chơi bật giảm chuyển động thì chữ hiện ngay. Lượt nào có file giọng AI (content/voices.ts)
// thì NPC đọc thành tiếng; sang lượt hoặc bỏ qua thì giọng dừng ngay.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { DialogueLine } from '../../contracts/dialogue'
import { characterDef, NARRATOR } from '../../content/characters'
import { currentLine, useDialogue } from '../../state/dialogueStore'
import { sfx } from '../../systems/sfx'
import { playVoice } from '../../systems/voice'
import { Portrait } from './Portrait'

/** Tốc độ chữ hiện dần (ký tự / giây) */
const CHARS_PER_SEC = 45

/**
 * Phím Space / Enter vừa dùng để sang lượt: nuốt luôn lần nhả phím. Nếu không, nút đang giữ focus (ví dụ "Đóng dấu
 * DUYỆT" vừa bấm) sẽ tự kích hoạt khi nhả Space, kể cả khi khung thoại vừa đóng ở lượt cuối.
 */
let swallowKeyUp: string | null = null

export function DialogueBox() {
  const line = useDialogue(currentLine)
  const index = useDialogue((s) => s.index)
  const total = useDialogue((s) => s.queue.length)
  useEffect(() => {
    const onUp = (e: KeyboardEvent) => {
      if (e.code !== swallowKeyUp) return
      swallowKeyUp = null
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    addEventListener('keyup', onUp, { capture: true })
    return () => removeEventListener('keyup', onUp, { capture: true })
  }, [])
  return (
    <AnimatePresence>
      {line && <Turn key={`${index}|${line.speaker}|${line.text}`} line={line} index={index} total={total} />}
    </AnimatePresence>
  )
}

function Turn({ line, index, total }: { line: DialogueLine; index: number; total: number }) {
  const reduce = useReducedMotion()
  const full = line.text.length
  const [shown, setShown] = useState(reduce ? full : 0)
  const typing = shown < full
  const narrator = line.speaker === 'narrator'
  const c = narrator ? NARRATOR : characterDef(line.speaker)
  const right = !!c?.right

  // Mỗi lượt mới nói một lần (Turn được dựng lại theo key khi sang lượt); rời lượt thì im
  useEffect(
    () => playVoice(line),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- line không đổi trong suốt một lượt
    [],
  )

  // Số chữ hiện tính theo thời gian đã trôi, không theo số nhịp hẹn giờ: máy yếu hay tab bị hãm hẹn giờ vẫn đúng tốc độ
  useEffect(() => {
    if (!typing) return
    const start = performance.now()
    const from = shown
    const t = setInterval(() => {
      const n = Math.min(full, from + Math.floor(((performance.now() - start) * CHARS_PER_SEC) / 1000))
      setShown((x) => Math.max(x, n))
    }, 1000 / CHARS_PER_SEC)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy lại khi bắt đầu / thôi gõ
  }, [typing, full])

  const advance = () => {
    if (typing) return setShown(full)
    sfx('paper', { volume: 0.35 })
    useDialogue.getState().next()
  }

  // Space / Enter sang lượt: bắt ở pha capture để không lọt xuống thao tác đang dùng Space (máy phát 2B)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'Enter') return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      e.preventDefault()
      e.stopImmediatePropagation()
      swallowKeyUp = e.code
      if (!e.repeat) advance()
    }
    addEventListener('keydown', onKey, { capture: true })
    return () => removeEventListener('keydown', onKey, { capture: true })
  })

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12, transition: { duration: 0.15 } }}
      onClick={advance}
      role="log"
      aria-live="polite"
      className="paper paper-grain pointer-events-auto absolute bottom-4 left-1/2 z-[45] w-[min(94vw,52rem)] -translate-x-1/2 cursor-pointer rounded-2xl border-2 border-muc/25 p-4 text-muc shadow-2xl select-none"
    >
      {c && (
        <div className={`absolute -top-20 ${right ? 'right-5' : 'left-5'}`}>
          <Portrait speaker={line.speaker} expr={line.expr} flip={right} />
        </div>
      )}
      <div className={c ? (right ? 'pr-40' : 'pl-40') : ''}>
        {c ? (
          <p className="font-serif text-base font-semibold" style={{ color: c.accent }}>
            {c.name}
            <span className="ml-2 text-sm font-normal text-muc/55">
              {c.title}
              {c.fictional && ' · nhân vật hư cấu'}
            </span>
          </p>
        ) : (
          <p className="font-serif text-sm text-muc/55">Sổ Hải Trình</p>
        )}
        <p className={`mt-1 min-h-[3.5rem] font-serif text-lg leading-snug ${narrator ? 'italic' : ''}`}>
          {line.text.slice(0, shown)}
          <span className="opacity-0">{line.text.slice(shown)}</span>
        </p>
      </div>
      <div className="mt-2 flex items-center justify-between text-sm text-muc/60">
        <button
          className="rounded-full border border-muc/25 px-3 py-0.5 hover:bg-muc/5"
          onClick={(e) => {
            e.stopPropagation()
            useDialogue.getState().skip()
          }}
        >
          Bỏ qua
        </button>
        <span className="flex items-center gap-2">
          {total > 1 && (
            <span className="tabular-nums">
              {index + 1}/{total}
            </span>
          )}
          <span className={typing ? 'opacity-40' : 'font-semibold text-trien'}>
            {index + 1 < total ? 'Tiếp' : 'Đóng'} ▸ <kbd className="rounded border border-muc/30 px-1 text-xs">Space</kbd>
          </span>
        </span>
      </div>
    </motion.section>
  )
}
