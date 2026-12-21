// Trang nhật ký mở màn (GDD 3 "Sợi chỉ đỏ": Sổ Hải Trình ghi nét bút của 4 thế hệ; học từ Season, Valiant Hearts).
// Chữ hiện dần như mực đang thấm vào giấy dó. Tên người viết ghi rõ là nhân vật hư cấu (GDD 2).
import { motion, useReducedMotion } from 'motion/react'
import type { SceneId } from '../../contracts/ids'
import { KEY_NUMBERS } from '../../content/progression'
import { sceneDef } from '../../content/scenes'
import { useGame } from '../../state/gameStore'
import { sfx } from '../../systems/sfx'

export function DiaryPage({ scene }: { scene: SceneId }) {
  const reduce = useReducedMotion()
  const def = sceneDef(scene)
  const numbers = useGame((s) => s.unlockedNumbers)
  const words = def.diary.text.split(' ')
  const close = () => {
    sfx('paper')
    useGame.getState().closeDiary(scene)
  }
  return (
    <motion.div
      className="journal-backdrop absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onAnimationStart={() => sfx('paper')}
    >
      <motion.article
        initial={{ rotateY: -70, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 90, damping: 16 }}
        style={{ transformPerspective: 1200, transformOrigin: 'left center' }}
        className="journal-entry relative w-full max-w-2xl max-h-full overflow-y-auto text-muc"
        aria-label={`Sổ Hải Trình, ${def.page ? `trang ${def.page}` : def.title}`}
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="font-serif text-sm tracking-widest text-muc/50 uppercase">
              Sổ Hải Trình · {def.page ? `Trang ${def.page}` : def.id === 'intro' ? 'Bìa sổ' : 'Trang cuối'}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">{def.title}</h2>
            <p className="text-sm text-muc/60">{def.years}</p>
          </div>
          <div className="flex gap-1.5" aria-label="Ba con số khóa trên bìa">
            {KEY_NUMBERS.map((n) => (
              <span
                key={n.id}
                className={`rounded border-2 px-1.5 font-serif text-sm font-bold ${numbers[n.id] ? 'glow-number border-trien text-trien' : 'border-muc/20 text-muc/25'}`}
              >
                {numbers[n.id] ? n.value : '?'}
              </span>
            ))}
          </div>
        </header>
        <p className="mt-6 font-serif text-xl leading-relaxed italic">
          {words.map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.5 + i * 0.07 }}>
              {w}{' '}
            </motion.span>
          ))}
        </p>
        <p className="mt-4 text-sm text-muc/60">— {def.diary.writer}</p>
        <div className="mt-6 flex justify-end">
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.8 + words.length * 0.07 }}
            onClick={close}
            className="stamp-btn"
          >
            {scene === 'intro' ? 'Mở Sổ' : 'Lật trang'}
          </motion.button>
        </div>
      </motion.article>
    </motion.div>
  )
}
