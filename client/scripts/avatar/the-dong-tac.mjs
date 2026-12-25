// Thẻ NV-06 .. NV-08 ở trang duyệt: ĐỘNG TÁC mới của nhân vật lớp khung 40x52 (`dong-tac.mjs`, #2832), trang chạy riêng từng động tác.
// `node client/scripts/avatar/the-dong-tac.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "./compose.mjs";
import { DONG_TAC, tuThe } from "./dong-tac.mjs";
import { pose, SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

/** Mỗi động tác một thẻ (trang duyệt nhận tối đa 64 khung mỗi dải). `cu` = [số khung, ms] của bộ đang có (`pose()` của `rig.mjs`). */
export const THE = {
  idle: {
    ma: "NV-06",
    ten: "đứng thở",
    cu: [4, 167],
    chu_thich: "ngực, tay, tóc, vạt áo thở lệch nhịp nhau, có chớp mắt",
    chu_thich_cu: "bốn khung nhưng chỉ có hai hình",
  },
  walk: {
    ma: "NV-07",
    ten: "đi",
    cu: [6, 100],
    chu_thich:
      "bàn chân trụ lướt đều trên đất, người dồn sang chân trụ, tóc và vạt áo đưa trễ theo bước, kiếm không chớp trước / sau thân",
    chu_thich_cu: "vạt áo và tóc gần như đứng yên, kiếm nhảy góc giữa các khung",
  },
  run: {
    ma: "NV-08",
    ten: "chạy",
    cu: [6, 83],
    chu_thich: "người đổ trước, có nhịp bay, tóc và vạt áo bay ra sau, tay gập đánh mạnh",
    chu_thich_cu: "ba dáng mỗi chân, vạt áo không bay",
  },
};
export const DT_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const S = SIZES.S;
const HUONG = { down: "xuống", right: "phải", up: "lên" };
/** Các đoạn của mỗi dải: nam rồi nữ, đủ ba hướng vẽ (trái = lật phải). */
export const DOAN = ["nam", "nu"].flatMap((g) => Object.keys(HUONG).map((d) => [g, d]));
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

export function khungDongTac(gioi, anim, f, dir, look = {}) {
  return composeFrame(S, { ...LOOKS[gioi], ...look }, dir, anim, f, tuThe(anim, f, dir));
}
const dai = (n, khung) => {
  const out = new Surface(DOAN.length * n * S.W, S.H).fill(NEN);
  DOAN.forEach(([g, d], i) => {
    for (let f = 0; f < n; f++) out.blit(khung(g, d, f), (i * n + f) * S.W, 0);
  });
  return out;
};
export const daiMoi = (a) => dai(DONG_TAC[a].khung, (g, d, f) => khungDongTac(g, a, f, d));
export const daiCu = (a) =>
  dai(THE[a].cu[0], (g, d, f) => composeFrame(S, LOOKS[g], d, a, f, pose(a, f)));

const dongTac = (khung, ms) =>
  DOAN.map(([g, d]) => ({
    ten: `${g === "nam" ? "Nam" : "Nữ"}, ${HUONG[d]}`,
    khung,
    ms,
    lap: true,
  }));

export function writeDongTac(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [a, t] of Object.entries(THE)) {
    const { khung, ms } = DONG_TAC[a];
    fs.mkdirSync(path.join(dir, t.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, t.ma, "T.png"), daiMoi(a).toPNG());
    fs.writeFileSync(path.join(dir, t.ma, "hien-tai.png"), daiCu(a).toPNG());
    manifest.ma[t.ma] = {
      doi_tuong: `Động tác nhân vật: ${t.ten} (nam + nữ)`,
      nhom: "NV",
      hien_tai: {
        anh: `${t.ma}/hien-tai.png`,
        chu_thich: `nhân vật lớp đang có, ${t.cu[0]} khung mỗi hướng: ${t.chu_thich_cu}`,
        co_goc: [S.W, S.H],
        so_khung: DOAN.length * t.cu[0],
        dong_tac: dongTac(...t.cu),
      },
      phuong_an: [
        {
          chu: "T",
          ten: "động tác mới",
          anh: `${t.ma}/T.png`,
          chu_thich: `khung 40x52, ${khung} khung mỗi hướng (trái = lật phải): ${t.chu_thich}`,
          co_goc: [S.W, S.H],
          so_khung: DOAN.length * khung,
          dong_tac: dongTac(khung, ms),
          ngay: DT_NGAY,
        },
      ],
    };
  }
  // `co_goc` viết trên một dòng như Prettier (cùng cách với `gen-avatar.mjs --tu-lam`)
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}

/** Tờ xem cho người review: mỗi hàng một động tác x hướng, nam rồi nữ, x3. */
export function writeAnhDongTac(dir) {
  const n = 8;
  const to = new Surface(2 * n * S.W, 9 * S.H).fill(NEN);
  let r = 0;
  for (const a of Object.keys(DONG_TAC))
    for (const d of Object.keys(HUONG)) {
      ["nam", "nu"].forEach((g, i) => {
        for (let f = 0; f < DONG_TAC[a].khung; f++)
          to.blit(khungDongTac(g, a, f, d), (i * n + f) * S.W, r * S.H);
      });
      r++;
    }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "NV-06-08-dong-tac.png"), to.scale(3).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeDongTac(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAnhDongTac(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
