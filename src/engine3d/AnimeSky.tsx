// Bầu trời kiểu tranh anime cho cảnh mẫu 1B (GDD 15): vòm trời chuyển sắc xanh thẫm → xanh nhạt sát chân trời,
// quầng nắng ấm phía mặt trời, mây tích (cumulus) to bồng bềnh đổ bóng theo bậc (đỉnh trắng, bụng tím lam, viền nắng),
// và đàn hải âu lượn vòng. Vòm trời và mây dùng shader riêng (không nhận đèn), không đổ bóng.
// Núm chỉnh ở ANIME_SKY.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { SUN_DIR } from './sky'

/** Núm chỉnh bầu trời anime */
const ANIME_SKY = {
  zenith: '#1f6fd6',
  mid: '#58aef0',
  horizon: '#d7f0f7',
  /** Quầng nắng ấm quanh mặt trời */
  glow: '#fff1c8',
  cloudLit: '#ffffff',
  cloudMid: '#e9eefb',
  cloudShade: '#9fb0e0',
  cloudRim: '#fff6dc',
  /** Số cụm mây, khoảng cách tới tâm cảnh (m), độ cao (m) */
  clouds: 18,
  cloudDist: [320, 950] as const,
  cloudY: [32, 100] as const,
  gulls: 7,
} as const

const domeVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`
const domeFragment = /* glsl */ `
  uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uGlow; uniform vec3 uSun;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.16, h));
    col = mix(col, uZenith, smoothstep(0.16, 0.75, h));
    float s = max(dot(d, normalize(uSun)), 0.0);
    col = mix(col, uGlow, pow(s, 6.0) * 0.55 + pow(s, 64.0) * 0.4);
    // dưới chân trời: màu chân trời (biển che phần lớn)
    col = mix(col, uHorizon, smoothstep(0.0, -0.05, d.y));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const cloudVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    vN = normalize(mat3(modelMatrix) * normal);
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const cloudFragment = /* glsl */ `
  uniform vec3 uLit; uniform vec3 uMid; uniform vec3 uShade; uniform vec3 uRim; uniform vec3 uSun; uniform vec3 uHorizon;
  uniform float uFade;
  varying vec3 vN;
  varying vec3 vWorld;
  void main() {
    vec3 n = normalize(vN);
    float l = dot(n, normalize(uSun)) * 0.6 + n.y * 0.55;
    float a = smoothstep(-0.12, -0.06, l);
    float b = smoothstep(0.32, 0.38, l);
    vec3 col = mix(uShade, uMid, a);
    col = mix(col, uLit, b);
    // viền nắng ở mép mây quay về mặt trời
    vec3 v = normalize(cameraPosition - vWorld);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * max(dot(n, normalize(uSun)), 0.0);
    col = mix(col, uRim, smoothstep(0.25, 0.35, rim) * 0.8);
    // mây xa nhạt dần vào chân trời
    col = mix(col, uHorizon, uFade);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/** Một cụm mây: nhiều khối cầu chồng lên nhau, bụng phẳng (khối dưới bị ép dẹt) */
interface Puff {
  p: [number, number, number]
  r: number
}

function cloudPuffs(i: number): Puff[] {
  const n = 7 + Math.floor(rnd(i + 3) * 6)
  const w = 60 + rnd(i + 5) * 90
  const puffs: Puff[] = []
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1) - 0.5
    const r = (16 + rnd(i * 31 + j) * 18) * (1 - Math.abs(t) * 0.9)
    puffs.push({ p: [t * w, r * 0.45 + rnd(i * 17 + j) * 10, (rnd(i * 13 + j) - 0.5) * 26], r })
  }
  // vài khối đỉnh cao làm dáng "súp lơ" của mây tích
  for (let j = 0; j < 3; j++) {
    const r = 16 + rnd(i * 7 + j) * 14
    puffs.push({ p: [(rnd(i * 5 + j) - 0.5) * w * 0.5, r * 1.3 + 12, (rnd(i * 3 + j) - 0.5) * 16], r })
  }
  return puffs
}

function Gulls() {
  const group = useRef<THREE.Group>(null)
  const birds = useMemo(
    () =>
      Array.from({ length: ANIME_SKY.gulls }, (_, i) => ({
        r: 18 + rnd(i + 70) * 26,
        h: 22 + rnd(i + 80) * 18,
        speed: 0.18 + rnd(i + 90) * 0.12,
        phase: rnd(i + 100) * Math.PI * 2,
        flap: 5 + rnd(i + 110) * 3,
      })),
    [],
  )
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry()
    // một cánh: tam giác mảnh, gốc ở thân chim
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.18, 0, 0, 0.18, 1.1, 0, 0.05], 3))
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.children.forEach((b, i) => {
      const d = birds[i]
      const a = t * d.speed + d.phase
      b.position.set(Math.cos(a) * d.r, d.h + Math.sin(t * 0.7 + i) * 1.5, Math.sin(a) * d.r)
      b.rotation.y = -a
      const f = Math.sin(t * d.flap + i) * 0.55
      b.children[0].rotation.z = f
      b.children[1].rotation.z = Math.PI - f
    })
  })
  return (
    <group ref={group} position={[18, 0, 8]}>
      {birds.map((_, i) => (
        <group key={i} scale={0.9}>
          {[0, 1].map((k) => (
            <mesh key={k} geometry={wing}>
              <meshBasicMaterial color="#fbfbff" side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** Vòm trời + mây tích + hải âu kiểu anime. Đặt trong Canvas thay cho Sky của drei. */
export function AnimeSky() {
  const sun = SUN_DIR
  const dome = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: domeVertex,
        fragmentShader: domeFragment,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: { value: new THREE.Color(ANIME_SKY.zenith) },
          uMid: { value: new THREE.Color(ANIME_SKY.mid) },
          uHorizon: { value: new THREE.Color(ANIME_SKY.horizon) },
          uGlow: { value: new THREE.Color(ANIME_SKY.glow) },
          uSun: { value: sun.clone() },
        },
      }),
    [sun],
  )
  const clouds = useMemo(
    () =>
      Array.from({ length: ANIME_SKY.clouds }, (_, i) => {
        // mây dồn về nửa trời phía trước máy quay mặc định (hướng bắc-tây của đảo) nhưng vẫn rải đủ vòng
        const a = (i / ANIME_SKY.clouds) * Math.PI * 2 + rnd(i + 1) * 0.4
        const [d0, d1] = ANIME_SKY.cloudDist
        const [y0, y1] = ANIME_SKY.cloudY
        const d = d0 + rnd(i + 50) * (d1 - d0)
        const fade = THREE.MathUtils.smoothstep(d, d0, d1) * 0.45
        const material = new THREE.ShaderMaterial({
          vertexShader: cloudVertex,
          fragmentShader: cloudFragment,
          uniforms: {
            uLit: { value: new THREE.Color(ANIME_SKY.cloudLit) },
            uMid: { value: new THREE.Color(ANIME_SKY.cloudMid) },
            uShade: { value: new THREE.Color(ANIME_SKY.cloudShade) },
            uRim: { value: new THREE.Color(ANIME_SKY.cloudRim) },
            uHorizon: { value: new THREE.Color(ANIME_SKY.horizon) },
            uSun: { value: sun.clone() },
            uFade: { value: fade },
          },
        })
        return {
          position: [Math.cos(a) * d, y0 + rnd(i + 99) * (y1 - y0), Math.sin(a) * d] as [number, number, number],
          rotY: -a + Math.PI / 2,
          scale: 1.3 + rnd(i + 120) * 1.1,
          puffs: cloudPuffs(i),
          material,
        }
      }),
    [sun],
  )
  const drift = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (drift.current) drift.current.rotation.y += dt * 0.004
  })
  return (
    <group>
      <mesh material={dome} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[3500, 32, 16]} />
      </mesh>
      <group ref={drift}>
        {clouds.map((c, i) => (
          <group key={i} position={c.position} rotation-y={c.rotY} scale={c.scale}>
            {c.puffs.map((p, j) => (
              <mesh key={j} position={p.p} scale={[1, j < c.puffs.length - 3 ? 0.72 : 0.9, 1]} material={c.material}>
                <icosahedronGeometry args={[p.r, 2]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <Gulls />
    </group>
  )
}
