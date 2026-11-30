// Lưới độ cao xuất từ Blender (public/maps/<Map>.height.json), dùng để:
//  - người chơi đi đúng trên mặt đất (không cần tính va chạm với lưới tam giác)
//  - shader biển biết chỗ nào nông, chỗ nào sát bờ để vẽ nước trong và bọt sóng
import * as THREE from 'three'

export interface HeightmapData {
  x0: number
  y0: number
  step: number
  cols: number
  rows: number
  cm: number[]
}

export const OUTSIDE_DEPTH = -9 // ngoài lưới coi như biển sâu
const H_MIN = -9
const H_MAX = 4

export class Heightmap {
  readonly d: HeightmapData
  readonly width: number
  readonly depth: number
  private readonly h: Float32Array

  constructor(d: HeightmapData) {
    this.d = d
    this.h = Float32Array.from(d.cm, (v) => v / 100)
    this.width = (d.cols - 1) * d.step
    this.depth = (d.rows - 1) * d.step
  }

  /** Độ cao mặt đất tại (x, z) theo hệ three.js. Blender (x, y) = three (x, -z). */
  sample(x: number, z: number): number {
    const { x0, y0, step, cols, rows } = this.d
    const fx = (x - x0) / step
    const fy = (-z - y0) / step
    if (fx < 0 || fy < 0 || fx > cols - 1 || fy > rows - 1) return OUTSIDE_DEPTH
    const i = Math.min(Math.floor(fx), cols - 2)
    const j = Math.min(Math.floor(fy), rows - 2)
    const tx = fx - i
    const ty = fy - j
    const a = this.h[j * cols + i]
    const b = this.h[j * cols + i + 1]
    const c = this.h[(j + 1) * cols + i]
    const e = this.h[(j + 1) * cols + i + 1]
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + e * tx) * ty
  }

  /** Texture 8-bit cho shader: kênh R = (độ cao - H_MIN) / (H_MAX - H_MIN). */
  toTexture(): THREE.DataTexture {
    const { cols, rows } = this.d
    const data = new Uint8Array(cols * rows)
    for (let k = 0; k < data.length; k++) data[k] = Math.round(THREE.MathUtils.clamp((this.h[k] - H_MIN) / (H_MAX - H_MIN), 0, 1) * 255)
    const tex = new THREE.DataTexture(data, cols, rows, THREE.RedFormat, THREE.UnsignedByteType)
    tex.magFilter = THREE.LinearFilter
    tex.minFilter = THREE.LinearFilter
    tex.needsUpdate = true
    return tex
  }

  /** (x0, z0 phía nam, chiều rộng, chiều sâu) theo hệ three.js để shader đổi tọa độ thế giới sang UV. */
  bounds(): THREE.Vector4 {
    return new THREE.Vector4(this.d.x0, this.d.y0, this.width, this.depth)
  }
}

export const HEIGHT_RANGE = new THREE.Vector2(H_MIN, H_MAX)
