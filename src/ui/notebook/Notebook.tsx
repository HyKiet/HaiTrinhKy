// Sổ Hải Trình (GDD 5): menu chính và thanh tiến độ, dáng một cuốn sổ cổ (học từ Season: A Letter to the Future).
// - Góc màn hình: cuốn sổ bìa da nhỏ, ba ô khóa 10 · 48860 · 1838 sáng dần (NotebookWidget, gắn ở HUD)
// - Mở ra: trang trái là 4 trang nhật ký của 4 thế hệ và huy hiệu; trang phải là bộ sưu tập 18 Thẻ Di Sản
//   (ánh kim khi rê chuột) và Cài đặt (GDD 6).
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { CARDS, cardDef, type HeritageCard } from '../../content/cards'
import { BADGES, KEY_NUMBERS } from '../../content/progression'
import { SCENES } from '../../content/scenes'
import { useGame } from '../../state/gameStore'
import { useSettings, type FontScale, type Quality } from '../../state/settingsStore'
import { sfx } from '../../systems/sfx'
import { Seal } from '../kit/parts'

/** Cuốn sổ nhỏ ở góc màn hình */
export function NotebookWidget() {
  const numbers = useGame((s) => s.unlockedNumbers)
  const exp = useGame((s) => s.exp)
  const toggle = useSettings((s) => s.toggleNotebook)
  return (
    <button
      onClick={() => {
        sfx('paper')
        toggle()
      }}
      aria-keyshortcuts="Tab"
      aria-label="Mở Sổ Hải Trình"
      className="group flex items-center gap-3 rounded-xl bg-[linear-gradient(135deg,#6b3a22,#4a2615)] py-2 pr-4 pl-2 text-[#f1dcb4] shadow-[0_8px_20px_rgba(0,0,0,0.5),inset_0_0_0_2px_rgba(241,220,180,0.25)] transition hover:-translate-y-0.5"
    >
      <span className="grid h-12 w-10 place-items-center rounded-r-md rounded-l-sm border-l-4 border-[#3a1d0f] bg-[#5a2f1b] font-serif text-xl shadow-inner" aria-hidden>⚓</span>
      <span className="text-left">
        <span className="block font-serif text-sm font-semibold tracking-wide">Sổ Hải Trình</span>
        <span className="mt-0.5 flex gap-1">
          {KEY_NUMBERS.map((n) => (
            <motion.span
              key={n.id}
              animate={numbers[n.id] ? { scale: [1.3, 1] } : {}}
              className={`rounded border px-1 font-serif text-xs font-bold ${numbers[n.id] ? 'glow-number border-[#ffd36b] text-[#ffd36b]' : 'border-[#f1dcb4]/30 text-[#f1dcb4]/40'}`}
            >
              {numbers[n.id] ? n.value : '?'}
            </motion.span>
          ))}
        </span>
      </span>
      <span className="ml-1 rounded-full bg-black/25 px-2 py-0.5 text-xs font-semibold">{exp} EXP</span>
    </button>
  )
}

/** Thẻ Di Sản: mặt trước khi đã mở, mặt sau hoa văn khi còn khóa */
function CardTile({ card, owned, onOpen }: { card: HeritageCard; owned: boolean; onOpen: () => void }) {
  if (!owned)
    return (
      <div className="grid aspect-[3/4] place-items-center rounded-lg border-2 border-[#8a6a3e]/40 bg-[repeating-linear-gradient(45deg,#d9c59b_0_6px,#cdb688_6px_12px)] font-serif text-xl text-muc/30">
        {card.id}
      </div>
    )
  return (
    <button onClick={onOpen} className="paper paper-grain holo flex aspect-[3/4] flex-col rounded-lg border-2 border-[#8a6a3e] p-1.5 text-left shadow-md transition hover:-translate-y-1 hover:shadow-xl">
      <span className="font-serif text-xs font-bold text-trien">{card.id}</span>
      <span className="mt-auto font-serif text-[11px] leading-tight font-semibold text-muc">{card.title}</span>
      <span className="text-[10px] text-muc/60">{card.years}</span>
    </button>
  )
}

function CardDetail({ id, onClose }: { id: number; onClose: () => void }) {
  const c = cardDef(id)
  return (
    <motion.div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose}>
      <motion.article
        initial={{ rotateY: 90, scale: 0.9 }}
        animate={{ rotateY: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 16 }}
        style={{ transformPerspective: 1000 }}
        onClick={(e) => e.stopPropagation()}
        className="paper paper-grain holo w-full max-w-md rounded-2xl border-4 border-[#8a6a3e] p-6 text-muc shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-serif text-sm text-muc/60">
              Thẻ Di Sản {c.id} · {c.years}
            </p>
            <h4 className="font-serif text-xl font-semibold">{c.title}</h4>
          </div>
          {c.fictionNote && <Seal text="GHI CHÚ HẢI TRÌNH" />}
        </div>
        <p className="mt-3 leading-relaxed">{c.text}</p>
        <p className="mt-3 text-sm text-muc/60">Nguồn: {c.source}</p>
        {c.review === 'draft' && <p className="mt-1 text-xs text-muc/40">Bản nháp, đang chờ duyệt sử liệu.</p>}
        <button onClick={onClose} className="mt-4 text-sm underline">
          Gấp thẻ lại
        </button>
      </motion.article>
    </motion.div>
  )
}

function Settings() {
  const g = useGame()
  const st = useSettings()
  return (
    <div className="grid gap-3 text-sm">
      <label className="flex items-center justify-between gap-2">
        Nhạc
        <input type="range" min={0} max={1} step={0.05} value={st.musicVolume} onChange={(e) => st.setMusicVolume(Number(e.target.value))} />
      </label>
      <label className="flex items-center justify-between gap-2">
        Hiệu ứng
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={st.sfxVolume}
          onChange={(e) => st.setSfxVolume(Number(e.target.value))}
          onPointerUp={() => sfx('stamp')}
        />
      </label>
      <label className="flex items-center justify-between gap-2">
        Đồ họa
        <select value={st.quality} onChange={(e) => st.setQuality(e.target.value as Quality)} className="rounded border border-muc/30 bg-transparent px-1">
          <option value="low">Thấp (máy yếu)</option>
          <option value="medium">Vừa</option>
          <option value="high">Cao</option>
        </select>
      </label>
      <label className="flex items-center justify-between gap-2">
        Cỡ chữ
        <select value={st.fontScale} onChange={(e) => st.setFontScale(Number(e.target.value) as FontScale)} className="rounded border border-muc/30 bg-transparent px-1">
          <option value={1}>Vừa</option>
          <option value={1.125}>Lớn</option>
          <option value={1.25}>Rất lớn</option>
        </select>
      </label>
      {/* GDD 5: link thực nghiệm ẩn nút Chế độ Thư thả */}
      {!g.isExperimentMode && (
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={g.isRelaxedMode} onChange={(e) => g.setRelaxedMode(e.target.checked)} />
          <span>Chế độ Thư thả: tắt đồng hồ đếm ngược, máy phát tự quay, băng chuyền chậm lại. Nội dung học giữ nguyên.</span>
        </label>
      )}
    </div>
  )
}

export function Notebook() {
  const g = useGame()
  const st = useSettings()
  const [tab, setTab] = useState<'cards' | 'settings'>('cards')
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
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => st.toggleNotebook(false)}
        >
          <motion.section
            initial={{ rotateX: 18, y: 40, scale: 0.94 }}
            animate={{ rotateX: 0, y: 0, scale: 1 }}
            exit={{ rotateX: 12, y: 30, scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
            style={{ transformPerspective: 1400 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Sổ Hải Trình"
            className="relative grid max-h-full w-full max-w-5xl overflow-hidden rounded-2xl bg-[#4a2615] p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.7)] md:grid-cols-2"
          >
            {/* Trang trái */}
            <div className="paper paper-grain overflow-y-auto rounded-l-xl p-6 text-muc md:border-r md:border-[#8a6a3e]/40 md:shadow-[inset_-18px_0_24px_-18px_rgba(0,0,0,0.35)]">
              <h2 className="font-serif text-2xl font-semibold">Sổ Hải Trình</h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {KEY_NUMBERS.map((n) => {
                  const lit = g.unlockedNumbers[n.id]
                  return (
                    <div key={n.id} className={`rounded-lg border-2 p-2 text-center ${lit ? 'border-trien' : 'border-muc/20'}`}>
                      <p className={`font-serif text-2xl font-bold ${lit ? 'glow-number text-trien' : 'text-muc/25'}`}>{lit ? n.value : '?'}</p>
                      <p className="text-xs text-muc/70">{lit ? n.meaning : 'Chưa giải mã'}</p>
                    </div>
                  )
                })}
              </div>
              <h3 className="mt-5 font-serif text-lg font-semibold">Bốn trang, bốn thế hệ</h3>
              <ol className="mt-2 space-y-2">
                {chapters.map((c) => {
                  const done = g.completedScenes.includes(c.id)
                  return (
                    <li key={c.id} className={`rounded-lg border-l-4 px-3 py-2 ${done ? 'border-trien bg-trien/5' : 'border-muc/15 text-muc/45'}`}>
                      <p className="text-sm font-semibold">
                        Trang {c.page} · {c.title} <span className="font-normal">({c.years})</span>
                      </p>
                      {done && <p className="mt-0.5 font-serif text-sm italic">{c.diary.text}</p>}
                    </li>
                  )
                })}
              </ol>
              <h3 className="mt-5 font-serif text-lg font-semibold">Huy hiệu</h3>
              <p className="mt-1 text-sm">{g.badges.length ? g.badges.map((b) => BADGES[b]).join(' · ') : 'Chưa có huy hiệu nào.'}</p>
            </div>
            {/* Trang phải */}
            <div className="paper paper-grain relative overflow-y-auto rounded-r-xl p-6 text-muc md:shadow-[inset_18px_0_24px_-18px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between">
                <div className="flex gap-1" role="tablist">
                  {(
                    [
                      ['cards', `Thẻ Di Sản ${g.unlockedCards.length}/18`],
                      ['settings', 'Cài đặt'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      role="tab"
                      aria-selected={tab === id}
                      onClick={() => setTab(id)}
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${tab === id ? 'bg-trien text-giay' : 'bg-muc/5'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button onClick={() => st.toggleNotebook(false)} className="text-sm underline" aria-label="Gấp Sổ">
                  Gấp sổ (Tab)
                </button>
              </div>
              {tab === 'cards' ? (
                <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {CARDS.map((c) => (
                    <CardTile
                      key={c.id}
                      card={c}
                      owned={g.unlockedCards.includes(c.id)}
                      onOpen={() => {
                        sfx('paper')
                        openedAt.current = performance.now()
                        setOpenCard(c.id)
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-4">
                  <Settings />
                </div>
              )}
              <AnimatePresence>{openCard !== null && <CardDetail id={openCard} onClose={closeCard} />}</AnimatePresence>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
