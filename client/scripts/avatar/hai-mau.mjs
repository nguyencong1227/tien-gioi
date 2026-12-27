// MẪU HÀI LÀM LẠI (QUYET_DINH_M3 mục 108 điểm 5, #2986): MỘT đôi nam, MỘT đôi nữ để người dùng xem trước; ưng thì mới nhân ra HAI-04..19.
// Khác `hai-gon.mjs` ở ba chỗ: (1) nhìn thẳng / sau lưng / chéo hai bàn chân luôn đứng CẠNH NHAU, không chập theo ống chân;
// (2) gấu áo (kể cả áo ngắn) rủ che cổ chân, chừa đúng phần bàn chân; (3) chân trước vẽ đủ, chân sau lùi lên khuất một phần dưới gấu và tối hơn.
import { GAU_MAU, Layer, PART, RAMP, VAT_MAU } from "./layers.mjs";
import { tuThe } from "./dong-tac.mjs";
import { SIZES } from "./rig.mjs";

const { GOLD, MAIN, SUB, WHITE } = RAMP;
/** Ký hiệu khuôn -> [dải màu, sắc độ 0 sáng .. 3 mực]. */
const MAU_KHUON = {
  A: [MAIN, 0],
  a: [MAIN, 1],
  b: [MAIN, 2],
  k: [MAIN, 3],
  S: [SUB, 0],
  s: [SUB, 1],
  z: [SUB, 2],
  x: [SUB, 3],
  W: [WHITE, 0],
  w: [WHITE, 1],
  v: [WHITE, 2],
  n: [WHITE, 3],
  g: [GOLD, 1],
};
/** Khuôn một bàn chân (khung 40x52), hàng cuối là đế. Nhìn thẳng / chéo vẽ cho chân bên PHẢI màn hình, chân kia là gương (chéo thì không). */
const KHUON = {
  nam: {
    down: ["kssk.", "kAaak", "kAaak", "kaabk", "kkkkk"],
    up: ["kzzk.", "kaabk", "kaabk", "kabbk", ".kkk."],
    right: ["kssk...", "kAaak..", "kAaaakk", "kaaaabk", "kkkkkkk"],
    down_right: ["kssk..", "kAaak.", "kAaaak", "kaaabk", ".kkkkk"],
    up_right: ["kzzk..", "kaabk.", "kaabbk", "kabbbk", ".kkkk."],
  },
  nu: {
    down: ["kssk", "kAak", "kAak", "kask", ".kk."],
    up: ["kzzk", "kabk", "kabk", "kbbk", ".kk."],
    right: ["kssk..", "kAak..", "kAaakk", "kaaask", ".kkkk."],
    down_right: ["kssk.", "kAak.", "kAaak", "kaask", ".kkk."],
    up_right: ["kzzk.", "kabk.", "kaabk", "kabbk", ".kkk."],
  },
};
export { GAU_MAU };
/** Cả hai cổ chân nhấc quá chừng này điểm (khung 40x52) thì là đang bay, không phải bước hay chạy. */
const BAY = 5;
const guongKhuon = (K) => K.map((h) => [...h].reverse().join(""));
const nua = (J) => (J.G.bust > 0 ? "nu" : "nam");

/**
 * Chỗ đặt hai bàn chân: `[{ x, y, sau, part, khuon }]`, `x` = cột trái, `y` = hàng đế, chân ở SAU đứng trước trong mảng để chân trước đè lên.
 * `mau`: `hang` = khuôn, `rong` = bề rộng bàn chân, `le` = số cột thừa bên trái bàn chân (cánh, đuôi lửa); mặc định là khuôn của mẫu HM.
 */
export function choDat(S, J, mau = { hang: KHUON[nua(J)][J.dir] }) {
  const K = mau.hang;
  const w = mau.rong ?? K[0].length;
  const le = mau.le ?? 0;
  const dat = S.ground - 1;
  const cx = Math.round(J.hipC.x);
  const chan = [
    [J.legR, PART.LEG_R, 1],
    [J.legL, PART.LEG_L, -1],
  ].map(([G, part, ben]) => ({ G, part, ben, d: G.ankle.d, nhac: Math.max(0, S.ground - S.footH - G.ankle.y) })); // prettier-ignore
  const truoc = Math.max(...chan.map((c) => c.d));
  // chân trụ luôn chạm đất: độ nhấc tính so với chân thấp hơn
  const it = Math.min(...chan.map((c) => c.nhac));
  // quỳ, ngồi, nằm sấp: hai chân gập dưới vạt áo, bàn chân theo đúng cổ chân từng bên
  // (nhìn từ phía trước thì thân và vạt áo che hết)
  if (J.pose.ngoi && (J.dir === "down" || J.dir === "down_right")) return [];
  if (J.pose.ngoi)
    return chan
      .map((c) => {
        const phai = c.G.ankle.x > J.hipC.x || (c.G.ankle.x === J.hipC.x && c.ben < 0);
        const guong = (J.dir === "down" || J.dir === "up") && !phai;
        const x = Math.round(c.G.ankle.x) - (w >> 1) - (guong ? K[0].length - w : le);
        const y = Math.min(dat, Math.round(c.G.ankle.y + S.footH - 1));
        return { ...c, x, y, sau: false, khuon: guong ? guongKhuon(K) : K };
      })
      .sort((a, b) => a.d - b.d);
  // nhảy lên khỏi mặt đất: cả hai bàn chân lên theo người
  const bay = it > (BAY * S.W) / 40 ? Math.round(it) : 0;
  const ra = chan.map((c) => {
    const lui = truoc - c.d;
    if (J.dir === "right") {
      // nhìn ngang: theo cổ chân; chân bên kia lệch tới trước hai điểm khi hai chân chập nhau
      const chap = Math.abs(J.legR.ankle.x - J.legL.ankle.x) < 3;
      const x = Math.floor(c.G.ankle.x) - 1 + (chap ? (c.ben > 0 ? -1 : 2) : 0);
      return {
        ...c,
        x: x - le,
        y: dat - Math.min(2, Math.round(c.nhac - it)),
        sau: c.ben < 0,
        khuon: K,
      };
    }
    const phai = J.dir === "up" || J.dir === "up_right" ? c.ben > 0 : c.ben < 0;
    const cheo = J.dir.endsWith("_right");
    // hai bàn chân kề nhau quanh trục người, nhìn chéo thì chân xa nhích lên một điểm
    // khuôn gương: cột thừa ở mép ngoài thành bên trái
    const thua = phai || cheo ? le : K[0].length - w;
    const x = (phai ? cx : cx - w + (cheo ? 1 : 0)) - thua;
    const xa = cheo && (J.dir === "down_right" ? phai : !phai) ? 1 : 0;
    const y = dat - Math.min(1, Math.max(xa, Math.round((c.nhac - it) * 0.7), lui > 3 ? 1 : 0));
    const khuon = phai || cheo ? K : guongKhuon(K);
    return { ...c, x, y, sau: y < dat, khuon };
  });
  const ho = dat - Math.max(...ra.map((c) => c.y));
  for (const c of ra) c.y += ho - bay;
  return ra.sort((a, b) => b.sau - a.sau || a.d - b.d);
}

/**
 * Khớp xương với hai ống chân nối tới đúng chỗ đặt hài (`choDat`): thân trần và ống quần của bộ động tác mới dùng cái này, để ống chân không chìa ra chỗ khác với bàn chân.
 * Vạt áo váy vẫn theo khớp gốc. Ngồi, ngã sấp thì giữ nguyên.
 */
export function chanTheoHai(S, J) {
  if (J.pose.phu === undefined || J.pose.ngoi) return J;
  const ra = { ...J };
  for (const { G, part, x, y, khuon } of choDat(S, J)) {
    const w = khuon[0].length;
    const co = {
      x: J.dir === "right" ? x + 2 : x + w / 2,
      y: Math.min(y - S.footH + 1.5, S.ground - S.footH),
    };
    const doi = { x: co.x - G.ankle.x, y: co.y - G.ankle.y };
    const ankle = { ...G.ankle, ...co };
    const toe = { ...G.toe, x: G.toe.x + doi.x, y: G.toe.y + doi.y };
    const giua = { x: (G.hip.x + co.x) / 2, y: (G.hip.y + co.y) / 2 };
    const knee =
      J.dir === "right"
        ? G.knee
        : { ...G.knee, x: (G.knee.x + 2 * giua.x) / 3, y: (G.knee.y + giua.y) / 2 };
    ra[part === PART.LEG_R ? "legR" : "legL"] = { ...G, knee, ankle, toe };
  }
  return ra;
}

/** Vẽ khuôn vào hai bàn chân: mỗi chân một bộ phận, chân ở sau tối hơn một bậc. */
export function datKhuon(S, J, mau) {
  const L = new Layer(S.W, S.H);
  for (const { x, y, sau, part, khuon, d } of choDat(S, J, mau))
    khuon.forEach((h, j) =>
      [...h].forEach((c, i) => {
        const [X, Y] = [x + i, y - khuon.length + 1 + j];
        if (c === "." || X < 1 || X > S.W - 2) return;
        const [r, t] = MAU_KHUON[c];
        const o = Y * S.W + X;
        [L.ramp[o], L.tone[o], L.part[o], L.depth[o]] = [r, t < 2 && sau ? t + 1 : t, part, d]; // prettier-ignore
      }),
    );
  return L;
}
/** Lớp hài của mẫu. */
export const haiMauLayer = (S, J) => datKhuon(S, J);

/**
 * Thân trần không vẽ bàn chân (đặt theo cổ chân) để không lòi da cạnh hài. `J` ở bộ động tác mới: bỏ luôn cả hai chân từ gối xuống,
 * vì vạt áo hoặc ống quần nào cũng che tới miệng hài (`dong-tac.test.ts` canh), để lại thì lòi viền da bên ống quần.
 */
export function giauBanChan(S, L, J) {
  const goi = J?.pose.phu ? Math.round(Math.min(J.legR.knee.y, J.legL.knee.y)) : S.H;
  for (let i = Math.min(goi, S.ground - GAU_MAU - 1) * S.W; i < L.ramp.length; i++)
    if (L.part[i] === PART.LEG_R || L.part[i] === PART.LEG_L) L.ramp[i] = -1;
  return L;
}
/** Màu hài (chính, phụ): nam da nâu cổ vải ngà, nữ lụa đỏ mận thêu vàng trầm. */
export const HAI_MAU = { nam: [0x7a5a44, 0xb0a488], nu: [0x94485a, 0xb89a5c] };

/** Bảng áo `def` với vạt dài ít nhất `VAT_MAU`. */
export const aoMau = (def) => {
  const keo = (g) => ({ ...g, skirt: { ...g.skirt, len: Math.max(VAT_MAU, g.skirt.len) } });
  return { ...def, nam: keo(def.nam), nu: keo(def.nu) };
};
/** Tư thế động tác mới với gấu áo của mẫu. */
export function tuTheMau(anim, f, dir) {
  const p = tuThe(anim, f, dir);
  if (p.phu) p.gau = Math.max(GAU_MAU, p.gau);
  return p;
}

const S = SIZES.S;
/** Khung xem: đứng thẳng, đi xuống, đi ngang, đi lên, đi chéo xuống phải (động tác mới, tay không để thấy chân). */
const XEM = [
  ["Đứng", "down", "idle", 1],
  ["Đi xuống", "down", "walk", 8],
  ["Đi ngang", "right", "walk", 8],
  ["Đi lên", "up", "walk", 8],
  ["Đi chéo", "down_right", "walk", 8],
];
/** Trang duyệt nhận tối đa 64 khung một dải nên áo dài bỏ hàng đi lên (giống áo ngắn). */
const BO = [
  ["vai_tho", "áo ngắn", XEM],
  ["dao_bao", "áo dài", XEM.filter((x) => x[1] !== "up")],
];
/** Mọi khung của một thẻ: áo vải ngắn rồi áo dài. */
export const khungMau = (g, ve) =>
  BO.flatMap(([ao, , ds]) =>
    ds.flatMap(([, d, a, n]) => Array.from({ length: n }, (_, f) => ve(S, g, ao, d, a, f))),
  );
export const DONG_TAC_MAU = BO.flatMap(([, ao, ds]) =>
  ds.map(([ten, , , khung]) => ({
    ten: `${ten} (${ao})`,
    khung,
    ms: khung > 1 ? 65 : 400,
    lap: true,
  })),
);
