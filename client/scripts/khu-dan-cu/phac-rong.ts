/* global console */
/** Khung chung cho bản phác mở rộng bản đồ (mục 131, 134): phần đang chạy giữ NGUYÊN TOẠ ĐỘ ở góc tây bắc, đất mới mở sang đông và nam. */
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { BLOCKING, T, formatTiledJson, type TiledMap } from "@tien-gioi/shared";
import { loangO, xa, type Diem } from "./phac-han-giao";

export interface BanPhac {
  readonly id: string;
  /** Cỡ phần cũ và cỡ mới (ô). */
  readonly cu: readonly [w: number, h: number];
  readonly moi: readonly [w: number, h: number];
  /** Chỗ bắt đầu dò đường: sân trạm. */
  readonly tram: Diem;
  /** Khu mới (tên tạm): tâm, bán kính ngang, dọc, bậc quái so với phần cũ. */
  readonly khu: readonly (readonly [ten: string, tam: Diem, rx: number, ry: number, bac: string])[];
  readonly dichChuyen: readonly (readonly [ten: string, cho: Diem, id: string])[];
  /** Loại ô của đất mới. */
  readonly o: (x: number, y: number) => T;
}

/** Khoảng cách tới đường gấp khúc gần nhất trong `ds`. */
export const toiDuong = (x: number, y: number, ds: readonly (readonly Diem[])[]) =>
  Math.min(...ds.flatMap((d) => d.slice(1).map((b, i) => xa(x, y, d[i]!, b))));

export const tepGame = (id: string) =>
  JSON.parse(readFileSync(new URL(`../../../shared/maps/${id}.json`, import.meta.url), "utf8")) as TiledMap; // prettier-ignore

/** Lớp ô của phần cũ, cắt từ tệp đang chạy (trước hay sau khi nới đều ra như nhau). */
export function oCu({ id, cu: [w, h] }: BanPhac, tep = tepGame(id)): number[] {
  const { data } = tep.layers[0] as { data: number[] };
  return Array.from({ length: w * h }, (_, i) => data[Math.floor(i / w) * tep.width + (i % w)]! - 1); // prettier-ignore
}

/** Lưới ô cỡ mới. Ba ô viền đông và nam của phần cũ: cây, đá theo đất mới để hai phần liền nhau; nước, đường, cỏ giữ tới sát viền, trừ chỗ đường mới nối vào cổng. */
export function luoi(p: BanPhac, co = oCu(p)): Uint8Array {
  const [[cw, ch], [w, h]] = [p.cu, p.moi];
  const g = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const t = x < cw && y < ch ? co[y * cw + x]! : undefined;
      const sau = x < cw - 3 && y < ch - 3;
      const vien = x === cw - 1 || y === ch - 1;
      const giu = t !== undefined && (sau || (!vien && t !== T.Tree && t !== T.Rock));
      const moi = giu && sau ? t : p.o(x, y);
      // đường mới chạy xuyên viền để nối liền vào chân cổng
      g[y * w + x] = giu && (moi !== T.Dirt || t === T.Water) ? t : moi;
    }
  return g;
}

/** Số bước đi bộ từ sân trạm; -1 là không tới được. */
export const buocTuTram = ({ moi: [w, h], tram }: BanPhac, g: Uint8Array) =>
  loangO(w, h, tram, (x, y) => x < 0 || y < 0 || x >= w || y >= h || BLOCKING.has(g[y * w + x]!)); // prettier-ignore

/** Tệp Tiled cỡ mới: chỉ thay kích thước và lớp `logic`; `map:build` sinh lại các lớp hình. */
export function tepBanDo(p: BanPhac, tep = tepGame(p.id), g = luoi(p, oCu(p, tep))): TiledMap {
  const [width, height] = p.moi;
  const data = Array.from(g, (t) => t + 1);
  const vat = tep.layers.filter((l) => l.type === "objectgroup");
  return { ...tep, width, height, layers: [{ ...tep.layers[0]!, width, height, data }, ...vat] } as TiledMap; // prettier-ignore
}

/** Chạy từ dòng lệnh: `npx tsx client/scripts/khu-dan-cu/phac-<tên>-rong.ts <tệp ra .json>`. */
export function chayPhac(p: BanPhac, tenTep: string) {
  if (!process.argv[2] || !process.argv[1]?.endsWith(tenTep)) return;
  writeFileSync(process.argv[2], formatTiledJson(tepBanDo(p)));
  const g = luoi(p);
  const d = buocTuTram(p, g);
  const k = ([x, y]: Diem) => d[Math.floor(y) * p.moi[0] + Math.floor(x)];
  for (const [ten, c] of [...p.khu, ...p.dichChuyen]) console.log(ten, k(c));
  const thoang = [...g.keys()].filter((i) => !BLOCKING.has(g[i]!));
  console.log("ô trống liền nhau", (thoang.filter((i) => d[i]! >= 0).length / thoang.length).toFixed(3), "cây", g.filter((t) => t === T.Tree).length); // prettier-ignore
}
