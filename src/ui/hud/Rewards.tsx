// Phần thưởng hiện ngay khi nhận (GDD 3 "Vòng lặp của mỗi hoạt động": ... → nhận EXP và Thẻ Di Sản; GDD 5).
// Chỉ đọc gameStore: EXP tăng thì nổi "+N EXP", thẻ mới mở thì hiện thẻ nhỏ có dấu triện, bấm vào mở Sổ.
// Nghe thay đổi của store (không so trong render), nên tải lại save không bật thông báo cũ.
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { CardId } from '../../contracts/ids'
import { cardDef } from '../../content/cards'
import { useGame } from '../../state/gameStore'
import { useSettings } from '../../state/settingsStore'
import { sfx } from '../../systems/sfx'

/** Mỗi thông báo hiện bao lâu (ms) */
const SHOW_MS = 4200

type Reward = { key: number; exp: number; card?: CardId }

let seq = 0

export function Rewards() {
  const [items, setItems] = useState<Reward[]>([])
  const reduce = useReducedMotion()

  useEffect(
    () =>
      useGame.subscribe((s, p) => {
        // Đổi người chơi / chơi lại từ đầu: EXP giảm, không phải phần thưởng
        if (s.sessionCode !== p.sessionCode || s.exp < p.exp) return
        const cards = s.unlockedCards.filter((c) => !p.unlockedCards.includes(c))
        const exp = s.exp - p.exp
        if (!exp && !cards.length) return
        // EXP của việc mở thẻ đi cùng thẻ đó trong cùng một lần cập nhật
        const next: Reward[] = cards.length
          ? cards.map((card, i) => ({ key: ++seq, card, exp: i === 0 ? exp : 0 }))
          : [{ key: ++seq, exp }]
        if (cards.length) sfx('card')
        setItems((xs) => [...xs, ...next].slice(-4))
        for (const r of next) setTimeout(() => setItems((xs) => xs.filter((x) => x.key !== r.key)), SHOW_MS)
      }),
    [],
  )

  return (
    <div className="pointer-events-none absolute top-36 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
      <AnimatePresence>
        {items.map((r) =>
          r.card ? (
            <motion.button
              key={r.key}
              layout
              initial={{ opacity: 0, y: -16, rotate: reduce ? 0 : -4, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={() => useSettings.getState().toggleNotebook(true)}
              className="paper paper-grain holo pointer-events-auto flex items-center gap-3 rounded-xl border-2 border-[#8a6a3e] px-4 py-2 text-left text-muc shadow-xl"
            >
              <span className="grid h-12 w-10 shrink-0 place-items-center rounded border-2 border-trien font-serif text-lg font-bold text-trien" aria-hidden>
                {r.card}
              </span>
              <span>
                <span className="block font-serif text-base font-semibold">✦ Mở Thẻ Di Sản {r.card}</span>
                <span className="block text-base">{cardDef(r.card).title}</span>
              </span>
              {r.exp > 0 && <span className="ml-2 font-semibold text-trien">+{r.exp} EXP</span>}
            </motion.button>
          ) : (
            <motion.p
              key={r.key}
              layout
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14 }}
              className="rounded-full bg-[#4a2615] px-4 py-1.5 font-serif text-lg font-semibold text-[#ffd36b] shadow-lg"
            >
              +{r.exp} EXP
            </motion.p>
          ),
        )}
      </AnimatePresence>
    </div>
  )
}
