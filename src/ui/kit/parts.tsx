// Vật liệu và nút dùng chung (GDD 7).
import type { ReactNode } from 'react'

/** Nền bàn gỗ: chứa các hoạt động trên bàn làm việc 2D (stage desk, cutscene). */
export function ArchiveDesk({ children }: { children: ReactNode }) {
  return <div className="archive-desk absolute inset-0 overflow-y-auto font-sans text-muc">{children}</div>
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
  return <span className="ui-seal">{text}</span>
}

/** Nút chính màu dấu triện (GDD 7: dấu triện đỏ cho nút xác nhận và phần thưởng). */
export function StampButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} className="stamp-btn">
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
