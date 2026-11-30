import { beforeEach, describe, expect, it } from 'vitest'
import { EXP } from '../content/progression'
import { TREES } from '../content/ch1Island'
import { STAKES, useCh1 } from './ch1Store'
import { useGame } from './gameStore'

const g = () => useGame.getState()

beforeEach(() => {
  g().reset()
  useCh1.getState().reset()
})

describe('tiến trình theo hợp đồng GameState (GDD 8)', () => {
  it('trạng thái đầu có đủ trường của GDD', () => {
    const s = g()
    for (const k of [
      'sessionCode',
      'isExperimentMode',
      'isRelaxedMode',
      'currentScene',
      'completedActivities',
      'unlockedNumbers',
      'unlockedCards',
      'badges',
      'exp',
      'attemptCounts',
    ])
      expect(s).toHaveProperty(k)
    expect(s.unlockedNumbers).toEqual({ ten: false, station48860: false, year1838: false })
  })

  it('làm đúng ngay lần đầu: 100 + 50 EXP, cộng một lần cho mỗi hoạt động (GDD 5)', () => {
    g().startActivity('intro.flashlight')
    g().completeActivity({ activityId: 'intro.flashlight' })
    g().completeActivity({ activityId: 'intro.flashlight' })
    expect(g().exp).toBe(EXP.activity + EXP.firstTry)
  })

  it('làm sai thì mất thưởng lần đầu, đếm attemptCounts', () => {
    g().failAttempt('intro.compass', 'wrong-slot')
    g().completeActivity({ activityId: 'intro.compass' })
    expect(g().attemptCounts['intro.compass']).toBe(1)
    expect(g().exp).toBe(EXP.activity)
  })

  it('đo đạc: EXP thêm theo độ chính xác, chỉ ở hoạt động đo đạc', () => {
    g().completeActivity({ activityId: 'ch1.reef', accuracy: 0.5 })
    expect(g().exp).toBe(EXP.activity + EXP.firstTry + EXP.accuracyMax / 2)
    g().reset()
    g().completeActivity({ activityId: 'intro.flashlight', accuracy: 1 })
    expect(g().exp).toBe(EXP.activity + EXP.firstTry)
  })

  it('hoạt động chỉ xem và Trang Tưởng niệm không tính điểm (GDD 2, 5)', () => {
    g().completeActivity({ activityId: 'ch3.april1975' })
    const afterWatch = g().exp
    expect(afterWatch).toBe(EXP.card) // chỉ thẻ 13 mở ra
    g().finishOptional('ch3.memorial1974', 'memorial-1974', true)
    expect(g().exp).toBe(afterWatch)
    expect(g().completedActivities).toContain('ch3.memorial1974')
  })

  it('Auto-resolve: sau hơn 3 lần sai + gợi ý thì được làm giúp, ghi assisted', () => {
    for (let i = 0; i < 3; i++) g().failAttempt('ch2.station', 'x')
    expect(g().canAutoResolve('ch2.station')).toBe(false)
    g().recordHint('ch2.station', 1)
    expect(g().canAutoResolve('ch2.station')).toBe(true)
    g().completeActivity({ activityId: 'ch2.station', assisted: true })
    expect(g().assistedActivities).toContain('ch2.station')
  })

  it('xong Chương 1: sáng số 10 và 1838, mở thẻ 1–4, huy hiệu Người Vẽ Hải Đồ', () => {
    for (const id of ['ch1.voyage', 'ch1.reef', 'ch1.markers', 'ch1.map1838'] as const) g().completeActivity({ activityId: id })
    const s = g()
    expect(s.completedScenes).toContain('ch1')
    expect(s.unlockedNumbers).toEqual({ ten: true, station48860: false, year1838: true })
    expect(s.unlockedCards).toEqual([1, 2, 3, 4])
    expect(s.badges).toContain('nguoi-ve-hai-do')
  })

  it('đủ 18 thẻ và 3 con số sau 4 chương', () => {
    for (const id of ['ch1', 'ch2', 'ch3', 'ch4'] as const) g().completeScene(id)
    expect(g().unlockedCards).toHaveLength(18)
    expect(Object.values(g().unlockedNumbers).every(Boolean)).toBe(true)
  })

  it('chơi tự do bật được Chế độ Thư thả', () => {
    g().setRelaxedMode(true)
    expect(g().isRelaxedMode).toBe(true)
  })

  it('chế độ thực nghiệm khóa Chế độ Thư thả (GDD 5)', () => {
    useGame.setState({ isExperimentMode: true, isRelaxedMode: false })
    g().setRelaxedMode(true)
    expect(g().isRelaxedMode).toBe(false)
  })
})

describe('Chương 1B: dựng mốc Hoàng Sa', () => {
  it('chưa xong việc thì chưa rời đảo được; thiếu cây thì tàu mắc cạn; đủ thì hoàn thành 1B và mở thẻ 2, 3', () => {
    const c = useCh1.getState()
    c.receiveOrder()
    c.finishInscription()
    expect(c.tryLeave()).toBe('not-ready')
    c.leave()
    expect(g().completedActivities).not.toContain('ch1.markers')
    for (let n = 1; n <= STAKES; n++) {
      useCh1.getState().startHammer(n)
      for (let i = 0; i < 3; i++) useCh1.getState().hit(true)
    }
    expect(useCh1.getState().planted).toHaveLength(STAKES)
    useCh1.getState().record('mieu')
    useCh1.getState().record('bia')
    expect(useCh1.getState().tryLeave()).toBe('aground')
    expect(g().attemptCounts['ch1.markers']).toBe(1)
    for (let n = 1; n <= TREES; n++) useCh1.getState().plantTree(n)
    expect(useCh1.getState().tryLeave()).toBe('leave')
    useCh1.getState().leave()
    expect(g().completedActivities).toContain('ch1.markers')
    expect(g().unlockedCards).toEqual(expect.arrayContaining([2, 3]))
  })

  it('ô khắc sai được ghi theo từng ô để biết hiểu sai yếu tố nào', () => {
    useCh1.getState().inscriptionWrong(['nam', 'lenh'])
    expect(g().attemptCounts['ch1.markers']).toBe(2)
    expect(useCh1.getState().inscriptionMistakes).toBe(2)
  })
})
