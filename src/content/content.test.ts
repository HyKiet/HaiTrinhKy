// Kiểm tra nội dung khớp GDD: đổi dữ liệu mà lệch GDD thì test báo ngay.
import { describe, expect, it } from 'vitest'
import { CARD_COUNT, SCENE_IDS } from '../contracts/ids'
import { CARDS } from './cards'
import { FORUM_ROUNDS } from './ch4Forum'
import { MEMORIALS } from './memorials'
import { RANKS, rankOf } from './progression'
import { ALL_ACTIVITIES, SCENES, activityDef, plannedMinutes, sceneDef } from './scenes'

describe('nội dung theo GDD', () => {
  it('đủ 6 màn đúng thứ tự GDD 3', () => {
    expect(SCENES.map((s) => s.id)).toEqual([...SCENE_IDS])
  })

  it('mã hoạt động duy nhất, đúng màn, và mọi bước trong sequence đều là hoạt động có thật', () => {
    const ids = ALL_ACTIVITIES.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of SCENES) {
      for (const a of s.activities) expect(a.id.startsWith(`${s.id}.`)).toBe(true)
      const inSeq = s.sequence.flat()
      expect(new Set(inSeq)).toEqual(new Set(s.activities.map((a) => a.id)))
    }
  })

  it('đủ 18 thẻ; thẻ mở theo chương: 1–4, 5–10, 11–13, 14–18 (GDD 5)', () => {
    expect(CARDS).toHaveLength(CARD_COUNT)
    expect(sceneDef('ch1').cards).toEqual([1, 2, 3, 4])
    expect(sceneDef('ch2').cards).toEqual([5, 6, 7, 8, 9, 10])
    expect(sceneDef('ch3').cards).toEqual([11, 12, 13])
    expect(sceneDef('ch4').cards).toEqual([14, 15, 16, 17, 18])
    // Thẻ mở trong hoạt động phải thuộc đúng chương đó
    for (const s of SCENES) for (const a of s.activities) for (const c of a.cards ?? []) expect(s.cards).toContain(c)
  })

  it('ba con số sáng ở đúng chương (GDD 3)', () => {
    expect(sceneDef('ch1').numbers).toEqual(['ten', 'year1838'])
    expect(sceneDef('ch2').numbers).toEqual(['station48860'])
  })

  it('Chương 1 cho chọn B hoặc C sau A; Chương 4 cho chọn B hoặc D, Diễn đàn luôn cuối (GDD 4)', () => {
    expect(sceneDef('ch1').sequence).toEqual(['ch1.voyage', ['ch1.markers', 'ch1.reef'], 'ch1.map1838'])
    const ch4 = sceneDef('ch4').sequence
    expect(ch4.at(-1)).toBe('ch4.forum')
    expect(ch4).toContainEqual(['ch4.legalChart', 'ch4.greenIsland'])
  })

  it('4 khoảnh khắc đặt chân, mỗi chương một (GDD 3)', () => {
    const fp = ALL_ACTIVITIES.filter((a) => a.stage === 'firstPerson').map((a) => a.id)
    expect(fp).toEqual(['ch1.markers', 'ch2.storm', 'ch3.stele1956', 'ch4.greenIsland'])
  })

  it('đo đạc chính xác chỉ ở 1C và 4B (GDD 5)', () => {
    expect(ALL_ACTIVITIES.filter((a) => a.measured).map((a) => a.id)).toEqual(['ch1.reef', 'ch4.legalChart'])
  })

  it('thời lượng kế hoạch khoảng 33 phút (GDD 1), mỗi hoạt động dưới 3 phút (GDD 4)', () => {
    expect(plannedMinutes()).toBeGreaterThanOrEqual(30)
    expect(plannedMinutes()).toBeLessThanOrEqual(35)
    for (const a of ALL_ACTIVITIES) expect(a.minutes).toBeLessThanOrEqual(3)
  })

  it('hai Trang Tưởng niệm là mục tùy chọn, có nội dung riêng (GDD 5, 11)', () => {
    for (const m of MEMORIALS) expect(activityDef(m.activityId)?.kind).toBe('optional')
    expect(MEMORIALS).toHaveLength(2)
  })

  it('Diễn đàn Luật Biển: 5 vòng, mỗi vòng 3 thẻ, đúng 1 thẻ đúng, thẻ sai có giải thích (GDD 4C, 10)', () => {
    expect(FORUM_ROUNDS).toHaveLength(5)
    for (const r of FORUM_ROUNDS) {
      expect(r.options).toHaveLength(3)
      expect(r.options.filter((o) => o.correct)).toHaveLength(1)
      for (const o of r.options) if (!o.correct) expect(o.why).toBeTruthy()
    }
  })

  it('xếp hạng S/A/B/C theo ngưỡng GDD 5', () => {
    expect(RANKS.map((r) => r.rank)).toEqual(['S', 'A', 'B', 'C'])
    expect(rankOf(2100)).toBe('S')
    expect(rankOf(2099)).toBe('A')
    expect(rankOf(1700)).toBe('A')
    expect(rankOf(1300)).toBe('B')
    expect(rankOf(1299)).toBe('C')
  })
})
