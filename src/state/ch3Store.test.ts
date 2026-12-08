// Luật cận cảnh 3B "Dựng bia 1956" (GDD 4 Chương 3B): thả bia lên bệ đá → con dấu xác nhận → nện ba nhát.
// Lọt giấy giả ở 3A mà chưa sửa thì bia không đứng được trên bệ.
import { beforeEach, describe, expect, it } from 'vitest'
import { STELE_HITS, useCh3 } from './ch3Store'

const c = () => useCh3.getState()

beforeEach(() => c().reset())

describe('3B: bia lên bệ → đóng dấu → nện bia', () => {
  it('hồ sơ sạch: bia đứng ngay trên bệ', () => {
    expect(c().placeStele()).toBe('placed')
    expect(c().stele.placed).toBe(true)
    expect(c().stele.refusedAt).toBe(0)
  })

  it('chưa có bia trên bệ thì chưa đóng dấu, chưa đóng dấu thì chưa nện được', () => {
    c().sealStele()
    expect(c().stele.sealed).toBe(false)
    c().placeStele()
    c().hitStele()
    expect(c().stele.hits).toBe(0)
    c().sealStele()
    c().hitStele()
    expect(c().stele.hits).toBe(1)
  })

  it(`nện tối đa ${STELE_HITS} nhát`, () => {
    c().placeStele()
    c().sealStele()
    for (let i = 0; i < STELE_HITS + 2; i++) c().hitStele()
    expect(c().stele.hits).toBe(STELE_HITS)
  })

  it('còn tờ giả lọt lưới: bia không đứng được, ghi lúc bị từ chối; sửa giấy tờ xong thì dựng tiếp tại chỗ', () => {
    c().leak('a4')
    c().setSteleBlocked(true)
    expect(c().placeStele()).toBe('refused')
    expect(c().stele.placed).toBe(false)
    expect(c().stele.refusedAt).toBeGreaterThan(0)
    c().fix()
    expect(c().stele.blocked).toBe(false)
    expect(c().placeStele()).toBe('placed')
  })

  it('làm lại cận cảnh không xóa kết quả 3A', () => {
    c().leak('a4')
    c().placeStele()
    c().resetStele()
    expect(c().stele.placed).toBe(false)
    expect(c().leaked).toEqual(['a4'])
  })
})
