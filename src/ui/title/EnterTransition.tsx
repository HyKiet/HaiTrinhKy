// Chuyển cảnh từ màn hình vào game sang Phòng Lưu trữ (ADR-0003, GDD 7 bảng màu Mở đầu: nâu tối, vàng đèn, bụi lơ lửng).
// Bìa Sổ Hải Trình đã mở (TitleScreen lật bìa), trang sổ phát sáng; ánh vàng tràn ra cả màn hình, những đốm mực vàng
// bay khỏi trang; ánh sáng tắt dần vào bóng tối và hiện tên màn như mở đầu một bộ phim. Hết thì gọi onDone.
// Bấm chuột / Space / Enter / Esc: bỏ qua ngay. Người chơi bật giảm chuyển động thì TitleScreen không dựng lớp này.
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'
import { TITLE } from '../../content/title'
import { sfx } from '../../systems/sfx'

/** Mốc thời gian của chuyển cảnh (giây, tính từ lúc bấm vào game) */
const ENTER_TIMELINE = {
  /** Bìa lật xong, trang sổ bắt đầu sáng */
  glow: 0.55,
  /** Ánh vàng phủ kín màn hình */
  flood: 1.35,
  /** Đã tối hẳn */
  dark: 1.85,
  /** Tên màn hiện rõ */
  card: 2.25,
  /** Kết thúc, vào game */
  done: 3.4,
} as const

const SPECKS = 26

/** Số giả ngẫu nhiên ổn định theo chỉ số (không đổi giữa các lần render) */
const rnd = (i: number, n: number) => {
  const x = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return x - Math.floor(x)
}

export function EnterTransition({
  origin,
  years,
  title,
  onDone,
}: {
  /** Tâm trang sổ trên màn hình (px): ánh sáng tràn ra từ đây */
  origin: { x: number; y: number }
  years: string
  title: string
  onDone: () => void
}) {
  const T = ENTER_TIMELINE
  const finished = useRef(false)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])
  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    done.current()
  }, [])

  useEffect(() => {
    const glow = setTimeout(() => sfx('gear', { rate: 0.6, volume: 0.5 }), T.glow * 1000)
    const end = setTimeout(finish, T.done * 1000)
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'Escape') return
      e.preventDefault()
      e.stopImmediatePropagation()
      finish()
    }
    addEventListener('keydown', onKey, { capture: true })
    return () => {
      clearTimeout(glow)
      clearTimeout(end)
      removeEventListener('keydown', onKey, { capture: true })
    }
  }, [T, finish])

  // Bán kính đủ phủ góc xa nhất của màn hình
  const reach = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y)) * 2.2

  return (
    <div className="fixed inset-0 z-[70] cursor-pointer" onClick={finish} role="presentation">
      {/* Ánh vàng tràn ra từ trang sổ */}
      <motion.div
        className="pointer-events-none absolute rounded-full"
        style={{
          left: origin.x,
          top: origin.y,
          width: reach,
          height: reach,
          marginLeft: -reach / 2,
          marginTop: -reach / 2,
          background: 'radial-gradient(circle, #fff6dc 0%, #ffd98a 22%, rgba(214,150,60,0.85) 45%, rgba(120,70,25,0) 70%)',
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 0.05, 1], opacity: [0, 1, 1] }}
        transition={{ duration: T.flood, times: [0, T.glow / T.flood, 1], ease: [0.6, 0, 0.3, 1] }}
      />
      {/* Đốm mực vàng bay khỏi trang sổ */}
      {Array.from({ length: SPECKS }, (_, i) => {
        const a = rnd(i, 1) * Math.PI * 2
        const d = 160 + rnd(i, 2) * 520
        const s = 3 + rnd(i, 3) * 6
        return (
          <motion.span
            key={i}
            className="pointer-events-none absolute rounded-full bg-[#fff1c4] shadow-[0_0_12px_4px_rgba(255,210,120,0.8)]"
            style={{ left: origin.x, top: origin.y, width: s, height: s }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d - 80, opacity: [0, 1, 0], scale: [0.4, 1.2, 0.6] }}
            transition={{ delay: T.glow + rnd(i, 4) * 0.35, duration: 1.1 + rnd(i, 5) * 0.5, ease: 'easeOut' }}
          />
        )
      })}
      {/* Ánh sáng tắt dần vào bóng tối Phòng Lưu trữ */}
      <motion.div
        className="pointer-events-none absolute inset-0 bg-[#0b0805]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: T.flood - 0.1, duration: T.dark - T.flood + 0.1, ease: 'easeIn' }}
      />
      {/* Tên màn như mở đầu một bộ phim */}
      <motion.div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-[#ecd29a]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ delay: T.dark - 0.1, duration: T.done - T.dark + 0.1, times: [0, 0.3, 0.75, 1] }}
      >
        <motion.p
          className="font-serif text-sm tracking-[0.4em] uppercase opacity-70"
          initial={{ letterSpacing: '0.2em' }}
          animate={{ letterSpacing: '0.4em' }}
          transition={{ delay: T.dark, duration: 1.4, ease: 'easeOut' }}
        >
          {years}
        </motion.p>
        <p className="mt-3 font-serif text-4xl font-semibold drop-shadow-[0_0_18px_rgba(255,200,110,0.35)]">{title}</p>
        <span className="mt-4 h-px w-40 bg-[linear-gradient(90deg,transparent,#d9b36a,transparent)]" />
      </motion.div>
      <p className="pointer-events-none absolute right-5 bottom-4 text-sm text-[#ecd29a]/45">{TITLE.enterSkip}</p>
    </div>
  )
}
