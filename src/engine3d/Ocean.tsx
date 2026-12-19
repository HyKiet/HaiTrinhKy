// Biển góc nhìn thứ nhất: nước trong ở thềm san hô (thấy cát và san hô bên dưới), xanh thẫm ngoài khơi,
// bọt sóng kiểu giấy cắt nhiều lớp chạy dọc bờ và gờ rạn, lấp lánh nắng dịu, vân giấy dó và vết loang màu nước.
// Độ sâu lấy từ lưới độ cao của map.
// Biển anime (look.toon, cảnh mẫu 1B, GDD 15): màu chia bậc rõ (ngọc lam sát bờ → xanh biển → xanh thẫm), phản chiếu trời
// cắt gọn, nét sóng trắng uốn lượn trôi chậm như vẽ tay, lấp lánh thành chấm sáng gọn.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { HEIGHT_RANGE, type Heightmap } from './heightmap'
import { paperTexture } from './materials/doPaperMaterials'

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
  uniform sampler2D uPaper;
  uniform float uPaperScale;
  uniform float uPaperGrain;
  uniform float uToon;
  uniform vec3 uMidSea;
  varying vec3 vWorldPos;
  #include <fog_pars_fragment>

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
  // Một lớp giấy cắt: 1 khi d < at, mép khử răng cưa
  float layer(float d, float at) {
    float w = fwidth(d) * 0.75 + 1e-4;
    return 1.0 - smoothstep(at - w, at + w, d);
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
    if (uToon > 0.5) {
      float s1 = smoothstep(0.18, 0.22, shallow);
      float s2 = smoothstep(0.62, 0.66, shallow);
      col = mix(mix(uDeep, uMidSea, s1), uShallow, s2);
      col = mix(col, uSky, smoothstep(0.32, 0.36, fres) * 0.55);
      // nét sóng trắng: đường đồng mức của vết loang, trôi chậm theo gió
      vec2 q = vWorldPos.xz * uPaperScale * 0.22 + vec2(uTime * 0.006, uTime * 0.003);
      float wn = texture2D(uPaper, q).g;
      float stroke = smoothstep(0.585, 0.6, wn) - smoothstep(0.62, 0.635, wn);
      float far = smoothstep(260.0, 60.0, length(cameraPosition.xz - vWorldPos.xz));
      col = mix(col, uFoam, stroke * 0.6 * far * (1.0 - shallow * 0.6));
    }
    float alpha = mix(0.94, 0.28, shallow);
    alpha = max(alpha, fres);

    // Vân giấy dó, vết loang màu nước ở tỉ lệ lớn
    vec3 paper = texture2D(uPaper, vWorldPos.xz * uPaperScale).rgb;
    float washBig = texture2D(uPaper, vWorldPos.xz * uPaperScale * 0.18 + 0.37).g - 0.5;
    col *= 1.0 + (paper.r - 0.5) * 2.0 * uPaperGrain + washBig * 0.2;

    // Bọt sóng giấy cắt: 3 lớp theo độ sâu, mép méo như cắt tay, thở theo nhịp sóng; lớp sau có bóng đổ mảnh
    float wob = (texture2D(uPaper, vWorldPos.xz * uPaperScale * 0.35).g - 0.5) * 0.16;
    float dd = depth + wob;
    float r1 = 0.1 + 0.05 * sin(uTime * 1.2);
    float r2 = 0.42 + 0.08 * sin(uTime * 1.2 - 0.9);
    float r3 = 0.85 + 0.1 * sin(uTime * 1.2 - 1.8);
    float l1 = layer(dd, r1);
    float ring2 = layer(dd, r2) - layer(dd, r2 - 0.09);
    float ring3 = layer(dd, r3) - layer(dd, r3 - 0.06);
    float shade = (layer(dd, r1 + 0.07) - l1) + (layer(dd, r2 + 0.06) - layer(dd, r2)) * 0.7;
    col *= 1.0 - shade * 0.2;
    alpha = max(alpha, shade * 0.4);
    float foam = max(l1, max(ring2 * 0.95, ring3 * 0.65)) * step(0.001, depth + 0.05);
    col = mix(col, uFoam * (0.95 + paper.r * 0.1), foam);
    alpha = max(alpha, foam * 0.95);

    // Lấp lánh nắng
    vec3 h = normalize(uSunDir + v);
    // lấp lánh dịu như chấm màu bột trắng (không chói kiểu kim loại)
    float specRaw = pow(max(dot(n, h), 0.0), 120.0);
    float spec = (uToon > 0.5 ? smoothstep(0.55, 0.6, specRaw) * 0.6 : smoothstep(0.4, 0.9, specRaw) * 0.35) * uGlint;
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
  /** Biển kiểu anime: màu chia bậc, nét sóng vẽ tay (cảnh mẫu 1B) */
  toon?: boolean
  /** Màu bậc giữa của biển anime (giữa nông và sâu) */
  mid?: string
}

/** Biển sáng nắng Chương 1: ngọc bích nhạt trên rạn cạn → xanh cổ vịt trầm ngoài khơi (docs/ART-MATERIALS.md) */
export const DAY_SEA: OceanLook = { shallow: '#68c7bc', deep: '#1b5675', sky: '#cde4ee', chop: 1, glint: 2.2, foam: '#f7f3e8' }

/** Núm chỉnh vân giấy trên mặt biển cận cảnh */
const OCEAN_PAPER = {
  /** Số ô vân giấy trên một mét */
  scale: 0.12,
  /** Độ đậm sớ giấy (0 = trơn) */
  grain: 0.06,
}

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
          uPaper: { value: paperTexture('paper') },
          uPaperScale: { value: OCEAN_PAPER.scale },
          uPaperGrain: { value: OCEAN_PAPER.grain },
          uToon: { value: look.toon ? 1 : 0 },
          uMidSea: { value: look.mid ? new THREE.Color(look.mid) : new THREE.Color(look.deep).lerp(new THREE.Color(look.shallow), 0.5) },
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
