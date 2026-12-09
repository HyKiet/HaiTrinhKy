import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import {
  PAPER_FRAGMENT,
  PAPER_RIM,
  PAPER_TUNING,
  PAPER_VERTEX,
  applyDoPaper,
  doPaperize,
  isDoPaper,
  paperKindFor,
  paperTextureData,
  periodicNoise,
  type PaperKind,
} from './doPaperMaterials'

const KINDS: PaperKind[] = ['paper', 'sand', 'wood', 'stone', 'tile', 'ink']
const SIZE = 64

/** Độ chênh trung bình của một kênh giữa hai cột ảnh */
function columnDiff(data: Uint8Array, size: number, a: number, b: number, ch: number) {
  let sum = 0
  for (let y = 0; y < size; y++) sum += Math.abs(data[(y * size + a) * 4 + ch] - data[(y * size + b) * 4 + ch])
  return sum / size
}

describe('nhiễu lặp liền mạch', () => {
  it('giá trị ở x và x + chu kỳ bằng nhau', () => {
    for (const [x, y] of [
      [0.3, 1.7],
      [2.9, 0.1],
    ])
      expect(periodicNoise(x, y, 4, 7)).toBeCloseTo(periodicNoise(x + 4, y, 4, 7), 10)
  })
})

describe('paperTextureData', () => {
  it.each(KINDS)('%s: mép trái nối liền mép phải (vân chính và vết loang)', (kind) => {
    const d = paperTextureData(kind, SIZE)
    for (const ch of [0, 1]) {
      // cột cuối nằm sát cột đầu khi lặp: phải gần nhau hơn hẳn so với cột ở giữa ảnh
      expect(columnDiff(d, SIZE, 0, SIZE - 1, ch)).toBeLessThan(columnDiff(d, SIZE, 0, SIZE / 2, ch) + 4)
    }
  })

  it.each(KINDS)('%s: mỗi kênh trung bình quanh 0.5, nhân vào màu không đổi tông chung', (kind) => {
    const d = paperTextureData(kind, SIZE)
    for (const ch of [0, 1, 2]) {
      let sum = 0
      for (let i = ch; i < d.length; i += 4) sum += d[i]
      const mean = sum / (d.length / 4) / 255
      expect(mean).toBeGreaterThan(0.3)
      expect(mean).toBeLessThan(0.7)
    }
  })
})

describe('applyDoPaper', () => {
  it('làm lì bề mặt và chỉ vá một lần', () => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 1 })
    expect(applyDoPaper(m, 'wood')).toBe(true)
    expect(m.roughness).toBe(PAPER_TUNING.roughnessMin)
    expect(m.metalness).toBe(0)
    expect(m.envMapIntensity).toBe(PAPER_TUNING.envMapIntensity)
    const hook = m.onBeforeCompile
    expect(applyDoPaper(m, 'stone')).toBe(false)
    expect(m.onBeforeCompile).toBe(hook)
  })

  it('bản clone chưa có shader nên được vá lại (Spawns clone material)', () => {
    const m = new THREE.MeshStandardMaterial()
    applyDoPaper(m, 'paper')
    const c = m.clone()
    expect(isDoPaper(c)).toBe(false)
    expect(applyDoPaper(c, 'paper')).toBe(true)
  })

  it('bỏ qua nền đất đã vá riêng và material không có ánh sáng', () => {
    const terrain = new THREE.MeshStandardMaterial()
    terrain.userData.__htkPainted = true
    expect(applyDoPaper(terrain, 'sand')).toBe(false)
    expect(applyDoPaper(new THREE.MeshBasicMaterial(), 'paper')).toBe(false)
    const custom = new THREE.MeshStandardMaterial()
    custom.onBeforeCompile = () => {}
    expect(applyDoPaper(custom, 'paper')).toBe(false)
  })

  it.each([
    ['standard', new THREE.MeshStandardMaterial()],
    ['lambert', new THREE.MeshLambertMaterial()],
  ] as const)('chèn đủ 4 đoạn shader vào %s của three đang dùng', (lib, m) => {
    applyDoPaper(m, 'paper')
    const src = THREE.ShaderLib[lib]
    const shader = { uniforms: {}, vertexShader: src.vertexShader, fragmentShader: src.fragmentShader } as unknown as THREE.WebGLProgramParametersWithUniforms
    m.onBeforeCompile(shader, {} as THREE.WebGLRenderer)
    expect(shader.vertexShader).toContain(PAPER_VERTEX)
    expect(shader.fragmentShader).toContain(PAPER_FRAGMENT)
    expect(shader.fragmentShader).toContain(PAPER_RIM)
    expect(shader.fragmentShader).toContain('uniform sampler2D uDpTex;')
    expect(Object.keys(shader.uniforms)).toContain('uDpRange')
  })
})

describe('paperKindFor', () => {
  it.each([
    ['Mat_ChuKhac', 'ink'],
    ['Mat_Ngoi', 'tile'],
    ['Mat_Da', 'stone'],
    ['Mat_DaNen', 'stone'],
    ['Mat_Cat', 'sand'],
    ['Mat_GoCoc', 'wood'],
    ['Mat_ThanPhongBa', 'wood'],
    ['barrel', 'wood'],
    ['Mat_LaPhongBa', 'paper'],
    ['PaletteMaterial001', 'paper'],
  ])('%s → %s', (name, kind) => expect(paperKindFor(name)).toBe(kind))
})

describe('doPaperize', () => {
  it('vá mọi material của model, mỗi material một lần', () => {
    const shared = new THREE.MeshStandardMaterial({ name: 'Mat_GoCoc' })
    const root = new THREE.Group()
    root.add(new THREE.Mesh(new THREE.BoxGeometry(), shared), new THREE.Mesh(new THREE.BoxGeometry(), shared))
    root.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial({ name: 'Mat_Da' })))
    expect(doPaperize(root)).toBe(2)
    expect(doPaperize(root)).toBe(0)
  })
})
