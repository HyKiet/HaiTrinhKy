// Màn mở đầu "Mất tín hiệu ở Phòng Lưu trữ" (GDD 4): soi đèn pin tìm 3 con số → khôi phục la bàn → làm quen sa bàn.
// Dẫn truyện bằng khung thoại (content/narration.ts): Thực tập sinh tự nói khi tìm ra từng con số, xong việc thì nói
// hết lượt rồi mới sang hoạt động sau.
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { COMPASS, REVEAL_MS, VITRINES } from '../../content/intro'
import { BEATS, reactor } from '../../content/narration'
import { useDialogue } from '../../state/dialogueStore'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { DeskFrame, SheetFrame, useAssist } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'
import { SlotMatch } from '../../ui/minigames/slotMatch/SlotMatch'

// ---------- 1. Soi đèn pin ----------

/** Phòng tối, chùm đèn pin theo chuột; dừng đèn trên tủ kính đủ lâu thì con số hiện ra */
export function Flashlight({ def }: ActivityProps) {
  const room = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const dwell = useRef<Record<string, number>>({})
  const foundRef = useRef<string[]>([])
  const [found, setFound] = useState<string[]>([])
  const [light, setLight] = useState({ x: 50, y: 60 })
  const { level } = useAssist(def)

  useEffect(() => sfx('click'), [])

  useEffect(() => {
    let last = performance.now()
    const t = setInterval(() => {
      const now = performance.now()
      const dt = now - last
      last = now
      const p = pointer.current
      const box = room.current?.getBoundingClientRect()
      if (!p || !box) return
      for (const v of VITRINES) {
        const el = room.current?.querySelector<HTMLElement>(`[data-vitrine="${v.id}"]`)?.getBoundingClientRect()
        if (!el) continue
        const inside = p.x >= el.left && p.x <= el.right && p.y >= el.top && p.y <= el.bottom
        dwell.current[v.id] = inside ? (dwell.current[v.id] ?? 0) + dt : 0
        if (inside && dwell.current[v.id] >= REVEAL_MS) reveal(v.id)
      }
    }, 80)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Ghi vào ref trước rồi mới setState: hàm cập nhật state không được có tác dụng phụ (StrictMode gọi hai lần)
  const reveal = (id: string) => {
    if (foundRef.current.includes(id)) return
    foundRef.current = [...foundRef.current, id]
    setFound(foundRef.current)
    sfx('ok')
    const line = BEATS.flashlightFound[id]
    if (foundRef.current.length < VITRINES.length) return useDialogue.getState().say(line)
    useDialogue.getState().say([line, ...BEATS.flashlightDone], () => useGame.getState().completeActivity({ activityId: def.id }))
  }

  return (
    <div
      ref={room}
      className="absolute inset-0 cursor-none overflow-hidden bg-[linear-gradient(#2a1d13,#1a120c)]"
      onPointerMove={(e) => {
        pointer.current = { x: e.clientX, y: e.clientY }
        const b = room.current!.getBoundingClientRect()
        setLight({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 })
      }}
    >
      {/* Tường gỗ, kệ hồ sơ */}
      <div className="absolute inset-x-0 top-0 h-[62%] bg-[repeating-linear-gradient(90deg,#3a2817_0_90px,#2f2013_90px_94px)]" />
      <div className="absolute inset-x-0 top-[62%] h-[38%] bg-[linear-gradient(#4a321d,#2a1b0f)]" />
      {VITRINES.map((v) => {
        const ok = found.includes(v.id)
        return (
          <button
            key={v.id}
            data-vitrine={v.id}
            onClick={() => reveal(v.id)}
            style={{ left: `${v.x}%` }}
            className={`absolute top-[22%] h-[44%] w-[17%] -translate-x-1/2 rounded-t-lg border-4 border-[#6b4a2e] bg-[linear-gradient(135deg,rgba(190,220,230,0.18),rgba(90,120,130,0.08)_40%,rgba(190,220,230,0.15))] shadow-[inset_0_0_30px_rgba(0,0,0,0.6)] ${
              level === 2 && !ok ? 'ring-4 ring-[#ffd36b]' : ''
            }`}
            aria-label={ok ? `${v.caption}: ${v.number}` : 'Tủ kính chưa soi'}
          >
            <span className="absolute inset-x-3 bottom-3 h-2 rounded bg-[#6b4a2e]" />
            <motion.span
              animate={ok ? { opacity: 1, scale: [1.4, 1] } : { opacity: 0 }}
              className="block font-serif text-4xl font-bold text-[#ffd36b] drop-shadow-[0_0_12px_rgba(255,200,90,0.9)]"
            >
              {v.number}
            </motion.span>
            {ok && <span className="mt-2 block px-2 font-serif text-sm text-[#f3ead6]">{v.caption}</span>}
          </button>
        )
      })}
      {/* Bóng tối với chùm đèn pin theo chuột */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(circle 150px at ${light.x}% ${light.y}%, rgba(255,230,170,0.08) 0, rgba(0,0,0,0.55) 110px, rgba(8,5,3,0.96) 170px)` }}
      />
      <div className="paper paper-grain absolute top-24 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 text-muc shadow-xl" aria-live="polite">
        <p className="font-semibold">🔦 Đã tìm {found.length}/3 con số</p>
      </div>
      <Seagull level={level} hints={def.hints} />
    </div>
  )
}

// ---------- 2. Khôi phục la bàn ----------

/** La bàn khớp xong: bừng sáng bao lâu rồi mới sang sa bàn (ms) */
const COMPASS_GLOW_MS = 1500

export function Compass({ def }: ActivityProps) {
  const [assisted, setAssisted] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!unlocked) return
    const t = setTimeout(() => useGame.getState().completeActivity({ activityId: def.id, assisted }), reduce ? 0 : COMPASS_GLOW_MS)
    return () => clearTimeout(t)
  }, [unlocked, reduce, def.id, assisted])
  return (
    <>
      <DeskFrame def={def} onAssist={() => setAssisted(true)}>
        <SlotMatch
          set={COMPASS}
          reveal={assisted}
          failText={def.fail}
          failSpeaker={reactor(def.id)}
          onWrong={(_, item) => useGame.getState().failAttempt(def.id, `compass:${item.id}`)}
          onDone={() => {
            sfx('gear', { rate: 0.8 })
            setUnlocked(true)
          }}
        />
      </DeskFrame>
      {/* La bàn "Ký" khớp: ánh vàng bừng lên giữa bàn rồi tối lại, mặt bàn sắp tách (sa bàn dâng ở DioramaCanvas) */}
      {unlocked && !reduce && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
          <motion.div
            className="absolute top-1/2 left-1/2 h-[180vmax] w-[180vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff3cf_0%,#ffd27a_18%,rgba(200,130,45,0.7)_38%,transparent_62%)]"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 0.08, 1], opacity: [0, 1, 1] }}
            transition={{ duration: 1, times: [0, 0.35, 1], ease: [0.6, 0, 0.3, 1] }}
          />
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute top-1/2 left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#ffe2a0]"
              initial={{ scale: 0.3, opacity: 0.9 }}
              animate={{ scale: 6 + i * 2, opacity: 0 }}
              transition={{ delay: 0.15 + i * 0.18, duration: 1.1, ease: 'easeOut' }}
            />
          ))}
          <motion.div
            className="absolute inset-0 bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: COMPASS_GLOW_MS / 1000 - 0.9, ease: 'easeIn' }}
          />
        </div>
      )}
    </>
  )
}

// ---------- 3. Làm quen sa bàn ----------

export function Familiarize({ def }: ActivityProps) {
  const orbit = useDiorama((s) => s.orbit)
  const labels = useDiorama((s) => s.labelsClicked)
  const steps = [
    { label: 'Xoay sa bàn (kéo chuột phải)', done: orbit.rotated },
    { label: 'Phóng to hoặc thu nhỏ (lăn chuột)', done: orbit.zoomed },
    { label: 'Bấm nhãn "Quần đảo Hoàng Sa"', done: labels.includes('hoang-sa') },
    { label: 'Bấm nhãn "Quần đảo Trường Sa"', done: labels.includes('truong-sa') },
  ]
  const all = steps.every((s) => s.done)
  const ended = useRef(false)
  useEffect(() => {
    if (!all || ended.current) return
    ended.current = true
    sfx('ok')
    useDialogue.getState().say(BEATS.sandtableDone, () => useGame.getState().completeActivity({ activityId: def.id }))
  }, [all, def.id])
  return (
    <SheetFrame def={def}>
      <ul className="grid gap-1 sm:grid-cols-2">
        {steps.map((s) => (
          <li key={s.label} className={`flex items-center gap-2 text-[15px] ${s.done ? 'text-muc/50 line-through' : ''}`}>
            <span className={`grid h-5 w-5 place-items-center rounded border text-xs ${s.done ? 'border-[#2f7a4b] bg-[#2f7a4b] text-white' : 'border-muc/40'}`}>
              {s.done ? '✓' : ''}
            </span>
            {s.label}
          </li>
        ))}
      </ul>
    </SheetFrame>
  )
}
