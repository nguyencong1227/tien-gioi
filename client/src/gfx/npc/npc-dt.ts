/**
 * NPC NHIỀU KHUNG (#3114; `docs/THIET_KE_DO_HOA_TU_LAM.md` mục 5c): dữ liệu và luật THUẦN (không Phaser, không DOM). Gói `client/public/assets/npc-dt/` (N, #3127) có 68 NPC, mỗi người một tệp dải ngang
 * `w * frames` x `h` và một bảng ở `manifest.json`: `neo` (điểm trùng tâm hình đứng `npc-<id>` của atlas chính), `tho` (8 khung đứng thở + `ms`) và `nghe` (8 khung động tác theo nghề + `ms`); khung 0 của cả hai là
 * hình đứng nên chuyển qua lại không giật.
 *
 *  - `manifest.json` KHÔNG tin (tệp tĩnh nhưng có thể hỏng / cũ): mục sai bị bỏ, NPC đó giữ hình đứng.
 *  - Tên tệp chỉ nhận `npc-NN.png` / `nt-NN.png` (không bao giờ ghép đường dẫn từ chuỗi tuỳ ý).
 *  - Nhịp: `THO_LOOPS` vòng đứng thở rồi MỘT vòng động tác, lặp mãi; mỗi NPC lệch pha theo băm ổn định của id (tất định, không `Math.random`) nên cả trấn không cử động đồng loạt.
 */
export const NPC_DT_MANIFEST_URL = "/assets/npc-dt/manifest.json";
/** Số vòng đứng thở giữa hai lần làm động tác theo nghề. */
export const NPC_DT_THO_LOOPS = 3;
/** Số khung mỗi động tác (đứng thở, theo nghề): bảng của N luôn đủ 8 khung. */
export const NPC_DT_FRAMES_PER_MOVE = 8;

const TEP_RE = /^(?:npc|nt)-\d{2,3}\.png$/;
const ID_RE = /^[a-z][a-z0-9_]{0,63}$/;

export interface NpcDtMove {
  /** Chỉ số khung trong dải, đúng 8 phần tử */
  khung: readonly number[];
  /** Mỗi khung hiện bấy nhiêu ms */
  ms: number;
}
export interface NpcDtSheet {
  /** id NPC (khoá bảng, đúng `Npc.id` ở `shared`) */
  id: string;
  /** Tên tệp (`npc-02.png`) */
  tep: string;
  /** Cỡ MỘT khung (px) và số khung của dải */
  w: number;
  h: number;
  frames: number;
  /** Điểm trùng tâm hình đứng (px, trong khung) */
  neo: readonly [number, number];
  tho: NpcDtMove;
  nghe: NpcDtMove;
}

/** Đường dẫn tệp của tờ `tep`; không đúng dạng thì `undefined`. */
export function npcDtUrl(tep: string): string | undefined {
  return typeof tep === "string" && TEP_RE.test(tep) ? `/assets/npc-dt/${tep}` : undefined;
}

const isInt = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;

function parseMove(raw: unknown, frames: number): NpcDtMove | undefined {
  if (raw === null || typeof raw !== "object") return undefined;
  const r = raw as { khung?: unknown; ms?: unknown };
  if (!Array.isArray(r.khung) || r.khung.length !== NPC_DT_FRAMES_PER_MOVE) return undefined;
  if (!r.khung.every((k) => isInt(k, 0, frames - 1))) return undefined;
  if (!isInt(r.ms, 20, 2000)) return undefined;
  return { khung: [...(r.khung as number[])], ms: r.ms };
}

/**
 * Đọc `manifest.json`. Sai dạng -> bảng rỗng; từng mục sai (id lạ, tên tệp lạ, cỡ ngoài 8..128 px, 1..32 khung, `neo` ngoài khung, khung ngoài dải, thiếu `tho` / `nghe`) bị BỎ, mục đúng vẫn dùng.
 */
export function parseNpcDtManifest(raw: unknown): ReadonlyMap<string, NpcDtSheet> {
  const out = new Map<string, NpcDtSheet>();
  if (raw === null || typeof raw !== "object") return out;
  const sheets = (raw as { sheets?: unknown }).sheets;
  if (sheets === null || typeof sheets !== "object" || Array.isArray(sheets)) return out;
  for (const [id, e0] of Object.entries(sheets as Record<string, unknown>)) {
    if (!ID_RE.test(id) || e0 === null || typeof e0 !== "object") continue;
    const e = e0 as Record<string, unknown>;
    if (typeof e.tep !== "string" || !TEP_RE.test(e.tep)) continue;
    if (!isInt(e.w, 8, 128) || !isInt(e.h, 8, 128) || !isInt(e.frames, 1, 32)) continue;
    const neo = e.neo;
    if (!Array.isArray(neo) || neo.length !== 2) continue;
    if (!isInt(neo[0], 0, e.w) || !isInt(neo[1], 0, e.h)) continue;
    const tho = parseMove(e.tho, e.frames);
    const nghe = parseMove(e.nghe, e.frames);
    if (!tho || !nghe) continue;
    out.set(id, {
      id,
      tep: e.tep,
      w: e.w,
      h: e.h,
      frames: e.frames,
      neo: [neo[0], neo[1]],
      tho,
      nghe,
    });
  }
  return out;
}

/** Băm ổn định của chuỗi (FNV-1a 32 bit, không dấu): độ lệch pha riêng của từng NPC. */
export function npcDtHash(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Độ dài một chu kỳ (ms): `THO_LOOPS` vòng đứng thở + một vòng động tác theo nghề. */
export function npcDtCycleMs(s: Pick<NpcDtSheet, "tho" | "nghe">): number {
  return NPC_DT_THO_LOOPS * NPC_DT_FRAMES_PER_MOVE * s.tho.ms + NPC_DT_FRAMES_PER_MOVE * s.nghe.ms;
}

/** Độ lệch pha (ms, trong một chu kỳ) của NPC `id`. */
export function npcDtPhaseMs(s: Pick<NpcDtSheet, "id" | "tho" | "nghe">): number {
  return npcDtHash(s.id) % npcDtCycleMs(s);
}

/**
 * Chỉ số khung (trong DẢI) hiện lúc `nowMs` của NPC `s`: đứng thở `THO_LOOPS` vòng rồi một vòng động tác, lệch pha theo id. `nowMs` không hữu hạn hoặc âm thì khung 0 (hình đứng).
 */
export function npcDtFrameAt(s: NpcDtSheet, nowMs: number): number {
  if (!Number.isFinite(nowMs) || nowMs < 0) return 0;
  const cycle = npcDtCycleMs(s);
  const t = (nowMs + npcDtPhaseMs(s)) % cycle;
  const thoMs = NPC_DT_THO_LOOPS * NPC_DT_FRAMES_PER_MOVE * s.tho.ms;
  if (t < thoMs) {
    const k = Math.floor((t % (NPC_DT_FRAMES_PER_MOVE * s.tho.ms)) / s.tho.ms);
    return s.tho.khung[Math.min(NPC_DT_FRAMES_PER_MOVE - 1, k)]!;
  }
  const k = Math.floor((t - thoMs) / s.nghe.ms);
  return s.nghe.khung[Math.min(NPC_DT_FRAMES_PER_MOVE - 1, k)]!;
}
