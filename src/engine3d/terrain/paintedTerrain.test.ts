import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { PAINT, isPainted, paintFragment, paintTerrainMaterial } from './paintedTerrain'

describe('paintFragment', () => {
  it('ghi số nguyên thành số thực GLSL (7 → 7.0) để shader biên dịch được', () => {
    const src = paintFragment()
    expect(src).toContain(`xz / ${PAINT.grassTile}.0`)
    expect(src).not.toMatch(/\/ \d+\)/) // không còn phép chia cho số nguyên trần
  })

  it('chỉ chạy khi material có màu đỉnh', () => {
    expect(paintFragment()).toMatch(/defined\( USE_COLOR \)/)
  })
})

describe('paintTerrainMaterial', () => {
  it('bật flatShading, texture lặp tuyến tính, và chỉ vá một lần', () => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true })
    const sand = new THREE.Texture()
    const grass = new THREE.Texture()
    paintTerrainMaterial(m, sand, grass)
    expect(isPainted(m)).toBe(true)
    expect(m.flatShading).toBe(true)
    expect(sand.wrapS).toBe(THREE.RepeatWrapping)
    expect(grass.colorSpace).toBe(THREE.NoColorSpace)
    const hook = m.onBeforeCompile
    paintTerrainMaterial(m, new THREE.Texture(), new THREE.Texture())
    expect(m.onBeforeCompile).toBe(hook)
  })
})
