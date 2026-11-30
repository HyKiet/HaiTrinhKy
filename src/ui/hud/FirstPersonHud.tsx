// Giao diện của khoảnh khắc góc nhìn thứ nhất: hướng dẫn ngắn lúc vào, trang ghi chép hiện vật (ghi vào Sổ để mở Thẻ Di Sản),
// danh sách việc cần làm, thông báo, lời nhắc phím E cho người dùng bàn phím.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useFp } from '../../state/fpStore'
import { sfx } from '../../systems/sfx'

/** ?cinematic: ẩn hướng dẫn (chụp ảnh, quay video giới thiệu). */
const cinematic = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cinematic')

function NotePage() {
  const note = useFp((s) => s.note)
  const openNote = useFp((s) => s.openNote)
  const showToast = useFp((s) => s.showToast)
  if (!note) return null
  const recordable = note.onRecord !== undefined
  const owned = !!note.recorded
  const record = () => {
    if (recordable && !owned) {
      sfx('paper')
      note.onRecord?.()
      showToast(`Đã ghi vào Sổ Hải Trình: ${note.title}`)
    }
    openNote(null)
  }
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-black/35 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.section
        className="paper w-full max-w-lg rounded-xl p-6 text-muc shadow-2xl"
        initial={{ y: 24, rotate: -1 }}
        animate={{ y: 0, rotate: 0 }}
      >
        <p className="font-serif text-sm text-muc/60">Ghi chép tại chỗ{note.source ? ` · ${note.source}` : ''}</p>
        <h2 className="mt-1 font-serif text-2xl font-semibold">{note.title}</h2>
        <p className="mt-3 leading-relaxed">{note.text}</p>
        {recordable && !owned && (
          <p className="mt-4 rounded-md bg-trien/10 px-3 py-2 text-sm">Ghi hiện vật này vào Sổ Hải Trình để mở Thẻ Di Sản.</p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          {recordable && !owned ? (
            <button
              onClick={record}
              className="rounded-full bg-trien px-5 py-2 font-semibold text-giay shadow transition hover:brightness-110"
            >
              Ghi vào Sổ Hải Trình
            </button>
          ) : (
            <button onClick={record} className="rounded-full border border-muc/30 px-5 py-2 font-semibold transition hover:bg-muc/5">
              {owned ? 'Đã có trong Sổ · Đóng' : 'Đóng'}
            </button>
          )}
        </div>
      </motion.section>
    </motion.div>
  )
}

export function FirstPersonHud() {
  const { prompt, toast, tasks, hintSeen, note } = useFp()
  const dismissHint = useFp((s) => s.dismissHint)
  // Thông báo tự ẩn sau 6 giây: ghi nhớ id đã ẩn, thông báo mới (id khác) lại hiện
  const [hiddenId, setHiddenId] = useState<number | null>(null)
  const visibleToast = toast && toast.id !== hiddenId ? toast : null

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setHiddenId(toast.id), 6000)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <>
      {prompt && !note && (
        <div className="pointer-events-none absolute top-[58%] left-1/2 hidden -translate-x-1/2 md:block">
          <div className="paper flex items-center gap-2 rounded-full px-4 py-1.5 text-muc shadow-lg">
            <kbd className="rounded bg-trien px-2 py-0.5 text-sm font-semibold text-giay">E</kbd>
            <span className="font-semibold">{prompt}</span>
          </div>
        </div>
      )}

      {tasks && (
        <ul
          className="paper pointer-events-none absolute top-20 right-4 w-72 space-y-1 rounded-lg px-4 py-3 text-muc shadow-lg"
          aria-label="Việc cần làm"
        >
          {tasks.map((t) => (
            <li key={t.label} className={`flex items-center gap-2 text-[15px] ${t.done ? 'text-muc/45 line-through' : ''}`}>
              <span
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-sm border text-[11px] ${t.done ? 'border-[#2f7a4b] bg-[#2f7a4b] text-white' : 'border-muc/40'}`}
              >
                {t.done ? '✓' : ''}
              </span>
              <span className="flex-1">{t.label}</span>
              {t.progress && <span className="font-semibold tabular-nums">{t.progress}</span>}
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {visibleToast && !note && (hintSeen || cinematic) && (
          <motion.div
            key={visibleToast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="paper pointer-events-none absolute bottom-20 left-1/2 max-w-xl -translate-x-1/2 rounded-lg px-5 py-3 text-center text-muc shadow-xl"
          >
            {visibleToast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {!hintSeen && !cinematic && !note && (
        <div className="paper absolute bottom-20 left-1/2 w-[min(92vw,30rem)] -translate-x-1/2 rounded-xl px-5 py-4 text-muc shadow-2xl">
          <p className="font-serif text-lg font-semibold">Đặt chân lên đảo Hoàng Sa</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li>Kéo chuột (hoặc kéo ngón tay) để nhìn quanh.</li>
            <li>Bấm vào mặt đất để đi tới đó. Bấm vào biểu tượng để đi tới và làm việc.</li>
            <li>Quen bàn phím: W A S D để đi, Shift chạy, E tương tác.</li>
          </ul>
          <button onClick={dismissHint} className="mt-3 rounded-full bg-trien px-4 py-1.5 text-sm font-semibold text-giay">
            Đã hiểu
          </button>
        </div>
      )}

      <AnimatePresence>{note && <NotePage />}</AnimatePresence>
    </>
  )
}
