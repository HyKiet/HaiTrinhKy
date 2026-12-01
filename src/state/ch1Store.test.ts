// Luật của 1B "Dựng mốc Hoàng Sa" theo GDD 4 (cập nhật 30/11/2026, cận cảnh 3/4; ADR-0002).
import { beforeEach, describe, expect, it } from 'vitest'
import { TREES } from '../content/ch1Island'
import { STAKES, ch1AllDone, ch1CoreDone, useCh1 } from './ch1Store'
import { useGame } from './gameStore'

const c = () => useCh1.getState()

beforeEach(() => {
  useGame.getState().reset()
  c().reset()
})

describe('1B: chỉ dụ → miếu, bia, cây → khắc chữ, đóng cọc → rời đảo', () => {
  it('nhận chỉ dụ ghi chép trại (mở Thẻ 2) và không tự mở bảng khắc chữ', () => {
    c().openOverlay('order')
    c().receiveOrder()
    expect(c().ordered).toBe(true)
    expect(c().overlay).toBeNull()
    expect(c().recorded).toContain('trai')
    expect(useGame.getState().unlockedCards).toContain(2)
  })

  it('chưa nhận chỉ dụ thì chưa đặt miếu, dựng bia, trồng cây được', () => {
    c().place('mieu')
    c().plantTree(1)
    expect(c().placed).toEqual([])
    expect(c().trees).toEqual([])
    c().receiveOrder()
    c().place('mieu')
    c().place('mieu')
    c().place('bia')
    c().plantTree(1)
    expect(c().placed).toEqual(['mieu', 'bia'])
    expect(c().trees).toEqual([1])
  })

  it('chưa khắc chữ thì chưa đóng cọc được', () => {
    c().receiveOrder()
    c().startHammer(1)
    expect(c().overlay).toBeNull()
    c().finishInscription()
    c().startHammer(1)
    expect(c().overlay).toBe('hammer')
    expect(c().hammerSlot).toBe(1)
  })

  it('thiếu cây thì rời đảo thành tàu buôn mắc cạn, tính một lần sai (GDD 1B)', () => {
    useCh1.setState({ ordered: true, inscribed: true, recorded: ['trai', 'khac', 'mieu', 'bia'], planted: Array.from({ length: STAKES }, (_, i) => i + 1) })
    expect(ch1CoreDone(c())).toBe(true)
    expect(c().tryLeave()).toBe('aground')
    expect(useGame.getState().attemptCounts['ch1.markers']).toBe(1)
    useCh1.setState({ overlay: null, trees: Array.from({ length: TREES }, (_, i) => i + 1) })
    expect(ch1AllDone(c())).toBe(true)
    expect(c().tryLeave()).toBe('leave')
  })

  it('nước dâng chưa xong việc: một lần sai, nước rút về 0', () => {
    c().receiveOrder()
    c().setTide(0.8)
    c().tideRose()
    expect(c().tide).toBe(0)
    expect(useGame.getState().attemptCounts['ch1.markers']).toBe(1)
  })

  it('không lưu mực nước và bảng đang mở', () => {
    c().setTide(0.5)
    c().openOverlay('inscription')
    const persisted = useCh1.persist.getOptions().partialize?.(c()) as Record<string, unknown>
    expect(persisted).not.toHaveProperty('tide')
    expect(persisted).not.toHaveProperty('overlay')
  })

  it('bản lưu cũ (góc nhìn thứ nhất): miếu, bia đã ghi chép thì coi như đã đặt', async () => {
    const migrate = useCh1.persist.getOptions().migrate!
    const out = (await migrate({ ordered: true, recorded: ['trai', 'mieu'] }, 3)) as { placed: string[] }
    expect(out.placed).toEqual(['mieu'])
  })
})
