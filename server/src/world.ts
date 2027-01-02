// Trạng thái thế giới dùng chung cho các system. Không phụ thuộc Colyseus Room,
// nên các system có thể test riêng bằng một World giả.
import type { DongPhuRuntime } from "./systems/dong-phu";
import type { FlightRuntime } from "./systems/flight";
import type { DongPhuView, LinhThuPerk, LinhThuView } from "@tien-gioi/shared";
import type { LinhThuRuntime } from "./systems/linh-thu";
import type { TranPhapRuntime } from "./systems/tran-phap";
import type {
  GameMap,
  SoulSocial,
  InputMsg,
  FxMsg,
  DmgMsg,
  FlyNotice,
  ToastMsg,
  RecoveryMsg,
  MonsterKind,
  Inventory,
  InvMsg,
  QuestsMsg,
  QuestRewardMsg,
  WalletMsg,
  DialogMsg,
  ChatOut,
  PartyMsg,
  PartyInvitedMsg,
  DungeonInviteMsg,
  DungeonEndMsg,
  DungeonFallenMsg,
  DungeonStateMsg,
  TowerRole,
  TowerStateMsg,
  DuelInvitedMsg,
  DuelStateMsg,
  DuelEndMsg,
  SectInvitedMsg,
  SectHallMsg,
  SectBuff,
  SectVaultMsg,
  NetShieldMsg,
  SectMsg,
  SectPresenceMsg,
  AmbushOfferMsg,
  AmbushEndMsg,
  AmbushStateMsg,
  KyNgoOfferMsg,
  ThanThucSyncMsg,
  TheCucMsg,
  TranDeltaMsg,
  TranZonesMsg,
  WorldBossMsg,
  FinalChoiceStateMsg,
  WardrobeMsg,
  CosmeticDef,
  CosmeticNpcDef,
  LifeFlag,
  LifeInfo,
  WaypointListMsg,
} from "@tien-gioi/shared";
import type { WorldState, Player } from "./schema";
import type { SavedPlayer, QuestSave, LifeCounters, LimboRecord } from "./store";
import type {
  LimboMsg,
  RebornMsg,
  SkillBook,
  SkillsMsg,
  Soul,
  SoulMsg,
  StatMult,
  StatusMsg,
} from "@tien-gioi/shared";
import { COSMETICS, COSMETIC_NPCS } from "@tien-gioi/shared";
import { Interest } from "./systems/interest";
import type { SectService } from "./sect-service";
import type { AuditFn } from "./audit";
import type { GmRuntime } from "./systems/gm";
import { Hub } from "./hub";
import type { Identity } from "./identity";
import type { Run } from "./systems/dungeon";
import type { StatusBox } from "./systems/status-rules";
import { Duels } from "./systems/duel";
import { TickStats } from "./metrics";
import type { Bolt } from "./systems/bolt";
import type { PBolt } from "./systems/pbolt";
import type { PObj } from "./systems/objects";
import type { HiddenZoneDef } from "./hidden/zones";
import type { HiddenMove } from "./systems/hidden-zone";
import type { Windup } from "./systems/windup";
import type { BossCtrl } from "./systems/boss-state";
import type { NavCtrl } from "./systems/nav-chase";
import type { TreasureRt } from "./systems/treasure";
import type { AmbushCtrl, AmbushRuntime } from "./systems/ambush";
import type { KyNgoCtrl, KyNgoRuntime } from "./systems/ky-ngo";
import type { ThanThucSave } from "./systems/than-thuc";
import type { TheCucRuntime } from "./systems/the-cuc";
import type { ArenaCtrl } from "./systems/arena";

/** Dữ liệu riêng của server cho mỗi người chơi (không gửi xuống client). */
export interface PlayerCtrl {
  /** Đang chạy một lệnh GM bất đồng bộ (mục 141) */
  gmBusy?: boolean;
  /** Bất tử của GM (`/gm god`): chỉ trong phiên, không lưu */
  gmGod?: boolean;
  save: SavedPlayer;
  /** Danh tính sau đăng nhập: khoá chân linh (`soulKey`), tài khoản nếu có (docs/THIET_KE_TAI_KHOAN.md mục 5) */
  identity: Identity;
  inputs: InputMsg[];
  moveBudget: number; // token bucket chống gửi input quá nhanh
  nextSlash: number;
  nextSword: number;
  nextBreak: number;
  nextChat: number;
  /** Lệch pha ghi px, py giữa các người chơi (0..POS_SYNC_EVERY_TICKS-1) để không cùng ghi một tick */
  posPhase: number;
  lastHitAt: number;
  /** Ngự kiếm: lúc vận cất cánh xong (ms); đang vận thì đứng yên */
  flyAt?: number;
  /** Ngự kiếm: khựng sau khi đáp tới mốc này (ms) */
  flyLandUntil?: number;
  /** Ngự kiếm: lần cuối ra đòn (ms), khoá cất cánh */
  flyActAt?: number;
  /** Lần sớm nhất được nhắc lại "đang ngự kiếm" (giữ phím không dồn lời). */
  flyWarnAt?: number;
  /** Ngự kiếm: điểm đáp được cuối cùng đã bay qua (dùng khi lưu) */
  flyLast?: { x: number; y: number };
  /**
   * Đang gục sau khi thua thách đấu (`p.dead` nhưng KHÔNG phải chết thật): lúc đứng dậy TẠI CHỖ (ms). `tickRespawn` thấy cờ này
   * thì đứng dậy tại chỗ thay vì hồi sinh ở trấn.
   */
  reviveAt?: number;
  /** Tỉ lệ `maxHp` khi đứng dậy (`reviveInPlace`); bỏ trống là `DUEL_KO_HP_PCT`. Bí cảnh đặt `DUNGEON_FALL_HP_PCT`. */
  reviveHpPct?: number;
  /**
   * Gục trong bí cảnh (không mất kiếp, `dungeonFall`): lúc đưa người này về cổng vào (ms). Sau khi `reviveAt` tới và đã đứng dậy,
   * `tickFallen` gọi `onDungeonExit`; thử lại mỗi 2 giây nếu việc đưa đi lỗi. Tự mất cùng `ctrl` khi người chơi rời phòng.
   */
  fallExitAt?: number;
  deadAt: number;
  /**
   * Đang đi qua cổng: bản ghi ở bản đồ đích đã / đang được ghi, nên `persist` thường (lưu định kỳ, lúc rớt mạng)
   * không được ghi đè bằng bản đồ cũ, và không nhận thêm `travel`. Gỡ nếu việc đi qua cổng bị huỷ.
   */
  travelling?: boolean;
  /** Vùng ẩn (`systems/hidden-zone.ts`): đã ở ngoài mọi điểm vào / ra nên lần bước vào kế tiếp được tính */
  hiddenArmed?: boolean;
  /** Đang ghi sổ truyền thừa (chặn xin lần hai trong lúc chờ) */
  heritageBusy?: boolean;
  /** Đã báo lời cảnh báo nguy hiểm của vùng ẩn trong phiên này */
  hiddenWarned?: boolean;
  /** Túi đồ: chỉ chủ túi nhận được qua tin nhắn `inv`, không nằm trong state chung */
  inv: Inventory;
  /** Loại món đang khoá (itemId): không vứt / bán / đổi / nộp / làm nguyên liệu / cất kho */
  locked: string[];
  /** Thời điểm hết hồi chiêu theo itemId */
  itemCd: Map<string, number>;
  /** Sổ nhiệm vụ: chỉ gửi cho chủ qua tin nhắn `quests` */
  quests: QuestSave;
  /** Sổ chiêu (M7.2): chiêu đã học + gắn ô L U I O; chỉ gửi cho chủ qua tin nhắn `skills`, không vào state chung */
  skills: SkillBook;
  /** Thời điểm (ms, `w.now`) mỗi ô chiêu 2-5 dùng lại được */
  skillCd: [number, number, number, number];
  /** Cửa sổ 60 giây tính điểm luyện chiêu đã cộng (`creditMastery`, CT5): `start` = `w.now` lúc mở cửa sổ, `n` = số điểm đã cộng trong cửa sổ (trần `MASTERY_PER_MIN_CAP`). Chỉ dữ liệu riêng, không lưu. */
  masteryWin?: { start: number; n: number };
  /** Đang vận khí chiêu `windupMs` (CT5, `systems/windup.ts`): dữ liệu riêng, không lưu; huỷ khi choáng / chết / hồn lìa xác / Hoàng Tuyền / thách đấu bắt đầu. */
  windup?: Windup;
  /** Lần cuối (`w.now`) gửi `SkillsMsg.mastery` cho chủ: tối đa 1 lần / `MASTERY_SEND_MS` (trừ lúc lên tầng / vào phòng). */
  masterySentAt?: number;
  /** Trạng thái đang có (M7.2b, `systems/status.ts`): tạo khi gắn lần đầu; chỉ gửi cho chủ qua tin `status`, không vào state chung */
  st?: StatusBox;
  /**
   * Bản nhớ của trạng thái cho đường nóng `applyInputs` (M7.2b): hệ số tốc độ `moveSpeedMul` (undefined = 1) và đang choáng (undefined = không).
   * Chỉ `systems/status.ts` ghi (`refreshMoveCache`), mỗi khi trạng thái đổi; không tính lại mỗi tick.
   */
  moveMul?: number;
  stunned?: boolean;
  /**
   * Bảo vệ khi mất kết nối (mục 33, `systems/net-guard.ts`): `beatMs` = nhịp gửi tin client khai lúc vào phòng (`parseBeatMs`; `undefined` = client cũ: KHÔNG áp luật im lặng);
   * `lastHeardAt` = lúc (ms, `Date.now()`) nhận tin cuối của client; `silent` = đang là hồn lìa xác vì IM LẶNG (socket còn mở), từ `silentSince`; `shieldUntil` = hộ thể tới lúc này (ms, `w.now`).
   */
  beatMs?: number;
  lastHeardAt?: number;
  silent?: boolean;
  silentSince?: number;
  shieldUntil?: number;
  /** Các lần được tha chết do mạng gần đây (`w.now`, ms), tối đa `NET_SPARE_MAX` mục: chống client sửa nhịp tim để không bao giờ chết thật (`spareFromNetDeath`). */
  spareAts?: number[];
  /** Đang né đòn của quái tới thời điểm này (ms, `w.now`): chiêu bộ pháp (`SkillDef.dodgeMs`, `systems/cast.ts`); `hurtPlayer` bỏ qua sát thương */
  dodgeUntil?: number;
  /** Định danh kiếp hiện tại và bộ đếm thành tựu của kiếp (lưu cùng nhân vật; không vào state chung) */
  lifeId: string;
  life: LifeCounters;
  /**
   * Thọ nguyên (mục 118, lát 2 #3349): tin `{age,max,stage}` đã gửi gần nhất cho CHỦ qua `events.life`; so với tin mới để chỉ gửi khi một trong ba số đổi
   * (không gửi mỗi tick). Chỉ phía máy chủ, không lưu. Cờ `off` thì luôn trống, không tốn gì.
   */
  lifeSent?: LifeInfo;
  /** Đang ở Hoàng Tuyền (đã chết thật, chờ đầu thai): mọi hành động gameplay bị bỏ qua. Xem systems/reincarnation.ts. */
  limbo?: LimboRecord;
  /** Xuất thân của kiếp này và hệ số chỉ số tương ứng (`originMult`) */
  origin: string;
  mult: StatMult;
  /** Ảnh chụp chân linh lúc vào game (nấc mở khóa dùng ở đường nóng: `expMultOf`...); cập nhật khi mua ở Hoàng Tuyền */
  soul: Soul;
  /** Linh thạch: số nguyên 0..COIN_CAP, chỉ gửi cho chủ qua tin nhắn `wallet`; chỉ đổi bằng systems/wallet.ts */
  coin: number;
  /**
   * Phần hồi khí huyết / linh lực chưa đủ 1 đơn vị (xem takeWhole), và tu vi đả tọa
   * đang để dành, ghi vào state mỗi EXP_FLUSH_MS (expAt = lần ghi kế tiếp). `sit` = giây đả tọa tích dồn (mục 129, bước 2),
   * mỗi giây nguyên ghi vào count bước `sit` của nhiệm vụ rồi trừ dư (tickRecovery).
   */
  frac: { hp: number; mp: number; exp: number; expAt: number; sit: number };
  /**
   * Hệ số tu vi THỬ NGHIỆM (`TEST_EXP_MULT`, QUYET_DINH_M3 mục 34 / 36, `server/src/test-exp.ts`): chỉ có (2-10) khi đạo hiệu nằm trong cấu hình; `WorldRoom.onJoin` đặt MỘT lần.
   * CHỈ ở phía máy chủ (không vào state, không gửi client: người dùng bỏ nhãn ở mục 36); `gainExp` nhân sau cùng.
   */
  testExpMult?: number;
  /**
   * Buff tông môn (M8.3b, docs/THIET_KE_TONG_MON.md mục 12.5): hệ số tu vi / cơ hội rơi đồ (chủ đồ) / tốc độ hồi phục ngoài đả tọa, CHỈ khi cấp tông >= 2 (cấp 1 không buff nên để
   * trống: đường nóng không tốn gì). `systems/sect.ts` (`applySectBuff`) đặt lúc vào phòng / lên cấp / thành viên đổi, xoá khi rời / bị mời ra / giải tán. CHỈ phía máy chủ (không vào
   * state); `gainExp`, `dropLoot`, `tickRecovery` đọc. Người ngoại tuyến không có `PlayerCtrl` nên không có buff (chỉ người ĐANG TRỰC TUYẾN).
   */
  sectBuff?: SectBuff;
  /** Tác dụng của linh thú đang đi theo (mục 121 B4, `systems/linh-thu.ts`); trống khi cờ tắt hoặc không có. */
  petEffect?: { perk: LinhThuPerk; pct: number; pickupPx: number };
  /** Dữ liệu chạy của pháp bảo đang mặc (M7.4, `systems/treasure.ts`): đồng hồ khiên, chỗ đứng yên. Chỉ có khi đang có pháp bảo tác dụng. */
  treasure?: TreasureRt;
  /** Phiên bản giao thức client khai lúc vào phòng (`JoinOptions.v`); `undefined` = client chưa khai (coi là 0). Chặn đường chỉ kích hoạt khi `>= AMBUSH_MIN_PROTOCOL`. */
  proto?: number;
  /** Lần gần nhất người này GÂY sát thương cho quái (`w.now`, `dealMonsterDamage`): chặn đường coi "đang đánh" trong `AMBUSH_CALM_MS`. */
  lastDealtAt?: number;
  /** Mốc hết chặn hồi phục đã báo cho client (mục 130, `w.now`, ms); 0 / thiếu = chưa báo */
  recoveryTold?: number;
  /** Chặn đường (mục 52, `systems/ambush.ts`): quãng đi, hồi, hộp thoại đang mở. Dựng lười khi `World.ambush` bật; tính năng tắt thì không có. */
  ambush?: AmbushCtrl;
  /** Kỳ ngộ dọc đường (mục 121 B1, `systems/ky-ngo.ts`): dựng lười khi `World.kyNgo` bật. */
  kyNgo?: KyNgoCtrl;
  /** Đoạt xá (#3408): bản đã làm sạch của `save.thanThuc` (`systems/than-thuc.ts`). */
  thanThuc?: ThanThucSave;
}

/** Dữ liệu riêng của server cho mỗi món đồ rơi. */
export interface LootCtrl {
  /** Lúc hết quyền nhặt trước của owner */
  ownerUntil: number;
  /** Đồ từ quái GM đã đánh (mục 141): không bao giờ mở cho mọi người; chủ rời phòng thì biến mất */
  keep?: boolean;
  expiresAt: number;
}

/** Dữ liệu riêng của server cho mỗi con quái. */
export interface MonsterCtrl {
  def: MonsterKind;
  homeX: number;
  homeY: number;
  target: string | null;
  nextAttack: number;
  wanderX: number;
  wanderY: number;
  nextWander: number;
  damageBy: Map<string, number>;
  /** sessionId của GM đã đánh con quái này (mục 141): người khác không được thưởng, đồ không bao giờ thành của chung */
  gmSids?: Set<string>;
  /** Quái RIÊNG (kỳ ngộ, GM gọi): chỉ nhắm, đánh trúng và chịu đòn của đúng sessionId này */
  only?: string;
  /** Quái GM gọi (mục 141): tự tan lúc này (ms của `World.now`) hoặc khi GM rời phòng */
  gmUntil?: number;
  /** Phần lẻ của hồi khí huyết chưa đủ 1 đơn vị */
  hpFrac: number;
  /** Chỉ số vùng mở rộng đã sinh ra con này (`GameMap.outerZones`, mục 131); trống là quái theo `monsterCap` */
  outer?: number;
  /**
   * Số tick còn phải chờ tới lần áp bước di chuyển kế tiếp khi không có mục tiêu (lang thang, về nhà, ngủ):
   * quái chỉ dịch chuyển mỗi WANDER_STRIDE tick, xem systems/monsters.ts. Có mục tiêu thì luôn 0.
   */
  strideLeft: number;
  /** Trạng thái đang có (M7.2b, `systems/status.ts`): tạo khi gắn lần đầu, quái không dính trạng thái nào thì không tốn bộ nhớ */
  st?: StatusBox;
  /**
   * AI đòn mạnh của quái (M7.3, `systems/charge.ts`): đang GỒNG (đứng báo trước, hướng khoá) hoặc THỞ (sau khi lao). Trống = chạy như quái thường.
   * Không có mục tiêu thì xoá (`monsters.ts`). Chỉ quái `charger` mới có.
   */
  ai?: MonsterAi;
  /** Đập đất đang gồng (M7.3, `systems/slam.ts`): đáp đòn lúc `until`, tâm vòng là chỗ quái đứng lúc bắt đầu. Trống = không gồng. Không có mục tiêu thì xoá. */
  slam?: { until: number; x: number; y: number };
  /** Thời điểm sớm nhất được đập đất lần kế (ms của `World.now`); trống = đập được ngay. */
  nextSlam?: number;
  /** Tinh anh (M7.3, `systems/elite.ts`): `def` là bản nhân số liệu; rơi thêm đồ và tiền. Trống = quái thường. */
  elite?: true;
  /** Trùm nhiều chiêu (mục 42, `systems/boss.ts`): giai đoạn, chiêu đang vận, hồi chiêu, quái con. Chỉ có khi phòng bật `World.bossMoves` và loài có bộ chiêu. */
  boss?: BossCtrl;
  /** Quái con do trùm gọi: id trùm. KHÔNG rơi đồ, KHÔNG tu vi, KHÔNG tính nhiệm vụ (chống cày); biến mất khi trùm chết hoặc reset. */
  addOf?: string;
  /** TRÙM THẾ GIỚI theo giờ (M9.4, `systems/world-boss.ts`): KHÔNG tu vi / rơi đồ / Linh thạch theo đường quái thường; thưởng chia theo đóng góp khi chết (`worldBossKilled`). */
  wboss?: true;
  /** Quái của một đợt thú triều (`systems/thu-trieu.ts`): không tu vi / đồ / Linh thạch / nhiệm vụ. */
  trieu?: true;
  /** Quái riêng của một trận kỳ ngộ (`systems/ky-ngo.ts`): sessionId chủ. Chỉ chủ đánh được, chỉ nhắm chủ, không thưởng theo đường quái thường. */
  kyNgo?: string;
  /** Quái của ĐẤU TRƯỜNG chặn đường (`systems/arena.ts`): KHÔNG tu vi, KHÔNG rơi đồ / Linh thạch, KHÔNG tính nhiệm vụ (thưởng đi qua một đường riêng khi thắng); chỉ biến mất khi chết. */
  arena?: true;
  /**
   * Quái của một tầng VÔ NHAI UYÊN (`systems/tower.ts`): vai của nó trong tầng (`lau_la` / `tinh_anh` / `trum`). KHÔNG tu vi, KHÔNG rơi đồ / Linh thạch, KHÔNG tính nhiệm vụ (như đấu trường:
   * thưởng đi qua MỘT đường riêng khi thắng tầng, có trần ngày, nếu không "tầng thứ 11 không thưởng" vô nghĩa vì cày quái); chết thì đếm mục tiêu của tầng.
   */
  tower?: TowerRole;
  /** Tìm đường / phát hiện kẹt / rút về của quái đang đuổi (mục 48, `systems/nav-chase.ts`); dựng lười ở lần đuổi đầu tiên, quái không đuổi thì không có. */
  nav?: NavCtrl;
}

/** Pha của đòn mạnh (`systems/charge.ts`): `windup` đứng gồng tới `until` rồi lao theo `angle`; `recover` đứng thở tới `until`. */
export interface MonsterAi {
  phase: "windup" | "recover";
  until: number;
  angle: number;
}

/** Cách các system gửi tin ra ngoài. WorldRoom nối vào broadcast / client.send. */
export interface WorldEvents {
  fx(msg: FxMsg): void;
  dmg(msg: DmgMsg): void;
  /** Điểm dịch chuyển đã mở ở bản đồ này (mục 131), riêng cho chủ */
  waypoints(sessionId: string, msg: WaypointListMsg): void;
  /**
   * Số sát thương gửi RIÊNG cho chủ (`sendTo`), không cho người đứng gần: dùng cho sát thương THEO GIÂY lên người (độc / bỏng / chảy máu). Client xử lý mỗi `dmg` trong
   * tầm nhìn bằng tiếng đánh + giật mình + chữ bay, nên nhịp dot của một người không được hiện thành "vừa bị đánh" ở màn hình người khác (và đỡ băng thông).
   */
  dmgTo(sessionId: string, msg: DmgMsg): void;
  /** Thông báo hệ thống cho toàn server (kênh chat). */
  sys(text: string): void;
  /** Thế cục đang báo / diễn ra (`sid` null = cả phòng). */
  theCuc(sessionId: string | null, msg: TheCucMsg): void;
  /** Ảnh chụp trận pháp cho một người vừa vào / nối lại. */
  tranZones(sessionId: string, msg: TranZonesMsg): void;
  /** Trận vừa đặt / vừa mất, cho cả phòng. */
  tranDelta(msg: TranDeltaMsg): void;
  /** Chat toàn server. `titleId` = danh hiệu đang đeo của người nói (M9, `titleOf`), bỏ trống nếu không đeo; hệ thống không có người nói thì không truyền. */
  chat(from: string, text: string, titleId?: string): void;
  toast(sessionId: string, msg: ToastMsg): void;
  /** Ngự kiếm (mục 138): chỉ gửi cho chủ */
  fly(sessionId: string, msg: FlyNotice): void;
  /** Tin riêng `recovery` (mục 130): còn bao lâu nữa mới hồi */
  recovery(sessionId: string, msg: RecoveryMsg): void;
  /** Gửi túi đồ cho đúng chủ túi. */
  inv(sessionId: string, msg: InvMsg): void;
  /** Gửi sổ nhiệm vụ cho đúng người. */
  quests(sessionId: string, msg: QuestsMsg): void;
  /** Thưởng THẬT vừa trao khi trả nhiệm vụ (mục 66, #1327): cho đúng chủ, MỘT tin mỗi lần trả thành công. */
  questReward(sessionId: string, msg: QuestRewardMsg): void;
  /** Gửi sổ chiêu + hồi chiêu còn lại cho đúng chủ (không vào state chung; khi đổi và định kỳ, không mỗi tick). */
  skills(sessionId: string, msg: SkillsMsg): void;
  /** Gửi danh sách trạng thái của CHÍNH chủ (kể cả buff) khi có cái thêm / mất / vơi khiên; không mỗi tick. */
  status(sessionId: string, msg: StatusMsg): void;
  /** Gửi số Linh thạch cho đúng chủ (không vào state chung). */
  wallet(sessionId: string, msg: WalletMsg): void;
  /** Mở hộp thoại NPC cho đúng người. */
  dialog(sessionId: string, msg: DialogMsg): void;
  /** Đội hình hiện tại, gửi riêng cho từng thành viên (không broadcast, không vào state chung). */
  party(sessionId: string, msg: PartyMsg): void;
  /** Có người mời vào đội, gửi riêng cho người được mời. */
  partyInvited(sessionId: string, msg: PartyInvitedMsg): void;
  /** Chat gửi cho một người (chat đội). */
  chatTo(sessionId: string, msg: ChatOut): void;
  /** Vừa chết thật / đăng nhập lại khi đang ở Hoàng Tuyền: hiện màn hình Hoàng Tuyền cho chủ. */
  limbo(sessionId: string, msg: LimboMsg): void;
  /** Chân linh của chủ vừa đổi (sau khi mua ở Tam Sinh Thạch). */
  soul(sessionId: string, msg: SoulMsg): void;
  /** Đã đầu thai xong. */
  reborn(sessionId: string, msg: RebornMsg): void;
  /** Lời mời vào bí cảnh, gửi riêng cho từng thành viên (ở bất cứ phòng nào). */
  dungeonInvite(sessionId: string, msg: DungeonInviteMsg): void;
  /** Bí cảnh kết thúc (hoặc bị huỷ trước khi có người vào: chỉ đội trưởng nhận). */
  dungeonEnd(sessionId: string, msg: DungeonEndMsg): void;
  /** Trạng thái bí cảnh cho HUD (trong phòng bí cảnh): mỗi `DUNGEON_STATE_MS` và khi đổi pha. */
  dungeonState(sessionId: string, msg: DungeonStateMsg): void;
  /** Vừa gục trong bí cảnh (không mất kiếp): chỉ người đó nhận. */
  dungeonFallen(sessionId: string, msg: DungeonFallenMsg): void;
  /** Trạng thái Vô Nhai Uyên cho HUD (trong phòng tháp): mỗi `TOWER_STATE_MS` và khi đổi pha. Phần riêng của người nhận (`best`, `rewarded`, `canNext`) khác nhau giữa các thành viên. */
  towerState(sessionId: string, msg: TowerStateMsg): void;
  /** Có người thách đấu (chỉ người được mời nhận). */
  duelInvited(sessionId: string, msg: DuelInvitedMsg): void;
  /** Trạng thái trận thách đấu cho HUD (hai người trong trận). */
  duelState(sessionId: string, msg: DuelStateMsg): void;
  /** Trận thách đấu kết thúc (cả hai nhận). */
  duelEnd(sessionId: string, msg: DuelEndMsg): void;
  /** Ảnh chụp tông môn của chính người nhận (`sect: null` = không còn ở tông môn nào). */
  sect(sessionId: string, msg: SectMsg): void;
  /** Ai trong tông môn đang trực tuyến (cảnh giới, bản đồ). */
  sectPresence(sessionId: string, msg: SectPresenceMsg): void;
  /** Có người mời vào tông môn (chỉ người được mời nhận). */
  sectInvited(sessionId: string, msg: SectInvitedMsg): void;
  /** Ảnh chụp KHO ĐỒ của tông môn gửi chính người nhận (mục 11; `vault: null` = không còn ở tông môn nào). */
  sectVault(sessionId: string, msg: SectVaultMsg): void;
  /** Ảnh chụp "Nội vụ" (M8: cấp, cống hiến, nhiệm vụ, cửa hàng) gửi chính người nhận (`hall: null` = không còn ở tông môn nào). */
  sectHall(sessionId: string, msg: SectHallMsg): void;
  /** Hộ thể sau nối lại / có tin lại sau im lặng / được tha chết do mạng (mục 33; chỉ chủ nhân vật nhận). */
  netShield(sessionId: string, msg: NetShieldMsg): void;
  /** Hộp thoại gặp chặn đường (mục 52; chỉ người bị chặn nhận). Gửi lại cùng `id` sau khi nối lại mạng là bản cập nhật. */
  ambushOffer(sessionId: string, msg: AmbushOfferMsg): void;
  /** Kết cục chặn đường (mục 52; chỉ người bị chặn nhận). */
  ambushEnd(sessionId: string, msg: AmbushEndMsg): void;
  /** Trạng thái đấu trường chặn đường mỗi giây (thời gian còn, giá bỏ chạy giữa trận đã chốt; chỉ người trong trận nhận). */
  ambushState(sessionId: string, msg: AmbushStateMsg): void;
  /** Hộp kỳ ngộ gửi riêng cho chủ; `null` = đóng. */
  kyNgoOffer(sessionId: string, msg: KyNgoOfferMsg): void;
  /** Phần cộng Thần thức / Đạo tâm, chỉ gửi cho chủ. */
  thanThuc(sessionId: string, msg: ThanThucSyncMsg): void;
  /** Khung nhìn động phủ, chỉ gửi cho chủ. */
  dongPhu(sessionId: string, msg: DongPhuView): void;
  linhThu(sessionId: string, msg: LinhThuView): void;
  /** Trùm thế giới (M9.4, `systems/world-boss.ts`): báo trước / xuất hiện / kết thúc cho mọi người chơi, bảng đóng góp định kỳ cho người ở phòng đích (chỉ người nhận). */
  worldBoss(sessionId: string, msg: WorldBossMsg): void;
  /** Ba lựa chọn cuối của truyện (#1703 lát 10-E, `systems/final-choice.ts`): lựa chọn hiện tại của chân linh + cờ được chọn ở kiếp này; chỉ chủ nhận (vào phòng nếu không phải mặc định, khi trả nhiệm vụ cuối, sau mỗi lần chọn, sau đầu thai). */
  finalChoiceState(sessionId: string, msg: FinalChoiceStateMsg): void;
  /** Kho ngoại trang + trạng thái Thợ Tóc, CHỈ gửi cho chủ (mục 81, `LOOK_MSG.wardrobe`). */
  wardrobe(sessionId: string, msg: WardrobeMsg): void;
  /**
   * Thọ nguyên (mục 118, lát 2 #3349): tuổi / thọ tối đa / mức tóc bạc gửi RIÊNG cho CHỦ nhân vật khi một trong ba số đổi (`systems/tho-nguyen-msg.ts`);
   * người khác chỉ nhận `Player.grey`. `max` = `null` khi Luyện Hư trở lên (không chết già). Không gửi mỗi tick.
   */
  life(sessionId: string, msg: LifeInfo): void;
}

export class World {
  /** Thời điểm tick hiện tại (ms), cập nhật đầu mỗi tick. */
  now = Date.now();
  readonly ctrl = new Map<string, PlayerCtrl>();
  readonly mctrl = new Map<string, MonsterCtrl>();
  readonly lctrl = new Map<string, LootCtrl>();
  /** Vùng nhìn của từng client: ai nhận state của thực thể nào (#62) */
  readonly interest: Interest;
  /** Đội hình: ai ở đội nào, lời mời đang chờ (#74). Dùng chung với mọi phòng qua `hub`, khoá theo đạo hiệu viết thường. */
  get parties() {
    return this.hub.parties;
  }
  /**
   * Người chơi đang "hồn lìa xác": rớt mạng bất thường, nhân vật ở lại chờ nối lại (`RECONNECT_GRACE_S`, #116).
   * **Bất tử** trong lúc chờ (không bị đánh, quái không nhắm, không hồi phục / tu luyện): rớt mạng không được phép
   * làm mất kiếp (docs/THIET_KE_LUAN_HOI.md mục 4). Là tập riêng thay vì cờ trong `PlayerCtrl` để vòng lặp quái × người
   * chơi chỉ phải tra tập này khi nó khác rỗng (hầu hết thời gian là rỗng).
   */
  readonly ghosts = new Set<string>();
  /** Ngự kiếm (mục 138.2): chỉ có khi cờ `NGU_KIEM` bật. */
  flight?: FlightRuntime;
  /** Động phủ (mục 121 B3): chỉ có khi cờ `DONG_PHU` bật. */
  dongPhu?: DongPhuRuntime;
  /** Linh thú (mục 121 B4): chỉ có khi cờ `LINH_THU` bật. */
  linhThu?: LinhThuRuntime;
  /** Trận pháp (mục 121 B5): chỉ có khi cờ `TRAN_PHAP` bật. */
  tranPhap?: TranPhapRuntime;
  /** Người đang được hộ thể (mục 33; hết hạn thì `tickNetGuard` gỡ): quái không nhắm, sát thương không vào. Kiểm `size > 0` trước (đường nóng của quái). */
  readonly shielded = new Set<string>();
  /** Số đo bảo vệ khi mất kết nối của phòng (`/metrics`): lần vào im lặng, lần tha chết do mạng. */
  readonly netStats = { silent: 0, spared: 0, spareDenied: 0 };
  /**
   * Mục tiêu đang có trạng thái (M7.2b): id quái / sessionId người chơi. `tickStatuses` chỉ duyệt hai tập này (thường rỗng) nên không tốn gì khi
   * không ai dính trạng thái; tự gỡ khi hết trạng thái hoặc mục tiêu biến mất.
   */
  readonly statusM = new Set<string>();
  readonly statusP = new Set<string>();
  /** Trận thách đấu và lời mời của phòng này (hai người phải cùng phòng): systems/duel.ts, docs/THIET_KE_PK.md. */
  readonly duels = new Duels();
  /** Đạn của quái tầm xa đang bay (M7.3, `systems/bolt.ts`): KHÔNG là state, tối đa `MAX_BOLTS`; client chỉ nhận `fx` `bolt` lúc bắn. */
  readonly bolts: Bolt[] = [];
  /** Đạn của NGƯỜI CHƠI đang bay (mục 51, CT3, `systems/pbolt.ts`): KHÔNG là state; tối đa `MAX_PLAYER_BOLTS` mỗi phòng, `MAX_PLAYER_BOLTS_PER_PLAYER` mỗi người; client chỉ nhận `fx` `pbolt` từng đoạn. */
  readonly pbolts: PBolt[] = [];
  /** Vật thể BỀN của người chơi (mục 51, CT4, `systems/objects.ts`): vùng / bẫy / hào quang / tượng; KHÔNG là state; theo thứ tự dựng (cũ nhất trước); trần `persistPerPlayerMax` mỗi người, `persistPerRoomMax` mỗi phòng. */
  readonly objs: PObj[] = [];
  /** Bộ đếm `id` vật thể bền, tăng dần THEO PHÒNG (client ghép `fxEnd` với `fx` dựng bằng id này). */
  objSeq = 0;
  monsterSeq = 0;
  lootSeq = 0;
  /** Số tick đã chạy (dùng chia nhịp ghi px, py) */
  tick = 0;
  /**
   * Chết do quái = luân hồi (vào Hoàng Tuyền) thay vì hồi sinh sau `RESPAWN_MS`. WorldRoom bật; mặc định tắt để các
   * system / bench chạy riêng không cần phòng. Nhánh hồi sinh còn dùng cho chết không mất kiếp (PK thách đấu, bước 5).
   */
  reincarnate = false;
  /**
   * Cờ thọ nguyên (mục 118, lát 2 #3349): `off` = KHÔNG đếm tuổi; `show` / `full` = đếm (tuổi trôi khi NGOÀI trấn, `tickWorld`). Mặc định `off`.
   * `WorldRoom` đặt từ env `THO_NGUYEN`; bench / test đơn vị mặc định `off` nên tick không tốn gì. Lát 2 CHỈ đếm + hiện, KHÔNG hậu quả (chết già là đợt 3).
   */
  thoNguyen: LifeFlag = "off";
  /** `THO_NGUYEN=gm` (mục 145): chỉ tài khoản GM thấy và già đi. */
  thoGmOnly = false;
  /**
   * Trùm nhiều chiêu (mục 42, `systems/boss.ts`): bật thì trùm có bộ chiêu trong `BOSSES` dùng bộ thực thi mới (báo trước, giai đoạn, triệu hồi, cuồng nộ) thay cho đòn thường / đập đất / lao.
   * Mặc định TẮT (bản chạy thật không đổi cho tới khi dữ liệu thật của E và cân bằng của D xong); `WorldRoom` đặt từ `BOSS_MOVES` (`server/src/systems/boss-config.ts`).
   */
  bossMoves = false;
  /** Số lần tìm đường còn lại của quái THƯỜNG trong tick này (đặt lại ở đầu `tickMonsters`; trùm không bị giới hạn). Mục 48, `systems/nav-chase.ts`. */
  navBudget = 0;
  /** Phòng đăng ký: được gọi (một lần) khi một người vừa vào Hoàng Tuyền, để lưu file, cộng Duyên và gửi `limbo`. */
  onLimbo: ((sid: string) => void) | null = null;
  /**
   * Phòng đăng ký (M9, `systems/social.ts`): ghi PHẦN XÃ HỘI của một chân linh (`Soul.social`) bất đồng bộ NGOÀI tick: `fn` thuần, nhận bản hiện có (hoặc `undefined`) và trả bản mới;
   * phòng chạy `SoulStore.update` rồi cập nhật `PlayerCtrl.soul` của người đang trực tuyến. Khoá là `identity.soulKey` (không phải sessionId: người đó có thể đã rời phòng). Không có hook
   * (test đơn vị / bench) thì các sự kiện xã hội bị bỏ qua.
   */
  onSocial: ((soulKey: string, fn: (s: SoulSocial | undefined) => SoulSocial) => void) | null =
    null;
  /**
   * Phòng đăng ký (bí cảnh, 4b): được gọi khi một run vừa được lập, để TẠO phòng bí cảnh (`matchMaker.createRoom`, bất
   * đồng bộ) rồi gọi `runReady(w, run, roomId)` (hoặc `runFailed`). Không có hook (test đơn vị): coi như phòng sẵn sàng ngay.
   */
  onDungeonOpen: ((run: Run) => void) | null = null;
  /**
   * Phòng đăng ký (bí cảnh, 4b): một thành viên đã bấm "Vào" và qua mọi kiểm tra; phòng lưu nhân vật với chỗ vào ở Lạc Hà
   * rồi gửi `travelTo { mapId, roomId }` và ngắt kết nối. Không có hook thì `enterDungeon` không làm gì.
   */
  onDungeonEnter: ((sid: string, run: Run) => void) | null = null;
  /** Phòng bí cảnh đăng ký: đưa một người từ phòng này về cổng vào (Lạc Hà): `dungeonLeave`, hết giờ nhặt đồ, run kết thúc. */
  onDungeonExit: ((sid: string) => void) | null = null;
  /** Phòng bí cảnh: id của run mà phòng này phục vụ (`Hub.runs`); `null` ở mọi phòng thường. */
  runId: string | null = null;
  /** Id quái của TRÙM THẾ GIỚI đang sống trong phòng này (M9.4), hoặc `null`: để `topUpMonsters` không tính nó vào số trùm thường của loài. */
  wbossId: string | null = null;
  /** Id phòng Colyseus của thế giới này (nhãn cho `/metrics`); rỗng ở test / bench. */
  roomId = "";
  /** Thời gian xử lý mỗi tick của phòng này (M4 3.3); `WorldRoom.update` ghi, `/metrics` đọc. Bench / test không ghi. */
  readonly tickStats = new TickStats();
  /**
   * Số đo hàng đợi input di chuyển của phòng (mục 25 + 41 QUYET_DINH_M3, `docs/THIET_KE_DI_CHUYEN.md`), `/metrics` đọc: `dropped` = input bị bỏ (cũ vượt backlog
   * `MAX_INPUT_BACKLOG`, bị input dừng cắt, hoặc hàng đợi đầy; client đã đoán trước nên nhân vật bị kéo lại); `backlogTicks` = số lượt (người chơi x tick) mà hàng đợi còn `INPUT_BACKLOG_WARN` input trở lên sau khi
   * xử lý (máy chủ tụt hậu so với client). Hai số này tăng đều trên bản chạy thật thì có chuyện về mạng hoặc nhịp tick.
   */
  readonly inputStats = { dropped: 0, backlogTicks: 0 };
  /**
   * Dịch vụ tông môn (docs/THIET_KE_TONG_MON.md): WorldRoom đặt khi tạo phòng. `null` (test đơn vị không đặt, hoặc `SECTS=off`):
   * mọi tin tông môn bị từ chối `disabled`, vào phòng không tra tông môn.
   */
  sectService: SectService | null = null;
  /**
   * Cờ "kiếp mới chưa được rút" (docs/THIET_KE_TONG_MON.md mục 11.7): kiếp có `life.playMs` nhỏ hơn chừng này (ms) chưa được rút kho đồ và kho Linh thạch của tông môn.
   * 0 = tắt (mặc định, người dùng chưa chọn). `WorldRoom` đặt từ biến môi trường `SECT_NEWLIFE_LOCK_HOURS`.
   */
  sectNewLifeLockMs = 0;
  /**
   * "Chờ sang ngày mới kiếm được cống hiến" (M8, `sectCanEarn`): MẶC ĐỊNH BẬT. `WorldRoom` đặt từ `SECT_EARN_WARMUP` (`off` chỉ để dev / E2E; test đơn vị đặt `false` khi cần
   * kiểm kiếm ngay).
   */
  sectEarnWarmup = true;
  /**
   * Phòng đăng ký: lưu hồ sơ của một người NGAY và chờ ghi xong (trước khi chuyển Linh thạch sang kho tông môn).
   * Trả `true` CHỈ khi hồ sơ đã nằm trên đĩa / DB; `false` khi lưu lỗi hoặc không lưu được lúc này (đang qua cổng: bản ghi
   * của cổng đã giữ ví cũ). Người gọi gặp `false` phải HUỶ chuyển tiền vào kho (không thì sập là nhân đôi Linh thạch).
   * Không có hook: coi như đã lưu (bench, test đơn vị không có đĩa).
   */
  onSaveNow: ((sid: string) => Promise<boolean>) | null = null;
  /** Vùng ẩn liên quan tới bản đồ này (lối vào hoặc lối ra), khoá chọn chỗ (thiếu = không ai vào được) và hook chuyển người của phòng (`null` = tắt). */
  hiddenZones: readonly HiddenZoneDef[] = [];
  hiddenSecret: string | undefined;
  onHiddenMove: ((sid: string, move: HiddenMove) => void) | null = null;
  /** Đứng ở điểm truyền thừa (chưa nhận): phòng ghi sổ linh hồn rồi mới trao (`payHeritage`). `null` = tắt. */
  onHeritage: ((sid: string, zone: HiddenZoneDef) => void) | null = null;
  /**
   * Gặp chặn đường (mục 52, `systems/ambush.ts`): cấu hình chạy của phòng. `null` = TẮT (MẶC ĐỊNH: bản chạy thật không đổi cho tới nghiệm thu CD10; mọi hàm của system thoát ngay,
   * đường nóng không tốn gì). `WorldRoom` đặt từ `AMBUSH` (`server/src/systems/ambush-config.ts`); test đơn vị dựng bằng `createAmbushRuntime`.
   */
  ambush: AmbushRuntime | null = null;
  /** Kỳ ngộ dọc đường (mục 121 B1); `null` = TẮT (mặc định). `WorldRoom` đặt từ `KY_NGO`. */
  kyNgo: KyNgoRuntime | null = null;
  /** Thế cục (mục 121 B2): `null` = cờ `THE_CUC` tắt. */
  theCuc: TheCucRuntime | null = null;
  /**
   * Đấu trường chặn đường (mục 52, `systems/arena.ts`): có ở phòng ĐẤU TRƯỜNG (vé, đồng hồ trận, bầy kẻ địch), `null` ở mọi phòng thường. `WorldRoom.onCreate` đặt khi nhận vé; tắt
   * thì mọi hàm của `arena.ts` thoát ngay.
   */
  arena: ArenaCtrl | null = null;
  /** Phòng đấu trường đăng ký: đưa một người từ đấu trường về CHỖ CŨ của vé (lưu rồi `travelTo`); thử lại mỗi 2 giây nếu lỗi. Không có hook (test đơn vị): không làm gì. */
  onArenaExit: ((sid: string) => void) | null = null;
  /** Quyền GM để thử game (mục 141); `null` = tắt */
  gm: GmRuntime | null = null;
  /** Nhật ký kiểm toán (`server/src/audit.ts`): `WorldRoom` đặt; null (test, bench) = không ghi. Chỉ gọi khi có sự kiện nhạy cảm, không trong tick nóng. */
  audit: AuditFn | null = null;
  /** Bảng ngoại trang đang dùng (mục 81; mặc định `COSMETICS`): test thay bằng bảng thử để thử mục mua / thưởng khi bảng thật mới có bộ khởi đầu. */
  cosmetics: readonly CosmeticDef[] = COSMETICS;
  /** NPC Thợ Tóc / bán ngoại trang (mặc định `COSMETIC_NPCS`, dữ liệu của E). */
  cosmeticNpcs: readonly CosmeticNpcDef[] = COSMETIC_NPCS;
  /**
   * Móc nguồn ngoại trang (mục 81): `WorldRoom` đặt (cấp qua `grantFromSource`, ghi chân linh); null (test, bench) = không cấp. Gọi SAU khi sự kiện nguồn đã xong
   * (trả xong nhiệm vụ `quest`); thành tựu KHÔNG đi đường này (cấp TRONG cùng lần ghi của `grantDue`).
   */
  onCosmeticDue: ((sid: string, kind: "quest" | "boss", id: string) => void) | null = null;
  /**
   * Móc thưởng tầng Vô Nhai Uyên (T2.3): `WorldRoom` đặt; `systems/tower.ts` gọi MỖI người đủ điều kiện khi tầng `floor` vừa thắng. Hook ghi sổ `Soul.tower` (`towerRecordWin`, TRƯỚC khi trao)
   * rồi trao Linh thạch / đồ; null (test đơn vị, bench) = không thưởng, tiến độ không ghi.
   */
  onTowerWin: ((sid: string, floor: number) => void) | null = null;
  /** Đổi ví từ ngần này trở lên (cộng hoặc trừ) thì ghi `wallet.big`. Infinity = không ghi. */
  auditCoinMin = Infinity;

  constructor(
    readonly state: WorldState,
    readonly events: WorldEvents,
    /** Bản đồ của phòng này: ô, va chạm, trấn. Mọi system đọc từ đây, không đọc hằng toàn cục (#123). */
    readonly map: GameMap,
    /** Kênh chung giữa các phòng (đội, tìm người ở phòng khác). Bỏ trống: một hub riêng, thế giới đứng một mình. */
    readonly hub: Hub = new Hub(),
  ) {
    this.interest = new Interest(map.worldW, map.worldH);
    hub.worlds.add(this);
  }

  /** Thế giới ngừng chạy (phòng đóng): người ở phòng khác không còn tìm thấy người ở đây. */
  dispose() {
    this.hub.worlds.delete(this);
  }

  /**
   * Người chơi còn sống và đang trong phòng; null nếu không. Đang mở hộp thoại chặn đường (mục 52) cũng là `null`: nhân vật bị KHOÁ (không đánh, dùng chiêu / đan, nhặt, qua cổng,
   * mở bí cảnh... trong tối đa `AMBUSH_OFFER_MS`); `systems/ambush.ts` tự tra `state` / `ctrl` nên vẫn nhận được lựa chọn.
   */
  ready(sessionId: string): { p: Player; c: PlayerCtrl } | null {
    const p = this.state.players.get(sessionId);
    const c = this.ctrl.get(sessionId);
    if (!p || !c || p.dead || c.ambush?.offer !== undefined) return null;
    return { p, c };
  }
}

/**
 * Cộng dồn `amount` vào acc[key], trả về phần nguyên để ghi vào state, giữ lại phần lẻ.
 * Hồi máu / tu vi mỗi tick chỉ là số lẻ nhỏ: ghi thẳng vào state thì trường đó đổi 20 lần/giây
 * và mỗi lần gửi một số thực 8 byte cho mọi client. Ghi phần nguyên thì chỉ đổi khi đủ 1 đơn vị.
 */
export function takeWhole<K extends string>(
  acc: Record<K, number>,
  key: K,
  amount: number,
): number {
  const v = acc[key] + amount;
  const n = Math.floor(v);
  acc[key] = v - n;
  return n;
}

/**
 * Bước lượng tử hóa góc nhìn ghi vào state (π/16 = 11,25°, 32 hướng). Chọn bước chia hết π/4 để các ranh giới
 * hướng của client (±45°, ±135° trong dirFromAngle, ±90° khi lật sprite) trùng mép ô: hướng hiển thị không đổi.
 */
export const ANGLE_STEP = Math.PI / 16;

/**
 * Góc nhìn để ghi vào state (`angle` của người / quái): làm tròn về giữa ô ANGLE_STEP.
 * Góc này chỉ để client vẽ hướng; server tính trúng đòn bằng góc chính xác (tin nhắn / vị trí), không đọc lại.
 * Vì sao: nhắm liên tục (bot, cần joystick) đổi góc gần như mỗi tick, mỗi lần gửi 5 byte cho mọi client đang thấy.
 * Cắt về 32 hướng thì chỉ đổi khi sang ô khác, schema bỏ qua việc gán lại giá trị y hệt.
 */
export const quantAngle = (a: number) => (Math.floor(a / ANGLE_STEP) + 0.5) * ANGLE_STEP;

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const angleDiff = (a: number, b: number) =>
  Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
