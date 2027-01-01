/**
 * Dữ liệu và luật của kho tờ HÌNH CHIÊU TRÙM CT-xx (#2987, hạ tầng CT; `docs/THIET_KE_DO_HOA_TU_LAM.md` mục "Hiệu ứng riêng cho chiêu TRÙM"): logic THUẦN (không Phaser, không DOM). Mỗi tờ là hình của MỘT chiêu
 * của MỘT trùm lúc đòn NỔ (vẽ 1:1 với tầm thật của `shape` ở `shared/src/bosses.ts`), nạp LƯỜI theo trùm đang đánh vào kho LRU của `HuStore` (`ct-textures.ts`), KHÔNG precache, bậc Thấp không nạp.
 *
 *  - Khoá tra của client là cặp (`boss`, `chieu`) = (`BossDef.kind`, `BossAbility.id`): `fx` `bossCast` mang `ability`, trùm thì tra `kind` qua `monKind`. Mỗi cặp có DUY NHẤT một tờ (`ct-dong-goi.mjs` ném lỗi nếu trùng).
 *  - Trần số tờ theo bậc (`CT_STORE_CAP_BY_TIER`) khớp `static.ctFx.capByTier` của `client/perf-budget.json` (`check:budget` cộng ca xấu nhất vào VRAM; `ct-store.test.ts` canh hai nơi khớp nhau).
 *  - `manifest.json` KHÔNG tin (tệp tĩnh nhưng có thể hỏng / cũ): mục sai bị bỏ, client giữ hình báo trước cũ cho chiêu đó (CT chỉ là phần hình lúc đòn nổ, vùng báo `warn` của máy chủ giữ nguyên).
 */
import { HU_ID_RE, parseHuManifest, type HuCat, type HuSheetInfo } from "./hu-store";

/** Số tờ giữ tối đa theo bậc đồ hoạ. Tờ ~1,0-1,3 MB RGBA (lớn nhất 1,27 MB, bốn tờ lớn nhất 5,0 MB): Thấp 0 (giữ vẽ cũ, VRAM Thấp sát trần 48 MB), Vừa 4 (dư VRAM Vừa chỉ ~6 MB), Cao / Rất cao 12 (đủ trùm nhiều chiêu nhất: 7). */
export const CT_STORE_CAP_BY_TIER = { low: 0, mid: 4, high: 12, ultra: 12 } as const;
export type CtTier = keyof typeof CT_STORE_CAP_BY_TIER;

export const CT_MANIFEST_URL = "/assets/fx-ct/manifest.json";
/** id tờ (`CT-01` -> `ct_01`): vừa là tên tệp vừa là khoá kho; `HU_ID_RE` không nhận gạch ngang. */
export const CT_ID_RE = /^ct_\d{2,3}(_len|_xuong)?$/;
/** Tờ phụ `ct_xx_len` / `ct_xx_xuong` (#3337): hình của tờ gốc `ct_xx` vẽ cho đòn đánh lên / xuống, vật đứng không bị nằm ngang. */
const CT_DOC_RE = /^(ct_\d{2,3})_(len|xuong)$/;
const KEY_RE = /^[a-z][a-z0-9_]{0,63}$/;

/** Đường dẫn tờ `id`: chỉ id đúng dạng `ct_xx` (không bao giờ ghép đường dẫn từ chuỗi tuỳ ý). */
export function ctSheetUrl(id: string): string | undefined {
  return typeof id === "string" && CT_ID_RE.test(id) && HU_ID_RE.test(id)
    ? `/assets/fx-ct/${id}.png`
    : undefined;
}

/** Khoá tra (trùm, chiêu). */
export const ctKey = (boss: string, chieu: string): string => `${boss}/${chieu}`;

/**
 * Hình chiêu THẬT của máy chủ mà client cần để vẽ, ghi vào manifest lúc đóng gói (`ct-dong-goi.mjs` `hinhCua`): gói client CẮT trường chỉ-máy-chủ của `BOSSES` lúc dựng nên `BOSS_BY_KIND` ở client không còn
 * `telegraphMs` và các số theo hình (`r`, `ttlMs`, `ms`, `gapMs`...) của chiêu (E2E Chrome thật bắt được: bán kính của hình chiêu là `undefined`). `t` = loại hình (`BossShape["t"]`), `tele` = báo trước (ms); `r` bán kính vùng (rơi tại chỗ, vũng, mưa;
 * dịch chuyển: bán kính nổ); `ttlMs` vũng tồn tại; `ms` giáp kéo dài; `count`, `gapMs` số vòng và nhịp của mưa.
 */
export interface CtHinh {
  t: string;
  tele: number;
  r?: number;
  ttlMs?: number;
  ms?: number;
  count?: number;
  gapMs?: number;
}
const HINH_T = new Set([
  "circleAt",
  "ring",
  "cone",
  "line",
  "charge",
  "rain",
  "pull",
  "pool",
  "blink",
  "summon",
  "buff",
  "heal",
]);
/** Số dương hữu hạn <= 1e6 hoặc `undefined`. */
const posNum = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isFinite(v) && v > 0 && v <= 1_000_000 ? v : undefined;
/** `undefined` khi thiếu / sai (tờ vẫn dùng được cho phần kho, nhưng lớp vẽ bỏ qua vì không biết hình chiêu). */
export function parseCtHinh(raw: unknown): CtHinh | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (typeof r.t !== "string" || !HINH_T.has(r.t)) return undefined;
  const tele = r.tele === 0 ? 0 : posNum(r.tele); // 0: hộ thể ra ngay, không báo trước
  if (tele === undefined) return undefined;
  const h: CtHinh = { t: r.t, tele };
  for (const k of ["r", "ttlMs", "ms", "count", "gapMs"] as const) {
    if (r[k] === undefined) continue;
    const v = posNum(r[k]);
    if (v === undefined) return undefined; // có mà sai: bỏ cả `hinh`
    h[k] = v;
  }
  return h;
}

/** Tờ trong manifest: dữ liệu `HuSheetInfo` + định danh chiêu + cách đặt hình. */
export interface CtSheetInfo extends HuSheetInfo {
  /** `BossDef.kind` */
  boss: string;
  /** `BossAbility.id` */
  chieu: string;
  /** Hình ĐI THEO thân trùm (chiêu lao, giáp, hồi máu...): vị trí lấy từ thân trùm mỗi khung; không có thì đặt tại chỗ lúc nổ. */
  bam: boolean;
  /** Hệ số phóng khi vẽ (1 = nguyên cỡ; 2 = tờ vẽ NỬA cỡ cho chiêu tầm lớn, game phóng gấp đôi). */
  tiLe: number;
  /** Số khung VẬN đòn ở đầu tờ (mục 139): chạy trước, khung số `van` rơi đúng lúc đòn nổ. Thiếu = 0 (khung đầu là lúc nổ). */
  van?: number;
  /** Hình chiêu thật của máy chủ (`CtHinh`); thiếu / sai thì `CtLayer` không vẽ chiêu này. */
  hinh?: CtHinh;
  /** Id tờ phụ cho đòn đánh lên / xuống (chỉ chiêu có vật đứng, #3337); thiếu hướng nào thì hướng đó xoay tờ gốc. */
  doc?: { len?: string; xuong?: string };
}
export interface CtManifest {
  sheets: Record<string, CtSheetInfo>;
  /** `ctKey(boss, chieu)` -> id tờ */
  byKey: ReadonlyMap<string, string>;
  /** `boss` -> các id tờ của trùm (theo thứ tự trong manifest) */
  byBoss: ReadonlyMap<string, readonly string[]>;
}

/**
 * Đọc `manifest.json`. Sai dạng -> `undefined`; mục sai (id không phải `ct_xx`, thiếu `boss` / `chieu`, `ti_le` ngoài 1..4, `bam` không phải `true`, khoảng khung sai...) bị BỎ. Hai tờ trùng cặp (trùm, chiêu): giữ tờ đầu
 * (mã nhỏ hơn theo thứ tự manifest), bỏ tờ sau, vì mỗi cặp chỉ có một hình.
 */
export function parseCtManifest(raw: unknown): CtManifest | undefined {
  const base = parseHuManifest(raw);
  if (!base) return undefined;
  const rs = (raw as { sheets: Record<string, unknown> }).sheets;
  const sheets: Record<string, CtSheetInfo> = Object.create(null) as Record<string, CtSheetInfo>;
  const byKey = new Map<string, string>();
  const byBoss = new Map<string, string[]>();
  for (const [id, info] of Object.entries(base.sheets)) {
    if (!CT_ID_RE.test(id)) continue;
    const e = rs[id] as {
      boss?: unknown;
      chieu?: unknown;
      bam?: unknown;
      ti_le?: unknown;
      van?: unknown;
    };
    if (typeof e.boss !== "string" || !KEY_RE.test(e.boss)) continue;
    if (typeof e.chieu !== "string" || !KEY_RE.test(e.chieu)) continue;
    if (e.bam !== undefined && e.bam !== true) continue;
    const tiLe = e.ti_le === undefined ? 1 : e.ti_le;
    if (typeof tiLe !== "number" || !Number.isInteger(tiLe) || tiLe < 1 || tiLe > 4) continue;
    const van = e.van;
    if (van !== undefined && !(Number.isInteger(van) && (van as number) > 0 && (van as number) < info.frames)) continue; // prettier-ignore
    const key = ctKey(e.boss, e.chieu);
    if (byKey.has(key)) continue;
    byKey.set(key, id);
    const ds = byBoss.get(e.boss) ?? [];
    ds.push(id);
    byBoss.set(e.boss, ds);
    const hinh = parseCtHinh((e as { hinh?: unknown }).hinh);
    sheets[id] = {
      ...info,
      boss: e.boss,
      chieu: e.chieu,
      bam: e.bam === true,
      tiLe,
      ...(van !== undefined ? { van: van as number } : {}),
      ...(hinh ? { hinh } : {}),
    };
  }
  // Tờ phụ: chỉ nhận khi `goc` đúng tên, tờ gốc hợp lệ và cùng số khung (giờ phát tính theo tờ gốc); mọi thứ ngoài hình lấy của tờ gốc
  for (const [id, info] of Object.entries(base.sheets)) {
    const m = CT_DOC_RE.exec(id);
    if (!m) continue;
    const goc = Object.hasOwn(sheets, m[1]!) ? sheets[m[1]!] : undefined;
    if (!goc || (rs[id] as { goc?: unknown }).goc !== m[1] || info.frames !== goc.frames) continue;
    const { doc, ...chung } = goc;
    goc.doc = { ...doc, [m[2]!]: id };
    // `cat` / `pha` là của riêng từng tờ: không để bảng cắt của tờ gốc lọt sang
    const { cat: _cat, pha: _pha, ...khac } = chung;
    sheets[id] = { ...khac, ...info };
    byBoss.get(goc.boss)!.push(id); // sau mọi tờ gốc: kho chật thì tờ phụ bị bỏ trước
  }
  return { sheets, byKey, byBoss };
}

/** Số byte RGBA của một tờ đã nạp (đối chiếu ngân sách VRAM). */
export const ctLoadedBytes = (
  info: Pick<CtSheetInfo, "w" | "h" | "frames"> & { cat?: HuCat },
): number => (info.cat ? info.cat.w * info.cat.h * 4 : info.w * info.frames * info.h * 4);
