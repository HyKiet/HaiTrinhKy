import { useRef, type ReactNode, type PointerEvent } from 'react'

/** Quầng sáng chỉ minh họa vị trí con trỏ. Phần nhận chuột, 700 ms và lời dẫn vẫn thuộc Flashlight. */
export function CabinetRoom({ children }: { children: ReactNode }) {
  const cone = useRef<HTMLDivElement>(null)
  const glow = useRef<HTMLDivElement>(null)
  const lamp = useRef<HTMLDivElement>(null)
  const aim = (event: PointerEvent<HTMLDivElement>) => {
    const ray = cone.current,
      spot = glow.current,
      source = lamp.current
    if (!ray || !spot || !source) return
    const { left, top } = source.getBoundingClientRect()
    const dx = event.clientX - left,
      dy = event.clientY - top
    const length = Math.hypot(dx, dy)
    ray.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad) scaleX(' + length / 500 + ')'
    spot.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'
  }
  return (
    <div className="cabinet-room" onPointerMove={aim}>
      {children}
      <div className="lamp" aria-hidden="true" ref={lamp}>
        <div className="light-cone" ref={cone} />
        <div className="glass-glow" ref={glow} />
      </div>
    </div>
  )
}
