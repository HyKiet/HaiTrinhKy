// Mặt cắt (Cutaway, ADR-0002): tìm đúng phần mái `roof_` để nhấc, kể cả khi artist lồng node mái trong nhau.
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { CUTAWAY_PREFIX, roofParts } from './Cutaway'

const node = (name: string, ...children: THREE.Object3D[]) => {
  const g = new THREE.Group()
  g.name = name
  children.forEach((c) => g.add(c))
  return g
}

describe('Cutaway.roofParts', () => {
  it('lấy các node tên roof_… ở mọi độ sâu, bỏ tường và đồ trong nhà', () => {
    const root = node('tram_48860', node('walls', node('roof_hien')), node('roof_mai'), node('generator'))
    expect(roofParts(root).map((o) => o.name)).toEqual(['roof_hien', 'roof_mai'])
  })

  it('node mái lồng trong node mái khác thì nhấc theo node ngoài cùng (không nhấc hai lần)', () => {
    const root = node('tram', node('roof_main', node('roof_ridge'), node('tiles')))
    expect(roofParts(root).map((o) => o.name)).toEqual(['roof_main'])
  })

  it('bản thân gốc có tên roof_ thì không tính (Cutaway bọc cả nhóm)', () => {
    const root = node(`${CUTAWAY_PREFIX}wrapper`, node('roof_a'))
    expect(roofParts(root).map((o) => o.name)).toEqual(['roof_a'])
  })

  it('không có mái thì không nhấc gì', () => {
    expect(roofParts(node('bia_1956', node('stele')))).toEqual([])
  })
})
