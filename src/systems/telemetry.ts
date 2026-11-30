// Log thực nghiệm (GDD 8 "Dữ liệu game tự ghi", "Cấu trúc bảng telemetry_logs").
// - Mỗi sự kiện là một dòng telemetry_logs có uuid sinh tại máy: gửi lại sau khi mạng chập chờn cũng không trùng
//   (upsert ... ignoreDuplicates = ON CONFLICT DO NOTHING).
// - Mất mạng: log giữ tạm trong localStorage và tự gửi lại khi có mạng (GDD 8).
// - Không ghi tên, email, IP (GDD 8, 9). Chỉ chapters/ và state/ gọi track(); UI mini-game thì không.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { TelemetryEventName, TelemetryPayloads, TelemetryRow } from '../contracts/events'
import type { ActivityId } from '../contracts/ids'
import { SESSION } from './session'

export const QUEUE_KEY = 'htk-telemetry-queue'
const BATCH = 50
const TABLE = 'telemetry_logs'

type QueueStore = Pick<Storage, 'getItem' | 'setItem'>

const uuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
      })

export const SESSION_ID = uuid()

/** Dựng một dòng log. Tách riêng để test. */
export function buildRow<E extends TelemetryEventName>(
  event: E,
  payload: TelemetryPayloads[E],
  activityId: ActivityId | null,
  sessionCode: string,
  sessionId: string,
  now = new Date(),
): TelemetryRow {
  return {
    id: uuid(),
    session_code: sessionCode,
    event_name: event,
    activity_id: activityId,
    payload: payload as Record<string, unknown>,
    client_timestamp: now.toISOString(),
    synced: false,
    session_id: sessionId,
  }
}

/** Hàng đợi log: giữ trong bộ nhớ, ghi xuống localStorage định kỳ và khi trang bị ẩn. */
export class TelemetryQueue {
  private rows: TelemetryRow[]
  private store: QueueStore | null
  constructor(store: QueueStore | null) {
    this.store = store
    this.rows = store ? (JSON.parse(store.getItem(QUEUE_KEY) ?? '[]') as TelemetryRow[]) : []
  }
  push(row: TelemetryRow) {
    this.rows.push(row)
  }
  peek(n = BATCH) {
    return this.rows.slice(0, n)
  }
  /** Bỏ các dòng đã gửi xong (theo id, phòng khi có dòng mới được thêm trong lúc gửi). */
  drop(ids: Set<string>) {
    this.rows = this.rows.filter((r) => !ids.has(r.id))
    this.save()
  }
  get size() {
    return this.rows.length
  }
  save() {
    this.store?.setItem(QUEUE_KEY, JSON.stringify(this.rows))
  }
}

const hasWindow = typeof window !== 'undefined' && typeof localStorage !== 'undefined'
export const queue = new TelemetryQueue(hasWindow ? localStorage : null)

let client: SupabaseClient | null = null
const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined
if (url && key)
  client = createClient(url, key, {
    auth: { persistSession: false },
    // keepalive: lô cuối vẫn gửi được khi người chơi đóng tab
    global: { fetch: (input, init) => fetch(input, { ...init, keepalive: true }) },
  })

/** Ghi một sự kiện. activityId lưu vào cột activity_id (null với sự kiện của cả phiên). */
export function track<E extends TelemetryEventName>(event: E, payload: TelemetryPayloads[E], activityId: ActivityId | null = null) {
  const row = buildRow(event, payload, activityId, SESSION.logCode, SESSION_ID)
  if (import.meta.env?.DEV) console.debug('[log]', event, activityId ?? '', payload)
  queue.push(row)
}

let flushing = false
/** Gửi một lô lên Supabase. Không có khóa Supabase (.env.local) thì log chỉ nằm trong máy. */
export async function flush(): Promise<boolean> {
  queue.save()
  if (!client || flushing || !queue.size) return queue.size === 0
  flushing = true
  try {
    const batch = queue.peek().map((r) => ({ ...r, synced: true }))
    const { error } = await client.from(TABLE).upsert(batch, { onConflict: 'id', ignoreDuplicates: true })
    if (!error) queue.drop(new Set(batch.map((r) => r.id)))
    return !error && queue.size === 0
  } catch {
    return false
  } finally {
    flushing = false
  }
}

/** Gửi cho tới khi hết hàng đợi hoặc lỗi. Màn kết chờ hàm này trước khi mời làm post-test. */
export async function flushAll(): Promise<boolean> {
  for (let i = 0; i < 40 && queue.size; i++) if (!(await flush())) return queue.size === 0
  return queue.size === 0
}

export const pendingLogs = () => queue.size
export const telemetryConfigured = () => client !== null

/** Chuỗi GPU, để biết máy lab có đang vẽ bằng CPU (SwiftShader, llvmpipe) hay không. */
export function gpuName(): string {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    return (ext && gl ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'unknown').slice(0, 120)
  } catch {
    return 'unknown'
  }
}

export function sessionInfo(flags: { isRelaxedMode: boolean; isExperimentMode: boolean }) {
  return {
    device: navigator.platform || 'unknown',
    browser: navigator.userAgent.slice(0, 200),
    gpu: gpuName(),
    screen: `${screen.width}x${screen.height}@${devicePixelRatio}`,
    ...flags,
  }
}

/** Bắt đầu phiên: gửi định kỳ, gửi khi có mạng lại, gửi lô cuối khi trang bị ẩn. */
export function startTelemetry(flags: () => { isRelaxedMode: boolean; isExperimentMode: boolean }) {
  if (!hasWindow) return
  track('session_start', sessionInfo(flags()))
  setInterval(() => void flush(), 5000)
  addEventListener('online', () => void flush())
  addEventListener('pagehide', () => {
    track('session_end', { ...sessionInfo(flags()), reason: 'pagehide' })
    void flush()
  })
  addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && void flush())
}
