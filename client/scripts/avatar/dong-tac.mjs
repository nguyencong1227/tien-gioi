// Bộ ĐỘNG TÁC mới của nhân vật theo lớp (QUYET_DINH_M3 mục 100.3, #2832): đứng thở, đi, chạy nhiều khung hơn, chân trụ bám đất, tóc và vạt áo chuyển động TRỄ.
// Tách khỏi `pose()` của `rig.mjs`: gói đang chạy trong game vẫn dùng bộ cũ tới khi người dùng tick thẻ NV-06 .. NV-08. Mỗi hàm trả một tư thế cùng dạng với `pose()`,
// truyền vào `composeFrame(S, look, dir, anim, f, P)`.
import { pose } from "./rig.mjs";
import { TOC_LECH } from "./toc.mjs";

/** Động tác: số khung, thời lượng mỗi khung (ms), lặp. */
export const DONG_TAC = {
  idle: { ten: "Đứng thở", khung: 8, ms: 170, lap: true },
  walk: { ten: "Đi", khung: 8, ms: 65, lap: true },
  run: { ten: "Chạy", khung: 8, ms: 52, lap: true },
};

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

/** Ô kiếm (góc 0..7, 45 độ một nấc) và phía vẽ, giữ NGUYÊN suốt một vòng lặp theo hướng nhìn. */
const KIEM = {
  idle: { down: [2, "front"], right: [2, "front"], up: [2, "front"] },
  walk: { down: [2, "front"], right: [3, "front"], up: [2, "front"] },
  run: { down: [3, "front"], right: [3, "front"], up: [1, "front"] },
};
const HAM = { idle: dungTho, walk: buocDi, run: buocChay };

/** Tư thế khung `f` của động tác `anim` nhìn từ `dir` (tóc lay khác nhau theo hướng nên cần biết hướng). */
export function tuThe(anim, f, dir) {
  const p = HAM[anim](f, DONG_TAC[anim].khung);
  const h = dir === "left" ? "right" : dir;
  p.hair = p.hair[h];
  const [ang, z] = KIEM[anim][h];
  p.kiem = { ang, z };
  return p;
}
