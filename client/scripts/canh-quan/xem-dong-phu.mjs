// Ảnh duyệt Động phủ (#3496): `node client/scripts/canh-quan/xem-dong-phu.mjs <thư mục ra>` ghi `phong-<k>.png` (tám khung cả phòng, có người đang bế quan) và `to-hinh.png` (mọi hình rời, kèm nhân vật để so cỡ), phóng 3 lần.
/* global process */
import fs from "node:fs";
import path from "node:path";
import { Surface } from "../avatar/surface.mjs";
import { khungDongTac } from "../avatar/the-dong-tac.mjs";
import { canhPhong, HINH, KHUNG_BE_QUAN } from "./vung/dong-phu.mjs";

const ra = process.argv[2];
if (!ra) throw new Error("thiếu thư mục ra");
fs.mkdirSync(ra, { recursive: true });

/** Dán nhân vật lên ảnh đã phóng 3: hình nhìn phóng 2 trong game còn nhân vật vẽ sẵn đúng cỡ game nên chỉ phóng 1,5 (lấy mẫu gần nhất). (x, y) = giữa chân. */
function danNguoi(anh, nv, x, y) {
  const [w, h] = [Math.round(nv.w * 1.5), Math.round(nv.h * 1.5)];
  const [x0, y0] = [Math.round(x - w / 2), Math.round(y - h)];
  for (let q = 0; q < h; q++)
    for (let p = 0; p < w; p++) {
      const [a, b] = [Math.floor(p / 1.5), Math.floor(q / 1.5)];
      if (nv.alpha(a, b) > 127) anh.set(x0 + p, y0 + q, nv.rgb(a, b));
    }
}
const nguoi = (dang, k) => khungDongTac("nam", dang, k, "down");

for (let k = 0; k < KHUNG_BE_QUAN; k++) {
  const anh = canhPhong({ tt: [0, 1, 2, 2], beQuan: k + 1 }).scale(3);
  danNguoi(anh, nguoi("meditate", k), 720, 324);
  fs.writeFileSync(path.join(ra, `phong-${k}.png`), anh.toPNG());
}

const [RONG, KHE, NEN] = [292, 6, 0x8c8170];
const dat = [];
let y = KHE;
const hang = (ds) => {
  let x = KHE;
  for (const s of ds) {
    dat.push([s, x, y + Math.max(...ds.map((q) => q.h)) - s.h]);
    x += s.w + KHE;
  }
  y += Math.max(...ds.map((q) => q.h)) + KHE;
};
const { luong, dai_be_quan: dai, ruong, ke_sach, den_ngoc, ban_tra, tung_kieng } = HINH;
for (const ds of [[0, 1, 2, 3].map((m) => [luong, m, 1]), [0, 1, 2, 3].map((m) => [luong, m, 2])])
  hang([luong.ve(0, 0).s, ...ds.map(([h, m, d]) => h.ve(m, d).s)]);
hang([ruong.ve(0, 0).s, ruong.ve(0, 1).s, dai.ve(0, 0).s, dai.ve(0, 1).s, dai.ve(0, 5).s]);
hang([ke_sach, den_ngoc, ban_tra, tung_kieng].map((h) => h.ve(0, 0).s));
const to = new Surface(RONG, y);
for (let q = 0; q < to.h; q++) for (let p = 0; p < to.w; p++) to.set(p, q, NEN);
for (const [s, a, b] of dat) to.blit(s, a, b);
const lon = to.scale(3);
danNguoi(lon, nguoi("idle", 0), lon.w - 90, lon.h - 18);
fs.writeFileSync(path.join(ra, "to-hinh.png"), lon.toPNG());
