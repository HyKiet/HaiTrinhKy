// Bản thử góc thứ ba sau lưng nhân vật cho khoảnh khắc cận cảnh (GDD 14 "camera hai tầng", ADR-0004).
// Chỉ bật khi URL có ?camera=tpp; mặc định cảnh vẫn dùng CloseupCamera 3/4 như GDD 3 hiện hành.
// - Vào cảnh: máy quay đang ở góc 3/4 trên cao (tư thế `intro`) lướt mượt xuống sau lưng nhân vật
// - Nhấp mặt đất: đi tới đó. Nhấp vòng sáng (ClickSpot): đi tới mép vòng rồi làm việc đó
// - Phụ: W A S D đi theo hướng máy quay, E làm việc ở chỗ gần nhất (nhãn "[E] …" hiện cạnh chỗ đó)
// - Kéo chuột phải: xoay máy quay quanh nhân vật; cuộn: gần / xa
// - Đang có bảng 2D, trang ghi chép hay khung thoại: đứng yên, không nhận phím
// - `guided` (GDD 15: nhập vai có dẫn đường, không đi tự do): tắt W A S D và nhấp mặt đất; người chơi chỉ bấm vòng sáng
//   (hoặc E) theo lời NPC / Sổ Hải Trình, nhân vật tự đi tới. Nhãn việc cần làm luôn hiện.
// - Đi tự do (mặc định): nhãn vòng sáng chỉ hiện ở chỗ gần nhân vật (spotRegistry 'near'), chỗ xa chỉ còn vòng sáng
import { Html } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useCloseup } from '../../state/closeupStore'
import { useDialogue } from '../../state/dialogueStore'
import type { CloseupPose } from '../closeup/CloseupCamera'
import { spotRegistry, type SpotEntry } from '../closeup/spotRegistry'
import type { Heightmap } from '../heightmap'
import { htmlLayer } from '../htmlLayer'
import { isFadeable, setFadeTarget } from '../materials/animeToon'
import { Walker } from './Walker'
import { CAMERA, WALK, cameraOffset, headingTo, lerpAngle, moveDir, nearestSpot, smoothstep, standPoint, stepToward, travelSpeed, tryMove, type Pt } from './walk'

/** Góc nghiêng của tư thế 3/4 lúc bắt đầu lướt, khớp CloseupCamera */
const INTRO_POLAR = 0.95
// Vector tạm dùng lại mỗi khung (không cấp phát trong useFrame)
const tmpLook = new THREE.Vector3()
const tmpCam = new THREE.Vector3()
const tmpOver = new THREE.Vector3()
const tmpDir = new THREE.Vector3()
const ray = new THREE.Raycaster()

/**
 * Vật có thể che máy quay: mesh đặc (không trong suốt, không phải shader riêng / vòng sáng), trừ các nhánh `skip`.
 * Cây, bụi cỏ (markFadeable) không tính: chúng tan dần theo lưới điểm khi chắn, máy quay không phải giật vào.
 */
function collectOccluders(root: THREE.Object3D, skip: (THREE.Object3D | null)[], out: THREE.Object3D[]): THREE.Object3D[] {
  if (skip.includes(root) || !root.visible || root.userData.__htkOutline) return out
  const mesh = root as THREE.Mesh
  if (mesh.isMesh && !Array.isArray(mesh.material)) {
    const m = mesh.material as THREE.Material & { isShaderMaterial?: boolean; isMeshBasicMaterial?: boolean }
    if (!m.transparent && !m.isShaderMaterial && !m.isMeshBasicMaterial && !isFadeable(m)) out.push(mesh)
  }
  for (const c of root.children) collectOccluders(c, skip, out)
  return out
}

interface Props {
  heightmap: Heightmap
  /** Chỗ nhân vật đứng lúc vào cảnh (x, z) */
  start: readonly [number, number]
  /** Nhân vật quay mặt về đâu lúc vào cảnh (x, z) */
  faceToward?: readonly [number, number]
  /** Tư thế máy quay 3/4 của cảnh: máy quay lướt từ đây xuống sau lưng */
  intro: CloseupPose & { azimuth: number }
  /** Đang có bảng 2D / trang ghi chép mở: nhân vật đứng yên */
  busy?: boolean
  /** Cảnh rộng tạm thời (ví dụ tàu buôn ngoài khơi): máy quay lùi lên góc 3/4 nhìn vào đây */
  overview?: CloseupPose | null
  /** Có dẫn đường: không đi tự do bằng phím hay nhấp mặt đất (GDD 15) */
  guided?: boolean
  /** Mặt đất nhấp được để đi tới (lưới bản đồ) */
  children: ReactNode
}

type Target = Pt & { spot: SpotEntry | null; speed: number }

export function ThirdPerson({ heightmap, start, faceToward, intro, busy = false, overview = null, guided = false, children }: Props) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const groundRef = useRef<THREE.Group>(null)
  const occluders = useRef<THREE.Object3D[]>([])
  const occluderWait = useRef(0)
  const body = useRef<THREE.Group>(null)
  const speed = useRef(0)
  const ground = useMemo(() => (x: number, z: number) => heightmap.sample(x, z), [heightmap])

  const facing0 = faceToward ? headingTo({ x: start[0], z: start[1] }, { x: faceToward[0], z: faceToward[1] }) : intro.azimuth + Math.PI
  const st = useRef({
    pos: { x: start[0], z: start[1] } as Pt,
    facing: facing0,
    // Máy quay bắt đầu ở sau lưng hướng nhìn ban đầu
    camYaw: facing0,
    pitch: CAMERA.pitch as number,
    dist: CAMERA.dist as number,
    target: null as Target | null,
    keys: new Set<string>(),
    introT: 0,
    dragging: false,
    lastLook: new THREE.Vector3(...intro.target),
    /** Khoảng cách máy quay đang giữ sau khi né vật cản (làm mượt) */
    clear: CAMERA.dist as number,
  })
  const busyRef = useRef(busy)
  useEffect(() => {
    busyRef.current = busy
  }, [busy])
  const blocked = () => busyRef.current || st.current.introT < 1 || useDialogue.getState().index < useDialogue.getState().queue.length

  // Gắn "người đi" vào sổ ClickSpot: bấm vòng sáng thì đi tới mép vòng rồi mới làm
  useEffect(() => {
    spotRegistry.setWalker((spot) => {
      // Đang có bảng 2D thì bỏ qua; đang lướt máy quay hay đang thoại thì nhớ đích, hết thoại nhân vật tự đi
      if (busyRef.current) return
      const s = st.current
      const p = standPoint(s.pos, { x: spot.position[0], z: spot.position[2] }, spot.radius)
      s.target = { ...p, spot, speed: travelSpeed(Math.hypot(p.x - s.pos.x, p.z - s.pos.z)) }
    }, guided ? 'always' : 'near')
    return () => {
      spotRegistry.setWalker(null)
      setFadeTarget(camera, null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- blocked() đọc ref, gắn một lần
  }, [])

  // Bàn phím: W A S D đi, E làm việc ở chỗ gần nhất
  useEffect(() => {
    const typing = (e: KeyboardEvent) => e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return
      const k = e.key.toLowerCase()
      if (!guided && 'wasd'.includes(k) && k.length === 1) {
        st.current.keys.add(k)
        st.current.target = null
      }
      if (k === 'e' && !e.repeat && !blocked()) {
        const near = nearestSpot(spotRegistry.all(), st.current.pos)
        if (near) {
          st.current.facing = headingTo(st.current.pos, { x: near.position[0], z: near.position[2] })
          near.run()
        }
      }
    }
    const up = (e: KeyboardEvent) => st.current.keys.delete(e.key.toLowerCase())
    const blur = () => st.current.keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- blocked() đọc ref
  }, [])

  // Kéo chuột phải xoay máy quay, cuộn để gần / xa
  useEffect(() => {
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      if (e.button === 2) st.current.dragging = true
    }
    const move = (e: PointerEvent) => {
      if (!st.current.dragging) return
      const s = st.current
      s.camYaw -= e.movementX * 0.006
      s.pitch = THREE.MathUtils.clamp(s.pitch + e.movementY * 0.004, CAMERA.minPitch, CAMERA.maxPitch)
    }
    const up = () => (st.current.dragging = false)
    const wheel = (e: WheelEvent) => {
      st.current.dist = THREE.MathUtils.clamp(st.current.dist * (1 + Math.sign(e.deltaY) * 0.1), CAMERA.minDist, CAMERA.maxDist)
    }
    const menu = (e: MouseEvent) => e.preventDefault()
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('contextmenu', menu)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('contextmenu', menu)
    }
  }, [gl])

  // Đặt máy quay ở tư thế 3/4 của cảnh trước khung đầu tiên
  const introFrom = useMemo(() => {
    const t = new THREE.Vector3(...intro.target)
    return new THREE.Vector3().setFromSphericalCoords(intro.dist, INTRO_POLAR, intro.azimuth).add(t)
  }, [intro])
  useEffect(() => {
    camera.position.copy(introFrom)
    camera.lookAt(...intro.target)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ một lần khi vào cảnh
  }, [])

  // Nhãn "[E] …" ở chỗ gần nhất
  const [near, setNear] = useState<SpotEntry | null>(null)
  const nearRef = useRef<SpotEntry | null>(null)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const s = st.current
    const stop = blocked()

    // Đi: theo phím hoặc tới chỗ đã nhấp
    let moved = 0
    if (!stop) {
      const f = (s.keys.has('w') ? 1 : 0) - (s.keys.has('s') ? 1 : 0)
      const r = (s.keys.has('d') ? 1 : 0) - (s.keys.has('a') ? 1 : 0)
      const step = WALK.speed * dt
      if (f || r) {
        const d = moveDir(s.camYaw, f, r)
        const next = tryMove(s.pos, d.x * step, d.z * step, ground)
        moved = Math.hypot(next.x - s.pos.x, next.z - s.pos.z)
        if (moved) s.facing = lerpAngle(s.facing, Math.atan2(d.x, d.z), 1 - Math.exp(-WALK.turnRate * dt))
        s.pos = next
      } else if (s.target) {
        const want = stepToward(s.pos, s.target, s.target.speed * dt)
        const next = tryMove(s.pos, want.x - s.pos.x, want.z - s.pos.z, ground)
        moved = Math.hypot(next.x - s.pos.x, next.z - s.pos.z)
        if (moved) s.facing = lerpAngle(s.facing, headingTo(s.pos, s.target), 1 - Math.exp(-WALK.turnRate * dt))
        s.pos = next
        // Máy quay tự xoay dần về sau lưng khi nhân vật tự đi
        if (!s.dragging) s.camYaw = lerpAngle(s.camYaw, s.facing, 1 - Math.exp(-CAMERA.followRate * dt))
        if (want.arrived || next.blocked) {
          const spot = s.target.spot
          s.target = null
          if (spot) {
            s.facing = headingTo(s.pos, { x: spot.position[0], z: spot.position[2] })
            spot.run()
          }
        }
      }
    } else if (busyRef.current) {
      s.target = null
    }
    speed.current = THREE.MathUtils.damp(speed.current, moved / Math.max(dt, 1e-4), 12, dt)

    spotRegistry.setPlayer(s.pos.x, s.pos.z)
    const y = ground(s.pos.x, s.pos.z)
    const g = body.current
    if (g) {
      g.position.set(s.pos.x, y, s.pos.z)
      g.rotation.y = lerpAngle(g.rotation.y, s.facing, 1 - Math.exp(-WALK.turnRate * dt))
    }

    // Đang cầm vồ / cuốc: máy quay lượn ra chéo trước mặt để thấy rõ động tác và chỗ đang làm
    if (useCloseup.getState().tool && !s.dragging) s.camYaw = lerpAngle(s.camYaw, s.facing + CAMERA.workYaw, 1 - Math.exp(-CAMERA.workRate * dt))

    // Máy quay sau lưng
    tmpLook.set(s.pos.x, y + CAMERA.headHeight, s.pos.z)
    const [ox, oy, oz] = cameraOffset(s.camYaw, s.pitch, s.dist)
    tmpCam.set(tmpLook.x + ox, tmpLook.y + oy, tmpLook.z + oz)
    tmpCam.y = Math.max(tmpCam.y, ground(tmpCam.x, tmpCam.z) + CAMERA.groundClear)

    // Né vật cản: cây, nhà chắn giữa đầu nhân vật và máy quay thì kéo máy quay lên trước vật đó
    occluderWait.current -= dt
    if (occluderWait.current <= 0) {
      occluderWait.current = CAMERA.occluderRefresh
      occluders.current = collectOccluders(scene, [groundRef.current, body.current], [])
    }
    tmpDir.subVectors(tmpCam, tmpLook)
    const camLen = tmpDir.length()
    if (camLen > CAMERA.minClear) {
      tmpDir.divideScalar(camLen)
      ray.set(tmpLook, tmpDir)
      ray.far = camLen
      const hit = ray.intersectObjects(occluders.current, false)[0]
      const want = hit ? Math.max(CAMERA.minClear, hit.distance - CAMERA.occludePad) : camLen
      // Kéo vào nhanh khi bị che, lùi ra chậm khi hết che: không giật tới giật lui khi đi men theo vật
      const rate = want < s.clear ? 14 : 2.5
      s.clear = Math.min(camLen, THREE.MathUtils.damp(Math.min(s.clear, camLen), want, rate, dt))
      tmpCam.copy(tmpLook).addScaledVector(tmpDir, s.clear)
    }

    if (s.introT < 1) {
      // Cú lướt từ góc 3/4 trên cao xuống sau lưng nhân vật
      s.introT = Math.min(1, s.introT + dt / CAMERA.introSeconds)
      const k = smoothstep(s.introT)
      camera.position.lerpVectors(introFrom, tmpCam, k)
      s.lastLook.set(...intro.target).lerp(tmpLook, k)
    } else if (overview) {
      tmpOver.set(...overview.target)
      tmpCam.setFromSphericalCoords(overview.dist, INTRO_POLAR, intro.azimuth).add(tmpOver)
      const k = 1 - Math.exp(-2.4 * dt)
      camera.position.lerp(tmpCam, k)
      s.lastLook.lerp(tmpOver, k)
    } else {
      const k = 1 - Math.exp(-6 * dt)
      camera.position.lerp(tmpCam, k)
      s.lastLook.lerp(tmpLook, 1 - Math.exp(-10 * dt))
    }
    // Rung nhẹ khi nện vồ (closeupStore.kick), như CloseupCamera
    const since = (performance.now() - useCloseup.getState().kickAt) / 1000
    const amp = since < 0.25 ? (1 - since / 0.25) * 0.08 : 0
    camera.lookAt(s.lastLook.x + (Math.random() - 0.5) * amp, s.lastLook.y + (Math.random() - 0.5) * amp, s.lastLook.z)
    // Cây nằm giữa máy quay và đầu nhân vật thì tan dần (chỉ khi máy quay đã bám sau lưng)
    setFadeTarget(camera, s.introT >= 1 && !overview ? tmpLook : null)

    // Chỗ làm việc gần nhất cho nhãn [E]
    const n = stop || s.target ? null : nearestSpot(spotRegistry.all(), s.pos)
    if (n !== nearRef.current) {
      nearRef.current = n
      setNear(n)
    }
  })

  // Nhấp mặt đất: đi tới đó (bỏ qua khi kéo chuột hoặc nhấp xuống nước)
  const onGround = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6 || e.button !== 0 || blocked()) return
    e.stopPropagation()
    if (ground(e.point.x, e.point.z) < WALK.minGround) return
    st.current.target = { x: e.point.x, z: e.point.z, spot: null, speed: WALK.speed }
  }

  return (
    <>
      <group ref={groundRef} onClick={guided ? undefined : onGround}>
        {children}
      </group>
      <Walker ref={body} speed={speed} />
      {near && !busy && (
        <Html position={[near.position[0], near.position[1] + 1.8, near.position[2]]} center zIndexRange={[25, 0]} portal={htmlLayer}>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              near.run()
            }}
            className="paper pointer-events-auto flex items-center gap-2 rounded-md border-2 border-[#ffd36b] px-2.5 py-1 text-base font-semibold whitespace-nowrap text-muc shadow-lg"
          >
            <kbd className="rounded border border-muc/40 bg-white/60 px-1.5 font-mono text-sm">E</kbd>
            {near.label}
          </button>
        </Html>
      )}
    </>
  )
}
