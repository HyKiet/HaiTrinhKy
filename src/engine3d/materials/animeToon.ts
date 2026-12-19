// Phong cách "anime / truyện tranh" cho cảnh mẫu 1B (GDD 15): đổ bóng theo bậc (cel shading) và viền mực quanh vật.
// - Tô toon: thay hàm ánh sáng trực tiếp của MeshStandard / MeshLambert bằng 3 bậc sáng (tối, nửa sáng, sáng) có mép mềm;
//   bóng đổ của mặt trời cũng bị "cắt bậc" nên mép bóng gọn như nét vẽ tay. Vùng tối chỉ còn ánh trời (hemisphere)
//   nên tự ngả xanh tím như tranh anime. Chồng được lên lớp giấy dó (doPaperMaterials) và nền đất (paintedTerrain):
//   gói onBeforeCompile cũ chứ không thay, gỡ ra được khi rời cảnh (material của GLB dùng chung giữa các cảnh).
// - Viền mực: vỏ lộn trái (inverted hull) bám theo vật, dày theo khoảng cách tới máy quay để nét trên màn hình đều nhau.
// Núm chỉnh ở ANIME_TOON.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Núm chỉnh phong cách anime */
export const ANIME_TOON = {
  /** Ngưỡng bậc 1 (tối → nửa sáng) và bậc 2 (nửa sáng → sáng) theo dot(N, L) × bóng đổ */
  steps: [0.1, 0.5] as const,
  /** Độ sáng của bậc giữa (0..1) */
  mid: 0.58,
  /** Độ mềm mép bậc (đơn vị dot(N, L)) */
  soft: 0.03,
  /** Màu viền mực (tím than, không đen tuyền) */
  outline: '#2a2238',
  /** Độ dày viền trên một mét khoảng cách tới máy quay (m/m) */
  outlinePerMeter: 0.0022,
  /** Độ dày viền nhỏ nhất / lớn nhất (m) */
  outlineMin: 0.016,
  outlineMax: 0.32,
  /** Vật có bán kính bao (m) lớn hơn mức này thì không viền (mặt đất, biển) */
  outlineMaxRadius: 30,
} as const

/** Độ dày viền theo tỉ lệ cảnh: cận cảnh tính bằng mét, sa bàn thu nhỏ cần nét mảnh hơn nhiều */
export interface OutlineScale {
  /** Độ dày trên một đơn vị khoảng cách tới máy quay */
  perMeter: number
  min: number
  max: number
  /** Vật có bán kính bao lớn hơn mức này thì không viền */
  maxRadius: number
}
/** Tỉ lệ mặc định: cận cảnh (đơn vị mét) */
export const OUTLINE_METERS: OutlineScale = {
  perMeter: ANIME_TOON.outlinePerMeter,
  min: ANIME_TOON.outlineMin,
  max: ANIME_TOON.outlineMax,
  maxRadius: ANIME_TOON.outlineMaxRadius,
}
let outlineScale: OutlineScale = OUTLINE_METERS

const TOON_KEY = '__htkToon'
const NO_OUTLINE = '__htkNoOutline'
const OUTLINE = '__htkOutline'

/** Đánh dấu một vật (và con của nó) không cần viền mực, ví dụ vòng sáng, hiệu ứng, chữ */
export const skipOutline = (o: THREE.Object3D) => void (o.userData[NO_OUTLINE] = true)

type Toonable = THREE.MeshStandardMaterial | THREE.MeshLambertMaterial
const toonable = (m: THREE.Material): m is Toonable =>
  (m as THREE.MeshStandardMaterial).isMeshStandardMaterial === true || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial === true

/** Hàm ánh sáng trực tiếp kiểu toon; `field` là trường màu khuếch tán của struct material */
function toonDirect(structName: string, field: string): string {
  return /* glsl */ `
uniform vec3 uToonSun;
uniform vec3 uToonSteps;
uniform float uToonSoft;
float htkToonBand(float x) {
  float a = smoothstep(uToonSteps.x - uToonSoft, uToonSteps.x + uToonSoft, x);
  float b = smoothstep(uToonSteps.y - uToonSoft, uToonSteps.y + uToonSoft, x);
  return a * uToonSteps.z + b * (1.0 - uToonSteps.z);
}
void RE_Direct_HtkToon(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ${structName} material, inout ReflectedLight reflectedLight) {
  float sunMax = max(max(uToonSun.r, uToonSun.g), max(uToonSun.b, 1e-4));
  float lit = saturate(max(max(directLight.color.r, directLight.color.g), directLight.color.b) / sunMax);
  float band = htkToonBand(saturate(dot(geometryNormal, directLight.direction)) * lit);
  reflectedLight.directDiffuse += band * uToonSun * BRDF_Lambert(material.${field});
}
#undef RE_Direct
#define RE_Direct RE_Direct_HtkToon
`
}

interface ToonState {
  onBeforeCompile: THREE.Material['onBeforeCompile']
  key: THREE.Material['customProgramCacheKey']
}
const toonState = new Map<THREE.Material, ToonState>()
const toonUniforms = {
  uToonSun: { value: new THREE.Color(1, 1, 1) },
  uToonSteps: { value: new THREE.Vector3(ANIME_TOON.steps[0], ANIME_TOON.steps[1], ANIME_TOON.mid) },
  uToonSoft: { value: ANIME_TOON.soft },
}

// ---------------- Cây tan dần khi chắn máy quay ----------------

const FADE_KEY = '__htkFade'
/**
 * Đánh dấu material tán lá / bụi cỏ: khi nằm giữa máy quay và nhân vật (hoặc sát máy quay) thì tan dần theo lưới điểm
 * thay vì kéo máy quay giật vào sát nhân vật. Gọi TRƯỚC khi material được vá toon.
 */
export const markFadeable = (m: THREE.Material) => void (m.userData[FADE_KEY] = true)
export const isFadeable = (m: THREE.Material) => m.userData[FADE_KEY] === true

/** Đầu nhân vật trong hệ tọa độ máy quay (view space) và bán kính ống tan (m); uFadeOn = 0 thì không tan */
export const fadeUniforms = {
  uFadeTarget: { value: new THREE.Vector3() },
  uFadeOn: { value: 0 },
  uFadeRadius: { value: 1.8 },
}
const tmpFade = new THREE.Vector3()
/** Gọi mỗi khung sau khi đặt máy quay góc thứ ba: điểm cần nhìn thấy (đầu nhân vật) trong thế giới */
export function setFadeTarget(camera: THREE.Camera, worldTarget: THREE.Vector3 | null): void {
  if (!worldTarget) {
    fadeUniforms.uFadeOn.value = 0
    return
  }
  camera.updateMatrixWorld()
  tmpFade.copy(worldTarget).applyMatrix4(camera.matrixWorldInverse)
  fadeUniforms.uFadeTarget.value.copy(tmpFade)
  fadeUniforms.uFadeOn.value = 1
}

/**
 * GLSL: bỏ điểm ảnh theo lưới Bayer 4×4 khi điểm nằm trong ống quanh đoạn máy quay → nhân vật, hoặc sát máy quay.
 * `p` là vị trí điểm trong view space (máy quay ở gốc tọa độ).
 */
const fadeGlsl = /* glsl */ `
uniform vec3 uFadeTarget;
uniform float uFadeOn;
uniform float uFadeRadius;
float htkBayer2(vec2 q) { return mod(2.0 * q.x + 3.0 * q.y, 4.0); }
// bảng Bayer 4x4 dựng bằng phép tính từ bảng 2x2 (không dùng mảng hằng)
float htkBayer(vec2 c) {
  vec2 q = floor(c);
  float b = 4.0 * htkBayer2(mod(q, 2.0)) + htkBayer2(mod(floor(q / 2.0), 2.0));
  return (b + 0.5) / 16.0;
}
void htkFade(vec3 p) {
  if (uFadeOn < 0.5) return;
  float len = length(uFadeTarget);
  vec3 dir = uFadeTarget / max(len, 1e-4);
  float t = dot(p, dir);
  float side = length(p - dir * t);
  // trong ống, ở đoạn giữa máy quay và nhân vật (chừa đầu gần nhân vật để chân, đất quanh nhân vật không bị khoét)
  float along = smoothstep(0.0, 0.6, t) * (1.0 - smoothstep(len - 1.6, len - 0.6, t));
  float tube = (1.0 - smoothstep(uFadeRadius * 0.55, uFadeRadius, side)) * along;
  float nearCam = 1.0 - smoothstep(1.2, 2.6, length(p));
  float amount = max(tube * 0.85, nearCam);
  if (amount > htkBayer(gl_FragCoord.xy)) discard;
}
`

/** Màu × cường độ của mặt trời (chính là giá trị three.js đưa vào shader) để biết chỗ nào đang nằm trong bóng */
export function setToonSun(color: THREE.ColorRepresentation, intensity: number): void {
  toonUniforms.uToonSun.value.set(color).multiplyScalar(intensity)
}

/** Vá toon lên một material (giữ lớp vá cũ). Gọi lại nhiều lần vẫn chỉ vá một lần. Trả về true nếu đã vá. */
export function applyToon(m: THREE.Material): boolean {
  if (toonState.has(m) || !toonable(m) || m.userData[TOON_KEY] === false) return false
  const prev: ToonState = { onBeforeCompile: m.onBeforeCompile, key: m.customProgramCacheKey }
  toonState.set(m, prev)
  const physical = (m as THREE.MeshStandardMaterial).isMeshStandardMaterial === true
  const chunk = physical ? '#include <lights_physical_pars_fragment>' : '#include <lights_lambert_pars_fragment>'
  const inject = physical ? toonDirect('PhysicalMaterial', 'diffuseContribution') : toonDirect('LambertMaterial', 'diffuseColor')
  const fade = isFadeable(m)
  m.onBeforeCompile = (shader, renderer) => {
    prev.onBeforeCompile.call(m, shader, renderer)
    Object.assign(shader.uniforms, toonUniforms)
    shader.fragmentShader = shader.fragmentShader.replace(chunk, `${chunk}\n${inject}`)
    if (fade) {
      Object.assign(shader.uniforms, fadeUniforms)
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `${fadeGlsl}\nvoid main() {\n  htkFade(-vViewPosition);`)
    }
  }
  m.customProgramCacheKey = () => `${prev.key.call(m)}|htk-toon${fade ? '-fade' : ''}`
  m.needsUpdate = true
  return true
}

/** Gỡ toon khỏi mọi material đã vá (rời cảnh anime) */
export function removeAllToon(): void {
  toonState.forEach((prev, m) => {
    m.onBeforeCompile = prev.onBeforeCompile
    m.customProgramCacheKey = prev.key
    m.needsUpdate = true
  })
  toonState.clear()
}

// ---------------- Viền mực ----------------

const outlineVertex = /* glsl */ `
  uniform float uPerMeter;
  uniform vec2 uClamp;
  attribute vec3 creaseNormal;
  #include <fog_pars_vertex>
  #ifdef HTK_FADE
  varying vec3 vHtkView;
  #endif
  void main() {
    vec4 local = vec4(position, 1.0);
    vec3 n = creaseNormal;
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
      n = mat3(instanceMatrix) * n;
    #endif
    vec4 world = modelMatrix * local;
    vec3 wn = normalize(mat3(modelMatrix) * n);
    float d = length(cameraPosition - world.xyz);
    world.xyz += wn * clamp(d * uPerMeter, uClamp.x, uClamp.y);
    vec4 mvPosition = viewMatrix * world;
    #ifdef HTK_FADE
    vHtkView = mvPosition.xyz;
    #endif
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`
const outlineFragment = /* glsl */ `
  uniform vec3 uColor;
  #include <fog_pars_fragment>
  #ifdef HTK_FADE
  varying vec3 vHtkView;
  ${fadeGlsl}
  #endif
  void main() {
    #ifdef HTK_FADE
    htkFade(vHtkView);
    #endif
    gl_FragColor = vec4(uColor, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

let outlineMaterial: THREE.ShaderMaterial | null = null
let fadeOutlineMaterial: THREE.ShaderMaterial | null = null
/** Viền của tán lá: cùng viền mực nhưng tan theo cây (markFadeable) */
export function getFadeOutlineMaterial(): THREE.ShaderMaterial {
  if (!fadeOutlineMaterial) {
    const base = getOutlineMaterial()
    fadeOutlineMaterial = base.clone()
    // dùng chung đối tượng uniform với viền thường để setOutlineScale đổi cả hai
    fadeOutlineMaterial.uniforms = { ...base.uniforms, ...fadeUniforms }
    fadeOutlineMaterial.defines = { HTK_FADE: '' }
  }
  return fadeOutlineMaterial
}
/** Một material viền dùng chung cho mọi vật (một chương trình shader cho cả cảnh) */
export function getOutlineMaterial(): THREE.ShaderMaterial {
  outlineMaterial ??= new THREE.ShaderMaterial({
    vertexShader: outlineVertex,
    fragmentShader: outlineFragment,
    side: THREE.BackSide,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uColor: { value: new THREE.Color(ANIME_TOON.outline) },
        uPerMeter: { value: ANIME_TOON.outlinePerMeter },
        uClamp: { value: new THREE.Vector2(ANIME_TOON.outlineMin, ANIME_TOON.outlineMax) },
      },
    ]),
  })
  return outlineMaterial
}

const hullCache = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>()
/**
 * Hình vỏ viền của một geometry: pháp tuyến làm mượt ở mọi góc (creaseNormal) để vỏ phình đều, không hở ở cạnh sắc
 * của khối low-poly. Tính một lần cho mỗi geometry.
 */
export function hullGeometry(g: THREE.BufferGeometry): THREE.BufferGeometry {
  let hull = hullCache.get(g)
  if (hull) return hull
  const src = new THREE.BufferGeometry()
  src.setAttribute('position', g.getAttribute('position'))
  if (g.index) src.setIndex(g.index)
  const smooth = toCreasedNormals(src, Math.PI)
  hull = new THREE.BufferGeometry()
  hull.setAttribute('position', smooth.getAttribute('position'))
  hull.setAttribute('creaseNormal', smooth.getAttribute('normal'))
  hull.boundingSphere = g.boundingSphere?.clone() ?? null
  hullCache.set(g, hull)
  return hull
}

const tmpScale = new THREE.Vector3()
function wantsOutline(mesh: THREE.Mesh): boolean {
  if (mesh.userData[OUTLINE] || (mesh as THREE.SkinnedMesh).isSkinnedMesh) return false
  for (let o: THREE.Object3D | null = mesh; o; o = o.parent) if (o.userData[NO_OUTLINE]) return false
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  if (!mats.every((m) => toonState.has(m) && !m.transparent && m.visible)) return false
  const g = mesh.geometry
  if (!g.getAttribute('position')) return false
  if (!g.boundingSphere) g.computeBoundingSphere()
  mesh.getWorldScale(tmpScale)
  const r = (g.boundingSphere?.radius ?? 0) * Math.max(tmpScale.x, tmpScale.y, tmpScale.z)
  return r > 0 && r < outlineScale.maxRadius
}

/** Đổi độ dày viền cho cảnh đang mở (gọi trước khi gắn viền; vỏ viền đã gắn cũng đổi theo vì dùng chung material) */
export function setOutlineScale(s: OutlineScale): void {
  outlineScale = s
  const u = getOutlineMaterial().uniforms
  u.uPerMeter.value = s.perMeter
  u.uClamp.value.set(s.min, s.max)
}

const outlined = new Set<THREE.Mesh>()

/** Gắn viền mực cho một mesh (con của chính nó, theo mọi biến đổi, không nhận chuột, không đổ bóng) */
export function addOutline(mesh: THREE.Mesh): boolean {
  if (outlined.has(mesh) || !wantsOutline(mesh)) return false
  const geo = hullGeometry(mesh.geometry)
  const inst = mesh as THREE.InstancedMesh
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  const lineMat = mats.some(isFadeable) ? getFadeOutlineMaterial() : getOutlineMaterial()
  const hull = inst.isInstancedMesh ? new THREE.InstancedMesh(geo, lineMat, inst.count) : new THREE.Mesh(geo, lineMat)
  if (inst.isInstancedMesh) {
    const h = hull as THREE.InstancedMesh
    h.instanceMatrix = inst.instanceMatrix
    h.frustumCulled = false
    h.onBeforeRender = () => void (h.count = inst.count)
  }
  hull.userData[OUTLINE] = true
  hull.raycast = () => {}
  hull.castShadow = hull.receiveShadow = false
  hull.renderOrder = mesh.renderOrder
  mesh.add(hull)
  outlined.add(mesh)
  return true
}

/** Gỡ hết viền đã gắn */
export function removeAllOutlines(): void {
  outlined.forEach((mesh) => {
    for (const c of [...mesh.children]) if (c.userData[OUTLINE]) mesh.remove(c)
  })
  outlined.clear()
}

/** Duyệt cảnh: vá toon cho material mới và (nếu `outlines`) gắn viền cho mesh mới. Trả về số vật vừa xử lý. */
export function animeize(root: THREE.Object3D, outlines: boolean): number {
  let n = 0
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh || mesh.userData[OUTLINE]) return
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const m of mats) if (applyToon(m)) n++
    if (outlines && addOutline(mesh)) n++
  })
  return n
}
