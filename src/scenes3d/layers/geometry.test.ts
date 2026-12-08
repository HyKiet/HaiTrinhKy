// 1C "Đo rạn Hoàng Sa" (GDD 4, bản 03/12): vòng đo nằm ở vành Lưỡi Liềm, điểm đo không rơi trên đảo.
import { describe, expect, it } from 'vitest'
import { FOCUS, ISLANDS } from '../../content/archipelago'
import { REEF_LAND_CLEARANCE, REEF_POINTS, REEF_TOLERANCE } from '../../content/ch1Voyage'
import { activityDef } from '../../content/scenes'
import { landClearance, onReefRim, reefRing, reefTargets } from './geometry'

describe('1C đo rạn Hoàng Sa', () => {
  it('vòng đo là vành Lưỡi Liềm thuộc quần đảo Hoàng Sa', () => {
    const reef = ISLANDS.find((i) => i.id === 'luoi-liem')!
    expect(reef.group).toBe('hoang-sa')
    expect(reefRing()).toMatchObject({ x: reef.x, z: reef.z })
  })

  it('máy quay của 1C nhìn vào đúng vành rạn đang đo', () => {
    const focus = FOCUS[activityDef('ch1.reef')?.focus ?? '']
    const ring = reefRing()
    expect(focus).toBeDefined()
    expect(Math.hypot(focus.x - ring.x, focus.z - ring.z)).toBeLessThan(0.5)
  })

  it(`đủ ${REEF_POINTS} điểm đo, nằm trên vành và trên mặt nước, cách mép đảo đủ xa`, () => {
    const ring = reefRing()
    const targets = reefTargets()
    expect(targets).toHaveLength(REEF_POINTS)
    for (const t of targets) {
      expect(Math.abs(Math.hypot(t.x - ring.x, t.z - ring.z) - ring.r)).toBeLessThan(1e-9)
      expect(landClearance(t.x, t.z)).toBeGreaterThanOrEqual(REEF_LAND_CLEARANCE)
      expect(onReefRim(t.x, t.z)).toBe(true)
    }
  })

  it('hai điểm đo cách nhau hơn sai số chấp nhận, để một cú chấm không trúng hai điểm', () => {
    const t = reefTargets()
    for (let i = 0; i < t.length; i++)
      for (let j = i + 1; j < t.length; j++) expect(Math.hypot(t[i].x - t[j].x, t[i].z - t[j].z)).toBeGreaterThan(REEF_TOLERANCE)
  })

  it('cố định giữa các lần gọi (mọi lượt chơi như nhau)', () => {
    expect(reefTargets()).toEqual(reefTargets())
  })

  it('vành không sáng trên mặt đảo Hoàng Sa nằm đè lên vành', () => {
    const pattle = ISLANDS.find((i) => i.id === 'hoang-sa')!
    expect(onReefRim(pattle.x, pattle.z)).toBe(false)
  })
})
