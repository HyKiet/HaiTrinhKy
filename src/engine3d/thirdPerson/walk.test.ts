import { describe, expect, it } from 'vitest'
import { CAMERA, WALK, cameraOffset, headingTo, lerpAngle, moveDir, nearestSpot, smoothstep, standPoint, stepToward, travelSpeed, tryMove } from './walk'

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 5)

describe('stepToward', () => {
  it('đi đúng một bước về phía đích', () => {
    const p = stepToward({ x: 0, z: 0 }, { x: 10, z: 0 }, 2)
    expect(p).toEqual({ x: 2, z: 0, arrived: false })
  })
  it('bước dài hơn quãng còn lại thì tới đích', () => {
    expect(stepToward({ x: 0, z: 0 }, { x: 1, z: 1 }, 5)).toEqual({ x: 1, z: 1, arrived: true })
  })
  it('đứng sát đích (dưới arriveEps) coi như đã tới', () => {
    expect(stepToward({ x: 0, z: 0 }, { x: WALK.arriveEps / 2, z: 0 }, 0.01).arrived).toBe(true)
  })
})

describe('tryMove', () => {
  // Đất liền ở x < 5, biển ở x >= 5
  const ground = (x: number) => (x < 5 ? 1 : -2)
  it('bước bình thường trên đất', () => {
    expect(tryMove({ x: 0, z: 0 }, 1, 1, ground)).toEqual({ x: 1, z: 1, blocked: false })
  })
  it('không bước xuống nước mà trượt dọc bờ', () => {
    expect(tryMove({ x: 4.5, z: 0 }, 1, 1, ground)).toEqual({ x: 4.5, z: 1, blocked: false })
  })
  it('đi thẳng ra biển thì đứng lại', () => {
    expect(tryMove({ x: 4.5, z: 0 }, 1, 0, ground)).toEqual({ x: 4.5, z: 0, blocked: true })
  })
})

describe('standPoint', () => {
  it('đứng ngoài mép vòng, phía người chơi đang đứng', () => {
    const p = standPoint({ x: 10, z: 0 }, { x: 0, z: 0 }, 2, 0.5)
    close(p.x, 2.5)
    close(p.z, 0)
  })
  it('đã đứng trong vòng thì không cần đi', () => {
    expect(standPoint({ x: 1, z: 0 }, { x: 0, z: 0 }, 2, 0.5)).toEqual({ x: 1, z: 0 })
  })
})

describe('nearestSpot', () => {
  const a = { id: 'a', position: [0, 0, 0], radius: 1 }
  const b = { id: 'b', position: [6, 0, 0], radius: 4 }
  it('chọn chỗ có mép vòng gần nhất, không phải tâm gần nhất', () => {
    // Cách tâm a 3 m (mép 2 m), cách tâm b 3 m (mép -1 m: đang đứng trong vòng b)
    expect(nearestSpot([a, b], { x: 3, z: 0 }, 2.5)?.id).toBe('b')
  })
  it('xa quá tầm với thì không có', () => {
    expect(nearestSpot([a], { x: 10, z: 0 }, 2.5)).toBeNull()
  })
})

describe('hướng và máy quay', () => {
  it('headingTo: 0 là nhìn về +z, π/2 là nhìn về +x', () => {
    close(headingTo({ x: 0, z: 0 }, { x: 0, z: 5 }), 0)
    close(headingTo({ x: 0, z: 0 }, { x: 5, z: 0 }), Math.PI / 2)
  })
  it('lerpAngle đi đường ngắn qua ±π', () => {
    close(lerpAngle(3, -3, 0.5), Math.PI)
  })
  it('moveDir: W đi theo hướng máy quay nhìn, D sang phải màn hình', () => {
    const w = moveDir(0, 1, 0)
    close(w.x, 0)
    close(w.z, 1)
    // Máy quay nhìn về +z thì bên phải màn hình là -x
    const d = moveDir(0, 0, 1)
    close(d.x, -1)
    close(d.z, 0)
    const wd = moveDir(0, 1, 1)
    close(Math.hypot(wd.x, wd.z), 1)
    expect(moveDir(1, 0, 0)).toEqual({ x: 0, z: 0 })
  })
  it('cameraOffset: đứng sau lưng và cao hơn, đúng khoảng cách', () => {
    const [x, y, z] = cameraOffset(0, CAMERA.pitch, CAMERA.dist)
    close(x, 0)
    expect(z).toBeLessThan(0)
    expect(y).toBeGreaterThan(0)
    close(Math.hypot(x, y, z), CAMERA.dist)
  })
  it('smoothstep giữ trong [0, 1]', () => {
    expect(smoothstep(-1)).toBe(0)
    expect(smoothstep(2)).toBe(1)
    close(smoothstep(0.5), 0.5)
  })
})

describe('travelSpeed (GDD 15: đi có dẫn đường)', () => {
  it('gần thì đi bộ thường, xa thì chạy để kịp trong guidedMaxSeconds, không quá guidedMaxSpeed', () => {
    expect(travelSpeed(3)).toBe(WALK.speed)
    expect(travelSpeed(30)).toBeCloseTo(30 / WALK.guidedMaxSeconds)
    expect(travelSpeed(500)).toBe(WALK.guidedMaxSpeed)
  })
})
