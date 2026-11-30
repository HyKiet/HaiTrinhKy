// Sổ Hải Trình (GDD 5): menu chính và thanh tiến độ. Bìa có 3 ô khóa (10, 48860, 1838); 4 trang ứng với 4 chương;
// bên trong là bộ sưu tập Thẻ Di Sản, huy hiệu và Cài đặt (GDD 6).
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { CARDS, cardDef } from '../../content/cards'
import { BADGES, KEY_NUMBERS } from '../../content/progression'
import { SCENES } from '../../content/scenes'
import { useGame } from '../../state/gameStore'
import { useSettings, type FontScale, type Quality } from '../../state/settingsStore'
import { Seal } from '../kit/parts'

function CardDetail({ id, onClose }: { id: number; onClose: () => void }) {
  const c = cardDef(id)
  return (
    <div className="mt-3 rounded-xl border-2 border-trien/30 bg-white/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-serif text-sm text-muc/60">
            Thẻ {c.id} · {c.years}
          </p>
          <h4 className="font-serif text-lg font-semibold">{c.title}</h4>
        </div>
        {c.fictionNote && <Seal text="GHI CHÚ HẢI TRÌNH" />}
      </div>
      <p className="mt-2 leading-relaxed">{c.text}</p>
      <p className="mt-2 text-sm text-muc/60">Nguồn: {c.source}</p>
      <button onClick={onClose} className="mt-2 text-sm underline">
        Đóng thẻ
      </button>
    </div>
  )
}

export function Notebook() {
  const g = useGame()
  const st = useSettings()
  const [openCard, setOpenCard] = useState<number | null>(null)
  const openedAt = useRef(0)
  const chapters = SCENES.filter((x) => x.page)

  const closeCard = () => {
    // Thời gian đọc thẻ trong Sổ: GDD 8 card_opened có "thời gian đọc"
    if (openCard !== null) useGame.getState().readCard(openCard, performance.now() - openedAt.current)
    setOpenCard(null)
  }

  return (
    <AnimatePresence>
      {st.notebookOpen && (
        <motion.div
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => st.toggleNotebook(false)}
        >
          <motion.section
            className="paper max-h-full w-full max-w-3xl overflow-y-auto rounded-xl p-6 text-muc shadow-2xl"
            initial={{ y: 30, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 30, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Sổ Hải Trình"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-serif text-2xl font-semibold">Sổ Hải Trình</h2>
              <button onClick={() => st.toggleNotebook(false)} className="text-sm underline" aria-label="Đóng Sổ">
                Đóng (Tab)
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {KEY_NUMBERS.map((n) => {
                const lit = g.unlockedNumbers[n.id]
                return (
                  <div key={n.id} className={`rounded-lg border-2 p-3 text-center ${lit ? 'border-trien' : 'border-muc/20'}`}>
                    <p className={`font-serif text-2xl font-semibold ${lit ? 'text-trien' : 'text-muc/30'}`}>{lit ? n.value : '?'}</p>
                    <p className="text-sm text-muc/70">{lit ? n.meaning : 'Chưa giải mã'}</p>
                  </div>
                )
              })}
            </div>

            <h3 className="mt-6 font-serif text-lg font-semibold">Các trang</h3>
            <ol className="mt-2 grid grid-cols-2 gap-2">
              {chapters.map((c) => {
                const done = g.completedScenes.includes(c.id)
                return (
                  <li key={c.id} className={`rounded-md px-3 py-2 ${done ? 'bg-trien/10' : 'bg-muc/5 text-muc/50'}`}>
                    {done ? '✓' : '○'} Trang {c.page}: {c.title} <span className="text-sm">({c.years})</span>
                  </li>
                )
              })}
            </ol>

            <h3 className="mt-6 font-serif text-lg font-semibold">Thẻ Di Sản ({g.unlockedCards.length}/18)</h3>
            <ul className="mt-2 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
              {CARDS.map((c) => {
                const has = g.unlockedCards.includes(c.id)
                return (
                  <li key={c.id}>
                    {has ? (
                      <button
                        className="text-left hover:underline"
                        onClick={() => {
                          openedAt.current = performance.now()
                          setOpenCard(c.id)
                        }}
                      >
                        {c.id}. {c.title}
                      </button>
                    ) : (
                      <span className="text-muc/30">{c.id}. ???</span>
                    )}
                  </li>
                )
              })}
            </ul>
            {openCard !== null && <CardDetail id={openCard} onClose={closeCard} />}

            <h3 className="mt-6 font-serif text-lg font-semibold">Huy hiệu</h3>
            <p className="mt-1 text-sm">{g.badges.length ? g.badges.map((b) => BADGES[b]).join(' · ') : 'Chưa có huy hiệu nào.'}</p>

            <h3 className="mt-6 font-serif text-lg font-semibold">Cài đặt</h3>
            <div className="mt-2 grid gap-3 text-sm sm:grid-cols-2">
              <label className="flex items-center gap-2">
                Nhạc
                <input type="range" min={0} max={1} step={0.05} value={st.musicVolume} onChange={(e) => st.setMusicVolume(Number(e.target.value))} />
              </label>
              <label className="flex items-center gap-2">
                Hiệu ứng
                <input type="range" min={0} max={1} step={0.05} value={st.sfxVolume} onChange={(e) => st.setSfxVolume(Number(e.target.value))} />
              </label>
              <label className="flex items-center gap-2">
                Đồ họa
                <select
                  value={st.quality}
                  onChange={(e) => st.setQuality(e.target.value as Quality)}
                  className="rounded border border-muc/30 bg-transparent px-1"
                >
                  <option value="low">Thấp</option>
                  <option value="medium">Vừa</option>
                  <option value="high">Cao</option>
                </select>
              </label>
              <label className="flex items-center gap-2">
                Cỡ chữ
                <select
                  value={st.fontScale}
                  onChange={(e) => st.setFontScale(Number(e.target.value) as FontScale)}
                  className="rounded border border-muc/30 bg-transparent px-1"
                >
                  <option value={1}>Vừa</option>
                  <option value={1.125}>Lớn</option>
                  <option value={1.25}>Rất lớn</option>
                </select>
              </label>
              {/* GDD 5: link thực nghiệm ẩn nút Chế độ Thư thả */}
              {!g.isExperimentMode && (
                <label className="flex items-center gap-2 sm:col-span-2">
                  <input type="checkbox" checked={g.isRelaxedMode} onChange={(e) => g.setRelaxedMode(e.target.checked)} />
                  Chế độ Thư thả (tắt đồng hồ đếm ngược, máy phát tự quay, băng chuyền chậm lại; nội dung học giữ nguyên)
                </label>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
