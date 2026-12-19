import * as THREE from 'three'
import { afterEach, describe, expect, it } from 'vitest'
import { addOutline, animeize, applyToon, hullGeometry, removeAllOutlines, removeAllToon, skipOutline } from './animeToon'

afterEach(() => {
  removeAllOutlines()
  removeAllToon()
})

describe('animeToon (GDD 15 cảnh mẫu 1B)', () => {
  it('vá toon chồng lên lớp vá cũ và gỡ ra được', () => {
    const m = new THREE.MeshStandardMaterial()
    const prev = () => {}
    m.onBeforeCompile = prev
    m.customProgramCacheKey = () => 'htk-do-paper'
    expect(applyToon(m)).toBe(true)
    expect(applyToon(m)).toBe(false)
    expect(m.customProgramCacheKey()).toBe('htk-do-paper|htk-toon')
    const shader = { uniforms: {}, fragmentShader: '#include <lights_physical_pars_fragment>\nvoid main(){}', vertexShader: '' }
    m.onBeforeCompile(shader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer)
    expect(shader.fragmentShader).toContain('#define RE_Direct RE_Direct_HtkToon')
    expect(shader.uniforms).toHaveProperty('uToonSun')
    removeAllToon()
    expect(m.onBeforeCompile).toBe(prev)
    expect(m.customProgramCacheKey()).toBe('htk-do-paper')
  })
  it('bỏ qua material không nhận đèn', () => {
    expect(applyToon(new THREE.MeshBasicMaterial())).toBe(false)
  })
  it('vỏ viền: pháp tuyến làm mượt, tính một lần cho mỗi geometry', () => {
    const g = new THREE.BoxGeometry(1, 1, 1)
    const h = hullGeometry(g)
    expect(hullGeometry(g)).toBe(h)
    expect(h.getAttribute('creaseNormal').count).toBe(h.getAttribute('position').count)
    // góc hộp: pháp tuyến làm mượt hướng chéo ra ngoài (không còn vuông góc mặt)
    const n = new THREE.Vector3().fromBufferAttribute(h.getAttribute('creaseNormal') as THREE.BufferAttribute, 0)
    expect(Math.abs(n.x) > 0.3 && Math.abs(n.y) > 0.3 && Math.abs(n.z) > 0.3).toBe(true)
  })
  it('chỉ viền vật nhỏ đã vá toon, không viền vật đánh dấu bỏ qua, không nhận chuột', () => {
    const scene = new THREE.Scene()
    const small = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshStandardMaterial())
    const huge = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial())
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03), new THREE.MeshStandardMaterial())
    skipOutline(eye)
    scene.add(small, huge, eye)
    animeize(scene, true)
    expect(small.children).toHaveLength(1)
    expect(huge.children).toHaveLength(0)
    expect(eye.children).toHaveLength(0)
    const hits: THREE.Intersection[] = []
    small.children[0].raycast(new THREE.Raycaster(), hits)
    expect(hits).toHaveLength(0)
    expect(addOutline(small)).toBe(false)
    removeAllOutlines()
    expect(small.children).toHaveLength(0)
  })
})
