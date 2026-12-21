// Bìa và la bàn trong Phòng Lưu trữ. Ba khóa, tiêu đề và lệnh đều là chữ thật (GDD 5–7).
// - Bắt đầu → Hồ sơ thực tập sinh: chọn avatar (GDD 4 "Màn mở đầu"), bật Chế độ Thư thả (GDD 5, ẩn khi thực nghiệm)
// - Chơi tiếp: có tiến độ trên máy thì vào thẳng hoạt động đang dở (GDD 6 "tự động lưu")
// - Nhập mã người chơi (GDD 8): mở lại game bằng ?code=… để vào chế độ thực nghiệm
// - Cài đặt nhanh (GDD 6). Chơi lại từ đầu chỉ có ở chế độ chơi tự do (GDD 9: không làm sai lệch log thực nghiệm)
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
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
import { Icon } from '../kit/Icon'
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
  const primary = () => (step === 'profile' || hasProgress ? enter() : (sfx('click'), setPanel(null), setStep('profile')))
  const target = sceneDef(g.scene)

  // Enter: nút chính của bước đang mở (trừ khi đang gõ mã hoặc đang chuyển cảnh)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Enter' || panel || entering || (e.target instanceof HTMLElement && e.target.closest('button,input,select'))) return
      e.preventDefault()
      primary()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  return (
    <motion.div exit={{ opacity: 0, transition: { duration: 0.25 } }} className="title-room absolute inset-0 z-[60] overflow-y-auto">
      <div className="title-layout">
        <div ref={book} className="title-origin" aria-hidden />
        <motion.section
          animate={{ opacity: entering ? 0 : 1 }}
          aria-live="polite"
          aria-hidden={!!entering}
          className={step === 'profile' ? 'paper profile-sheet' : 'title-menu'}
        >
          {step === 'menu' ? (
            <>
              <div className="title-mark">
                <Icon name="kim" size={53} />
              </div>
              <p className="title-sub">{TITLE.subtitle}</p>
              <h1>
                {TITLE.name.slice(0, TITLE.name.lastIndexOf(' ') + 1)}
                <em>{TITLE.name.slice(TITLE.name.lastIndexOf(' ') + 1)}</em>
              </h1>
              <p className="title-blurb">{TITLE.blurb}</p>
              <div className="title-keys" aria-label="Ba con số khóa trên bìa">
                {KEY_NUMBERS.map((n) => (
                  <span key={n.id} className={g.numbers[n.id] ? 'lit' : undefined}>
                    {g.numbers[n.id] ? n.value : '?'}
                  </span>
                ))}
              </div>
              {g.experiment && (
                <p className="title-status">
                  <b>Mã người chơi: {g.code}</b>
                  <br />
                  {TITLE.experiment}
                </p>
              )}
              {hasProgress && (
                <p className="title-status">
                  Đang dở
                  <br />
                  <b>{target.title}</b> · {g.exp} EXP
                </p>
              )}
              <div className="title-actions">
                <button className="stamp-btn" onClick={primary} autoFocus>
                  {hasProgress ? 'Chơi tiếp' : 'Bắt đầu'}
                  <Icon name="tiep" />
                </button>
                {hasProgress && !g.experiment && (
                  <MenuButton onClick={() => setPanel(panel === 'reset' ? null : 'reset')} open={panel === 'reset'}>
                    Chơi lại từ đầu
                  </MenuButton>
                )}
                <MenuButton onClick={() => setPanel(panel === 'settings' ? null : 'settings')} open={panel === 'settings'}>
                  <Icon name="cai" /> Cài đặt
                </MenuButton>
                {!g.experiment && (
                  <MenuButton onClick={() => setPanel(panel === 'code' ? null : 'code')} open={panel === 'code'}>
                    <Icon name="ma" /> Tôi có mã người chơi
                  </MenuButton>
                )}
              </div>
            </>
          ) : (
            <ProfileStep experiment={g.experiment} onBack={() => setStep('menu')} onEnter={enter} />
          )}
        </motion.section>
        {panel && (
          <section className="paper title-panel">
            <h2>{panel === 'settings' ? 'Cài đặt' : panel === 'code' ? 'Tôi có mã người chơi' : 'Chơi lại từ đầu'}</h2>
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
          </section>
        )}
        <footer className="title-info">
          <ul>
            {TITLE.facts.map((fact, i) => (
              <li key={fact}>
                <Icon name={(['gio', 'chuot', 'nghe'] as const)[i]} size={21} />
                {fact}
              </li>
            ))}
          </ul>
          <p>{TITLE.honesty}</p>
        </footer>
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
      className="title-secondary"
    >
      {children}
    </button>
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
        if (!code) {
          sfx('bad')
          return setError(true)
        }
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
          autoFocus
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value.toUpperCase())
            setError(false)
          }}
          maxLength={32}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 w-full rounded-lg border-2 border-muc/25 bg-white/70 px-3 py-1.5 font-mono text-lg tracking-wide uppercase focus:border-trien focus:outline-none"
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
