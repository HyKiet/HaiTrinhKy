// Giao diện của khoảnh khắc cận cảnh 3/4 (ADR-0002): hướng dẫn ngắn lúc vào, trang ghi chép hiện vật (ghi vào Sổ để
// mở Thẻ Di Sản), danh sách việc cần làm, thông báo.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useCloseup } from '../../state/closeupStore'
import { sfx } from '../../systems/sfx'
import { thirdPersonEnabled } from '../../systems/cameraMode'

/** Bản thử góc thứ ba (?camera=tpp, GDD 14): bảng hướng dẫn đổi theo cách đi lại */
const TPP = thirdPersonEnabled()

/** ?cinematic: ẩn hướng dẫn (chụp ảnh, quay video giới thiệu). */
const cinematic = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cinematic')

function NotePage() {
  const note = useCloseup((s) => s.note)
  const openNote = useCloseup((s) => s.openNote)
  const showToast = useCloseup((s) => s.showToast)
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
    // Trang ghi chép nằm bên phải, không phủ tối: hiện vật vừa dựng vẫn thấy ở nửa trái màn hình (cảnh tự lệch máy quay)
    <motion.div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-end p-4 pt-24 md:pr-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.section className="paper pointer-events-auto w-full max-w-md rounded-xl p-6 text-muc shadow-2xl" initial={{ x: 40, rotate: 1 }} animate={{ x: 0, rotate: 0 }}>
        <p className="font-serif text-sm text-muc/60">Ghi chép tại chỗ{note.source ? ` · ${note.source}` : ''}</p>
        <h2 className="mt-1 font-serif text-2xl font-semibold">{note.title}</h2>
        <p className="mt-3 leading-relaxed">{note.text}</p>
        {recordable && !owned && <p className="mt-4 rounded-md bg-trien/10 px-3 py-2 text-sm">Ghi hiện vật này vào Sổ Hải Trình để mở Thẻ Di Sản.</p>}
        <div className="mt-5 flex justify-end gap-2">
          {recordable && !owned ? (
            <button onClick={record} className="stamp-btn">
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

export function CloseupHud() {
  const { toast, tasks, hintSeen, note } = useCloseup()
  const dismissHint = useCloseup((s) => s.dismissHint)
  // Thông báo tự ẩn sau 6 giây: ghi nhớ id đã ẩn, thông báo mới (id khác) lại hiện. Thông báo có sẵn từ cảnh cận cảnh
  // trước (ví dụ "Đủ cây quanh miếu" của 1B) thì coi như đã ẩn, không hiện lại khi vào cảnh sau (2B).
  const [hiddenId, setHiddenId] = useState<number | null>(() => useCloseup.getState().toast?.id ?? null)
  const visibleToast = toast && toast.id !== hiddenId ? toast : null

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setHiddenId(toast.id), 6000)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <>
      {tasks && !note && (
        <ul className="paper pointer-events-none absolute top-20 right-4 z-20 w-72 space-y-1 rounded-lg px-4 py-3 text-muc shadow-lg" aria-label="Việc cần làm">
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
            className="paper pointer-events-none absolute top-36 left-1/2 z-20 max-w-xl -translate-x-1/2 rounded-lg px-5 py-3 text-center text-muc shadow-xl"
            role="status"
          >
            {visibleToast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {!hintSeen && !cinematic && !note && (
        <div className="paper absolute top-36 left-4 z-20 w-[min(92vw,24rem)] rounded-xl px-5 py-4 text-muc shadow-2xl">
          <p className="font-serif text-lg font-semibold">Cận cảnh hiện trường</p>
          <ul className="mt-2 space-y-1 text-[15px]">
            {TPP ? (
              <>
                <li>Nhấp mặt đất để đi tới; nhấp vòng sáng thì nhân vật tự đi tới và làm.</li>
                <li>W A S D để đi, E để làm việc ở chỗ gần nhất. Kéo chuột phải để xoay, cuộn chuột để gần / xa.</li>
              </>
            ) : (
              <>
                <li>Nhấp vào vòng sáng hoặc nhãn giấy để làm việc.</li>
                <li>Kéo chuột phải (hoặc Q / E) để xoay quanh, cuộn chuột (hoặc + / −) để phóng to.</li>
              </>
            )}
            <li>Chuột trái hoặc Space để sang lượt thoại.</li>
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
