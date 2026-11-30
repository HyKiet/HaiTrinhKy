// Địa hình sa bàn: đảo, cồn cát, rạn san hô, đất liền, hàng cây (instanced), nhãn tên đảo.
// Khung đế gỗ viền đồng đặt trên mặt bàn Phòng Lưu trữ (GDD 7, học từ Townscaper / Dorfromantik).
import { Html } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BOARD, GROUP_LABELS, HALF, ISLANDS, PLACE_LABELS, SEA_Y } from '../../content/archipelago'
import { useDiorama } from '../../state/dioramaStore'
import { htmlLayer } from '../htmlLayer'
import { buildTerrain } from './terrain'

const COLORS = { sand: '#e8cc94', grass: '#789e54', rock: '#a39a8c', coral: '#eda88f', leaf: '#4a8545', trunk: '#735233' }

export function Terrain() {
  const t = useMemo(() => buildTerrain(), [])
  const crowns = useRef<THREE.InstancedMesh>(null)
  const trunks = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    const m = new THREE.Matrix4()
    t.trees.forEach(([x, y, z, s], i) => {
      m.compose(new THREE.Vector3(x, y + 0.03 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s))
      crowns.current?.setMatrixAt(i, m)
      m.compose(new THREE.Vector3(x, y + 0.008 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s))
      trunks.current?.setMatrixAt(i, m)
    })
    if (crowns.current) crowns.current.instanceMatrix.needsUpdate = true
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true
  }, [t])

  return (
    <group>
      <mesh geometry={t.sand} castShadow receiveShadow>
        <meshStandardMaterial color={COLORS.sand} flatShading roughness={0.95} />
      </mesh>
      <mesh geometry={t.grass} castShadow receiveShadow>
        <meshStandardMaterial color={COLORS.grass} flatShading roughness={0.9} />
      </mesh>
      <mesh geometry={t.rock} castShadow receiveShadow>
        <meshStandardMaterial color={COLORS.rock} flatShading roughness={0.9} />
      </mesh>
      <mesh geometry={t.coral} receiveShadow>
        <meshStandardMaterial color={COLORS.coral} flatShading roughness={0.8} />
      </mesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, t.trees.length]} castShadow>
        <coneGeometry args={[0.022, 0.05, 5]} />
        <meshStandardMaterial color={COLORS.leaf} flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, t.trees.length]}>
        <cylinderGeometry args={[0.003, 0.004, 0.016, 4]} />
        <meshStandardMaterial color={COLORS.trunk} flatShading />
      </instancedMesh>
    </group>
  )
}

/** Khung đế sa bàn: gỗ cổ, viền đồng, chân đế; mặt bàn tối của Phòng Lưu trữ bên dưới */
export function Frame() {
  const border = 0.38
  const outer = BOARD + border * 2
  const h = 0.5
  const wood = <meshStandardMaterial color="#5a3b22" roughness={0.75} />
  const brass = <meshStandardMaterial color="#b08d57" metalness={0.85} roughness={0.32} />
  const sides: [number, number, number, number][] = [
    [0, -(HALF + border / 2), outer, border],
    [0, HALF + border / 2, outer, border],
    [-(HALF + border / 2), 0, border, BOARD],
    [HALF + border / 2, 0, border, BOARD],
  ]
  return (
    <group>
      {/* Đáy biển: tối, để mép nước sâu không lộ */}
      <mesh position={[0, SEA_Y - 0.3, 0]} receiveShadow>
        <boxGeometry args={[BOARD, 0.02, BOARD]} />
        <meshStandardMaterial color="#123047" />
      </mesh>
      {sides.map(([x, z, w, d], i) => (
        <group key={i}>
          <mesh position={[x, SEA_Y - h / 2 + 0.06, z]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            {wood}
          </mesh>
          {/* Nẹp đồng trên mép khung */}
          <mesh position={[x, SEA_Y + 0.065, z]}>
            <boxGeometry args={[i < 2 ? w : 0.05, 0.012, i < 2 ? 0.05 : d]} />
            {brass}
          </mesh>
        </group>
      ))}
      {/* Bốn góc bọc đồng */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <mesh key={`${sx}${sz}`} position={[sx * (HALF + border / 2), SEA_Y + 0.02, sz * (HALF + border / 2)]} castShadow>
          <boxGeometry args={[border + 0.04, 0.1, border + 0.04]} />
          {brass}
        </mesh>
      ))}
      {/* Mặt bàn gỗ của Phòng Lưu trữ */}
      <mesh position={[0, SEA_Y - h + 0.04, 0]} receiveShadow>
        <boxGeometry args={[40, 0.1, 30]} />
        <meshStandardMaterial color="#2b1d12" roughness={0.9} />
      </mesh>
    </group>
  )
}

/** Nhãn tên đảo và quần đảo. Ở Màn mở đầu nhãn quần đảo bấm được (làm quen sa bàn, GDD 4). */
export function Labels({ clickable }: { clickable: boolean }) {
  const clicked = useDiorama((s) => s.labelsClicked)
  return (
    <>
      {GROUP_LABELS.map((g) => (
        <Html key={g.id} position={[g.x, SEA_Y + 0.25, g.z]} center zIndexRange={[12, 0]} portal={htmlLayer}>
          <button
            onClick={() => clickable && useDiorama.getState().clickLabel(g.id)}
            className={`paper rounded-full px-3 py-1 font-serif text-sm font-semibold whitespace-nowrap shadow-lg ${
              clickable ? 'pointer-events-auto cursor-pointer ring-2 ring-[#ffd36b] hover:scale-105' : 'pointer-events-none'
            } ${clicked.includes(g.id) ? 'bg-[#ffd36b]' : ''} text-muc transition`}
          >
            {clicked.includes(g.id) ? '✓ ' : ''}
            {g.name}
          </button>
        </Html>
      ))}
      {ISLANDS.filter((i) => i.featured).map((i) => (
        <Html key={i.id} position={[i.x, SEA_Y + 0.12, i.z + i.r + 0.08]} center zIndexRange={[10, 0]} portal={htmlLayer}>
          <span className="pointer-events-none rounded bg-[#f3ead6]/85 px-1.5 text-xs font-semibold whitespace-nowrap text-muc">{i.name}</span>
        </Html>
      ))}
      {PLACE_LABELS.map((p) => (
        <Html key={p.name} position={[p.x - 0.7, SEA_Y + 0.15, p.z]} center zIndexRange={[10, 0]} portal={htmlLayer}>
          <span className="pointer-events-none text-xs font-semibold whitespace-nowrap text-[#f3ead6] drop-shadow">{p.name}</span>
        </Html>
      ))}
    </>
  )
}
