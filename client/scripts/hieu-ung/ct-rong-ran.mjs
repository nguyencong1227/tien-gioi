// RỒNG / RẮN VẼ LẠI ở chiêu TRÙM (#2986, mục 108): phương án U của CT-06, 07, 14. Vệt đất, vách sóng, đường băng và cú vỡ giữ như bản T.
// Đầu nhìn NGHIÊNG (bản T nhìn từ trên): `nghieng: true` = lúc nối vào game, đòn hướng sang TRÁI thì lật dọc hình để đầu không lộn ngược.
import { dan, Man, nhieu } from "./but.mjs";
import { dauRan, dauRong, RAN_LUC, RONG_BANG, taoManMin, thanKhoi } from "./dau-mau.mjs";

const { PI, sin, min, max } = Math;

/** Đường thân từ đuôi tới cổ (hx, hy): dài `L`, biên sóng `bien` tắt dần về cổ, `pha` nhịp trườn. */
const duongLuon = (hx, hy, L, bien, buoc, pha) =>
  Array.from({ length: 80 }, (_, i) => {
    const q = 1 - i / 79;
    return [hx - q * L, hy + sin(q * L * buoc + pha) * bien * min(1, q * 2.2)];
  });

/** Gộp màn mịn vào `m`; `ra` 0..1 = phần đã rã. */
function gopRa(m, n, P, mo = 1, ra = 0) {
  const lop = new Man(m.w, m.h);
  n.gop(lop, P.vien);
  dan(m, lop, (x, y) => (ra && nhieu(x / 4, y / 4, 4) < ra ? 0 : mo));
}

// --- CT-06 Thanh Xà: sọc vàng chạy dọc lưng ---------------------------------------------------------------------------------------------

const RAN_THANH = {
  ...RAN_LUC,
  da: [0xc4ffd0, 0x5ce08c, 0x20ac68, 0x0e7048, 0x0a4434],
  bung: [0xffffe0, 0xf0ffb0, 0xb8dc78, 0x74a050],
  hoa: [0xffffd0, 0xf4f08c, 0xc8b848],
  mat: [0xffffff, 0xffe860, 0xffa020, 0xc05010],
  vien: 0x06281c,
};
function thanhXa(m, k) {
  if (k > 5) return;
  const P = RAN_THANH;
  const [nx, ny] = [114, 42];
  const L = [14, 44, 78, 96, 96, 84][k];
  const hx = nx - [10, 6, 6, 6, 6, 2][k];
  const n = taoManMin(m.w, m.h);
  const ds = duongLuon(hx, ny, L, 15, 0.1, k * 1.5);
  const soc = (_a, lg) => (lg > 0.12 && lg < 0.46 ? P.hoa : null);
  thanKhoi(n, ds, (t) => 1.2 + 5.8 * sin(min(1, t * 1.5) * PI * 0.5), P, { hoa: soc, vay: 3.6 });
  dauRan(n, hx, ny, [0.34, 0.4, 0.42, 0.42, 0.42, 0.42][k], P, { ha: [0.3, 0.8, 1, 0.85, 1, 0.1][k], t: k / 4 }); // prettier-ignore
  gopRa(m, n, P, 1, k === 5 ? 0.3 : 0);
}
export const XA_XUNG_MOI = (ve) => ({
  ten: "rắn xanh vẽ lại theo mẫu DM-02",
  nghieng: true,
  ve: (k) => ve(k, thanhXa),
  chu_thich:
    "Rắn lam lục sọc vàng dọc lưng trườn lao thẳng, há hàm phô nanh nhỏ nọc, cuối đường cắn phập; đường cỏ rạp và cú cắn giữ như bản T",
});

// --- CT-07 Hắc Giao: giao đen sừng bạc (vẽ nửa cỡ) --------------------------------------------------------------------------------------

const GIAO_DEN = {
  ...RONG_BANG,
  da: [0xa8d0ec, 0x5480b0, 0x305084, 0x1c3058, 0x101c38],
  bung: [0xf0fcff, 0xb4dcec, 0x74a4c0, 0x3c6484],
  bom: [0xe0ffff, 0x7ce0f0, 0x2c9cc8, 0x185c90],
  sung: [0xffffff, 0xdce4f0, 0x9ca8c0, 0x5c6884],
  rau: [0xffffff, 0xb0f0ff, 0x4cb0d8],
  mat: [0xffffff, 0xffe070, 0xff9020, 0xb04810],
  vien: 0x060c20,
};
function hacGiao(m, k, F) {
  if (k > 4) return;
  const P = GIAO_DEN;
  const ny = 30;
  const hx = F - [22, 24, 24, 24, 16][k];
  const L = max(6, min(hx - 4, [6, 50, 78, 84, 70][k]));
  const n = taoManMin(m.w, m.h);
  const ds = duongLuon(hx, ny + 1, L, 8, 0.1, k * 1.7);
  thanKhoi(n, ds, (t) => 0.8 + 4.4 * sin(min(1, t * 1.4) * PI * 0.5), P, { gai: { cach: 5, cao: 0.8, mau: P.bom }, vay: 3.4 }); // prettier-ignore
  dauRong(n, hx, ny + 1, 0.3, P, { ha: [0.5, 0.9, 1, 0.8, 0.3][k], t: k / 4, kieu: "giao" });
  gopRa(m, n, P, 1, k === 4 ? 0.36 : 0);
}
export const SONG_NUOC_MOI = (ve) => ({
  ten: "giao đen vẽ lại theo mẫu DM-01",
  nghieng: true,
  ve: (k) => ve(k, hacGiao),
  chu_thich:
    "Giao đen một sừng bạc, vây màng xanh, lao rẽ đất thành khe; hai vách sóng và nước đập cuối đường giữ như bản T (vẽ nửa cỡ)",
});

// --- CT-14 Thiên Hàn Vương: rồng tuyết trắng sừng tinh thể ------------------------------------------------------------------------------

const RONG_TUYET = {
  ...RONG_BANG,
  da: [0xffffff, 0xe0f0fc, 0xb0cce8, 0x7898c4, 0x486490],
  bung: [0xffffff, 0xf0f8ff, 0xc8dcf0, 0x8cacd0],
  bom: [0xc8f4ff, 0x5cb4f0, 0x2c6cc8, 0x1c3c88],
  sung: [0xffffff, 0x9ce4ff, 0x3c98e0, 0x1c4c98],
  rau: [0xffffff, 0x9cd8ff, 0x3878cc],
  mat: [0xffffff, 0xff9cb0, 0xf03858, 0x941c38],
  vien: 0x10204a,
};
function hanLong(m, k) {
  if (k > 5) return;
  const P = RONG_TUYET;
  const [nx, ny] = [116, 50];
  const hx = nx - [14, 9, 9, 9, 9, 7][k];
  const L = [18, 48, 80, 98, 98, 92][k];
  const n = taoManMin(m.w, m.h);
  const ds = duongLuon(hx, ny + 3, L, 14, 0.085, k * 1.3);
  thanKhoi(n, ds, (t) => 1.6 + 6.6 * sin(min(1, t * 1.4) * PI * 0.5), P, { gai: { cach: 8, cao: 1.3, mau: P.sung }, vay: 4.2 }); // prettier-ignore
  dauRong(n, hx, ny + 3, [0.38, 0.44, 0.44, 0.44, 0.44, 0.44][k], P, { ha: [0.3, 0.8, 1, 0.8, 1, 0.3][k], t: k / 4, kieu: "tuyet" }); // prettier-ignore
  gopRa(m, n, P, 1, k === 5 ? 0.42 : 0);
}
export const HAN_LONG_MOI = (ve) => ({
  ten: "rồng tuyết vẽ lại theo mẫu DM-01",
  nghieng: true,
  ve: (k) => ve(k, hanLong),
  chu_thich:
    "Rồng tuyết trắng, sừng và gai lưng là tinh thể, bờm lam bay ngược, mắt đỏ, lao trên đường băng rồi vỡ tung cuối đường như bản T",
});
