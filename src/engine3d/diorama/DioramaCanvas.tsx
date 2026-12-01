// DioramaCanvas: một sa bàn xuyên suốt cả game (GDD 2 "Liền mạch", GDD 7 "Sa bàn giấy dó").
// Khung gỗ viền đồng trên bàn Phòng Lưu trữ tối; biển stylized; quần đảo low-poly; công trình mọc lên theo tiến độ;
// ánh sáng đổi theo chương; tilt-shift làm mờ rìa trên – dưới như mô hình thu nhỏ; máy quay lướt tới đảo đang chơi.
import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, TiltShift2, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { FOCUS, SEA_Y } from '../../content/archipelago'
import { activityDef } from '../../content/scenes'
import { useDiorama } from '../../state/dioramaStore'
import { useGame } from '../../state/gameStore'
import { useSettings } from '../../state/settingsStore'
import { sfx } from '../../systems/sfx'
import { useOrbitKeys } from '../orbitKeys'
import { Frame, Labels, Terrain } from './Landscape'
import { moodFor, type Mood } from './moods'
import { Sea } from './Sea'
import { STRUCTURES, Structures } from './structures'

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

/**
 * Máy quay: lướt tới đảo của hoạt động đang chơi (ActivityDef.focus), người chơi vẫn xoay / phóng to tự do.
 * Ghi nhận đã xoay, đã phóng to cho bước làm quen sa bàn ở Màn mở đầu.
 */
function CameraRig({ focus }: { focus: string | undefined }) {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera)
  const anim = useRef<{ target: THREE.Vector3; dist: number; t: number } | null>(null)
  const start = useRef({ az: 0, dist: 0 })
  const stopGlide = useCallback(() => (anim.current = null), [])
  // GDD 6: Q / E xoay, + / − phóng to thu nhỏ
  useOrbitKeys(controls, stopGlide)

  useEffect(() => {
    const f = FOCUS[focus ?? 'center'] ?? FOCUS.center
    anim.current = { target: new THREE.Vector3(f.x, SEA_Y, f.z), dist: f.dist, t: 0 }
  }, [focus])

  useFrame((_, dt) => {
    const c = controls.current
    const a = anim.current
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

/** Màn mở đầu: mặt bàn gỗ tách đôi, sa bàn dâng lên giữa phòng tối (GDD 4 "Khôi phục la bàn") */
function Rise({ active, children }: { active: boolean; children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const left = useRef<THREE.Mesh>(null)
  const right = useRef<THREE.Mesh>(null)
  const st = useRef({ y: active ? -1.4 : 0, v: 0, t: active ? 0 : 2 })
  useEffect(() => {
    if (active) sfx('rise')
  }, [active])
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    const s = st.current
    s.t += dt
    if (s.t > 0.8) {
      s.v += (-120 * s.y - 14 * s.v) * dt
      s.y += s.v * dt
    }
    if (group.current) group.current.position.y = s.y
    const open = Math.min(1, s.t / 0.8)
    if (left.current) left.current.position.x = -2.3 - open * 3.2
    if (right.current) right.current.position.x = 2.3 + open * 3.2
  })
  return (
    <>
      <group ref={group}>{children}</group>
      {st.current.t < 2 && (
        <>
          <mesh ref={left} position={[-2.3, SEA_Y + 0.12, 0]} castShadow>
            <boxGeometry args={[4.6, 0.12, 9.2]} />
            <meshStandardMaterial color="#3b2717" roughness={0.8} />
          </mesh>
          <mesh ref={right} position={[2.3, SEA_Y + 0.12, 0]} castShadow>
            <boxGeometry args={[4.6, 0.12, 9.2]} />
            <meshStandardMaterial color="#3b2717" roughness={0.8} />
          </mesh>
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
      <Bloom intensity={mood.storm ? 1.1 : 0.5} luminanceThreshold={0.82} mipmapBlur />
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
  const rising = scene === 'intro' && current === 'intro.sandtable' && !completed.includes('intro.sandtable')
  const lighthouse = completed.includes('ch2.station') || built.includes('hai-dang')
  // Rise chỉ chạy một lần khi sa bàn vừa gắn vào ở Màn mở đầu
  const riseOnce = useRef(rising)

  return (
    <Canvas
      shadows={quality === 'low' ? false : 'soft'}
      dpr={quality === 'low' ? 1 : [1, 1.75]}
      camera={{ position: [7.5, 8.5, 9], fov: 30 }}
    >
      <color attach="background" args={[mood.background]} />
      {mood.fog && <fogExp2 attach="fog" args={[mood.fog.color, mood.fog.density]} />}
      <Lights mood={mood} />
      <Frame />
      <Rise active={riseOnce.current}>
        <Sea mood={mood} />
        <Terrain />
        <Suspense fallback={null}>
          <Structures />
          {children}
        </Suspense>
        <Labels clickable={scene === 'intro'} />
      </Rise>
      {mood.storm && <Storm />}
      {mood.storm && lighthouse && <LighthouseBeam />}
      <CameraRig focus={focus} />
      <Effects mood={mood} />
      {debug && (
        <Suspense fallback={null}>
          <Perf position="bottom-right" />
        </Suspense>
      )}
    </Canvas>
  )
}
