/**
 * Đồ cảnh năm khu mới của Lạc Hà 160 x 160 (mục 131, 132): hình của N (`canh-quan/vung/lac-ha-rong.mjs`) và đồ miếu, sen (`do-mieu.mjs`) kèm chỗ đặt.
 * Toạ độ tính bằng ô; (x, y) là giữa cạnh dưới của chân hình. `chan` = [rộng, sâu] ô chặn đường, [0, 0] là đi đè lên được.
 */
import type { Surface } from "../avatar/surface.mjs";
import { vachBang } from "./vach-bang.mjs";
import { vachDa } from "./vach-da.mjs";
import { vachSon } from "./vach-son.mjs";
import { HINH } from "../canh-quan/vung/lac-ha-rong.mjs";
import { bam } from "../canh-quan/net.mjs";
import { HINH as HAT } from "../canh-quan/vung/me-hat-hoang.mjs";
import type { Hop } from "./bo-cuc";
import { LOAI as LOAI_RONG } from "./dat-do-rong";
import * as G from "./do-giao.mjs";
import * as M from "./do-mieu.mjs";
import { congGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";

interface Loai {
  readonly ve: (m: number, d: number) => { s: Surface };
  readonly chan: readonly [number, number];
  /** Chân rời hoặc lệch tâm (thay `chan`): [lệch trái so với giữa chân, rộng, sâu]. */
  readonly chanRoi?: readonly (readonly [lech: number, rong: number, sau: number])[];
  /** Cột giữa chân hình của từng dáng, khi chân không ở giữa khung. */
  readonly tam?: readonly number[];
}
const mieu = (ve: () => unknown, w: number, h: number): Loai => ({ ve: ve as Loai["ve"], chan: [w, h] }); // prettier-ignore
/**
 * Đồ cảnh Hàn Giao Lĩnh (`bo-cuc-giao.ts`). `chan` để [0, 0] vì chân nhiều món là hai trụ rời (sườn rồng, cổng xương): ô chặn nằm sẵn trong tệp bản đồ, `tep-han-giao.test.ts` canh.
 */
const giao = (ve: (...p: any[]) => unknown): Loai => ({ ve: ve as Loai["ve"], chan: [0, 0] });
const GIAO: Readonly<Record<string, Loai>> = {
  giao_cong: giao(congGiao),
  giao_cauXuong: giao(G.cauXuong),
  giao_senLanh: giao(G.senLanh),
  giao_danCanh: giao(G.danCanh),
  giao_mocNeo: giao(G.mocNeo),
  giao_thuyenVo: giao(G.thuyenVo),
  giao_biaLuat: giao(G.biaLuat),
  giao_biaVay: giao(G.biaVay),
  giao_coLenh: giao(G.coLenh),
  giao_vach: giao(vachBang),
  giao_gayNgang: giao(raoGiaoNgang),
  giao_gayDoc: giao(raoGiaoDoc),
  giao_suonRong: giao((n: number, vo: number) => G.suonRong(n, vo > 0)),
};
/** Đồ cảnh Hắc Phong, Âm Sương mở rộng (`dat-do-rong.ts`, KC-58, 59): tên thêm `kc_` để không trùng đồ Lạc Hà. */
const RONG = Object.fromEntries(
  Object.entries(LOAI_RONG).map(([ten, l]): [string, Loai] => [`kc_${ten}`, { ve: (_m, d) => l.ve(d), chan: [0, 0], chanRoi: l.chan }]),
); // prettier-ignore
const tenRong = (...nen: string[]) =>
  Object.entries(LOAI_RONG).flatMap(([ten, l]) => (nen.includes(l.nen) ? [`kc_${ten}`] : []));
/** Đồ cảnh Mê Hạt Hoang (`bo-cuc-me-hat.ts`): tên thêm `hat_`. */
const ME_HAT = Object.fromEntries(
  Object.entries(HAT as unknown as Record<string, Loai>).map(([ten, l]) => [`hat_${ten}`, l]),
);
/** Đứng dưới nước; dựa vào vách hoặc đứng lẫn trong đá. */
export const DUOI_NUOC: readonly string[] = tenRong("nuoc", "bo");
export const LAN_DA: readonly string[] = tenRong("da", "moi");
export const LOAI: Readonly<Record<string, Loai>> = {
  ...GIAO,
  ...RONG,
  ...ME_HAT,
  hat_vach: giao(vachSon),
  vach_lac_ha: giao((n: number, hat: number) => vachDa("lac_ha", n, hat)),
  ...(HINH as unknown as Record<string, Loai>),
  dien_do: mieu(() => M.mieuDo(), 9, 3),
  lu_huong: mieu(() => M.luHuong(), 3, 1),
  tuong_gay: mieu(() => M.tuongGay(), 5, 2),
  den_da_mieu: mieu(() => M.denDa(), 2, 1),
  den_da_nga: mieu(() => M.denDa(true), 2, 1),
  sen_ho: { ve: (_m, d) => M.senHa(d + 1) as { s: Surface }, chan: [0, 0] },
};
/** Nổi trên mặt nước: mọi ô dưới hình phải là nước. */
export const NOI: readonly string[] = ["sen_ho", "thuyen_sen", "giao_senLanh", "giao_cauXuong"];
/** Mảnh phủ lên ô đá có sẵn của bản đồ (vách băng, tường gãy Hàn Giao Lĩnh): chân phải ở đúng ô đá. */
export const PHU_DA: readonly string[] = [
  "giao_vach",
  "giao_gayNgang",
  "giao_gayDoc",
  "hat_vach",
  "vach_lac_ha",
];
/** Nằm bẹt: vẽ dưới mọi thứ đứng. */
export const SAT_DAT: readonly string[] = [
  "hoa_hoe_rung",
  "ngoi_vo",
  "giao_senLanh",
  "giao_cauXuong",
  "hat_vung_doc",
];
/** Đồ miếu chưa có bóng vẽ sẵn trong hình. */
export const DEN_MIEU: readonly string[] = ["dien_do", "lu_huong", "tuong_gay", "den_da_mieu", "den_da_nga"]; // prettier-ignore

/** [loại, x, y, màu, dáng] */
export type Do = readonly [ten: string, x: number, y: number, mau?: number, dang?: number];
export const DO: readonly Do[] = [
  // Vườn Đào: hai hàng rào tre khép vườn, chòi canh nhìn ra đường
  ["dao_co_thu", 118, 14, 0, 0],
  ["dao_co_thu", 134, 20, 1, 0],
  ["dao_co_thu", 133, 33, 0, 0],
  ["dao_sai_qua", 128.5, 15, 0, 0],
  ["dao_sai_qua", 123.5, 18, 0, 1],
  ["dao_sai_qua", 139.5, 30, 0, 0],
  ["dao_sai_qua", 117.5, 30, 0, 1],
  ["choi_vuon", 117, 20],
  ["thang_hai", 129.5, 15.2],
  ["thang_hai", 118.5, 30.2],
  ["gio_dao", 127.5, 15.4, 0, 0],
  ["gio_dao", 124.5, 18.3, 0, 1],
  ["gio_dao", 115.2, 20.4, 0, 0],
  ["gio_dao", 138.4, 30.3, 0, 1],
  ...[114, 116, 118, 120, 126, 128, 130, 132].map((x, i): Do => ["rao_tre", x, 36, 0, i % 2]),
  ...[122, 124, 132, 134, 136].map((x, i): Do => ["rao_tre", x, 9, 0, i % 2]),
  // Hồ Sen: thuyền hái sen, đèn đá trên đảo
  ["thuyen_sen", 139, 61],
  ["thuyen_sen", 119, 73],
  ["den_da_mieu", 132, 66],
  // Đồi Đá Vân Mộng
  ["da_van_may", 124.5, 113, 0, 0],
  ["da_van_may", 137.5, 106, 0, 1],
  ["da_van_may", 151.5, 127, 0, 0],
  ["da_van_may", 137.5, 137, 0, 1],
  ["da_chong", 121, 106, 0, 0],
  ["da_chong", 143, 136, 0, 1],
  ["da_chong", 114, 136, 0, 0],
  ["da_chong", 109, 131, 0, 1],
  ["tung_om_da", 118.5, 104, 0, 0],
  ["tung_om_da", 112.5, 128, 0, 1],
  ["tung_om_da", 140.5, 149, 0, 0],
  // Cổ Miếu Hoang: điện đổ giữa sân, lư hương và tượng gãy trước điện, hai hàng cột
  ["dien_do", 73.5, 135],
  ["lu_huong", 73.5, 138],
  ["den_da_mieu", 69, 138],
  ["den_da_nga", 78, 138],
  ["tuong_gay", 66.5, 141],
  ["bia_nut", 66, 132],
  ["bia_nut", 57, 127],
  ...[131, 135].flatMap((y, i): Do[] => [["cot_gay", 64.5, y + 1, 0, i], ["cot_gay", 81.5, y, 0, 1 - i]]), // prettier-ignore
  ["cot_do", 81, 139],
  ["cot_do", 90, 131],
  ["tuong_do", 91.5, 127, 0, 0],
  ["tuong_do", 91.5, 130, 0, 1],
  ["ngoi_vo", 68.5, 136.4, 0, 0],
  ["ngoi_vo", 79.4, 136.2, 0, 1],
  ["ngoi_vo", 80.3, 133.5, 0, 0],
  ["ngoi_vo", 70.6, 140.4, 0, 1],
  ["ngoi_vo", 88.5, 129.4, 0, 0],
  // Rừng Hoè Già
  ["hoe_rong", 10, 137, 0, 0],
  ["hoe_rong", 30, 127, 0, 1],
  ["hoe_rong", 17, 122, 1, 0],
  ["hoe_rong", 38, 140, 0, 1],
  ["hoe_rong", 19, 148, 0, 0],
  ["than_do", 20.5, 145, 0, 0],
  ["than_do", 32.5, 138, 0, 1],
  ["than_do", 9.5, 126, 0, 0],
  ["goc_cut", 22.5, 123, 0, 0],
  ["goc_cut", 11.5, 144, 0, 1],
  ["goc_cut", 33.5, 126, 0, 0],
  ["goc_cut", 17.5, 152, 0, 1],
  ...[[11.5, 137.6], [28.6, 127.6], [18.6, 122.5], [36.5, 140.5], [20.5, 148.6]].map(([x, y], i): Do => ["hoa_hoe_rung", x!, y!, 0, i % 2]), // prettier-ignore
];

/** Ô chặn của một món: [x, y, rộng, sâu]. */
export function chanCua([ten, x, y]: Do): Hop[] {
  const { chan, chanRoi } = LOAI[ten]!;
  if (chanRoi) return chanRoi.map(([l, r, s]): Hop => [Math.round(x + l), y - s, r, s]);
  const [w, h] = chan;
  return w ? [[Math.round(x - w / 2), Math.round(y) - h, w, h]] : [];
}
/** Hình của một món. */
export const hinhCua = ([ten, , , m = 0, d = 0]: Do) => LOAI[ten]!.ve(m, d).s;

/**
 * Khóm sen: rải theo lưới so le 3 x 3 ô ở dải nước ven bờ (cách bờ 1-4 ô), chừa giữa hồ và quanh thuyền. `nuoc` = ô có phải nước không.
 */
export function senHo(nuoc: (x: number, y: number) => boolean): Do[] {
  const ra: Do[] = [];
  const quang = (x: number, y: number, r: number, tren = r) => {
    for (let b = -tren; b <= r; b++) for (let a = -r; a <= r; a++) if (!nuoc(x + a, y + b)) return false;
    return true;
  }; // prettier-ignore
  for (let j = 50; j < 80; j += 3)
    for (let i = 110; i < 152; i += 3) {
      const x = i + Math.floor(bam(i, j, 81) * 3);
      const y = j + Math.floor(bam(i, j, 82) * 3);
      if (
        !quang(x, y, 1, 3) ||
        !nuoc(x - 2, y) ||
        !nuoc(x + 2, y) ||
        !nuoc(x - 2, y - 2) ||
        !nuoc(x + 2, y - 2) ||
        quang(x, y, 4) ||
        bam(i, j, 83) > 0.8
      )
        continue;
      if (DO.some(([t, a, b]) => NOI.includes(t) && Math.hypot(a - x, b - y) < 4)) continue;
      ra.push(["sen_ho", x + 0.5, y + 1, 0, Math.floor(bam(i, j, 84) * 3)]);
    }
  return ra;
}
