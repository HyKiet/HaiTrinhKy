// Mini-game "kéo vào đúng ô" dùng chung (dnd-kit): la bàn (Mở đầu), hải đồ cổ và ghi chép phương Tây (1A),
// Toàn đồ 1838, bảng ghim hồ sơ (2A), mốc pháp lý (4B). Kéo thả, hoặc bấm vật rồi bấm ô (bàn phím: Tab + Enter).
// Sai: vật nảy về, hiện giải thích ngắn (GDD 5). Component chỉ báo kết quả qua callback; ghi log ở chapters/.
import { DndContext, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import type { SpeakerId } from '../../../contracts/dialogue'
import type { SlotBackdrop, SlotItem, SlotMatchSet, SlotTarget } from '../../../contracts/slotMatch'
import { sfx } from '../../../systems/sfx'
import { Portrait } from '../../dialogue/Portrait'

export interface SlotMatchProps {
  set: SlotMatchSet
  onCorrect?: (slot: SlotTarget, item: SlotItem) => void
  onWrong: (slot: SlotTarget, item: SlotItem, why: string | undefined) => void
  onDone: () => void
  /** Auto-resolve (GDD 5): làm nổi ô trống kế tiếp và đúng mảnh của nó */
  reveal?: boolean
  /** Câu báo sai khi dữ liệu không có giải thích riêng (ActivityDef.fail) */
  failText?: string
  /**
   * Nền bản đồ: vẽ đường hải trình từ `from` tới ô vừa đặt vật `item` (GDD 4 1A: đặt sai mảnh bản đồ thì đường gợi ý
   * lệch đi ngay). Đúng: nét mực liền. Sai: nét đỏ đứt kèm dấu ✗, mờ dần sau vài giây.
   */
  route?: { item: string; from: { x: number; y: number } }
  /** NPC dẫn truyện: báo sai thì chân dung người này hiện cạnh lời giải thích, vẻ lo lắng (GDD 3 vòng lặp (4)) */
  failSpeaker?: SpeakerId
}

/** Đường hải trình trên hải đồ (tọa độ phần trăm của tấm bản đồ) */
function RouteLine({ from, to, ok }: { from: { x: number; y: number }; to: { x: number; y: number }; ok: boolean }) {
  // Cong nhẹ lên phía bắc như đường thuyền vòng ra khơi
  const cx = (from.x + to.x) / 2
  const cy = Math.min(from.y, to.y) - 10
  const d = `M${from.x} ${from.y} Q${cx} ${cy} ${to.x} ${to.y}`
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <motion.path
        d={d}
        fill="none"
        stroke={ok ? '#2b2620' : '#b23a2b'}
        strokeWidth={ok ? 0.9 : 0.8}
        strokeDasharray={ok ? '2.4 1.4' : '1.2 1.2'}
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0, opacity: 1 }}
        animate={{ pathLength: 1, opacity: ok ? 1 : [1, 1, 0] }}
        transition={{ duration: ok ? 1.1 : 2.4, times: ok ? undefined : [0, 0.6, 1] }}
        style={{ strokeWidth: ok ? 3 : 2.5 }}
      />
    </svg>
  )
}

function Draggable({ item, selected, glow, onSelect }: { item: SlotItem; selected: boolean; glow: boolean; onSelect: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: item.id })
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onSelect}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={`paper paper-grain relative z-10 max-w-60 cursor-grab touch-none rounded-lg border-2 px-3 py-2 text-left text-muc shadow-md transition-shadow active:cursor-grabbing ${
        isDragging ? 'z-50 shadow-2xl' : ''
      } ${selected ? 'border-trien ring-4 ring-trien/25' : 'border-[#8a6a3e]/40'} ${glow ? 'ring-4 ring-[#ffd36b]' : ''}`}
    >
      <span className="block font-serif font-semibold leading-snug">{item.label}</span>
      {item.sub && <span className="block text-xs text-muc/60">{item.sub}</span>}
    </button>
  )
}

function Slot({
  slot,
  filled,
  backdrop,
  highlight,
  onPick,
}: {
  slot: SlotTarget
  filled?: SlotItem
  backdrop: SlotBackdrop
  highlight: boolean
  onPick: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: slot.id, disabled: !!filled })
  const positioned = slot.x !== undefined
  return (
    <button
      ref={setNodeRef}
      onClick={onPick}
      disabled={!!filled}
      style={positioned ? { left: `${slot.x}%`, top: `${slot.y}%` } : undefined}
      className={`${positioned ? 'absolute -translate-x-1/2 -translate-y-1/2' : 'relative'} flex min-h-14 min-w-32 flex-col items-center justify-center rounded-xl border-2 px-3 py-2 text-center transition ${
        filled
          ? 'border-[#2f7a4b] bg-[#f3ead6] text-muc shadow-lg'
          : `border-dashed ${isOver ? 'scale-105 border-trien bg-trien/15' : backdrop === 'compass' ? 'border-[#f3d79a]/80 bg-black/25 text-[#f3e3b8]' : 'border-muc/45 bg-[#f3ead6]/55 text-muc/70'}`
      } ${highlight && !filled ? 'ring-4 ring-[#ffd36b]' : ''}`}
    >
      {backdrop === 'compass' && <SlotIcon id={slot.id} />}
      {filled ? (
        <>
          <span className="font-serif font-semibold">{filled.label}</span>
          <span className="text-xs text-[#155537]">✓ {slot.label !== '?' ? slot.label : 'đúng chỗ'}</span>
        </>
      ) : (
        <span className="font-serif text-sm font-semibold">{slot.label}</span>
      )}
    </button>
  )
}

/** Hình khắc trên khe la bàn (Mở đầu) */
function SlotIcon({ id }: { id: string }) {
  const stroke = 'currentColor'
  return (
    <svg viewBox="0 0 24 24" className="mb-1 h-7 w-7" fill="none" stroke={stroke} strokeWidth={1.6} aria-hidden>
      {id === 'coc' && <path d="M12 3v15M9 18h6M10 6h4M10 10h4" />}
      {id === 'hai-dang' && <path d="M9 21l1-13h4l1 13M8 8h8M10 5h4l-2-2-2 2M4 6l3 1M20 6l-3 1" />}
      {id === 'ban-do' && <path d="M4 6c3-2 5 2 8 0s5-2 8 0v12c-3-2-5 2-8 0s-5-2-8 0z M12 6v12" />}
    </svg>
  )
}

function Backdrop({ kind, children }: { kind: SlotBackdrop; children: ReactNode }) {
  if (kind === 'compass')
    return (
      <div className="relative mx-auto aspect-square w-[min(80vw,26rem)] rounded-full border-[10px] border-[#8a6334] bg-[radial-gradient(circle_at_35%_30%,#e9c987,#b58a4a_45%,#6e4c26_100%)] shadow-[inset_0_0_40px_rgba(0,0,0,0.5),0_20px_50px_rgba(0,0,0,0.6)]">
        <div className="absolute inset-[12%] rounded-full border-2 border-dashed border-[#f3d79a]/50" />
        <div className="absolute top-1/2 left-1/2 h-[46%] w-2 -translate-x-1/2 -translate-y-1/2 rotate-[25deg] rounded-full bg-[linear-gradient(#b23a2b_50%,#e8dcc2_50%)] shadow" />
        <div className="absolute top-1/2 left-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4a3218] ring-2 ring-[#f3d79a]" />
        <span className="absolute top-[3%] left-1/2 -translate-x-1/2 font-serif text-sm font-bold text-[#3b2511]">B</span>
        {children}
      </div>
    )
  if (kind === 'old-map' || kind === 'map-1838')
    return (
      <div className="paper paper-grain slot-map relative mx-auto aspect-[16/10] w-[min(90vw,44rem)] overflow-hidden rounded-lg border-[6px] border-[#8a6a3e] bg-[#ead9b2] shadow-2xl">
        <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <path
            d={
              kind === 'old-map'
                ? 'M0 0 L28 0 C26 18 32 30 26 44 C20 58 30 70 24 100 L0 100 Z'
                : 'M0 0 L40 0 C34 16 44 26 38 40 C30 54 46 66 42 80 C36 92 30 96 22 100 L0 100 Z'
            }
            fill="#c9b07e"
            stroke="#6b4a2e"
            strokeWidth="0.8"
          />
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={`M${60 + (i % 3) * 30} ${15 + Math.floor(i / 3) * 30} q4 -3 8 0 q4 3 8 0`}
              stroke="#6b4a2e"
              strokeOpacity="0.35"
              strokeWidth="0.6"
              fill="none"
            />
          ))}
          {kind === 'map-1838' && <rect x="2" y="2" width="156" height="96" fill="none" stroke="#b23a2b" strokeWidth="0.8" />}
          {kind === 'old-map' && <circle cx="36" cy="44" r="2.4" fill="#c9b07e" stroke="#6b4a2e" strokeWidth="0.6" />}
          <g transform="translate(142 84)" stroke="#6b4a2e" strokeWidth="0.6" fill="none">
            <circle r="7" />
            <path d="M0 -9 L2 0 L0 9 L-2 0 Z" fill="#b23a2b" fillOpacity="0.6" />
          </g>
        </svg>
        <p className="absolute top-2 right-3 font-serif text-sm text-[#6b4a2e]">
          {kind === 'map-1838' ? 'Đại Nam Nhất Thống Toàn Đồ' : 'Hải đồ chép tay'}
        </p>
        {children}
      </div>
    )
  return (
    <div className="paper paper-grain mx-auto flex w-[min(92vw,52rem)] flex-wrap items-stretch justify-center gap-3 rounded-xl p-4 shadow-2xl">
      {children}
    </div>
  )
}

export function SlotMatch({ set, onCorrect, onWrong, onDone, reveal = false, failText, route, failSpeaker }: SlotMatchProps) {
  const [filled, setFilled] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null)
  const [routeTo, setRouteTo] = useState<{ slot: SlotTarget; ok: boolean; id: number } | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))
  const used = new Set(Object.values(filled))
  const free = set.items.filter((i) => !used.has(i.id))
  const nextSlot = reveal ? set.slots.find((s) => !filled[s.id]) : undefined

  const place = (slotId: string, itemId: string) => {
    const slot = set.slots.find((s) => s.id === slotId)
    const item = set.items.find((i) => i.id === itemId)
    if (!slot || !item || filled[slotId]) return
    setSelected(null)
    if (route?.item === item.id && slot.x !== undefined) setRouteTo({ slot, ok: slot.accepts === item.id, id: Date.now() })
    if (slot.accepts !== item.id) {
      sfx('bad')
      const why = set.why?.[item.id]
      setMessage({ text: why ?? failText ?? '', id: Date.now() })
      onWrong(slot, item, why)
      return
    }
    sfx(set.backdrop === 'compass' ? 'gear' : 'stamp')
    setMessage(null)
    const next = { ...filled, [slotId]: itemId }
    setFilled(next)
    onCorrect?.(slot, item)
    if (set.slots.every((s) => next[s.id])) setTimeout(onDone, 700)
  }

  const onDragEnd = (e: DragEndEvent) => {
    if (e.over) place(String(e.over.id), String(e.active.id))
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="slot-board flex flex-col items-center gap-3">
        <Backdrop kind={set.backdrop}>
          {route && routeTo && (
            <RouteLine key={routeTo.id} from={route.from} to={{ x: routeTo.slot.x!, y: routeTo.slot.y! }} ok={routeTo.ok} />
          )}
          {route && routeTo && !routeTo.ok && (
            <motion.span
              key={`x-${routeTo.id}`}
              initial={{ opacity: 0, scale: 1.6 }}
              animate={{ opacity: [0, 1, 1, 0], scale: 1 }}
              transition={{ duration: 2.4, times: [0, 0.2, 0.7, 1] }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[160%] font-bold text-trien"
              style={{ left: `${routeTo.slot.x}%`, top: `${routeTo.slot.y}%` }}
              aria-hidden
            >
              ✗ lệch hướng
            </motion.span>
          )}
          {set.slots.map((s) => (
            <Slot
              key={s.id}
              slot={s}
              backdrop={set.backdrop}
              filled={filled[s.id] ? set.items.find((i) => i.id === filled[s.id]) : undefined}
              highlight={nextSlot?.id === s.id}
              onPick={() => selected && place(s.id, selected)}
            />
          ))}
        </Backdrop>
        <AnimatePresence>
          {message?.text && (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: [0, -6, 6, 0] }}
              exit={{ opacity: 0 }}
              className="paper flex max-w-3xl items-start gap-3 rounded-lg border-l-4 border-trien px-4 py-2 text-muc"
              role="alert"
            >
              {failSpeaker && <Portrait speaker={failSpeaker} expr="worried" size="sm" />}
              <span>✗ {message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex flex-wrap justify-center gap-3" aria-label="Các mảnh cần đặt">
          {free.map((i) => (
            <Draggable
              key={i.id}
              item={i}
              selected={selected === i.id}
              glow={nextSlot?.accepts === i.id}
              onSelect={() => setSelected(selected === i.id ? null : i.id)}
            />
          ))}
        </div>
      </div>
    </DndContext>
  )
}
