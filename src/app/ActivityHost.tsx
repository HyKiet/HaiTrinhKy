// Điều phối màn chơi: chọn sân khấu (sa bàn, góc nhìn thứ nhất, bàn làm việc 2D) theo hoạt động đang làm,
// đặt component hoạt động lên trên, cho chọn thứ tự khi GDD cho phép, và lật trang Sổ khi xong màn.
// Mở màn: trang nhật ký của một thế hệ (GDD 3 "Sợi chỉ đỏ"). Vào khoảnh khắc cận cảnh 3/4: sa bàn lướt sát công trình
// trước (CLOSEUP_ENTER_MS), rồi màn đen mờ dần sang cảnh cận cảnh (GDD 3, ADR-0002).
// Màn dẫn truyện bằng khung thoại (content/narration.ts): bắt đầu hoạt động thì nhân vật nói lời dẫn (cảnh cận cảnh tự
// nói khi máy quay đã lướt xuống, xem chapters/ch1/IslandActivity.tsx).
import { motion } from 'motion/react'
import { createElement, useEffect, useRef, useState } from 'react'
import { ACTIVITY_COMPONENTS } from '../chapters/registry'
import type { ActivityId } from '../contracts/ids'
import { cardDef } from '../content/cards'
import { BADGES, KEY_NUMBERS } from '../content/progression'
import { activityBeat, BEATS, isNarrated } from '../content/narration'
import { activityDef, nextScene, sceneDef } from '../content/scenes'
import { DioramaCanvas } from '../engine3d/diorama/DioramaCanvas'
import { World } from '../engine3d/World'
import { closeupMood, closeupScene, dioramaLayer } from '../scenes3d'
import { dialogueOpen, useDialogue } from '../state/dialogueStore'
import { useDiorama } from '../state/dioramaStore'
import { useCloseup } from '../state/closeupStore'
import { useGame } from '../state/gameStore'
import { useQuest } from '../state/questStore'
import { thirdPersonFor } from '../systems/cameraMode'
import { availableActivities } from '../systems/flow'
import { flushAll, pendingLogs, telemetryConfigured, track, sessionInfo } from '../systems/telemetry'
import { CabinetRoom } from '../ui/activity/CabinetRoom'
import { ActivityStub } from '../ui/activity/ActivityStub'
import { CloseupHud } from '../ui/hud/CloseupHud'
import { ArchiveDesk, StampButton } from '../ui/kit/parts'
import { DiaryPage } from '../ui/notebook/DiaryPage'
import { Appraisal, ArchiveShelf } from '../chapters/outro/OutroActivities'

/** Sa bàn lướt sát hiện trường bao lâu trước khi chuyển sang cảnh cận cảnh (ms) */
const CLOSEUP_ENTER_MS = 1300
/** Chờ bảng hoạt động hiện xong rồi nhân vật mới nói (ms) */
const BEAT_DELAY_MS = 500
/** Màn mở đầu: chờ sa bàn dâng xong (engine3d/diorama RISE) rồi thực tập sinh mới thốt lên (ms) */
const RISE_BEAT_DELAY_MS = 2800

export function ActivityHost() {
  const scene = useGame((s) => s.currentScene)
  const current = useGame((s) => s.currentActivity)
  const completed = useGame((s) => s.completedActivities)
  const def = sceneDef(scene)
  const available = availableActivities(def, completed)
  const act = current ? activityDef(current) : undefined
  const Closeup = closeupScene(current)
  const Layer = dioramaLayer(current)
  const diarySeen = useGame((s) => s.diarySeen.includes(scene))
  const stage = act?.stage ?? 'sandtable'
  const wantsCloseup = stage === 'closeup' && !!Closeup
  const [readyFor, setReadyFor] = useState<string | null>(null)
  useEffect(() => {
    if (!wantsCloseup) return
    const t = setTimeout(() => setReadyFor(current), CLOSEUP_ENTER_MS)
    return () => clearTimeout(t)
  }, [wantsCloseup, current])
  const closeup = wantsCloseup && readyFor === current

  // Một hoạt động duy nhất được làm tiếp thì vào thẳng; save cũ trỏ tới hoạt động không còn hợp lệ thì bỏ
  useEffect(() => {
    const g = useGame.getState()
    if (current && !available.includes(current)) useGame.setState({ currentActivity: null })
    else if (!current && available.length === 1 && diarySeen) g.startActivity(available[0])
  }, [current, available, diarySeen])

  // Trạng thái 3D tạm thời (thuyền, phao, điểm đo, công trình dựng dở) thuộc về từng hoạt động
  useEffect(() => useDiorama.getState().reset(), [current])
  // Hội thoại của hoạt động trước không nói tiếp sang hoạt động sau
  useEffect(() => useDialogue.getState().clear(), [current])
  // Dòng nhắc theo bước của hoạt động trước cũng vậy
  useEffect(() => useQuest.getState().setStep(null), [current])

  // Màn dẫn truyện: vào hoạt động thì nhân vật nói lời dẫn; hoạt động đầu tiên của màn thêm lời vào màn.
  // Cảnh cận cảnh tự nói khi máy quay đã lướt xuống; hoạt động cận cảnh chưa có cảnh 3D thì nói ở đây như sa bàn.
  useEffect(() => {
    if (!diarySeen || !current || !isNarrated(current) || wantsCloseup) return
    const a = activityDef(current)
    if (!a) return
    const first = !sceneDef(scene).activities.some((x) => useGame.getState().completedActivities.includes(x.id))
    const delay = current === 'intro.sandtable' ? RISE_BEAT_DELAY_MS : BEAT_DELAY_MS
    const t = setTimeout(() => useDialogue.getState().say(activityBeat(a, first)), delay)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ nói một lần khi vào hoạt động
  }, [current, diarySeen])

  // Bảng tự chọn thứ tự: NPC của màn hỏi người chơi muốn làm việc nào trước
  const picking = diarySeen && !act && available.length > 1
  useEffect(() => {
    const lines = BEATS.pick[scene]
    if (!picking || !lines) return
    const t = setTimeout(() => useDialogue.getState().say(lines), BEAT_DELAY_MS)
    return () => clearTimeout(t)
  }, [picking, scene])

  useEffect(() => {
    const view = closeup ? 'closeup' : 'map'
    if (useCloseup.getState().view !== view) useCloseup.getState().setView(view)
  }, [closeup])

  const Comp = act ? (ACTIVITY_COMPONENTS[act.id] ?? ActivityStub) : null

  const task = diarySeen && act && Comp ? <Comp key={act.id} def={act} /> : null
  return (
    <>
      {closeup && Closeup ? (
        <>
          <World mood={closeupMood(current)}>{createElement(Closeup)}</World>
          <CloseupHud tpp={thirdPersonFor(current)} />
        </>
      ) : stage === 'desk' ? (
        <ArchiveDesk>{null}</ArchiveDesk>
      ) : (
        <DioramaCanvas>{Layer && createElement(Layer)}</DioramaCanvas>
      )}
      <motion.div
        // Đổi sân khấu (sa bàn ↔ cận cảnh ↔ bàn 2D) thì hiện dần từ bóng tối, không nhảy cảnh
        key={closeup ? 'closeup' : stage === 'desk' ? 'desk' : 'map'}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-[35] bg-black"
      />
      {!diarySeen && <DiaryPage scene={scene} />}
      {current === 'intro.flashlight' && task ? <CabinetRoom>{task}</CabinetRoom> : task}
      {picking && <ActivityPicker ids={available} />}
      {!act && available.length === 0 && (scene === 'outro' ? <GameEnd /> : <SceneComplete />)}
    </>
  )
}

/** GDD 3: Chương 1 và Chương 4 cho tự chọn thứ tự hoạt động. */
function ActivityPicker({ ids }: { ids: ActivityId[] }) {
  // Nhường chỗ cho khung thoại khi NPC đang hỏi
  const talking = useDialogue(dialogueOpen)
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={talking ? { opacity: 0, y: 60 } : { opacity: 1, y: 0 }}
      aria-hidden={talking}
      className={`task-picker paper absolute bottom-4 left-1/2 z-20 w-[min(94vw,48rem)] -translate-x-1/2 rounded-2xl p-5 text-muc shadow-2xl ${talking ? 'pointer-events-none' : ''}`}
    >
      <h2 className="font-serif text-xl font-semibold">Bạn muốn làm việc nào trước?</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {ids.map((id) => {
          const a = activityDef(id)!
          return (
            <button
              key={id}
              onClick={() => useGame.getState().startActivity(a.id)}
              className="rounded-xl border-2 border-trien/30 bg-white/60 p-4 text-left transition hover:-translate-y-0.5 hover:border-trien"
            >
              <span className="font-serif text-sm text-muc/60">
                {a.key} · khoảng {a.minutes.toString().replace('.', ',')} phút
              </span>
              <span className="block font-serif text-lg font-semibold">{a.title}</span>
              <span className="mt-1 block text-[15px] leading-snug text-muc/80">{a.does}</span>
            </button>
          )
        })}
      </div>
    </motion.section>
  )
}

/** Xong một màn: trang Sổ sáng lên, con số khóa phát sáng, thẻ và huy hiệu mới (GDD 3 vòng lặp của cả game). */
function SceneComplete() {
  const scene = useGame((s) => s.currentScene)
  const def = sceneDef(scene)
  const next = nextScene(scene)
  return (
    <motion.div
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.section
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="chapter-seal paper w-full max-w-lg rounded-2xl p-6 text-center text-muc shadow-2xl"
      >
        <p className="font-serif text-sm text-muc/60">{def.page ? `Trang ${def.page} của Sổ Hải Trình sáng lên` : def.title}</p>
        <h2 className="mt-1 font-serif text-2xl font-semibold">{def.title}</h2>
        {def.numbers.length > 0 && (
          <p className="mt-3 font-serif text-3xl font-bold text-trien">
            {def.numbers.map((n) => KEY_NUMBERS.find((k) => k.id === n)!.value).join(' · ')}
          </p>
        )}
        {def.cards.length > 0 && (
          <p className="mt-3 text-[15px]">
            Mở Thẻ Di Sản {def.cards[0]}–{def.cards[def.cards.length - 1]}: {def.cards.map((c) => cardDef(c).title).join('; ')}
          </p>
        )}
        {def.badge && <p className="mt-3 font-semibold text-trien">Huy hiệu: {BADGES[def.badge]}</p>}
        {next && (
          <div className="mt-5">
            <StampButton onClick={() => useGame.getState().goTo(next)}>Lật sang trang tiếp</StampButton>
          </div>
        )}
      </motion.section>
    </motion.div>
  )
}

/**
 * Hết game. Buổi thực nghiệm: chờ gửi xong log rồi mới mời làm post-test; mất mạng thì báo cho người điều phối
 * (log vẫn nằm trong máy và tự gửi khi có mạng).
 */
function GameEnd() {
  const experiment = useGame((s) => s.isExperimentMode)
  const [state, setState] = useState<'sending' | 'done' | 'pending'>('sending')
  const ended = useRef(false)
  useEffect(() => {
    if (!ended.current) {
      ended.current = true
      const g = useGame.getState()
      track('session_end', { ...sessionInfo({ isRelaxedMode: g.isRelaxedMode, isExperimentMode: g.isExperimentMode }), reason: 'finished' })
    }
    void flushAll().then((ok) => setState(ok ? 'done' : 'pending'))
  }, [])
  const [extra, setExtra] = useState<'archive' | 'appraisal' | null>(null)
  if (extra === 'archive')
    return (
      <ArchiveDesk>
        <ArchiveShelf onClose={() => setExtra(null)} />
      </ArchiveDesk>
    )
  if (extra === 'appraisal')
    return (
      <ArchiveDesk>
        <Appraisal onClose={() => setExtra(null)} />
      </ArchiveDesk>
    )
  return (
    <ArchiveDesk>
      <div className="flex min-h-full items-center justify-center p-6">
        <section className="journey-end paper paper-grain w-full max-w-lg rounded-2xl p-6 text-center text-muc shadow-2xl">
          <h2 className="font-serif text-2xl font-semibold">Hải trình đã được viết tiếp</h2>
          <p className="mt-3 leading-relaxed">Cảm ơn bạn đã cùng gia tộc giữ gìn Sổ Hải Trình.</p>
          {/* Mục tùy chọn sau màn kết (GDD 4). Buổi thực nghiệm ẩn đi để không kéo dài thời gian trước post-test. */}
          {!experiment && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button className="rounded-full border border-muc/30 px-4 py-2 font-semibold" onClick={() => setExtra('archive')}>
                Kho Tư Liệu Thật
              </button>
              <button className="rounded-full border border-muc/30 px-4 py-2 font-semibold" onClick={() => setExtra('appraisal')}>
                Góc Giám Định Sử Học
              </button>
            </div>
          )}
          {experiment && (
            <p className="mt-4 rounded-lg bg-muc/5 px-3 py-2" aria-live="polite">
              {state === 'sending' && 'Đang lưu kết quả…'}
              {state === 'done' && 'Đã lưu xong. Mời bạn chuyển sang làm phiếu khảo sát sau trải nghiệm.'}
              {state === 'pending' &&
                (telemetryConfigured()
                  ? `Chưa gửi được ${pendingLogs()} dòng log (mất mạng?). Hãy báo người điều phối; dữ liệu vẫn lưu trong máy.`
                  : 'Bản chạy thử chưa nối Supabase: log chỉ nằm trong máy.')}
            </p>
          )}
        </section>
      </div>
    </ArchiveDesk>
  )
}
