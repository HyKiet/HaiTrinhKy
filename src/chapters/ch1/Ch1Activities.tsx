// Chương 1 (GDD 4): 1A Hải trình, 1C Đo rạn Trường Sa, Kết chương Đại Nam Nhất Thống Toàn Đồ.
// 1B Dựng mốc nằm ở IslandActivity.tsx (khoảnh khắc đặt chân).
// Dẫn truyện bằng khung thoại (content/narration.ts): Cai thuyền nói ở mỗi chặng, mỗi bước; xong hoạt động thì nói hết
// lượt rồi mới sang việc sau. Làm sai: chân dung Cai thuyền lo lắng hiện cạnh lời giải thích.
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LEGS, MAP_1838, OLD_MAP, OLD_MAP_ROUTE, REEF_POINTS, REEF_TOLERANCE, SAFE_DEPTH, WESTERN_RECORDS } from '../../content/ch1Voyage'
import { BEATS, legLine, reactor } from '../../content/narration'
import { VOYAGE_QUEST } from '../../content/quests'
import { reefTargets } from '../../scenes3d/layers/geometry'
import { useDialogue } from '../../state/dialogueStore'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { useQuest } from '../../state/questStore'
import { sfx } from '../../systems/sfx'
import { DeskFrame, FailNote, Meter, SheetFrame, useAssist } from '../../ui/activity/Frames'
import type { ActivityProps } from '../../ui/activity/types'
import { Seagull } from '../../ui/kit/Seagull'
import { SlotMatch } from '../../ui/minigames/slotMatch/SlotMatch'

const game = () => useGame.getState()
const say = (...args: Parameters<ReturnType<typeof useDialogue.getState>['say']>) => useDialogue.getState().say(...args)

/** Bảng giấy giữa màn hình, sa bàn mờ phía sau */
function Overlay({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-20 overflow-y-auto bg-black/55 px-4 pt-28 pb-6">
      <p className="mb-3 text-center font-serif text-xl text-[#f3ead6]">{title}</p>
      {children}
    </motion.div>
  )
}

// ---------- 1A Hải trình ----------

/** Phím chọn luồng (GDD 6: lái thuyền bằng W A S D). Mũi thuyền hướng đông: trái là bắc, thẳng là giữa, phải là nam. */
const CHANNEL_KEYS: Record<string, number> = { KeyA: 0, Digit1: 0, KeyW: 1, Digit2: 1, KeyD: 2, Digit3: 2 }
const CHANNEL_KEY_LABEL = ['A', 'W', 'D']

export function Voyage({ def }: ActivityProps) {
  const [step, setStep] = useState<'map' | 'sail' | 'records'>('map')
  const [assisted, setAssisted] = useState(false)
  const [supply, setSupply] = useState(100)
  const [fail, setFail] = useState<{ text: string; id: number } | null>(null)
  const [resupplyAsk, setResupplyAsk] = useState(false)
  const voyage = useDiorama((s) => s.voyage)
  const channelPick = useDiorama((s) => s.channelPick)
  const { level, canAssist } = useAssist(def, { resetKey: step })
  const leg = LEGS[Math.min(voyage.leg, LEGS.length - 1)]
  const sounded = voyage.sounded
  const sailing = voyage.phase === 'sailing'
  const sound = () => {
    if (useDiorama.getState().voyage.sounded) return
    sfx('click')
    useDiorama.getState().setVoyage({ sounded: true })
  }
  const assist = () => {
    setAssisted(true)
    useDiorama.getState().setVoyage({ sounded: true })
  }

  const nextLeg = () => {
    setResupplyAsk(false)
    setFail(null)
    const n = useDiorama.getState().voyage.leg + 1
    if (n >= LEGS.length) {
      useDiorama.getState().setVoyage({ leg: LEGS.length, channel: null, phase: 'idle', sounded: false })
      setTimeout(() => setStep('records'), 600)
    } else useDiorama.getState().setVoyage({ leg: n, channel: null, phase: 'idle', sounded: false })
  }

  const choose = (c: number) => {
    const v = useDiorama.getState().voyage
    if (v.phase !== 'idle' || v.leg >= LEGS.length) return
    sfx('wave', { volume: 0.5 })
    setFail(null)
    useDiorama.getState().setVoyage({ channel: c, phase: 'sailing' })
  }

  // Thuyền báo tới cuối luồng hoặc mắc cạn
  const handled = useRef('')
  useEffect(() => {
    const key = `${voyage.leg}:${voyage.phase}`
    if (handled.current === key) return
    handled.current = key
    if (voyage.phase === 'grounded') {
      sfx('bad')
      sfx('wave')
      game().failAttempt(def.id, `reef:leg${voyage.leg + 1}`)
      setFail({ text: def.fail, id: Date.now() })
    }
    if (voyage.phase === 'arrived') {
      sfx('ok')
      setSupply((s) => Math.max(0, s - leg.cost))
      if (leg.resupply) setResupplyAsk(true)
      else nextLeg()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voyage])

  // Mỗi chặng mới: Cai thuyền nói về luồng nước trước mặt (chặng đầu nói thêm lời khen ghép hải đồ)
  useEffect(() => {
    if (step !== 'sail' || voyage.leg >= LEGS.length) return
    say([...(voyage.leg === 0 ? BEATS.mapDone : []), legLine(LEGS[voyage.leg].line)])
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ nói khi sang chặng mới
  }, [step, voyage.leg])
  useEffect(() => {
    if (step === 'records') say(BEATS.recordsIntro)
  }, [step])

  // Dòng nhắc nhiệm vụ ở góc trên theo bước (GDD 6)
  useEffect(() => {
    const q =
      step === 'map'
        ? VOYAGE_QUEST.map
        : step === 'records'
          ? VOYAGE_QUEST.records
          : resupplyAsk
            ? VOYAGE_QUEST.resupply
            : VOYAGE_QUEST.sail(Math.min(voyage.leg + 1, LEGS.length), LEGS.length)
    useQuest.getState().setStep(q)
  }, [step, resupplyAsk, voyage.leg])

  // Báo lớp 3D khi nào đang lái thuyền để hiện phao luồng bấm được
  useEffect(() => {
    useDiorama.getState().setVoyage({ steering: step === 'sail' && !resupplyAsk })
    return () => useDiorama.getState().setVoyage({ steering: false })
  }, [step, resupplyAsk])

  // Bấm phao trên sa bàn (GDD 6: nhấp vào điểm muốn đến)
  useEffect(() => {
    if (channelPick && step === 'sail' && !resupplyAsk) choose(channelPick.channel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelPick])

  // Bàn phím phụ: A / W / D (hoặc 1 / 2 / 3) chọn luồng, S thả dây dò
  useEffect(() => {
    if (step !== 'sail' || resupplyAsk) return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.target instanceof HTMLInputElement) return
      if (e.code === 'KeyS') return sound()
      const c = CHANNEL_KEYS[e.code]
      if (c !== undefined) choose(c)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, resupplyAsk])

  if (step === 'map')
    return (
      <Overlay title="Ghép hải đồ chép tay">
        <SlotMatch
          set={OLD_MAP}
          reveal={assisted}
          failText={def.fail}
          failSpeaker={reactor(def.id)}
          route={OLD_MAP_ROUTE}
          onWrong={(_, item) => game().failAttempt(def.id, `map:${item.id}`)}
          onDone={() => {
            game().unlockCard(1)
            setStep('sail')
          }}
        />
        <Seagull level={level} hints={['Bãi Cát Vàng nằm giữa biển, xa bờ nhất.', 'Kéo "Bãi Cát Vàng" vào ô ngoài khơi.']} canAssist={canAssist} onAssist={assist} />
      </Overlay>
    )

  if (step === 'records')
    return (
      <Overlay title="Xếp hai trang ghi chép">
        <SlotMatch
          set={WESTERN_RECORDS}
          reveal={assisted}
          failText="Đọc lại nguồn ghi chép: thư viết trên tàu Amphitrite ra đời trước, chuyện cắm cờ năm 1816 diễn ra sau."
          failSpeaker={reactor(def.id)}
          onWrong={(_, item) => game().failAttempt(def.id, `records:${item.id}`)}
          onDone={() => say(BEATS.recordsDone, () => game().completeActivity({ activityId: def.id, assisted }))}
        />
        <Seagull level={level} hints={['Thư trên tàu Amphitrite viết đầu thế kỷ XVIII.', 'Amphitrite vào ô 1701–1702, chuyện cắm cờ vào ô 1816.']} canAssist={canAssist} onAssist={() => setAssisted(true)} />
      </Overlay>
    )

  return (
    <SheetFrame def={def} onAssist={assist} hideLine>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-serif text-lg font-semibold">{leg.title}</p>
        <span className="text-sm text-muc/60">Chặng {Math.min(voyage.leg + 1, 3)}/3</span>
      </div>
      <div className="mt-1">
        <Meter value={supply / 100} label="Lương thực, nước" tone="ngoc" />
        {supply <= 0 && <p className="mt-1 text-sm text-muc/70">Hết lương. Cả đội đói lả, nhưng thuyền vẫn đi tiếp.</p>}
      </div>
      {resupplyAsk ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className="stamp-btn"
            onClick={() => {
              sfx('paper')
              setSupply((s) => Math.min(100, s + 45))
              nextLeg()
            }}
          >
            {leg.resupply}
          </button>
          <button className="rounded-full border border-muc/30 px-4 py-2 font-semibold" onClick={nextLeg}>
            Đi tiếp
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              disabled={sounded || sailing}
              onClick={sound}
              aria-keyshortcuts="S"
              className="rounded-full border-2 border-[#2fa3a8] px-4 py-1.5 font-semibold text-[#1c5f86] disabled:opacity-40"
            >
              ⚓ Thả dây dò <kbd className="ml-1 text-xs opacity-60">S</kbd>
            </button>
            {leg.channels.map((c, i) => {
              const safe = c.depth >= SAFE_DEPTH
              return (
                <button
                  key={c.label}
                  disabled={sailing}
                  onClick={() => choose(i)}
                  aria-keyshortcuts={CHANNEL_KEY_LABEL[i]}
                  className={`rounded-xl border-2 bg-white/60 px-3 py-1.5 text-left transition hover:-translate-y-0.5 disabled:opacity-40 ${
                    assisted && safe ? 'border-[#ffd36b] ring-4 ring-[#ffd36b]/50' : 'border-muc/25 hover:border-trien'
                  }`}
                >
                  <span className="block font-semibold">
                    {c.label} <kbd className="text-xs font-normal opacity-50">{CHANNEL_KEY_LABEL[i]}</kbd>
                  </span>
                  <span className="block text-xs text-muc/60">{sounded ? `Dây dò: ${c.depth} sải` : 'Chưa dò'}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-1 text-sm text-muc/60">Hoặc nhấp vào phao của luồng trên sa bàn.</p>
          {voyage.phase === 'grounded' && (
            <>
              <FailNote text={fail?.text ?? def.fail} id={fail?.id} speaker={reactor(def.id)} />
              <button
                className="mt-2 rounded-full border border-muc/30 px-4 py-1.5 text-sm font-semibold"
                onClick={() => useDiorama.getState().setVoyage({ channel: null, phase: 'idle' })}
              >
                Lùi thuyền, chọn lại
              </button>
            </>
          )}
        </>
      )}
    </SheetFrame>
  )
}

// ---------- 1C Đo rạn Trường Sa ----------

export function Reef({ def }: ActivityProps) {
  const picks = useDiorama((s) => s.reefPicks)
  const lastPick = useDiorama((s) => s.lastPick)
  const [fail, setFail] = useState<number | null>(null)
  const hits = picks.filter((p) => p.hit).length
  const misses = picks.length - hits

  useEffect(() => {
    useDiorama.getState().setPickMode('reef')
    return () => useDiorama.getState().setPickMode(null)
  }, [])

  useEffect(() => {
    if (!lastPick) return
    const found = useDiorama.getState().reefPicks.filter((p) => p.hit)
    const target = reefTargets().find(
      (t) => Math.hypot(t.x - lastPick.x, t.z - lastPick.z) <= REEF_TOLERANCE && !found.some((f) => f.x === t.x && f.z === t.z),
    )
    if (target) {
      sfx('pop')
      useDiorama.getState().addReefPick({ ...target, hit: true })
    } else {
      sfx('miss')
      useDiorama.getState().addReefPick({ x: lastPick.x, z: lastPick.z, hit: false })
      game().failAttempt(def.id, 'reef:miss')
      setFail(lastPick.at)
    }
  }, [lastPick, def.id])

  const ended = useRef(false)
  useEffect(() => {
    if (hits < REEF_POINTS || ended.current) return
    ended.current = true
    sfx('ok')
    const accuracy = hits / (hits + misses)
    const t = setTimeout(() => say(BEATS.reefDone, () => game().completeActivity({ activityId: def.id, accuracy })), 900)
    return () => clearTimeout(t)
  }, [hits, misses, def.id])

  return (
    <SheetFrame def={def} onAssist={() => useDiorama.getState().setShowTargets(true)}>
      <Meter value={hits / REEF_POINTS} label={`Điểm đo ${hits}/${REEF_POINTS}`} />
      <p className="mt-1 text-sm text-muc/60">Chấm trượt: {misses}. Độ chính xác càng cao, EXP càng nhiều.</p>
      {fail && <FailNote text={def.fail} id={fail} speaker={reactor(def.id)} />}
    </SheetFrame>
  )
}

// ---------- Kết chương: Đại Nam Nhất Thống Toàn Đồ ----------

export function Map1838({ def }: ActivityProps) {
  const [assisted, setAssisted] = useState(false)
  return (
    <DeskFrame def={def} onAssist={() => setAssisted(true)}>
      <SlotMatch
        set={MAP_1838}
        reveal={assisted}
        failText={def.fail}
        failSpeaker={reactor(def.id)}
        onWrong={(_, item) => game().failAttempt(def.id, `map1838:${item.id}`)}
        onDone={() => {
          sfx('stamp')
          say(BEATS.map1838Done, () => game().completeActivity({ activityId: def.id, assisted }))
        }}
      />
    </DeskFrame>
  )
}
