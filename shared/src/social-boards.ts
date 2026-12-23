// BẢNG XẾP HẠNG (M9, tách khỏi `social.ts` ở #2425: giữ gói khởi động nhỏ; panel Xã hội nạp lười). Hợp đồng chung: xem đầu `social.ts`.
// ---------- Bảng xếp hạng ----------

export const BOARD_IDS = ["tuvi", "linhhon", "tongmon", "pk"] as const;
export type BoardId = (typeof BOARD_IDS)[number];

/** Số dòng mỗi bảng. */
export const BOARD_SIZE = 20;
/** Làm mới bản chụp mỗi chừng này (ms): KHÔNG mỗi tick. */
export const BOARD_REFRESH_MS = 5 * 60_000;
/** Số bản ghi tối đa một lần quét kho để xếp hạng. */
export const BOARD_SCAN_MAX = 5000;
/** Bảng PK: cần ít nhất chừng này trận (thắng + thua) mới lên bảng. */
export const BOARD_PK_MIN_GAMES = 10;
/** Bảng PK: một CẶP linh hồn chỉ tính tối đa chừng này trận thắng mỗi ngày (chống đổi thắng). */
export const BOARD_PK_PAIR_DAY_CAP = 3;

/** Một dòng của bảng (số liệu THÔ; trường nào có phụ thuộc bảng, xem `BOARD_COLUMNS`). `test: true` = tài khoản có `TEST_EXP_MULT` (chỉ xuất hiện ở các bảng KHÔNG phải `tuvi`). */
export interface BoardRow {
  rank: number;
  /** Đạo hiệu (bảng `tongmon`: tên tông môn). */
  name: string;
  titleId?: string;
  test?: true;
  realm?: number;
  tier?: number;
  exp?: number;
  /** Bậc cảnh giới (`stepOf`). */
  step?: number;
  kiep?: number;
  /** Cấp tông (`sectLevelOf`). */
  level?: number;
  /** Tổng cống hiến của tông. */
  points?: number;
  members?: number;
  won?: number;
  lost?: number;
}

/**
 * Hiển thị cột: `realm` (bảng `tuvi`) = `realmLabel(row.realm, row.tier)`; `step` (bảng `linhhon`, bậc cao nhất từng đạt) = `realmOfStep(row.step)` rồi `realmLabel`; `level` = cấp tông; còn lại là số thô.
 */
export interface BoardColumn {
  /** Trường của `BoardRow` cần hiển thị. */
  key: Exclude<keyof BoardRow, "rank" | "name" | "titleId" | "test">;
  /** Tiêu đề cột (tiếng Việt). */
  label: string;
}

/** Cột của từng bảng, theo thứ tự hiển thị (sau cột hạng và đạo hiệu). */
export const BOARD_COLUMNS: Readonly<Record<BoardId, readonly BoardColumn[]>> = {
  tuvi: [
    { key: "realm", label: "Cảnh giới" },
    { key: "exp", label: "Tu vi" },
  ],
  linhhon: [
    { key: "step", label: "Cảnh giới cao nhất" },
    { key: "kiep", label: "Kiếp" },
  ],
  tongmon: [
    { key: "level", label: "Cấp" },
    { key: "points", label: "Cống hiến" },
    { key: "members", label: "Thành viên" },
  ],
  pk: [
    { key: "won", label: "Thắng" },
    { key: "lost", label: "Thua" },
  ],
};

export const BOARD_LABELS: Readonly<Record<BoardId, string>> = {
  tuvi: "Tu vi",
  linhhon: "Linh hồn",
  tongmon: "Tông môn",
  pk: "Thách đấu",
};

/** Đọc `boardsGet`: `board` phải là bảng CÓ THẬT (tra bằng `hasOwnProperty` qua danh sách), hoặc `null`. */
export function parseBoardsGet(raw: unknown): BoardId | null {
  if (raw === null || typeof raw !== "object") return null;
  const b = (raw as { board?: unknown }).board;
  return typeof b === "string" && (BOARD_IDS as readonly string[]).includes(b)
    ? (b as BoardId)
    : null;
}

/** Lý do không có hạng: `test` (tài khoản thử nghiệm không vào bảng tu vi), `min_games` (PK chưa đủ `BOARD_PK_MIN_GAMES` trận, `need` = số trận còn thiếu), `none` (chưa có dữ liệu / ngoài top quét). */
export type BoardNoRank = "test" | "min_games" | "none";

export interface BoardMine {
  /** Hạng của mình (1 = đầu), `null` nếu không có hạng. */
  rank: number | null;
  reason?: BoardNoRank;
  need?: number;
  /** Dòng của chính mình (kể cả khi ngoài top 20) để hiện số liệu; vắng khi `rank` null mà không có số liệu. */
  row?: BoardRow;
}

/** Server -> client: một bảng. `ageMs` = tuổi bản chụp (làm mới mỗi `BOARD_REFRESH_MS`). */
export interface BoardsMsg {
  board: BoardId;
  rows: BoardRow[];
  mine: BoardMine;
  ageMs: number;
}

const num = (v: number | undefined): number => (typeof v === "number" ? v : 0);

/**
 * So hai dòng của `board` (âm = `a` đứng trước). Khoá: `tuvi` (cảnh giới, bậc, tu vi giảm dần), `linhhon` (bậc cao nhất, kiếp), `tongmon` (cấp, cống hiến), `pk` (thắng, rồi tỉ lệ thắng).
 * Mọi bảng đồng hạng thì xếp theo đạo hiệu (không phân biệt hoa thường) để kết quả TẤT ĐỊNH.
 */
export function compareBoardRows(board: BoardId, a: BoardRow, b: BoardRow): number {
  let d = 0;
  switch (board) {
    case "tuvi":
      d = num(b.realm) - num(a.realm) || num(b.tier) - num(a.tier) || num(b.exp) - num(a.exp);
      break;
    case "linhhon":
      d = num(b.step) - num(a.step) || num(b.kiep) - num(a.kiep);
      break;
    case "tongmon":
      d = num(b.level) - num(a.level) || num(b.points) - num(a.points);
      break;
    case "pk": {
      const ga = num(a.won) + num(a.lost);
      const gb = num(b.won) + num(b.lost);
      d = num(b.won) - num(a.won) || (gb ? num(b.won) / gb : 0) - (ga ? num(a.won) / ga : 0);
      break;
    }
  }
  if (d !== 0) return d;
  return a.name.toLowerCase().localeCompare(b.name.toLowerCase(), "vi");
}

/** Xếp `rows` theo `board` (không sửa đối số), cắt `BOARD_SIZE`, đánh `rank` 1..n. */
export function rankBoard(
  board: BoardId,
  rows: readonly BoardRow[],
  size = BOARD_SIZE,
): BoardRow[] {
  return [...rows]
    .sort((a, b) => compareBoardRows(board, a, b))
    .slice(0, size)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}
