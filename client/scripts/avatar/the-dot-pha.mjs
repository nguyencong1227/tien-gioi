// Thẻ NV-27 .. NV-29 ở trang duyệt: động tác ĐỘT PHÁ (`dot-pha.mjs`, #3115), mẫu đạo bào + tóc 1, nam và nữ, khung 40x52, đủ năm hướng vẽ.
// `node client/scripts/avatar/the-dot-pha.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "./compose.mjs";
import { tuThe } from "./dong-tac.mjs";
import { DOT_PHA } from "./dot-pha.mjs";
import { pose, SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

const S = SIZES.S;
const NEN = 0x6f8f5a;
const BONG = 0x55703f;
const NGAY = "2026-12-26";
const TEN = {
  down: "xuống",
  right: "phải",
  up: "lên",
  down_right: "chéo xuống phải",
  up_right: "chéo lên phải",
};
const GIOI = { nam: "Nam", nu: "Nữ" };
const THANG = ["down", "right", "up"];
const CHEO = ["down_right", "up_right"];
/** Lề [ngang, trên, dưới] của ô quanh khung thân: đủ chỗ cho lúc bay lên. */
export const LE = [8, 32, 6];
export const THE_DP = {
  "NV-27": { ten: "nam, ba hướng thẳng", doan: THANG.map((d) => ["nam", d]) },
  "NV-28": { ten: "nữ, ba hướng thẳng", doan: THANG.map((d) => ["nu", d]) },
  "NV-29": {
    ten: "nam và nữ, hai góc chéo",
    doan: ["nam", "nu"].flatMap((g) => CHEO.map((d) => [g, d])),
  },
};
/** Hiện nay lúc đột phá thân người vẫn đứng yên: bốn khung đứng thở của bộ đang có. */
const CU = { khung: 4, ms: 167 };

/** Một khung trong ô có lề: bóng trên đất, người dời theo `doi`. `cu` = cách game đang vẽ (đi chéo dùng hình nhìn ngang). */
export function khungDP([g, d], f, cu = false) {
  const [le, tren, duoi] = LE;
  const o = new Surface(S.W + 2 * le, S.H + tren + duoi);
  const P = cu ? pose("idle", f) : tuThe("dot_pha", f, d);
  const { x, y, cao } = P.doi ?? { x: 0, y: 0, cao: 0 };
  const tam = le + S.cx + x + (P.can ?? 0);
  for (let j = -2; j <= 2; j++)
    for (let i = -9; i < 9; i++)
      if (((i + 0.5) / 9) ** 2 + (j / 2.6) ** 2 < 1)
        o.set(tam + i, tren + S.ground - 1 + y + j, BONG);
  const ve = cu && CHEO.includes(d) ? "right" : d;
  return o.blit(
    composeFrame(S, LOOKS[g], ve, cu ? "idle" : "dot_pha", f, P),
    le + x,
    tren + y - cao,
  );
}
export function daiDP(ma, cu = false) {
  const { doan } = THE_DP[ma];
  const n = cu ? CU.khung : DOT_PHA.khung;
  const w = S.W + 2 * LE[0];
  const out = new Surface(doan.length * n * w, S.H + LE[1] + LE[2]).fill(NEN);
  doan.forEach((D, i) => {
    for (let f = 0; f < n; f++) out.blit(khungDP(D, f, cu), (i * n + f) * w, 0);
  });
  const dong_tac = doan.map(([g, d]) => ({
    ten: `${GIOI[g]}, ${TEN[d]}`,
    khung: n,
    ms: cu ? CU.ms : DOT_PHA.ms,
    lap: cu,
  }));
  return { out, co_goc: [w, out.h], so_khung: doan.length * n, dong_tac };
}

export function writeDotPha(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [ma, t] of Object.entries(THE_DP)) {
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    const muc = ({ out, ...kem }, ten, chu_thich) => {
      fs.writeFileSync(path.join(dir, ma, ten), out.toPNG());
      return { anh: `${ma}/${ten}`, chu_thich, ...kem };
    };
    manifest.ma[ma] = {
      doi_tuong: `Động tác đột phá cảnh giới: ${t.ten} (mẫu một bộ)`,
      nhom: "NV",
      hien_tai: muc(
        daiDP(ma, true),
        "hien-tai.png",
        "đang có: nhân vật đứng yên, chỉ có vòng sáng và cột sáng quanh người",
      ),
      phuong_an: [
        {
          chu: "T",
          ten: "động tác đột phá",
          ...muc(
            daiDP(ma),
            "T.png",
            `${DOT_PHA.khung} khung mỗi hướng: ngồi xuống vận khí, nhấc khỏi mặt đất, khí bung hất tay và áo tóc, đáp xuống đứng dậy; mẫu đạo bào + tóc 1, vòng sáng và cột sáng giữ như đang có`,
          ),
          ngay: NGAY,
        },
      ],
    };
  }
  // thẻ mới đặt ngay sau NV-26 chứ không ở cuối: mọi dev đều thêm vào cuối tệp nên hay xung đột khi ghép
  const muc = Object.entries(manifest.ma).filter(([ma]) => !THE_DP[ma]);
  const sau = muc.findIndex(([ma]) => ma === "NV-26") + 1 || muc.length;
  muc.splice(sau, 0, ...Object.keys(THE_DP).map((ma) => [ma, manifest.ma[ma]]));
  manifest.ma = Object.fromEntries(muc);
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}
/** Ảnh xem: mỗi hàng một hướng, nam trên nữ dưới, x2. */
export function writeAnhDP(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const hang = ["nam", "nu"].flatMap((g) => [...THANG, ...CHEO].map((d) => [g, d]));
  const [w, h] = [S.W + 2 * LE[0], S.H + LE[1] + LE[2]];
  const to = new Surface(DOT_PHA.khung * w, hang.length * h).fill(NEN);
  hang.forEach((D, r) => {
    for (let f = 0; f < DOT_PHA.khung; f++) to.blit(khungDP(D, f), f * w, r * h);
  });
  fs.writeFileSync(path.join(dir, "NV-27-29-dot-pha.png"), to.scale(2).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
  writeDotPha(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAnhDP(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
