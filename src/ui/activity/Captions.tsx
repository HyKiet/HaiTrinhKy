// Đoạn phim ngắn trên sa bàn: hai dải đen điện ảnh, phụ đề hiện lần lượt, bấm để sang câu tiếp.
// Dùng cho cảnh bàn giao 1951–1954, tháng 4/1975, bản tin 1982–1994 (GDD 4: chỉ xem, không thao tác).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { sfx } from '../../systems/sfx'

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
  const done = i >= lines.length
  useEffect(() => {
    if (done) return
    onLine?.(i)
    const t = setTimeout(() => setI((x) => x + 1), perLineMs)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])
  useEffect(() => {
    if (done && seal) sfx('stamp')
  }, [done, seal])
  return (
    <div className="absolute inset-0 z-20" onClick={() => !done && setI((x) => x + 1)}>
      <motion.div initial={{ height: 0 }} animate={{ height: '11vh' }} className="absolute inset-x-0 top-0 bg-black" />
      <motion.div initial={{ height: 0 }} animate={{ height: '15vh' }} className="absolute inset-x-0 bottom-0 bg-black" />
      <div className="absolute inset-x-0 bottom-[3vh] flex min-h-[9vh] items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {!done && (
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
      {done && (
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
      {!done && <span className="absolute right-4 bottom-[4vh] text-xs text-[#f3ead6]/50">Bấm để xem nhanh</span>}
    </div>
  )
}
