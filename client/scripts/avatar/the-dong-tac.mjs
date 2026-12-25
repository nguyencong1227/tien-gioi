// Thẻ NV-06 .. NV-12 ở trang duyệt: ĐỘNG TÁC mới của nhân vật lớp khung 40x52 (`dong-tac.mjs`, #2832), trang chạy riêng từng động tác.
// `node client/scripts/avatar/the-dong-tac.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { DONG_TAC, tuThe, VET_CHEM } from "./dong-tac.mjs";
import { composeSlash, fxLe, fxLeY, paintFx, slashFx } from "./fx-slash.mjs";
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
  slash: {
    ma: "NV-09",
    ten: "đánh thường",
    cu: [5, 50],
    chu_thich:
      "nhún lấy đà, vung kiếm, bổ, quá đà, ghì lại rồi thu; tóc và vạt áo văng theo đòn; vệt kiếm là FX-01 đã duyệt",
    chu_thich_cu: "không có nhịp lấy đà và ghì lại, vạt áo đứng yên",
  },
  hurt: {
    ma: "NV-10",
    ten: "trúng đòn",
    cu: [2, 167],
    chu_thich: "bật ngửa, khuỵu gối che ngực rồi gượng dậy, nhắm mắt chịu đau, tóc văng theo",
    chu_thich_cu: "chỉ có hai dáng",
  },
  die: {
    ma: "NV-11",
    ten: "ngã",
    cu: [5, 100],
    chu_thich:
      "lảo đảo, khuỵu, quỳ sụp, đổ người tới trước rồi nằm yên; kiếm hạ dần và nằm trên đất",
    chu_thich_cu: "nhảy thẳng từ dáng này sang dáng kia",
  },
  meditate: {
    ma: "NV-12",
    ten: "đả tọa",
    cu: [4, 250],
    chu_thich: "thở sâu và chậm, tay áo và tóc lay nhẹ theo hơi thở",
    chu_thich_cu: "bốn khung nhưng gần như đứng yên",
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
/** Cỡ ô của dải: đòn đánh dùng ô của VỆT kiếm (rộng hơn khung thân). */
const oCua = (a) => (a === "slash" ? [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)] : [S.W, S.H]);
const MAU_VET = rampOf(0x9fdcff);
/** Một khung ở cỡ ô của dải, đòn đánh kèm vệt bám mũi kiếm. */
export function khungThe(gioi, a, f, dir) {
  const than = khungDongTac(gioi, a, f, dir);
  if (a !== "slash") return than;
  const o = new Surface(...oCua(a)).blit(than, fxLe(S), fxLeY(S));
  return VET_CHEM[f] === undefined
    ? o
    : o.blit(paintFx(slashFx(S, dir, VET_CHEM[f]), MAU_VET), 0, 0);
}
const dai = (a, n, khung) => {
  const [w, h] = oCua(a);
  const out = new Surface(DOAN.length * n * w, h).fill(NEN);
  DOAN.forEach(([g, d], i) => {
    for (let f = 0; f < n; f++) out.blit(khung(g, d, f), (i * n + f) * w, 0);
  });
  return out;
};
export const daiMoi = (a) => dai(a, DONG_TAC[a].khung, (g, d, f) => khungThe(g, a, f, d));
export const daiCu = (a) =>
  dai(a, THE[a].cu[0], (g, d, f) =>
    a === "slash"
      ? composeSlash(S, LOOKS[g], d, f, MAU_VET)
      : composeFrame(S, LOOKS[g], d, a, f, pose(a, f)),
  );

const dongTac = (khung, ms, lap) =>
  DOAN.map(([g, d]) => ({
    ten: `${g === "nam" ? "Nam" : "Nữ"}, ${HUONG[d]}`,
    khung,
    ms,
    lap,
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
        co_goc: oCua(a),
        so_khung: DOAN.length * t.cu[0],
        dong_tac: dongTac(...t.cu, DONG_TAC[a].lap),
      },
      phuong_an: [
        {
          chu: "T",
          ten: "động tác mới",
          anh: `${t.ma}/T.png`,
          chu_thich: `khung 40x52, ${khung} khung mỗi hướng (trái = lật phải): ${t.chu_thich}`,
          co_goc: oCua(a),
          so_khung: DOAN.length * khung,
          dong_tac: dongTac(khung, ms, DONG_TAC[a].lap),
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

/** Hai tờ xem cho người review: mỗi hàng một động tác x hướng, nam rồi nữ, x3. */
export const TO_XEM = {
  "NV-06-08-dong-tac.png": ["idle", "walk", "run"],
  "NV-09-12-dong-tac.png": ["slash", "hurt", "die", "meditate"],
};
export function writeAnhDongTac(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [ten, ds] of Object.entries(TO_XEM)) {
    const [w] = oCua(ds[0]);
    const cao = ds.reduce((n, a) => n + 3 * oCua(a)[1], 0);
    const n = 8;
    const to = new Surface(2 * n * w, cao).fill(NEN);
    let y = 0;
    for (const a of ds)
      for (const d of Object.keys(HUONG)) {
        ["nam", "nu"].forEach((g, i) => {
          for (let f = 0; f < DONG_TAC[a].khung; f++)
            to.blit(khungThe(g, a, f, d), (i * n + f) * w, y);
        });
        y += oCua(a)[1];
      }
    fs.writeFileSync(path.join(dir, ten), to.scale(3).toPNG());
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeDongTac(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAnhDongTac(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
