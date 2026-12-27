// Áo choàng ngoại trang (ô `cloak`, #2001 L3): lớp RIÊNG cùng lưới khung với y phục. Mỗi mã một dòng số; bảng màu riêng `CHOANG_MAU` (không theo màu áo).
// Lớp nằm ngay TRÊN y phục và dưới mặt + tóc ở cả ba hướng: nhìn trước là choàng khoác vai mở giữa, nhìn ngang phủ vai + lưng, nhìn sau phủ kín lưng.
import {
  drawHand,
  drawHead,
  HOLE,
  khungNet,
  laGocCheo,
  Layer,
  lerp,
  PART,
  RAMP,
} from "./layers.mjs";
import { CHOANG_SHOP } from "./shop.mjs";
import { CHOANG_TP2 } from "./trang-phuc-2.mjs";
import { CHOANG_TP3 } from "./trang-phuc-3.mjs";
import { CHOANG_TP4 } from "./trang-phuc-4.mjs";
import { CHOANG_TP5 } from "./trang-phuc-5.mjs";
import { CHOANG_TP6 } from "./trang-phuc-6.mjs";
import { CHOANG_TP7 } from "./trang-phuc-7.mjs";
import { CHOANG_TP8 } from "./trang-phuc-8.mjs";
import { CHOANG_TP10 } from "./trang-phuc-10.mjs";
import { CHOANG_TP11 } from "./trang-phuc-11.mjs";
import { CHOANG_TP12 } from "./trang-phuc-12.mjs";
import { CHOANG_TP13 } from "./trang-phuc-13.mjs";
import { CHOANG_TP14 } from "./trang-phuc-14.mjs";
import { CHOANG_TP15 } from "./trang-phuc-15.mjs";
import { CHOANG_TP16 } from "./trang-phuc-16.mjs";
import { CHOANG_TP17 } from "./trang-phuc-17.mjs";
import { CHOANG_TP18 } from "./trang-phuc-18.mjs";
import { CHOANG_TP19 } from "./trang-phuc-19.mjs";
import { CHOANG_TP20 } from "./trang-phuc-20.mjs";
import { CHOANG_TP21 } from "./trang-phuc-21.mjs";
import { CHOANG_TP22 } from "./trang-phuc-22.mjs";
import { CHOANG_TP23 } from "./trang-phuc-23.mjs";
import { CHOANG_TP24 } from "./trang-phuc-24.mjs";
import { CHOANG_TP25 } from "./trang-phuc-25.mjs";
import { CHOANG_TP26 } from "./trang-phuc-26.mjs";
import { CHOANG_TP27 } from "./trang-phuc-27.mjs";
import { CHOANG_TP28 } from "./trang-phuc-28.mjs";
import { CHOANG_TP29 } from "./trang-phuc-29.mjs";
import { CHOANG_TP30 } from "./trang-phuc-30.mjs";
import { CHOANG_TP31 } from "./trang-phuc-31.mjs";
import { CHOANG_TP32 } from "./trang-phuc-32.mjs";
import { CHOANG_TP33 } from "./trang-phuc-33.mjs";
import { CHOANG_TP34 } from "./trang-phuc-34.mjs";
import { CHOANG_TP35 } from "./trang-phuc-35.mjs";
import { CHOANG_TP36 } from "./trang-phuc-36.mjs";
import { CHOANG_TP37 } from "./trang-phuc-37.mjs";
import { CHOANG_TP38 } from "./trang-phuc-38.mjs";
import { CHOANG_TP39 } from "./trang-phuc-39.mjs";
import { CHOANG_TP40 } from "./trang-phuc-40.mjs";
import { CHOANG_TP41 } from "./trang-phuc-41.mjs";
import { CHOANG_TP42 } from "./trang-phuc-42.mjs";
import { CHOANG_TP43 } from "./trang-phuc-43.mjs";
import { CHOANG_TP44 } from "./trang-phuc-44.mjs";
import { CHOANG_TP45 } from "./trang-phuc-45.mjs";
import { CHOANG_TP9 } from "./trang-phuc-9.mjs";

/**
 * - `dai`: gấu cách mặt đất bao nhiêu phần chiều dài chân (0 = chấm đất)
 * - `xoe`: nửa bề rộng gấu cộng thêm so với vai (px ở khung rộng 48)
 * - `co`: cổ `long` (lông trắng) hoặc `dung` (cổ dựng hai đầu nhọn, màu phụ)
 * - `sao`: điểm sao tuyết; `vien`: viền màu phụ quanh mép; `rach`: gấu rách răng cưa; `khoet(u, ngang)`: số hàng cắt khỏi gấu theo bề ngang
 */
export const CHOANG = {
  // Áo choàng hàn địa: màu đêm đông, sao tuyết, cổ lông trắng
  2: { dai: 0.12, xoe: 4.6, co: "long", sao: true },
  // Áo choàng yêu huyết: đen viền đỏ thẫm, gấu rách, cổ dựng
  3: { dai: 0.06, xoe: 5.4, co: "dung", vien: true, rach: true },
};
/** Màu thật (chính, phụ) của từng áo choàng; client nhuộm lớp `cloak` bằng đúng cặp này. */
export const CHOANG_MAU = { 2: [0x2f3f70, 0xa9c4e6], 3: [0x33262f, 0xa81f30] };
/** Áo choàng ĐÃ có trong game: giữ nguyên hình đã duyệt, không khép vạt (chờ người dùng quyết). */
export const CHOANG_GAME = new Set(["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
export const MA_CHOANG = Object.keys(CHOANG);

/** Lớp áo choàng mã `ma` của một khung. */
export function choangLayer(S, J, ma) {
  const C =
    CHOANG[ma] ??
    CHOANG_SHOP[ma] ??
    CHOANG_TP2[ma] ??
    CHOANG_TP3[ma] ??
    CHOANG_TP4[ma] ??
    CHOANG_TP5[ma] ??
    CHOANG_TP6[ma] ??
    CHOANG_TP7[ma] ??
    CHOANG_TP8[ma] ??
    CHOANG_TP9[ma] ??
    CHOANG_TP10[ma] ??
    CHOANG_TP11[ma] ??
    CHOANG_TP12[ma] ??
    CHOANG_TP13[ma] ??
    CHOANG_TP14[ma] ??
    CHOANG_TP15[ma] ??
    CHOANG_TP16[ma] ??
    CHOANG_TP17[ma] ??
    CHOANG_TP18[ma] ??
    CHOANG_TP19[ma] ??
    CHOANG_TP20[ma] ??
    CHOANG_TP21[ma] ??
    CHOANG_TP22[ma] ??
    CHOANG_TP23[ma] ??
    CHOANG_TP24[ma] ??
    CHOANG_TP25[ma] ??
    CHOANG_TP26[ma] ??
    CHOANG_TP27[ma] ??
    CHOANG_TP28[ma] ??
    CHOANG_TP29[ma] ??
    CHOANG_TP30[ma] ??
    CHOANG_TP31[ma] ??
    CHOANG_TP32[ma] ??
    CHOANG_TP33[ma] ??
    CHOANG_TP34[ma] ??
    CHOANG_TP35[ma] ??
    CHOANG_TP36[ma] ??
    CHOANG_TP37[ma] ??
    CHOANG_TP38[ma] ??
    CHOANG_TP39[ma] ??
    CHOANG_TP40[ma] ??
    CHOANG_TP41[ma] ??
    CHOANG_TP42[ma] ??
    CHOANG_TP43[ma] ??
    CHOANG_TP44[ma] ??
    CHOANG_TP45[ma];
  const L = new Layer(S.W, S.H);
  const k = S.W / 48;
  const ngang = J.dir === "right";
  const vai = { x: J.shC.x, y: J.shC.y - 1 };
  const hong = J.hipC;
  // bước càng dài thì gấu càng bay ra sau (nhìn ngang) và xoè ra (nhìn thẳng)
  const buoc = Math.abs(J.legR.ankle.x - J.legL.ankle.x);
  const nhip = Math.sign(Math.round(J.legR.ankle.y - J.legL.ankle.y));
  const chan = S.thigh + S.shin;
  const truoc = J.dir === "down" || J.dir === "down_right";
  // hai góc chéo: bề ngang giữa vai và ngực, khe mở lệch về phía mặt quay, gấu bay về sau (bên trái) một nửa so với nhìn ngang
  const cheo = laGocCheo(J.dir);
  const nuaVai = cheo ? J.G.shHW * 0.62 + J.G.chestD * 0.42 : J.G.shHW;
  // ngồi xếp bằng nhìn từ trước: choàng rơi ra SAU gối, chỉ còn phần khoác vai
  const xep =
    truoc &&
    (cheo
      ? [J.legR, J.legL].every((c) => c.knee.y - hong.y < S.thigh * 0.5) // nhìn chéo: chạy cũng dang gối, nên xét gối có ngang hông không
      : Math.abs(J.legL.knee.x - hong.x) > S.thigh * 0.7);
  const day = xep
    ? Math.round(hong.y)
    : Math.round(Math.min(S.ground - 1 - chan * C.dai, hong.y + chan * (1 - C.dai)));
  const cao = Math.max(1, day - vai.y);
  // `vat`: gấu áo của bộ động tác mới bay trễ, choàng phủ ngoài nên phải bay ít nhất bằng áo
  const vatSau = J.pose.vat?.sau ?? 0;
  const vatLac = cheo ? 0 : (J.pose.vat?.lac ?? 0) * (truoc ? -1 : 1);
  const bay =
    ngang || cheo
      ? Math.min(9 * k + vatSau, 1.5 * k + buoc * 0.32 + vatSau) * (cheo ? 0.55 : 1)
      : 0;
  // nhìn ngang: gấu choàng luôn trùm qua vạt áo của chân SAU
  const sau = Math.min(J.legR.ankle.x, J.legL.ankle.x) - 4.2 * k - vatSau - (J.pose.phu ? 1 : 0);
  const rows = [];
  for (let y = Math.round(vai.y); y <= Math.min(day, S.H - 2); y++) {
    const t = (y - vai.y) / cao;
    const th = Math.min(1, (y - vai.y) / Math.max(1, hong.y - vai.y));
    const td = Math.max(0, (y - hong.y) / Math.max(1, day - hong.y));
    const xg = lerp(vai.x, hong.x, th);
    let lo;
    let hi;
    if (ngang) {
      // phủ vai gần rồi thu dần ra sau lưng; mép sau phồng dần và bay theo bước
      hi = xg + lerp(J.G.chestD * 0.7, -0.6 - bay * 0.35, Math.min(1, t * 1.5));
      const lung = xg - J.G.chestD - lerp(0.8, 2.6 * k, Math.sqrt(t));
      lo = lerp(lung, Math.min(lung - bay, sau), td ** (J.pose.phu ? 0.55 : 0.9));
    } else {
      const hw = nuaVai + lerp(0.8, C.xoe * k + Math.min(2.5, buoc * 0.1), t ** 0.8);
      const lac = J.pose.vat ? vatLac * td : nhip * td * 1.2;
      lo = xg - hw + lac - bay * td;
      hi = xg + hw + lac - (cheo ? 1.2 * k * td : 0);
    }
    const phong = (J.pose.vat?.xoe ?? 0) * td; // phồng theo gấu áo bên trong
    lo -= phong;
    if (!ngang) hi += phong;
    rows.push([y, Math.max(1, Math.round(lo)), Math.min(S.W - 2, Math.round(hi)), t]);
  }
  // giữa khe mở khi nhìn chéo: đi theo mặt trước của thân
  const N = khungNet(J);
  const khe = (y) =>
    lerp(N.shC.x, N.hipC.x, Math.max(0, Math.min(1, (y - vai.y) / Math.max(1, hong.y - vai.y))));
  // vạt khép: mép trong lấn dần từ vai tới hông vào sát thân áo, để vạt không treo rời bên người
  const kin = !CHOANG_GAME.has(String(ma));
  const khep = (dx, y) => {
    if (cheo && dx <= 0) return 0; // nhìn chéo: vạt sau lưng vốn đã sát người
    return (
      (cheo ? 1.8 : 2) * k * Math.max(0, Math.min(1, (y - vai.y) / Math.max(1, hong.y - vai.y)))
    );
  };
  for (const [y, lo, hi, t] of rows)
    for (let x = lo; x <= hi; x++) {
      // nhìn trước: hai vạt mở ở giữa, khe hẹp ở cổ rồi rộng dần
      const dx = x + 0.5 - (cheo ? khe(y) : (lo + hi + 1) / 2);
      const mo = lerp(1.5, nuaVai + (cheo ? -0.6 : 0.6), Math.min(1, t * 1.7) ** 0.7);
      if (truoc && Math.abs(dx) < mo - (kin ? khep(dx, y) : 0)) continue;
      const u = (x - lo) / Math.max(1, hi - lo);
      if (C.rach) {
        // gấu rách: răng cưa cao thấp xen nhau, tính theo bề ngang nên không trượt khi đi
        const p = (u * (ngang ? 2.5 : 4.5)) % 1;
        if (y > day - (p < 0.5 ? p : 1 - p) * Math.min(7 * k, (hi - lo) * 0.5)) continue;
      }
      if (C.khoet && y > day - C.khoet(u, ngang) * k) continue;
      let tone = u < 0.16 ? 0 : u > 0.82 ? 2 : 1;
      for (const g of ngang ? [0.35, 0.68] : [0.28, 0.5, 0.72])
        if (t > 0.25 && Math.abs(u - g) < 0.05) tone = 2;
      L.put(x, y, RAMP.MAIN, tone, PART.CHOANG, -60);
    }
  const co = (x, y) => L.at(x, y) >= 0;
  if (C.vien) {
    // nhìn trước: viền chạy theo mép TRONG của hai vạt; nhìn ngang / sau: theo mép ngoài
    const hoMep = (x, y) => {
      const giua = Math.round(cheo ? khe(y) : vai.x);
      if (truoc) return !co(x + (x < giua ? 2 : -2), y);
      return !co(x - 2, y) || (!ngang && !co(x + 2, y));
    };
    const mep = [];
    for (const [y, lo, hi] of rows)
      for (let x = lo; x <= hi; x++)
        if (co(x, y) && (hoMep(x, y) || !co(x, y + 1) || !co(x, y + 2))) mep.push([x, y]);
    for (const [x, y] of mep)
      L.decal(x, y, RAMP.SUB, PART.CHOANG, Math.max(1, L.tone[y * S.W + x]));
  }
  if (C.sao)
    for (const [y, lo, hi, t] of rows)
      for (let x = lo + 2; x <= hi - 2; x++) {
        const dx = x - Math.round(lerp(vai.x, hong.x, Math.min(1, t * 2)));
        const dy = y - Math.round(vai.y);
        if (t > 0.2 && (((dx * 5 + dy * 3) % 23) + 23) % 23 === 0)
          L.decal(x, y, dy % 2 ? RAMP.WHITE : RAMP.SUB, PART.CHOANG, 0);
      }
  // nét riêng của choàng đợt hai (`trang-phuc-2.mjs`)
  C.ve?.(L, S, N, { rows, vai: cheo ? { ...vai, x: N.shC.x } : vai, hong: N.hipC, day });
  coAo(L, S, J, C, vai, ngang, truoc);
  // đầu, cẳng tay và bàn tay luôn ở NGOÀI choàng
  drawHead(L, S, J, HOLE);
  for (const [side, A] of [
    [1, J.armR],
    [-1, J.armL],
  ]) {
    if ((ngang || J.dir === "up_right") && side < 0) continue; // tay phía xa khuất sau choàng
    if (J.dir !== "up")
      L.capsule(lech(A), A.hand, J.G.rArm + 1.4 * k, J.G.rArm + 2 * k, HOLE, 0, 60);
    drawHand(L, S, J, side, HOLE, 60);
  }
  return L.finish();
}

/** Điểm bắt đầu lộ cẳng tay: hơi dưới khuỷu. */
const lech = (A) => ({
  x: lerp(A.elbow.x, A.hand.x, 0.25),
  y: lerp(A.elbow.y, A.hand.y, 0.25),
  d: A.hand.d,
});

/** Cổ áo choàng: vành lông trắng ôm vai, hoặc cổ dựng hai đầu nhọn. */
function coAo(L, S, J, C, vai, ngang, truoc) {
  const hw = ngang
    ? J.G.chestD + 1.6
    : (laGocCheo(J.dir) ? J.G.shHW * 0.62 + J.G.chestD * 0.42 : J.G.shHW) + 1.4;
  const y0 = Math.round(vai.y);
  for (let x = Math.floor(vai.x - hw); x <= Math.ceil(vai.x + hw); x++) {
    const u = (x + 0.5 - vai.x) / hw;
    const au = Math.abs(u);
    if (au > 1 || x < 1 || x > S.W - 2) continue;
    if (C.co === "long") {
      const le = (((x - Math.round(vai.x)) % 3) + 3) % 3 === 0 ? 1 : 0;
      for (let y = y0 - 2 + Math.round(au * 1.6); y <= y0 + 1 + le; y++)
        L.put(x, y, RAMP.WHITE, y > y0 ? 1 : 0, PART.VAI, -50);
    } else {
      // cao nhất ở khoảng 0,7 bề ngang (hai bên cổ)
      const c = Math.max(0, 1 - Math.abs(au - 0.68) / 0.34) * S.headR * 0.75;
      if ((ngang && u > 0) || (truoc && Math.abs(u - (laGocCheo(J.dir) ? 0.3 : 0)) < 0.5)) continue;
      for (let y = Math.round(y0 - c); y <= y0 + 1; y++)
        L.put(x, y, y === Math.round(y0 - c) ? RAMP.SUB : RAMP.MAIN, 1, PART.VAI, -50);
    }
  }
}
