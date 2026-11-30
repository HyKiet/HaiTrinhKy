// Sa bàn: cái bàn gỗ, mặt biển, các model đặt lên trên. Mọi màn chơi đều dựng trên sa bàn này.
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, TiltShift2, ToneMapping, Vignette } from '@react-three/postprocessing'
import { useControls } from 'leva'
import { ToneMappingMode } from 'postprocessing'
import { Suspense, lazy, type ReactNode } from 'react'
import { useSettings } from '../state/settingsStore'
import { Water } from './Water'

const Perf = lazy(() => import('r3f-perf').then((m) => ({ default: m.Perf })))
const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')

function Lights() {
  // Thanh trượt hiện khi mở game với ?debug, để artist và nhóm chỉnh ánh sáng trực tiếp.
  const { sun, ambient, sunX, sunZ } = useControls('Ánh sáng', {
    sun: { value: 2.2, min: 0, max: 6 },
    ambient: { value: 0.6, min: 0, max: 2 },
    sunX: { value: 4, min: -10, max: 10 },
    sunZ: { value: 3, min: -10, max: 10 },
  })
  return (
    <>
      <ambientLight intensity={ambient} />
      <directionalLight castShadow position={[sunX, 8, sunZ]} intensity={sun} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005}>
        <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 0.1, 30]} />
      </directionalLight>
    </>
  )
}

function Effects() {
  const quality = useSettings((s) => s.quality)
  const { tiltBlur, bloom } = useControls('Hậu kỳ', {
    tiltBlur: { value: 0.12, min: 0, max: 0.5 },
    bloom: { value: 0.6, min: 0, max: 3 },
  })
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
      <Bloom intensity={bloom} luminanceThreshold={0.85} mipmapBlur />
      <TiltShift2 blur={tiltBlur} />
      <Vignette darkness={0.45} />
      {/* NEUTRAL giữ đúng màu của bảng màu; ACES/AgX mặc định làm nhạt màu low-poly */}
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  )
}

function Table() {
  return (
    <group>
      <mesh position-y={-0.25} receiveShadow castShadow>
        <boxGeometry args={[8.6, 0.5, 8.6]} />
        <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
      </mesh>
      <Water size={8} />
    </group>
  )
}

export function SandTable({ children }: { children?: ReactNode }) {
  const quality = useSettings((s) => s.quality)
  return (
    <Canvas shadows="percentage" dpr={quality === 'low' ? 1 : [1, 2]} camera={{ position: [7, 7, 7], fov: 30 }}>
      <color attach="background" args={['#1c1814']} />
      <Lights />
      {/* Ánh sáng môi trường tạo ngay trong máy, không tải HDR từ mạng (phòng lab có thể mất mạng). */}
      <Environment resolution={64} environmentIntensity={0.5}>
        <Lightformer intensity={2} color="#ffd9a8" position={[0, 5, -5]} scale={[10, 3, 1]} />
        <Lightformer intensity={1} color="#9fd8ff" position={[-5, 2, 5]} scale={[6, 6, 1]} />
      </Environment>
      <Table />
      <Suspense fallback={null}>{children}</Suspense>
      <ContactShadows position={[0, 0.17, 0]} opacity={0.35} scale={9} blur={2} far={3} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={6}
        maxDistance={16}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.6}
      />
      <Effects />
      {debug && (
        <Suspense fallback={null}>
          <Perf position="bottom-right" />
        </Suspense>
      )}
    </Canvas>
  )
}
