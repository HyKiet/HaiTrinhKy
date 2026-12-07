// Kịch bản dẫn truyện qua khung thoại chân dung (GDD 3 vòng lặp (4)), từ lúc vào game tới hết Chương 4.
// Dữ liệu, không logic. Mỗi lượt tối đa 40 từ (GDD 4 "Quy chuẩn văn phong"); content.test.ts đếm từ.
//
// TODO(su): toàn bộ câu trong file này là BẢN NHÁP do nhóm soạn, chờ duyệt văn phong trước buổi thực nghiệm.
// Không thêm dữ kiện lịch sử mới: con số, năm, tên chỉ nhắc lại những gì đã có trong content/scenes.ts, intro.ts,
// ch1Voyage.ts, ch1Island.ts, ch2.ts, ch3.ts, ch4.ts.
//
// Người nói: Màn mở đầu là Thực tập sinh (chân dung theo avatar đã chọn) và Sổ Hải Trình (lời dẫn); Chương 1 là
// Cai thuyền, Chương 2 Kỹ thuật viên, Chương 3 Chuyên viên văn khố, Chương 4 Khảo sát viên trẻ (đều hư cấu; GDD 4).
// Đầu mỗi chương, Thực tập sinh lên tiếng trước khi bước vào ký ức. Chân dung đang là tranh tạm SVG; artist thả file
// vào public/portraits/ là thay.
import type { ActivityDef } from '../contracts/activity'
import type { DialogueLine, SpeakerId } from '../contracts/dialogue'
import type { ActivityId, SceneId } from '../contracts/ids'
import { openingLine } from './dialogues'
import { sceneOfActivity } from './scenes'

/** Các màn đã dẫn truyện hoàn toàn bằng khung thoại (các màn khác vẫn hiện lời dẫn trong bảng hoạt động) */
export const NARRATED_SCENES: SceneId[] = ['intro', 'ch1', 'ch2', 'ch3', 'ch4']

export const isNarrated = (id: ActivityId) => NARRATED_SCENES.includes(sceneOfActivity(id))

/** Ai lộ vẻ lo lắng cạnh lời báo sai: Màn mở đầu là chính người chơi, các chương là NPC dẫn chuyện của chương */
const REACTOR: Partial<Record<SceneId, SpeakerId>> = {
  intro: 'intern',
  ch1: 'caiThuyen',
  ch2: 'kyThuatVien',
  ch3: 'chuyenVien',
  ch4: 'khaoSatVien',
}

/**
 * Đoạn phim có phụ đề kể lại đúng nội dung lời dẫn (ui/activity/Captions): không đọc lời dẫn trước phim để khỏi nói
 * hai lần. Bản tin 4A vẫn có lời dẫn vì lời dẫn tả khung cảnh, phụ đề mới nêu mốc.
 */
export const CAPTION_ONLY: ActivityId[] = ['ch2.handover', 'ch3.april1975']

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
  ch2: [
    { speaker: 'intern', expr: 'worried', text: 'Trang sổ lật sang một nét chữ khác, đều như máy chữ. Tiếng gió rít qua khe cửa sắt… Mình đang ở trên đảo Hoàng Sa?' },
    { speaker: 'kyThuatVien', expr: 'calm', text: 'Người mới ra đảo đấy à? Ở đây sắp có hải đăng, bia chủ quyền và trạm khí tượng. Giấy tờ phải đâu ra đấy trước đã.' },
  ],
  ch3: [
    { speaker: 'intern', expr: 'worried', text: 'Mùi giấy cũ, tiếng máy đánh chữ lạch cạch. Cái hộp chống nước kia… chẳng phải mình vừa đóng nắp nó ở trạm 48860?' },
    { speaker: 'chuyenVien', expr: 'calm', text: 'Hộp hồ sơ từ trạm 48860 đã về văn khố. Từ nay giấy tờ nào ra đảo cũng phải qua bàn này. Ngồi xuống, đêm nay còn dài.' },
  ],
  ch4: [
    { speaker: 'intern', expr: 'calm', text: 'Trang cuối của sổ ghi năm 2026, đúng năm của mình. Vậy người viết trang này là ai?' },
    { speaker: 'khaoSatVien', expr: 'calm', text: 'Chào đồng nghiệp! Trước khi ra khơi, nghe lại bản tin cũ một chút. Luật biển mình dùng hôm nay bắt đầu từ năm 1982 đấy.' },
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
  'ch2.station': [{ speaker: 'kyThuatVien', expr: 'calm', text: 'Kéo từng tờ giấy vào đúng mốc năm trên bảng ghim. Ghim đúng tờ nào, công trình của tờ đó mọc lên trên sa bàn.' }],
  'ch2.storm': [
    { speaker: 'kyThuatVien', expr: 'worried', text: 'Bấm Quay máy khi kim nằm trong vùng xanh để giữ điện. Đọc tin của từng tàu, tra bảng mã cấp gió và hướng gió, rồi bấm đúng mã để phát.' },
  ],
  'ch2.archiveBox': [{ speaker: 'kyThuatVien', expr: 'calm', text: 'Bấm một món rồi bấm ô trống trong hộp, món dài chiếm hai ô. Xếp xong thì đóng nắp, không mở lại được nữa đâu.' }],
  'ch3.conveyor': [
    { speaker: 'chuyenVien', expr: 'calm', text: 'Rê kính lúp lên dòng chữ nhỏ, đối chiếu bảng luật bên trái rồi đóng dấu DUYỆT hoặc LOẠI. Dấu khô mực thì chấm vào lọ mực.' },
  ],
  'ch3.stele1956': [
    { speaker: 'chuyenVien', expr: 'calm', text: 'Kéo bia từ thùng gỗ thả lên bệ đá, rồi kéo con dấu thả lên bệ. Bấm nhãn rồi bấm bệ cũng được. Sau đó nện ba nhát khi kim vào vùng xanh.' },
  ],
  'ch3.records': [{ speaker: 'chuyenVien', expr: 'calm', text: 'Bảng luật đã đổi sang hai mốc mới, 1961 và 1973. Vẫn kính lúp, vẫn hai con dấu, nhưng băng chuyền không chờ ai đâu.' }],
  'ch4.legalChart': [{ speaker: 'khaoSatVien', expr: 'calm', text: 'Bấm vào dải nước đang nhấp nháy trên sa bàn để thả phao cho vùng được gọi tên. Đi lần lượt từ sát bờ ra khơi nhé.' }],
  'ch4.greenIsland': [{ speaker: 'khaoSatVien', expr: 'calm', text: 'Bấm vòng sáng trên đảo: lắp vườn rau, dựng tuabin, trồng bàng vuông, nhìn ra nhà giàn DK1. Xong thì tới bàn số hóa quét vỏ tàu.' }],
  'ch4.forum': [{ speaker: 'khaoSatVien', expr: 'calm', text: 'Mỗi vòng, đọc luận điệu rồi chọn một trong ba thẻ. Tự hỏi trước: nó sai về lịch sử, hay sai về luật?' }],
}

/** Lời dẫn trọn vẹn khi bắt đầu một hoạt động: lời vào màn (nếu là hoạt động đầu), phản ứng, lời dẫn, cách làm */
export function activityBeat(def: Pick<ActivityDef, 'id' | 'line'>, firstOfScene: boolean): DialogueLine[] {
  const opening = openingLine(def)
  return [
    ...(firstOfScene ? (SCENE_ENTRY[sceneOfActivity(def.id)] ?? []) : []),
    ...(BEFORE_OPENING[def.id] ?? []),
    ...(opening && !CAPTION_ONLY.includes(def.id) ? [opening] : []),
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
      { speaker: 'caiThuyen', expr: 'calm', text: 'Hai việc đang chờ ở Hoàng Sa: dựng mốc trên đảo, hoặc theo đoàn đo rạn. Ngươi chọn việc nào trước?' },
    ],
    ch4: [
      { speaker: 'khaoSatVien', expr: 'calm', text: 'Hai việc đang chờ: ra khơi đo hải đồ pháp lý, hoặc lên đảo phủ xanh cùng kiều bào. Bạn muốn làm việc nào trước?' },
    ],
  } as Partial<Record<SceneId, DialogueLine[]>>,
  reefDone: [{ speaker: 'caiThuyen', expr: 'proud', text: 'Đường viền rạn khép lại rồi. Tấm bản đồ sau này sẽ có thêm một nét chuẩn.' }] as DialogueLine[],
  /** 1B: xong mọi việc trên đảo */
  islandDone: [{ speaker: 'caiThuyen', expr: 'proud', text: 'Cọc đã cắm, cây đã bén đất. Ra ghe bầu thôi, nước sắp lên rồi.' }] as DialogueLine[],
  map1838Done: [
    { speaker: 'caiThuyen', expr: 'proud', text: 'Hoàng Sa, Vạn Lý Trường Sa. Hai cái tên ngoài biển giờ đã nằm trên tấm bản đồ của cả nước.' },
    { speaker: 'intern', expr: 'proud', text: 'Trên bìa sổ, số 10 và 1838 đang sáng dần lên. Trang đầu tiên sắp được viết tiếp.' },
  ] as DialogueLine[],

  // ---------- Chương 2 ----------
  stationDone: [{ speaker: 'kyThuatVien', expr: 'proud', text: 'Hải đăng, bia, nhà trạm đều đã đứng vững. Giấy tờ đi trước, gạch đá theo sau. Giờ thì nghe trời đã.' }] as DialogueLine[],
  stormDone: [{ speaker: 'kyThuatVien', expr: 'proud', text: 'Ba bản tin đã đi, ba con tàu đã tìm được chỗ trú. Đêm nay biển dữ, nhưng không ai phải mù đường.' }] as DialogueLine[],
  /** 2C: bác xong bốn tin đồn bằng giấy tờ trong hộp */
  rumorsDone: [{ speaker: 'kyThuatVien', expr: 'proud', text: 'Bốn tin đồn, bốn tờ giấy. Thứ cất vào hộp đêm bão năm ấy, hôm nay thành tiếng nói của cả trạm.' }] as DialogueLine[],
  /** Kết chương 2, sau đoạn phim bàn giao */
  handoverDone: [
    { speaker: 'kyThuatVien', expr: 'proud', text: 'Hộp hồ sơ đã đóng dấu bàn giao. Trạm còn đó, sổ trực còn đó. Việc giữ chúng giờ sang tay người khác.' },
    { speaker: 'intern', expr: 'proud', text: '48860 vừa sáng lên trên bìa sổ. Cả ba con số đã sáng, mà sổ vẫn còn những trang chưa viết.' },
  ] as DialogueLine[],

  // ---------- Chương 3 ----------
  conveyorDone: [{ speaker: 'chuyenVien', expr: 'calm', text: 'Băng chuyền dừng rồi, chồng hồ sơ đã lên tàu. Mong là không tờ giấy giả nào lọt qua…' }] as DialogueLine[],
  steleDone: [{ speaker: 'chuyenVien', expr: 'proud', text: 'Bia đã đứng trên nền móng chắc, và trên một bộ hồ sơ sạch. Đúng nhịp tay của người thủy thủ năm nào.' }] as DialogueLine[],
  /** 3C: ba lớp bản đồ 1838, 1961, 1973 chồng khít */
  overlayDone: [{ speaker: 'chuyenVien', expr: 'proud', text: 'Ba lớp bản đồ chồng khít lên nhau. Tên tỉnh đổi theo năm, nhưng vùng biển vẫn là vùng biển ấy.' }] as DialogueLine[],
  /** Kết chương 3, sau đoạn phim tháng 4/1975 */
  april1975Done: [
    { speaker: 'chuyenVien', expr: 'proud', text: 'Năm hòn đảo đã sáng đèn. Những tờ giấy soi dưới kính lúp năm nào, giờ có người đứng trên đảo để giữ.' },
  ] as DialogueLine[],

  // ---------- Chương 4 ----------
  legalChartDone: [{ speaker: 'khaoSatVien', expr: 'proud', text: 'Bốn vùng biển, năm mốc pháp lý, tất cả đã nằm trên hải đồ. Biển của mình rộng hơn mép sóng nhiều đấy!' }] as DialogueLine[],
  greenIslandDone: [{ speaker: 'khaoSatVien', expr: 'proud', text: 'Rau lên mầm, tuabin quay, bàng vuông bén rễ, vỏ tàu đã thành bản số. Đảo xanh thêm một chút rồi!' }] as DialogueLine[],
  forumDone: [
    { speaker: 'khaoSatVien', expr: 'proud', text: 'Năm luận điệu, năm lần bác bỏ, bằng chính những tư liệu cha ông để lại. Hải trình mấy trăm năm, hôm nay lên tiếng.' },
    { speaker: 'intern', expr: 'proud', text: 'Trang cuối của Sổ Hải Trình đang sáng dần. Có lẽ đã đến lúc quay về Phòng Lưu trữ.' },
  ] as DialogueLine[],
}
