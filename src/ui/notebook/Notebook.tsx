// Sổ Hải Trình (GDD 5): menu chính và thanh tiến độ, dáng một cuốn sổ cổ (học từ Season: A Letter to the Future).
// - Góc màn hình: cuốn sổ bìa vải nhỏ, ba ô khóa 10 · 48860 · 1838 sáng dần (NotebookWidget, gắn ở HUD)
// - Mở ra: trang trái là 4 trang nhật ký của 4 thế hệ và huy hiệu; trang phải là bộ sưu tập 18 Thẻ Di Sản
//   (ánh kim khi rê chuột) và Cài đặt (GDD 6).
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { CARDS, cardDef, type HeritageCard } from '../../content/cards'
import { BADGES, KEY_NUMBERS } from '../../content/progression'
import { SCENES } from '../../content/scenes'
import { useGame } from '../../state/gameStore'
import { useSettings } from '../../state/settingsStore'
import { SettingsPanel } from '../settings/SettingsPanel'
import { sfx } from '../../systems/sfx'
import { Icon } from '../kit/Icon'
import { readingTurns } from './readingTurns'
import { Seal } from '../kit/parts'
import { downloadCard } from './cardImage'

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
      className="book-chip pointer-events-auto"
    >
      <Icon name="so" size={37} />
      <span>
        Sổ Hải Trình
        <span className="book-digits">
          {KEY_NUMBERS.map((n) => (
            <span key={n.id}>{numbers[n.id] ? n.value : '?'}</span>
          ))}
        </span>
      </span>
      <span className="book-exp">
        {exp} EXP<kbd>Tab</kbd>
      </span>
    </button>
  )
}

function CardArt({ id }: { id: number }) {
  return (
    <img
      loading="lazy"
      decoding="async"
      src={`${import.meta.env.BASE_URL}ui/the/the-${id}.webp`}
      alt=""
      width={94}
      height={94}
      className="card-art"
    />
  )
}

function CardTile({ card, owned, onOpen }: { card: HeritageCard; owned: boolean; onOpen: () => void }) {
  if (!owned)
    return (
      <div className="folio-card locked">
        <b>{card.id}</b>
        <Icon name="song" size={60} />
        <Icon name="khoa" />
        <Icon name="song" size={60} />
      </div>
    )
  return (
    <button onClick={onOpen} className="folio-card holo">
      <b>{card.id}</b>
      <span>{card.years}</span>
      <CardArt id={card.id} />
      <strong>{card.title}</strong>
    </button>
  )
}

function CardDetail({ id, onClose }: { id: number; onClose: () => void }) {
  const c = cardDef(id)
  const experiment = useGame((s) => s.isExperimentMode)
  const [page, setPage] = useState(0)
  const turns = readingTurns(c.text)
  return (
    <motion.div
      className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        // Chỉ gấp thẻ, không gấp luôn cả Sổ phía sau
        e.stopPropagation()
        onClose()
      }}
    >
      <motion.article
        initial={{ rotateY: 90, scale: 0.9 }}
        animate={{ rotateY: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 16 }}
        style={{ transformPerspective: 1000 }}
        onClick={(e) => e.stopPropagation()}
        className="paper paper-grain card-detail max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl border-4 border-[#8a6a3e] p-6 text-muc shadow-2xl"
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
        <CardArt id={id} />
        <p aria-live="polite" className="leading-relaxed">
          {turns[page]}
        </p>
        {turns.length > 1 && (
          <div className="card-pages">
            <button disabled={page === 0} onClick={() => setPage(page - 1)}>
              ‹ Đoạn trước
            </button>
            <span>
              {page + 1}/{turns.length}
            </span>
            <button disabled={page === turns.length - 1} onClick={() => setPage(page + 1)}>
              Đoạn sau ›
            </button>
          </div>
        )}
        <p className="mt-3 text-sm text-muc/60">Nguồn: {c.source}</p>
        {c.review === 'draft' && <p className="mt-1 text-xs text-muc/40">Bản nháp, đang chờ duyệt sử liệu.</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button onClick={onClose} className="text-base underline">
            Gấp thẻ lại
          </button>
          {!experiment && (
            <button
              onClick={() => {
                sfx('stamp')
                void downloadCard(c)
              }}
              className="rounded-full border-2 border-trien px-4 py-1.5 font-semibold text-trien hover:bg-trien/10"
            >
              ⤓ Lưu ảnh thẻ để chia sẻ
            </button>
          )}
        </div>
      </motion.article>
    </motion.div>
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
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/70"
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
            className="folio"
          >
            <div className="folio-left overflow-y-auto">
              <h2>
                <Icon name="kim" size={43} /> Sổ Hải Trình
              </h2>
              <div className="folio-keys">
                {KEY_NUMBERS.map((n) => {
                  const lit = g.unlockedNumbers[n.id]
                  return (
                    <div key={n.id} className={lit ? 'found' : ''}>
                      <Icon name={lit ? 'mo' : 'khoa'} size={21} />
                      <b>{lit ? n.value : '?'}</b>
                      <p>{lit ? n.meaning : 'Chưa giải mã'}</p>
                    </div>
                  )
                })}
              </div>
              <h3>Bốn trang, bốn thế hệ</h3>
              <ol>
                {chapters.map((c) => {
                  const done = g.completedScenes.includes(c.id)
                  return (
                    <li key={c.id} className={done ? 'read' : ''}>
                      <p>
                        <b>
                          Trang {c.page} · {c.title}
                        </b>{' '}
                        <span>({c.years})</span>
                      </p>
                      {done && <blockquote>{c.diary.text}</blockquote>}
                    </li>
                  )
                })}
              </ol>
              <div className="folio-badges">
                <Icon name="kim" size={48} />
                <div>
                  Huy hiệu<p>{g.badges.length ? g.badges.map((b) => BADGES[b]).join(' · ') : 'Chưa có huy hiệu nào.'}</p>
                </div>
                <Icon name="song" size={124} />
              </div>
            </div>
            <div className="folio-right">
              <div className="folio-tabs">
                <div role="tablist">
                  <button role="tab" aria-selected={tab === 'cards'} onClick={() => setTab('cards')}>
                    Thẻ Di Sản {g.unlockedCards.length}/18
                  </button>
                  <button role="tab" aria-selected={tab === 'settings'} onClick={() => setTab('settings')}>
                    <Icon name="cai" size={21} /> Cài đặt
                  </button>
                </div>
                <button onClick={() => st.toggleNotebook(false)} className="underline underline-offset-4" aria-label="Gấp Sổ">
                  Gấp sổ (Tab)
                </button>
              </div>
              {tab === 'cards' ? (
                <div className="folio-grid overflow-y-auto">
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
                <div className="mt-4 overflow-y-auto">
                  <SettingsPanel />
                </div>
              )}
            </div>
          </motion.section>
          {/* Thẻ mở ra phủ cả cuốn Sổ (không bị cắt trong một trang), chữ dài thì cuộn */}
          <AnimatePresence>{openCard !== null && <CardDetail id={openCard} onClose={closeCard} />}</AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
