import { beforeEach, describe, expect, it } from 'vitest'
import { COMPASS } from '../content/intro'
import { compassUnlocked, useIntro } from './introStore'

const s = () => useIntro.getState()
const answer = (slot: string) => COMPASS.slots.find((x) => x.id === slot)!.accepts

beforeEach(() => s().reset())

describe('la bàn đồng 3D (GDD 4, Màn mở đầu)', () => {
  it('chưa cầm mảnh nào thì bấm khe không có tác dụng', () => {
    expect(s().attempt('coc')).toBeNull()
    expect(s().placed).toEqual({})
  })

  it('đặt sai: mảnh về chỗ cũ, ghi lần sai, không khớp', () => {
    const wrongItem = COMPASS.items.find((i) => i.id !== answer('coc'))!.id
    s().select(wrongItem)
    expect(s().attempt('coc')).toBe('wrong')
    expect(s().placed).toEqual({})
    expect(s().selected).toBeNull()
    expect(s().wrong).toMatchObject({ item: wrongItem, slot: 'coc' })
  })

  it('đặt đúng đủ ba khe thì mở khóa', () => {
    for (const slot of COMPASS.slots) {
      expect(compassUnlocked(s())).toBe(false)
      s().select(slot.accepts)
      expect(s().attempt(slot.id)).toBe('ok')
    }
    expect(compassUnlocked(s())).toBe(true)
  })

  it('mảnh đã khớp không chọn lại được, khe đã đầy không nhận thêm', () => {
    s().select(answer('coc'))
    s().attempt('coc')
    s().select(answer('coc'))
    expect(s().selected).toBeNull()
    const other = answer('hai-dang')
    s().select(other)
    expect(s().attempt('coc')).toBeNull()
  })

  it('bấm lại mảnh đang cầm thì bỏ chọn', () => {
    s().select('10')
    s().select('10')
    expect(s().selected).toBeNull()
  })

  it('hải âu làm giúp: khớp hết', () => {
    s().solve()
    expect(compassUnlocked(s())).toBe(true)
  })
})
