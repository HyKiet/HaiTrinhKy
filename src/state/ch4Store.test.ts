// Tiến độ cận cảnh 4D "Đảo xanh và số hóa 2026" (GDD 4 Chương 4D).
import { beforeEach, describe, expect, it } from 'vitest'
import { useCh4 } from './ch4Store'

const c = () => useCh4.getState()

beforeEach(() => c().resetIsland())

describe('4D: đặt vật trên đảo, bàn số hóa', () => {
  it('đặt một vật hai lần chỉ tính một', () => {
    c().place('tuabin')
    c().place('tuabin')
    expect(c().island.placed).toEqual(['tuabin'])
  })

  it('nhìn về nhà giàn DK1 thì ghi lúc nhìn (máy quay lướt ra khơi)', () => {
    c().place('vuon-rau')
    expect(c().island.lookAt).toBe(0)
    c().place('dk1')
    expect(c().island.lookAt).toBeGreaterThan(0)
  })

  it('mở cuộn sắc bằng: mỗi cuộn tính một lần', () => {
    c().openDecree(2)
    c().openDecree(2)
    c().openDecree(0)
    expect(c().island.decrees).toEqual([2, 0])
  })

  it('làm lại từ đầu xóa hết tiến độ', () => {
    c().place('dk1')
    c().openDesk()
    c().finishScan()
    c().resetIsland()
    expect(c().island).toEqual({ placed: [], lookAt: 0, desk: false, scanned: false, decrees: [] })
  })
})
