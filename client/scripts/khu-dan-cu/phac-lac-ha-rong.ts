/* global console */
/**
 * Bố cục Lạc Hà 160 x 160 ô (mục 131, 132: người dùng đã duyệt). Phần 96 x 96 cũ giữ NGUYÊN TOẠ ĐỘ ở góc tây bắc: đất mới chỉ mở sang đông và nam, nên vị trí đã lưu,
 * NPC, nhiệm vụ, chỗ chặn đường và Bắc Môn Quan (ở rìa bắc) không phải đổi số. Sửa xong thì đưa vào game bằng ba bước:
 *   npx tsx client/scripts/khu-dan-cu/phac-lac-ha-rong.ts shared/maps/lac_ha.json
 *   npx tsx client/scripts/khu-dan-cu/ap-ban-do.ts lac_ha && npm run map:build -w server -- lac_ha
 *   npx tsx client/scripts/khu-dan-cu/gen-khu-dan-cu.ts && npm run build:packs -w client
 * Số liệu `soLieu()` (vùng lõi, điểm dịch chuyển) chép ở `MO_RONG_BAN_DO` của `shared/src/map.ts`, test giữ cho khớp.
 */
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { BLOCKING, T, TILE, formatTiledJson, type TiledMap } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { bau, hop, loangO, nhieu, trong, xa, type Diem } from "./phac-han-giao";
import type { Hop } from "./bo-cuc";
import { opVach } from "./op-vach";
import { chanCua, DO as DO_TAY, senHo } from "./do-lac-ha-rong";

export const CU = 96;
export const W = 160;
export const H = 160;

/** Bản đồ đang chạy, đọc từ tệp nguồn: nay đã là cỡ mới. */
export const tepGame = () =>
  JSON.parse(readFileSync(new URL("../../../shared/maps/lac_ha.json", import.meta.url), "utf8")) as TiledMap; // prettier-ignore
/** Lớp ô của PHẦN CŨ 96 x 96, cắt ra từ tệp đang chạy (sửa tay trong phần này thì dựng lại vẫn giữ). */
export function oCu(tep = tepGame()): number[] {
  const { data } = tep.layers[0] as { data: number[] };
  return Array.from(
    { length: CU * CU },
    (_, i) => data[Math.floor(i / CU) * tep.width + (i % CU)]!,
  );
}

/** Năm khu mới (tên tạm): chỗ đứng xem, vùng quái (bán kính ngang, dọc) và bậc quái đề xuất so với phần cũ. */
export const KHU: readonly (readonly [ten: string, tam: Diem, rx: number, ry: number, bac: string])[] = [
  ["Vườn Đào Trăm Gốc", [126.5, 21.5], 24, 14, "như quanh trấn"],
  ["Hồ Sen Hạ Nguồn", [129.5, 66.5], 24, 17, "như rìa bản đồ cũ"],
  ["Đồi Đá Vân Mộng", [131.5, 125.5], 23, 22, "Luyện Khí cao"],
  ["Cổ Miếu Hoang", [73.5, 135.5], 20, 14, "Luyện Khí giữa"],
  ["Rừng Hoè Già", [22.5, 132.5], 19, 19, "Luyện Khí giữa"],
]; // prettier-ignore
/** Điểm dịch chuyển; `id` là `WaypointDef.id`: lưu trong nhân vật, đã vào game thì KHÔNG đổi. */
export const DICH_CHUYEN: readonly (readonly [ten: string, cho: Diem, id: string])[] = [
  ["Lạc Hà Trấn", [47.5, 53.5], "lac_ha_tran"],
  ["Vườn Đào", [108.5, 27.5], "lac_ha_vuon_dao"],
  ["Bến Hồ Sen", [108.5, 58.5], "lac_ha_ben_ho_sen"],
  ["Chân Đồi Đá", [117.5, 108.5], "lac_ha_chan_doi_da"],
  ["Cổ Miếu", [73.5, 122.5], "lac_ha_co_mieu"],
  ["Cửa Rừng Hoè", [36.5, 116.5], "lac_ha_rung_hoe"],
];
export const HAI: readonly Diem[] = [
  [141.5, 13.5], [122.5, 32.5], [148.5, 60.5], [129.5, 64.5], [143.5, 132.5], [118.5, 142.5], [87.5, 146.5], [60.5, 128.5], [9.5, 121.5], [24.5, 148.5],
]; // prettier-ignore
export const KY_NGO: readonly Diem[] = [
  [147.5, 27.5], [130.5, 67.5], [134.5, 128.5], [73.5, 141.5], [13.5, 139.5],
]; // prettier-ignore

/** Đường đất mới, nối vào hai đầu đường cũ ở rìa đông (hàng 46) và rìa nam (cột 45). */
const DUONG: readonly (readonly Diem[])[] = [
  [[91, 46.5], [98, 45.6], [104, 40], [108, 31], [116, 25], [126, 22], [136, 24], [143, 20]],
  [[98, 45], [105, 50], [107, 58], [104, 68], [106, 78], [103, 88], [107, 98], [115, 107], [121, 115], [131, 119], [133, 128], [141, 134]],
  [[45, 93], [45, 100], [42, 108], [48, 115], [60, 118], [72, 120], [84, 116], [95, 109], [107, 98]],
  [[42, 108], [35, 118], [28, 124], [24, 133], [16, 137]],
  [[73, 120], [73, 129]],
  [[24, 133], [27, 143], [36, 149], [50, 147], [60, 142], [66, 138]],
  [[133, 128], [126, 137], [112, 142], [98, 140], [88, 138], [80, 137]],
  [[107, 58], [114, 59], [120, 64], [128, 66]],
]; // prettier-ignore
/** Hà Thuỷ: chảy từ hồ sen về tây nam rồi ra rìa tây. */
const SONG: readonly Diem[] = [
  [126, 78], [118, 88], [112, 91], [100, 93], [90, 100], [78, 106], [64, 107], [54, 104], [40, 101], [26, 106], [12, 104], [-2, 109],
]; // prettier-ignore
/** Hồ sen: ba khối ghép lệch, một mũi đất đâm vào từ phía nam. */
const HO: readonly (readonly [Diem, number, number])[] = [
  [[127, 63], 12, 8],
  [[139, 69], 9, 9],
  [[122, 74], 9, 6],
  [[136, 56], 7, 4.5],
  [[96, 12], 3.4, 3.6], // nối vũng nhỏ bị cắt ở rìa đông cũ
];
const DAO: readonly (readonly [Diem, number, number])[] = [
  [[130, 66.5], 4, 2.6],
  [[127.4, 65.6], 2.6, 1.8],
];
/** Sân, tường gãy của Cổ Miếu Hoang. */
const MIEU: readonly Hop[] = [
  [62, 128, 23, 16],
  [54, 123, 9, 8],
  [86, 124, 10, 9],
];
/** Dãy đá: đoạn và bề dày nửa. Trên Đồi Đá các dãy xếp như bậc thềm, đứt quãng để có lối lên. */
const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[110, 118], [122, 128], 3],
  [[136, 112], [152, 116], 3.4],
  [[140, 122], [150, 128], 3],
  [[116, 133], [128, 130], 2.6],
  [[132, 141], [148, 144], 3.2],
  [[106, 150], [124, 148], 3],
  [[150, 40], [159, 44], 4],
  [[108, 6], [118, 2], 3],
  [[0, 116], [6, 122], 3],
]; // prettier-ignore

/** Khoảng cách tới đường gấp khúc. */
const toi = (x: number, y: number, d: readonly Diem[]) =>
  Math.min(...d.slice(1).map((b, i) => xa(x, y, d[i]!, b)));

/** Trong Vườn Đào: gốc cây ở đây trồng thật từng cây đào, vì ô cây thường thì game tự chọn loài và phần lớn ra hoè. */
const trongVuon = (x: number, y: number) => x >= CU && bau(x, y, [126, 21], 26, 16) < 1;

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock; // vành đá như bản cũ
  const n = nhieu(x, y, 7, 3) + nhieu(x, y, 3, 4) * 0.5;
  const l = nhieu(x, y, 9, 71) * 1.4; // đường và sông uốn nhẹ
  const duong = Math.min(...DUONG.map((d) => toi(x + 0.5, y + 0.5, d)));
  const song = toi(x + 0.5 + l, y + 0.5 + l, SONG) + n * 0.5;
  const dao = hop(x + 0.5, y + 0.5, DAO) + n * 0.08;
  if (duong < 1.35 && MIEU.some((h) => trong(h, x, y))) return T.Stone;
  if (duong < 1.35) return song < 3 || (hop(x, y, HO) < 1.05 && dao > 1) ? T.Stone : T.Dirt; // qua nước thì lát đá làm cầu
  if (dao < 0.85) return T.Grass;
  if (dao < 1.1) return T.Sand;
  const ho = hop(x + 0.5, y + 0.5, HO) + nhieu(x, y, 5, 72) * 0.14;
  if (ho < 1 || song < 2.1) return T.Water;
  if (ho < 1.16 || song < 3) return T.Sand;
  const mieu = MIEU.find((h) => trong(h, x, y));
  if (mieu) {
    const [a, b, w, h] = mieu;
    const mep = x === a || y === b || x === a + w - 1 || y === b + h - 1;
    if (mep) return nhieu(x, y, 3, 73) < 0.1 ? T.Rock : T.Grass;
    if (n > 0.95) return T.TallGrass;
    return n > 0.75 ? T.Grass : T.Stone;
  }
  if (duong < 2.3) return T.Grass;
  if (Math.min(...NUI.map(([a, b, d]) => xa(x, y, a, b) / d)) + n * 0.42 < 1) return T.Rock;

  // Vườn đào: hàng cây cách nhau bốn ô, so le, vài gốc thiếu
  if (bau(x, y, [126, 21], 25, 15) + n * 0.12 < 1) {
    if (y % 3 === 0 && (x + (y % 6 ? 2 : 0)) % 4 === 0 && bam(x, y, 74) < 0.94) return T.Tree;
    return n > 0.75 ? T.TallGrass : T.Grass;
  }
  // Rừng hoè: rậm, chừa hai khoảng trống
  const quang = Math.min(bau(x, y, [13, 139], 5, 4), bau(x, y, [25, 148], 5, 3.4), bau(x, y, [10, 122], 4, 3)) + n * 0.15; // prettier-ignore
  if (quang < 1) return n > 0.2 ? T.TallGrass : T.Grass;
  if (bau(x, y, [22, 133], 22, 23) + n * 0.14 < 1)
    return bam(x, y, 75) < 0.3 ? T.Tree : n > 0.1 ? T.TallGrass : T.Grass;
  // còn lại: đồng cỏ có rừng thưa theo mảng như phần cũ
  const f = nhieu(x, y, 9, 76);
  // độ dày vừa đủ để bậc Thấp không vượt trần 2600 hình cảnh (`TIER_MAX_SPRITES`)
  if (f > 0.34 && bam(x, y, 77) < (trongVuon(x, y) ? 0.5 : 0.34)) return T.Tree;
  if (f > 0.08 && bam(x, y, 78) < 0.4) return T.TallGrass;
  const doi = bau(x, y, [131, 126], 26, 24) < 1;
  if (doi && bam(x, y, 79) < 0.05) return T.Rock;
  return bam(x, y, 80) < 0.022 ? T.Tree : T.Grass;
}

/** Ô chép từ bản cũ: mọi ô bên trong viền, trừ hai mối nối đường (hai ô cuối của đường đông và đường nam cũ). */
export const giuCu = (x: number, y: number) =>
  x < CU - 1 && y < CU - 1 && !((x > 92 && (y === 46 || y === 45)) || (y > 92 && x > 43 && x < 46));

/** Đồ cảnh đặt trên đất mới: bảng đặt tay và sen ven hồ. */
export const DO = [...DO_TAY, ...senHo((x, y) => o(x, y) === T.Water)];
/** Ô sát điểm dịch chuyển, chỗ hái, chỗ kỳ ngộ: không trồng cây. */
const satDiem = (x: number, y: number) =>
  [...DICH_CHUYEN.map(([, c]) => c), ...HAI, ...KY_NGO].some(
    ([a, b]) => Math.abs(a - x - 0.5) < 1.6 && Math.abs(b - y - 0.5) < 1.6,
  );
const CHAN_DO = DO.flatMap(chanCua);
/** Ô dưới chân đồ và sát quanh nó: dọn cây, đá để hình không đâm vào nhau. */
const sanDo = (x: number, y: number) =>
  CHAN_DO.some(([a, b, w, h]) => trong([a - 1, b - 1, w + 2, h + 2], x, y));
/** Gốc đào trồng thật của Vườn Đào. */
export const DAO_VUON: readonly Diem[] = Array.from({ length: W * H }, (_, i): Diem => [i % W, Math.floor(i / W)]).filter(([x, y]) => trongVuon(x, y) && !sanDo(x, y) && !satDiem(x, y) && o(x, y) === T.Tree); // prettier-ignore
/** Quanh các gốc hoè rỗng chỉ trồng hoè, cùng lý do. */
const ganHoe = (x: number, y: number) =>
  DO.some(([t, a, b]) => t === "hoe_rong" && Math.hypot(a - x - 0.5, b - y - 0.5) < 4.5);
export const HOE_RUNG: readonly Diem[] = Array.from({ length: W * H }, (_, i): Diem => [i % W, Math.floor(i / W)]).filter(([x, y]) => ganHoe(x, y) && !sanDo(x, y) && !satDiem(x, y) && o(x, y) === T.Tree); // prettier-ignore
/** Ô chặn của đồ và cây trồng, thêm vào `walls`. */
export const CHAN: readonly Hop[] = [...CHAN_DO, ...[...DAO_VUON, ...HOE_RUNG].map(([x, y]): Hop => [x, y, 1, 1])]; // prettier-ignore

/** Ô nền sau khi dọn chỗ cho đồ cảnh và đổi gốc cây của Vườn Đào thành cây trồng. */
function oDon(x: number, y: number): T {
  const t = o(x, y);
  const vien = x < 1 || y < 1 || x >= W - 1 || y >= H - 1;
  if (vien || (t !== T.Tree && t !== T.Rock)) return t;
  return sanDo(x, y) || (t === T.Tree && (trongVuon(x, y) || ganHoe(x, y))) ? T.Grass : t;
}

/** Lưới ô mới. Phần cũ chép nguyên; chỉ hàng cây viền đông, nam cũ được mở ra. */
export function luoi(co = oCu()): Uint8Array {
  const g = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) g[y * W + x] = giuCu(x, y) ? co[y * CU + x]! - 1 : oDon(x, y);
  return g;
}
const O_CHAN = new Set(
  CHAN.flatMap(([x, y, w, h]) =>
    Array.from({ length: w * h }, (_, i) => (y + Math.floor(i / w)) * W + x + (i % w)),
  ),
);
/** Khối đá lớn ốp vách (#3989, KC-72); chừa chân đồ cảnh đứng trong đá. */
export function vachLacHa(): Do[] {
  const g = luoi();
  const con = Uint8Array.from(g, (t, i) => Number(t === T.Rock && !O_CHAN.has(i)));
  const ra: Do[] = [];
  const trong = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < W && y < H && con[y * W + x] === 1;
  opVach(
    W,
    H,
    trong,
    () => false,
    ([x, y, w, h], hat) => {
      for (let j = 0; j < h; j++) con.fill(0, (y + j) * W + x, (y + j) * W + x + w);
      if (w > 2) ra.push(["vach_lac_ha", x + w / 2, y + h, w, hat]); // hốc hai ô chỉ có vài chỗ: để đá rời
    },
    3,
  );
  return ra;
}
/** Số bước đi bộ từ sân trấn; -1 là không tới được. Chân đồ cảnh có tính, tường nhà trấn thì không (đất mới ở ngoài trấn). */
export const buocTuTran = (g: Uint8Array) =>
  loangO(W, H, [48, 48], (x, y) => {
    const i = y * W + x;
    return x < 0 || y < 0 || x >= W || y >= H || BLOCKING.has(g[i]!) || O_CHAN.has(i);
  });

/** Tệp Tiled của game với lớp `logic` dựng lại: mọi thuộc tính và vật giữ nguyên. Ô chặn (`walls`) do `ap-ban-do.ts` ghi; các lớp hình do `map:build`. */
export function tepBanDo(tep = tepGame()): TiledMap {
  const data = Array.from(luoi(oCu(tep)), (t) => t + 1);
  return {
    ...tep,
    width: W,
    height: H,
    layers: [
      { ...tep.layers[0]!, width: W, height: H, data },
      ...tep.layers.filter((l) => l.type === "objectgroup"),
    ],
  } as TiledMap;
}

const px = ([x, y]: Diem) => ({ x: Math.round(x * TILE), y: Math.round(y * TILE) });
/** Số liệu px cho PR `shared/`, cùng dạng với `soLieu` của Hàn Giao: `core`, khung elip cho `outerZones` (loài và số con Dev D chốt), `waypoints`. */
export const soLieu = () => ({
  core: { x: 0, y: 0, w: CU, h: CU },
  vungQuai: KHU.map(([ten, [x, y], rx, ry, bac]) => ({
    ten,
    bac,
    shape: "ellipse" as const,
    ...px([x - rx, y - ry]),
    w: rx * 2 * TILE,
    h: ry * 2 * TILE,
  })),
  dichChuyen: DICH_CHUYEN.map(([name, c, id]) => ({ id, name, ...px(c) })),
  diemHai: HAI.map(px),
  kyNgo: KY_NGO.map(px),
});

if (process.argv[2] && process.argv[1]?.endsWith("phac-lac-ha-rong.ts")) {
  writeFileSync(process.argv[2], formatTiledJson(tepBanDo()));
  const g = luoi();
  const d = buocTuTran(g);
  const k = ([x, y]: Diem) => d[Math.floor(y) * W + Math.floor(x)];
  for (const [t, c] of KHU) console.log(t, "đi bộ", k(c));
  for (const [t, c] of DICH_CHUYEN) console.log("dịch chuyển", t, k(c));
  for (const c of [...HAI, ...KY_NGO]) if (k(c)! < 0) console.log("KHÔNG TỚI", c.join(","));
  console.log(`đã ghi ${process.argv[2]}`);
}
