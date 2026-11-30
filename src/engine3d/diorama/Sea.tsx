// Mặt biển stylized của sa bàn (GDD 7; học từ Townscaper, A Short Hike):
// - Màu phân tầng theo độ sâu: xanh ngọc nông ở bãi cạn và rạn san hô, xanh thẫm ngoài khơi
// - Viền bọt sóng trắng quanh từng cồn cát, đảo, bờ đất liền, có gợn chạy vào bờ
// - Gợn sóng nhẹ và ánh nắng lấp lánh
// - Dải vùng biển (nội thủy → thềm lục địa) sáng lên khi thả phao (4B) hoặc thắng một vòng Diễn đàn (4C)
// Một lệnh vẽ, không texture ngoài: trường khoảng cách dựng sẵn trong terrain.ts.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BOARD, HALF, SEA_Y } from '../../content/archipelago'
import { useDiorama } from '../../state/dioramaStore'
import { useSettings } from '../../state/settingsStore'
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
  varying vec3 vWorld;
  varying float vWave;
  #include <fog_pars_fragment>

  void main() {
    vec2 uv = (vWorld.xz + uHalf) / uBoard;
    vec3 f = texture2D(uField, uv).rgb;
    float dLand = f.r * uRanges.x;
    float dCoast = f.g * uRanges.y;
    float dReef = f.b * uRanges.z;

    // Màu theo độ sâu: nông sát đảo và trên rạn, sâu dần ra khơi
    float depth = smoothstep(0.0, 0.55, dLand);
    vec3 col = mix(uShallow, uMid, smoothstep(0.0, 0.35, depth));
    col = mix(col, uDeep, smoothstep(0.35, 1.0, depth));
    col = mix(col, uShallow * 1.08, (1.0 - smoothstep(0.0, 0.16, dReef)) * 0.85);

    // Lấp lánh nắng: pháp tuyến gợn nhỏ, phản chiếu theo hướng nhìn của máy quay (Blinn-Phong)
    vec3 n = normalize(vec3(
      (sin(vWorld.x * 11.0 + uTime * 1.7) + sin(vWorld.z * 7.0 - uTime * 1.3)) * 0.05 * uChop,
      1.0,
      (cos(vWorld.z * 13.0 + uTime * 1.5) + cos(vWorld.x * 6.0 + uTime)) * 0.05 * uChop));
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 H = normalize(normalize(uSun) + V);
    float spec = pow(max(dot(n, H), 0.0), 180.0);
    col += uSunColor * spec * 0.55;
    col += vWave * 0.6;

    // Viền bọt sóng: một vệt bám bờ và các gợn chạy vào bờ
    float shore = 0.024 + 0.008 * sin(uTime * 1.7 + vWorld.x * 9.0 + vWorld.z * 7.0);
    float foam = 1.0 - smoothstep(shore * 0.55, shore, dLand);
    float ripple = smoothstep(0.82, 1.0, sin(dLand * 70.0 - uTime * 2.4)) * (1.0 - smoothstep(0.03, 0.11, dLand));
    float reefFoam = (1.0 - smoothstep(0.0, 0.02, dReef)) * (0.5 + 0.5 * sin(uTime * 2.0 + vWorld.x * 20.0));
    col = mix(col, uFoam, clamp(foam + ripple * 0.55 + reefFoam * 0.35, 0.0, 1.0));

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
