// Cổ Ấn Linh (Hàn Giao Lĩnh, #3440), 88x86: ấn đồng vuông của một tiên triều đã mất, thành linh: núm hình thú phục, mặt thú trên thân ấn sáng mắt, đáy ấn vẫn đỏ son.
// Không có chân: đi bằng cách nghiêng mình nhún từng cái, mỗi lần chạm đất đóng lại một dấu son. Hoa văn chỉ là mặt thú và khung vuông, KHÔNG có chữ.
// Đánh: ngửa mình lộ mặt son rồi sập tới. Động tác riêng: ẤN TRẤN SƠN, bóng ấn son khổng lồ hiện trên cao rồi đè xuống.
// Khối vẽ bằng phép chiếu 3D nhỏ (hộp + bầu dục, có độ sâu) nên nghiêng, xoay góc nào mặt ấn cũng đúng hình.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { buocChan, DONG_TAC } from "./dong-tac.mjs";

const W = 88;
const H = 86;
const DAT = 78;
const PI = Math.PI;
const DONG = [0x24160f, 0x4c3018, 0x7c5424, 0xae7e34, 0xd8aa54, 0xf4d88c, 0xfff6cc];
const RI = [0x1c4a44, 0x34786a, 0x62ac94]; // gỉ đồng xanh
const SON = [0x5c0c14, 0x981a1c, 0xd0342a, 0xf0603c, 0xffb070];
const MAT = [0xff5a2c, 0xffd070, 0xffffff];
const NUA = 13; // nửa cạnh đáy ấn
const CAO = 17; // thân ấn cao
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);
const SO_DO = { dat: DAT, chanX: [36, 36], saiDi: 22, saiChay: 30, truDi: 0.6, truChay: 0.5 };
const soKhung = (id) => DONG_TAC.find((d) => d.id === id).khung;

/** Tư thế: x tâm ấn, `cao` đáy cách đất, `lat` nghiêng (dương = ngửa ra sau, lộ đáy), `xoay` quay quanh trục đứng, `sang` mắt, `vo` 0..1 nứt đôi. */
function tuThe(id, k) {
  const t = k / soKhung(id);
  const p = { x: 36, cao: 6, lat: 0, xoay: 0.86, sang: 0.7, vo: 0 };
  const dat = (o) => Object.assign(p, o);
  if (id === "tho") dat({ cao: 7 + 1.6 * sin(t), lat: 0.05 * cos(t), sang: [0.7, 1, 0.7, 0.3][k] });
  else if (id === "di") {
    // hai nhún mỗi chu kì; chạm đất đúng lúc dấu son vừa in
    const n = (t * 2) % 1;
    dat({
      cao: 9 * Math.sin(n * PI) ** 0.9,
      lat: 0.26 * Math.cos(n * 2 * PI + 0.7),
      xoay: 0.86 + 0.12 * cos(t),
    });
  } else if (id === "chay") {
    const n = (t * 2) % 1;
    dat({
      cao: 3 + 10 * Math.sin(n * PI),
      lat: -0.34 + 0.2 * Math.cos(n * 2 * PI),
      xoay: 0.86 + 0.16 * cos(t),
      sang: 1,
    });
  } else if (id === "danh")
    dat(
      [
        { cao: 5, lat: -0.1, x: 35 },
        { cao: 12, lat: 0.5, x: 32, sang: 1 },
        { cao: 17, lat: 1.02, x: 30, sang: 1, xoay: 0.8 },
        { cao: 9, lat: 0.9, x: 45, sang: 1, xoay: 0.72, dap: 1 },
        { cao: 2, lat: 0.2, x: 43, sang: 1, dap: 2 },
        { cao: 5, lat: -0.05, x: 38 },
      ][k],
    );
  else if (id === "trung")
    dat(
      [
        { cao: 9, lat: 0.5, x: 30, xoay: 0.3, sang: 0 },
        { cao: 6, lat: -0.24, x: 31, xoay: 0.9, sang: 0.2 },
        { cao: 6, lat: 0.1, x: 34, sang: 0.5 },
      ][k],
    );
  else if (id === "chet")
    dat(
      [
        { cao: 16, lat: 0.3, xoay: 0.4, sang: 1, nut: 1 },
        { cao: 18, lat: 0.7, xoay: 0.1, sang: 0.6, nut: 2 },
        { cao: 7, lat: -0.3, xoay: 0.5, sang: 0.2, nut: 3 },
        { cao: 0, lat: 0, sang: 0, nut: 3, vo: 0.45 },
        { cao: 0, lat: 0, sang: 0, nut: 3, vo: 0.85 },
        { cao: 0, lat: 0, sang: 0, nut: 3, vo: 1 },
      ][k],
    );
  else {
    const n = [0.3, 0.75, 1, 1, 0.8, 0.3][k];
    dat({ cao: 5 + 6 * n - (k > 2 ? 4 : 0), lat: 0.12 * n * (k > 2 ? -1 : 1), sang: 1, an: k });
  }
  return p;
}
/** Dấu son đóng xuống đất: đi và chạy có hai dấu lùi đều theo mặt đất; động tác khác thì không in. */
function xuong(id, k0) {
  const k = k0 % soKhung(id);
  const p = tuThe(id, k);
  const di = id === "di" || id === "chay";
  const t = k / soKhung(id);
  const [tru, sai] = id === "di" ? [SO_DO.truDi, SO_DO.saiDi] : [SO_DO.truChay, SO_DO.saiChay];
  const chan = [0, 0.5].map((f, i) => {
    if (!di) return { ban: [p.x, DAT], cham: p.cao < 1 };
    const b = buocChan(t - f, tru, sai, 0);
    // dấu in ngay dưới ấn rồi lùi ra sau
    return {
      ban: [SO_DO.chanX[i] + b.x - sai / 2, DAT],
      cham: b.cham,
      tuoi: ((t - f + 1) % 1) / tru,
    };
  });
  return { p, chan };
}

/** Phép chiếu: nghiêng `lat` -> xoay `xoay` -> nhìn hơi từ trên xuống. Trả [x, y màn hình, độ sâu] và pháp tuyến sau quay. */
const NHIN = 0.34;
const [CN, SN] = [Math.cos(NHIN), Math.sin(NHIN)];
function quay([x, y, z], lat, xoay) {
  const [a, b] = [x * Math.cos(lat) - y * Math.sin(lat), x * Math.sin(lat) + y * Math.cos(lat)];
  const [m, n] = [a * Math.cos(xoay) - z * Math.sin(xoay), a * Math.sin(xoay) + z * Math.cos(xoay)];
  return [m, b * CN - n * SN, b * SN + n * CN];
}
const DEN = [-0.42, 0.74, 0.53];
const sangCua = (n) => 0.42 + 0.5 * (n[0] * DEN[0] + n[1] * DEN[1] + n[2] * DEN[2]);

class Khoi {
  constructor(v, goc, lat, xoay, tam = [0, 0, 0]) {
    Object.assign(this, { v, goc, lat, xoay, tam });
    this.sau = new Float32Array(v.w * v.h).fill(-1e9);
  }
  /** Cùng bộ độ sâu nhưng khung quay khác (mảnh vỡ). */
  manh(goc, lat, xoay, tam) {
    const m = new Khoi(this.v, goc, lat, xoay, tam);
    m.sau = this.sau;
    return m;
  }
  cham(q, n, mau) {
    const [a, b, c] = quay(
      [q[0] - this.tam[0], q[1] - this.tam[1], q[2] - this.tam[2]],
      this.lat,
      this.xoay,
    );
    const [x, y] = [Math.round(this.goc[0] + a), Math.round(this.goc[1] - b)];
    if (x < 2 || y < 2 || x > W - 3 || y > DAT + 1) return;
    if (c <= this.sau[y * W + x]) return;
    const m = mau(sangCua(quay(n, this.lat, this.xoay)));
    if (m == null) return;
    this.sau[y * W + x] = c;
    this.v.px(x, y, m);
  }
  /** Hộp [x0, x1, y0, y1, z0, z1]; `mau(mat, a, b, s)`: mặt 0 trước (+x), 1 sau, 2 trên, 3 đáy, 4 gần (+z), 5 xa. */
  hop([x0, x1, y0, y1, z0, z1], mau) {
    const B = 0.42;
    const quet = (a0, a1, b0, b1, f) => {
      for (let a = a0; a <= a1; a += B) for (let b = b0; b <= b1; b += B) f(a, b);
    };
    const nhin = (n) => quay(n, this.lat, this.xoay)[2] > 0;
    for (const [i, x, n] of [
      [0, x1, [1, 0, 0]],
      [1, x0, [-1, 0, 0]],
    ])
      if (nhin(n)) quet(z0, z1, y0, y1, (z, y) => this.cham([x, y, z], n, (s) => mau(i, z, y, s)));
    for (const [i, y, n] of [
      [2, y1, [0, 1, 0]],
      [3, y0, [0, -1, 0]],
    ])
      if (nhin(n)) quet(x0, x1, z0, z1, (x, z) => this.cham([x, y, z], n, (s) => mau(i, x, z, s)));
    for (const [i, z, n] of [
      [4, z1, [0, 0, 1]],
      [5, z0, [0, 0, -1]],
    ])
      if (nhin(n)) quet(x0, x1, y0, y1, (x, y) => this.cham([x, y, z], n, (s) => mau(i, x, y, s)));
  }
  /** Bầu dục tâm `c`, bán kính `r`; `mau(s, n)`. */
  cau(c, r, mau) {
    const buoc = 0.4 / Math.max(...r);
    for (let g = -PI / 2; g <= PI / 2; g += buoc)
      for (let h = 0; h < 2 * PI; h += buoc / Math.max(0.12, Math.cos(g))) {
        const n = [Math.cos(g) * Math.cos(h), Math.sin(g), Math.cos(g) * Math.sin(h)];
        if (quay(n, this.lat, this.xoay)[2] < -0.1) continue;
        const l = Math.hypot(n[0] / r[0], n[1] / r[1], n[2] / r[2]);
        this.cham(
          [c[0] + n[0] * r[0], c[1] + n[1] * r[1], c[2] + n[2] * r[2]],
          [n[0] / r[0] / l, n[1] / r[1] / l, n[2] / r[2] / l],
          (s) => mau(s, n),
        );
      }
  }
}

/** Mặt thú đúc nổi, (a, b): ngang -13..13, cao 0..17. Trả màu, hoặc null = nền. */
function matThu(a, b, s, sang) {
  const m = Math.abs(a);
  const noi = (l) => tong(DONG, s * 0.8 + l);
  const mat = Math.hypot(m - 5, b - 8.6);
  if (mat < 1.3) return sang > 0.85 ? MAT[2] : sang > 0.4 ? MAT[1] : sang > 0.1 ? MAT[0] : DONG[0];
  if (mat < 2.7) return sang > 0.1 ? tron(SON[1], MAT[0], sang) : DONG[1];
  if (mat < 3.6) return DONG[0];
  // mày rậm xếch lên thành sừng
  const may = 11.4 + (m - 2) * 0.28;
  if (m > 1.8 && m < 11 && Math.abs(b - may) < 1.2) return noi(0.34);
  if (m > 9 && m < 11 && b > 8 && b < may) return noi(0.24);
  if (m < 1.8 && b > 5) return noi(m < 0.8 ? 0.4 : 0.2); // sống mũi
  if (m < 3 && b > 4.2 && b <= 5.4) return noi(0.36); // cánh mũi
  if (b > 1.8 && b < 4.2 && m < 9) {
    if (m > 5.6 && m < 7.6) return DONG[6]; // hai nanh
    return b > 3 && m % 2.6 < 1.5 ? DONG[5] : DONG[0];
  }
  return null;
}
/** Màu các mặt thân ấn. `nut` = mức nứt. */
const mauThan = (p) => (mat, a, b, s) => {
  if (mat === 3) {
    // đáy son: khung viền rồi các ô vuông lồng nhau
    const m = Math.max(Math.abs(a), Math.abs(b));
    if (m > NUA - 1.4) return SON[1];
    if (m > NUA - 3) return SON[4];
    return (m % 3.6 < 1.5 && Math.min(Math.abs(a), Math.abs(b)) > 1.2) || m < 1.4
      ? SON[4]
      : SON[m < 5 ? 2 : 2 - (bam(Math.round(a), Math.round(b)) > 0.8 ? 1 : 0)];
  }
  const nut = p.nut && Math.abs(a - 2 + Math.sin(b * 1.1) * 1.8) < 0.35 + p.nut * 0.25;
  if (nut && b > 12 - p.nut * 4.4) return p.sang > 0.1 ? MAT[0] : DONG[0];
  if (mat === 2)
    return tong(DONG, s * 0.66 + (Math.max(Math.abs(a), Math.abs(b)) > NUA - 1.4 ? 0.16 : 0));
  if (b < 1.4) return SON[s > 0.5 ? 2 : 1]; // mép son lem lên chân ấn
  if (b > CAO - 1.4 || Math.abs(a) > NUA - 1.4) return tong(DONG, s * 0.8 + 0.2); // gờ viền
  const c = matThu(a, b, s, p.sang);
  if (c != null) return c;
  // nền chìm tối, gỉ xanh đọng ở góc dưới
  const ri = bam(Math.floor(a / 2.6), Math.floor(b / 2.2), mat);
  if (ri > 0.82 || (b < 5 && ri > 0.5)) return tong(RI, s * 0.9);
  return tong(DONG, s * 0.42 + 0.06);
};
/** Núm ấn: bệ bậc + con thú phục ngẩng đầu, đuôi cuộn, hai sừng cong ra sau. */
function veNum(K, p) {
  K.hop([-9, 9, CAO, CAO + 2.4, -9, 9], (m, a, b, s) => tong(DONG, s * 0.72 + (m === 2 ? 0 : 0.1)));
  const y = CAO + 2.4;
  const da = (l) => (s) => tong(DONG, s * 0.8 + l);
  const lung = (s, n) =>
    n[1] > 0.5 && Math.abs(n[2]) < 0.2 ? DONG[5] : n[1] < 0.1 ? tong(RI, s) : tong(DONG, s * 0.7);
  K.cau([-2.4, y + 3.4, 0], [6.4, 4, 4.6], lung);
  K.cau([-8, y + 3, 0], [2, 3.4, 1.8], da(-0.06));
  K.cau([-7.4, y + 7.2, 0], [2.4, 1.6, 1.5], da(0.14));
  for (const z of [-3.8, 3.8]) K.cau([4.4, y + 1.2, z], [3.2, 1.4, 1.6], da(0.06));
  K.cau([3.4, y + 6, 0], [2.8, 4, 2.8], da(-0.08));
  K.cau([5.6, y + 9.6, 0], [3.4, 3, 3.2], (s, n) =>
    n[0] > 0.35 && Math.abs(Math.abs(n[2]) - 0.55) < 0.22 && Math.abs(n[1] - 0.2) < 0.26
      ? p.sang > 0.2
        ? MAT[0]
        : DONG[0]
      : tong(DONG, s * 0.8 + 0.04),
  );
  K.cau([8.6, y + 8.6, 0], [2.4, 1.5, 2], da(0.12));
  // sừng ép sát gáy, cong xuống như sừng cừu; bờm gồ dọc cổ
  for (const z of [-3, 3])
    for (let i = 0; i < 6; i++)
      K.cau(
        [4.6 - i * 1.3, y + 11.4 - i * i * 0.16, z * (1 + i * 0.07)],
        [1.2, 0.9, 0.9],
        da(0.24),
      );
  for (let i = 0; i < 4; i++) K.cau([3 - i * 1.5, y + 11.6 - i * 2, 0], [1.4, 1.5, 0.9], da(-0.16));
}
/** Hạ khối sao cho điểm thấp nhất cách đất đúng `cao`. */
function day(p) {
  let thap = 1e9;
  for (const x of [-NUA, NUA])
    for (const z of [-NUA, NUA]) thap = Math.min(thap, quay([x, 0, z], p.lat, p.xoay)[1]);
  return DAT + thap - p.cao;
}
/** Dấu son hình thoi dẹt in trên đất. */
function veDau(v, x, mo) {
  for (let b = -4; b <= 1; b++)
    for (let a = -11; a <= 11; a++) {
      const d = Math.abs(a) / 11 + Math.abs(b + 1.5) / 3;
      const [m, y] = [Math.round(x + a), DAT + b + 1];
      if (d > 1 || m < 2 || m > W - 3 || v.dac(m, y) || y > DAT + 1) continue;
      if (d > 0.72 || (Math.round(a) % 4 === 0 && d < 0.5)) v.phu(m, y, SON[2], mo);
      else v.phu(m, y, SON[0], mo * 0.45);
    }
}
function ve(id, k0) {
  const n = soKhung(id);
  const k = k0 % n;
  const t = k / n;
  const { p, chan } = xuong(id, k);
  const v = new Tranh(W, H);
  if (p.vo) {
    // rơi nứt đôi: hai nửa đổ sang hai bên, núm gãy lăn ra trước
    const q = p.vo;
    const y = day({ ...p, cao: 0 });
    const mau = mauThan(p);
    const loi = (m, a, b, s) =>
      Math.abs(a) > NUA - 1.6 || b > CAO - 1.6
        ? tong(DONG, s)
        : DONG[bam(Math.round(a), Math.round(b)) > 0.7 ? 2 : 1];
    const K = new Khoi(v, [p.x - 5 * q, y - 0.4 - 1.6 * q], 0.26 * q, p.xoay, [0, 0, 0]);
    K.hop([-NUA, 0, 0, CAO, -NUA, NUA], (m, a, b, s) =>
      m === 0 ? loi(m, a, b, s) : mau(m, a, b, s),
    );
    const K2 = K.manh([p.x + 5 * q, y - 0.4 - 1.6 * q], -0.26 * q, p.xoay, [0, 0, 0]);
    K2.hop([0, NUA, 0, CAO, -NUA, NUA], (m, a, b, s) =>
      m === 1 ? loi(m, a, b, s) : mau(m, a, b, s),
    );
    const goc = [p.x + 8 + 17 * q, y - lerp3(17, 6, 1.5, q)];
    const K3 = K.manh(goc, -1.5 * q, p.xoay, [0, CAO + 6, 0]);
    veNum(K3, p);
  } else {
    const K = new Khoi(v, [p.x, day(p)], p.lat, p.xoay);
    K.hop([-NUA, NUA, 0, CAO, -NUA, NUA], mauThan(p));
    veNum(K, p);
  }
  v.vien(0x140a0c, { sang: 0.8, khuat: 0.92 });
  for (const c of chan) if (c.tuoi != null && c.cham) veDau(v, c.ban[0], 0.95 - c.tuoi * 0.5);

  // hào quang son rỏ từ đáy khi lơ lửng
  if (!p.vo && p.cao > 2)
    for (let i = 0; i < 12; i++) {
      const q = (t * (id === "chay" ? 2 : 1) + i / 12) % 1;
      const a = p.x + (bam(i, 2) - 0.5) * 26 - (id === "chay" ? q * 9 : 0);
      const b = DAT - p.cao * (1 - q) + 1;
      if (b <= DAT && !v.dac(Math.round(a), Math.round(b)))
        v.phu(a, b, SON[2 + (i % 3)], 0.95 - q * 0.5);
    }
  if (p.dap) sapAn(v, p, k);
  if (p.an != null) tranSon(v, p.an);
  if (id === "trung" || (id === "chet" && k < 5))
    for (let i = 0; i < 14; i++) {
      // vụn đồng, gỉ và son văng ra
      const g = bam(i, 4) * 2 * PI;
      const r = 15 + bam(i, 5) * 9 + (id === "trung" ? k * 4 : k * 2);
      const [a, b] = [p.x + Math.cos(g) * r, DAT - p.cao - 15 + Math.sin(g) * r * 0.8];
      if (a > 2 && a < W - 3 && b > 2 && b < DAT)
        v.px(a, b, [DONG[4], RI[2], SON[3], DONG[5]][i % 4]);
    }
  if (id === "chet" && k > 2)
    for (let i = 0; i < 8; i++) {
      // hồn son tắt dần, bay lên
      const [a, b] = [
        p.x - 16 + i * 5 + sin(i * 0.3 + k * 0.2) * 2,
        48 - (k - 3) * 10 - bam(i, 7) * 9,
      ];
      v.phu(a, b, SON[4], 0.9 - (k - 3) * 0.22);
      v.phu(a, b + 1, SON[2], 0.7 - (k - 3) * 0.2);
    }
  v.bong(p.x, DAT + 1, id === "chet" && k > 2 ? 24 : 17 - p.cao * 0.3, 2.2, 78 - p.cao * 1.6);
  return v.s;
}
/** Đường rơi: a ở t = 0, b ở t = 1, nảy lên `c`. */
const lerp3 = (a, b, c, t) => a + (b - a) * t + c * Math.sin(t * PI);
/** Đòn sập: khung 1 vệt son thành tường vuông trước mặt ấn, khung 2 sóng chấn lan. */
function sapAn(v, p, k) {
  if (p.dap === 1)
    for (let i = 0; i < 10; i++)
      for (let b = -15 + i * 0.4; b <= 15 - i * 0.4; b++) {
        const [a, y] = [p.x + 17 + i, DAT - 26 + b];
        if (
          a < W - 3 &&
          y > 2 &&
          y < DAT &&
          !v.dac(Math.round(a), Math.round(y)) &&
          (i % 3 < 2 || Math.abs(b) > 11)
        )
          v.phu(a, y, SON[i < 3 ? 4 : 3], 0.9 - i * 0.07);
      }
  else {
    for (let i = 0; i < 30; i++) {
      const a = p.x + (i - 14) * 2.9;
      const cao = 2 + bam(i, k) * 9 * (1 - Math.abs(i - 17) / 20);
      for (let j = 0; j < cao; j++)
        if (a > 2 && a < W - 3 && !v.dac(Math.round(a), Math.round(DAT - j)))
          v.phu(a, DAT - j, SON[j > cao - 2 ? 4 : 2], 0.9 - j * 0.05);
    }
    veDau(v, W - 16, 0.95);
  }
}
/** Ấn Trấn Sơn: bóng đáy ấn son lớn hiện dần ở trên cao phía trước (khung 0-2), sập xuống (3), nổ dấu (4), tan (5). */
function tranSon(v, k) {
  const [mo, y0] = [
    [0.35, 6],
    [0.7, 5],
    [1, 4],
    [1, 48],
    [0.8, 64],
    [0.4, 66],
  ][k];
  const [cx, r] = [65, 20];
  const det = k < 3 ? 13 : 8; // nửa bề đứng của mặt vuông nhìn nghiêng
  const cy = y0 + (k < 3 ? det : 5);
  for (let y = -det; y <= det; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.abs(x) / r + Math.abs(y) / det;
      if (d > 1) continue;
      const [a, b] = [Math.round(cx + x), Math.round(cy + y)];
      if (a < 2 || a > W - 3 || b < 2 || b > DAT + 1 || v.dac(a, b)) continue;
      // toạ độ trên mặt ấn (xoay 45 độ)
      const [m, n] = [(x / r + y / det) * 13, (x / r - y / det) * 13];
      const vien = Math.max(Math.abs(m), Math.abs(n));
      const net =
        vien > 11.4 || (vien < 9.4 && vien % 3.6 < 1.3 && Math.min(Math.abs(m), Math.abs(n)) > 1.4);
      v.phu(a, b, net ? SON[4] : SON[2], net ? mo : mo * 0.62);
    }
  if (k === 3)
    for (let x = -r; x <= r; x += 3)
      for (let j = 0; j < 24; j++) {
        const b = cy - det * (1 - Math.abs(x) / r) - 2 - j;
        if (b > 2 && !v.dac(Math.round(cx + x), Math.round(b)))
          v.phu(cx + x, b, SON[3], 0.75 - j * 0.028);
      }
  if (k > 3)
    for (let i = 0; i < 16; i++) {
      const g = -PI * (i / 15);
      const l = (k === 4 ? 14 : 20) + bam(i, k) * 6;
      const [a, b] = [cx + Math.cos(g) * l, DAT - 4 + Math.sin(g) * l];
      if (a > 2 && a < W - 3 && !v.dac(Math.round(a), Math.round(b)))
        v.phu(a, b, SON[4 - (i % 2)], k === 4 ? 1 : 0.6);
    }
}

export const CO_AN_LINH = {
  ma: "Q-83",
  // quái mới: không có hình cũ để so, trang duyệt chỉ có phương án U
  the: { doi_tuong: "Cổ Ấn Linh", nhom: "Q" },
  w: W,
  h: H,
  rieng: "Ấn trấn sơn",
  chu_thich:
    "Cổ Ấn Linh 88x86, 39 khung: ấn đồng gỉ núm thú phục, đáy đỏ son; nhún đi đóng dấu xuống đất, ngửa lộ mặt son rồi sập tới, chết nứt đôi văng núm, gọi bóng ấn lớn đè xuống",
  ngay: "2026-12-29",
  soDo: SO_DO,
  // hai dấu ấn lặp lại cho đủ bốn phần tử mà bộ kiểm chung đọc
  xuong: (id, k) => {
    const { chan } = xuong(id, k);
    return { chan: [...chan, ...chan] };
  },
  ve,
};
