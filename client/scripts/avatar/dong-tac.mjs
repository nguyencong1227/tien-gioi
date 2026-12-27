// Bộ ĐỘNG TÁC mới của nhân vật theo lớp (QUYET_DINH_M3 mục 100.3, #2832): đứng thở, đi, chạy nhiều khung hơn, chân trụ bám đất, tóc và vạt áo chuyển động TRỄ.
// Tách khỏi `pose()` của `rig.mjs`: gói đang chạy trong game vẫn dùng bộ cũ tới khi người dùng tick thẻ NV-06 .. NV-17. Mỗi hàm trả một tư thế cùng dạng với `pose()`,
// truyền vào `composeFrame(S, look, dir, anim, f, P)`.
import { lerpPose, pose } from "./rig.mjs";
import { lechVet as lech, NIEM, NIEM_CAO, SO_KHUNG, tuTheChieu, VET_NIEM } from "./ra-chieu.mjs";
import { DOT_PHA, tuTheDotPha } from "./dot-pha.mjs";
import { laCheo } from "./goc-cheo.mjs";
import { TOC_LECH } from "./toc.mjs";

/** Động tác: số khung, thời lượng mỗi khung (ms), lặp. */
export const DONG_TAC = {
  idle: { ten: "Đứng thở", khung: 8, ms: 170, lap: true },
  walk: { ten: "Đi", khung: 8, ms: 65, lap: true },
  run: { ten: "Chạy", khung: 8, ms: 52, lap: true },
  slash: { ten: "Đánh", khung: 7, ms: 40, lap: false },
  hurt: { ten: "Trúng đòn", khung: 4, ms: 85, lap: false },
  die: { ten: "Ngã", khung: 8, ms: 100, lap: false },
  meditate: { ten: "Đả tọa", khung: 8, ms: 220, lap: true },
  // ra chiêu cử động cả người (`ra-chieu.mjs`): đòn chạm ở khung 3, dừng ở đỉnh đòn tới khung 6 rồi thu
  cast_thrust: { ten: "Đâm", khung: SO_KHUNG, ms: 45, lap: false },
  cast_slam: { ten: "Bổ xuống đất", khung: SO_KHUNG, ms: 45, lap: false },
  cast_sweep: { ten: "Quét ngang", khung: SO_KHUNG, ms: 45, lap: false },
  cast_raise: { ten: "Giơ tay phóng", khung: SO_KHUNG, ms: 45, lap: false },
  cast_channel: { ten: "Kết ấn", khung: SO_KHUNG, ms: 60, lap: false },
  // bậc cao: nhảy, xoay vòng, lơ lửng
  cast_thrust_cao: { ten: "Phi thân đâm", khung: SO_KHUNG, ms: 50, lap: false },
  cast_slam_cao: { ten: "Tung mình giáng xuống", khung: SO_KHUNG, ms: 50, lap: false },
  cast_sweep_cao: { ten: "Quét xoay vòng", khung: SO_KHUNG, ms: 50, lap: false },
  cast_raise_cao: { ten: "Lơ lửng phóng", khung: SO_KHUNG, ms: 50, lap: false },
  cast_channel_cao: { ten: "Toạ thiền giữa không trung", khung: SO_KHUNG, ms: 70, lap: false },
  // đột phá cảnh giới (`dot-pha.mjs`, NV-27 .. NV-29)
  dot_pha: { ten: DOT_PHA.ten, khung: DOT_PHA.khung, ms: DOT_PHA.ms, lap: false },
};
/**
 * Khung vệt kiếm đã có (`fx-slash.mjs`, cột 2-4 của bộ cũ) ứng với từng khung đánh mới. Khung bổ và khung quá đà giữ ĐÚNG tư thế cũ nên vệt vẫn bám mũi kiếm.
 */
export const VET_CHEM = { 3: 2, 4: 3, 5: 4 };

export { NIEM, NIEM_CAO, VET_NIEM };

const DO = 180 / Math.PI;
const TAU = 2 * Math.PI;
/** Nấc tóc gần nhất với độ lệch đuôi `px`. */
export function nacToc(px) {
  const k = Math.round(px);
  if (k === 0) return 0;
  const lech = TOC_LECH.slice(2);
  const gan = lech.reduce((a, b) => (Math.abs(b - k) < Math.abs(a - k) ? b : a));
  return TOC_LECH.indexOf(gan);
}

/**
 * Động học ngược hai khúc: cổ chân cách hông `z` về trước và `y` xuống dưới (đơn vị = chiều dài đùi, ống chân dài bằng đùi), gối luôn gập ra trước.
 * Trả góc `{a, k}` cho `leg` của tư thế.
 */
export function chanToi(z, y) {
  const d = Math.min(1.998, Math.hypot(z, y));
  const g = Math.acos(d / 2);
  return { a: (Math.atan2(z, y) + g) * DO, k: 2 * g * DO };
}

/**
 * Bàn chân ở pha `p` (0..1) của chu kì: đặt trước, lướt THẲNG ĐỀU ra sau suốt phần chân trụ `tru`, rồi nhấc đưa lên trước.
 * `sai` = nửa bước, `nhac` = độ nhấc, `hat` = gót hất ra sau lúc mới rời đất (chạy).
 */
export function banChan(p, { tru, sai, nhac, hat = 0 }) {
  const q = ((p % 1) + 1) % 1;
  if (q < tru) return { z: sai * (1 - (2 * q) / tru), y: 0 };
  const u = (q - tru) / (1 - tru);
  const e = u * u * (3 - 2 * u);
  return {
    z: -sai + 2 * sai * e - hat * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.625 ? 1 : 0),
    y: nhac * Math.sin(Math.PI * u ** 0.85),
  };
}

export const DI = { tru: 0.56, sai: 0.74, nhac: 0.46 };
export const CHAY = { tru: 0.36, sai: 1, nhac: 0.66, hat: 0.3 };

/** Tư thế đứng yên của bộ cũ làm nền (kiếm, hai tay buông). */
const nen = () => pose("idle", 0);

function dungTho(f, n) {
  const p = nen();
  const t = (TAU * f) / n;
  const tho = (1 - Math.cos(t)) / 2; // 0 thở ra .. 1 hít đầy
  const tre = (1 - Math.cos(t - 0.9)) / 2; // tay, tóc, vạt theo sau ngực
  p.breath = 0.1 + tho * 1.1;
  p.lean = tho * -1.2;
  p.dau = 0.2;
  p.armL = { a: 3 + tre * 4, s: 7 + tre * 5, e: 10 + tre * 6 };
  p.armR = { a: 3 + tre * 3, s: 9 + tre * 4, e: 10 + tre * 4 };
  const lay = Math.sin(t - 0.6);
  p.hair = { right: nacToc(0.6 + lay * 0.7), down: nacToc(lay * 1.2), up: nacToc(lay * 1.2) };
  p.vat = { sau: 0.5 + lay * 0.7, lac: lay * 0.9 };
  p.nep = lay * 0.05;
  p.mat = f === n - 2 ? 1 : 0; // chớp mắt một khung mỗi vòng thở
  return p;
}

function buocDi(f, n) {
  const p = nen();
  const c = f / n;
  const t = TAU * c;
  const cao = 1.81 - 0.055 * Math.cos(2 * t - 0.5); // thấp nhất lúc hai chân cùng chạm đất
  const chan = (pha) => {
    const b = banChan(c + pha, DI);
    return chanToi(b.z, cao - b.y);
  };
  p.tru = cao;
  p.sai = DI.sai;
  p.legR = chan(0);
  p.legL = chan(0.5);
  // tay ngược chân, tay kiếm vung ít hơn
  const v = Math.cos(t - 0.15);
  p.armL = { a: 4 + 25 * v, s: 8, e: 16 + 12 * Math.max(0, v) };
  p.armR = { a: 2 - 17 * v, s: 9, e: 14 + 6 * Math.max(0, -v) };
  p.twist = 9 * v;
  p.lean = 3.5;
  p.lac = 0.75 * Math.sin(t); // dồn người sang chân đang trụ
  const lay = Math.sin(t - 0.9);
  const nhun = Math.sin(2 * t - 0.6);
  p.hair = {
    right: nacToc(1.6 + nhun * 0.9),
    down: nacToc(lay * 1.6),
    up: nacToc(lay * 1.6),
  };
  p.vat = { sau: 1.6 + nhun * 0.9, lac: lay * 1.7 };
  p.nep = lay * 0.1;
  return p;
}

function buocChay(f, n) {
  const p = nen();
  const c = f / n;
  const t = TAU * c;
  // hai nhịp bay mỗi chu kì, khuỵu nhất giữa lúc chân trụ
  const bay = Math.max(0, -Math.cos(2 * t - TAU * CHAY.tru));
  const cao = 1.7 - 0.1 * Math.max(0, Math.cos(2 * t - TAU * CHAY.tru));
  const chan = (pha) => {
    const b = banChan(c + pha, CHAY);
    return chanToi(b.z, cao - b.y);
  };
  p.tru = cao;
  p.sai = CHAY.sai * 0.7;
  p.lift = 2.2 * bay;
  p.legR = chan(0);
  p.legL = chan(0.5);
  const v = Math.cos(t - 0.2);
  p.armL = { a: 2 + 42 * v, s: 8, e: 70 + 14 * v };
  p.armR = { a: -26 - 16 * v, s: 12, e: 30 };
  p.twist = 13 * v;
  p.lean = 17;
  p.back = 4;
  p.lac = 0.5 * Math.sin(t);
  const lay = Math.sin(t - 1);
  const nhun = Math.sin(2 * t - 0.4);
  p.hair = {
    right: nacToc(3.2 + nhun),
    down: nacToc(lay * 2),
    up: nacToc(lay * 2),
  };
  p.vat = { sau: 3.4 + nhun * 1.3, lac: lay * 2.2 };
  p.nep = lay * 0.14;
  return p;
}

/** Tóc và vạt của một khung đánh một lần: `ngang` = đuôi tóc bay ra sau (px), `lac` = đưa sang bên, `vat` = [ra sau, sang bên]. */
function treTheo(p, [ngang, lac, vatSau, vatLac]) {
  p.hair = { right: nacToc(ngang), down: nacToc(lac), up: nacToc(-lac) };
  p.vat = { sau: vatSau, lac: vatLac };
  p.nep = vatLac * 0.05;
  return p;
}

function danh(f) {
  const cu = (i) => pose("slash", i);
  const p = [
    () => lerpPose(nen(), cu(0), 0.6), // nhún, tay bắt đầu kéo về
    () => ({ ...cu(0), armR: { a: -48, s: 12, e: 30 }, lean: -5, twist: -21 }), // đà sâu nhất
    () => cu(1), // vung kiếm quá đầu
    () => cu(2), // bổ
    () => cu(3), // quá đà
    () => ({ ...lerpPose(cu(3), cu(4), 0.45), lean: 9 }), // ghì lại
    () => lerpPose(cu(4), nen(), 0.35), // thu kiếm
  ][f]();
  return treTheo(
    p,
    [
      [0, 0, 0.3, -0.5],
      [-1, -1, 0, -1.5],
      [1, -1, 1, -1],
      [3, 2, 3.5, 1.5],
      [4, 2, 4, 3],
      [2, 1, 2.4, 1.5],
      [1, 0, 1, 0.5],
    ][f],
  );
}

function trung(f) {
  const [a, b] = [pose("hurt", 0), pose("hurt", 1)];
  const p = [
    () => lerpPose(nen(), a, 0.75), // đòn chạm
    () => ({ ...a, lean: -23, twist: 16 }), // bật ngửa hết cỡ
    () => b, // khuỵu gối, che ngực
    () => lerpPose(b, nen(), 0.6), // gượng dậy
  ][f]();
  p.mat = f < 3 ? 1 : 0;
  return treTheo(
    p,
    [
      [-1, 1, 0, 1],
      [-2, 2, 0, 2.2],
      [3, -1, 2.5, -1.5],
      [1, 0, 1, -0.5],
    ][f],
  );
}

function nga(f) {
  const cu = (i) => pose("die", i);
  const p = [
    () => cu(0), // bật ngửa
    () => ({ ...lerpPose(cu(0), cu(1), 0.55), twist: 10 }), // lảo đảo
    () => cu(1), // khuỵu
    () => cu(2), // quỳ sụp
    () => ({ ...lerpPose(cu(2), cu(3), 0.45), ngoi: 1 }), // gục dần
    () => ({ ...cu(3), back: 6.5 }), // đổ người tới trước
    () => ({ ...cu(4), lean: 66 }), // chạm đất, lún xuống
    () => cu(4), // nằm yên
  ][f]();
  p.mat = f === 0 || f >= 3 ? 1 : 0;
  return treTheo(
    p,
    [
      [-2, 1, 0, 1.5],
      [1, 2, 1, 2],
      [2, 1, 1.5, 1],
      [-1, 0, 0.5, 0],
      [2, -1, 0, 0],
      [3, -1, 0, 0],
      [-1, 1, 0, 0],
      [0, 0, 0, 0],
    ][f],
  );
}

function daToa(f, n) {
  const p = pose("meditate", 0);
  const t = (TAU * f) / n;
  const tho = (1 - Math.cos(t)) / 2;
  const tre = (1 - Math.cos(t - 1)) / 2;
  p.breath = 0.1 + tho * 1.2;
  p.armL = { ...p.armL, s: 12 + tre * 5, e: 58 + tre * 5 };
  p.armR = { ...p.armR, s: 12 + tre * 5, e: 58 + tre * 5 };
  const lay = Math.sin(t - 0.7);
  p.hair = { right: nacToc(0.5 + lay * 1.1), down: nacToc(lay * 1.4), up: nacToc(lay * 1.4) };
  return p;
}

/** Ô kiếm (góc 0..7, 45 độ một nấc) và phía vẽ, giữ NGUYÊN suốt một vòng lặp theo hướng nhìn. */
const KIEM = {
  idle: {
    down: [2, "front"],
    right: [2, "front"],
    up: [2, "front"],
    down_right: [2, "front"],
    up_right: [2, "front"],
  },
  walk: {
    down: [2, "front"],
    right: [3, "front"],
    up: [2, "front"],
    down_right: [3, "front"],
    up_right: [3, "front"],
  },
  run: {
    down: [3, "front"],
    right: [3, "front"],
    up: [1, "front"],
    down_right: [3, "front"],
    up_right: [3, "front"],
  },
  meditate: {
    down: [0, "front"],
    right: [4, "back"],
    up: [4, "back"],
    down_right: [3, "front"],
    up_right: [4, "back"],
  },
};
/** Gấu áo dài nhấc lên (px) từng khung: bước, chạy, xoạc chân ra đòn thì ló mũi hài; đứng yên thì phủ kín (mục 102.3). */
const GAU = {
  walk: Array(8).fill(2),
  run: Array(8).fill(3),
  slash: [0, 0, 0, 2, 2, 2, 0],
  hurt: [2, 2, 2, 0],
};
/** Đánh: cả người chồm tới trước mấy điểm từng khung (`doi`, như `ra-chieu.mjs`). */
const DANH_TOI = [0, -2, 1, 6, 7, 6, 2];
/** Đánh khi quay lưng: tay kiếm và kiếm của ba khung ra đòn. */
const DANH_LEN = {
  3: { armR: { a: 128, s: 30, e: 6 }, wp: { a: 178, s: 6 } },
  4: { armR: { a: 100, s: 40, e: 4 }, wp: { a: 178, s: 0 } },
  5: { armR: { a: 60, s: 34, e: 10 }, wp: { a: 100, s: 40 } },
};
/** Kiếm lúc ngã: hạ dần rồi nằm ngang dưới đất, không cắm xuyên đường chân. */
const KIEM_NGA = {
  down: [2, 2, 1, 1, 0, 0, 0, 0],
  right: [1, 1, 1, 1, 0, 0, 0, 0],
  up: [2, 3, 3, 3, 4, 4, 4, 4],
  down_right: [2, 1, 1, 1, 0, 0, 0, 0],
  up_right: [2, 1, 1, 1, 0, 0, 0, 0],
};
const HAM = {
  idle: dungTho,
  walk: buocDi,
  run: buocChay,
  slash: danh,
  hurt: trung,
  die: nga,
  meditate: daToa,
};

/** Tư thế khung `f` của động tác `anim` nhìn từ `dir` (tóc lay khác nhau theo hướng nên cần biết hướng). */
export function tuThe(anim, f, dir) {
  if (anim.startsWith("cast_")) return tuTheChieu(anim, f, dir === "left" ? "right" : dir, nacToc);
  if (anim === "dot_pha") return tuTheDotPha(f, dir, nacToc);
  const p = HAM[anim](f, DONG_TAC[anim].khung);
  const h = dir === "left" ? "right" : dir;
  const cheo = laCheo(h);
  // đứng, đi, chạy, đánh, trúng đòn: áo dài rủ phủ hài; quỳ và ngồi thì vạt trải trên đất
  p.phu = anim !== "die" && anim !== "meditate";
  p.gau = GAU[anim]?.[f] ?? 0;
  p.hair = p.hair[cheo ? "right" : h];
  // đánh, trúng đòn: kiếm đi theo tay, tự chọn ô gần nhất
  if (KIEM[anim]) p.kiem = { ang: KIEM[anim][h][0], z: KIEM[anim][h][1] };
  if (anim === "slash") {
    const toi = DANH_TOI[f];
    p.doi = { x: h === "right" ? toi : 0, y: h === "down" ? toi : h === "up" ? -toi : 0, cao: 0 };
    if (cheo) {
      const c = Math.round(toi * 0.71);
      p.doi = { x: c, y: h === "down_right" ? c : -c, cao: 0 };
    }
    // quay lưng: kiếm vung CAO bên đầu rồi mới hạ, không khuất sau thân (mục 106 điểm 4)
    if ((h === "up" || h === "up_right") && DANH_LEN[f]) Object.assign(p, DANH_LEN[f]);
    // chéo lên, khung ghì: gập tay lại cho lưỡi kiếm lọt khung
    if (h === "up_right" && f === 5)
      Object.assign(p, { armR: { a: 40, s: 6, e: 40 }, kiem: { ang: 7, z: "front" } });
  }
  if (anim === "die") p.kiem = { ang: KIEM_NGA[h][f], z: "front" };
  return p;
}

/** Vệt của khung đánh / ra chiêu `f`: cột vệt cũ và độ lệch (xem `lechVet` của `ra-chieu.mjs`), khung không vệt thì `null`. */
export const lechVet = (anim, f, dir) =>
  anim === "slash"
    ? VET_CHEM[f] === undefined
      ? null
      : { cu: VET_CHEM[f], x: 0, y: 0, khop: dir !== "up" && !laCheo(dir) }
    : lech(anim, f, dir, nacToc);
