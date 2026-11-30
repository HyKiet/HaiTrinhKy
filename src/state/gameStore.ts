// Trạng thái game dùng chung (GDD 8 "Cấu trúc GameState"). Tiến độ lưu theo mã người chơi (systems/session.ts)
// và tự lưu sau mỗi hoạt động (GDD 6). Mọi log tiến trình ghi ở đây, để UI và cảnh 3D không phải tự gọi log.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { MinigameResult } from '../contracts/activity'
import { initialGameState, type FullGameState } from '../contracts/gameState'
import type { ActivityId, CardId, OptionalItem, SceneId } from '../contracts/ids'
import { activityDef, nextScene, sceneDef, sceneOfActivity } from '../content/scenes'
import { EXP } from '../content/progression'
import { shouldAutoResolve, type HintLevel } from '../systems/assist'
import { isSceneComplete } from '../systems/flow'
import { SESSION } from '../systems/session'
import { track } from '../systems/telemetry'
import { browserStorage } from './memoryStorage'

export interface GameActions {
  goTo: (scene: SceneId) => void
  startActivity: (id: ActivityId) => void
  /** Người chơi làm sai một lần (GDD 5: hậu quả, giải thích ≤ 2 câu, làm lại đoạn ngắn) */
  failAttempt: (id: ActivityId, errorType: string) => void
  recordHint: (id: ActivityId, level: Exclude<HintLevel, 0>) => void
  /** Đã đủ điều kiện để hải âu làm giúp chưa */
  canAutoResolve: (id: ActivityId) => boolean
  completeActivity: (result: Omit<MinigameResult, 'firstTry' | 'assisted'> & Partial<Pick<MinigameResult, 'firstTry' | 'assisted'>>) => void
  /** Mục tùy chọn (Trang Tưởng niệm): mở xem hay bỏ qua đều cho đi tiếp, không tính điểm */
  finishOptional: (id: ActivityId, item: OptionalItem, skipped: boolean) => void
  unlockCard: (id: CardId) => void
  /** Đọc lại thẻ trong Sổ: ghi thời gian đọc (GDD 8 card_opened) */
  readCard: (id: CardId, readMs: number) => void
  completeScene: (scene: SceneId) => void
  setRelaxedMode: (on: boolean) => void
  /** Đã đọc xong trang nhật ký mở màn */
  closeDiary: (scene: SceneId) => void
  reset: () => void
}

export type GameStore = FullGameState & GameActions

const freshState = (): FullGameState => ({
  ...initialGameState(),
  sessionCode: SESSION.code,
  isExperimentMode: SESSION.isExperimentMode,
})

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      ...freshState(),

      goTo: (currentScene) => set({ currentScene, currentActivity: null }),

      startActivity: (id) => {
        const s = get()
        if (s.completedActivities.includes(id) || s.currentActivity === id) return
        track('activity_start', {}, id)
        set({ currentActivity: id, activityStartedAt: Date.now() })
      },

      failAttempt: (id, errorType) => {
        const attempt = (get().attemptCounts[id] ?? 0) + 1
        track('attempt_fail', { errorType, attempt }, id)
        set((s) => ({ attemptCounts: { ...s.attemptCounts, [id]: attempt } }))
      },

      recordHint: (id, level) => {
        track('hint_shown', { level }, id)
        set((s) => ({ hintCounts: { ...s.hintCounts, [id]: (s.hintCounts[id] ?? 0) + 1 } }))
      },

      canAutoResolve: (id) => shouldAutoResolve(get().attemptCounts[id] ?? 0, get().hintCounts[id] ?? 0),

      completeActivity: ({ activityId: id, accuracy, firstTry, assisted = false }) => {
        const s = get()
        if (s.completedActivities.includes(id)) return
        const def = activityDef(id)
        const fails = s.attemptCounts[id] ?? 0
        const first = firstTry ?? (fails === 0 && !assisted)
        const scored = def?.kind === 'play'
        const acc = def?.measured ? Math.min(1, Math.max(0, accuracy ?? 0)) : 0
        const gained = scored ? EXP.activity + (first ? EXP.firstTry : 0) + Math.round(acc * EXP.accuracyMax) : 0
        const durationMs = s.activityStartedAt ? Date.now() - s.activityStartedAt : 0
        if (assisted) track('auto_resolved', { fails, hints: s.hintCounts[id] ?? 0 }, id)
        track('activity_end', { durationMs, exp: gained, firstTry: first, assisted }, id)
        set({
          exp: s.exp + gained,
          completedActivities: [...s.completedActivities, id],
          assistedActivities: assisted ? [...s.assistedActivities, id] : s.assistedActivities,
          currentActivity: null,
          activityStartedAt: 0,
        })
        for (const c of def?.cards ?? []) get().unlockCard(c)
        const scene = sceneOfActivity(id)
        if (isSceneComplete(sceneDef(scene), get().completedActivities)) get().completeScene(scene)
      },

      finishOptional: (id, item, skipped) => {
        const s = get()
        if (s.completedActivities.includes(id)) return
        track('optional_opened', { item, skipped }, id)
        set({ completedActivities: [...s.completedActivities, id], currentActivity: null, activityStartedAt: 0 })
        const scene = sceneOfActivity(id)
        if (isSceneComplete(sceneDef(scene), get().completedActivities)) get().completeScene(scene)
      },

      unlockCard: (id) => {
        if (get().unlockedCards.includes(id)) return
        track('card_opened', { cardId: id, readMs: 0, source: 'unlock' }, get().currentActivity)
        set((s) => ({ unlockedCards: [...s.unlockedCards, id].sort((a, b) => a - b), exp: s.exp + EXP.card }))
      },

      readCard: (id, readMs) => {
        if (!get().unlockedCards.includes(id)) return
        track('card_opened', { cardId: id, readMs: Math.round(readMs), source: 'notebook' }, get().currentActivity)
      },

      completeScene: (scene) => {
        if (get().completedScenes.includes(scene)) return
        const def = sceneDef(scene)
        for (const c of def.cards) get().unlockCard(c)
        set((s) => ({
          completedScenes: [...s.completedScenes, scene],
          unlockedNumbers: { ...s.unlockedNumbers, ...Object.fromEntries(def.numbers.map((n) => [n, true])) },
          badges: def.badge && !s.badges.includes(def.badge) ? [...s.badges, def.badge] : s.badges,
        }))
      },

      setRelaxedMode: (on) => {
        // GDD 5: link thực nghiệm khóa cứng độ khó tiêu chuẩn
        if (get().isExperimentMode) return
        set({ isRelaxedMode: on })
      },

      closeDiary: (scene) => set((s) => (s.diarySeen.includes(scene) ? s : { diarySeen: [...s.diarySeen, scene] })),

      reset: () => set(freshState()),
    }),
    {
      name: SESSION.saveKey,
      version: 3,
      storage: createJSONStorage(browserStorage),
      // Phiên hiện tại luôn thắng phần đã lưu: mã và chế độ thực nghiệm lấy từ link, không lấy từ save
      merge: (saved, current) => ({
        ...current,
        ...(saved as Partial<FullGameState>),
        sessionCode: SESSION.code,
        isExperimentMode: SESSION.isExperimentMode,
        isRelaxedMode: SESSION.isExperimentMode ? false : ((saved as Partial<FullGameState>)?.isRelaxedMode ?? false),
      }),
    },
  ),
)


/** Màn kế tiếp sau màn hiện tại (null ở màn kết). */
export const nextSceneOf = (scene: SceneId) => nextScene(scene)
