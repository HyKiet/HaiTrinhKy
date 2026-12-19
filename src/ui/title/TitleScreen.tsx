// Màn hình vào game (ADR-0003): bìa Sổ Hải Trình trong Phòng Lưu trữ tối, ánh đèn pin theo chuột, bụi lơ lửng
// (GDD 7 bảng màu Mở đầu: nâu tối, vàng đèn, tia đèn pin, bụi lơ lửng).
// - Bắt đầu → Hồ sơ thực tập sinh: chọn avatar (GDD 4 "Màn mở đầu"), bật Chế độ Thư thả (GDD 5, ẩn khi thực nghiệm)
// - Chơi tiếp: có tiến độ trên máy thì vào thẳng hoạt động đang dở (GDD 6 "tự động lưu")
// - Nhập mã người chơi (GDD 8): mở lại game bằng ?code=… để vào chế độ thực nghiệm
// - Cài đặt nhanh (GDD 6). Chơi lại từ đầu chỉ có ở chế độ chơi tự do (GDD 9: không làm sai lệch log thực nghiệm)
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { AVATARS } from '../../content/characters'
import { KEY_NUMBERS } from '../../content/progression'
import { sceneDef } from '../../content/scenes'
import { TITLE } from '../../content/title'
import { useGame } from '../../state/gameStore'
import { useProfile } from '../../state/profileStore'
import { resetProgress } from '../../state/resetProgress'
import { useSettings } from '../../state/settingsStore'
import { normalizeCode } from '../../systems/session'
import { sfx } from '../../systems/sfx'
import { Portrait } from '../dialogue/Portrait'
import { SettingsPanel } from '../settings/SettingsPanel'
import { EnterTransition } from './EnterTransition'

type Step = 'menu' | 'profile'
type Panel = 'settings' | 'code' | 'reset' | null

export function TitleScreen() {
  const g = useGame(
    useShallow((s) => ({
      exp: s.exp,
      scene: s.currentScene,
      done: s.completedActivities.length,
      diary: s.diarySeen.length,
      experiment: s.isExperimentMode,
      code: s.sessionCode,
      numbers: s.unlockedNumbers,
    })),
  )
  const hasProgress = g.done > 0 || g.diary > 0
  const [step, setStep] = useState<Step>('menu')
  const [panel, setPanel] = useState<Panel>(null)
  const root = useRef<HTMLDivElement>(null)
  const book = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  // Chuyển cảnh vào game: bìa Sổ lật mở, ánh sáng tràn ra từ trang sổ (EnterTransition)
  const [entering, setEntering] = useState<{ x: number; y: number } | null>(null)

  const close = () => useSettings.getState().setTitleOpen(false)
  const enter = () => {
    if (entering) return
    sfx('paper')
    const r = book.current?.getBoundingClientRect()
    if (reduce || !r) return close()
    setPanel(null)
    setEntering({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }
  const primary = () => (step === 'profile' || hasProgress ? enter() : (sfx('click'), setStep('profile')))
  const target = sceneDef(g.scene)

  // Enter: nút chính của bước đang mở (trừ khi đang gõ mã hoặc đang chuyển cảnh)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Enter' || e.target instanceof HTMLInputElement || panel === 'reset' || entering) return
      e.preventDefault()
      primary()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  // Ánh đèn pin theo chuột: chỉ đổi biến CSS, không render lại
  const onMove = (e: React.PointerEvent) => {
    const el = root.current
    if (!el) return
    el.style.setProperty('--lx', `${e.clientX}px`)
    el.style.setProperty('--ly', `${e.clientY}px`)
  }

  return (
    <motion.div
      ref={root}
      onPointerMove={onMove}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
      className="absolute inset-0 z-[60] overflow-y-auto bg-[#120d09] font-sans text-giay"
      style={{ ['--lx' as string]: '30%', ['--ly' as string]: '40%' }}
    >
      {/* Phòng tối, vệt đèn pin */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_120%,#3a2817_0%,#1b130c_55%,#0d0906_100%)]" />
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(circle at var(--lx) var(--ly), rgba(255,214,140,0.16) 0, rgba(255,214,140,0.05) 14rem, transparent 26rem)' }}
      />
      <Dust />

      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-12">
        <BookCover ref={book} numbers={g.numbers} open={!!entering} />

        <motion.section
          animate={entering ? { opacity: 0, x: 40, filter: 'blur(4px)' } : { opacity: 1, x: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.45, ease: 'easeIn' }}
          className={`paper paper-grain w-full max-w-md rounded-2xl p-6 text-muc shadow-2xl ${entering ? 'pointer-events-none' : ''}`}
          aria-live="polite"
          aria-hidden={!!entering}
        >
          <AnimatePresence mode="wait">
            {step === 'menu' ? (
              <motion.div key="menu" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
                {g.experiment && (
                  <p className="mb-3 rounded-lg bg-trien/10 px-3 py-2 text-sm">
                    <b>Mã người chơi: {g.code}</b>
                    <br />
                    {TITLE.experiment}
                  </p>
                )}
                {hasProgress ? (
                  <>
                    <p className="font-serif text-sm text-muc/60">Đang dở</p>
                    <p className="font-serif text-xl font-semibold">{sceneDef(g.scene).title}</p>
                    <p className="text-sm text-muc/70">{g.exp} EXP</p>
                    <div className="mt-4 flex flex-col gap-2">
                      <button className="stamp-btn text-lg" onClick={primary} autoFocus>
                        Chơi tiếp
                      </button>
                      {!g.experiment && <MenuButton onClick={() => setPanel(panel === 'reset' ? null : 'reset')}>Chơi lại từ đầu</MenuButton>}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button className="stamp-btn text-lg" onClick={primary} autoFocus>
                      Bắt đầu
                    </button>
                  </div>
                )}
                <div className="mt-2 flex flex-col gap-2">
                  <MenuButton onClick={() => setPanel(panel === 'settings' ? null : 'settings')} open={panel === 'settings'}>
                    Cài đặt
                  </MenuButton>
                  {!g.experiment && (
                    <MenuButton onClick={() => setPanel(panel === 'code' ? null : 'code')} open={panel === 'code'}>
                      Tôi có mã người chơi
                    </MenuButton>
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {panel && (
                    <motion.div
                      key={panel}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 rounded-xl border border-muc/15 bg-white/40 p-4">
                        {panel === 'settings' && <SettingsPanel relaxed={false} />}
                        {panel === 'code' && <CodeForm />}
                        {panel === 'reset' && (
                          <ConfirmReset
                            onCancel={() => setPanel(null)}
                            onConfirm={() => {
                              resetProgress()
                              setPanel(null)
                              setStep('profile')
                            }}
                          />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <ProfileStep key="profile" experiment={g.experiment} onBack={() => setStep('menu')} onEnter={enter} />
            )}
          </AnimatePresence>
          <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-1 border-t border-muc/15 pt-3 text-sm text-muc/60">
            {TITLE.facts.map((f) => (
              <li key={f}>· {f}</li>
            ))}
          </ul>
          <p className="mt-1 text-sm text-muc/60">{TITLE.honesty}</p>
        </motion.section>
      </div>
      {entering && <EnterTransition origin={entering} years={target.years} title={target.title} onDone={close} />}
    </motion.div>
  )
}

function MenuButton({ children, onClick, open }: { children: ReactNode; onClick: () => void; open?: boolean }) {
  return (
    <button
      onClick={() => {
        sfx('click')
        onClick()
      }}
      aria-expanded={open}
      className="rounded-full border border-muc/30 px-5 py-2 font-semibold transition hover:bg-muc/5"
    >
      {children}
    </button>
  )
}

/**
 * Bìa Sổ Hải Trình: ba ô khóa sáng theo tiến độ (GDD 3, 5).
 * `open`: bìa lật quanh gáy sang trái, lộ trang sổ đầu tiên đang phát sáng (chuyển cảnh vào game).
 */
function BookCover({ numbers, open, ref }: { numbers: Record<string, boolean>; open: boolean; ref: Ref<HTMLDivElement> }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      ref={ref}
      initial={reduce ? false : { rotateY: -25, opacity: 0, y: 20 }}
      animate={open ? { rotateY: 0, opacity: 1, y: 0, scale: 1.06 } : { rotateY: -8, opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 60, damping: 14 }}
      style={{ transformPerspective: 1400, transformStyle: 'preserve-3d' }}
      className="relative aspect-[3/4] w-[min(80vw,21rem)] shrink-0"
    >
      {/* Trang sổ đầu tiên nằm dưới bìa: nét mực mờ, phát sáng khi bìa mở */}
      <div className="paper paper-grain absolute inset-0 overflow-hidden rounded-r-2xl rounded-l-md p-8 shadow-[0_30px_60px_rgba(0,0,0,0.7)]" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="mt-4 block h-1.5 rounded-full bg-muc/25" style={{ width: `${55 + ((i * 37) % 40)}%` }} />
        ))}
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,240,200,0.95)_0%,rgba(255,210,120,0.6)_35%,transparent_70%)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: open ? 1 : 0 }}
          transition={{ delay: open ? 0.3 : 0, duration: 0.6 }}
        />
      </div>
      {/* Bìa da */}
      <motion.div
        animate={{ rotateY: open ? -165 : 0 }}
        transition={{ duration: 0.9, ease: [0.55, 0, 0.25, 1] }}
        style={{ transformOrigin: 'left center', backfaceVisibility: 'hidden' }}
        className="absolute inset-0 rounded-r-2xl rounded-l-md border-l-[14px] border-[#3d2614] bg-[radial-gradient(circle_at_30%_25%,#7a5232,#5a3b22_55%,#3d2614)] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.7),inset_0_0_30px_rgba(0,0,0,0.45)]"
      >
      <div className="absolute inset-3 rounded-r-xl rounded-l-sm border-2 border-[#d9b36a]/40" />
      <div className="relative flex h-full flex-col items-center justify-between py-4 text-center text-[#ecd29a]">
        <div>
          <p className="font-serif text-xs tracking-[0.2em] whitespace-nowrap uppercase opacity-70">{TITLE.subtitle}</p>
          <h1 className="mt-3 font-serif text-5xl font-semibold drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]">{TITLE.name}</h1>
        </div>
        <Compass />
        <div>
          <div className="flex justify-center gap-2" aria-label="Ba con số khóa trên bìa">
            {KEY_NUMBERS.map((n) => (
              <span
                key={n.id}
                className={`min-w-12 rounded border-2 px-2 py-0.5 font-serif text-lg font-bold ${
                  numbers[n.id] ? 'glow-number border-[#ffd36b] text-[#ffd36b]' : 'border-[#ecd29a]/35 text-[#ecd29a]/45'
                }`}
              >
                {numbers[n.id] ? n.value : '?'}
              </span>
            ))}
          </div>
          <p className="mt-4 font-serif text-base leading-snug italic opacity-85">{TITLE.blurb}</p>
        </div>
      </div>
      </motion.div>
    </motion.div>
  )
}

/** La bàn đồng "Ký" dập nổi trên bìa (GDD 4: hiện vật của Màn mở đầu) */
function Compass() {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28" aria-hidden>
      <circle cx="50" cy="50" r="44" fill="none" stroke="#d9b36a" strokeOpacity="0.7" strokeWidth="3" />
      <circle cx="50" cy="50" r="34" fill="none" stroke="#d9b36a" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 4" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M50 10 L54 22 L46 22 Z" fill="#d9b36a" fillOpacity="0.6" transform={`rotate(${a} 50 50)`} />
      ))}
      <motion.g
        animate={reduce ? undefined : { rotate: [18, 28, 22] }}
        transition={{ duration: 6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        style={{ originX: '50px', originY: '50px' }}
      >
        <path d="M50 18 L56 50 L50 82 L44 50 Z" fill="#b23a2b" fillOpacity="0.85" />
        <path d="M50 50 L56 50 L50 82 L44 50 Z" fill="#ecd29a" fillOpacity="0.9" />
      </motion.g>
      <circle cx="50" cy="50" r="4" fill="#3d2614" stroke="#d9b36a" strokeWidth="1.5" />
    </svg>
  )
}

/** Bụi lơ lửng trong vệt đèn (tắt khi người chơi bật giảm chuyển động) */
function Dust() {
  const reduce = useReducedMotion()
  if (reduce) return null
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 22 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
          return x - Math.floor(x)
        }
        return (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-[#ffe2a8]"
            style={{ left: `${r(1) * 100}%`, top: `${r(2) * 100}%`, opacity: 0.15 + r(3) * 0.35 }}
            animate={{ y: [0, -30 - r(4) * 40, 0], x: [0, (r(5) - 0.5) * 30, 0] }}
            transition={{ duration: 8 + r(6) * 8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )
      })}
    </div>
  )
}

function ProfileStep({ experiment, onBack, onEnter }: { experiment: boolean; onBack: () => void; onEnter: () => void }) {
  const avatar = useProfile((s) => s.avatar)
  const relaxed = useGame((s) => s.isRelaxedMode)
  const role = sceneDef('intro').role
  return (
    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}>
      <p className="font-serif text-sm text-muc/60">Hồ sơ thực tập sinh</p>
      <h2 className="font-serif text-xl font-semibold">{role}</h2>
      <p className="mt-3 text-sm font-semibold">Chọn nhân vật</p>
      <div className="mt-2 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Nhân vật">
        {AVATARS.map((a) => (
          <button
            key={a.id}
            role="radio"
            aria-checked={avatar === a.id}
            title={a.label}
            onClick={() => {
              sfx('click')
              useProfile.getState().setAvatar(a.id)
            }}
            className={`flex flex-col items-center gap-1 rounded-xl p-1 transition ${avatar === a.id ? 'bg-trien/10 ring-2 ring-trien' : 'hover:bg-muc/5'}`}
          >
            <Portrait speaker="intern" avatar={a.id} expr={avatar === a.id ? 'proud' : 'calm'} size="md" />
            <span className="text-center text-xs leading-tight text-muc/70">{a.label}</span>
          </button>
        ))}
      </div>
      {experiment ? (
        <p className="mt-4 rounded-lg bg-trien/10 px-3 py-2 text-sm">{TITLE.experiment}</p>
      ) : (
        <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-lg border border-muc/15 bg-white/40 px-3 py-2 text-sm">
          <input type="checkbox" className="mt-1" checked={relaxed} onChange={(e) => useGame.getState().setRelaxedMode(e.target.checked)} />
          <span>{TITLE.relaxed}</span>
        </label>
      )}
      <div className="mt-5 flex items-center justify-between">
        <button className="text-sm font-semibold text-muc/60 underline" onClick={onBack}>
          Quay lại
        </button>
        <button className="stamp-btn" onClick={onEnter} autoFocus>
          Vào Phòng Lưu trữ
        </button>
      </div>
    </motion.div>
  )
}

/** GDD 8: mã ẩn danh nhập ở màn hình đầu. Mã đúng dạng thì mở lại game bằng ?code= để vào chế độ thực nghiệm. */
function CodeForm() {
  const [raw, setRaw] = useState('')
  const [error, setError] = useState(false)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const code = normalizeCode(raw)
        if (!code) return setError(true)
        sfx('stamp')
        const url = new URL(location.href)
        url.search = `?code=${encodeURIComponent(code)}`
        location.assign(url.toString())
      }}
    >
      <label className="text-sm" htmlFor="htk-code">
        {TITLE.codeHelp}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="htk-code"
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value.toUpperCase())
            setError(false)
          }}
          maxLength={32}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-lg border-2 border-muc/25 bg-white/70 px-3 py-1.5 font-mono text-lg tracking-widest uppercase focus:border-trien focus:outline-none"
          aria-invalid={error}
        />
        <button type="submit" className="stamp-btn shrink-0">
          Vào
        </button>
      </div>
      {error && (
        <p className="mt-2 text-sm text-trien" role="alert">
          ✗ Mã chưa đúng dạng. {TITLE.codeHelp}
        </p>
      )}
    </form>
  )
}

function ConfirmReset({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div>
      <p className="text-sm">Xóa tiến độ trên máy này và bắt đầu lại từ Màn mở đầu?</p>
      <div className="mt-3 flex justify-end gap-2">
        <button className="rounded-full border border-muc/30 px-4 py-1.5 text-sm font-semibold" onClick={onCancel}>
          Thôi
        </button>
        <button className="stamp-btn text-sm" onClick={onConfirm}>
          Xóa và bắt đầu lại
        </button>
      </div>
    </div>
  )
}
