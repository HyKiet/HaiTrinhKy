// Mặt biển stylized: sóng nhẹ + màu đậm dần ra xa đảo. Không cần texture.
import { shaderMaterial } from '@react-three/drei'
import { extend, useFrame, type ThreeElement } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

const WaterMaterial = shaderMaterial(
  {
    uTime: 0,
    uShallow: new THREE.Color('#5fd3c6'),
    uDeep: new THREE.Color('#1d5f86'),
  },
  /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    varying float vWave;
    void main() {
      vUv = uv;
      vec3 p = position;
      float w = sin(p.x * 1.6 + uTime * 0.8) * 0.03 + cos(p.y * 1.3 + uTime * 0.6) * 0.03;
      p.z += w;
      vWave = w;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `,
  /* glsl */ `
    uniform vec3 uShallow;
    uniform vec3 uDeep;
    varying vec2 vUv;
    varying float vWave;
    void main() {
      float d = distance(vUv, vec2(0.5)) * 2.0;
      vec3 col = mix(uShallow, uDeep, smoothstep(0.15, 0.9, d));
      col += vWave * 1.5;
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `,
)

extend({ WaterMaterial })

declare module '@react-three/fiber' {
  interface ThreeElements {
    waterMaterial: ThreeElement<typeof WaterMaterial>
  }
}

export function Water({ size = 8 }: { size?: number }) {
  const ref = useRef<THREE.ShaderMaterial & { uTime: number }>(null)
  useFrame((_, dt) => {
    if (ref.current) ref.current.uTime += dt
  })
  return (
    // Sóng lên xuống ±0,06: đặt mặt nước cao 0,1 để không lộ mặt bàn gỗ bên dưới.
    <mesh rotation-x={-Math.PI / 2} position-y={0.1} receiveShadow>
      <planeGeometry args={[size, size, 64, 64]} />
      <waterMaterial ref={ref} />
    </mesh>
  )
}
