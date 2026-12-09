// Vật liệu "Sa bàn giấy dó" dùng chung cho cả game (GDD 7): mọi bề mặt trông như gỗ mộc, đất sét mịn, giấy dó bồi
// màu nước đặt trên bàn làm việc. Không bóng nhựa, không viền đen kiểu anime.
//
// 1. Texture sinh bằng code (seamless, 512 px hoặc 256 px, dựng một lần rồi dùng chung), gói 3 tín hiệu vào 3 kênh:
//      R  vân chính của chất liệu: sớ sợi giấy dó / gợn sóng cát / thớ gỗ / mảng đá phong hóa / nét chữ khắc
//      G  vết loang màu nước (đọc thêm một lần ở tỉ lệ lớn)
//      B  hạt mịn
//    Mỗi kênh trung bình ~0.5, nên nhân vào màu gốc không đổi tông chung của bảng màu.
// 2. applyDoPaper() vá material có sẵn (MeshStandardMaterial, MeshLambertMaterial) bằng onBeforeCompile:
//      - chiếu texture theo trục chính của pháp tuyến (một lần đọc; mặt low-poly phẳng nên đường nối trùng cạnh)
//      - chuyển sắc tối ở chân, sáng ở đỉnh + AO giả ở khe tiếp đất
//      - sáng nhẹ ở các mặt vát nghiêng so với hướng nhìn (edge highlight)
//      - lì như giấy: roughness 0.88–0.96, metalness 0, envMapIntensity 0.25
//    Chi phí: 2 lần đọc texture mỗi điểm ảnh, không thêm pass hậu kỳ, không cần UV trong glb.
// 3. doPaperize(root) duyệt cả model, chọn chất liệu theo tên material (Mat_GoCoc → gỗ, Mat_Da → đá…).
// Núm chỉnh nằm ở LOOKS và PAPER_TUNING bên dưới (xem docs/ART-MATERIALS.md).
import * as THREE from 'three'

// ---------- Núm chỉnh ----------

/** Chất liệu vẽ tay */
export type PaperKind = 'paper' | 'sand' | 'wood' | 'stone' | 'tile' | 'ink'

/** Cảm giác của một chất liệu. Mọi độ dài tính bằng mét (cảnh cận cảnh); sa bàn nhân thêm worldScale. */
export interface PaperLook {
  /** Số ô texture trên một mét */
  scale: number
  /** Độ đậm vân chính (kênh R): sớ giấy, gợn cát, thớ gỗ… 0 = phẳng màu */
  grain: number
  /** Độ đậm hạt mịn (kênh B) */
  speck: number
  /** Độ đậm vết loang màu nước (kênh G, tỉ lệ lớn) */
  wash: number
  /** Vết loang rộng gấp bao nhiêu lần ô texture (nhỏ hơn 1 = rộng hơn) */
  washScale: number
  /** Màu loang nhẹ vào chỗ nước màu đọng (ví dụ rêu trên mái ngói) */
  tint: string
  tintAmount: number
  /** Chuyển sắc theo chiều cao vật: chân tối, đỉnh sáng (0 = tắt) */
  gradient: number
  /** AO giả ở khe tiếp đất: độ tối và chiều cao vùng tối (phần chiều cao vật, 0–1) */
  ao: number
  aoHeight: number
  /** Sáng nhẹ ở mặt vát nghiêng so với hướng nhìn */
  rim: number
  /** Chiếu theo toạ độ của chính vật (đi theo vật, ví dụ chữ khắc trên cọc) thay vì toạ độ thế giới */
  local?: boolean
}

/** Bảng chất liệu mặc định (giá trị an toàn: grain 0–0.4, wash 0–0.4, gradient 0–0.35) */
export const LOOKS: Record<PaperKind, PaperLook> = {
  paper: { scale: 0.35, grain: 0.1, speck: 0.05, wash: 0.22, washScale: 0.23, tint: '#c99a5b', tintAmount: 0.06, gradient: 0.22, ao: 0.22, aoHeight: 0.18, rim: 0.14 },
  sand: { scale: 0.18, grain: 0.14, speck: 0.07, wash: 0.2, washScale: 0.2, tint: '#d9b98a', tintAmount: 0.08, gradient: 0.12, ao: 0.08, aoHeight: 0.3, rim: 0.06 },
  wood: { scale: 0.8, grain: 0.26, speck: 0.06, wash: 0.16, washScale: 0.3, tint: '#4a3020', tintAmount: 0.08, gradient: 0.25, ao: 0.25, aoHeight: 0.15, rim: 0.12 },
  stone: { scale: 0.6, grain: 0.2, speck: 0.12, wash: 0.2, washScale: 0.27, tint: '#6f7d5a', tintAmount: 0.1, gradient: 0.18, ao: 0.28, aoHeight: 0.2, rim: 0.1 },
  tile: { scale: 0.9, grain: 0.22, speck: 0.08, wash: 0.26, washScale: 0.35, tint: '#66764a', tintAmount: 0.3, gradient: 0.12, ao: 0.15, aoHeight: 0.2, rim: 0.12 },
  ink: { scale: 1, grain: 0.85, speck: 0.05, wash: 0.12, washScale: 0.5, tint: '#3a2a1e', tintAmount: 0.05, gradient: 0, ao: 0, aoHeight: 0.1, rim: 0.05, local: true },
}

/** Độ lì chung của mọi vật liệu trên sa bàn */
export const PAPER_TUNING = {
  roughnessMin: 0.88,
  roughnessMax: 0.96,
  envMapIntensity: 0.25,
  /** Kích thước texture (px). Giấy và cát nhìn rộng nên 512; còn lại 256 cho nhẹ */
  size: { paper: 512, sand: 512, wood: 256, stone: 256, tile: 256, ink: 256 } as Record<PaperKind, number>,
  /** Màu ấm của mặt vát được nắng sớm chiếu */
  rimColor: '#fff1d6',
}

// ---------- Nhiễu lặp liền mạch ----------

function hash(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/** Nhiễu giá trị lặp theo chu kỳ `period` ô lưới (x, y tính bằng ô) */
export function periodicNoise(x: number, y: number, period: number, seed: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const w = (a: number) => ((a % period) + period) % period
  const x0 = w(ix)
  const x1 = w(ix + 1)
  const y0 = w(iy)
  const y1 = w(iy + 1)
  const a = hash(x0, y0, seed)
  const b = hash(x1, y0, seed)
  const c = hash(x0, y1, seed)
  const d = hash(x1, y1, seed)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/** Tổng nhiều tầng nhiễu, vẫn lặp liền mạch trên ô [0,1)² (u, v ∈ [0,1)) */
export function periodicFbm(u: number, v: number, base: number, octaves: number, seed: number): number {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let p = base
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicNoise(u * p, v * p, p, seed + i * 17)
    norm += amp
    amp *= 0.5
    p *= 2
  }
  return sum / norm
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Vết loang màu nước: mảng mềm, mép đọng màu đậm hơn (pigment pooling) */
function wash(u: number, v: number, seed: number): number {
  const b = periodicFbm(u, v, 3, 4, seed)
  const edge = Math.exp(-(((b - 0.52) / 0.035) ** 2)) + 0.6 * Math.exp(-(((b - 0.4) / 0.03) ** 2))
  return 0.5 + (b - 0.5) * 1.1 - edge * 0.12
}

/** Một sợi dài vẽ cộng dồn lên ảnh (gói vòng theo cạnh để vẫn lặp liền) */
function strokes(size: number, count: number, len: [number, number], strength: [number, number], seed: number, straight = 0.25): Float32Array {
  const acc = new Float32Array(size * size)
  for (let i = 0; i < count; i++) {
    let x = hash(i, 1, seed) * size
    let y = hash(i, 2, seed) * size
    let a = hash(i, 3, seed) * Math.PI * 2
    const n = len[0] + hash(i, 4, seed) * (len[1] - len[0])
    const s = (hash(i, 5, seed) < 0.5 ? -1 : 1) * (strength[0] + hash(i, 6, seed) * (strength[1] - strength[0]))
    for (let k = 0; k < n; k++) {
      a += (hash(i * 131 + k, 7, seed) - 0.5) * straight
      x += Math.cos(a)
      y += Math.sin(a)
      const px = ((Math.round(x) % size) + size) % size
      const py = ((Math.round(y) % size) + size) % size
      acc[py * size + px] += s
    }
  }
  return acc
}

type Sampler = (u: number, v: number, i: number) => [number, number, number]

/** Sinh dữ liệu RGBA cho một chất liệu (thuần JS, chạy được trong test Node) */
export function paperTextureData(kind: PaperKind, size = PAPER_TUNING.size[kind]): Uint8Array {
  const seed = { paper: 11, sand: 23, wood: 37, stone: 41, tile: 53, ink: 67 }[kind]
  let sample: Sampler
  if (kind === 'paper') {
    // Sớ sợi giấy dó: sợi vỏ cây dài, cong nhẹ, sáng tối đan nhau trên nền hơi lổn nhổn
    const fibers = strokes(size, Math.round(size * 0.9), [size * 0.05, size * 0.22], [0.05, 0.16], seed, 0.18)
    sample = (u, v, i) => [
      0.5 + (periodicFbm(u, v, 24, 3, seed) - 0.5) * 0.35 + fibers[i],
      wash(u, v, seed + 1),
      0.5 + (hash(i, 9, seed) - 0.5) * 0.35 + (hash(i, 10, seed) < 0.004 ? -0.3 : 0),
    ]
  } else if (kind === 'sand') {
    // Gợn sóng cát: các dải song song uốn theo nhiễu, nét cọ mờ đứt quãng
    sample = (u, v, i) => {
      const phase = v * 14 + (periodicFbm(u, v, 2, 3, seed) - 0.5) * 3.2
      const ripple = Math.sin(phase * Math.PI * 2)
      const breakup = periodicFbm(u, v, 8, 2, seed + 3)
      return [
        0.5 + ripple * 0.22 * smooth(0.3, 0.7, breakup),
        wash(u, v, seed + 1),
        0.5 + (hash(i, 9, seed) - 0.5) * 0.5 + (hash(i, 11, seed) < 0.01 ? 0.25 : 0),
      ]
    }
  } else if (kind === 'wood') {
    // Thớ gỗ vẽ tay: vân dọc theo trục v uốn lượn, vài mắt gỗ tối
    const streaks = strokes(size, size, [size * 0.1, size * 0.4], [0.04, 0.1], seed, 0.04)
    sample = (u, v, i) => {
      const warp = (periodicFbm(u, v, 2, 3, seed) - 0.5) * 2.4
      const line = Math.abs(Math.sin((u * 9 + warp) * Math.PI))
      const knot = smooth(0.82, 0.9, periodicFbm(u, v, 5, 2, seed + 5))
      return [0.62 - Math.pow(line, 8) * 0.35 - knot * 0.3 + streaks[i] * 0.6, wash(u, v, seed + 1), 0.5 + (hash(i, 9, seed) - 0.5) * 0.3]
    }
  } else if (kind === 'stone' || kind === 'tile') {
    // Đá phong hóa / ngói đất nung: mảng loang vẽ thành 4 bậc màu, vết nứt mảnh, lỗ rỗ
    sample = (u, v, i) => {
      const m = periodicFbm(u, v, kind === 'tile' ? 6 : 4, 4, seed)
      const step = Math.floor(m * 5) / 5
      const crack = Math.exp(-(((periodicFbm(u, v, 3, 3, seed + 7) - 0.5) / 0.012) ** 2))
      const course = kind === 'tile' ? Math.pow(Math.abs(Math.sin(v * 8 * Math.PI)), 12) * 0.25 : 0
      return [0.5 + (m * 0.6 + step * 0.4 - 0.5) * 0.9 - crack * 0.3 - course, wash(u, v, seed + 1), 0.5 + (hash(i, 9, seed) - 0.5) * 0.4 - (hash(i, 12, seed) < 0.02 ? 0.25 : 0)]
    }
  } else {
    // Nét mực khắc trên mảng chữ của cọc: một cột 5 ô chữ, mỗi ô vài nét ngang, dọc của bút lông. Mảng chữ của CocGo
    // là khối lập phương đơn vị co lại (0.15 × 0.75 m), chiếu theo toạ độ riêng thì cả texture phủ vừa mảng chữ.
    // Đây là nét trừu tượng, chưa phải chữ Hán–Nôm thật. TODO(su): thay bằng bản khắc đã duyệt
    // ("Chánh đội trưởng Phạm Hữu Nhật – 1836", GDD 4 Chương 1B).
    sample = (u, v) => {
      const row = Math.floor(v * 5)
      const cv = v * 5 - row
      let ink = 0
      if (u > 0.16 && u < 0.84 && cv > 0.12 && cv < 0.88) {
        const su = (u - 0.16) / 0.68
        const sv = (cv - 0.12) / 0.76
        for (let k = 0; k < 5; k++) {
          const r = hash(row, k, seed)
          const pos = 0.1 + hash(row, k + 9, seed) * 0.8
          const wob = (periodicFbm(u, v, 16, 2, seed) - 0.5) * 0.08
          const horizontal = r < 0.55
          const dist = Math.abs((horizontal ? sv : su) - pos + wob)
          const along = horizontal ? su : sv
          const a = hash(row, k + 20, seed) * 0.45
          const width = horizontal ? 0.07 : 0.1
          if (along > a && along < a + 0.45 + r * 0.45) ink = Math.max(ink, 1 - smooth(width * 0.5, width, dist))
        }
      }
      return [0.58 - ink * 0.56, wash(u, v, seed + 1), 0.5 + (periodicFbm(u, v, 32, 2, seed + 2) - 0.5) * 0.3]
    }
  }
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      const [r, g, b] = sample(x / size, y / size, i)
      data[i * 4] = Math.round(clamp01(r) * 255)
      data[i * 4 + 1] = Math.round(clamp01(g) * 255)
      data[i * 4 + 2] = Math.round(clamp01(b) * 255)
      data[i * 4 + 3] = 255
    }
  }
  return data
}

const cache = new Map<string, THREE.DataTexture>()

/** Texture dùng chung của một chất liệu (dựng lần đầu khi cần, rồi giữ lại cho mọi vật) */
export function paperTexture(kind: PaperKind): THREE.DataTexture {
  const hit = cache.get(kind)
  if (hit) return hit
  const size = PAPER_TUNING.size[kind]
  const tex = new THREE.DataTexture(paperTextureData(kind, size), size, size, THREE.RGBAFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.NoColorSpace // số liệu tuyến tính quanh 0.5, không phải màu
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 4
  tex.needsUpdate = true
  cache.set(kind, tex)
  return tex
}

/**
 * Texture xám cho shader nền đất (engine3d/terrain/paintedTerrain.ts): ba kênh bằng nhau = vân chính + loang + hạt.
 * Shader đó đọc độ sáng và một phần sắc màu, nên texture xám giữ nguyên màu đỉnh của map.
 */
export function terrainPaperTexture(kind: 'sand' | 'paper'): THREE.DataTexture {
  const key = `terrain-${kind}`
  const hit = cache.get(key)
  if (hit) return hit
  const size = PAPER_TUNING.size[kind]
  const src = paperTextureData(kind, size)
  const data = new Uint8Array(src.length)
  const look = LOOKS[kind]
  for (let i = 0; i < src.length; i += 4) {
    const g = 0.5 + ((src[i] / 255 - 0.5) * look.grain + (src[i + 1] / 255 - 0.5) * look.wash + (src[i + 2] / 255 - 0.5) * look.speck) * 2.2
    data[i] = data[i + 1] = data[i + 2] = Math.round(clamp01(g) * 255)
    data[i + 3] = 255
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.NoColorSpace
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  cache.set(key, tex)
  return tex
}

// ---------- Vá shader ----------

/** Material đã vá và uniform của nó. Không ghi cờ vào userData: Material.clone() chép userData nhưng không chép
 *  onBeforeCompile, bản sao sẽ tưởng đã vá mà không có shader (Spawns clone material cho mỗi nhóm instancing). */
const patched = new WeakMap<THREE.Material, Record<string, THREE.IUniform>>()

/** Chèn vào vertex shader sau project_vertex: toạ độ thế giới, toạ độ riêng, pháp tuyến, chiều cao trong geometry */
export const PAPER_VERTEX = /* glsl */ `
  {
    mat4 dpM = modelMatrix;
    #ifdef USE_INSTANCING
      dpM = modelMatrix * instanceMatrix;
    #endif
    vDpWorld = (dpM * vec4(transformed, 1.0)).xyz;
    vDpLocal = transformed;
    vDpN = normalize(mat3(dpM) * objectNormal);
    vDpLocalN = objectNormal;
    vDpH = (transformed.y - uDpRange.x) / max(uDpRange.y - uDpRange.x, 1e-4);
  }
`

/** Chèn vào fragment shader sau color_fragment: vân giấy, loang màu nước, chuyển sắc, AO giả */
export const PAPER_FRAGMENT = /* glsl */ `
  {
    vec3 dpP = mix(vDpWorld, vDpLocal + 0.5, uDpLocal);
    vec3 dpA = abs(mix(vDpN, vDpLocalN, uDpLocal));
    vec2 dpUv = dpA.y > max(dpA.x, dpA.z) ? dpP.xz : (dpA.x > dpA.z ? dpP.zy : dpP.xy);
    vec3 dpT = texture2D(uDpTex, dpUv * uDpScale).rgb;
    float dpWash = texture2D(uDpTex, dpUv * uDpScale * uDpWashScale + 0.37).g - 0.5;
    float dpG = (dpT.r - 0.5) * 2.0 * uDpGrain + (dpT.b - 0.5) * 2.0 * uDpSpeck + dpWash * 2.0 * uDpWash;
    diffuseColor.rgb *= max(0.0, 1.0 + dpG);
    diffuseColor.rgb = mix(diffuseColor.rgb, uDpTint, smoothstep(0.04, 0.3, dpWash) * uDpTintAmount);
    float dpH = clamp(vDpH, 0.0, 1.0);
    diffuseColor.rgb *= mix(1.0 - uDpGradient, 1.0 + uDpGradient * 0.35, dpH);
    diffuseColor.rgb *= 1.0 - uDpAO * (1.0 - smoothstep(0.0, uDpAOHeight, vDpH));
  }
`

/** Chèn sau emissivemap_fragment: mặt vát nghiêng so với hướng nhìn sáng ấm lên một chút */
export const PAPER_RIM = /* glsl */ `
  {
    float dpRim = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
    totalEmissiveRadiance += diffuseColor.rgb * uDpRimColor * dpRim * uDpRim;
  }
`

const VARYINGS = 'varying vec3 vDpWorld;\nvarying vec3 vDpLocal;\nvarying vec3 vDpN;\nvarying vec3 vDpLocalN;\nvarying float vDpH;'
const FRAG_UNIFORMS = [
  'uniform sampler2D uDpTex;',
  'uniform float uDpScale, uDpGrain, uDpSpeck, uDpWash, uDpWashScale, uDpTintAmount, uDpGradient, uDpAO, uDpAOHeight, uDpRim, uDpLocal;',
  'uniform vec3 uDpTint, uDpRimColor;',
].join('\n')

/** Material đã vá giấy dó chưa */
export const isDoPaper = (m: THREE.Material) => patched.has(m)

/** Uniform của một material đã vá (để chỉnh trực tiếp, ví dụ thanh trượt ?debug) */
export const doPaperUniforms = (m: THREE.Material) => patched.get(m)

type Patchable = THREE.MeshStandardMaterial | THREE.MeshLambertMaterial

const patchable = (m: THREE.Material): m is Patchable =>
  (m as THREE.MeshStandardMaterial).isMeshStandardMaterial === true || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial === true

/** Tùy chọn khi vá một material */
export interface DoPaperOptions {
  /** Khoảng chiều cao [thấp, cao] trong toạ độ geometry để tính chuyển sắc chân – đỉnh và AO giả */
  range?: readonly [number, number]
  /** Nhân tỉ lệ texture (sa bàn: 1 đơn vị sa bàn lớn hơn 1 m rất nhiều) */
  worldScale?: number
  /** Ghi đè vài thông số của chất liệu */
  look?: Partial<PaperLook>
}

/**
 * Vá một material thành bề mặt giấy dó / màu nước. Gọi lại nhiều lần vẫn chỉ vá một lần.
 * Bỏ qua material đã có onBeforeCompile riêng (ví dụ nền đất paintedTerrain) và material không có ánh sáng.
 * Trả về true nếu đã vá.
 */
export function applyDoPaper(m: THREE.Material, kind: PaperKind, opts: DoPaperOptions = {}): boolean {
  // Material đã có shader riêng (nền đất paintedTerrain, vật liệu đặc biệt của drei…) thì giữ nguyên
  if (isDoPaper(m) || !patchable(m) || m.userData.__htkPainted || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return false
  const look = { ...LOOKS[kind], ...opts.look }
  if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
    const s = m as THREE.MeshStandardMaterial
    s.roughness = THREE.MathUtils.clamp(s.roughness, PAPER_TUNING.roughnessMin, PAPER_TUNING.roughnessMax)
    s.metalness = 0
    s.envMapIntensity = PAPER_TUNING.envMapIntensity
  }
  const uniforms = {
    uDpTex: { value: paperTexture(kind) },
    uDpScale: { value: look.scale * (opts.worldScale ?? 1) },
    uDpGrain: { value: look.grain },
    uDpSpeck: { value: look.speck },
    uDpWash: { value: look.wash },
    uDpWashScale: { value: look.washScale },
    uDpTint: { value: new THREE.Color(look.tint) },
    uDpTintAmount: { value: look.tintAmount },
    uDpGradient: { value: look.gradient },
    uDpAO: { value: look.ao },
    uDpAOHeight: { value: look.aoHeight },
    uDpRim: { value: look.rim },
    uDpRimColor: { value: new THREE.Color(PAPER_TUNING.rimColor) },
    uDpLocal: { value: look.local ? 1 : 0 },
    uDpRange: { value: new THREE.Vector2(opts.range?.[0] ?? 0, opts.range?.[1] ?? 1) },
  }
  patched.set(m, uniforms)
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VARYINGS}\nuniform vec2 uDpRange;`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${PAPER_VERTEX}`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${VARYINGS}\n${FRAG_UNIFORMS}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${PAPER_FRAGMENT}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${PAPER_RIM}`)
  }
  m.customProgramCacheKey = () => 'htk-do-paper'
  m.needsUpdate = true
  return true
}

/** Chọn chất liệu theo tên material (bảng màu Mat_* của Blender, hoặc từ khóa của model kho Kenney) */
export function paperKindFor(name: string): PaperKind {
  if (/ChuKhac/i.test(name)) return 'ink'
  if (/Ngoi|roof|tile/i.test(name)) return 'tile'
  if (/Mat_Da|Mat_Voi|Mat_Gom|stone|rock|pebble|cliff/i.test(name)) return 'stone'
  if (/Mat_Cat|sand|beach/i.test(name)) return 'sand'
  if (/Mat_Go|Thung|Mat_Tre|Than|Cot|Buom|wood|trunk|bark|log|plank|barrel|crate/i.test(name)) return 'wood'
  return 'paper'
}

/** Khoảng chiều cao của geometry (toạ độ riêng) */
export function geometryRange(g: THREE.BufferGeometry): [number, number] {
  if (!g.boundingBox) g.computeBoundingBox()
  const b = g.boundingBox!
  return b.isEmpty() ? [0, 1] : [b.min.y, b.max.y]
}

/**
 * Vá mọi material trong một model, cảnh hoặc mesh. Chiều cao lấy từ geometry của mesh đầu tiên dùng material đó.
 * Trả về số material đã vá.
 */
export function doPaperize(root: THREE.Object3D, opts: Omit<DoPaperOptions, 'look' | 'range'> = {}): number {
  let n = 0
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh || !mesh.geometry) return
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (applyDoPaper(m, paperKindFor(m.name), { ...opts, range: geometryRange(mesh.geometry) })) n++
    }
  })
  return n
}

/** Khởi tạo sẵn mọi texture (gọi lúc nạp cảnh để khung hình đầu không giật) */
export function warmPaperTextures(kinds: PaperKind[] = ['paper', 'sand', 'wood', 'stone', 'tile', 'ink']): void {
  for (const k of kinds) paperTexture(k)
}
