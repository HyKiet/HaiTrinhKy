// Chương 1, hoạt động B "Dựng mốc Hoàng Sa" (GDD 4): khoảnh khắc đặt chân lên đảo năm 1836, góc nhìn thứ nhất.
// Người chơi là thủy thủ học việc trong đội của Chánh đội trưởng Phạm Hữu Nhật:
//   1. Tới trại nhận lệnh, khắc dòng chữ lên cọc mốc (mỗi ô chữ là một yếu tố chứng minh chủ quyền)
//   2. Đóng đủ 10 cọc dọc bờ đông (canh nhịp nện vồ)
//   3. Ghi chép miếu và bia đá vào Sổ Hải Trình (mở Thẻ Di Sản, GDD 3)
//   4. Trồng cây quanh miếu trước khi nước dâng (thiếu cây: tàu buôn mắc cạn, GDD 1B)
//   5. Ra ghe bầu để về
// Các bảng (nhận lệnh, khắc chữ, đóng cọc, rời đảo) nằm trong chapters/ch1/IslandPanels.tsx.
import { useFrame, useLoader, type ThreeEvent } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useShallow } from 'zustand/react/shallow'
import { NOTES, TREES } from '../content/ch1Island'
import { STAKES, ch1AllDone, ch1CoreDone, useCh1 } from '../state/ch1Store'
import { useFp } from '../state/fpStore'
import { CocGo } from '../models/CocGo'
import { MapHoangSa1836 } from '../models/MapHoangSa1836'
import { MapHoangSa1836Marks as MARKS } from '../models/MapHoangSa1836.marks'
import { MapHoangSa1836Spawns as SPAWNS } from '../models/MapHoangSa1836.spawns'
import { FirstPerson, MAX_WADE, type Interactable } from '../engine3d/FirstPerson'
import { Heightmap } from '../engine3d/heightmap'
import { GoalMarker, Hotspot } from '../engine3d/Hotspot'
import { Npc } from '../engine3d/Npc'
import { Ocean } from '../engine3d/Ocean'
import { SUN_DIR } from '../engine3d/sky'
import { collidersOf, type Spawn } from '../engine3d/spawn'
import { Spawns } from '../engine3d/Spawns'

type Mark = { position: readonly number[]; rotationY: number; role?: string; label?: string; order?: number }
const marks = MARKS as unknown as Record<string, Mark>
const slots = Object.entries(marks)
  .filter(([n]) => n.startsWith('Mark_Coc_'))
  .map(([, m]) => m)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  .slice(0, STAKES)
const slotOf = (n: number) => slots.find((s) => s.order === n)!

// Chánh đội trưởng đứng trước trại, phía bãi đổ bộ, để người chơi thấy ngay khi lên bờ
const CAPTAIN = (() => {
  const t = marks.Mark_Trai.position
  const sp = marks.Mark_Spawn.position
  const dx = sp[0] - t[0]
  const dz = sp[2] - t[2]
  const len = Math.hypot(dx, dz)
  return { x: t[0] + (dx / len) * 4, z: t[2] + (dz / len) * 4, ry: Math.atan2(dx, dz) }
})()

// Chỗ trồng cây: vòng quanh miếu, bỏ chỗ nào là nước (GDD 1B: trồng cây để tàu thuyền nhận ra đảo)
const TREE_SPOTS = (() => {
  const m = marks.Mark_Mieu?.position ?? [0, 0, 0]
  return Array.from({ length: TREES }, (_, i) => {
    const a = Math.PI * 0.25 + (i / TREES) * Math.PI * 2
    return { n: i + 1, x: m[0] + Math.cos(a) * 9, z: m[2] + Math.sin(a) * 9 }
  })
})()

const noteOf = (id: string) => {
  const e = NOTES[id]
  return {
    title: e.title,
    source: e.source,
    text: e.text,
    recorded: useCh1.getState().recorded.includes(id),
    onRecord: () => useCh1.getState().record(id),
  }
}

/** Vòng sáng vàng trên mặt đất, nhìn thấy từ xa, đánh dấu chỗ cần đóng cọc. */
function SlotRing({ position }: { position: readonly number[] }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.y = clock.elapsedTime * 0.8
    ref.current.position.y = position[1] + 0.05 + Math.sin(clock.elapsedTime * 2 + position[0]) * 0.03
  })
  return (
    <group ref={ref} position={[position[0], position[1], position[2]]}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.45, 0.6, 32]} />
        <meshBasicMaterial color="#ffd36b" transparent opacity={0.85} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** Cọc đang được đóng: nhô cao lúc đầu, mỗi nhát vồ lún xuống một đoạn. */
function DrivingStake() {
  const slot = useCh1((s) => s.hammerSlot)
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g || slot === null) return
    const target = slotOf(slot).position[1] + (1 - useCh1.getState().hammerDepth) * 0.9
    g.position.y = THREE.MathUtils.damp(g.position.y, target, 18, dt)
  })
  if (slot === null) return null
  const s = slotOf(slot)
  return <CocGo ref={ref} position={[s.position[0], s.position[1] + 0.9, s.position[2]]} rotation-y={s.rotationY} />
}

export function Ch1Island() {
  const raw = useLoader(THREE.FileLoader, '/maps/MapHoangSa1836.height.json') as string
  const heightmap = useMemo(() => new Heightmap(JSON.parse(raw)), [raw])
  const { ordered, inscribed, planted, overlay, recorded, trees } = useCh1(
    useShallow((s) => ({
      ordered: s.ordered,
      inscribed: s.inscribed,
      planted: s.planted,
      overlay: s.overlay,
      recorded: s.recorded,
      trees: s.trees,
    })),
  )
  const { showToast, openNote, setGoal, setTasks, setQuest } = useFp.getState()

  const hasMieu = recorded.includes('mieu')
  const hasBia = recorded.includes('bia')
  const allDone = ch1AllDone({ inscribed, planted, recorded, trees })
  const coreDone = ch1CoreDone({ inscribed, planted, recorded })

  // Danh sách việc và nhiệm vụ trên HUD
  useEffect(() => {
    setTasks([
      { label: 'Tới trại nhận lệnh', done: ordered },
      { label: 'Khắc chữ lên cọc mốc', done: inscribed },
      { label: 'Đóng cọc dọc bờ đông', done: planted.length === STAKES, progress: `${planted.length}/${STAKES}` },
      { label: 'Trồng cây quanh miếu', done: trees.length >= TREES, progress: `${trees.length}/${TREES}` },
      { label: 'Ghi chép miếu Hoàng Sa', done: hasMieu },
      { label: 'Ghi chép bia đá', done: hasBia },
      { label: 'Ra ghe bầu để về', done: false },
    ])
    setQuest(
      !ordered
        ? 'Tới trại gặp Chánh đội trưởng Phạm Hữu Nhật để nhận lệnh'
        : !inscribed
          ? 'Khắc dòng chữ lên cọc mốc'
          : allDone
            ? 'Xong việc rồi. Ra ghe bầu để trở về'
            : 'Đóng 10 cọc dọc bờ đông, trồng cây quanh miếu, ghi chép miếu và bia đá',
    )
  }, [ordered, inscribed, planted, trees, hasMieu, hasBia, allDone, setTasks, setQuest])
  useEffect(
    () => () => {
      setTasks(null)
      setQuest(null)
    },
    [setTasks, setQuest],
  )

  const stakeSpawns: Spawn[] = useMemo(
    () => planted.map((n) => ({ src: 'model:CocGo', p: slotOf(n).position, ry: slotOf(n).rotationY, s: 1, r: 0.25 })),
    [planted],
  )
  const treeSpots = useMemo(() => TREE_SPOTS.map((t) => ({ ...t, y: heightmap.sample(t.x, t.z) })).filter((t) => t.y > MAX_WADE + 0.3), [heightmap])
  const treeSpawns: Spawn[] = useMemo(
    () => treeSpots.filter((t) => trees.includes(t.n)).map((t) => ({ src: 'model:CayBangVuong', p: [t.x, t.y, t.z], ry: t.n, s: 4, r: 0.4 })),
    [treeSpots, trees],
  )
  const openTrees = useMemo(
    () => (ordered && trees.length < TREES ? treeSpots.filter((t) => !trees.includes(t.n)) : []),
    [ordered, trees, treeSpots],
  )
  const colliders = useMemo(
    () => [...collidersOf([...SPAWNS, ...stakeSpawns, ...treeSpawns]), { x: CAPTAIN.x, z: CAPTAIN.z, r: 0.35 }],
    [stakeSpawns, treeSpawns],
  )
  const captainY = heightmap.sample(CAPTAIN.x, CAPTAIN.z)
  const open = useMemo(() => slots.filter((s) => inscribed && !planted.includes(s.order!)), [inscribed, planted])

  const interactables: Interactable[] = useMemo(() => {
    const list: Interactable[] = open.map((s) => ({
      id: `coc:${s.order}`,
      label: `Đóng cọc số ${s.order}`,
      position: [s.position[0], s.position[1] + 0.7, s.position[2]],
    }))
    const add = (id: string, mark: string, label: string, reach: number) =>
      marks[mark] && list.push({ id, label, position: marks[mark].position, reach })
    if (ordered && inscribed) add('trai', 'Mark_Trai', 'Xem trại Đội Hoàng Sa', 6)
    else list.push({ id: 'trai', label: 'Nói chuyện với Chánh đội trưởng', position: [CAPTAIN.x, captainY + 1.6, CAPTAIN.z], reach: 3.5 })
    for (const t of openTrees) list.push({ id: `cay:${t.n}`, label: 'Trồng cây bàng vuông', position: [t.x, t.y + 0.6, t.z], reach: 2.5 })
    add('mieu', 'Mark_Mieu', 'Ghi chép miếu Hoàng Sa', 6)
    add('bia', 'Mark_Bia', 'Ghi chép bia đá', 3.5)
    add('ghebau', 'Mark_GheBau', 'Lên ghe bầu để về', 45)
    return list
  }, [open, openTrees, ordered, inscribed, captainY])

  const onInteract = useCallback(
    (id: string) => {
      const ch1 = useCh1.getState()
      if (ch1.overlay) return
      if (id.startsWith('coc:')) return ch1.startHammer(Number(id.slice(4)))
      if (id.startsWith('cay:')) {
        ch1.plantTree(Number(id.slice(4)))
        const left = TREES - useCh1.getState().trees.length
        return showToast(left ? `Cây đã bén đất. Còn ${left} chỗ trồng.` : 'Đủ cây quanh miếu. Thuyền bè sẽ nhận ra đảo từ xa.')
      }
      if (id === 'trai') {
        if (!ch1.ordered) return ch1.openOverlay('order')
        if (!ch1.inscribed) return ch1.openOverlay('inscription')
        return openNote(noteOf('trai'))
      }
      if (id === 'mieu' || id === 'bia') return openNote(noteOf(id))
      if (id === 'ghebau') {
        if (ch1.tryLeave() !== 'not-ready') return
        const left = [
          !ch1.ordered && 'nhận lệnh ở trại',
          ch1.ordered && !ch1.inscribed && 'khắc chữ lên cọc',
          ch1.inscribed && ch1.planted.length < STAKES && `đóng nốt ${STAKES - ch1.planted.length} cọc`,
          !hasMieu && 'ghi chép miếu',
          !hasBia && 'ghi chép bia đá',
        ].filter(Boolean)
        showToast(`Chưa về được. Còn phải ${left.join(', ')}.`)
      }
    },
    [hasMieu, hasBia, openNote, showToast],
  )

  // Bấm mặt đất (không phải kéo nhìn) để tự đi tới chỗ đó
  const onGroundClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (e.delta > 6 || useCh1.getState().overlay) return
      e.stopPropagation()
      const { x, z } = e.point
      if (heightmap.sample(x, z) <= MAX_WADE) {
        showToast('Nước sâu, không lội ra được. Bấm biểu tượng ghe bầu nếu muốn rời đảo.')
        return
      }
      setGoal({ x, z, stop: 0.2 })
      useFp.getState().dismissHint()
    },
    [heightmap, setGoal, showToast],
  )

  const lift = (m: Mark | undefined, dy: number) => (m ? [m.position[0], m.position[1] + dy, m.position[2]] : null)
  const mieu = lift(marks.Mark_Mieu, 2.2)
  const bia = lift(marks.Mark_Bia, 1.0)
  // Chưa nhận lệnh, chưa khắc chữ: biểu tượng nằm trên đầu Chánh đội trưởng; xong thì về trại
  const trai = ordered && inscribed ? lift(marks.Mark_Trai, 1.8) : [CAPTAIN.x, captainY + 2.3, CAPTAIN.z]
  const ghe = lift(marks.Mark_GheBau, 9)
  const showHotspots = !overlay

  return (
    <>
      <group onClick={onGroundClick}>
        <MapHoangSa1836 />
        <Spawns spawns={SPAWNS} />
        {stakeSpawns.length > 0 && <Spawns spawns={stakeSpawns} />}
        {treeSpawns.length > 0 && <Spawns spawns={treeSpawns} />}
      </group>
      <DrivingStake />
      <Npc position={[CAPTAIN.x, captainY, CAPTAIN.z]} rotationY={CAPTAIN.ry} />
      <Ocean heightmap={heightmap} sunDir={SUN_DIR} />
      {open.map((s) => (
        <group key={s.order}>
          <SlotRing position={s.position} />
          {showHotspots && (
            <Hotspot
              id={`coc:${s.order}`}
              icon="◆"
              label={`Cọc ${s.order}`}
              position={[s.position[0], s.position[1] + 1.4, s.position[2]]}
              stop={2.2}
              maxDistance={30}
              accent
            />
          )}
        </group>
      ))}
      {showHotspots &&
        openTrees.map((t) => (
          <Hotspot key={t.n} id={`cay:${t.n}`} icon="♣" label="Mầm cây" position={[t.x, t.y + 1.2, t.z]} stop={2} maxDistance={40} accent />
        ))}
      {showHotspots && (
        <>
          {trai && (
            <Hotspot
              id="trai"
              icon={ordered && inscribed ? '✎' : '!'}
              label={ordered && inscribed ? 'Trại Đội Hoàng Sa' : ordered ? 'Khắc chữ lên cọc' : 'Gặp Chánh đội trưởng'}
              position={trai}
              stop={ordered && inscribed ? 3 : 1.8}
              maxDistance={70}
              accent={!ordered || !inscribed}
            />
          )}
          {mieu && <Hotspot id="mieu" icon="✎" label="Miếu Hoàng Sa" position={mieu} stop={6.5} maxDistance={60} accent={!hasMieu} />}
          {bia && <Hotspot id="bia" icon="✎" label="Bia đá" position={bia} stop={1.8} maxDistance={25} accent={!hasBia} />}
          {ghe && (
            <Hotspot
              id="ghebau"
              icon="⚓"
              label={coreDone ? 'Lên ghe bầu, trở về' : 'Ghe bầu'}
              position={ghe}
              stop={40}
              maxDistance={90}
              accent={coreDone}
            />
          )}
        </>
      )}
      <GoalMarker groundAt={(x, z) => heightmap.sample(x, z)} />
      <FirstPerson
        heightmap={heightmap}
        colliders={colliders}
        start={marks.Mark_Spawn}
        interactables={interactables}
        onInteract={onInteract}
        frozen={!!overlay}
      />
    </>
  )
}
