// Hàm MẪU của giao diện `?debug`, test, F / B (tách khỏi `social.ts` ở #2425: chỉ `panels/debug-samples.ts` nạp lười + test dùng). Khớp kiểu thật, tất định.
import { MONSTER_BY_ID } from "./game";
import {
  BOARD_PK_MIN_GAMES,
  BOARD_SIZE,
  rankBoard,
  type BoardId,
  type BoardMine,
  type BoardRow,
  type BoardsMsg,
} from "./social-boards";
import {
  worldBossNoneMsg,
  type WorldBossMsg,
  type WorldBossMsgPhase,
  type WorldBossSlot,
} from "./social-world-boss";
import type { AchievementsMsg } from "./social-achievements";

/** Mẫu 2 khung giờ (12:00 và 21:00) dùng loài trùm có sẵn, cho test và giao diện thử; KHÔNG phải dữ liệu thật. */
export function sampleWorldBossSchedule(): WorldBossSlot[] {
  return [
    {
      id: "mau_trua",
      hour: 12,
      minute: 0,
      boss: "thien_han_vuong",
      mapId: "han_van",
      durationMin: 30,
      announceMin: [10, 5, 1],
      reward: { exp: 1000, coin: 200, top: { itemId: "dai_hoi_huyet_dan", count: 1 } },
    },
    {
      id: "mau_toi",
      hour: 21,
      minute: 0,
      boss: "hac_giao",
      mapId: "am_suong",
      durationMin: 30,
      announceMin: [10, 5, 1],
      reward: { exp: 800, coin: 150 },
    },
  ];
}

// ---------- Hàm mẫu (giao diện `?debug`, test, F / B dùng chung; khớp kiểu thật, tất định) ----------

const SAMPLE_NAMES = [
  "Tô Vân Hạc",
  "Hạ Thanh Linh",
  "Mạc Khinh Trần",
  "Ngô Tử Khiêm",
  "Bùi Chấn Nhạc",
];

/** Biến thể của `mine` trong bảng mẫu: `top` (hạng 3, trong top), `outside` (hạng 47 ngoài top 20, có `row`), `test` / `min_games` / `none` (không hạng, kèm lý do; `min_games` có `need`). */
export type SampleBoardVariant = "top" | "outside" | "test" | "min_games" | "none";

/** Bảng MẪU cho `board` (không có dữ liệu thật): `n` dòng đã xếp hạng + `mine` theo `variant` (mặc định hạng 3). Tất định theo (`board`, `n`, `variant`). */
export function sampleBoards(
  board: BoardId,
  n = 5,
  variant: SampleBoardVariant = "top",
): BoardsMsg {
  const rows: BoardRow[] = [];
  for (let i = 0; i < Math.min(n, BOARD_SIZE); i++) {
    const name =
      board === "tongmon"
        ? `Tông ${SAMPLE_NAMES[i % 5].split(" ")[0]} ${i + 1}`
        : `${SAMPLE_NAMES[i % 5]} ${i + 1}`;
    rows.push(sampleBoardRow(board, i, name));
  }
  const ranked = rankBoard(board, rows);
  let mine: BoardMine;
  switch (variant) {
    case "outside": {
      const row = { ...sampleBoardRow(board, 46, "Người Chơi Hiện Tại"), rank: 47 };
      mine = { rank: 47, row };
      break;
    }
    case "test":
      mine = { rank: null, reason: "test" };
      break;
    case "min_games":
      mine = { rank: null, reason: "min_games", need: Math.max(1, BOARD_PK_MIN_GAMES - 4) };
      break;
    case "none":
      mine = { rank: null, reason: "none" };
      break;
    default: {
      const row = ranked[2];
      mine = row ? { rank: row.rank, row } : { rank: null, reason: "none" };
    }
  }
  return { board, rows: ranked, mine, ageMs: 90_000 };
}

/** Dòng mẫu thứ `i` (số liệu giảm dần theo `i`) của `board`. */
function sampleBoardRow(board: BoardId, i: number, name: string): BoardRow {
  const base: BoardRow = { rank: i + 1, name };
  if (i === 1 && board !== "tuvi") base.test = true;
  if (i === 0) base.titleId = "kp1";
  switch (board) {
    case "tuvi":
      Object.assign(base, { realm: 3, tier: 2 - (i % 3), exp: Math.max(0, 90_000 - i * 7_000) });
      break;
    case "linhhon":
      Object.assign(base, { step: Math.max(1, 30 - i * 2), kiep: Math.max(1, 12 - i) }); // bậc TRONG thang (bậc cao nhất là 33), để giao diện đổi ra tên cảnh giới được
      break;
    case "tongmon":
      Object.assign(base, {
        level: Math.max(1, 5 - Math.min(4, i)),
        points: Math.max(0, 40_000 - i * 5_000),
        members: Math.max(1, 20 - i * 2),
      });
      break;
    case "pk":
      Object.assign(base, { won: Math.max(0, 60 - i * 8), lost: 10 + i * 3 });
      break;
  }
  return base;
}

/** Biến thể của `ended` / `live` trong tin trùm mẫu: `killed` (mặc định, có thưởng), `fled`, `cancelled`, `below` (hạ được nhưng người xem CHƯA đủ ngưỡng: không thưởng; với `live`: `mine.eligible: false`). */
export type SampleWorldBossVariant = "killed" | "fled" | "cancelled" | "below";

/** Tin `worldBoss` MẪU cho `phase` (dùng lịch mẫu `sampleWorldBossSchedule`); `none` = không có sự kiện. */
export function sampleWorldBossEvent(
  phase: WorldBossMsgPhase = "live",
  variant: SampleWorldBossVariant = "killed",
): WorldBossMsg {
  if (phase === "none") return worldBossNoneMsg();
  const slot = sampleWorldBossSchedule()[0];
  const base: WorldBossMsg = {
    phase,
    id: slot.id,
    name: MONSTER_BY_ID[slot.boss]?.name ?? slot.boss,
    mapId: slot.mapId,
  };
  if (phase === "soon") return { ...base, startsInMs: 5 * 60_000 };
  if (phase === "live")
    return {
      ...base,
      endsInMs: 22 * 60_000,
      hpPct: 64,
      top: [
        { name: SAMPLE_NAMES[0], pts: 61_000, pct: 31.2, titleId: "tr1" },
        { name: SAMPLE_NAMES[1], pts: 44_000, pct: 22.5 },
        { name: SAMPLE_NAMES[2], pts: 30_000, pct: 15.3 },
      ],
      mine:
        variant === "below"
          ? { pts: 900, pct: 0.4, eligible: false }
          : { pts: 9_000, pct: 4.6, eligible: true },
    };
  if (variant === "fled" || variant === "cancelled") return { ...base, outcome: variant };
  if (variant === "below") return { ...base, outcome: "killed" };
  return {
    ...base,
    outcome: "killed",
    reward: { exp: 46, coin: 9, item: { itemId: "dai_hoi_huyet_dan", count: 1 } },
  };
}

/** Sổ thành tựu MẪU (đúng `Soul.social` rút gọn): đã đạt `kiep_2`, đang dở `pk_thang_10`. */
export function sampleAchievements(): AchievementsMsg {
  return {
    ach: { kiep_2: "2026-11-17T08:00:00.000Z" },
    counters: { kiep: 2, pk_won: 6, "boss:mang": 0 },
    title: "lh2",
  };
}
