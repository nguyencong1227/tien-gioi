/**
 * Mọi hình của một khu dân cư (nhà, tường, đồ, cây) kèm chỗ đặt: MỘT nguồn cho ảnh mẫu (`phoi-canh.ts`) và tệp game đọc (`gen-khu-dan-cu.ts`), để ảnh người dùng duyệt đúng là thứ sẽ vẽ.
 */
import { TILE } from "@tien-gioi/shared";
import type { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { veBanDo } from "../canh-quan/to-canh-quan.mjs";
import { VAT_DAT } from "../ky-canh/bo-cuc-lac-ha";
import { TRAN_DAT } from "../ky-canh/bo-cuc-tran";
import { VAT } from "../ky-canh/lac-ha.mjs";
import { VAT_TRAN } from "../ky-canh/tran-co-ky-canh.mjs";
import { VAT as VAT_CAO } from "../ky-canh/ho-lam-hai.mjs";
import { VAT_DAT as DAT_CAO } from "../ky-canh/bo-cuc-ho-lam-hai";
import { VAT as VAT_RAN } from "../ky-canh/ma-xa-hoang.mjs";
import { VAT_DAT as DAT_RAN } from "../ky-canh/bo-cuc-ma-xa-hoang";
import { VAT as VAT_GAU } from "../ky-canh/u-hung-linh.mjs";
import { VAT_DAT as DAT_GAU } from "../ky-canh/bo-cuc-u-hung-linh";
import { VAT as VAT_HO } from "../ky-canh/liet-ho-hoang.mjs";
import { VAT_DAT as DAT_HO } from "../ky-canh/bo-cuc-liet-ho-hoang";
import { VAT as VAT_VUON } from "../ky-canh/linh-vien-son.mjs";
import { VAT_DAT as DAT_VUON } from "../ky-canh/bo-cuc-linh-vien-son";
import type { BoCuc } from "./bo-cuc";
import { congPhuong } from "./cong-phuong.mjs";
import { cauVan, sanDai } from "./loi-di-vung.mjs";
import { congAi, leuLinh, soaiPhu, vongLauAi } from "./nha-ai.mjs";
import { nhaSan, thuyenQuan } from "./nha-vung.mjs";
import { leuQuy, nhaAi, nhaKiem } from "./nha-vung-2.mjs";
import { nhaBang, nhaCao, nhaGau, nhaHo, nhaRan, nhaVuon } from "./nha-vung-3.mjs";
import { congTroi, dinhBang, dinhBia, kiemDuong, kiemLu, nhaDo, vanCac } from "./nha-vung-4.mjs";
import { dienCao, hoLo, lauTrong, sanhGau, thapRan } from "./nha-vung-6.mjs";
import * as N from "./nha.mjs";
import { congToc, raoTocDoc, raoTocNgang } from "./ranh-toc.mjs";
import { congVung, raoDoc, raoNgang } from "./ranh-vung.mjs";

export const ve: Record<
  string,
  (K: any, p: any) => { s: Surface; treo?: [string, number, number][] }
> = {
  nha: (K, p) => N.nha(p.dan ? N.KIEU.uy_van_dan : K, p),
  tuong_ngang: (K, p) => N.tuongNgang(K, p.n, { thanh: p.thanh, cao: p.thanh ? 36 : 20 }),
  tuong_doc: (K, p) => N.tuongDoc(K, p.n, { thanh: p.thanh, cao: p.thanh ? 36 : 20 }),
  cong: (K, p) => N.cong(K, p),
  cong_phuong: (_, p) => congPhuong(undefined, p.rong),
  tru_cong: (K) => N.truCong(K),
  vong_lau: (K, p) => N.vongLau(K, p),
  gieng: (K) => N.gieng(K),
  dinh: (K) => N.dinh(K),
  dai: () => N.daiLinhCan(),
  cau: (_, p) => N.cauDa(p.n, p.sau, p.go),
  vuon: (_, p) => N.vuonThuoc(p.n, p.m),
  tran: () => N.tranHoThanh(),
  linh_thu: (_, p) => N.linhThu(p.lat),
  san: (_, p) => N.sanGo(p.n, p.m, p),
};

/** Nhà của từng vùng (bộ mảnh của M); rào, cổng, sân lấy theo id bản đồ ở `ranh-vung.mjs`, `loi-di-vung.mjs`. */
const NHA_VUNG: Record<string, (p: any) => { s: Surface }> = {
  lang_hoang: nhaAi,
  u_hon_dien: leuQuy,
  kiem_trach: nhaKiem,
  thien_mon_ha: nhaBang,
  trieu_khu: (p) => nhaSan("trieu_khu", p),
};
/** Năm trạm yêu tộc: tên tộc ở `ranh-toc.mjs`, nhà thường, nhà chính. */
const TRAM: Record<string, [string, (p: any) => { s: Surface }, (p: any) => { s: Surface }]> = {
  ho_lam_hai: ["cao", nhaCao, dienCao],
  ma_xa_hoang: ["ran", nhaRan, thapRan],
  u_hung_linh: ["gau", nhaGau, sanhGau],
  liet_ho_hoang: ["ho", nhaHo, lauTrong],
  linh_vien_son: ["vuon", nhaVuon, hoLo],
};
const veTram = (map: string): typeof ve => {
  const [toc, thuong, chinh] = TRAM[map]!;
  return {
    nha_vung: (_, p) => thuong(p),
    nha_chinh: (_, p) => chinh(p),
    tuong_ngang: (_, p) => raoTocNgang(toc, p.n),
    tuong_doc: (_, p) => raoTocDoc(toc, p.n),
    cong: (_, p) => congToc(toc, p.rong),
    san_dai: (_, p) => sanDai(p.vung, p.n, p.m),
  };
};
/** Đồ trấn riêng của từng trạm (#2943): hình và nhịp chuyển động. */
const DO_TRAM: Record<string, [Record<string, any>, readonly { v: string; cap?: number }[]]> = {
  ho_lam_hai: [VAT_CAO, DAT_CAO],
  ma_xa_hoang: [VAT_RAN, DAT_RAN],
  u_hung_linh: [VAT_GAU, DAT_GAU],
  liet_ho_hoang: [VAT_HO, DAT_HO],
  linh_vien_son: [VAT_VUON, DAT_VUON],
};
/** Mảnh theo vùng thay cho mảnh chung cùng tên. */
const veVung = (map: string): typeof ve => ({
  nha_vung: (_, p) => NHA_VUNG[map]!(p),
  tuong_ngang: (_, p) => raoNgang(map, p.n),
  tuong_doc: (_, p) => raoDoc(map, p.n),
  cong: (_, p) => (p.lau ? congAi(p) : congVung(map, p.rong)),
  leu: (_, p) => leuLinh(p),
  phu: (_, p) => soaiPhu(p),
  vong_lau_ai: (_, p) => vongLauAi(p),
  kiem_duong: (_, p) => kiemDuong(p),
  kiem_lu: (_, p) => kiemLu(p),
  dinh_bia: (_, p) => dinhBia(p),
  van_cac: (_, p) => vanCac(p),
  nha_do: (_, p) => nhaDo(p),
  dinh_bang: (_, p) => dinhBang(p),
  cong_troi: (_, p) => congTroi(p),
  cau_van: (_, p) => cauVan(map, p.n, p.m, p),
  thuyen_quan: (_, p) => thuyenQuan(p),
  san_dai: (_, p) => sanDai(map, p.n, p.m),
});

export interface VatKhu {
  readonly v: string;
  readonly khung: readonly Surface[];
  readonly neo: readonly [number, number];
  /** Điểm neo, px thế giới. */
  readonly x: number;
  readonly y: number;
  readonly z: number | "dat";
  readonly lat?: boolean;
  readonly cap?: number;
  readonly pha?: number;
  readonly bong?: readonly [number, number, number, number];
  /** Gắn trên hình thứ mấy trong danh sách: mờ theo hình đó. */
  readonly theo?: number;
}

/** Hình nhỏ chuyển động gắn trên nhà: [khung, neo, khung mỗi giây]. */
const vong = (f: (k: number) => { s: Surface }) => Array.from({ length: 8 }, (_, k) => f(k).s);
const TREO: Record<string, { khung: Surface[]; neo: [number, number]; cap: number }> = {
  den_treo: { khung: vong(N.denTreo), neo: N.NEO_DEN as [number, number], cap: 4 },
  khoi_bep: { khung: vong(N.khoiBep), neo: N.NEO_KHOI as [number, number], cap: 5 },
};

/** Khung dùng khi đứng yên. */
export const khungYen = (m: VatKhu): Surface => m.khung[1] ?? m.khung[0]!;

/** Bóng elip dưới chân: số nguyên. */
const tron = (...b: [number, number, number, number]) =>
  b.map(Math.round) as [number, number, number, number];

export function vatKhu(bc: BoCuc): VatKhu[] {
  const K = (N.KIEU as Record<string, unknown>)[bc.kieu];
  const bo = {
    ...ve,
    ...(NHA_VUNG[bc.map] ? veVung(bc.map) : TRAM[bc.map] ? veTram(bc.map) : {}),
  };
  const ra: VatKhu[] = [];
  const treo: VatKhu[] = [];
  for (const c of bc.nha) {
    const [x, y, a, b] = c.o;
    const { s, treo: cho = [] } = bo[c.v]!(K, c.p ?? {});
    const cx = (x + a / 2) * TILE;
    const day = (y + b) * TILE;
    const doc = c.v === "tuong_doc";
    const lech = doc || c.v === "tran" ? 0 : !c.dat ? 2 : c.v === "cau" ? 20 : 16;
    ra.push({
      v: c.v,
      khung: [s],
      neo: [s.w / 2, s.h],
      x: Math.round(cx),
      y: Math.round(day + lech),
      z: c.dat ? "dat" : doc ? y * TILE : day,
      ...(c.chan?.length && !c.dat && !doc && !c.v.startsWith("cong")
        ? { bong: tron(cx + 6, day - 4, (a * TILE) / 2 + 8, 12) }
        : {}),
    });
    for (const [v, tx, ty] of cho)
      treo.push({
        v,
        ...TREO[v]!,
        x: Math.round(cx) + (tx - s.w / 2) * 2,
        y: Math.round(day + lech) + (ty - s.h) * 2,
        z: day,
        pha: ((treo.length * 3) % 8) / 8,
        theo: ra.length - 1,
      });
  }
  const [hinh, dat] = DO_TRAM[bc.map] ?? [
    (VAT_TRAN as Record<string, Record<string, any>>)[bc.map],
    TRAN_DAT[bc.map] ?? [],
  ];
  const kho: Record<string, any> = { ...VAT, ...hinh };
  const nhip = new Map([...VAT_DAT, ...dat].map((m) => [m.v, m.cap]));
  bc.do.forEach(([v, x, y, lat], i) => {
    const { khung, neo } = kho[v];
    const ds = khung.map((k: { s: Surface }) => k.s) as Surface[];
    ra.push({
      v,
      khung: ds,
      neo,
      x: Math.round(x * TILE),
      y: Math.round(y * TILE),
      z: y * TILE,
      lat,
      cap: nhip.get(v),
      pha: Math.round(((i * 0.37) % 1) * 100) / 100,
      bong: tron(x * TILE, y * TILE, Math.min(26, ds[0]!.w * 0.5), 7),
    });
  });
  const cay = cayCua(bc.map);
  for (const [ten, x, y] of bc.cay) {
    const l = ten === "*" ? cay : cay.filter((e) => e.kind.split(".").pop() === ten);
    if (!l.length) throw new Error(`${bc.map}: không có cây ${ten}`);
    const e = l[Math.floor(bam(x, y, 3) * l.length)]!;
    ra.push({
      v: "cay",
      khung: [e.surf],
      neo: [e.surf.w / 2, e.surf.h],
      x: (x + 0.5) * TILE,
      y: (y + 1) * TILE,
      z: (y + 1) * TILE,
      bong: tron((x + 0.5) * TILE, (y + 0.9) * TILE, 22, 9),
    });
  }
  return [...ra, ...treo];
}

/** Cây cỡ thường trong tờ cảnh quan của vùng. */
export const cayCua = (map: string) =>
  (veBanDo(map) as { kind: string; surf: Surface }[]).filter(
    (e) => e.kind.includes(".cay.") && e.surf.w <= 40,
  );
