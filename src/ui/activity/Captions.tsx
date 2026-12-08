// Đoạn phim ngắn trên sa bàn: hai dải đen điện ảnh, phụ đề hiện lần lượt, bấm để sang câu tiếp.
// Dùng cho cảnh bàn giao 1951–1954, tháng 4/1975, bản tin 1982–1994 (GDD 4: chỉ xem, không thao tác).
// Phụ đề nằm đúng chỗ khung thoại chân dung, nên khi nhân vật đang nói thì phim dừng và ẩn phụ đề, nói xong mới chạy.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { dialogueOpen, useDialogue } from '../../state/dialogueStore'
import { sfx } from '../../systems/sfx'

/** Chờ hai dải đen trượt vào và lời dẫn (nếu có) kịp mở, rồi phim mới chạy câu đầu (ms) */
const PREROLL_MS = 700

export function Captions({
  lines,
  onLine,
  onDone,
  seal,
  perLineMs = 3600,
}: {
  lines: string[]
  /** Gọi khi một câu hiện ra (cho sa bàn đổi theo: cắm cờ, dựng công trình) */
  onLine?: (i: number) => void
  onDone: () => void
  /** Dấu triện đóng ở cuối phim */
  seal?: string
  perLineMs?: number
}) {
  const [i, setI] = useState(0)
  const [rolling, setRolling] = useState(false)
  const talking = useDialogue(dialogueOpen)
  const done = i >= lines.length
  const playing = rolling && !talking
  useEffect(() => {
    const t = setTimeout(() => setRolling(true), PREROLL_MS)
    return () => clearTimeout(t)
  }, [])
  // Câu hiện ra lần đầu thì sa bàn đổi theo; nhân vật nói chen giữa không làm câu đó chạy lại
  const shown = useRef(-1)
  useEffect(() => {
    if (!playing || done || i <= shown.current) return
    shown.current = i
    onLine?.(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, playing])
  useEffect(() => {
    if (done || !playing) return
    const t = setTimeout(() => setI((x) => x + 1), perLineMs)
    return () => clearTimeout(t)
  }, [i, playing, done, perLineMs])
  useEffect(() => {
    if (done && seal) sfx('stamp')
  }, [done, seal])
  return (
    <div className="absolute inset-0 z-20" onClick={() => playing && !done && setI((x) => x + 1)}>
      <motion.div initial={{ height: 0 }} animate={{ height: '11vh' }} className="absolute inset-x-0 top-0 bg-black" />
      <motion.div initial={{ height: 0 }} animate={{ height: '15vh' }} className="absolute inset-x-0 bottom-0 bg-black" />
      <div className="absolute inset-x-0 bottom-[3vh] flex min-h-[9vh] items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {!done && playing && (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-3xl text-center font-serif text-xl text-[#f3ead6] md:text-2xl"
            >
              {lines[i]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      {done && !talking && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          {seal && (
            <motion.span
              initial={{ scale: 2.4, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: -8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              className="rounded-lg border-[5px] border-trien bg-[#f3ead6]/85 px-6 py-2 font-serif text-3xl font-bold tracking-widest text-trien"
            >
              {seal}
            </motion.span>
          )}
          <button
            className="stamp-btn"
            onClick={(e) => {
              e.stopPropagation()
              onDone()
            }}
          >
            Tiếp tục
          </button>
        </div>
      )}
      {!done && playing && <span className="absolute right-4 bottom-[4vh] text-base text-[#f3ead6]/50">Bấm để xem nhanh</span>}
    </div>
  )
}
