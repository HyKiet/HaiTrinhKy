// Máy quay của khoảnh khắc cận cảnh 3/4 (GDD 3 "Khoảnh khắc cận cảnh & mặt cắt", GDD 6; ADR-0002):
// - Giữ góc nhìn chéo 3/4 như sa bàn: chỉ xoay trong một cung quanh hướng nhìn chính, không lật lên trời hay xuống đất
// - Lúc vào: lướt từ cao và xa xuống tới công trình (cảm giác "zoom sát" từ sa bàn)
// - `focus` đổi (ví dụ đang đóng một cọc): máy quay tự lướt tới đó; người chơi kéo thì thôi lướt
// - Kéo chuột phải (GDD 6) hoặc chuột trái để xoay, cuộn để phóng to; Q / E và + / − trên bàn phím
// - Rung nhẹ khi đóng cọc (closeupStore.kick)
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useCloseup } from '../../state/closeupStore'
import { useOrbitKeys } from '../orbitKeys'

export interface CloseupPose {
  target: readonly [number, number, number]
  /** Khoảng cách máy quay tới tâm (m) */
  dist: number
}

interface Props {
  /** Tư thế chính; azimuth là hướng nhìn chính (radian, 0 = đứng phía nam +z nhìn về bắc) */
  home: CloseupPose & { azimuth: number }
  /** Tư thế đang muốn lướt tới; null = về home */
  focus?: CloseupPose | null
  /** Được xoay lệch khỏi hướng chính bao nhiêu mỗi bên (radian) */
  azimuthRange?: number
  minDistance?: number
  maxDistance?: number
  /** Góc nghiêng tính từ phương thẳng đứng (radian); nhỏ hơn = nhìn dốc hơn (mặt cắt 2B cần nhìn sâu vào trong nhà) */
  polar?: number
}

/** Góc nghiêng mặc định tính từ phương thẳng đứng: 3/4 nhìn chéo xuống (GDD 7) */
const POLAR = 0.95
const POLAR_RANGE = 0.18

export function CloseupCamera({ home, focus = null, azimuthRange = 0.9, minDistance = 20, maxDistance = 170, polar = POLAR }: Props) {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera)
  const anim = useRef<{ target: THREE.Vector3; dist: number; t: number } | null>(null)
  const shake = useRef(new THREE.Vector3())
  const stopGlide = useCallback(() => (anim.current = null), [])
  useOrbitKeys(controls, stopGlide)

  // Lúc vào: đặt máy quay cao và xa hơn nhiều rồi lướt xuống
  useEffect(() => {
    const t = new THREE.Vector3(...home.target)
    camera.position.copy(new THREE.Vector3().setFromSphericalCoords(home.dist * 2.3, Math.max(0.1, polar - 0.45), home.azimuth).add(t))
    camera.lookAt(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ một lần khi cảnh gắn vào
  }, [])

  useEffect(() => {
    const p = focus ?? home
    anim.current = { target: new THREE.Vector3(...p.target), dist: p.dist, t: 0 }
  }, [focus, home])

  useFrame((_, dt) => {
    const c = controls.current
    if (!c) return
    // Bỏ phần rung của khung trước rồi mới tính
    camera.position.sub(shake.current)
    const a = anim.current
    if (a) {
      a.t += dt
      // Làm mượt theo thời gian, không theo số khung hình (máy yếu vẫn tới đích)
      const k = 1 - Math.exp(-Math.min(dt, 0.25) * 2.6)
      c.target.lerp(a.target, k)
      const sph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(c.target))
      sph.radius = THREE.MathUtils.lerp(sph.radius, a.dist, k)
      sph.phi = THREE.MathUtils.lerp(sph.phi, polar, k)
      camera.position.setFromSpherical(sph).add(c.target)
      if ((c.target.distanceTo(a.target) < 0.05 && Math.abs(sph.radius - a.dist) < 0.1) || a.t > 6) anim.current = null
    }
    c.update()
    // Rung khi nện vồ: tắt dần trong 0,25 s
    const since = (performance.now() - useCloseup.getState().kickAt) / 1000
    const amp = since < 0.25 ? (1 - since / 0.25) * 0.35 : 0
    shake.current.set((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp)
    camera.position.add(shake.current)
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      target={home.target as [number, number, number]}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={polar - POLAR_RANGE}
      maxPolarAngle={polar + POLAR_RANGE}
      minAzimuthAngle={home.azimuth - azimuthRange}
      maxAzimuthAngle={home.azimuth + azimuthRange}
      mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }}
      onStart={stopGlide}
    />
  )
}
