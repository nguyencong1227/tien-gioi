/**
 * Đóng mọi hình của một khu dân cư vào MỘT tờ (mục 114): hình giống hệt nhau chỉ giữ một bản, đồ chuyển động chỉ giữ một khung; đủ khung nằm ở tờ thứ hai.
 * Nhà và tường chặn đường nên mọi bậc máy đều phải vẽ, kể cả bậc Thấp (khác kỳ cảnh, bậc Thấp bỏ được): cỡ tờ phải nhỏ.
 */
import { TILE } from "@tien-gioi/shared";
import {
  KHU_DAN_CU_SCALE,
  type KhuDanCuData,
  type KhuDanCuVat,
} from "../../src/gfx/khu-dan-cu/data";
import { Surface } from "../avatar/surface.mjs";
import { xepTo } from "../ky-canh/xep-to";
import type { BoCuc } from "./bo-cuc";
import { khungYen, vatKhu } from "./vat-khu";

/** Trần bộ nhớ hình một khu, MB: bậc Thấp còn dư 5,9 / 48 MB (đo 26/12), chừa phần lớn cho việc khác. */
export const TRAN_MB = 1.2;
const DIEM_MB = (1024 * 1024) / 4;
/** Hình cao từ chừng này (px thế giới) thì che được người. */
export const CHE_PX = 3 * TILE;

type Khung = { ten: string; i: number; s: Surface };
type Neo = readonly [number, number];

function xep(khung: readonly Khung[], neo: ReadonlyMap<string, Neo>) {
  const xepXong = xepTo(khung, 512, TRAN_MB * DIEM_MB);
  // khu không có đồ chuyển động: tờ rỗng vẫn cao 1 điểm, PNG cao 0 thì trình duyệt coi là ảnh hỏng
  const to = { ...xepXong, cao: Math.max(1, xepXong.cao) };
  const o: Record<string, { neo: Neo; o: [number, number, number, number][] }> = {};
  for (const k of khung) o[k.ten] ??= { neo: neo.get(k.ten)!, o: [] };
  for (const { ten, i, s, x, y } of to.cho) o[ten]!.o[i] = [x, y, s.w, s.h];
  return { ...to, mb: (to.rong * to.cao) / DIEM_MB, khung: o };
}

export function dongTo(bc: BoCuc) {
  const ds = vatKhu(bc);
  const yen: Khung[] = [];
  const dong: Khung[] = [];
  const neo = new Map<string, Neo>();
  const ten = new Map<string, string>();
  const dem = new Map<string, number>();
  const vat: KhuDanCuVat[] = ds.map((m) => {
    const khoa = `${m.neo}:${m.khung.map((s) => `${s.w}x${s.h}:${Buffer.from(s.data).toString("base64")}`).join()}`;
    let v = ten.get(khoa);
    if (!v) {
      const n = dem.get(m.v) ?? 0;
      dem.set(m.v, n + 1);
      v = `${m.v}_${n}`;
      ten.set(khoa, v);
      neo.set(v, m.neo);
      yen.push({ ten: v, i: 0, s: khungYen(m) });
      if (m.cap) for (const [i, s] of m.khung.entries()) dong.push({ ten: v, i, s });
    }
    return {
      v,
      x: m.x,
      y: m.y,
      z: m.z === "dat" ? m.z : Math.round(m.z),
      ...(m.lat ? { lat: true as const } : {}),
      ...(m.cap ? { cap: m.cap } : {}),
      ...(m.cap && m.pha ? { pha: m.pha } : {}),
      // tường dọc xếp theo đầu bắc: người đứng cạnh luôn vẽ trước tường nên không cần mờ
      ...(m.z !== "dat" && m.v !== "tuong_doc" && khungYen(m).h * KHU_DAN_CU_SCALE >= CHE_PX
        ? { che: true as const }
        : {}),
      ...(m.bong ? { bong: m.bong } : {}),
      ...(m.bong2 ? { bong2: m.bong2 } : {}),
      ...(m.theo !== undefined ? { theo: m.theo } : {}),
    };
  });
  const chinh = xep(yen, neo);
  const phu = xep(dong, neo);
  const data: KhuDanCuData = {
    map: bc.map,
    w: chinh.rong,
    h: chinh.cao,
    khung: chinh.khung,
    vat,
    dong: { w: phu.rong, h: phu.cao, khung: phu.khung },
  };
  return { chinh, phu, soVat: ds.length, data };
}

/** Vẽ một tờ. */
export function veTo(to: ReturnType<typeof dongTo>["chinh"]): Surface {
  const sheet = new Surface(to.rong, to.cao);
  // chép nguyên điểm (kể cả độ mờ): `blit` hoà với nền trống nên làm xám phần trong
  for (const { s, x: x0, y: y0 } of to.cho)
    for (let y = 0; y < s.h; y++)
      sheet.data.set(
        s.data.subarray(y * s.w * 4, (y + 1) * s.w * 4),
        ((y0 + y) * to.rong + x0) * 4,
      );
  return sheet;
}
