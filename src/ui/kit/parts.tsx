// Mảnh giao diện giấy dó dùng chung (GDD 7 "Giao diện 2D"). Artist thay bằng texture giấy thật sau.
import type { ReactNode } from 'react'

/** Nền bàn gỗ: chứa các hoạt động trên bàn làm việc 2D (stage desk, cutscene). */
export function ArchiveDesk({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-y-auto bg-[#2a211a] bg-[radial-gradient(ellipse_at_top,#4a3828_0%,#2a211a_60%,#1c1612_100%)] pt-40 font-sans text-muc">
      {/* pt-40: chừa chỗ cho dòng nhiệm vụ luôn ghim ở góc trên (GDD 6) */}
      {children}
    </div>
  )
}

export function ArchiveHeader({ kicker, title, right }: { kicker: string; title: string; right?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3 px-5 pt-4 pb-3 text-giay">
      <div>
        <p className="font-serif text-sm text-giay/60">{kicker}</p>
        <h1 className="font-serif text-2xl font-semibold">{title}</h1>
      </div>
      {right}
    </header>
  )
}

/** Dấu triện đỏ "đã xác minh". */
export function Seal({ text = 'ĐÃ XÁC MINH' }: { text?: string }) {
  return (
    <span className="inline-block -rotate-6 rounded-md border-[3px] border-trien px-2 py-0.5 font-serif text-sm font-bold tracking-wider text-trien opacity-90">
      {text}
    </span>
  )
}

/** Nút chính màu dấu triện (GDD 7: dấu triện đỏ cho nút xác nhận và phần thưởng). */
export function StampButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-full bg-trien px-5 py-2 font-semibold text-giay shadow transition hover:brightness-110 disabled:opacity-40"
    >
      {children}
    </button>
  )
}

export function GhostButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-full border border-muc/30 px-5 py-2 font-semibold transition hover:bg-muc/5">
      {children}
    </button>
  )
}
