/* global process, console */
// Dựng thẻ duyệt cho đòn quái Mê Hạt Hoang (mục 139.3): cảnh động "quái ra đòn -> đạn bay -> trúng người" (quái đánh gần thì hình mọc thẳng dưới chân người) ghép từ hình quái nhiều khung, hình đòn và tu sĩ trong atlas.
// Loài này CHƯA có trong `MONSTERS` nên chưa quay được trong game; nền cát ở đây là nền giả để xem hình, tốc độ đạn lấy mặc định của máy chủ (240 px/giây).
// Chạy: node client/scripts/ghep-don-me-hat.mjs   -> docs/art/tu-lam/<mã>/U.png + mục trong manifest.json
import fs from "node:fs";
import path from "node:path";
import { decodePNG, Surface } from "./avatar/surface.mjs";
import { bam } from "./hieu-ung/but.mjs";
import { LOAI_XUONG_RIENG } from "./quai-khung/loai-xuong-rieng.mjs";
import { DON_ME_HAT, veDon } from "./vat-the/don-quai-me-hat.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
export const BUOC = 50; // ms mỗi khung cảnh
const TOC = 240; // px / giây, `DEFAULT_BOLT_SPEED`
const [W, H, DAT] = [300, 116, 92];
const QUAI_X = 46;
const NGUOI_X = 236;
const MS_QUAI = 100;
const PHUN = 300; // ms: lúc đạn rời thân (khung thứ tư của động tác riêng)

/** Dán màn RGBA `a` (rộng `w`) lên cảnh, góc trái trên ở (x0, y0). */
function dan(s, a, w, h, x0, y0) {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const al = a[i + 3] / 255;
      const [u, v] = [x + Math.round(x0), y + Math.round(y0)];
      if (!al || u < 0 || v < 0 || u >= W || v >= H) continue;
      const o = (v * W + u) * 4;
      for (let c = 0; c < 3; c++) s[o + c] = Math.round(a[i + c] * al + s[o + c] * (1 - al));
    }
}
function nenCat() {
  const s = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const r = bam(x >> 1, y, 3);
      const song =
        Math.sin(y * 0.5 + Math.sin(x * 0.045) * 3) > 0.93 && bam(x >> 3, y >> 2, 5) > 0.45;
      const c = r > 0.985 ? 0xb08c58 : song ? 0xc8a468 : 0xd2ae74;
      s.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, 255], (y * W + x) * 4);
    }
  return s;
}
/** Tu sĩ trong atlas, đủ ô gốc (bù phần đã xén). */
function layNguoi() {
  const thu = path.join(ROOT, "client/public/assets");
  const j = JSON.parse(fs.readFileSync(path.join(thu, "atlas.json"), "utf8"));
  const ds = j.textures ? j.textures[0].frames : j.frames;
  const png = decodePNG(fs.readFileSync(path.join(thu, "atlas.png")));
  return (ten) => {
    const f = Array.isArray(ds) ? ds.find((e) => e.filename === ten) : ds[ten];
    const { w, h } = f.sourceSize ?? f.frame;
    const g = f.spriteSourceSize ?? { x: 0, y: 0 };
    const a = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < f.frame.h; y++)
      for (let x = 0; x < f.frame.w; x++)
        for (let c = 0; c < 4; c++)
          a[((y + g.y) * w + x + g.x) * 4 + c] =
            png.data[((y + f.frame.y) * png.w + x + f.frame.x) * 4 + c];
    return { a, w, h };
  };
}
/** Mọi khung cảnh của một bộ đòn: có đạn thì người đứng xa, đánh gần (`dat`) thì người đứng sát trước mặt quái. */
function canh(bo, nguoi) {
  const loai = LOAI_XUONG_RIENG[bo.loai];
  const phan = Object.fromEntries(bo.phan.map((p) => [p.kieu, p]));
  const Y = DAT - 24;
  const gan = phan.dat;
  const qx = gan ? 118 : QUAI_X;
  const nx = gan ? qx + 52 : NGUOI_X;
  const no = phan.trung ?? gan; // hình nổ ở chỗ người đứng
  const x0 = qx + 34; // chỗ đạn rời thân
  const bay = gan ? 0 : ((nx - 6 - x0) / TOC) * 1000;
  // đòn gần: hình hiện sớm hai khung cho đỉnh rơi đúng nhịp quái ra đòn
  const som = gan ? 2 * gan.ms : 0;
  const het = PHUN + bay - som + no.khung * no.ms;
  const nen = nenCat();
  const ra = [];
  for (let t = 0; t < het + 150; t += BUOC) {
    const s = new Uint8ClampedArray(nen);
    const dat = (p, k, x, y) => dan(s, veDon(p, k).data, p.w, p.h, x - p.neo[0], y - p.neo[1]);
    const kq = Math.floor(t / MS_QUAI);
    const q = kq < 6 ? loai.ve("rieng", kq) : loai.ve("tho", Math.floor((t - 600) / 180) % 4);
    dan(s, q.data, loai.w, loai.h, qx - loai.w / 2, DAT - loai.soDo.dat);
    const tr = t - PHUN - bay;
    const n = nguoi(tr >= 0 && tr < 250 ? "me-hurt-down" : "me-idle-down");
    dan(s, n.a, n.w, n.h, nx - n.w / 2 + (tr >= 0 && tr < 150 ? 2 : 0), DAT - n.h + 3);
    const b = t - PHUN;
    if (phan.phut && b >= 0 && b < phan.phut.khung * phan.phut.ms)
      dat(phan.phut, Math.floor(b / phan.phut.ms), x0, Y);
    if (phan.dan && b >= 0 && tr < 0)
      dat(phan.dan, Math.floor(b / phan.dan.ms) % phan.dan.khung, x0 + (b * TOC) / 1000, Y);
    if (tr + som >= 0 && t < het) dat(no, Math.floor((tr + som) / no.ms), nx, gan ? DAT : DAT - 8);
    ra.push(s);
  }
  return ra;
}
/** Thẻ duyệt: `{ ma: { png, muc } }`. */
export function dungThe() {
  const nguoi = layNguoi();
  return Object.fromEntries(
    Object.entries(DON_ME_HAT).map(([ma, bo]) => {
      const ds = canh(bo, nguoi);
      const s = new Surface(W * ds.length, H);
      ds.forEach((a, i) => {
        for (let y = 0; y < H; y++)
          s.data.set(a.subarray(y * W * 4, (y + 1) * W * 4), (y * s.w + i * W) * 4);
      });
      const ten = LOAI_XUONG_RIENG[bo.loai].the.doi_tuong;
      const muc = {
        doi_tuong: `Đòn quái mới: ${bo.ten} (${ten})`,
        nhom: ma.slice(0, 2),
        phuong_an: [
          {
            chu: "U",
            ten: "đòn riêng của loài",
            anh: `${ma}/U.png`,
            chu_thich: `cảnh ghép thử, chưa nối vào game: ${bo.chu_thich}`,
            co_goc: [W, H],
            so_khung: ds.length,
            dong_tac: [{ ten: bo.ten, khung: ds.length, ms: BUOC, lap: true }],
            ngay: "2027-01-01",
          },
        ],
      };
      return [ma, { png: s.toPNG(), muc }];
    }),
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const thu = path.join(ROOT, "docs/art/tu-lam");
  const tep = path.join(thu, "manifest.json");
  const mf = JSON.parse(fs.readFileSync(tep, "utf8"));
  for (const [ma, { png, muc }] of Object.entries(dungThe())) {
    fs.mkdirSync(path.join(thu, ma), { recursive: true });
    fs.writeFileSync(path.join(thu, ma, "U.png"), png);
    mf.ma[ma] = muc;
    console.log(ma, png.length, muc.phuong_an[0].so_khung, "khung");
  }
  // cùng cách xếp và cách viết với `gen-quai.mjs`: chạy bộ nào trước thì tệp cũng như nhau
  mf.ma = Object.fromEntries(Object.entries(mf.ma).sort(([a], [b]) => (a < b ? -1 : 1)));
  const chu = JSON.stringify(mf, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]");
  fs.writeFileSync(tep, `${chu}\n`);
}
