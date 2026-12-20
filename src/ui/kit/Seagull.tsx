// Linh vật hải âu (GDD 5): đưa gợi ý cấp 1 (chỉ hướng), cấp 2 (chỉ thẳng vào vật), và đề nghị làm giúp
// khi đủ điều kiện Auto-resolve.
import { AnimatePresence, motion } from 'motion/react'
import type { HintLevel } from '../../systems/assist'

export function Seagull({
  level,
  hints,
  canAssist,
  onAssist,
  besidePanel,
}: {
  level: HintLevel
  hints: [string, string]
  canAssist?: boolean
  onAssist?: () => void
  /** Bảng hoạt động neo cạnh phải (cận cảnh 3/4): hiện bên trái bảng, không che bảng */
  besidePanel?: boolean
}) {
  const show = level > 0 || canAssist
  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          className={`paper ui-hint absolute bottom-28 z-40 flex max-w-sm items-start gap-3 rounded-2xl p-4 text-muc shadow-2xl ${besidePanel ? 'right-4 md:right-[29rem]' : 'right-4'}`}
          role="status"
        >
          <img alt="" src={`${import.meta.env.BASE_URL}ui/bieu-tuong/hai-au.webp`} width="52" height="52" className="rounded-full" />
          <div>
            <p className="font-serif text-sm font-semibold text-trien">Hải âu</p>
            {level > 0 && <p className="mt-1 leading-snug">{hints[level - 1]}</p>}
            {canAssist && onAssist && (
              <button onClick={onAssist} className="mt-2 rounded-full bg-trien px-4 py-1.5 text-sm font-semibold text-giay">
                Để hải âu giúp bước này
              </button>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
