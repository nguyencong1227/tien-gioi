/**
 * Mọi hình của một khu dân cư (nhà, tường, đồ, cây) kèm chỗ đặt: MỘT nguồn cho ảnh mẫu (`phoi-canh.ts`) và tệp game đọc (`gen-khu-dan-cu.ts`), để ảnh người dùng duyệt đúng là thứ sẽ vẽ.
 */
import { TILE } from "@tien-gioi/shared";
import { Surface } from "../avatar/surface.mjs";
import { bam } from "../canh-quan/net.mjs";
import { veBanDo } from "../canh-quan/to-canh-quan.mjs";
import { VAT as VAT_AM_SUONG } from "../ky-canh/am-suong.mjs";
import { VAT_DAT as DAT_AM_SUONG } from "../ky-canh/bo-cuc-am-suong";
import { VAT_DAT as DAT_HAC_PHONG } from "../ky-canh/bo-cuc-hac-phong";
import { VAT_DAT as DAT_HAN_VAN } from "../ky-canh/bo-cuc-han-van";
import { VAT_DAT } from "../ky-canh/bo-cuc-lac-ha";
import type { Vat } from "../ky-canh/bo-cuc";
import { TRAN_DAT } from "../ky-canh/bo-cuc-tran";
import { VAT as VAT_HAC_PHONG } from "../ky-canh/hac-phong.mjs";
import { VAT as VAT_HAN_VAN } from "../ky-canh/han-van.mjs";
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
import { DEN_MIEU, type Do, DUOI_NUOC, hinhCua, LOAI, SAT_DAT } from "./do-lac-ha-rong";
import { congPhuong } from "./cong-phuong.mjs";
import { cauVan, sanDai } from "./loi-di-vung.mjs";
import { congAi, leuLinh, soaiPhu, vongLauAi } from "./nha-ai.mjs";
import { leuDa, nhaSan, nhaTuyet, nhaVan, thuyenQuan } from "./nha-vung.mjs";
import { leuQuy, nhaAi, nhaKiem } from "./nha-vung-2.mjs";
import { nhaBang, nhaCao, nhaGau, nhaHo, nhaRan, nhaVuon } from "./nha-vung-3.mjs";
import { congTroi, dinhBang, dinhBia, kiemDuong, kiemLu, nhaDo, vanCac } from "./nha-vung-4.mjs";
import { dienTrai, hoiChai, tramNui } from "./nha-vung-5.mjs";
import { dienCao, hoLo, lauTrong, sanhGau, thapRan } from "./nha-vung-6.mjs";
import { congGiao, dienGiao, nhaGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";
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
  han_van: nhaTuyet,
  am_suong: (p) => nhaSan("am_suong", p),
  hac_phong: nhaVan,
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
/** Trại Giao tộc ở Hàn Giao Lĩnh. */
const VE_GIAO: typeof ve = {
  nha_vung: (_, p) => nhaGiao(p),
  nha_chinh: (_, p) => dienGiao(p),
  tuong_ngang: (_, p) => raoGiaoNgang(p.n),
  tuong_doc: (_, p) => raoGiaoDoc(p.n),
  cong: (_, p) => congGiao(p.rong),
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
  tram_nui: (_, p) => tramNui(p),
  hoi_chai: (_, p) => hoiChai(p),
  dien_trai: (_, p) => dienTrai(p),
  leu_da: (_, p) => leuDa(p),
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
  readonly bong2?: readonly [number, number, number, number];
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
/** Đồ trấn cũ dùng lại: sáu vùng nằm ở tờ riêng `<vùng>-tran`, các vùng dưới nằm ngay trong tờ kỳ cảnh của vùng. */
const DO_VUNG: Record<string, { vat: object; dat: readonly Vat[] }> = {
  ...Object.fromEntries(
    Object.entries(VAT_TRAN).map(([id, vat]) => [id, { vat, dat: TRAN_DAT[id] ?? [] }]),
  ),
  han_van: { vat: VAT_HAN_VAN, dat: DAT_HAN_VAN },
  am_suong: { vat: VAT_AM_SUONG, dat: DAT_AM_SUONG },
  hac_phong: { vat: VAT_HAC_PHONG, dat: DAT_HAC_PHONG },
  ho_lam_hai: { vat: VAT_CAO, dat: DAT_CAO },
  ma_xa_hoang: { vat: VAT_RAN, dat: DAT_RAN },
  u_hung_linh: { vat: VAT_GAU, dat: DAT_GAU },
  liet_ho_hoang: { vat: VAT_HO, dat: DAT_HO },
  linh_vien_son: { vat: VAT_VUON, dat: DAT_VUON },
};

const tron = (...b: [number, number, number, number]) =>
  b.map(Math.round) as [number, number, number, number];

/** Hai chân cách nhau từ chừng này (điểm ảnh) thì mỗi chân một bóng, kẻo bóng nằm trơ ở khoảng trống giữa hai chân. */
const HAI_CHAN = 24;

/** Bóng của đồ đặt ở (`x`, `y`). Đồ một khối, hay thân đặc ở giữa (lò rèn): một bóng ở giữa. */
export function bongDo(
  s: Surface,
  neo: readonly [number, number],
  x: number,
  y: number,
  lat = false,
): Pick<VatKhu, "bong" | "bong2"> {
  /** Cột `i` có điểm nào trong `n` hàng phía trên mặt đất không. */
  const dac = (i: number, n: number) => {
    for (let j = neo[1] - n; j <= neo[1]; j++) if (s.alpha(i, j) > 0) return true;
    return false;
  };
  const chan: [number, number][] = [];
  for (let i = 0; i < s.w; i++) {
    if (!dac(i, 1)) continue;
    const c = chan.at(-1);
    if (c && i - c[1] <= HAI_CHAN) c[1] = i;
    else chan.push([i, i]);
  }
  const mot = { bong: tron(x, y, Math.min(26, s.w * 0.5), 7) };
  if (chan.length !== 2) return mot;
  let giua = 0;
  for (let i = chan[0]![1] + 1; i < chan[1]![0]; i++) giua += dac(i, 4) ? 1 : 0;
  if (giua * 2 > chan[1]![0] - chan[0]![1]) return mot;
  const [bong, bong2] = chan.map(([a, b]) =>
    tron(x + ((a + b + 1) / 2 - neo[0]) * (lat ? -2 : 2), y, b - a + 7, 6),
  );
  return { bong, bong2 };
}

/** Xén lề trong suốt trên và hai bên cho tờ hình gọn (giữ mép dưới vì đó là chân). `x0` = số cột đã xén bên trái. */
function xen(s: Surface): { s: Surface; x0: number } {
  const co = (x: number, y: number) => s.alpha(x, y) > 0;
  const cot = Array.from({ length: s.w }, (_, x) => x).filter((x) => Array.from({ length: s.h }, (_, y) => y).some((y) => co(x, y))); // prettier-ignore
  const hang = Array.from({ length: s.h }, (_, y) => y).findIndex((y) => cot.some((x) => co(x, y)));
  const [x0, x1] = [cot[0]!, cot.at(-1)!];
  const ra = new Surface(x1 - x0 + 1, s.h - hang);
  for (let y = 0; y < ra.h; y++)
    ra.data.set(s.data.subarray(((y + hang) * s.w + x0) * 4, ((y + hang) * s.w + x1 + 1) * 4), y * ra.w * 4); // prettier-ignore
  return { s: ra, x0 };
}

/** Bóng đồ `kc_`: cửa đá, vòm sườn có hai chân rời thì mỗi chân một bóng, lòng cửa để sáng. */
function bongRong([ten, x, y]: Do, rong: number): Pick<VatKhu, "bong" | "bong2"> {
  const day = y * TILE - 4;
  const chan = LOAI[ten]!.chanRoi!;
  if (["kc_khe_1", "kc_khe_2", "kc_khe_4"].includes(ten)) return {}; // chân các khúc này nằm dưới khúc phía nam
  // tùng cổ: gốc một bóng, hai cọc chống một bóng hẹp
  if (ten === "kc_tung_co") return { bong: tron((x - 2.4) * TILE, day, 46, 8), bong2: tron((x + 1.3) * TILE, day - 5, 44, 5) }; // prettier-ignore
  if (chan.length !== 2) return { bong: tron(x * TILE + 4, day, rong * 0.84, 8) };
  const [bong, bong2] = chan.map(([l, r]) => tron((x + l + r / 2) * TILE + 4, day, r * 20, 8));
  return { bong, bong2 };
}

export function vatKhu(bc: BoCuc): VatKhu[] {
  const K = (N.KIEU as Record<string, unknown>)[bc.kieu];
  const bo = {
    ...ve,
    ...(NHA_VUNG[bc.map] ? veVung(bc.map) : TRAM[bc.map] ? veTram(bc.map) : {}),
    ...(bc.map === "han_giao_linh" ? VE_GIAO : {}),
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
  const kho = { ...VAT, ...((DO_VUNG[bc.map]?.vat ?? {}) as object) } as Record<string, any>;
  const nhip = new Map([...VAT_DAT, ...(DO_VUNG[bc.map]?.dat ?? [])].map((m) => [m.v, m.cap]));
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
      ...bongDo(ds[0]!, neo, x * TILE, y * TILE, lat),
    });
  });
  for (const d of bc.ngoai ?? []) {
    const [ten, x, y] = d;
    const goc = hinhCua(d);
    const day = y * TILE;
    const { s, x0 } = ten.startsWith("kc_") ? xen(goc) : { s: goc, x0: 0 };
    ra.push({
      v: ten,
      khung: [s],
      neo: [(LOAI[ten]!.tam?.[d[4] ?? 0] ?? goc.w / 2) - x0, s.h],
      x: Math.round(x * TILE),
      y: Math.round(day),
      z: SAT_DAT.includes(ten) ? "dat" : day,
      // hình của N đã vẽ sẵn bóng; đồ miếu và đồ `kc_` đứng trên cạn cần thêm
      ...(DEN_MIEU.includes(ten) && { bong: tron(x * TILE, day - 4, LOAI[ten]!.chan[0] * 16 + 8, 10) }), // prettier-ignore
      ...(ten.startsWith("kc_") && !DUOI_NUOC.includes(ten) && bongRong(d, goc.w)),
    });
  }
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
  const het = [...ra, ...treo];
  return bc.catDinh ? het.map(catDinh) : het;
}

/** Bỏ các hàng trống trên đỉnh, dời neo theo nên chỗ vẽ trong game không đổi. Đồ chuyển động giữ nguyên khung. */
function catDinh(m: VatKhu): VatKhu {
  if (m.khung.length !== 1) return m;
  const s = m.khung[0]!;
  let bo = 0;
  while (bo < s.h - 1 && !s.data.subarray(bo * s.w * 4, (bo + 1) * s.w * 4).some((v) => v)) bo++;
  if (!bo) return m;
  const moi = new Surface(s.w, s.h - bo);
  moi.data.set(s.data.subarray(bo * s.w * 4));
  return { ...m, khung: [moi], neo: [m.neo[0], m.neo[1] - bo] };
}

/** Cây cỡ thường trong tờ cảnh quan của vùng. */
export const cayCua = (map: string) =>
  (veBanDo(map) as { kind: string; surf: Surface }[]).filter(
    (e) => e.kind.includes(".cay.") && e.surf.w <= 40,
  );
