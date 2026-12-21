// Hình học gốc của ba mẫu được duyệt. Dùng currentColor để giữ tương phản khi đổi nền.
const shapes = {
  tiep: { box: '0 0 32 32', drawing: <path d="M3 16h25m-9-9 9 9-9 9" /> },
  kim: {
    box: '0 0 48 48',
    drawing: (
      <>
        <circle cx="24" cy="24" r="18.5" />
        <circle cx="24" cy="24" r="15" strokeDasharray="1 4.9" />
        <path d="M24 1v7m0 32v7M1 24h7m32 0h7M8 8l4 4m24 24 4 4M8 40l4-4m24-24 4-4" />
        <path d="M39 9 28 28 9 39l11-19Z" fill="currentColor" fillOpacity=".15" />
        <path d="M39 9 24 24l-4-4Z M9 39l15-15 4 4Z" fill="currentColor" />
        <circle cx="24" cy="24" r="2.4" fill="currentColor" />
      </>
    ),
  },
  so: {
    box: '0 0 32 32',
    drawing: (
      <>
        <path d="M5 25V6q0-3 3-3h17v19H8q-3 0-3 3t3 3h18m-2-6v6M9 3v19m9-13 1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5ZM9 25h12" />
      </>
    ),
  },
  khoa: {
    box: '0 0 32 32',
    drawing: (
      <>
        <rect x="6" y="13" width="20" height="15" rx="2" />
        <path d="M10 13V9a6 6 0 0 1 12 0v4m-6 6v4" />
        <circle cx="16" cy="19.5" r="1.2" />
      </>
    ),
  },
  mo: {
    box: '0 0 32 32',
    drawing: (
      <>
        <rect x="6" y="13" width="20" height="15" rx="2" />
        <path d="M10 13V9a6 6 0 0 1 12 0m-11 11 3 3 7-7" />
      </>
    ),
  },
  cai: {
    box: '0 0 32 32',
    drawing: (
      <>
        <path d="M13 3h6l.8 3.5 2.6 1.6 3.5-.8 3 5.2-2.6 2.6v2.5l2.6 2.5-3 5.2-3.5-1-2.6 1.5L19 29h-6l-.8-3.3-2.6-1.5-3.5 1-3-5.2 2.6-2.5V15l-2.6-2.5 3-5.2 3.5.8 2.6-1.6Z" />
        <circle cx="16" cy="16" r="4.2" />
      </>
    ),
  },
  ma: {
    box: '0 0 32 32',
    drawing: (
      <>
        <path d="M3 7h26v6a3 3 0 1 0 0 6v6H3v-6a3 3 0 0 0 0-6Zm18 1v2m0 5v2m0 5v2M9 13h7m-7 6h5" />
      </>
    ),
  },
  gio: {
    box: '0 0 32 32',
    drawing: (
      <>
        <circle cx="16" cy="16" r="12" />
        <path d="M16 9v8l5 3" />
      </>
    ),
  },
  chuot: {
    box: '0 0 32 32',
    drawing: (
      <>
        <rect x="7" y="3" width="18" height="26" rx="9" />
        <path d="M16 3v10M7 13h18" />
      </>
    ),
  },
  nghe: {
    box: '0 0 32 32',
    drawing: (
      <>
        <path d="M4 22v-6a12 12 0 0 1 24 0v6" />
        <rect x="4" y="16" width="6" height="11" rx="2" />
        <rect x="22" y="16" width="6" height="11" rx="2" />
      </>
    ),
  },
  neo: {
    box: '0 0 32 32',
    drawing: (
      <>
        <circle cx="16" cy="6" r="3" />
        <path d="M16 9v19M9 13h14M4 17q1 9 12 11 11-2 12-11M2 22l2-5 5 2m14 0 5-2 2 5" />
      </>
    ),
  },
  giay: {
    box: '0 0 32 32',
    drawing: (
      <>
        <path d="M5 5a3 3 0 0 1 3-2h17a3 3 0 0 1 3 3v3h-5m0 14V6a3 3 0 0 1 2-3M5 5v18M3 23h16v2a3 3 0 0 0 6 0v-2h-6M3 23v2a3 3 0 0 0 3 3h16M11 9h7m-7 5h7" />
      </>
    ),
  },
  but: {
    box: '0 0 32 32',
    drawing: (
      <>
        <path d="m4 28 5-15 9-3 4 4-3 9ZM4 28l9-9m3-11 8 8m-6-6 7-7 4 4-7 7" />
        <circle cx="14" cy="18" r="1.4" />
      </>
    ),
  },
  song: {
    box: '0 0 160 38',
    drawing: (
      <>
        <path d="M0 33q14-11 30-7C49 29 65 3 93 4q20 1 22 14c-7-6-18-5-18 0 0 11 42-22 55 0-18-5-26 10-43 10S94 11 74 21L48 33M5 35c13-7 19-6 28-5C49 32 68 10 87 10m-20 21q14-13 28-3t37-1q14-8 26-3M2 19q17-9 33-4T70 7M12 21q8-2 20 0t28-7M95 9q6 0 10 2" />
      </>
    ),
  },
} as const
/** Biểu tượng trang trí đặt cạnh nhãn tiếng Việt của điều khiển. */
export function Icon({ name, size = 24 }: { name: keyof typeof shapes; size?: number }) {
  const { box, drawing } = shapes[name]
  return (
    <svg
      aria-hidden="true"
      className="ui-icon"
      width={size}
      height={size}
      viewBox={box}
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'song' ? 1.5 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawing}
    </svg>
  )
}
