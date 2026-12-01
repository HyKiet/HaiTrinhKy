// Kịch bản dẫn truyện qua khung thoại chân dung (GDD 3 vòng lặp (4)), từ lúc vào game tới hết Chương 1.
// Dữ liệu, không logic. Mỗi lượt tối đa 40 từ (GDD 4 "Quy chuẩn văn phong"); content.test.ts đếm từ.
//
// TODO(su): toàn bộ câu trong file này là BẢN NHÁP do nhóm soạn, chờ duyệt văn phong trước buổi thực nghiệm.
// Không thêm dữ kiện lịch sử mới: con số, năm, tên chỉ nhắc lại những gì đã có trong content/scenes.ts, intro.ts,
// ch1Voyage.ts, ch1Island.ts.
//
// Người nói: Màn mở đầu là Thực tập sinh (chân dung theo avatar đã chọn) và Sổ Hải Trình (lời dẫn); Chương 1 là
// Cai thuyền (nhân vật hư cấu). Chân dung đang là tranh tạm SVG; artist thả file vào public/portraits/ là thay.
import type { ActivityDef } from '../contracts/activity'
import type { DialogueLine, SpeakerId } from '../contracts/dialogue'
import type { ActivityId, SceneId } from '../contracts/ids'
import { openingLine } from './dialogues'
import { sceneOfActivity } from './scenes'

/** Các màn đã dẫn truyện hoàn toàn bằng khung thoại (các màn khác vẫn hiện lời dẫn trong bảng hoạt động) */
export const NARRATED_SCENES: SceneId[] = ['intro', 'ch1']

export const isNarrated = (id: ActivityId) => NARRATED_SCENES.includes(sceneOfActivity(id))

/** Ai lộ vẻ lo lắng cạnh lời báo sai: Màn mở đầu là chính người chơi, Chương 1 là Cai thuyền */
const REACTOR: Partial<Record<SceneId, SpeakerId>> = { intro: 'intern', ch1: 'caiThuyen' }

/** Người phản ứng khi làm sai trong hoạt động; màn chưa dẫn truyện bằng khung thoại thì undefined */
export const reactor = (id: ActivityId): SpeakerId | undefined => REACTOR[sceneOfActivity(id)]

/** Lượt thoại của Cai thuyền theo từng chặng hải trình (chữ lấy từ content/ch1Voyage.ts LEGS) */
export const legLine = (text: string): DialogueLine => ({ speaker: 'caiThuyen', expr: 'calm', text })

/** Nói khi vừa mở trang Sổ của màn, trước lời dẫn của hoạt động đầu tiên */
export const SCENE_ENTRY: Partial<Record<SceneId, DialogueLine[]>> = {
  intro: [
    { speaker: 'intern', expr: 'worried', text: 'Ơ… tối om rồi? Máy quét đang chạy dở mà. Khoan, cây đèn pin để đâu nhỉ?' },
  ],
  ch1: [
    { speaker: 'intern', expr: 'worried', text: 'Chữ trong sổ nhòe đi… Mùi muối, tiếng sóng vỗ mạn. Mình đang đứng trên một con thuyền gỗ?' },
    { speaker: 'caiThuyen', expr: 'calm', text: 'Thủy thủ học việc mới đấy hả? Đứng ngẩn ra làm gì, lại đây.' },
  ],
}

/** Nói trước lời dẫn của hoạt động (phản ứng của người chơi khi cảnh vừa đổi) */
export const BEFORE_OPENING: Partial<Record<ActivityId, DialogueLine[]>> = {
  'intro.sandtable': [{ speaker: 'intern', expr: 'worried', text: 'Gì thế này… cả một vùng biển đang dâng lên giữa phòng lưu trữ?' }],
}

/** Nói sau lời dẫn của hoạt động: chỉ cách làm, để bảng hoạt động chỉ còn thao tác */
export const AFTER_OPENING: Partial<Record<ActivityId, DialogueLine[]>> = {
  'intro.flashlight': [{ speaker: 'intern', expr: 'calm', text: 'Rê đèn chậm thôi, dừng trên mặt kính một nhịp cho con số kịp hiện.' }],
  'ch1.reef': [{ speaker: 'caiThuyen', expr: 'calm', text: 'Rê chuột dọc vành san hô, chỗ nào sáng vòng vàng thì nhấp để thả dây. Chấm trượt cũng không sao, chấm chuẩn thì bản đồ đẹp hơn.' }],
}

/** Lời dẫn trọn vẹn khi bắt đầu một hoạt động: lời vào màn (nếu là hoạt động đầu), phản ứng, lời dẫn, cách làm */
export function activityBeat(def: Pick<ActivityDef, 'id' | 'line'>, firstOfScene: boolean): DialogueLine[] {
  const opening = openingLine(def)
  return [
    ...(firstOfScene ? (SCENE_ENTRY[sceneOfActivity(def.id)] ?? []) : []),
    ...(BEFORE_OPENING[def.id] ?? []),
    ...(opening ? [opening] : []),
    ...(AFTER_OPENING[def.id] ?? []),
  ]
}

/** Lời ở các mốc giữa hoạt động */
export const BEATS = {
  /** Soi đèn pin: tìm thấy từng con số (theo mã tủ kính trong content/intro.ts) */
  flashlightFound: {
    coc: { speaker: 'intern', expr: 'calm', text: 'Mười. Mười cọc gỗ khắc chữ trên đảo Hoàng Sa, năm 1836. Ai lại đi cắm cọc giữa biển nhỉ?' },
    tram: { speaker: 'intern', expr: 'calm', text: '48860. Biển tên một trạm khí tượng, mà lại nằm trên tận đảo Hoàng Sa.' },
    'ban-do': { speaker: 'intern', expr: 'calm', text: '1838. Năm tấm Đại Nam Nhất Thống Toàn Đồ được hoàn thành.' },
  } as Record<string, DialogueLine>,
  flashlightDone: [
    { speaker: 'intern', expr: 'proud', text: 'Đủ ba con số rồi. Chiếc la bàn đồng trên bàn nghiên cứu có ba khe, chắc là để dành cho chúng.' },
  ] as DialogueLine[],
  sandtableDone: [
    { speaker: 'intern', expr: 'proud', text: 'Hoàng Sa ở phía bắc, Trường Sa trải rộng phía nam. Còn ba ô "?" trên bìa sổ vẫn đang khóa…' },
    { speaker: 'narrator', text: 'Trang đầu tiên của Sổ Hải Trình khẽ lật. Nét mực của một người thủy thủ hiện dần lên.' },
  ] as DialogueLine[],
  /** 1A: ghép xong hải đồ, chuẩn bị ra khơi */
  mapDone: [{ speaker: 'caiThuyen', expr: 'proud', text: 'Phải, Bãi Cát Vàng nằm ngoài khơi, xa bờ nhất. Nhớ lấy. Giờ thì nhổ neo.' }] as DialogueLine[],
  recordsIntro: [
    { speaker: 'caiThuyen', expr: 'calm', text: 'Tới Bãi Cát Vàng rồi. Trong rương của ta có hai trang ghi chép của người phương Tây. Xếp xem trang nào viết trước.' },
  ] as DialogueLine[],
  recordsDone: [{ speaker: 'caiThuyen', expr: 'proud', text: 'Đúng thứ tự rồi. Cất vào rương, trên đảo còn bao việc đang chờ.' }] as DialogueLine[],
  /** Bảng tự chọn thứ tự hoạt động (GDD 3: Chương 1 cho chọn B hoặc C trước) */
  pick: {
    ch1: [
      { speaker: 'caiThuyen', expr: 'calm', text: 'Hai việc đang chờ: dựng mốc trên đảo Hoàng Sa, hoặc theo đoàn đo rạn Trường Sa. Ngươi chọn việc nào trước?' },
    ],
  } as Partial<Record<SceneId, DialogueLine[]>>,
  reefDone: [{ speaker: 'caiThuyen', expr: 'proud', text: 'Đường viền rạn khép lại rồi. Tấm bản đồ sau này sẽ có thêm một nét chuẩn.' }] as DialogueLine[],
  /** 1B: xong mọi việc trên đảo */
  islandDone: [{ speaker: 'caiThuyen', expr: 'proud', text: 'Cọc đã cắm, cây đã bén đất. Ra ghe bầu thôi, nước sắp lên rồi.' }] as DialogueLine[],
  map1838Done: [
    { speaker: 'caiThuyen', expr: 'proud', text: 'Hoàng Sa, Vạn Lý Trường Sa. Hai cái tên ngoài biển giờ đã nằm trên tấm bản đồ của cả nước.' },
    { speaker: 'intern', expr: 'proud', text: 'Trên bìa sổ, số 10 và 1838 đang sáng dần lên. Trang đầu tiên sắp được viết tiếp.' },
  ] as DialogueLine[],
}
