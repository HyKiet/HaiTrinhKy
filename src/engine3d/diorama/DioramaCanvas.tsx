// DioramaCanvas: một sa bàn xuyên suốt cả game (GDD 2 "Liền mạch", GDD 7 "Sa bàn giấy dó").
// Khung gỗ viền đồng trên bàn Phòng Lưu trữ tối; biển stylized; quần đảo low-poly; công trình mọc lên theo tiến độ;
// ánh sáng đổi theo chương; tilt-shift làm mờ rìa trên – dưới như mô hình thu nhỏ; máy quay lướt tới đảo đang chơi.
import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, TiltShift2, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { FOCUS, SEA_Y } from '../../content/archipelago'
import { activityDef } from '../../content/scenes'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { compassUnlocked, useIntro } from '../../state/introStore'
import { useSettings } from '../../state/settingsStore'
import { sfx } from '../../systems/sfx'
import type { OutlineScale } from '../materials/animeToon'
import { AnimeToonScene } from '../materials/AnimeToonScene'
import { DoPaperScene } from '../materials/DoPaperScene'
import { useOrbitKeys } from '../orbitKeys'
import { ArchiveRoom, BoardSky } from './ArchiveRoom'
import { BronzeCompass } from './BronzeCompass'
import { COMPASS_VIEW, UNLOCK_PRE } from './compassTiming'
import { FRAME_TOP, Frame, SeaSection, Terrain } from './Landscape'
import { SignLabels } from './SignLabels'
import { moodFor, type Mood } from './moods'
import { Sea } from './Sea'
import { STRUCTURES, Structures } from './structures'

/** Số ô texture giấy dó trên một đơn vị sa bàn so với trên một mét ở cận cảnh (lớn hơn = vân mịn hơn) */
const SANDTABLE_PAPER_SCALE = 3

/**
 * Viền mực trên sa bàn (GDD 15, phong cách anime): sa bàn thu nhỏ ~8 đơn vị nên nét mảnh hơn cận cảnh nhiều.
 * Mặt bàn, sàn, tường (bán kính > maxRadius) không viền.
 */
const SANDTABLE_OUTLINE: OutlineScale = { perMeter: 0.0018, min: 0.006, max: 0.04, maxRadius: 6.5 }

const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })))
const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')

function Lights({ mood }: { mood: Mood }) {
  const quality = useSettings((s) => s.quality)
  const sun = useRef<THREE.DirectionalLight>(null)
  const amb = useRef<THREE.AmbientLight>(null)
  const map = quality === 'high' ? 2048 : 1024
  // Chớp: ánh sáng môi trường bừng lên rồi tắt (đêm bão Chương 2)
  useFrame((_, dt) => {
    const since = performance.now() - useDiorama.getState().flashAt
    const flash = since < 450 ? Math.max(0, 1 - since / 450) * (since % 120 < 60 ? 1 : 0.4) : 0
    if (amb.current) amb.current.intensity = THREE.MathUtils.damp(amb.current.intensity, mood.ambient.intensity, 3, dt) + flash * 3
    if (sun.current) sun.current.intensity = THREE.MathUtils.damp(sun.current.intensity, mood.sun.intensity, 3, dt)
  })
  return (
    <>
      <ambientLight ref={amb} color={mood.ambient.color} intensity={mood.ambient.intensity} />
      <hemisphereLight args={[mood.hemi.sky, mood.hemi.ground, mood.hemi.intensity]} />
      <directionalLight
        ref={sun}
        color={mood.sun.color}
        position={mood.sun.position}
        castShadow={quality !== 'low'}
        shadow-mapSize={[map, map]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-5.5, 5.5, 5.5, -5.5, 0.1, 30]} />
      </directionalLight>
      {mood.lamp && <pointLight color={mood.lamp.color} intensity={mood.lamp.intensity} position={mood.lamp.position} distance={14} decay={1.6} />}
    </>
  )
}

/** Mưa và chớp của đêm bão (GDD 7 Ch.2: đêm, chớp, tia hải đăng quét) */
function Storm() {
  const quality = useSettings((s) => s.quality)
  const count = quality === 'low' ? 250 : 700
  const ref = useRef<THREE.InstancedMesh>(null)
  const drops = useMemo(() => Array.from({ length: count }, () => [Math.random() * 9 - 4.5, Math.random() * 4, Math.random() * 9 - 4.5]), [count])
  const nextFlash = useRef(2 + Math.random() * 4)
  useFrame((_, dt) => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0, 0.15))
    drops.forEach((d, i) => {
      d[1] -= dt * 6
      if (d[1] < SEA_Y) d[1] += 4
      m.compose(new THREE.Vector3(d[0], d[1], d[2]), q, new THREE.Vector3(1, 1, 1))
      ref.current?.setMatrixAt(i, m)
    })
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
    nextFlash.current -= dt
    if (nextFlash.current < 0) {
      nextFlash.current = 4 + Math.random() * 6
      useDiorama.getState().flash()
      setTimeout(() => sfx('thunder', { volume: 0.7 }), 300 + Math.random() * 600)
    }
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <boxGeometry args={[0.004, 0.16, 0.004]} />
      <meshBasicMaterial color="#b9cbe8" transparent opacity={0.45} depthWrite={false} />
    </instancedMesh>
  )
}

/** Tia hải đăng quét vòng trên biển đêm (khi hải đăng đã dựng) */
function LighthouseBeam() {
  const ref = useRef<THREE.Group>(null)
  const lh = STRUCTURES.find((s) => s.id === 'hai-dang')!
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.9
  })
  return (
    <group ref={ref} position={[lh.x, lh.y + 0.125, lh.z]}>
      <mesh position={[0.9, 0, 0]} rotation-z={Math.PI / 2}>
        <coneGeometry args={[0.18, 1.8, 16, 1, true]} />
        <meshBasicMaterial color="#fff1b8" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <spotLight position={[0, 0, 0]} angle={0.18} penumbra={0.6} intensity={6} distance={4} color="#fff1b8" target-position={[1, -0.2, 0]} />
    </group>
  )
}

/** Góc nghiêng cuối cú vút lên ở Màn mở đầu: khớp hướng nhìn mặc định của sa bàn (máy quay ban đầu [7.5, 8.5, 9]) */
const SWOOP_END_PHI = 0.95
const tmpTarget = new THREE.Vector3()
const compassTarget = new THREE.Vector3(...COMPASS_VIEW.target)

/**
 * Máy quay: lướt tới đảo của hoạt động đang chơi (ActivityDef.focus), người chơi vẫn xoay / phóng to tự do.
 * Ghi nhận đã xoay, đã phóng to cho bước làm quen sa bàn ở Màn mở đầu.
 * Màn mở đầu (`swoop`): nhìn xuống la bàn đồng trên bàn trong lúc chờ đặt mảnh (`hold`), mở khóa thì đẩy nhẹ vào la bàn,
 * rồi lùi và vút lên góc 3/4 trong lúc mặt bàn tách, sa bàn dâng (RISE.swoop).
 */
function CameraRig({ focus, swoop, hold }: { focus: string | undefined; swoop: boolean; hold: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera)
  const anim = useRef<{ target: THREE.Vector3; dist: number; t: number } | null>(null)
  const start = useRef({ az: 0, dist: 0 })
  const fly = useRef<{ t: number } | null>(swoop ? { t: 0 } : null)
  const stopGlide = useCallback(() => {
    anim.current = null
    fly.current = null
  }, [])
  // GDD 6: Q / E xoay, + / − phóng to thu nhỏ
  useOrbitKeys(controls, stopGlide)

  useEffect(() => {
    const f = FOCUS[focus ?? 'center'] ?? FOCUS.center
    anim.current = { target: new THREE.Vector3(f.x, SEA_Y, f.z), dist: f.dist, t: 0 }
  }, [focus])

  useFrame((_, dt) => {
    const c = controls.current
    const a = anim.current
    const f = fly.current
    if (c && f && a) {
      if (!hold) f.t += Math.min(dt, RISE_MAX_DT)
      if (!hold && prefersReducedMotion()) f.t = UNLOCK_PRE + RISE.swoop
      // Mở khóa: đẩy nhẹ vào la bàn trong lúc bánh răng quay, rồi vút lên
      const push = ease(THREE.MathUtils.clamp(f.t / UNLOCK_PRE, 0, 1))
      const k = ease(THREE.MathUtils.clamp((f.t - UNLOCK_PRE) / RISE.swoop, 0, 1))
      const sph = new THREE.Spherical(
        THREE.MathUtils.lerp(COMPASS_VIEW.dist * (1 - 0.12 * push), a.dist, k),
        THREE.MathUtils.lerp(COMPASS_VIEW.phi, SWOOP_END_PHI, k),
        // Lượn một vòng cung sang bên rồi về đúng hướng nhìn mặc định
        COMPASS_VIEW.theta + Math.sin(k * Math.PI) * 0.55,
      )
      c.target.copy(tmpTarget.lerpVectors(compassTarget, a.target, k))
      camera.position.setFromSpherical(sph).add(c.target)
      c.update()
      if (f.t >= UNLOCK_PRE + RISE.swoop) fly.current = null
      return
    }
    if (!c || !a) return
    // Làm mượt theo thời gian (không theo số khung hình): máy yếu tụt FPS vẫn lướt tới đúng đích.
    // Trước đây dừng cứng sau 1,4 s nên máy chạy chậm bị kẹt giữa đường (vành rạn 1C rơi xuống sau bảng 2D).
    a.t += dt
    const k = 1 - Math.exp(-Math.min(dt, 0.25) * 3.2)
    c.target.lerp(a.target, k)
    const dir = camera.position.clone().sub(c.target).normalize()
    const dist = THREE.MathUtils.lerp(camera.position.distanceTo(c.target), a.dist, k)
    camera.position.copy(c.target).addScaledVector(dir, dist)
    c.update()
    const arrived = c.target.distanceTo(a.target) < 0.004 && Math.abs(camera.position.distanceTo(c.target) - a.dist) < 0.01
    if (arrived || a.t > 6) {
      anim.current = null
      start.current = { az: c.getAzimuthalAngle(), dist: camera.position.distanceTo(c.target) }
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={!hold}
      enablePan={false}
      minDistance={2.2}
      maxDistance={15}
      minPolarAngle={Math.PI / 7}
      maxPolarAngle={Math.PI / 2.5}
      // GDD 6: kéo chuột phải để xoay sa bàn; giữ cả chuột trái cho người quen kiểu cũ
      mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }}
      onStart={stopGlide}
      onChange={() => {
        const c = controls.current
        if (!c || anim.current) return
        const o = useDiorama.getState().orbit
        if (!o.rotated && Math.abs(c.getAzimuthalAngle() - start.current.az) > 0.35) useDiorama.getState().setOrbit({ rotated: true })
        if (!o.zoomed && Math.abs(camera.position.distanceTo(c.target) - start.current.dist) > 1.2) useDiorama.getState().setOrbit({ zoomed: true })
      }}
    />
  )
}

/**
 * Mốc thời gian mở sa bàn ở Màn mở đầu (giây, tính từ lúc mặt bàn bắt đầu rung; trước đó là UNLOCK_PRE giây la bàn
 * mở khóa và chìm xuống, BronzeCompass). Đổi ở đây thì nhịp rung, tách bàn, dâng sa bàn và máy quay đổi theo.
 * GDD 4 "Khôi phục la bàn": đặt 3 mảnh đồng → bánh răng quay → mặt bàn gỗ tách ra → Sa bàn 3D dâng lên.
 */
const RISE = {
  /** Bàn rung, khe sáng vàng giữa hai nửa mặt bàn lan dài */
  rumble: 0.75,
  /** Hai nửa mặt bàn trượt ra và lật xuống như hai cánh cửa hầm */
  open: 1.0,
  /** Sa bàn bắt đầu dâng (lò xo, hơi nảy quá rồi dừng) */
  lift: 0.85,
  /** Máy quay từ thấp sát mép bàn vút lên góc 3/4 */
  swoop: 3.4,
  /** Đốm sáng vàng bay lên từ lòng bàn */
  sparks: 3.6,
} as const

/**
 * Bước thời gian tối đa mỗi khung của hoạt cảnh dâng và máy quay bay: máy tụt dưới 30 FPS thì cả hai cùng chậm lại
 * thay vì nhảy cóc, và luôn khớp nhịp với nhau.
 */
const RISE_MAX_DT = 1 / 30

const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

/** Đốm sáng vàng bay lên từ khe bàn trong lúc sa bàn dâng (một lần vẽ, không bóng đổ) */
function RiseSparks({ clock }: { clock: { current: { t: number } } }) {
  const COUNT = 90
  const points = useRef<THREE.Points>(null)
  const mat = useRef<THREE.PointsMaterial>(null)
  const seeds = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => ({
        x: Math.sin(i * 91.7) * 0.25,
        z: Math.sin(i * 37.3) * 4.2,
        v: 0.6 + (Math.sin(i * 13.1) * 0.5 + 0.5) * 1.6,
        d: (Math.sin(i * 7.9) * 0.5 + 0.5) * 0.9,
      })),
    [],
  )
  const initial = useMemo(() => new Float32Array(COUNT * 3), [])
  useFrame(() => {
    const t = clock.current.t
    const attr = points.current?.geometry.attributes.position
    if (!attr) return
    const pos = attr.array as Float32Array
    seeds.forEach((s, i) => {
      const life = Math.max(0, t - RISE.rumble * 0.6 - s.d)
      pos[i * 3] = s.x + Math.sin(life * 3 + i) * 0.12 * life
      pos[i * 3 + 1] = SEA_Y + 0.15 + life * s.v
      pos[i * 3 + 2] = s.z
    })
    attr.needsUpdate = true
    if (mat.current) {
      const fadeIn = THREE.MathUtils.clamp((t - RISE.rumble * 0.6) / 0.4, 0, 1)
      const fadeOut = 1 - THREE.MathUtils.clamp((t - (RISE.sparks - 1.2)) / 1.2, 0, 1)
      mat.current.opacity = fadeIn * fadeOut
    }
  })
  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[initial, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={mat} color="#ffd98a" size={0.07} sizeAttenuation transparent opacity={0} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

/**
 * Màn mở đầu: la bàn đồng trên mặt bàn gỗ; mở khóa thì mặt bàn tách đôi, sa bàn dâng lên giữa phòng tối (GDD 4).
 * `hold`: còn chờ đặt mảnh đồng, mặt bàn đóng, sa bàn nằm dưới. Hết chờ: la bàn quay bánh răng rồi chìm (UNLOCK_PRE)
 * → bàn rung và nứt một khe sáng vàng → hai nửa mặt bàn trượt ra, lật xuống như cửa hầm, ánh sáng hắt lên từ lòng bàn
 * → sa bàn dâng lên theo lò xo, đốm sáng bay lên → ánh sáng tắt dần. Giảm chuyển động: sa bàn hiện ngay khi hết chờ.
 */
function Rise({ active, hold, onDone, children }: { active: boolean; hold: boolean; onDone: () => void; children: ReactNode }) {
  const on = active
  const group = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const seam = useRef<THREE.Mesh>(null)
  const glow = useRef<THREE.PointLight>(null)
  // Mọi mốc (tiếng nứt, hiện nhãn, gỡ mặt bàn) đi theo CÙNG đồng hồ hoạt cảnh `t` chứ không theo setTimeout: máy yếu
  // tụt khung hình thì hoạt cảnh chậm lại, nhãn không hiện trước khi sa bàn lên tới nơi, mặt bàn không bị gỡ khi chưa mở
  const st = useRef({ y: on ? -1.4 : 0, v: 0, t: on ? -UNLOCK_PRE : 99, cracked: !on, risen: !on, gone: !on, started: !on })
  const [gone, setGone] = useState(!on)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])
  useEffect(() => {
    if (!on) done.current()
  }, [on])
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, RISE_MAX_DT)
    const s = st.current
    if (group.current) group.current.position.y = s.y
    if (hold || s.gone) return
    if (!s.started) {
      s.started = true
      sfx('gear', { rate: 0.5, volume: 0.6 })
      // Giảm chuyển động: bỏ qua hoạt cảnh, sa bàn ở sẵn chỗ
      if (prefersReducedMotion()) {
        s.t = RISE.sparks + 1
        s.y = 0
      }
    }
    s.t += dt
    if (!s.cracked && s.t >= RISE.rumble) {
      s.cracked = true
      sfx('rise')
    }
    // Nhãn tên đảo hiện khi sa bàn đã lên tới mặt bàn (nhãn HTML không bị mặt bàn che)
    if (!s.risen && s.t >= RISE.rumble + RISE.lift + 0.9) {
      s.risen = true
      done.current()
    }
    if (!s.gone && s.t >= RISE.sparks + 0.2) {
      s.gone = true
      s.y = 0
      setGone(true)
    }
    const lift = RISE.rumble + RISE.lift * 0.3
    if (s.t > lift) {
      s.v += (-120 * s.y - 13 * s.v) * dt
      s.y += s.v * dt
    }
    if (group.current) group.current.position.y = s.y
    // Rung: mạnh dần cho tới lúc bàn tách
    const shake = s.t > 0 && s.t < RISE.rumble ? (s.t / RISE.rumble) * 0.025 : 0
    const jitter = (k: number) => Math.sin(s.t * 70 + k) * shake
    const open = ease(THREE.MathUtils.clamp((s.t - RISE.rumble) / RISE.open, 0, 1))
    // Bản lề ở mép ngoài: mép giữa sụp xuống trước, hai nửa vừa lật vừa trượt ra hai bên
    if (left.current) {
      left.current.position.set(-4.6 - open * 1.4 + jitter(1), FRAME_TOP + 0.06 - open * 0.35, jitter(2))
      left.current.rotation.z = -open * 1.15
    }
    if (right.current) {
      right.current.position.set(4.6 + open * 1.4 + jitter(3), FRAME_TOP + 0.06 - open * 0.35, jitter(4))
      right.current.rotation.z = open * 1.15
    }
    // Khe sáng: lan dài trong lúc rung, mở rộng khi bàn tách, mờ dần khi sa bàn đã lên
    if (seam.current) {
      const grow = THREE.MathUtils.clamp(s.t / RISE.rumble, 0, 1)
      seam.current.scale.set(0.03 + open * 0.25, 1, Math.max(0.001, grow))
      const m = seam.current.material as THREE.MeshBasicMaterial
      m.opacity = 1 - THREE.MathUtils.clamp((s.t - RISE.rumble) / (RISE.open * 0.6), 0, 1)
    }
    if (glow.current) glow.current.intensity = Math.max(0, Math.sin(THREE.MathUtils.clamp(s.t / (RISE.rumble + RISE.open * 1.6), 0, 1) * Math.PI)) * 14
  })
  return (
    <>
      <group ref={group}>{children}</group>
      {!gone && (
        <>
          {/* Hai nửa mặt bàn, gáy ở mép ngoài */}
          <group ref={left} position={[-4.6, FRAME_TOP + 0.06, 0]}>
            <mesh position={[2.3, 0, 0]}>
              <boxGeometry args={[4.6, 0.12, 9.2]} />
              <meshStandardMaterial color="#3b2717" roughness={0.8} />
            </mesh>
          </group>
          <group ref={right} position={[4.6, FRAME_TOP + 0.06, 0]}>
            <mesh position={[-2.3, 0, 0]}>
              <boxGeometry args={[4.6, 0.12, 9.2]} />
              <meshStandardMaterial color="#3b2717" roughness={0.8} />
            </mesh>
          </group>
          <mesh ref={seam} position={[0, FRAME_TOP + 0.125, 0]} scale={[0.02, 1, 0.001]}>
            <boxGeometry args={[1, 0.01, 9.2]} />
            <meshBasicMaterial color="#ffe3a0" transparent toneMapped={false} depthWrite={false} />
          </mesh>
          <pointLight ref={glow} position={[0, SEA_Y - 0.3, 0]} color="#ffc56b" intensity={0} distance={9} decay={1.4} />
          <RiseSparks clock={st} />
          <Suspense fallback={null}>
            <BronzeCompass clock={st} waiting={hold} />
          </Suspense>
        </>
      )}
    </>
  )
}

function Effects({ mood }: { mood: Mood }) {
  const quality = useSettings((s) => s.quality)
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
      {/* Ngưỡng cao: chỉ vòng sáng, phao, đèn (vật liệu toneMapped=false) mới lóa; bề mặt giấy dó lì không lóa */}
      <Bloom intensity={mood.storm ? 1.1 : 0.45} luminanceThreshold={0.9} mipmapBlur />
      {/* Tilt-shift: mờ nhẹ hai rìa trên – dưới, cảm giác mô hình thu nhỏ (Dorfromantik, Townscaper) */}
      <TiltShift2 blur={0.16} taper={0.55} start={[0, 0.5]} end={[1, 0.5]} />
      <Vignette darkness={0.55} offset={0.25} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  )
}

export function DioramaCanvas({ children }: { children?: ReactNode }) {
  const quality = useSettings((s) => s.quality)
  const scene = useGame((s) => s.currentScene)
  const current = useGame((s) => s.currentActivity)
  const completed = useGame((s) => s.completedActivities)
  const built = useDiorama((s) => s.built)
  const mood = moodFor(scene, current)
  const focus = current ? activityDef(current)?.focus : undefined
  // Màn mở đầu: sa bàn nằm dưới mặt bàn cho tới lúc la bàn mở khóa. Tính theo tiến độ, không theo hoạt động đang mở:
  // giữa hai hoạt động currentActivity về null một nhịp (sân khấu mặc định là sa bàn) và sa bàn gắn vào ngay lúc đó.
  const rising = scene === 'intro' && current !== 'intro.flashlight' && !completed.includes('intro.sandtable')
  const unlocked = useIntro(compassUnlocked)
  const lighthouse = completed.includes('ch2.station') || built.includes('hai-dang')
  // Rise chỉ chạy một lần khi sa bàn vừa gắn vào ở Màn mở đầu
  const [riseOnce] = useState(rising)
  const [risen, setRisen] = useState(!rising)
  const onRisen = useCallback(() => setRisen(true), [])
  const hold = riseOnce && !unlocked && !completed.includes('intro.compass')

  return (
    <Canvas
      // ?debug: mở renderer cho script đo số tam giác (production/qa)
      onCreated={debug ? ({ gl, get }) => Object.assign(window, { __htkGl: gl, __htkThree: get }) : undefined}
      shadows={quality === 'low' ? false : 'soft'}
      dpr={quality === 'low' ? 1 : [1, 1.75]}
      camera={{ position: [7.5, 8.5, 9], fov: 30 }}
    >
      <color attach="background" args={[mood.background]} />
      {mood.fog && <fogExp2 attach="fog" args={[mood.fog.color, mood.fog.density]} />}
      <Lights mood={mood} />
      <ArchiveRoom />
      <Frame />
      <Rise active={riseOnce} hold={hold} onDone={onRisen}>
        <Sea mood={mood} />
        <SeaSection />
        <Terrain />
        <Suspense fallback={null}>
          <Structures />
          {children}
        </Suspense>
        {risen && (
          <Suspense fallback={null}>
            <SignLabels clickable={scene === 'intro'} />
          </Suspense>
        )}
      </Rise>
      {risen && !mood.storm && <BoardSky />}
      {mood.storm && <Storm />}
      {mood.storm && lighthouse && <LighthouseBeam />}
      {/* Vân giấy dó, màu nước cho mọi vật trên sa bàn; 1 đơn vị sa bàn ≈ 3 m texture cận cảnh */}
      <DoPaperScene worldScale={SANDTABLE_PAPER_SCALE} />
      {/* Đổ bóng theo bậc và viền mực kiểu anime cho mọi vật (đặt sau lớp giấy dó để chồng lên) */}
      <AnimeToonScene sun={mood.sun} scale={SANDTABLE_OUTLINE} />
      <CameraRig focus={focus} swoop={riseOnce} hold={hold} />
      <Effects mood={mood} />
      {debug && (
        <Suspense fallback={null}>
          <Perf position="bottom-right" />
        </Suspense>
      )}
    </Canvas>
  )
}
