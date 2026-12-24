// Kiếm Linh (Q-39), 32x48: thanh kiếm cổ cắm trên mộ kiếm khách, chủ chết mà kiếm không chịu nằm: tự bay lơ lửng, đuôi vải đỏ rách buộc ở chuôi, chữ khắc sáng lam.
// Không có chân: "bàn chân" của khung xương là bốn luồng kiếm khí quét SÁT ĐẤT, trôi lùi đều đúng quãng thân tiến tới, nên bay cũng không trượt.
// Đánh (đứng xa phóng đạn): dựng ngược lên rồi chém xuống, phóng một vầng kiếm khí. Chết: gãy đôi. Động tác riêng: bóng KIẾM KHÁCH hiện ra cầm kiếm.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { buocChan, DONG_TAC, lerp } from "./dong-tac.mjs";
import { theMoi, vetCao } from "./xuong-nguoi.mjs";

const W = 32;
const H = 48;
const THEP = [0x3c4a5e, 0x5c6e86, 0x8498b0, 0xaec0d4, 0xd4e2f0, 0xf6fbff];
const DONG = [0x2c2a22, 0x54482c, 0x86703c, 0xbc9c50, 0xe8cc80];
const XANH = 0x4e8a78; // gỉ đồng
const VAI = [0x4a0e18, 0x8a1c28, 0xc43a3c, 0xe87860];
const KHI = [0x3a7cc8, 0x74bcf4, 0xc4ecff, 0xffffff];
const PI = Math.PI;

const SO_DO = { dat: 42, chan: [13, 17, 15, 19], saiDi: 9, saiChay: 14, truDi: 0.6, truChay: 0.5 };
const so = (id) => DONG_TAC.find((d) => d.id === id).khung;

/** Bốn luồng khí sát đất thay bàn chân, lệch pha nhau một phần tư chu kì. */
function xuong(id, k0) {
  const k = k0 % so(id);
  const di = id === "di";
  const chan = SO_DO.chan.map((x, i) => {
    if (!di && id !== "chay") return { ban: [x, SO_DO.dat], cham: true };
    const b = di
      ? buocChan(k / 8 - i / 4, SO_DO.truDi, SO_DO.saiDi, 3)
      : buocChan(k / 6 - i / 4, SO_DO.truChay, SO_DO.saiChay, 3);
    return { ban: [x + b.x, SO_DO.dat - b.y], cham: b.cham };
  });
  return { chan };
}

/** Tư thế kiếm: `x`, `y` = chỗ chắn tay; `g` = góc mũi (0 = chúc xuống, dương = ra trước, PI = dựng ngược); `lan` = bề bản nhìn thấy; `sang` chữ khắc; `vai` hướng đuôi vải. */
function tuThe(id, k) {
  const t = k / so(id);
  const s = Math.sin(t * 2 * PI);
  const c = Math.cos(t * 2 * PI);
  if (id === "tho")
    return {
      x: 16,
      y: 14.8 - 0.9 * s,
      g: 0.05 * c,
      lan: 1,
      sang: 0.5 + 0.4 * s,
      vai: 2.3 + 0.2 * c,
    };
  if (id === "di")
    return {
      x: 17.4,
      y: 15 - 0.8 * s,
      g: -0.24 + 0.07 * c,
      lan: 1,
      sang: 0.5,
      vai: 2.9 + 0.16 * s,
    };
  if (id === "chay")
    return {
      x: 11.8 + 0.5 * c,
      y: 18.4 + 0.6 * s,
      g: 0.86 + 0.05 * c,
      lan: [1, 0.72, 0.4, 0.72, 1, 0.86][k],
      sang: 1,
      vai: 3.3 + 0.22 * s,
    };
  if (id === "danh")
    return [
      { x: 14.6, y: 15.4, g: 0.4, lan: 0.8, sang: 0.7, vai: 2.7 },
      { x: 14, y: 28, g: 2.72, lan: 0.6, sang: 0.9, vai: 1.9 },
      { x: 13, y: 28, g: 3.42, lan: 1, sang: 1, vai: 1.3 },
      { x: 10.4, y: 19, g: 0.92, lan: 1, sang: 1, vai: 3.7 },
      { x: 10.4, y: 18, g: 0.66, lan: 1, sang: 0.8, vai: 3.4 },
      { x: 14, y: 15, g: 0.24, lan: 1, sang: 0.5, vai: 2.6 },
    ][k];
  if (id === "trung")
    return [
      { x: 18, y: 15, g: -0.56, lan: 0.8, sang: 0.1, vai: 1.1, toe: 1 },
      { x: 17, y: 14.8, g: -0.36, lan: 0.6, sang: 0.2, vai: 1.5, toe: 2 },
      { x: 16, y: 14, g: -0.14, lan: 1, sang: 0.4, vai: 2 },
    ][k];
  // riêng: kiếm bay vào tay bóng kiếm khách, dựng thẳng lên trời
  return [
    { x: 17, y: 14.4, g: 0.3, lan: 0.9, sang: 0.8, vai: 2.5, bong: 0.3 },
    { x: 17.6, y: 23, g: 1.02, lan: 0.8, sang: 0.9, vai: 2.7, bong: 0.6, dai: 0.55 },
    { x: 22.4, y: 27.4, g: 2.92, lan: 1, sang: 1, vai: 2.3, bong: 1 },
    { x: 22.4, y: 26.8, g: 2.98, lan: 1, sang: 1, vai: 2.1, bong: 1 },
    { x: 17.4, y: 22, g: 0.9, lan: 0.8, sang: 0.9, vai: 2.7, bong: 0.6, dai: 0.6 },
    { x: 16.4, y: 14.8, g: 0.14, lan: 1, sang: 0.6, vai: 2.4, bong: 0.25 },
  ][k];
}

const MUI = 24;
/** Màu tại (u dọc từ chắn tay về mũi, w ngang); null = ngoài hình. `traiSang` = phía w âm có quay về nguồn sáng không. */
function mauKiem(u, w, traiSang, sang) {
  const a = Math.abs(w);
  if (u < -9)
    return Math.hypot(u + 10.2, w) < 1.9 ? tong(DONG, 0.75 - (u + 10) * 0.12 - w * 0.1) : null;
  if (u < -1) return a < 1.25 ? (Math.floor(u * 0.7 + w * 0.5) % 2 ? VAI[0] : VAI[1]) : null;
  if (u < 2) {
    // chắn tay cong hai đầu về phía mũi, giữa nạm ngọc lam
    if (a < 1.3 && u > -0.4 && u < 1.6)
      return a < 0.7 && sang > 0.2 ? KHI[2] : KHI[sang > 0.2 ? 1 : 0];
    if (a < 4.6) return tong(DONG, 0.7 - u * 0.16 - (w < 0 === traiSang ? 0 : 0.2));
  }
  if (a >= 4 && a < 6.2 && u > 0.2 && u < 3.6)
    return a > 5.2 && u > 2 ? XANH : tong(DONG, 0.56 - (u - 1) * 0.1);
  if (u < 2 || u > MUI) return null;
  const m = Math.min(2.9 - (u / MUI) * 0.5, (MUI - u) * 0.5 + 0.2);
  if (a > m) return null;
  // vết mẻ năm xưa
  if (w > m - 1.1 && Math.abs(u - 10) < 1) return null;
  if (w < -m + 1 && Math.abs(u - 16.4) < 0.7) return null;
  // rãnh giữa: vạch ngọc lam liền, cứ năm điểm một chữ khắc sáng hơn
  if (a < 0.6 && u < MUI - 4)
    return sang > 0.15 && Math.floor(u) % 5 === 1
      ? KHI[sang > 0.75 ? 3 : 2]
      : tron(THEP[1], KHI[1], sang);
  const phia = w < 0 === traiSang;
  if (a > m - 0.8) return THEP[phia ? 5 : 3];
  return THEP[phia ? 4 : 2];
}
/** Vẽ phần `[u0, u1]` của kiếm; `dai` < 1 = chĩa về phía người xem nên lưỡi ngắn lại. */
function veKiem(v, { x, y, g, lan = 1, dai = 1, sang }, u0 = -12.5, u1 = MUI) {
  const [ux, uy] = [Math.sin(g), Math.cos(g)];
  const traiSang = -(uy * -0.52 - ux * -0.66) > 0; // pháp tuyến phía w âm so với nguồn sáng trên-trái
  for (let b = 2; b <= SO_DO.dat + 1; b++)
    for (let a = 2; a < W - 2; a++) {
      const [dx, dy] = [a + 0.5 - x, b + 0.5 - y];
      let u = dx * ux + dy * uy;
      if (u > 0) u /= dai;
      const w = (dx * uy - dy * ux) / lan;
      // chỗ gãy lởm chởm
      const rang = ((Math.floor(w + 9) % 2) - 0.5) * 1.6;
      if ((u0 > -12 && u < u0 + rang) || (u1 < MUI && u > u1 + rang)) continue;
      const c = mauKiem(u, w, traiSang, sang);
      if (c != null) v.px(a, b, c);
    }
}
/** Đuôi vải đỏ rách buộc dưới núm chuôi: hai dải uốn theo pha. */
function veVai(v, [x, y], h, f, dai = 11) {
  for (const [i, l] of [dai, dai * 0.7].entries()) {
    let [a, b] = [x, y];
    for (let j = 0; j < l * 2; j++) {
      const q = j / (l * 2);
      const huong = h + (i ? 0.45 : 0) + Math.sin((f + i * 0.3) * 2 * PI + q * 5) * 0.55 * q;
      a += Math.cos(huong) * 0.5;
      b += Math.sin(huong) * 0.5;
      b = Math.min(b, SO_DO.dat);
      if (a < 2 || b < 2 || a > W - 3) break;
      if (q > 0.8 && j % 3 === 0) continue;
      const c = tong(VAI, 0.72 - q * 0.45 - i * 0.2 + Math.sin(q * 9 + f * 2 * PI) * 0.14);
      v.px(a, b, c);
      if (q < 0.75) v.px(a, b + 1, tong(VAI, 0.3 - i * 0.1));
    }
  }
}
/** Bóng kiếm khách trong suốt: nón rộng vành, áo dài tan dần xuống đất. */
function veBong(v, dam, tayPhai, k) {
  const diem = (a, b, c, m) => {
    if (a > 1 && b > 1 && a < W - 2 && b < SO_DO.dat) v.phu(a, b, c, m * dam);
  };
  for (let b = 6; b < SO_DO.dat; b++) {
    let [l, r] = [0, -1];
    let c = KHI[1];
    if (b < 12) {
      const n = 1 + (b - 6) * 1.6; // nón
      [l, r] = [11.5 - n, 11.5 + n];
      c = b === 11 ? KHI[2] : KHI[1];
    } else if (b < 17)
      [l, r] = [8.6, 14.4]; // mặt
    else {
      const q = (b - 17) / (SO_DO.dat - 17);
      const eo = b < 26 ? 5.6 - (b - 17) * 0.16 : 4.2 + (b - 26) * 0.24;
      const lay = Math.sin(b * 0.5 + k) * q * 1.2;
      [l, r] = [11 - eo + lay, 11.6 + eo + lay];
    }
    const tan = b < 28 ? 1 : 1 - (b - 28) / (SO_DO.dat - 26);
    for (let a = Math.ceil(l); a <= r; a++) {
      if (b > 32 && bam(a, b, k) > tan + 0.25) continue;
      const mep = a - l < 1 || r - a < 1;
      diem(a, b, mep ? KHI[2] : b < 17 && b > 11 ? KHI[0] : c, (mep ? 0.85 : 0.5) * tan);
    }
  }
  // tay áo vươn tới chuôi kiếm
  for (let i = 0; i <= 12; i++) {
    const [a, b] = [lerp(14, tayPhai[0], i / 12), lerp(20, tayPhai[1], i / 12)];
    for (let j = -1; j <= 1 + i / 8; j++) diem(a, b + j, j === -1 ? KHI[2] : KHI[1], 0.7);
  }
  diem(13, 14, KHI[3], 1);
  diem(11, 14, KHI[3], 1);
}

function ve(id, k0) {
  const n = so(id);
  const k = k0 % n;
  const f = k / n;
  const v = new Tranh(W, H);
  const { chan } = xuong(id, k);
  const p = id === "chet" ? null : tuThe(id, k);
  const trong = (a, b) => a > 1 && b > 1 && a < W - 2 && b <= SO_DO.dat + 1;
  if (p) {
    if (p.bong) veBong(v, p.bong, [p.x + Math.sin(p.g) * -5, p.y + Math.cos(p.g) * -5], k);
    const num = [p.x - Math.sin(p.g) * 10.4, p.y - Math.cos(p.g) * 10.4];
    veVai(v, num, p.vai, f);
    veKiem(v, p);
  } else {
    // gãy đôi: vết nứt loé -> hai mảnh rời -> rơi -> nảy -> mảnh chuôi cắm nghiêng, mũi nằm im, chữ khắc tắt
    const A = [
      { x: 17, y: 15, g: -0.3 },
      { x: 18, y: 14.6, g: -0.7 },
      { x: 17, y: 24, g: -1.2 },
      { x: 18, y: 34, g: -1.1 },
      { x: 18, y: 35.2, g: -0.92 },
      { x: 18, y: 35.4, g: -0.98 },
    ][k];
    const B = [
      { x: 17, y: 15, g: -0.3 },
      { x: 13, y: 16, g: 0.12 },
      { x: 6, y: 21, g: 0.75 },
      { x: 3.6, y: 35, g: 1.3 },
      { x: 5, y: 41, g: 1.64 },
      { x: 5, y: 40.6, g: 1.57 },
    ][k];
    const sang = [1, 0.8, 0.5, 0.3, 0.1, 0][k];
    veVai(
      v,
      [A.x - Math.sin(A.g) * 10.4, A.y - Math.cos(A.g) * 10.4],
      [1.4, 0.6, -0.9, 0.4, 1.3, 1.6][k],
      f,
      k > 2 ? 8 : 11,
    );
    veKiem(v, { ...A, sang }, -12.5, 9);
    veKiem(v, { ...B, sang }, 9.4, MUI);
  }
  v.vien(0x0a1020, { sang: 0.76, khuat: 0.92 });

  // hào quang mỏng quanh lưỡi
  if (p && p.sang > 0.6) {
    const mep = [];
    for (let b = 1; b < SO_DO.dat; b++)
      for (let a = 1; a < W - 1; a++)
        if (
          !v.s.alpha(a, b) &&
          (v.dac(a - 1, b) || v.dac(a + 1, b) || v.dac(a, b - 1) || v.dac(a, b + 1))
        )
          mep.push([a, b]);
    for (const [a, b] of mep) v.phu(a, b, KHI[1], 0.32 * p.sang);
  }
  // đốm kiếm khí bay quanh lúc đứng yên
  if (id === "tho" || id === "rieng")
    for (let i = 0; i < 4; i++) {
      const g = (f + i / 4) * 2 * PI;
      const [a, b] = [16 + Math.cos(g) * 9, 25 + i * 2.4 + Math.sin(g) * 3];
      if (trong(a, b) && !v.dac(Math.round(a), Math.round(b))) {
        v.phu(a, b, KHI[2], 0.85);
        v.phu(a - Math.sin(g) * -1.4, b, KHI[1], 0.5);
      }
    }
  // luồng khí sát đất: vệt ngang trôi lùi cùng mặt đất
  if (id === "di" || id === "chay")
    for (const c of chan)
      if (c.cham)
        for (let j = -2; j <= 2; j++) {
          const [a, b] = [Math.round(c.ban[0]) + j, SO_DO.dat - (Math.abs(j) === 2 ? 1 : 0)];
          if (trong(a, b)) v.phu(a, b, Math.abs(j) < 2 ? KHI[2] : KHI[1], 0.9 - Math.abs(j) * 0.2);
        }
  if (id === "chay")
    // vệt gió kéo sau
    for (const [i, y] of [10, 17, 25, 31].entries()) {
      const a0 = 2 + ((k * 5 + i * 3) % 7);
      for (let j = 0; j < 5; j++)
        if (trong(a0 + j, y) && !v.dac(a0 + j, y)) v.phu(a0 + j, y, KHI[2], 0.25 + j * 0.12);
    }
  if (id === "danh") {
    if (k === 1) vetCao(v, [14, 27], 15, 0.9, -0.9, [KHI[0], KHI[2]], 2.4);
    if (k === 2)
      for (let i = 0; i < 6; i++) {
        const g = i * 1.05;
        v.phu(16 + Math.cos(g) * 7, 9 + Math.sin(g) * 6, KHI[3], 0.9);
      }
    if (k === 3) vetCao(v, [10, 20], 19, -1.2, 0.75, [KHI[1], KHI[3]], 4.6);
    if (k === 4) vetCao(v, [8, 22], 21.4, -0.62, 0.62, [KHI[1], KHI[3]], 4);
  }
  if (p?.toe || (id === "chet" && k < 3))
    for (let i = 0; i < 8; i++) {
      const g = bam(i, 4) * 2 * PI;
      const r = 4 + (p?.toe ?? k + 1) * 3 + bam(i, 8) * 3;
      const [a, b] = [15 + Math.cos(g) * r, 23 + Math.sin(g) * r];
      if (trong(a, b)) v.px(a, b, i % 2 ? KHI[3] : THEP[4]);
    }
  if (id === "chet" && k > 2)
    // linh khí thoát lên rồi tan
    for (let i = 0; i < 7; i++) {
      const [a, b] = [7 + i * 3, 30 - (k - 3) * 8 - bam(i, 2) * 8];
      for (const j of [0, 1]) if (trong(a, b + j)) v.phu(a, b + j, KHI[1], 0.7 - (k - 3) * 0.2);
    }
  const thap = p ? Math.max(0, Math.cos(p.g)) : 1;
  v.bong(
    16,
    SO_DO.dat + 1,
    id === "chet" && k > 2 ? 13 : 5 + thap * 2 + (id === "chay" ? 3 : 0),
    1.8,
    78,
  );
  return v.s;
}

export const KIEM_LINH = {
  ma: "Q-39",
  the: theMoi("Q-39", "Kiếm Linh", W, H),
  w: W,
  h: H,
  rieng: "Bóng kiếm khách",
  chu_thich:
    "Kiếm Linh 32x48, 39 khung: kiếm cổ tự bay, lướt nghiêng, lao mũi tới, dựng ngược rồi chém phóng vầng kiếm khí, trúng đòn, gãy đôi, bóng kiếm khách hiện ra cầm kiếm; đuôi vải đỏ",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong,
  ve,
};
