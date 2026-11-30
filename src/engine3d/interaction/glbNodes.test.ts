import { Group, Mesh } from 'three'
import { describe, expect, it } from 'vitest'
import { clickTarget, glbRole, indexGlb } from './glbNodes'

describe('quy ước tên node .glb (GDD 8)', () => {
  it('nhận đúng tiền tố click_, slot_, prop_', () => {
    expect(glbRole('click_la_ban')).toEqual({ role: 'click', key: 'la_ban' })
    expect(glbRole('slot_khe_1')).toEqual({ role: 'slot', key: 'khe_1' })
    expect(glbRole('prop_ke_ho_so')).toEqual({ role: 'prop', key: 'ke_ho_so' })
    expect(glbRole('Mark_Route_1')).toBeNull()
    expect(glbRole('click_')).toBeNull()
  })

  it('gom node theo vai trò và tìm vật nhấp được từ mesh con', () => {
    const root = new Group()
    const compass = new Group()
    compass.name = 'click_la_ban'
    const needle = new Mesh()
    needle.name = 'kim'
    compass.add(needle)
    const slot = new Group()
    slot.name = 'slot_khe_1'
    root.add(compass, slot)
    const idx = indexGlb(root)
    expect([...idx.click.keys()]).toEqual(['la_ban'])
    expect([...idx.slot.keys()]).toEqual(['khe_1'])
    expect(clickTarget(needle)).toBe('la_ban')
    expect(clickTarget(slot)).toBeNull()
  })
})
