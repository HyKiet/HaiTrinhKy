// Trang Tưởng niệm (GDD 5): không thao tác chơi, không tính điểm, không âm thanh thưởng, nút bỏ qua luôn hiện.
// TODO(audio): nhạc nền nhỏ dần rồi chuyển sang bản tĩnh lặng (systems/audio.ts playMusic) khi có file nhạc.
import { motion } from 'motion/react'
import { memorialOf } from '../../content/memorials'
import { useGame } from '../../state/gameStore'
import type { ActivityProps } from '../activity/types'

export function MemorialPage({ def }: ActivityProps) {
  const m = memorialOf(def.id)
  const finish = (skipped: boolean) => useGame.getState().finishOptional(def.id, m?.item ?? 'memorial-1974', skipped)
  return (
    <motion.div
      className="memorial absolute inset-0 z-40 flex justify-center overflow-y-auto px-6 py-20 text-giay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
    >
      <button onClick={() => finish(true)} className="absolute top-4 right-4 rounded-full border border-giay/40 px-4 py-1.5 text-sm">
        Bỏ qua
      </button>
      <div className="my-auto max-w-xl text-center">
        <p className="font-serif text-sm tracking-widest text-giay/60 uppercase">{m?.date}</p>
        <h2 className="mt-2 font-serif text-3xl">{m?.title ?? def.title}</h2>
        <p className="mt-6 text-lg leading-relaxed text-giay/85">{m?.text ?? def.does}</p>
        <button onClick={() => finish(false)} className="mt-10 rounded-full border border-giay/50 px-6 py-2">
          Tiếp tục hải trình
        </button>
      </div>
    </motion.div>
  )
}
