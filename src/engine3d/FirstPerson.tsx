// Điều khiển "khoảnh khắc đặt chân", thiết kế cho cả người không chơi game và điện thoại:
//   - Kéo chuột / kéo ngón tay: nhìn quanh (không cần khóa chuột)
//   - Bấm mặt đất: tự đi tới đó. Bấm biểu tượng: đi tới và tương tác
//   - Người quen bàn phím vẫn dùng được W A S D, Shift chạy, E tương tác
// Người chơi bước trên lưới độ cao, không ra chỗ nước sâu, không đi xuyên cây, nhà, đá lớn.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFp } from '../state/fpStore'
import type { Heightmap } from './heightmap'
import type { Collider } from './spawn'

export interface Interactable {
  id: string
  label: string
  position: readonly number[]
  /** Khoảng cách tối đa để tương tác (mét) */
  reach?: number
}

const EYE = 1.62
const WALK = 3.4
const AUTO_WALK = 3.8
const RUN = 6.5
/** Được lội tới mực nước này, sâu hơn thì không đi tiếp */
export const MAX_WADE = -0.45
const LOOK_SPEED = 0.0042

// Vector dùng lại mỗi khung hình, tránh tạo rác cho bộ thu gom bộ nhớ
const forward = new THREE.Vector3()
const toTarget = new THREE.Vector3()

interface Props {
  heightmap: Heightmap
  colliders: Collider[]
  start: { position: readonly number[]; rotationY: number }
  interactables: Interactable[]
  onInteract: (id: string) => void
  /** Đang mở bảng (khắc chữ, đóng cọc...): đứng yên, không tương tác */
  frozen?: boolean
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export function FirstPerson({ heightmap, colliders, start, interactables, onInteract, frozen = false }: Props) {
  const get = useThree((s) => s.get)
  const keys = useRef<Record<string, boolean>>({})
  const look = useRef({ yaw: 0, pitch: -0.05, dragging: false, x: 0, y: 0, lastDrag: 0 })
  const bob = useRef(0)
  const stuck = useRef({ t: 0, x: 0, z: 0 })
  const focus = useRef<string | null>(null)
  const interactRef = useRef(onInteract)
  const frozenRef = useRef(frozen)
  useEffect(() => {
    interactRef.current = onInteract
    frozenRef.current = frozen
  }, [onInteract, frozen])

  // Điểm xuất phát (Mark_Spawn trong Blender), hoặc ?cam=x,z,hướng°,ngẩng° khi chụp ảnh
  useEffect(() => {
    const camera = get().camera
    camera.rotation.order = 'YXZ'
    const cam = new URLSearchParams(location.search).get('cam')?.split(',').map(Number)
    let x = start.position[0]
    let z = start.position[2]
    look.current.yaw = start.rotationY
    look.current.pitch = -0.05
    if (cam && cam.length >= 2 && cam.every(Number.isFinite)) {
      ;[x, z] = cam
      look.current.yaw = THREE.MathUtils.degToRad(cam[2] ?? 0)
      look.current.pitch = THREE.MathUtils.degToRad(cam[3] ?? -5)
    }
    camera.position.set(x, Math.max(heightmap.sample(x, z), MAX_WADE) + EYE, z)
    camera.rotation.set(look.current.pitch, look.current.yaw, 0)
    // Bản dev: script thử tự động dịch chuyển người chơi tới một chỗ
    if (import.meta.env.DEV)
      (window as unknown as { __htkTeleport?: unknown }).__htkTeleport = (tx: number, tz: number, yawDeg = 0) => {
        camera.position.set(tx, Math.max(heightmap.sample(tx, tz), MAX_WADE) + EYE, tz)
        look.current.yaw = THREE.MathUtils.degToRad(yawDeg)
        useFp.getState().setGoal(null)
      }
  }, [get, heightmap, start])

  // Kéo để nhìn (chuột hoặc ngón tay)
  useEffect(() => {
    const el = get().gl.domElement
    el.style.touchAction = 'none'
    el.style.cursor = 'grab'
    const down = (e: PointerEvent) => {
      Object.assign(look.current, { dragging: true, x: e.clientX, y: e.clientY })
      el.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      const l = look.current
      if (!l.dragging) return
      const dx = e.clientX - l.x
      const dy = e.clientY - l.y
      l.x = e.clientX
      l.y = e.clientY
      l.yaw -= dx * LOOK_SPEED
      l.pitch = THREE.MathUtils.clamp(l.pitch - dy * LOOK_SPEED, -1.2, 0.9)
      if (Math.abs(dx) + Math.abs(dy) > 0) {
        l.lastDrag = performance.now()
        useFp.getState().dismissHint()
      }
    }
    const up = () => {
      look.current.dragging = false
      el.style.cursor = 'grab'
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
    }
  }, [get])

  // Bàn phím
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true
      if (/^(KeyW|KeyA|KeyS|KeyD|Arrow)/.test(e.code)) {
        useFp.getState().setGoal(null) // tự điều khiển thì hủy đường đang tự đi
        useFp.getState().dismissHint()
      }
      if (e.code === 'KeyE' && focus.current && !useFp.getState().note && !frozenRef.current) interactRef.current(focus.current)
    }
    const up = (e: KeyboardEvent) => (keys.current[e.code] = false)
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
    }
  }, [])

  useFrame((state, rawDt) => {
    const camera = state.camera
    const dt = Math.min(rawDt, 0.05)
    const fp = useFp.getState()
    const l = look.current
    const p = camera.position
    const still = !!fp.note || frozenRef.current // đang đọc trang ghi chép hoặc đang làm việc thì đứng yên
    const k = still ? {} : keys.current
    const ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0)
    const iz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0)

    let dx = 0
    let dz = 0
    if (ix || iz) {
      const fx = -Math.sin(l.yaw)
      const fz = -Math.cos(l.yaw)
      const speed = (k.ShiftLeft || k.ShiftRight ? RUN : WALK) * dt
      const len = Math.hypot(ix, iz)
      dx = ((fx * iz - fz * ix) / len) * speed
      dz = ((fz * iz + fx * ix) / len) * speed
    } else if (fp.goal && !still) {
      // Tự đi tới đích; tự quay mặt về hướng đi nếu người chơi không đang kéo nhìn
      const gx = fp.goal.x - p.x
      const gz = fp.goal.z - p.z
      const dist = Math.hypot(gx, gz)
      if (dist <= fp.goal.stop) {
        const id = fp.goal.id
        fp.setGoal(null)
        if (id) interactRef.current(id)
      } else {
        const step = Math.min(AUTO_WALK * dt, dist - fp.goal.stop + 0.01)
        dx = (gx / dist) * step
        dz = (gz / dist) * step
        if (performance.now() - l.lastDrag > 800) {
          const want = Math.atan2(-gx, -gz)
          l.yaw += wrapAngle(want - l.yaw) * Math.min(1, dt * 4)
        }
        // Kẹt (vướng nước sâu hoặc vật cản) quá 1,2 giây thì dừng
        stuck.current.t += dt
        if (stuck.current.t > 1.2) {
          if (Math.hypot(p.x - stuck.current.x, p.z - stuck.current.z) < 0.3) {
            // Kẹt nhưng đã khá gần vật cần tương tác (ví dụ vướng bình phong trước miếu): vẫn tương tác
            const id = fp.goal.id
            fp.setGoal(null)
            if (id && dist < fp.goal.stop + 3) interactRef.current(id)
          }
          Object.assign(stuck.current, { t: 0, x: p.x, z: p.z })
        }
      }
    }

    if (dx || dz) {
      const ok = (x: number, z: number) => heightmap.sample(x, z) > MAX_WADE
      if (ok(p.x + dx, p.z + dz)) {
        p.x += dx
        p.z += dz
      } else if (ok(p.x + dx, p.z)) p.x += dx
      else if (ok(p.x, p.z + dz)) p.z += dz
      for (const c of colliders) {
        const ddx = p.x - c.x
        const ddz = p.z - c.z
        const d = Math.hypot(ddx, ddz)
        const min = c.r + 0.3
        if (d < min && d > 1e-4) {
          p.x = c.x + (ddx / d) * min
          p.z = c.z + (ddz / d) * min
        }
      }
      bob.current += dt * (k.ShiftLeft ? 13 : 9)
    }
    const ground = Math.max(heightmap.sample(p.x, p.z), MAX_WADE)
    const targetY = ground + EYE + Math.sin(bob.current) * (dx || dz ? 0.035 : 0)
    p.y = THREE.MathUtils.damp(p.y, targetY, 12, dt)
    // Rung nhẹ khi nện vồ xuống cọc
    const age = (performance.now() - fp.kickAt) / 1000
    const shake = age < 0.25 ? (1 - age / 0.25) * 0.02 : 0
    camera.rotation.set(l.pitch - shake * Math.sin(age * 90), l.yaw + shake * 0.5 * Math.sin(age * 70), 0)
    if (shake) p.y -= shake * 2
    // Bản dev: để script thử tự động đọc vị trí và hướng nhìn
    if (import.meta.env.DEV) (window as unknown as { __htkCam?: unknown }).__htkCam = { x: p.x, z: p.z, yaw: l.yaw }

    // Lời nhắc phím E: vật gần nhất đang ở giữa tầm nhìn
    camera.getWorldDirection(forward)
    let best: Interactable | null = null
    let bestScore = 0
    for (const it of interactables) {
      toTarget.set(it.position[0] - p.x, it.position[1] - p.y, it.position[2] - p.z)
      const dist = toTarget.length()
      if (dist > (it.reach ?? 3.5)) continue
      const facing = toTarget.normalize().dot(forward)
      if (facing < 0.82) continue
      const score = facing - dist * 0.02
      if (score > bestScore) {
        best = it
        bestScore = score
      }
    }
    focus.current = still ? null : (best?.id ?? null)
    fp.setPrompt(still ? null : (best?.label ?? null))
  })

  return null
}
