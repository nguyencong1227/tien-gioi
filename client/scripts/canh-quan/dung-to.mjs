/* global console */
/**
 * Ghi "TỜ CẢNH QUAN" TỰ LÀM của từng bản đồ (mục 84, #2141) vào `docs/art/tu-lam/canh-quan/`:
 *   to-<id>.png   tờ rộng 396 px (mọi loại x biến thể của `docs/canh-quan/<id>.md`)
 *   to-<id>.json  bảng khung `{ offsetY (chiều cao ảnh tileset gốc trước khi nối tờ: cộng vào `y` khi ghi `scenery.json`), frames: { tên: { x, y, w, h, ax, ay } }, kinds: { id loại: [tên khung theo biến thể] } }`, toạ độ TRONG TỜ
 * `client/scripts/art/dung-tileset-world.py` (`with_canh_quan`) nối tờ này DƯỚI `tileset_world.png` của gói bản đồ (cùng một texture); người ghi `scenery.json`
 * cộng thêm chiều cao ảnh gốc (`TILESET_CAO`) vào `y`.
 *
 *   node client/scripts/canh-quan/dung-to.mjs           # ghi mọi bản đồ trong TO_BAN_DO và TO_CHO
 *   node client/scripts/canh-quan/dung-to.mjs --check   # không ghi: đỏ (mã 1) nếu tệp trên đĩa lệch bản vẽ lại
 */
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { BUOC_LUOI, idCoCao, TO_RONG, veBanDo, VUNG, xepTo } from "./to-canh-quan.mjs";

/** Bản đồ đã có tờ cảnh quan nối vào gói (thêm dần từng bản đồ; KHỚP `CANH_QUAN_TU_LAM` của dung-tileset-world.py). */
export const TO_BAN_DO = [
  "lac_ha",
  "hac_phong",
  "am_suong",
  "han_van",
  "lang_hoang",
  "ho_lam_hai",
  "thien_mon_ha",
  "kiem_trach",
  "uy_van",
  "ma_xa_hoang",
  "trieu_khu",
  "u_hon_dien",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
  "bi_canh_linh_hu",
  "han_giao_linh",
  "me_hat_hoang",
];
/**
 * Vùng người dùng ĐÃ DUYỆT hình nhưng bản đồ chưa có trong `shared/` nên chưa có gói: tờ ghi sẵn để người nối bản đồ dùng ngay.
 * Nối bản đồ thì chuyển id lên `TO_BAN_DO` (kèm `CANH_QUAN_TU_LAM`) và chuyển md khỏi `docs/canh-quan-cho/`.
 */
export const TO_CHO = [];
/** Chiều cao `tileset_world.png` trước khi nối tờ (28 hàng ô 16 px đùn mép: 28 x 18) và trần ảnh sau khi nối (THIET_KE_CANH_DA_DANG mục 6.2). */
export const TILESET_CAO = 504;
export const ANH_CAO_TOI_DA = 1008;
export const TO_DIR = fileURLToPath(
  new URL("../../../docs/art/tu-lam/canh-quan/", import.meta.url),
);

/**
 * Gộp màu gần nhau của tờ vẽ riêng: ảnh ô (nền + tờ) phải <= 256 màu để lưu PNG BẢNG MÀU (131 KB -> ~52 KB; trần 90 KB mỗi ảnh).
 * Tất định: màu dùng nhiều đứng trước, hoà thì theo giá trị; màu sau nhập vào màu đã giữ gần nhất trong tầm `tam`. Trả số màu còn lại.
 */
export const TAM_GOM_MAU = 8;
export function gomMau(sheet, tam = TAM_GOM_MAU) {
  const dem = new Map();
  for (let i = 0; i < sheet.data.length; i += 4) {
    if (sheet.data[i + 3] === 0) continue;
    const c = (sheet.data[i] << 16) | (sheet.data[i + 1] << 8) | sheet.data[i + 2];
    dem.set(c, (dem.get(c) ?? 0) + 1);
  }
  const cach = (a, b) =>
    (0.55 * ((a >> 16) - (b >> 16))) ** 2 +
    (0.8 * (((a >> 8) & 255) - ((b >> 8) & 255))) ** 2 +
    (0.45 * ((a & 255) - (b & 255))) ** 2;
  const giu = [];
  const sang = new Map();
  for (const [c] of [...dem].sort((a, b) => b[1] - a[1] || a[0] - b[0])) {
    let gan = c;
    let d = tam * tam;
    for (const g of giu) {
      const k = cach(g, c);
      if (k < d) [gan, d] = [g, k];
    }
    if (gan === c) giu.push(c);
    sang.set(c, gan);
  }
  for (let i = 0; i < sheet.data.length; i += 4) {
    if (sheet.data[i + 3] === 0) continue;
    const c = sang.get((sheet.data[i] << 16) | (sheet.data[i + 1] << 8) | sheet.data[i + 2]);
    sheet.data[i] = c >> 16;
    sheet.data[i + 1] = (c >> 8) & 255;
    sheet.data[i + 2] = c & 255;
  }
  return giu.length;
}

/** Tờ + bảng khung của `mapId` dưới dạng hai tệp `{ png: Buffer, json: string }` (tất định). */
export function toCua(mapId, docsDir) {
  const { sheet, frames, kinds, dai } = xepTo(veBanDo(mapId, docsDir));
  if (TILESET_CAO + dai.tu > ANH_CAO_TOI_DA)
    throw new Error(
      `${mapId}: tờ cao ${dai.tu}, ảnh sau khi nối ${TILESET_CAO + dai.tu} > ${ANH_CAO_TOI_DA}`,
    );
  // Bảng khung ĐÃ GHI: `row` của khung trên lưới (và của từng ô trong `cells`) tính trong ảnh ĐÃ NỐI (hợp đồng với B, #2162): `y + offsetY === 1 + 18 * row`, `gid = firstgid + row * 22 + col`.
  const hangGoc = TILESET_CAO / BUOC_LUOI;
  const ghi = Object.fromEntries(
    Object.entries(frames).map(([ten, f]) => [
      ten,
      "row" in f
        ? { ...f, row: f.row + hangGoc }
        : f.cells
          ? { ...f, cells: f.cells.map((c) => ({ col: c.col, row: c.row + hangGoc })) }
          : f,
    ]),
  );
  // bản đồ vẽ riêng: số dáng mỗi màu của từng loại + khoá khóm cỏ cao (`buildSceneryJson` chuyển thành `shapes`, `tall`, `free`)
  const rieng = {};
  if (VUNG[mapId]) {
    rieng.shapes = Object.fromEntries(
      Object.keys(kinds)
        .filter((id) => id !== idCoCao(mapId))
        .map((id) => [id, VUNG[mapId].HINH[id.split(".").pop()].dang]),
    );
    rieng.tall = idCoCao(mapId);
    if (VUNG[mapId].KHONG_LAT) rieng.noFlip = true; // cây, cỏ ngả cùng một hướng gió: bộ rải không lật ngang
    rieng.colors = gomMau(sheet); // có khoá này thì `dung-tileset-world.py` lưu ảnh ô bằng bảng màu
  }
  const json = `${JSON.stringify({ mapId, w: TO_RONG, h: sheet.h, offsetY: TILESET_CAO, dai, frames: ghi, kinds, ...rieng }, null, 2)}\n`;
  return { png: sheet.toPNG(), json, sheet, frames, kinds, dai };
}

export function run({ check = false, dir = TO_DIR } = {}) {
  const drift = [];
  for (const id of [...TO_BAN_DO, ...TO_CHO]) {
    const t = toCua(id);
    for (const [ten, want] of [
      [`to-${id}.png`, t.png],
      [`to-${id}.json`, Buffer.from(t.json)],
    ]) {
      const p = path.join(dir, ten);
      const same = fs.existsSync(p) && fs.readFileSync(p).equals(want);
      if (same) continue;
      if (check) drift.push(ten);
      else {
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(p, want);
        console.log(`ghi ${ten} (${want.length} byte)`);
      }
    }
  }
  return drift;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const drift = run({ check: process.argv.includes("--check") });
  if (drift.length) {
    console.error(`tờ cảnh quan LỆCH bản vẽ lại: ${drift.join(", ")} (chạy dung-to.mjs)`);
    process.exit(1);
  }
}
