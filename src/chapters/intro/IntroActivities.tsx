// Màn mở đầu "Mất tín hiệu ở Phòng Lưu trữ" (GDD 4): soi đèn pin tìm 3 con số → khôi phục la bàn → làm quen sa bàn.
// Dẫn truyện bằng khung thoại (content/narration.ts): Thực tập sinh tự nói khi tìm ra từng con số, xong việc thì nói
// hết lượt rồi mới sang hoạt động sau.
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { COMPASS, REVEAL_MS, VITRINES } from '../../content/intro'
import { BEATS, reactor } from '../../content/narration'
import { useDialogue } from '../../state/dialogueStore'
import { useDiorama } from '../../state/dioramaStore'
import { compassUnlocked, useIntro } from '../../state/introStore'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'
import { FailNote, SheetFrame, useAssist } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'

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

/**
 * Mở khóa xong bao lâu thì hoàn thành hoạt động (ms): bánh răng quay, la bàn chìm xuống (engine3d/diorama BronzeCompass,
 * UNLOCK_PRE = 2,2 s) và mặt bàn vừa bắt đầu tách; sa bàn dâng tiếp ở bước làm quen sa bàn.
 */
const COMPASS_UNLOCK_MS = 2300

/**
 * La bàn đồng 3D trên bàn Phòng Lưu trữ (GDD 4): bấm mảnh đồng rồi bấm khe có hình khắc cùng ý nghĩa.
 * Cảnh 3D nhận cú bấm và ghi vào introStore; ở đây ghi log lần sai, hiện lời giải thích, hoàn thành khi đủ 3 mảnh.
 */
export function Compass({ def }: ActivityProps) {
  const assisted = useRef(false)
  const placed = useIntro((s) => Object.keys(s.placed).length)
  const unlocked = useIntro(compassUnlocked)
  const wrong = useIntro((s) => s.wrong)
  const fail = wrong?.at ?? null
  useEffect(() => useIntro.getState().reset(), [])
  useEffect(() => {
    if (wrong) useGame.getState().failAttempt(def.id, `compass:${wrong.item}`)
  }, [wrong, def.id])
  useEffect(() => {
    if (!unlocked) return
    const t = setTimeout(() => useGame.getState().completeActivity({ activityId: def.id, assisted: assisted.current }), COMPASS_UNLOCK_MS)
    return () => clearTimeout(t)
  }, [unlocked, def.id])
  if (unlocked) return null
  return (
    <SheetFrame
      def={def}
      onAssist={() => {
        assisted.current = true
        useIntro.getState().solve()
      }}
    >
      <p className="text-[16px]">
        Bấm một <b>mảnh đồng</b> trên bàn, rồi bấm vào <b>khe</b> có hình khắc cùng ý nghĩa.
      </p>
      <p className="mt-1 text-[15px] text-muc/70" aria-live="polite">
        Đã khớp {placed}/{COMPASS.slots.length} mảnh
      </p>
      <FailNote text={fail ? def.fail : null} id={fail ?? undefined} speaker={reactor(def.id)} />
    </SheetFrame>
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
