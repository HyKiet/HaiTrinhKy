// Tranh theo vai và biểu cảm, SVG dự phòng nếu không tải được tệp (GDD 7).
import { useState } from 'react'
import type { Expression, SpeakerId } from '../../contracts/dialogue'
import { avatarDef, characterDef, NARRATOR, type AvatarId, type AvatarLook } from '../../content/characters'
import { useGame } from '../../state/gameStore'
import { useSettings } from '../../state/settingsStore'
import { useProfile } from '../../state/profileStore'

const INK = '#2b2620'
const PAPER = '#f3ead6'
/** Ảnh đã thử tải mà không có: không thử lại trong phiên chơi (đỡ yêu cầu 404 lặp lại) */
const missing = new Set<string>()

const SIZE = {
  sm: 'h-16 w-14',
  md: 'h-28 w-24',
  lg: 'h-36 w-32',
} as const

function portraitUrl(speaker: SpeakerId, expr: Expression, bust: boolean, avatar?: AvatarId) {
  const who = speaker === 'intern' && avatar ? `intern-${avatar}` : speaker.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
  return `${import.meta.env.BASE_URL}ui/${bust ? 'ban-than' : 'chan-dung'}/${who}-${expr}.webp`
}

/**
 * Chân dung của một người nói. Biểu cảm nhân vật không có tranh thì rơi về `calm`.
 * `narrator` (lời dẫn của Sổ Hải Trình) vẽ cuốn sổ bìa xanh.
 */
export function Portrait({
  speaker,
  expr = 'calm',
  size = 'lg',
  flip,
  avatar,
}: {
  speaker: SpeakerId
  expr?: Expression
  size?: keyof typeof SIZE
  /** Lật ngang (nhân vật đứng bên phải nhìn sang trái) */
  flip?: boolean
  /** Thực tập sinh: vẽ theo avatar này thay vì avatar người chơi đã chọn (ô chọn avatar ở màn vào game) */
  avatar?: AvatarId
}) {
  const chosen = useProfile((s) => s.avatar)
  const base = speaker === 'narrator' ? NARRATOR : characterDef(speaker)
  const av = speaker === 'intern' ? avatarDef(avatar ?? chosen) : null
  const c = base && av ? { ...base, accent: av.accent } : base
  const face = c && c.expressions.includes(expr) ? expr : 'calm'
  const compass = useGame((s) => s.currentActivity === 'intro.compass')
  const title = useSettings((s) => s.titleOpen)
  const bust = speaker !== 'narrator' && (title || !compass)
  const looksLeft = speaker === 'phanBien' || speaker === 'intern'
  const mirror = bust && looksLeft ? !flip : flip
  const url = portraitUrl(speaker, face, bust, av?.id)
  const [, setFailed] = useState(0)
  if (!c) return null
  const frame = `ui-portrait ${SIZE[size]} shrink-0 overflow-hidden rounded-full border-2 bg-giay shadow-md`
  if (!missing.has(url))
    return (
      <img
        src={url}
        alt={`${c.name}`}
        className={`${frame} object-cover ${bust ? 'portrait-bust' : ''}`}
        style={{ borderColor: c.accent, transform: mirror ? 'scaleX(-1)' : undefined }}
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => {
          missing.add(url)
          setFailed((n) => n + 1)
        }}
      />
    )
  return (
    <div className={frame} style={{ borderColor: c.accent }} role="img" aria-label={`${c.name} (chân dung tạm)`}>
      <svg viewBox="0 0 120 140" className="h-full w-full" style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden>
        {speaker === 'narrator' ? <BookEmblem /> : <PlaceholderBust speaker={speaker} expr={face} accent={c.accent} look={av?.look} />}
      </svg>
    </div>
  )
}

const BROWS: Record<Expression, string> = {
  calm: 'M47 54 L56 54 M64 54 L73 54',
  worried: 'M47 54 L56 50 M64 50 L73 54',
  proud: 'M47 53 Q51 49 56 52 M64 52 Q69 49 73 53',
  flustered: 'M47 51 L56 55 M64 56 L73 50',
}
const MOUTH: Record<Expression, string> = {
  calm: 'M54 76 Q60 78 66 76',
  worried: 'M54 78 Q60 73 66 78',
  proud: 'M52 74 Q60 82 68 74',
  flustered: 'M53 77 Q56 74 59 77 Q62 80 65 77 Q67 75 68 76',
}

/** Sổ Hải Trình: bìa da, la bàn đồng và ba ô số khóa (giống bìa ở màn hình vào game) */
function BookEmblem() {
  const stroke = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const }
  return (
    <>
      <ellipse cx={60} cy={72} rx={54} ry={60} fill="#c08a2e" opacity={0.16} />
      <path d="M26 22 L92 18 Q98 18 98 24 L98 120 Q98 126 92 126 L26 124 Z" fill="#6b4426" {...stroke} />
      <path d="M26 22 L26 124 L18 120 L18 26 Z" fill="#4a2e18" {...stroke} />
      <rect x={32} y={27} width={60} height={92} rx={3} fill="none" stroke="#d9b56a" strokeWidth={1.4} opacity={0.8} />
      <circle cx={62} cy={62} r={17} fill="#3a2414" stroke="#d9b56a" strokeWidth={2.2} />
      <path d="M62 49 L66 62 L62 75 L58 62 Z" fill="#d9b56a" />
      <path d="M62 49 L66 62 L58 62 Z" fill="#b23a2b" />
      {[42, 56, 70].map((x) => (
        <rect key={x} x={x} y={92} width={11} height={11} rx={1.5} fill="none" stroke="#d9b56a" strokeWidth={1.4} />
      ))}
    </>
  )
}

/** Chân dung tạm, thay bằng tranh của artist sau (GDD 10 "Bộ chân dung NPC 2D biểu cảm"). */
function PlaceholderBust({ speaker, expr, accent, look }: { speaker: SpeakerId; expr: Expression; accent: string; look?: AvatarLook }) {
  const stroke = { stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <>
      {/* Mảng màu nước loang */}
      <ellipse cx={58} cy={80} rx={54} ry={58} fill={accent} opacity={0.16} />
      <ellipse cx={68} cy={70} rx={40} ry={44} fill={accent} opacity={0.12} />
      {/* Vai, áo */}
      <path d="M12 142 C14 110 34 97 60 97 C86 97 106 110 108 142 Z" fill={accent} fillOpacity={0.6} {...stroke} />
      <path d="M52 86 L52 99 Q60 104 68 99 L68 86" fill={PAPER} {...stroke} />
      {/* Đầu */}
      <ellipse cx={60} cy={63} rx={21} ry={25} fill={PAPER} {...stroke} />
      <Headwear speaker={speaker} accent={accent} stroke={stroke} look={look} />
      {/* Mắt */}
      {expr === 'proud' ? (
        <path d="M49 64 Q52 61 55 64 M65 64 Q68 61 71 64" fill="none" {...stroke} strokeWidth={2} />
      ) : (
        <>
          <circle cx={52} cy={64} r={2.2} fill={INK} />
          <circle cx={68} cy={64} r={2.2} fill={INK} />
        </>
      )}
      {(speaker === 'chuyenVien' || look === 'glasses') && (
        <path
          d="M45 64 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M61 64 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M59 63 L61 63"
          fill="none"
          {...stroke}
          strokeWidth={1.6}
        />
      )}
      <path d={BROWS[expr]} fill="none" {...stroke} strokeWidth={2.2} />
      <path d={MOUTH[expr]} fill="none" {...stroke} strokeWidth={2.2} />
      {expr === 'worried' && <path d="M82 50 Q86 57 82 60 Q78 57 82 50 Z" fill="#8fc3e6" stroke={INK} strokeWidth={1.2} />}
      {(expr === 'flustered' || expr === 'proud') && (
        <path
          d="M44 71 L48 69 M46 73 L50 71 M70 71 L74 69 M72 73 L76 71"
          stroke="#b23a2b"
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.7}
        />
      )}
    </>
  )
}

/** Dấu hiệu riêng từng người cho dễ nhận ra khi chưa có tranh: nón lá, mũ kỹ thuật, tóc, mũ khảo sát, tai nghe, cà vạt. */
function Headwear({
  speaker,
  accent,
  stroke,
  look,
}: {
  speaker: SpeakerId
  accent: string
  stroke: Record<string, unknown>
  look?: AvatarLook
}) {
  if (speaker === 'intern' && look) return <InternHair look={look} accent={accent} stroke={stroke} />
  switch (speaker) {
    case 'caiThuyen':
      return (
        <>
          <path d="M20 50 L60 20 L100 50 Q60 56 20 50 Z" fill="#d9c08a" {...stroke} />
          <path d="M40 46 L60 24 M80 46 L60 24" stroke={INK} strokeWidth={1} opacity={0.5} />
        </>
      )
    case 'kyThuatVien':
      return (
        <>
          <path d="M38 50 Q40 30 60 30 Q80 30 82 50 Z" fill={accent} {...stroke} />
          <path d="M36 50 L86 50" {...stroke} />
        </>
      )
    case 'chuyenVien':
      return <path d="M39 57 Q40 34 60 34 Q80 34 81 57 Q72 45 60 45 Q47 45 39 57 Z" fill={INK} />
    case 'khaoSatVien':
      return (
        <>
          <path d="M39 56 Q40 36 60 36 Q80 36 81 56 Q70 47 60 47 Q49 47 39 56 Z" fill={INK} />
          <path d="M40 46 Q60 28 80 46 Z" fill={accent} {...stroke} />
          <path d="M78 46 L98 49" {...stroke} />
        </>
      )
    case 'intern':
      return (
        <>
          <path d="M39 58 Q38 35 60 35 Q82 35 81 58 Q76 46 66 44 Q58 50 48 46 Q42 50 39 58 Z" fill={INK} />
          <path d="M37 62 Q37 30 60 30 Q83 30 83 62" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" />
          <rect x={32} y={58} width={9} height={14} rx={3} fill={accent} stroke={INK} strokeWidth={1.5} />
          <rect x={79} y={58} width={9} height={14} rx={3} fill={accent} stroke={INK} strokeWidth={1.5} />
        </>
      )
    case 'phanBien':
      return (
        <>
          <path d="M39 56 Q41 35 62 36 Q80 37 81 56 Q76 44 56 44 Q46 46 39 56 Z" fill={INK} />
          <path d="M57 101 L63 101 L62 122 L60 126 L58 122 Z" fill="#7d2219" {...stroke} strokeWidth={1.5} />
        </>
      )
    default:
      return null
  }
}

/** Ba kiểu avatar thực tập sinh (content/characters.ts AVATARS) */
function InternHair({ look, accent }: { look: AvatarLook; accent: string; stroke?: Record<string, unknown> }) {
  const hair = 'M39 58 Q38 35 60 35 Q82 35 81 58 Q76 46 66 44 Q58 50 48 46 Q42 50 39 58 Z'
  switch (look) {
    case 'short':
      return (
        <>
          <path d={hair} fill={INK} />
          <path d="M37 62 Q37 30 60 30 Q83 30 83 62" fill="none" stroke={accent} strokeWidth={5} strokeLinecap="round" />
          <rect x={32} y={58} width={9} height={14} rx={3} fill={accent} stroke={INK} strokeWidth={1.5} />
          <rect x={79} y={58} width={9} height={14} rx={3} fill={accent} stroke={INK} strokeWidth={1.5} />
        </>
      )
    case 'tied':
      return (
        <>
          <path d="M39 60 Q37 34 60 34 Q83 34 81 60 Q78 44 60 42 Q44 44 39 60 Z" fill={INK} />
          <path d="M70 30 Q86 20 92 36 Q86 34 80 40 Z" fill={INK} />
          <circle cx={74} cy={33} r={3} fill={accent} stroke={INK} strokeWidth={1.2} />
        </>
      )
    case 'glasses':
      return <path d="M39 60 Q36 32 60 32 Q84 32 81 60 Q80 48 72 44 Q62 52 48 46 Q41 50 39 60 Z" fill={INK} />
  }
}
