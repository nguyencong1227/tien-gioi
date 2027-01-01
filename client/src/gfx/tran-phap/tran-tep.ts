// Gói hình trận pháp `assets/fx-tran/` (#3508; `npm run tran:dong-goi -w client`): bậc nào nạp tờ nào, khung nào trong tờ. Hàm thuần, không đụng Phaser.
// Bậc Thấp / Vừa chỉ nạp MỘT tờ một khung (VRAM gần chạm trần); trận loại khác lúc đó còn vòng mép vẽ bằng mã và vật dựng (`vat.png`), nên vẫn nhận ra được.
import { TRAN_PCT_MAX, type TranPhapLoai } from "@tien-gioi/shared";
import { TRAN_KHUNG, type TranPha } from "./tran-zones";

export type TranTier = "low" | "mid" | "high" | "ultra";
/** `khung`: tờ đủ khung hay tờ một khung; `tran`: số tờ lớp đất nằm cùng lúc. Khớp `static.tranPhap` ở `client/perf-budget.json` (test canh). */
export const TRAN_TEP_BY_TIER: Readonly<Record<TranTier, { khung: boolean; tran: number }>> = {
  low: { khung: false, tran: 1 },
  mid: { khung: false, tran: 1 },
  high: { khung: true, tran: 3 },
  ultra: { khung: true, tran: 3 },
};
const GOC = "/assets/fx-tran";
export const TRAN_MANIFEST_URL = `${GOC}/manifest.json`;
export const TRAN_VAT_URL = `${GOC}/vat.png`;
export const tranToUrl = (loai: TranPhapLoai, tier: TranTier): string =>
  `${GOC}/${loai}${TRAN_TEP_BY_TIER[tier].khung ? "" : "-1"}.png`;

/** Loại được nạp tờ lớp đất, theo thứ tự ưu tiên của người gọi (gần mình trước). */
export function tranLoaiNap(uuTien: Iterable<TranPhapLoai>, tier: TranTier): TranPhapLoai[] {
  return [...new Set(uuTien)].slice(0, TRAN_TEP_BY_TIER[tier].tran);
}

const DAU: Readonly<Record<TranPha, number>> = {
  dat: 0,
  song: TRAN_KHUNG.dat,
  tan: TRAN_KHUNG.dat + TRAN_KHUNG.song,
};
export const TRAN_SO_KHUNG = TRAN_KHUNG.dat + TRAN_KHUNG.song + TRAN_KHUNG.tan;
/** Số thứ tự khung trong tờ đủ khung, cũng là chỉ mục của `loai[...]` trong manifest. */
export const tranOKhung = (pha: TranPha, k: number): number => DAU[pha] + k;

/** Vật dựng của một khung, toạ độ tính từ tâm trận. `chan` null = nằm sát đất, dưới mọi thân. */
export interface TranVat {
  o: number;
  x: number;
  y: number;
  chan: number | null;
}
export interface TranManifest {
  w: number;
  h: number;
  neo: [number, number];
  vat: [number, number, number, number][];
  loai: Record<TranPhapLoai, TranVat[][]>;
}

const soNguyen = (a: unknown, n: number, tu: number, den: number): a is number[] =>
  Array.isArray(a) &&
  a.length === n &&
  a.every((v) => Number.isInteger(v) && (v as number) >= tu && (v as number) <= den);

/** Đọc manifest (có thể cũ / hỏng). Sai bất cứ đâu thì `undefined`: cả gói không dùng, trận còn vòng mép vẽ bằng mã. */
export function parseTranManifest(raw: unknown): TranManifest | undefined {
  const m = raw as Record<string, unknown> | null;
  if (!m || typeof m !== "object" || m.version !== 1) return undefined;
  const { w, h, neo, vat, loai, pha } = m;
  if (!soNguyen([w, h], 2, 1, 256) || !soNguyen(neo, 2, 0, 256)) return undefined;
  if (JSON.stringify(pha) !== JSON.stringify(TRAN_KHUNG)) return undefined;
  if (!Array.isArray(vat) || !vat.every((o) => soNguyen(o, 4, 0, 4096))) return undefined;
  const out = {} as TranManifest["loai"];
  for (const l of Object.keys(TRAN_PCT_MAX) as TranPhapLoai[]) {
    const ds = (loai as Record<string, unknown> | undefined)?.[l];
    if (!Array.isArray(ds) || ds.length !== TRAN_SO_KHUNG) return undefined;
    out[l] = [];
    for (const k of ds as unknown[]) {
      if (!Array.isArray(k)) return undefined;
      const vs: TranVat[] = [];
      for (const v of k as unknown[]) {
        if (!Array.isArray(v) || !soNguyen(v.slice(0, 3), 3, -256, 256)) return undefined;
        const [o, x, y, chan] = v as [number, number, number, unknown];
        if (!vat[o] || !(chan === null || Number.isInteger(chan))) return undefined;
        vs.push({ o, x, y, chan: chan as number | null });
      }
      out[l].push(vs);
    }
  }
  return { w: w as number, h: h as number, neo: neo as [number, number], vat: vat as TranManifest["vat"], loai: out }; // prettier-ignore
}
