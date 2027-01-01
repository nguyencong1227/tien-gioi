// Thẻ NV-30 .. NV-36 ở trang duyệt: động tác NGỰ KIẾM (`ngu-kiem.mjs`, mục 138.6), mẫu đạo bào + tóc 1, nam và nữ, khung 40x52.
// `node client/scripts/avatar/the-ngu-kiem.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { laCheo, TAM_HUONG } from "./goc-cheo.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { CAO_BAY, choKiem, NGU_KIEM, O_KIEM, phiKiem, tuTheNguKiem } from "./ngu-kiem.mjs";
import { pose, SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

const S = SIZES.S;
const NEN = 0x6f8f5a;
const BONG = 0x55703f;
const BONG_XA = 0x607c49; // bóng nhạt khi đang ở trên cao
const KHI = 0xbfeaff;
const NGAY = "2027-01-01";
const TEN = {
  down: "xuống",
  down_right: "chéo xuống phải",
  right: "phải",
  up_right: "chéo lên phải",
  up: "lên",
  up_left: "chéo lên trái",
  left: "trái",
  down_left: "chéo xuống trái",
};
const GIOI = { nam: "Nam", nu: "Nữ" };
export const NAM_HUONG = ["down", "right", "up", "down_right", "up_right"];
const du8 = (g) => TAM_HUONG.map(([d]) => [g, "bay", d]);
const nam = (g, a) => NAM_HUONG.map((d) => [g, a, d]);
/** Lề [ngang, trên, dưới] của ô quanh khung thân: đủ cho lưỡi kiếm và độ cao khi bay. */
export const LE = [18, 32, 24];
export const THE_NK = {
  "NV-30": { ten: "bay tới, nam, tám hướng", doan: du8("nam"), ghi: "bay" },
  "NV-31": { ten: "bay tới, nữ, tám hướng", doan: du8("nu"), ghi: "bay" },
  "NV-32": {
    ten: "lơ lửng tại chỗ, nam và nữ",
    doan: [...nam("nam", "lo_lung"), ...nam("nu", "lo_lung")],
    ghi: "lo_lung",
  },
  "NV-33": { ten: "cất cánh, nam", doan: nam("nam", "cat_canh"), ghi: "cat_canh" },
  "NV-34": { ten: "cất cánh, nữ", doan: nam("nu", "cat_canh"), ghi: "cat_canh" },
  "NV-35": { ten: "đáp xuống, nam", doan: nam("nam", "dap"), ghi: "dap" },
  "NV-36": { ten: "đáp xuống, nữ", doan: nam("nu", "dap"), ghi: "dap" },
};
const GHI = {
  bay: "người đổ tới trước, một tay bắt kiếm quyết chỉ đường, một tay thả sau; lưỡi kiếm dập dềnh, tóc và vạt áo bay ra sau, có vệt khí ở đuôi kiếm",
  lo_lung:
    "đứng thẳng trên kiếm, một tay bắt quyết trước ngực, một tay chắp sau lưng, nhấp nhô chậm",
  cat_canh:
    "giơ kiếm, phóng kiếm ra; kiếm lớn dần, lượn xuống sát đất; nhún nhảy lên lưỡi kiếm rồi bay lên",
  dap: "ghìm lại, hạ xuống, bước khỏi lưỡi kiếm, khuỵu gối chạm đất; kiếm nhỏ dần bay về tay",
};
/** Hiện nay chưa có ngự kiếm: người chơi chạy bộ (đi chéo dùng hình nhìn ngang của bộ đầu). */
const CU = { khung: 6, ms: 83 };
export const soKhung = (a, cu = false) => (cu ? CU.khung : NGU_KIEM[a].khung);

/** Phi kiếm đã tô màu, viền khí nhạt quanh lưỡi; khi bay tới thì thêm vệt khí ở đuôi. */
function veKiem(o, x, y, dir, k, look, vet) {
  const pal = { ...MARKER, [RAMP.MAIN]: look.sub, [RAMP.SUB]: rampOf(0x9fdcff) };
  const im = phiKiem(dir, k).paint(pal);
  const khi = new Surface(im.w, im.h);
  for (let j = 0; j < im.h; j++)
    for (let i = 0; i < im.w; i++) {
      if (im.alpha(i, j)) continue;
      const gan =
        im.alpha(i - 1, j) || im.alpha(i + 1, j) || im.alpha(i, j - 1) || im.alpha(i, j + 1);
      if (gan) khi.set(i, j, KHI, 120);
    }
  const [ox, oy] = [x - O_KIEM / 2, y - O_KIEM / 2];
  if (vet !== undefined) vetKhi(o, x, y, dir, vet);
  o.blit(khi, ox, oy).blit(im, ox, oy);
}
/** Ba vệt khí sau đuôi kiếm, chạy lùi dần theo khung. */
function vetKhi(o, x, y, dir, f) {
  const [a, b] = [
    choKiem({ toi: 1000, ben: 0, cao: 0 }, dir),
    choKiem({ toi: 0, ben: 1000, cao: 0 }, dir),
  ];
  const net = new Surface(o.w, o.h);
  // gió lướt ngược qua hai bên người, mỗi sợi chạy một quãng rồi lặp
  const L = Math.hypot(a.x, a.y);
  const [ux, uy] = [a.x / L, a.y / L];
  for (let i = 0; i < 4; i++) {
    const ngang = [-15, 14, -11, 17][i];
    const dau = 20 - ((f * 5 + i * 13) % 40);
    for (let t = 0; t < 10; t += 0.5)
      net.set(
        Math.round(x + ux * (dau - t) - uy * ngang),
        Math.round(y - 20 + uy * (dau - t) * 0.8 + ux * ngang),
        KHI,
        Math.round(190 * (1 - t / 10)),
      );
  }
  [-3.4, 0, 3.4].forEach((s, i) => {
    const dau = 20 + ((f * 3 + i * 5) % 8);
    const dai = i === 1 ? 9 : 7;
    for (let t = 0; t < dai; t += 0.5) {
      const l = -(dau + t);
      const X = Math.round(x + (a.x * l + b.x * s) / 1000);
      const Y = Math.round(y + (a.y * l + b.y * s) / 1000);
      net.set(X, Y, KHI, Math.round(255 * (1 - t / dai) ** 0.7));
    }
  });
  o.blit(net, 0, 0);
}

/** Một khung `[giới, đoạn, hướng]` trong ô có lề: bóng trên đất, phi kiếm, rồi người. `look` = đổi trang phục; `cu` = cách game đang vẽ. */
export function khungNK([g, a, d], f, cu = false, look = {}) {
  const [le, tren, duoi] = LE;
  const o = new Surface(S.W + 2 * le, S.H + tren + duoi);
  const [, h, lat] = TAM_HUONG.find(([ten]) => ten === d);
  const mac = { ...LOOKS[g], ...look };
  const ve = cu && laCheo(h) ? "right" : h;
  const P = cu ? pose("run", f) : tuTheNguKiem(a, f, h);
  const cao = P.doi?.cao ?? 0;
  const k = P.kiemBay;
  const [cx, dat] = [le + S.cx, tren + S.ground - 1];
  // bóng: thu nhỏ và nhạt dần theo độ cao
  const r = 9 - (3 * Math.min(cao, CAO_BAY)) / CAO_BAY;
  for (let j = -2; j <= 2; j++)
    for (let i = -9; i < 9; i++)
      if (((i + 0.5) / r) ** 2 + (j / (r * 0.29)) ** 2 < 1)
        o.set(cx + i, dat + j, cao > CAO_BAY / 2 ? BONG_XA : BONG);
  const kiem = () => {
    const c = choKiem(k, ve);
    veKiem(o, cx + c.x, dat + c.y, ve, k, mac, a === "bay" ? f : undefined);
  };
  // kiếm lượn phía trước mặt thì nằm TRÊN người, dưới chân hay sau lưng thì nằm dưới
  const truoc = k && k.toi > 5 && (ve === "down" || ve === "down_right");
  if (k && !truoc) kiem();
  const than = composeFrame(S, P.tayKhong ? { ...mac, kiem: null } : mac, ve, "idle", f, P);
  o.blit(than, le, tren - cao);
  if (truoc) kiem();
  return lat ? o.flipX() : o;
}
export function daiNK(ma, cu = false) {
  const { doan } = THE_NK[ma];
  const [w, h] = [S.W + 2 * LE[0], S.H + LE[1] + LE[2]];
  const n = doan.reduce((t, [, a]) => t + soKhung(a, cu), 0);
  const out = new Surface(n * w, h).fill(NEN);
  let i = 0;
  for (const D of doan)
    for (let f = 0; f < soKhung(D[1], cu); f++) out.blit(khungNK(D, f, cu), i++ * w, 0);
  const dong_tac = doan.map(([g, a, d]) => ({
    ten: `${GIOI[g]}, ${cu ? "chạy bộ" : NGU_KIEM[a].ten}, ${TEN[d]}`,
    khung: soKhung(a, cu),
    ms: cu ? CU.ms : NGU_KIEM[a].ms,
    lap: cu || NGU_KIEM[a].lap,
  }));
  return { out, co_goc: [w, h], so_khung: n, dong_tac };
}

export function writeNguKiem(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [ma, t] of Object.entries(THE_NK)) {
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    const muc = ({ out, ...kem }, ten, chu_thich) => {
      fs.writeFileSync(path.join(dir, ma, ten), out.toPNG());
      return { anh: `${ma}/${ten}`, chu_thich, ...kem };
    };
    manifest.ma[ma] = {
      doi_tuong: `Ngự kiếm: ${t.ten} (mẫu một bộ)`,
      nhom: "NV",
      hien_tai: muc(daiNK(ma, true), "hien-tai.png", "đang có: chưa có ngự kiếm, chỉ chạy bộ"),
      phuong_an: [
        {
          chu: "T",
          ten: "ngự kiếm",
          ...muc(
            daiNK(ma),
            "T.png",
            `${NGU_KIEM[t.ghi].khung} khung mỗi hướng (trái = lật phải): ${GHI[t.ghi]}; mẫu đạo bào + tóc 1`,
          ),
          ngay: NGAY,
        },
      ],
    };
  }
  // đặt ngay sau NV-29 chứ không ở cuối tệp: mọi dev đều thêm vào cuối nên hay xung đột khi ghép
  const muc = Object.entries(manifest.ma).filter(([ma]) => !THE_NK[ma]);
  const sau = muc.findIndex(([ma]) => ma === "NV-29") + 1 || muc.length;
  muc.splice(sau, 0, ...Object.keys(THE_NK).map((ma) => [ma, manifest.ma[ma]]));
  manifest.ma = Object.fromEntries(muc);
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}
/** Ảnh xem: mỗi hàng một đoạn x hướng của nam, x2. */
export function writeAnhNK(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const hang = Object.keys(NGU_KIEM).flatMap((a) => nam("nam", a));
  const [w, h] = [S.W + 2 * LE[0], S.H + LE[1] + LE[2]];
  const to = new Surface(NGU_KIEM.cat_canh.khung * w, hang.length * h).fill(NEN);
  hang.forEach((D, r) => {
    for (let f = 0; f < soKhung(D[1]); f++) to.blit(khungNK(D, f), f * w, r * h);
  });
  fs.writeFileSync(path.join(dir, "NV-30-36-ngu-kiem.png"), to.scale(2).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
  writeNguKiem(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAnhNK(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
