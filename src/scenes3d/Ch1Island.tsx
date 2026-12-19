// Chương 1, hoạt động B "Dựng mốc Hoàng Sa" (GDD 4): cận cảnh 3/4 cồn cát Hoàng Sa năm 1836 (GDD 3, ADR-0002).
// Máy quay nhìn chéo cả đảo; người chơi nhấp thẳng vào vòng sáng / nhãn giấy, không đi bộ. Cai thuyền dẫn qua khung thoại.
//   1. Gặp Chánh đội trưởng ở trại: Cai thuyền giảng chỉ dụ (chapters/ch1/IslandPanels.tsx)
//   2. Đặt miếu, dựng bia đá: công trình nảy lên rồi mở trang ghi chép (ghi vào Sổ để mở Thẻ Di Sản, GDD 3)
//   3. Trồng cây quanh miếu
//   4. Khắc chữ lên cọc ở trại, rồi đóng 10 cọc dọc bờ đông trước khi nước dâng (mặt nước dâng dần thấy được)
//   5. Lên ghe bầu: tàu buôn ngoài khơi nhận ra đảo và tránh rạn; thiếu cây thì tàu lao vào rạn (GDD 1B)
// Các bảng 2D (khắc chữ, đóng cọc, hậu quả, rời đảo) nằm trong chapters/ch1/IslandPanels.tsx.
// Bản thử ?camera=tpp (GDD 14, ADR-0004): máy quay lướt xuống sau lưng nhân vật ở bãi đổ bộ, người chơi đi bộ tới
// từng vòng sáng (engine3d/thirdPerson). Cùng các vòng sáng, cùng ch1Store và bảng 2D; chỉ khác cách quay và đi lại.
import { useFrame, useLoader } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useShallow } from 'zustand/react/shallow'
import { NOTES, TREES } from '../content/ch1Island'
import { CocGo } from '../models/CocGo'
import { GheBau } from '../models/GheBau'
import { PaintedIsland } from './PaintedIsland'
import { MapHoangSa1836Marks as MARKS } from '../models/MapHoangSa1836.marks'
import { MapHoangSa1836Spawns as SPAWNS } from '../models/MapHoangSa1836.spawns'
import { CloseupCamera, type CloseupPose } from '../engine3d/closeup/CloseupCamera'
import { ClickSpot } from '../engine3d/closeup/ClickSpot'
import { PopIn } from '../engine3d/diorama/PopIn'
import { Heightmap } from '../engine3d/heightmap'
import { Npc } from '../engine3d/Npc'
import { Ocean } from '../engine3d/Ocean'
import { ANIME_SEA } from '../engine3d/oceanLooks'
import { SUN_DIR } from '../engine3d/sky'
import type { Spawn } from '../engine3d/spawn'
import { Spawns } from '../engine3d/Spawns'
import { thirdPersonFor } from '../systems/cameraMode'
import { ThirdPerson } from '../engine3d/thirdPerson/ThirdPerson'
import { STAKES, ch1AllDone, ch1CoreDone, useCh1, type Structure } from '../state/ch1Store'
import { useCloseup } from '../state/closeupStore'
import { sfx } from '../systems/sfx'
import { SandPuff, TreePlot } from './ch1IslandFx'

type Mark = { position: readonly number[]; rotationY: number; role?: string; label?: string; order?: number }
const marks = MARKS as unknown as Record<string, Mark>
const slots = Object.entries(marks)
  .filter(([n]) => n.startsWith('Mark_Coc_'))
  .map(([, m]) => m)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  .slice(0, STAKES)
const slotOf = (n: number) => slots.find((s) => s.order === n)!

/** Máy quay chính: nhìn chéo 3/4 từ phía đông nam, thấy cả trại, miếu, bờ đông và bãi đổ bộ */
const HOME: CloseupPose & { azimuth: number } = { target: [18, 1, 8], dist: 105, azimuth: 0.55 }
/** Đất khô (m): chỗ trồng cây phải cao hơn mức này */
const DRY = -0.15
/** Nước dâng tối đa trước khi rút (m): đủ liếm chân cọc ở bờ đông */
const TIDE_RISE = 0.9
/** Cảnh mẫu 1B (GDD 15): mặc định góc thứ ba, đi tự do trong khuôn viên đảo (W A S D / nhấp mặt đất); ?camera=34 về máy quay 3/4 cũ */
const TPP = thirdPersonFor('ch1.markers')

// Chánh đội trưởng đứng trước trại, phía bãi đổ bộ
const CAPTAIN = (() => {
  const t = marks.Mark_Trai.position
  const sp = marks.Mark_Spawn.position
  const dx = sp[0] - t[0]
  const dz = sp[2] - t[2]
  const len = Math.hypot(dx, dz)
  return { x: t[0] + (dx / len) * 4, z: t[2] + (dz / len) * 4, ry: Math.atan2(dx, dz) }
})()

/**
 * Chỗ trồng cây quanh miếu (GDD 1B: trồng cây để thuyền bè nhận ra đảo). Rải lệch tay ở hai bên hông và phía sau
 * miếu, chừa mặt tiền (+z, phía bình phong) và chỗ bia đá bên phải; tọa độ (dx, dz) tính từ chân miếu.
 */
const TREE_OFFSETS: readonly (readonly [number, number])[] = [
  [-7.4, -1.6],
  [-5.2, -7.8],
  [2.6, -8.9],
  [7.6, -4.6],
  [-8.6, 4.2],
  [8.4, 3.6],
]
// Vòng sáng cây và cọc nhỏ (0,5 / 0,35 m): ở góc thứ ba nhân vật đứng cách tâm bán kính + 0,6 m (walk.ts standPad),
// vừa tầm lưỡi cuốc / đầu vồ (~1 m trước mặt).
/** Mỗi nhát cuốc cách nhau (ms); trồng xong sau nhát cuối một chút */
const DIG = { swings: 3, gap: 620, settle: 700 } as const

/** Chỗ đứng lúc vào cảnh ở bản thử góc thứ ba: từ bãi đổ bộ đi vào 6 m về phía trại, để tảng đá ở mép bãi không che */
const TPP_START = (() => {
  const sp = marks.Mark_Spawn.position
  const dx = CAPTAIN.x - sp[0]
  const dz = CAPTAIN.z - sp[2]
  const len = Math.hypot(dx, dz) || 1
  const k = Math.min(6, len * 0.5) / len
  return [sp[0] + dx * k, sp[2] + dz * k] as const
})()

/** Miếu, bình phong, bia đá: không dựng sẵn, chỉ nảy lên khi người chơi đặt (GDD 1B) */
const STRUCTURE_SRC: Record<string, Structure> = { 'model:MieuHoangSa': 'mieu', 'model:BinhPhong': 'mieu', 'model:BiaDa': 'bia' }
const STRUCTURE_SPAWNS = (SPAWNS as unknown as Spawn[]).filter((s) => STRUCTURE_SRC[s.src])
const STRUCTURE_SPOT: Record<Structure, readonly number[]> = {
  mieu: STRUCTURE_SPAWNS.find((s) => s.src === 'model:MieuHoangSa')?.p ?? marks.Mark_Mieu.position,
  bia: STRUCTURE_SPAWNS.find((s) => s.src === 'model:BiaDa')?.p ?? marks.Mark_Bia.position,
}
const TREE_SPOTS = TREE_OFFSETS.map(([dx, dz], i) => ({ n: i + 1, x: STRUCTURE_SPOT.mieu[0] + dx, z: STRUCTURE_SPOT.mieu[2] + dz }))

/** Đặt ngoài component: Spawns dựng lại instancing khi tham chiếu đổi */
const ISLAND_SPAWNS = SPAWNS as unknown as Spawn[]
const isStructure = (x: Spawn) => !!STRUCTURE_SRC[x.src]
/** Phần của từng công trình, tọa độ tính quanh chân công trình (PopIn nảy quanh gốc) */
const STRUCTURE_PARTS: Record<Structure, Spawn[]> = Object.fromEntries(
  (['mieu', 'bia'] as const).map((id) => {
    const at = STRUCTURE_SPOT[id]
    const parts = STRUCTURE_SPAWNS.filter((x) => STRUCTURE_SRC[x.src] === id)
    return [id, parts.map((x) => ({ ...x, p: [x.p[0] - at[0], x.p[1] - at[1], x.p[2] - at[2]] }))]
  }),
) as unknown as Record<Structure, Spawn[]>

const noteOf = (id: string) => {
  const e = NOTES[id]
  return { title: e.title, source: e.source, text: e.text, recorded: useCh1.getState().recorded.includes(id), onRecord: () => useCh1.getState().record(id) }
}

/** Cọc chưa đóng nhô cao hơn lúc xong bấy nhiêu (m); mỗi nhát vồ lún xuống một phần */
const STAKE_RAISE = 0.6

/** Cọc đang được đóng: nhô cao lúc đầu, mỗi nhát vồ lún xuống một đoạn. */
function DrivingStake() {
  const slot = useCh1((s) => s.hammerSlot)
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g || slot === null) return
    const target = slotOf(slot).position[1] + (1 - useCh1.getState().hammerDepth) * STAKE_RAISE
    g.position.y = THREE.MathUtils.damp(g.position.y, target, 18, dt)
  })
  if (slot === null) return null
  const s = slotOf(slot)
  return (
    <>
      <CocGo ref={ref} position={[s.position[0], s.position[1] + STAKE_RAISE, s.position[2]]} rotation-y={s.rotationY} />
      <SandPuff at={s.position} source="kick" />
    </>
  )
}

/** Miếu (kèm bình phong) hoặc bia đá nảy lên tại chỗ khi được đặt */
function PlacedStructure({ id, show }: { id: Structure; show: boolean }) {
  const at = STRUCTURE_SPOT[id]
  return (
    <PopIn show={show} at={[at[0], at[2]]} y={at[1]} ripple={false}>
      <Spawns spawns={STRUCTURE_PARTS[id]} />
    </PopIn>
  )
}

/**
 * Tàu buôn ngoài khơi phía đông (GDD 1B, cột Phản hồi). Đủ cây và cọc: thấy đảo từ xa, bẻ lái tránh rạn.
 * Thiếu cây: lao thẳng vào, mắc cạn ở chỗ nước bắt đầu nông thì nghiêng hẳn đi.
 */
function MerchantShip({ mode, heightmap }: { mode: 'pass' | 'aground'; heightmap: Heightmap }) {
  const ref = useRef<THREE.Group>(null)
  const path = useMemo(() => {
    const start = new THREE.Vector3(175, 0, -55)
    if (mode === 'pass') return [start, new THREE.Vector3(105, 0, 5), new THREE.Vector3(150, 0, 85)]
    // Đi thẳng về phía đảo tới khi đáy nông hơn 1,5 m
    const goal = new THREE.Vector3(18, 0, 8)
    const p = start.clone()
    const step = goal.clone().sub(start).normalize()
    while (p.distanceTo(goal) > 5 && heightmap.sample(p.x, p.z) < -1.5) p.add(step)
    return [start, p]
  }, [mode, heightmap])
  const st = useRef({ seg: 0, t: 0, roll: 0 })
  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return
    const s = st.current
    const a = path[s.seg]
    const b = path[s.seg + 1]
    if (b) {
      s.t += (dt * 16) / a.distanceTo(b)
      if (s.t >= 1) {
        s.t = 0
        s.seg++
      }
    }
    const from = path[Math.min(s.seg, path.length - 1)]
    const to = path[Math.min(s.seg + 1, path.length - 1)]
    g.position.lerpVectors(from, to, b ? s.t : 1)
    if (from !== to) g.rotation.y = THREE.MathUtils.damp(g.rotation.y, Math.atan2(to.x - from.x, to.z - from.z) - Math.PI / 2, 2, dt)
    const stuck = mode === 'aground' && !b
    s.roll = THREE.MathUtils.damp(s.roll, stuck ? 0.32 : 0, 3, dt)
    g.rotation.z = s.roll + Math.sin(clock.elapsedTime * 1.3) * (stuck ? 0.005 : 0.03)
    g.position.y = stuck ? -0.6 : Math.sin(clock.elapsedTime * 1.1) * 0.15
  })
  return (
    <group ref={ref} position={path[0].toArray()}>
      <GheBau scale={1.4} />
    </group>
  )
}

export function Ch1Island() {
  const raw = useLoader(THREE.FileLoader, '/maps/MapHoangSa1836.height.json') as string
  const heightmap = useMemo(() => new Heightmap(JSON.parse(raw)), [raw])
  const s = useCh1(
    useShallow((x) => ({
      ordered: x.ordered,
      inscribed: x.inscribed,
      planted: x.planted,
      overlay: x.overlay,
      recorded: x.recorded,
      trees: x.trees,
      placed: x.placed,
      hammerSlot: x.hammerSlot,
      tide: x.tide,
    })),
  )
  const note = useCloseup((x) => x.note)
  const { ordered, inscribed, planted, overlay, recorded, trees, placed } = s
  const hasMieu = recorded.includes('mieu')
  const hasBia = recorded.includes('bia')
  const allDone = ch1AllDone(s)
  const coreDone = ch1CoreDone(s)

  // Danh sách việc và nhiệm vụ trên HUD, theo trình tự GDD 1B: chỉ dụ 1833 → miếu, bia, cây (1835) → cọc (1836)
  useEffect(() => {
    const { setTasks, setQuest } = useCloseup.getState()
    setTasks([
      { label: 'Nhận chỉ dụ ở trại', done: ordered },
      { label: 'Đặt miếu, ghi chép vào Sổ', done: hasMieu },
      { label: 'Dựng bia đá, ghi chép vào Sổ', done: hasBia },
      { label: 'Trồng cây quanh miếu', done: trees.length >= TREES, progress: `${trees.length}/${TREES}` },
      { label: 'Khắc chữ lên cọc mốc', done: inscribed },
      { label: 'Đóng cọc dọc bờ đông', done: planted.length === STAKES, progress: `${planted.length}/${STAKES}` },
      { label: 'Lên ghe bầu để về', done: false },
    ])
    // Dòng nhiệm vụ chỉ nói MỘT việc kế tiếp (đỡ rối); các việc khác vẫn làm được theo thứ tự tùy ý
    setQuest(
      !ordered
        ? 'Gặp Chánh đội trưởng ở trại để nhận chỉ dụ'
        : !hasMieu
          ? 'Đặt miếu ở vòng sáng giữa đảo'
          : !hasBia
            ? 'Dựng bia đá cạnh miếu'
            : trees.length < TREES
              ? `Trồng cây quanh miếu (${trees.length}/${TREES})`
              : !inscribed
                ? 'Về trại khắc chữ lên cọc mốc'
                : planted.length < STAKES
                  ? `Đóng cọc dọc bờ đông trước khi nước dâng (${planted.length}/${STAKES})`
                  : 'Xong việc rồi. Lên ghe bầu để trở về',
    )
  }, [ordered, inscribed, planted, trees, hasMieu, hasBia, allDone])
  useEffect(
    () => () => {
      useCloseup.getState().setTasks(null)
      useCloseup.getState().setQuest(null)
    },
    [],
  )

  const stakeSpawns: Spawn[] = useMemo(
    () => planted.map((n) => ({ src: 'model:CocGo', p: slotOf(n).position as number[], ry: slotOf(n).rotationY, s: 1, r: 0.25 })),
    [planted],
  )
  const treeSpots = useMemo(
    () =>
      TREE_SPOTS.map((t) => ({ ...t, y: heightmap.sample(t.x, t.z) }))
        .filter((t) => t.y > DRY)
        .slice(0, TREES),
    [heightmap],
  )
  // Đang bổ cuốc ở chỗ nào (chặn nhấp lặp); cây trồng trong lượt này thì mọc lên từ cây con
  const [digging, setDigging] = useState<number | null>(null)
  const diggingRef = useRef<number | null>(null)
  const [fresh, setFresh] = useState<number[]>([])
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      useCloseup.getState().setTool(null)
    },
    [],
  )
  // Cầm vồ suốt lúc đóng cọc; mỗi nhát nện (kick ở bảng đóng cọc) Walker vung xuống
  const hammering = s.hammerSlot !== null
  useEffect(() => {
    if (hammering) useCloseup.getState().setTool('vo')
    else if (diggingRef.current === null) useCloseup.getState().setTool(null)
  }, [hammering])
  const captainY = heightmap.sample(CAPTAIN.x, CAPTAIN.z)

  const act = useCallback((id: string) => {
    const ch1 = useCh1.getState()
    const ui = useCloseup.getState()
    if (ch1.overlay || ui.note) return
    ui.dismissHint()
    if (id === 'captain') return ch1.openOverlay('order')
    if (id === 'mieu' || id === 'bia') {
      if (!ch1.placed.includes(id)) ch1.place(id)
      // Đợi công trình nảy lên rồi mới mở trang ghi chép
      return setTimeout(() => useCloseup.getState().openNote(noteOf(id)), ch1.placed.includes(id) ? 0 : 900)
    }
    if (id === 'trai') return ch1.inscribed ? ui.openNote(noteOf('trai')) : ch1.openOverlay('inscription')
    if (id.startsWith('coc:')) return ch1.startHammer(Number(id.slice(4)))
    if (id.startsWith('cay:')) {
      // Bổ cuốc 3 nhát xới đất, rồi mới đặt cây con xuống (GDD 1B)
      const n = Number(id.slice(4))
      if (diggingRef.current !== null || ch1.trees.includes(n)) return
      diggingRef.current = n
      setDigging(n)
      ui.setTool('cuoc')
      const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms))
      for (let i = 0; i < DIG.swings; i++)
        later(i * DIG.gap, () => {
          useCloseup.getState().swing()
          later(380, () => sfx('thud'))
        })
      later((DIG.swings - 1) * DIG.gap + DIG.settle, () => {
        setFresh((f) => [...f, n])
        useCh1.getState().plantTree(n)
        sfx('pop')
        diggingRef.current = null
        setDigging(null)
        useCloseup.getState().setTool(null)
        const left = TREES - useCh1.getState().trees.length
        useCloseup.getState().showToast(left ? `Cây đã bén đất. Còn ${left} chỗ trồng.` : 'Đủ cây quanh miếu. Thuyền bè sẽ nhận ra đảo từ xa.')
      })
      return
    }
    if (id === 'ghebau') {
      if (ch1.tryLeave() !== 'not-ready') return
      const left = [
        !ch1.ordered && 'nhận chỉ dụ ở trại',
        !ch1.recorded.includes('mieu') && 'đặt và ghi chép miếu',
        !ch1.recorded.includes('bia') && 'dựng và ghi chép bia đá',
        !ch1.inscribed && 'khắc chữ lên cọc',
        ch1.planted.length < STAKES && `đóng nốt ${STAKES - ch1.planted.length} cọc`,
      ].filter(Boolean)
      ui.showToast(`Chưa về được. Còn phải ${left.join(', ')}.`)
    }
  }, [])

  // Máy quay tự lướt tới chỗ đang làm: cọc đang đóng, công trình đang ghi chép, tàu buôn ngoài khơi
  const shipMode = overlay === 'aground' ? 'aground' : overlay === 'leave' ? 'pass' : null
  const focus = useMemo<CloseupPose | null>(() => {
    if (s.hammerSlot !== null) {
      const p = slotOf(s.hammerSlot).position
      return { target: [p[0], p[1], p[2]], dist: 52 }
    }
    if (shipMode) return { target: [75, 0, 10], dist: 150 }
    if (overlay === 'inscription' || overlay === 'order') return { target: [CAPTAIN.x, captainY + 1, CAPTAIN.z], dist: 48 }
    if (note) {
      const at = note.title === NOTES.bia.title ? STRUCTURE_SPOT.bia : note.title === NOTES.mieu.title ? STRUCTURE_SPOT.mieu : null
      // Lệch tâm sang phải theo hướng nhìn chính: công trình nằm ở nửa trái, trang ghi chép ở nửa phải (CloseupHud)
      if (at) return { target: [at[0] + Math.cos(HOME.azimuth) * 16, at[1] + 2, at[2] - Math.sin(HOME.azimuth) * 16], dist: 62 }
    }
    return null
  }, [s.hammerSlot, shipMode, overlay, note, captainY])

  const busy = !!overlay || !!note || digging !== null
  const spot = (m: Mark | undefined) => (m ? m.position : null)
  const trai = spot(marks.Mark_Trai)
  const ghe = spot(marks.Mark_GheBau)

  return (
    <>
      {TPP ? (
        <ThirdPerson
          heightmap={heightmap}
          start={TPP_START}
          faceToward={[CAPTAIN.x, CAPTAIN.z]}
          intro={HOME}
          busy={busy}
          overview={shipMode ? { target: [75, 0, 10], dist: 150 } : null}
        >
          <PaintedIsland />
        </ThirdPerson>
      ) : (
        <PaintedIsland />
      )}
      <Spawns spawns={ISLAND_SPAWNS} exclude={isStructure} />
      <PlacedStructure id="mieu" show={placed.includes('mieu')} />
      <PlacedStructure id="bia" show={placed.includes('bia')} />
      {stakeSpawns.length > 0 && <Spawns spawns={stakeSpawns} />}
      {treeSpots.map((t) => (
        <TreePlot key={t.n} at={[t.x, t.y, t.z]} n={t.n} digging={digging === t.n} planted={trees.includes(t.n)} fresh={fresh.includes(t.n)} />
      ))}
      <DrivingStake />
      {/* Chánh đội trưởng: khăn chít đầu điều, đai vàng để nổi giữa đội */}
      <Npc position={[CAPTAIN.x, captainY, CAPTAIN.z]} rotationY={CAPTAIN.ry} lookAtPlayer={TPP} look={{ coat: '#283a66', hat: 'khan', khan: '#b8352a', belt: '#d9a23a' }} />
      <Ocean heightmap={heightmap} sunDir={SUN_DIR} level={s.tide * TIDE_RISE} look={ANIME_SEA} />
      {shipMode && <MerchantShip key={shipMode} mode={shipMode} heightmap={heightmap} />}

      {/* Chỗ nhấp được: việc đang chờ có viền vàng nhấp nháy (GDD 6) */}
      {!ordered && (
        <ClickSpot position={[CAPTAIN.x, captainY, CAPTAIN.z]} icon="!" label="Gặp Chánh đội trưởng, nhận chỉ dụ" onClick={() => act('captain')} accent radius={2.2} lift={4} hideLabel={busy} />
      )}
      {ordered &&
        (['mieu', 'bia'] as const).map((id) => {
          const at = STRUCTURE_SPOT[id]
          const isPlaced = placed.includes(id)
          const done = recorded.includes(id)
          const label = !isPlaced ? (id === 'mieu' ? 'Đặt miếu' : 'Dựng bia đá') : id === 'mieu' ? 'Miếu Hoàng Sa' : 'Bia đá'
          return (
            <ClickSpot
              key={id}
              position={at}
              icon={isPlaced ? '✎' : '▲'}
              label={label}
              onClick={() => act(id)}
              accent={!done}
              radius={id === 'mieu' ? 4.2 : 1.8}
              lift={id === 'mieu' ? 7 : 3.5}
              color={done ? '#f3ead6' : '#ffd36b'}
              hideLabel={busy}
            />
          )
        })}
      {ordered &&
        treeSpots
          .filter((t) => !trees.includes(t.n) && digging !== t.n)
          .map((t) => <ClickSpot key={t.n} position={[t.x, t.y, t.z]} icon="♣" label="Trồng cây" onClick={() => act(`cay:${t.n}`)} accent color="#8fdc7a" radius={0.5} hideLabel={busy} />)}
      {ordered && trai && (
        <ClickSpot
          position={[CAPTAIN.x, captainY, CAPTAIN.z]}
          icon="✎"
          label={inscribed ? 'Trại Đội Hoàng Sa' : 'Khắc chữ lên cọc'}
          onClick={() => act('trai')}
          accent={!inscribed}
          radius={2.2}
          lift={4}
          color={inscribed ? '#f3ead6' : '#ffd36b'}
          hideLabel={busy}
        />
      )}
      {inscribed &&
        slots
          .filter((x) => !planted.includes(x.order!) && x.order !== s.hammerSlot)
          .map((x) => (
            <ClickSpot
              key={x.order}
              position={x.position}
              icon="◆"
              label={`Cọc ${x.order}`}
              onClick={() => act(`coc:${x.order}`)}
              accent
              radius={0.35}
              lift={2.6}
              hideLabel={busy}
            />
          ))}
      {ghe && (
        <ClickSpot
          position={ghe}
          icon="⚓"
          label={coreDone ? 'Lên ghe bầu, trở về' : 'Ghe bầu'}
          onClick={() => act('ghebau')}
          accent={coreDone}
          radius={3}
          lift={8}
          color={coreDone ? '#ffd36b' : '#f3ead6'}
          hideLabel={busy}
        />
      )}
      {!TPP && <CloseupCamera home={HOME} focus={focus} />}
    </>
  )
}
