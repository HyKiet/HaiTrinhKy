// Nền đất đảo low-poly kiểu "Sa bàn giấy dó": cát san hô có gợn sóng vẽ màu nước, cỏ loang màu trên sớ giấy dó.
//  - Mặt phẳng từng tam giác (flatShading): giữ chất low-poly của lưới 2 m.
//  - Màu chính vẫn là màu đỉnh Blender (cát, cỏ, lối mòn, đáy biển, san hô): texture chỉ là vân nhân thêm.
//  - Texture xám sinh bằng code (engine3d/materials/doPaperMaterials.ts, terrainPaperTexture), trung bình 0.5,
//    nên nhân ×2 không đổi tông màu chung. Bản trước dùng ảnh nét cọ sơn dầu (tools/blender/textures), vẫn cắm vào
//    được qua paintTerrainMaterial nếu nhóm muốn quay lại.
//  - Toạ độ texture theo mặt phẳng XZ thế giới, trộn 2 tỉ lệ để khó thấy lặp; vết màu ấm/lạnh rất rộng như lớp lót.
// Chi phí: 8 lần đọc texture 512 px mỗi điểm ảnh, không thêm pass, không cần UV trong glb.
import * as THREE from 'three'

/** Ảnh nét cọ sơn dầu của bản trước (không còn dùng mặc định, giữ để so sánh) */
export const OIL_TEXTURES = {
  sand: '/textures/terrain/cat_son_dau.webp',
  grass: '/textures/terrain/co_son_dau.webp',
} as const

/** Núm chỉnh vân nền đất (docs/ART-MATERIALS.md) */
export const PAINT = {
  /** Một ô texture cát / cỏ phủ bao nhiêu mét khi nhìn gần */
  sandTile: 7,
  grassTile: 6,
  /** Tỉ lệ ô thứ hai (xoay lệch) so với ô thứ nhất, để giấu lặp */
  secondScale: 2.7,
  /** Phần ô thứ hai trong hỗn hợp */
  secondMix: 0.35,
  /** Nhìn xa (góc 3/4) nét cọ nhỏ bị mipmap làm nhoè: trộn sang ô lớn gấp farScale từ farFrom tới farTo mét */
  farScale: 4,
  farFrom: 18,
  farTo: 70,
  /** Độ mạnh nét cọ trên cát / cỏ (0 = phẳng màu đỉnh, 1 = đủ nét) */
  sandStrength: 0.85,
  grassStrength: 0.9,
  /** Tăng tương phản nét cọ (1 = giữ nguyên texture) */
  contrast: 1,
  /** Giữ bao nhiêu sắc màu của texture (phần còn lại chỉ dùng độ sáng, để cỏ không ngả tím) */
  chroma: 0.3,
  /** Ngưỡng xanh (g − r, màu tuyến tính) bắt đầu và đủ là cỏ */
  grassFrom: 0.0,
  grassTo: 0.07,
  /** Mảng màu ấm/lạnh và sáng/tối rộng (m) như lớp lót sơn */
  warmTile: 60,
  warmStrength: 0.16,
  patchTile: 33,
  patchStrength: 0.12,
  /** Lưới tam giác của map (m, gốc chẵn) và độ lệch sáng ngẫu nhiên từng mặt để lộ chất low-poly */
  gridStep: 2,
  facetJitter: 0.08,
} as const

const FLAG = '__htkPainted'

/** Chuỗi chèn vào fragment shader sau khi đã nhân màu đỉnh (color_fragment). Tách ra để test. */
export const paintFragment = (p: typeof PAINT = PAINT) => /* glsl */ `
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  {
    vec2 xz = vTerrWorld.xz;
    // ô thứ hai: xoay ~37° và phóng to để nét cọ hai lớp không trùng hướng
    mat2 rot = mat2(0.799, -0.602, 0.602, 0.799);
    float far = smoothstep(${f(p.farFrom)}, ${f(p.farTo)}, distance(vTerrWorld, cameraPosition));
    vec2 uvS = xz / ${f(p.sandTile)};
    vec2 uvG = xz / ${f(p.grassTile)};
    vec3 sand = mix(texture2D(uPaintSand, uvS).rgb, texture2D(uPaintSand, rot * uvS / ${f(p.secondScale)}).rgb, ${f(p.secondMix)});
    vec3 grass = mix(texture2D(uPaintGrass, uvG).rgb, texture2D(uPaintGrass, rot * uvG / ${f(p.secondScale)}).rgb, ${f(p.secondMix)});
    sand = mix(sand, texture2D(uPaintSand, rot * uvS / ${f(p.farScale)} + 0.21).rgb, far);
    grass = mix(grass, texture2D(uPaintGrass, rot * uvG / ${f(p.farScale)} + 0.53).rgb, far);
    float isGrass = smoothstep(${f(p.grassFrom)}, ${f(p.grassTo)}, vColor.g - vColor.r);
    vec3 t = mix(sand, grass, isGrass);
    float lum = dot(t, vec3(0.3333));
    vec3 detail = 1.0 + (mix(vec3(lum), t, ${f(p.chroma)}) * 2.0 - 1.0) * ${f(p.contrast)};
    diffuseColor.rgb *= max(mix(vec3(1.0), detail, mix(${f(p.sandStrength)}, ${f(p.grassStrength)}, isGrass)), 0.0);
    // lớp lót: mảng ấm/lạnh và sáng/tối rất rộng, lấy từ texture ở tỉ lệ lớn làm nhiễu thấp tần
    float w = (texture2D(uPaintSand, xz / ${f(p.warmTile)} + 0.37).r - 0.5) * 2.0;
    float b = (texture2D(uPaintGrass, rot * xz / ${f(p.patchTile)} + 0.11).g - 0.5) * 2.0;
    diffuseColor.rgb *= (1.0 + w * ${f(p.warmStrength)} * vec3(0.6, 0.15, -0.6)) * (1.0 + b * ${f(p.patchStrength)});
    // mỗi mặt tam giác sáng tối lệch nhau một chút. Ô lưới ${p.gridStep} m, Blender chia quad theo đường chéo v0 v2
    // (sang three là lx + lz = 1 vì z = -y)
    vec2 cell = xz / ${f(p.gridStep)};
    vec2 lc = fract(cell);
    vec2 tri = floor(cell) * vec2(2.0, 1.0) + vec2(step(1.0, lc.x + lc.y), 0.0);
    float h = fract(sin(dot(tri, vec2(12.9898, 78.233))) * 43758.5453);
    diffuseColor.rgb *= 1.0 + (h - 0.5) * 2.0 * ${f(p.facetJitter)};
  }
#endif
`

function f(n: number): string {
  return Number.isInteger(n) ? `${n}.0` : String(n)
}

/** Đã vẽ lại material này chưa (material của useGLTF dùng chung giữa các cảnh, chỉ vá một lần) */
export const isPainted = (m: THREE.Material) => m.userData[FLAG] === true

/**
 * Vá material đất (Mat_DiaHinh từ glb) thành nền low-poly có vân vẽ tay (giấy dó / màu nước, hoặc nét cọ sơn dầu). Gọi lại nhiều lần vẫn chỉ vá một lần.
 * Cần material có màu đỉnh (vertexColors); không có thì chỉ bật flatShading.
 */
export function paintTerrainMaterial(m: THREE.MeshStandardMaterial, sand: THREE.Texture, grass: THREE.Texture): void {
  if (isPainted(m)) return
  m.userData[FLAG] = true
  for (const t of [sand, grass]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = THREE.NoColorSpace // texture chi tiết: số liệu tuyến tính, trung bình 0.5
    t.anisotropy = 4
    t.needsUpdate = true
  }
  m.flatShading = true
  m.roughness = 1
  m.metalness = 0
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uPaintSand = { value: sand }
    shader.uniforms.uPaintGrass = { value: grass }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTerrWorld;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTerrWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTerrWorld;\nuniform sampler2D uPaintSand;\nuniform sampler2D uPaintGrass;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${paintFragment()}`)
  }
  m.customProgramCacheKey = () => 'htk-painted-terrain'
  m.needsUpdate = true
}
