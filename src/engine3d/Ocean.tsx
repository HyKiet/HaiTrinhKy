// Biển góc nhìn thứ nhất: nước trong ở thềm san hô (thấy cát và san hô bên dưới), xanh thẫm ngoài khơi,
// bọt sóng trắng chạy dọc bờ và gờ rạn, lấp lánh nắng. Độ sâu lấy từ lưới độ cao của map.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { HEIGHT_RANGE, type Heightmap } from './heightmap'

const vertex = /* glsl */ `
  varying vec3 vWorldPos;
  #include <fog_pars_vertex>
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uSky;
  uniform vec3 uSunDir;
  uniform float uChop;
  uniform float uGlint;
  uniform vec3 uFoam;
  uniform sampler2D uHeight;
  uniform vec4 uBounds;
  uniform vec2 uRange;
  varying vec3 vWorldPos;
  #include <fog_pars_fragment>

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  // Độ dốc mặt sóng (tổng vài sóng sin) để tính pháp tuyến từng điểm ảnh
  vec2 waveGrad(vec2 p) {
    vec2 g = vec2(0.0);
    vec2 d1 = normalize(vec2(1.0, 0.3)), d2 = normalize(vec2(-0.4, 1.0)), d3 = normalize(vec2(0.7, -0.8)), d4 = normalize(vec2(-0.9, -0.2));
    g += d1 * 0.35 * 0.06 * cos(dot(p, d1) * 0.35 + uTime * 1.1);
    g += d2 * 0.6 * 0.035 * cos(dot(p, d2) * 0.6 + uTime * 1.6);
    g += d3 * 1.3 * 0.015 * cos(dot(p, d3) * 1.3 + uTime * 2.3);
    g += d4 * 2.7 * 0.006 * cos(dot(p, d4) * 2.7 + uTime * 3.1);
    return g * uChop;
  }
  float terrain(vec2 xz) {
    vec2 uv = vec2((xz.x - uBounds.x) / uBounds.z, (-xz.y - uBounds.y) / uBounds.w);
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return uRange.x;
    return mix(uRange.x, uRange.y, texture2D(uHeight, uv).r);
  }

  void main() {
    vec2 g = waveGrad(vWorldPos.xz);
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec3 v = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);

    float depth = max(0.0, -terrain(vWorldPos.xz));
    float shallow = 1.0 - smoothstep(0.0, 3.5, depth);
    vec3 col = mix(uDeep, uShallow, shallow);
    col = mix(col, uSky, fres * 0.65);
    float alpha = mix(0.94, 0.28, shallow);
    alpha = max(alpha, fres);

    // Bọt sóng: dọc mép nước và trên gờ rạn nông, chạy lăn tăn theo thời gian
    float n1 = noise(vWorldPos.xz * 0.9 + uTime * 0.25);
    float edge = 1.0 - smoothstep(0.0, 0.32 + n1 * 0.18, depth);
    float pulse = 0.55 + 0.45 * sin(uTime * 1.6 - depth * 9.0 + n1 * 3.0);
    float foam = edge * pulse * smoothstep(0.35, 0.65, noise(vWorldPos.xz * 2.3 - uTime * 0.4) + edge * 0.4);
    col = mix(col, uFoam, foam * 0.85);
    alpha = max(alpha, foam * 0.9);

    // Lấp lánh nắng
    vec3 h = normalize(uSunDir + v);
    float spec = pow(max(dot(n, h), 0.0), 220.0) * uGlint;
    col += spec;
    alpha = max(alpha, min(1.0, spec));

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

/** Màu và độ động của mặt biển; mặc định là biển sáng nắng của Chương 1 */
export interface OceanLook {
  shallow: string
  deep: string
  /** Màu trời phản chiếu ở góc nhìn xiên */
  sky: string
  /** Độ dốc sóng (1 = biển êm) */
  chop: number
  /** Độ lấp lánh nắng (0 = không có nắng, ví dụ ban đêm) */
  glint: number
  /** Màu bọt sóng (mặt biển không nhận đèn: ban đêm bọt phải tối lại) */
  foam: string
}

export const DAY_SEA: OceanLook = { shallow: '#7fded2', deep: '#145a7e', sky: '#bfe3f2', chop: 1, glint: 2.2, foam: '#ffffff' }

/**
 * `level`: mực nước so với mặc định (m). Đổi thì mặt nước dâng / rút từ từ (nước dâng ở 1B, GDD 4).
 * `look`: màu biển (đêm bão 2B: biển sẫm, sóng to, không lấp lánh).
 */
export function Ocean({
  heightmap,
  sunDir,
  size = 3000,
  level = 0,
  look = DAY_SEA,
}: {
  heightmap: Heightmap
  sunDir: THREE.Vector3
  size?: number
  level?: number
  look?: OceanLook
}) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          uTime: { value: 0 },
          uShallow: { value: new THREE.Color(look.shallow) },
          uDeep: { value: new THREE.Color(look.deep) },
          uSky: { value: new THREE.Color(look.sky) },
          uChop: { value: look.chop },
          uGlint: { value: look.glint },
          uFoam: { value: new THREE.Color(look.foam) },
          uSunDir: { value: sunDir.clone().normalize() },
          uHeight: { value: heightmap.toTexture() },
          uBounds: { value: heightmap.bounds() },
          uRange: { value: HEIGHT_RANGE },
        },
      ]),
    })
  }, [heightmap, sunDir, look])
  const mesh = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>>(null)
  useFrame(({ clock }, dt) => {
    const m = mesh.current
    if (!m) return
    m.material.uniforms.uTime.value = clock.elapsedTime
    m.position.y = THREE.MathUtils.damp(m.position.y, level, 1.2, dt)
  })
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} material={material} renderOrder={1}>
      <planeGeometry args={[size, size, 1, 1]} />
    </mesh>
  )
}
