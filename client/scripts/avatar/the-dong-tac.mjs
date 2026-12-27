// Thẻ NV-06 .. NV-22 ở trang duyệt: ĐỘNG TÁC mới của nhân vật lớp khung 40x52 (`dong-tac.mjs`, #2832), trang chạy riêng từng động tác.
// `node client/scripts/avatar/the-dong-tac.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { DONG_TAC, lechVet, NIEM, NIEM_CAO, tuThe, VET_CHEM, VET_NIEM } from "./dong-tac.mjs";
import { gocCua } from "./ra-chieu.mjs";
import { glowFx } from "./fx-glow.mjs";
import { slamFx } from "./fx-slam.mjs";
import { FX_KHUNG, fxLe, fxLeY, paintFx, slashFx } from "./fx-slash.mjs";
import { LEN_LE, vetLen } from "./fx-len.mjs";
import { sweepFx } from "./fx-sweep.mjs";
import { thrustFx } from "./fx-thrust.mjs";
import { pose, SIZES, skeleton } from "./rig.mjs";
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
      "nhún lấy đà, vung kiếm, bổ, quá đà, ghì lại rồi thu, cả người chồm theo; chém lên: vệt nằm trọn phía trên đầu",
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
  cast_thrust: {
    ma: "NV-13",
    ten: "ra chiêu: đâm",
    cu: [4, 83],
    chu_thich:
      "ngồi thụt về chân sau rút kiếm, lao tới xoạc chân đâm thẳng, tay trái vung ra sau, dừng ở đỉnh đòn rồi thu",
    chu_thich_cu: "chỉ tay nhúc nhích, thân đứng thẳng",
  },
  cast_slam: {
    ma: "NV-14",
    ten: "ra chiêu: bổ xuống đất",
    cu: [4, 83],
    chu_thich:
      "nhún, bật khỏi đất vươn kiếm quá đầu, sụp một gối cắm kiếm xuống đất, ghì rồi đứng dậy",
    chu_thich_cu: "chỉ tay nhúc nhích, thân đứng thẳng",
  },
  cast_sweep: {
    ma: "NV-15",
    ten: "ra chiêu: quét ngang",
    cu: [4, 83],
    chu_thich:
      "xuống tấn rộng, vặn hẳn người về bên kiếm rồi dồn trọng tâm quét sang bên kia, vạt áo xoè theo; quét lên: vệt nằm trọn phía trên đầu",
    chu_thich_cu: "chỉ tay nhúc nhích, thân đứng thẳng",
  },
  cast_raise: {
    ma: "NV-16",
    ten: "ra chiêu: giơ tay phóng",
    cu: [4, 83],
    chu_thich: "hạ người gom khí, bật dậy giơ tay lên trời, xoạc tấn dài đẩy chưởng ra trước",
    chu_thich_cu: "chỉ tay nhúc nhích, thân đứng thẳng",
  },
  cast_channel: {
    ma: "NV-17",
    ten: "ra chiêu: kết ấn",
    cu: [4, 125],
    chu_thich:
      "bước rộng, hai tay dang hết rồi vòng quá đầu, chụm ấn trong thế trung bình tấn, nhún hai nhịp dồn khí",
    chu_thich_cu: "chỉ tay nhúc nhích, thân đứng thẳng",
  },
  cast_thrust_cao: {
    ma: "NV-18",
    ten: "chiêu bậc cao: phi thân đâm",
    cu: [4, 83],
    chu_thich: "bật khỏi đất, lao người giữa không trung đâm tới, đáp xoạc chân",
    chu_thich_cu: "chiêu bậc cao dùng chung động tác với chiêu thường",
  },
  cast_slam_cao: {
    ma: "NV-19",
    ten: "chiêu bậc cao: tung mình giáng xuống",
    cu: [4, 83],
    chu_thich: "tung người lên cao ưỡn lưng, giáng thẳng xuống bằng hai gối, cắm kiếm",
    chu_thich_cu: "chiêu bậc cao dùng chung động tác với chiêu thường",
  },
  cast_sweep_cao: {
    ma: "NV-20",
    ten: "chiêu bậc cao: quét xoay vòng",
    cu: [4, 83],
    chu_thich: "quét xong xoay trọn một vòng rời đất, thấy đủ bốn phía người",
    chu_thich_cu: "chiêu bậc cao dùng chung động tác với chiêu thường",
  },
  cast_raise_cao: {
    ma: "NV-21",
    ten: "chiêu bậc cao: lơ lửng phóng",
    cu: [4, 83],
    chu_thich: "bay lên dang tay, dồn khí quá đầu rồi phóng từ trên không",
    chu_thich_cu: "chiêu bậc cao dùng chung động tác với chiêu thường",
  },
  cast_channel_cao: {
    ma: "NV-22",
    ten: "chiêu bậc cao: toạ thiền giữa không trung",
    cu: [4, 125],
    chu_thich: "bay lên vòng tay, xếp bằng lơ lửng kết ấn, tóc và vạt áo bay",
    chu_thich_cu: "chiêu bậc cao dùng chung động tác với chiêu thường",
  },
};
/** Vệt của từng đòn: `ve(hướng, khung cũ)`, `moi` = khung mới -> khung cũ, `cu` = các khung cũ có vệt. */
const VET = {
  slash: { ve: (d, f) => slashFx(S, d, f), moi: VET_CHEM, cu: FX_KHUNG },
  cast_thrust: { ve: (d, f) => thrustFx(S, d, f) },
  cast_slam: { ve: (d, f) => slamFx(S, d, f) },
  cast_sweep: { ve: (d, f) => sweepFx(S, d, f) },
  cast_raise: { ve: (d, f) => glowFx(S, "cast_raise", d, f) },
  cast_channel: { ve: (d, f) => glowFx(S, "cast_channel", d, f) },
};
for (const a of NIEM) Object.assign(VET[a], { moi: VET_NIEM, cu: Object.values(VET_NIEM) });
for (const a of NIEM_CAO) VET[a] = VET[gocCua(a)];
/** Lề [ngang, trên, dưới] của ô dải ra chiêu quanh khung thân: đủ chỗ cho bước lao, nhảy và vệt. */
export const LE_CHIEU = Object.fromEntries([
  ["slash", [26, 30, 22]],
  ...NIEM.map((a) => [a, [36, 24, 26]]),
  ...NIEM_CAO.map((a) => [a, [46, 40, 36]]),
]);
export const DT_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const BONG = 0x55703f;
const S = SIZES.S;
const HUONG = { down: "xuống", right: "phải", up: "lên" };
/** Các đoạn của mỗi dải: nam rồi nữ, đủ ba hướng vẽ (trái = lật phải). */
export const DOAN = ["nam", "nu"].flatMap((g) => Object.keys(HUONG).map((d) => [g, d]));
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

export function khungDongTac(gioi, anim, f, dir, look = {}) {
  return composeFrame(S, { ...LOOKS[gioi], ...look }, dir, anim, f, tuThe(anim, f, dir));
}
/** Cỡ ô của dải: đòn đánh dùng ô của VỆT kiếm (rộng hơn khung thân). */
const oCua = (a) => {
  const le = LE_CHIEU[a];
  if (le) return [S.W + 2 * le[0], S.H + le[1] + le[2]];
  return oVet(a);
};
const oVet = (a) => (VET[a] ? [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)] : [S.W, S.H]);
const MAU_VET = rampOf(0x9fdcff);
/** Đặt thân vào ô rộng rồi vẽ vệt của khung CŨ `fv` lên trên (`undefined` = khung không vệt). */
function kemVet(a, than, dir, fv) {
  const o = new Surface(...oVet(a)).blit(than, fxLe(S), fxLeY(S));
  return fv === undefined ? o : o.blit(paintFx(VET[a].ve(dir, fv), MAU_VET), 0, 0);
}
/** Khung ra chiêu trong ô rộng: bóng dưới chân, người dời theo `doi`, vệt bám theo tư thế mới (`cu` = vẽ bộ cũ để so). */
function oChieu(gioi, a, f, dir, cu = false) {
  const [le, tren] = LE_CHIEU[a];
  const o = new Surface(...oCua(a));
  const goc = gocCua(a);
  const P = cu ? pose(goc, f) : tuThe(a, f, dir);
  const d = P.doi ?? { x: 0, y: 0, cao: 0 };
  const huong = P.huong ?? dir;
  const tam = le + S.cx + d.x + (huong === "left" ? -1 : 1) * (P.can ?? 0);
  for (let y = -2; y <= 2; y++)
    for (let x = -9; x < 9; x++)
      if (((x + 0.5) / 9) ** 2 + (y / 2.6) ** 2 < 1)
        o.set(tam + x, tren + S.ground - 1 + d.y + y, BONG);
  const [x, y] = [le + d.x, tren + d.y - d.cao];
  o.blit(composeFrame(S, LOOKS[gioi], huong, goc, f, P), x, y);
  const v = cu ? { cu: VET[a].cu.includes(f) ? f : undefined, x: 0, y: 0 } : lechVet(a, f, dir);
  // chém và quét khi quay lưng: cung mới nằm trọn phía trên đầu
  if (!cu && dir === "up" && v && (goc === "slash" || goc === "cast_sweep")) {
    const { headAnchor } = skeleton(S, gioi, dir, goc, f, P);
    const fx = vetLen(S, goc, v.cu, headAnchor);
    return o.blit(paintFx(fx, MAU_VET), x - LEN_LE[0], y - LEN_LE[1]);
  }
  if (v?.cu !== undefined)
    o.blit(paintFx(VET[a].ve(dir, v.cu), MAU_VET), x + v.x - fxLe(S), y + v.y - fxLeY(S));
  return o;
}
/** Một khung ở cỡ ô của dải, đòn đánh và niệm chú kèm vệt. */
export function khungThe(gioi, a, f, dir) {
  if (LE_CHIEU[a]) return oChieu(gioi, a, f, dir);
  const than = khungDongTac(gioi, a, f, dir);
  return VET[a] ? kemVet(a, than, dir, VET[a].moi[f]) : than;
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
  dai(a, THE[a].cu[0], (g, d, f) => {
    if (LE_CHIEU[a]) return oChieu(g, a, f, d, true);
    const than = composeFrame(S, LOOKS[g], d, a, f, pose(a, f));
    return VET[a] ? kemVet(a, than, d, VET[a].cu.includes(f) ? f : undefined) : than;
  });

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

/** Bốn tờ xem cho người review: mỗi hàng một động tác x hướng, nam rồi nữ, x3. */
export const TO_XEM = {
  "NV-06-08-dong-tac.png": ["idle", "walk", "run"],
  "NV-09-12-dong-tac.png": ["slash", "hurt", "die", "meditate"],
  "NV-13-17-ra-chieu.png": NIEM,
  "NV-18-22-chieu-cao.png": NIEM_CAO,
};
export function writeAnhDongTac(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [ten, ds] of Object.entries(TO_XEM)) {
    const [w] = oCua(ds[0]);
    const cao = ds.reduce((n, a) => n + 3 * oCua(a)[1], 0);
    const n = Math.max(8, ...ds.map((a) => DONG_TAC[a].khung));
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
