// Mặt biển stylized của sa bàn (GDD 7; học từ Townscaper, A Short Hike):
// - Màu phân tầng theo độ sâu: xanh ngọc nông ở bãi cạn và rạn san hô, xanh thẫm ngoài khơi
// - Viền bọt sóng trắng quanh từng cồn cát, đảo, bờ đất liền, có gợn chạy vào bờ
// - Gợn sóng nhẹ, mặt sóng gãy khúc low-poly (pháp tuyến phẳng từng tam giác), lấp lánh nắng dịu
// - Bọt sóng kiểu giấy cắt nhiều lớp: 3 vòng mép cứng, có bóng đổ nhẹ, thở ra thở vào theo nhịp sóng
// - Vân giấy dó và vết loang màu nước (texture dùng chung engine3d/materials/doPaperMaterials.ts)
// - Dải vùng biển (nội thủy → thềm lục địa) sáng lên khi thả phao (4B) hoặc thắng một vòng Diễn đàn (4C)
// Một lệnh vẽ, không texture ngoài: trường khoảng cách dựng sẵn trong terrain.ts.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BOARD, HALF, SEA_Y } from '../../content/archipelago'
import { useDiorama } from '../../state/dioramaStore'
import { useSettings } from '../../state/settingsStore'
import { paperTexture } from '../materials/doPaperMaterials'
import { FIELD_RANGE, buildDepthField } from './terrain'
import type { Mood } from './moods'
import { ZONE_EDGES } from './zones'


const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uChop;
  varying vec3 vWorld;
  varying float vWave;
  #include <fog_pars_vertex>
  void main() {
    vec3 p = position;
    float w = sin(p.x * 2.1 + uTime * 0.9) * 0.012 + sin(p.y * 2.7 - uTime * 0.7) * 0.01 + sin((p.x + p.y) * 5.0 + uTime * 1.6) * 0.004;
    w *= uChop;
    p.z += w;
    vWave = w;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uField;
  uniform vec3 uShallow;
  uniform vec3 uMid;
  uniform vec3 uDeep;
  uniform vec3 uFoam;
  uniform vec3 uSun;
  uniform vec3 uSunColor;
  uniform float uChop;
  uniform float uZoneLevel;
  uniform float uZonePulse;
  uniform float uZoneShow;
  uniform vec3 uZoneColor;
  uniform float uZoneEdges[5];
  uniform float uHalf;
  uniform float uBoard;
  uniform vec3 uRanges;
  uniform sampler2D uPaper;
  uniform float uPaperScale;
  uniform float uPaperGrain;
  uniform float uFoamPulse;
  varying vec3 vWorld;
  varying float vWave;
  #include <fog_pars_fragment>

  // Một lớp giấy cắt: 1 trong vùng d < at, mép khử răng cưa theo fwidth
  float layer(float d, float at) {
    float w = fwidth(d) * 0.75 + 1e-5;
    return 1.0 - smoothstep(at - w, at + w, d);
  }

  void main() {
    vec2 uv = (vWorld.xz + uHalf) / uBoard;
    vec3 f = texture2D(uField, uv).rgb;
    float dLand = f.r * uRanges.x;
    float dCoast = f.g * uRanges.y;
    float dReef = f.b * uRanges.z;

    // Màu theo độ sâu: nông sát đảo và trên rạn, sâu dần ra khơi
    // Kiểu anime: ba dải màu rõ (ngọc → lam → xanh thẫm), mép dải mềm vừa đủ, thêm chút chuyển sắc trong dải sâu
    float depth = smoothstep(0.0, 0.55, dLand);
    vec3 col = mix(uShallow, uMid, smoothstep(0.17, 0.21, depth));
    col = mix(col, uDeep, smoothstep(0.5, 0.56, depth) * 0.75 + smoothstep(0.56, 1.0, depth) * 0.25);
    col = mix(col, uShallow * 1.08, (1.0 - smoothstep(0.0, 0.16, dReef)) * 0.85);

    // Vân giấy dó: sớ giấy (R), loang màu nước (G) ở hai tỉ lệ
    vec3 paper = texture2D(uPaper, vWorld.xz * uPaperScale).rgb;
    float washBig = texture2D(uPaper, vWorld.xz * uPaperScale * 0.21 + 0.37).g - 0.5;
    col *= 1.0 + (paper.r - 0.5) * 2.0 * uPaperGrain + washBig * 0.22;
    col = mix(col, col * vec3(1.06, 1.05, 0.96), smoothstep(0.05, 0.3, washBig) * 0.5);

    // Mặt sóng gãy khúc kiểu low-poly: sáng tối theo pháp tuyến phẳng của từng tam giác lưới sóng
    vec3 facet = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (facet.y < 0.0) facet = -facet;
    vec3 L = normalize(uSun);
    col *= 0.93 + 0.12 * max(dot(facet, L), 0.0);
    // Lấp lánh nắng dịu (Blinn-Phong trên gợn mịn), như chấm màu bột trắng, không chói kiểu kim loại
    vec3 n = normalize(vec3(
      (sin(vWorld.x * 11.0 + uTime * 1.7) + sin(vWorld.z * 7.0 - uTime * 1.3)) * 0.05 * uChop,
      1.0,
      (cos(vWorld.z * 13.0 + uTime * 1.5) + cos(vWorld.x * 6.0 + uTime)) * 0.05 * uChop));
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(n, H), 0.0), 180.0);
    col += uSunColor * smoothstep(0.35, 0.45, spec) * 0.55;
    // Nét sóng trắng kiểu truyện tranh trên vùng nước sâu: vệt cong mảnh trôi chậm, thưa dần về phía bờ
    vec2 sw = vWorld.xz * vec2(2.2, 5.5) + vec2(uTime * 0.05, uTime * 0.02);
    float stroke = texture2D(uPaper, sw * 0.18).g;
    float band = abs(fract(sw.y * 0.5 + stroke * 1.6) - 0.5);
    float strokes = (1.0 - smoothstep(0.012, 0.03, band)) * step(0.66, stroke) * smoothstep(0.3, 0.6, depth);
    col = mix(col, vec3(1.0), strokes * 0.55 * uFoamPulse);
    col += vWave * 0.5;

    // Bọt sóng giấy cắt: 3 lớp viền quanh bờ, mép hơi méo như kéo cắt tay, thở theo nhịp sóng
    float wob = (texture2D(uPaper, vWorld.xz * uPaperScale * 0.6).g - 0.5) * 0.012;
    float d = dLand + wob;
    float breathe = sin(uTime * 1.25);
    float r1 = 0.012 + 0.003 * breathe;
    float r2 = 0.032 + 0.006 * sin(uTime * 1.25 - 0.9);
    float r3 = 0.058 + 0.008 * sin(uTime * 1.25 - 1.8);
    float l1 = layer(d, r1);
    float ring2 = layer(d, r2) - layer(d, r2 - 0.007);
    float ring3 = layer(d, r3) - layer(d, r3 - 0.004);
    // bóng đổ của lớp giấy: dải tối mảnh ngay ngoài mỗi lớp
    float shade = (layer(d, r1 + 0.005) - l1) + (layer(d, r2 + 0.004) - layer(d, r2)) * 0.7;
    col *= 1.0 - shade * 0.18 * uFoamPulse;
    float reefD = dReef + wob * 0.6;
    float reefRing = layer(reefD, 0.012 + 0.003 * breathe) - layer(reefD, 0.004);
    float foam = max(max(l1, ring2 * 0.95), max(ring3 * 0.7, reefRing * 0.75)) * uFoamPulse;
    col = mix(col, uFoam * (0.96 + paper.r * 0.08), clamp(foam, 0.0, 1.0));

    // Dải vùng biển: tô màu các dải đã mở, viền sáng ở ranh giới, dải đang chờ thì nhấp nháy
    if (uZoneShow > 0.0 && dLand > 0.0001) {
      float idx = 0.0;
      for (int i = 0; i < 5; i++) idx += step(uZoneEdges[i], dCoast);
      if (idx < 5.0) {
        float lit = step(idx, uZoneLevel - 1.0);
        float edge = 0.0;
        for (int i = 0; i < 5; i++) edge = max(edge, 1.0 - smoothstep(0.0, 0.025, abs(dCoast - uZoneEdges[i])));
        float pulse = step(abs(idx - uZonePulse), 0.1) * (0.35 + 0.35 * sin(uTime * 4.0));
        col = mix(col, uZoneColor, (lit * (0.32 + 0.1 * (4.0 - idx) / 4.0) + pulse) * uZoneShow);
        col = mix(col, vec3(1.0, 0.93, 0.7), edge * 0.6 * uZoneShow * step(idx, uZoneLevel));
      }
    }

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

/** Núm chỉnh mặt biển sa bàn (docs/ART-MATERIALS.md) */
const SEA_LOOK = {
  /** Số ô vân giấy trên một đơn vị sa bàn */
  paperScale: 1.1,
  /** Độ đậm sớ giấy trên mặt nước (0 = trơn) */
  paperGrain: 0.07,
}

export function Sea({ mood }: { mood: Mood }) {
  const quality = useSettings((s) => s.quality)
  const field = useMemo(() => buildDepthField(), [])
  const ref = useRef<THREE.ShaderMaterial>(null)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        fog: true,
        uniforms: THREE.UniformsUtils.merge([
          THREE.UniformsLib.fog,
          {
            uTime: { value: 0 },
            uField: { value: null },
            uShallow: { value: new THREE.Color() },
            uMid: { value: new THREE.Color() },
            uDeep: { value: new THREE.Color() },
            uFoam: { value: new THREE.Color('#f4f1e6') },
            uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
            uSunColor: { value: new THREE.Color('#fff2d6') },
            uChop: { value: 1 },
            uZoneLevel: { value: 0 },
            uZonePulse: { value: -1 },
            uZoneShow: { value: 0 },
            uZoneColor: { value: new THREE.Color('#ffd36b') },
            uZoneEdges: { value: ZONE_EDGES },
            uHalf: { value: HALF },
            uBoard: { value: BOARD },
            uRanges: { value: new THREE.Vector3(FIELD_RANGE.land, FIELD_RANGE.coast, FIELD_RANGE.reef) },
            uPaper: { value: paperTexture('paper') },
            uPaperScale: { value: SEA_LOOK.paperScale },
            uPaperGrain: { value: SEA_LOOK.paperGrain },
            uFoamPulse: { value: 1 },
          },
        ]),
      }),
    [],
  )
  material.uniforms.uField.value = field

  useFrame((_, dt) => {
    const m = ref.current
    if (!m) return
    const u = m.uniforms
    const z = useDiorama.getState()
    u.uTime.value += dt
    u.uShallow.value.set(mood.sea.shallow)
    u.uMid.value.set(mood.sea.mid)
    u.uDeep.value.set(mood.sea.deep)
    u.uSun.value.set(...mood.sun.position).normalize()
    u.uSunColor.value.set(mood.sun.color)
    u.uChop.value = THREE.MathUtils.damp(u.uChop.value, mood.chop, 2, dt)
    u.uZoneLevel.value = THREE.MathUtils.damp(u.uZoneLevel.value, z.zoneLevel, 3, dt)
    u.uZonePulse.value = z.zonePulse
    u.uZoneShow.value = THREE.MathUtils.damp(u.uZoneShow.value, z.zonesVisible ? 1 : 0, 3, dt)
  })

  const seg = quality === 'low' ? 64 : 128
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={SEA_Y} receiveShadow>
      <planeGeometry args={[BOARD, BOARD, seg, seg]} />
      <primitive object={material} ref={ref} attach="material" />
    </mesh>
  )
}
