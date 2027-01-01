/**
 * Chỗ đặt đồ cảnh riêng (KC-58, KC-59) trên bản phác Hắc Phong và Âm Sương 192 x 168 (mục 134): game chưa đọc. Ghi chỗ MUỐN đặt, `xepDo` dời tới ô hợp lệ gần nhất.
 * Ba điều N dặn: hai vách gió trên dưới lệch ngang và cách nhau, thác tựa vào vách đá, cầu khỉ nằm trong nước (không thành lối đi).
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import * as A from "./do-am-suong.mjs";
import * as H from "./do-hac-phong.mjs";
import type { Diem } from "./phac-han-giao";
import { luoi, type BanPhac } from "./phac-rong";

type Ve = { s: { w: number; h: number }; w: number; h: number };
interface Loai {
  ve: (hat: number) => Ve;
  /** Ô chặn: [lệch trái so với giữa chân, rộng, sâu]; sâu đếm từ chân lên bắc. Rỗng = đi xuyên được. */
  chan: readonly (readonly [lech: number, rong: number, sau: number])[];
  /** Nền đứng được. */
  nen: "dat" | "da" | "nuoc" | "moi";
}
const mot = (rong: number, sau = 1) => [[-rong / 2, rong, sau]] as const;
/** Cửa đá và vòm sườn: hai chân, lòng giữa 3 ô để trống. */
const cua = (rong: number) => [[-1.5 - rong, rong, 1], [1.5, rong, 1]] as const; // prettier-ignore
const v = (ve: unknown, chan: Loai["chan"], nen: Loai["nen"] = "dat"): Loai => ({ ve: ve as Loai["ve"], chan, nen }); // prettier-ignore

export const LOAI = {
  cu_kiem: v(H.cuKiem, mot(3)),
  co_tran: v(H.coTran, mot(1)),
  kiem_cam: v(H.kiemCam, []),
  mo_kiem: v(H.moKiem, mot(2)),
  vach_4: v((h: number) => H.vachGio(4, h), mot(4, 3), "da"),
  vach_3: v((h: number) => H.vachGio(3, h), mot(3, 3), "da"),
  da_hu: v(H.daHu, mot(4)),
  phong_linh: v(H.phongLinh, mot(1)),
  lau_say: v(H.lauSay, [], "nuoc"),
  o_mang: v(H.oMang, mot(4, 2)),
  da_lot: v(H.daLot, mot(5)),
  xuong_mang: v(H.xuongMang, mot(7)),
  tung_co: v(H.tungCo, [[-4, 3, 1]]),
  tung_do: v(H.tungDo, mot(4)),
  tru_da: v(H.truDa, mot(3), "moi"),
  da_chong: v(H.daChong, mot(2), "moi"),
  cua_da: v(H.cuaDa, cua(2)),
  thac: v(A.thac, mot(7, 3), "da"),
  da_ghenh: v(A.daGhenh, mot(2), "nuoc"),
  den_suong: v(A.denSuong, mot(1)),
  duoc_to: v(A.duocTo, mot(8), "moi"),
  re_tho: v(A.reTho, mot(2), "nuoc"),
  cau_khi: v(() => A.cauKhi(5), mot(5), "nuoc"),
  lo_ca: v(A.loCa, mot(2)),
  so_rong: v(A.soRong, mot(8, 2)),
  suon_rong: v(A.suonRong, cua(1)),
  song_rong: v(A.songRong, mot(6)),
  bia_rong: v(A.biaRong, mot(3)),
  xac_thuyen: v(A.xacThuyen, mot(10, 2)),
  vo_oc: v(A.voOc, []),
  mo_neo: v(A.moNeo, mot(2)),
  go_troi: v(A.goTroi, mot(4)),
  choi_hoang: v(A.choiHoang, mot(4, 2)),
  gian_luoi: v(A.gianLuoi, mot(5)),
  thuyen_up: v(A.thuyenUp, mot(4)),
  chum_gio: v(A.chumGio, mot(2)),
  cau_gay: v(A.cauGay, [], "moi"),
} as const;
export type TenDo = keyof typeof LOAI;
/** Loài, dáng (từ 1), giữa chân hình (ô). */
export type Do = readonly [loai: TenDo, dang: number, cho: Diem];

/** Muốn đặt ở đâu: xếp theo khu. */
export const MUON: Record<string, readonly Do[]> = {
  hac_phong: [
    // Bãi Kiếm Gãy
    ["cu_kiem", 1, [160, 15]], ["co_tran", 1, [155, 14]], ["co_tran", 2, [172, 15]], ["co_tran", 1, [165, 28]], ["co_tran", 2, [148, 19]],
    ["mo_kiem", 1, [152, 15]], ["mo_kiem", 1, [167, 14]], ["mo_kiem", 1, [162, 25]], ["mo_kiem", 1, [175, 21]],
    ["kiem_cam", 1, [156, 17]], ["kiem_cam", 2, [164, 16]], ["kiem_cam", 3, [150, 13]], ["kiem_cam", 4, [170, 18]], ["kiem_cam", 2, [158, 24]], ["kiem_cam", 1, [168, 24]], ["kiem_cam", 3, [172, 24]], ["kiem_cam", 4, [147, 15]], ["kiem_cam", 2, [162, 12]], ["kiem_cam", 1, [174, 17]], ["kiem_cam", 2, [155, 11]], ["kiem_cam", 3, [165, 21]],
    // Khe Gió Hú: vách gió xếp theo dãy đá ở `vachKhe`
    ["da_hu", 1, [157, 72]], ["da_hu", 2, [164, 47]], ["phong_linh", 1, [155.5, 43]], ["phong_linh", 2, [163, 56]], ["phong_linh", 1, [156, 65]], ["da_hu", 1, [163, 33]],
    // Đầm Mãng
    ["o_mang", 1, [158, 132]], ["xuong_mang", 1, [172, 133]], ["da_lot", 1, [148, 117]], ["o_mang", 1, [174, 126]], ["da_lot", 1, [164, 149]], ["xuong_mang", 1, [140, 138]],
    ["lau_say", 1, [144, 129]], ["lau_say", 2, [146, 126]], ["lau_say", 3, [153, 124]], ["lau_say", 4, [160, 127]], ["lau_say", 1, [162, 134]], ["lau_say", 2, [157, 138]], ["lau_say", 3, [170, 142]], ["lau_say", 4, [168, 124]], ["lau_say", 1, [151, 139]], ["lau_say", 3, [148, 134]], ["lau_say", 2, [176, 143]], ["lau_say", 4, [159, 144]],
    // Rừng Tùng Nghiêng
    ["tung_co", 1, [93, 139]], ["tung_co", 1, [110, 144]], ["tung_co", 1, [83, 158]], ["tung_co", 1, [78, 133]], ["tung_do", 1, [87, 143]], ["tung_do", 2, [104, 147]], ["tung_do", 1, [103, 138]], ["tung_do", 2, [90, 131]], ["tung_do", 1, [114, 151]],
    // Hoang Thạch Lâm
    ["cua_da", 1, [34, 134]], ["tru_da", 2, [28, 139]], ["tru_da", 1, [40, 138]], ["tru_da", 2, [22, 133]], ["tru_da", 1, [18, 129]], ["tru_da", 3, [30, 128]], ["tru_da", 2, [42, 129]], ["tru_da", 3, [46, 133]], ["tru_da", 1, [24, 145]], ["tru_da", 2, [48, 141]], ["tru_da", 3, [33, 144]], ["tru_da", 1, [12, 136]], ["tru_da", 2, [36, 119]], ["da_chong", 1, [26, 131]], ["da_chong", 1, [44, 138]], ["da_chong", 1, [20, 139]], ["da_chong", 1, [39, 128]],
  ],
  am_suong: [
    // Ghềnh Sương
    ["thac", 1, [169.5, 11]], ["da_ghenh", 2, [166, 14]], ["da_ghenh", 1, [172, 15]], ["da_ghenh", 3, [168, 18]], ["da_ghenh", 1, [168, 27]], ["da_ghenh", 2, [172, 31]], ["da_ghenh", 3, [176, 34]], ["da_ghenh", 1, [179, 40]],
    ["den_suong", 1, [161, 20]], ["den_suong", 2, [172, 20]], ["den_suong", 1, [155, 27]], ["den_suong", 2, [150, 34]],
    // Rừng Đước Ngập
    ["duoc_to", 1, [156, 66]], ["duoc_to", 1, [170, 67]], ["duoc_to", 1, [161, 84]], ["duoc_to", 1, [181, 64]],
    ["cau_khi", 1, [160.5, 60]], ["cau_khi", 1, [170.5, 74]], ["re_tho", 1, [165, 65]], ["re_tho", 2, [168, 60]], ["re_tho", 3, [175, 76]], ["re_tho", 4, [178, 71]], ["re_tho", 1, [162, 78]], ["re_tho", 2, [167, 88]], ["re_tho", 3, [177, 57]], ["re_tho", 4, [162, 65]], ["lo_ca", 1, [157, 74]], ["lo_ca", 2, [168, 80]], ["lo_ca", 1, [150, 70]],
    // Mộ Rồng
    ["so_rong", 1, [181, 129]], ["suon_rong", 1, [173, 134]], ["suon_rong", 2, [172, 140]], ["song_rong", 2, [167, 131]], ["bia_rong", 1, [169, 124]], ["bia_rong", 1, [180, 122]], ["song_rong", 1, [180, 136]],
    // Bãi Triều Rút
    ["xac_thuyen", 1, [106, 153]], ["mo_neo", 1, [96, 151]], ["go_troi", 1, [90, 155]], ["go_troi", 2, [116, 158]], ["go_troi", 1, [128, 152]], ["thuyen_up", 1, [136, 158]],
    ["vo_oc", 1, [99, 155]], ["vo_oc", 2, [113, 149]], ["vo_oc", 3, [94, 147]], ["vo_oc", 4, [102, 147]], ["vo_oc", 1, [121, 161]], ["vo_oc", 3, [109, 158]], ["vo_oc", 2, [87, 158]], ["vo_oc", 4, [131, 158]],
    // Xóm Chài Bỏ Hoang
    ["choi_hoang", 1, [40, 135]], ["choi_hoang", 2, [51, 136]], ["choi_hoang", 2, [37, 145]], ["choi_hoang", 1, [26, 142]], ["choi_hoang", 1, [51, 146]],
    ["gian_luoi", 1, [44, 141]], ["gian_luoi", 2, [31, 150]], ["thuyen_up", 2, [40, 152]], ["thuyen_up", 1, [56, 150]], ["chum_gio", 1, [36, 136]], ["chum_gio", 2, [55, 137]], ["chum_gio", 1, [47, 147]], ["chum_gio", 2, [30, 143]],
  ],
}; // prettier-ignore

/** Dãy đá Khe Gió Hú: mỗi hàng một mảnh vách, cách hàng trên ba tới năm ô và lệch ngang, giữa là đá tảng: xếp khít thì trông như dãy nhà gạch. */
const KHE = [142, 36, 189, 76] as const;

/** Xếp đồ: trả chỗ thật và ô bị chặn. Ưu tiên chỗ muốn, không được thì ô hợp lệ gần nhất trong 5 ô. */
export function xepDo(p: BanPhac, g = luoi(p)) {
  const [W, Ho] = p.moi;
  const chan = new Uint8Array(W * Ho);
  const ra: Do[] = [];
  const thuoc = (loai: TenDo, [x, y]: Diem): number[] =>
    LOAI[loai].chan.flatMap(([l, r, s]) =>
      Array.from({ length: r * s }, (_, i) => (y - 1 - Math.floor(i / r)) * W + Math.round(x + l) + (i % r))); // prettier-ignore
  const duoc = (loai: TenDo, c: Diem) => {
    const { nen, chan: ch, ve: _ } = LOAI[loai];
    const o = ch.length ? thuoc(loai, c) : [(c[1] - 1) * W + Math.floor(c[0])];
    const hop = (i: number) => {
      const t = g[i]! as T;
      if (chan[i] || t === T.Dirt) return false;
      if (nen === "moi") return true;
      if (nen === "nuoc") return t === T.Water;
      return t !== T.Water && (nen === "da" ? t === T.Rock : t !== T.Rock);
    };
    return o.every(hop);
  };
  const dat = (d: Do) => {
    ra.push(d);
    for (const i of thuoc(d[0], d[2])) chan[i] = 1;
  };
  if (p.id === "hac_phong")
    for (const [x0, x1, lech] of [
      [KHE[0], 160, 0],
      [160, 178, 2],
      [178, KHE[2], 4],
    ] as const)
      for (
        let y = KHE[1] + 3 + lech, h = 0;
        y < KHE[3];
        y += 6 + Math.floor(bam(y, x0, 5) * 3), h++
      ) {
        const cho = ([["vach_4", 4], ["vach_3", 3]] as const).flatMap(([loai, r]) =>
          Array.from({ length: x1 - x0 - r }, (_, k) => [loai, x0 + k + r / 2] as const).filter(([l, x]) => duoc(l, [x, y])),
        ); // prettier-ignore
        // hàng chẵn áp mép tây, hàng lẻ áp mép đông của dãy
        const c = cho.filter(([l]) => l === cho[0]![0]).at(h % 2 ? -1 : 0);
        if (c) dat([c[0], 1 + Math.floor(bam(y, x0, 7) * 4), [c[1], y]]);
      }
  const LECH = Array.from({ length: 121 }, (_, i) => [(i % 11) - 5, Math.floor(i / 11) - 5] as const)
    .sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); // prettier-ignore
  const hong: Do[] = [];
  for (const d of MUON[p.id] ?? []) {
    const [x, y] = d[2];
    // thác tựa vách: cho chân lấn vũng nước, không đòi đủ ô đá
    const l = d[0] === "thac" ? LECH[0] : LECH.find(([a, b]) => duoc(d[0], [x + a, y + b]));
    if (l) dat([d[0], d[1], [x + l[0], y + l[1]]]);
    else hong.push(d);
  }
  return { do: ra, chan, hong };
}
