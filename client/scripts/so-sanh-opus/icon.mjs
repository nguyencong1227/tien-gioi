// Bốn icon vật phẩm 24x24 của bản thử Opus (#2369), vẽ lại từ chú thích của thẻ duyệt, không chép hình Fable.
import { Ve, mix, thang } from "./ve.mjs";

const VIEN = 0x1c0f14;

/** VP-001 viên đan đỏ: khối cầu bốn tông sáng từ trên-trái, vân mây xoáy khắc nổi, đốm sáng, vành hắt sáng dưới. */
export function danDo() {
  const v = new Ve(24, 24);
  const R = [0x641428, 0xa02434, 0xd23e3c, 0xf07a58];
  const cx = 12;
  const cy = 12.5;
  const r = 8.6;
  v.bong(12, 21.6, 6.5, 1.5, 70);
  // dải lưỡi liềm đồng tâm quanh điểm sáng (trên-trái), bóng dồn về dưới-phải
  v.elip(cx, cy, r, r, (x, y, nx, ny) => {
    const d = Math.hypot(nx + 0.42, ny + 0.48);
    let k = d < 0.5 ? 3 : d < 0.95 ? 2 : d < 1.32 ? 1 : 0;
    // vành hắt sáng dưới: dải mảnh bậc 1 sát mép dưới-phải, tách khỏi lõi tối
    if (nx * nx + ny * ny > 0.76 && ny > 0.3 && nx > -0.4 && k === 0) k = 1;
    return R[k];
  });
  // vân mây khắc nổi: một lọn mây xoáy ở nửa dưới-phải (rãnh bậc tối hơn, gờ sáng phía trên-trái của rãnh)
  const RANH = [
    [12, 15],
    [13, 15],
    [14, 15],
    [15, 14],
    [15, 13],
    [14, 12],
    [13, 12],
    [13, 13],
    [11, 16],
    [10, 16],
    [9, 15],
  ];
  const tren = (x, y) => R.indexOf(v.mau(x, y));
  for (const [x, y] of RANH) v.px(x, y, R[Math.max(0, tren(x, y) - 1)]);
  for (const [x, y] of [
    [12, 14],
    [13, 14],
    [14, 13],
    [14, 11],
    [13, 11],
    [10, 15],
    [9, 14],
  ]) {
    const k = tren(x, y);
    if (k >= 0) v.px(x, y, R[Math.min(3, k + 1)]);
  }
  // đốm sáng chính (khối 2x2 + chấm) + đốm phụ nhỏ
  v.chunhat(7, 7, 8, 8, 0xffe2c8);
  v.px(9, 7, 0xfbb898);
  v.px(7, 9, 0xfbb898);
  v.px(10, 6, 0xfbb898);
  v.vien(VIEN, { dam: 0.8 });
  return v.s;
}

/** VP-011 lá phù giấy hệ hoả bậc 1, biểu tượng CẦU LỬA có vệt đuôi: khung giấy + dải màu hệ + chấm bậc, khối sáng / tối, viền tối. */
export function phuHoa() {
  const v = new Ve(24, 24);
  const G = [0xa47a4a, 0xcfa86c, 0xe8cf98, 0xf7e9c4];
  const HE = [0x7a1c18, 0xb8301e, 0xe0542a];
  const x0 = 6;
  const x1 = 17;
  const y0 = 2;
  const y1 = 21;
  v.bong(12, 22, 6, 1.2, 60);
  // mặt giấy: hơi cong (giữa sáng, mép phải tối), mép trên-trái sáng, góc dưới-phải quăn
  v.chunhat(x0, y0, x1, y1, (x, y) => {
    if (x === x1 && y >= y1 - 1) return null;
    if (x === x1 - 1 && y === y1) return null;
    let k = 2;
    if (x === x0 || y === y0) k = 3;
    else if (x === x1 || y === y1) k = 0;
    else if (x >= x1 - 2) k = 1;
    return G[k];
  });
  v.px(x1 - 1, y1 - 1, G[3]);
  v.px(x1, y1 - 2, G[1]);
  // dải màu hệ trên + dưới (hai tông, mép trên sáng)
  v.chunhat(x0 + 1, y0 + 1, x1 - 1, y0 + 3, (x, y) =>
    y === y0 + 1 ? HE[2] : x >= x1 - 2 ? HE[0] : HE[1],
  );
  v.chunhat(x0 + 1, y1 - 3, x1 - 2, y1 - 2, (x, y) => (y === y1 - 3 ? HE[2] : HE[1]));
  // chấm bậc (bậc 1: một chấm vàng giữa dải dưới)
  v.px(11, y1 - 3, 0xffe07a);
  v.px(12, y1 - 3, 0xffe07a);
  v.px(11, y1 - 2, 0xd89a30);
  v.px(12, y1 - 2, 0xd89a30);
  // cầu lửa: lõi trắng vàng, vành cam, vỏ đỏ, vệt đuôi ba lưỡi kéo lên trái
  const LUA = [0x9c2416, 0xe0541e, 0xf6a03a, 0xffe6a0];
  // ba vệt đuôi song song kéo lên trái, dài ngắn khác nhau, nhạt dần về cuối
  for (const [ax, ay, n] of [
    [12, 11, 5],
    [12, 13, 6],
    [14, 10, 3],
  ])
    for (let i = 0; i < n; i++) v.px(ax - i, ay - i, LUA[i < 2 ? 2 : i < n - 1 ? 1 : 0]);
  v.elip(13.5, 13.2, 2.9, 2.9, (x, y, nx, ny) => {
    const d = Math.hypot(nx + 0.25, ny + 0.25);
    return LUA[d < 0.45 ? 3 : d < 0.85 ? 2 : 1];
  });
  v.px(15, 15, LUA[0]);
  v.px(16, 14, LUA[0]);
  v.vien(VIEN, { dam: 0.74 });
  return v.s;
}

/** VP-258 Thanh Minh Phong Kinh: bìa màu hệ phong + dấu gió, khối sáng trên-trái / tối dưới-phải, gáy khâu chỉ, ruột giấy ló đáy. */
export function kinhPhong() {
  const v = new Ve(24, 24);
  const B = thang(0x3e9a72, 5, { toi: 0x10202c, sang: 0xeaf8d8 });
  const GIAY = [0xc9b894, 0xece0c2];
  const x0 = 5;
  const x1 = 19;
  const y0 = 2;
  const y1 = 20;
  v.bong(12.5, 22, 7.5, 1.3, 70);
  // ruột giấy ló dưới đáy và mép phải (lệch xuống 1)
  v.chunhat(x0 + 3, y1 - 1, x1, y1 + 1, (x, y) =>
    y === y1 + 1 ? GIAY[0] : (x + y) % 3 ? GIAY[1] : GIAY[0],
  );
  // bìa
  v.chunhat(x0, y0, x1 - 1, y1 - 1, (x, y) => {
    let k = 2;
    if (y === y0 || x === x0 + 3) k = 3;
    if (x >= x1 - 2 || y >= y1 - 2) k = 1;
    if (x === x1 - 1 || y === y1 - 1) k = 0;
    if (x <= x0 + 2) k = x === x0 ? 1 : 2;
    if (y === y0 && x > x0) k = Math.min(4, k + 1);
    return B[k];
  });
  // gáy khâu chỉ: đường chỉ dọc + bốn mũi chỉ vắt qua mép trái
  for (let y = y0 + 1; y < y1 - 1; y++) v.px(x0 + 2, y, B[0]);
  for (const y of [y0 + 2, y0 + 7, y0 + 11, y0 + 15]) {
    v.px(x0, y, 0xf0e6c8);
    v.px(x0 + 1, y, 0xf0e6c8);
    v.px(x0 + 2, y, 0xd8cca8);
  }
  // nhãn bìa giấy dọc + dấu gió xoáy (nét trừu tượng, không chữ)
  const nx0 = x0 + 6;
  const nx1 = x0 + 11;
  v.chunhat(nx0, y0 + 2, nx1, y0 + 13, (x, y) =>
    x === nx1 || y === y0 + 13 ? GIAY[0] : x === nx0 || y === y0 + 2 ? 0xfaf2dc : GIAY[1],
  );
  // dấu gió: một lọn xoắn ốc + hai dải gió cuộn đuôi (không chữ)
  for (const [x, y] of [
    [nx0 + 2, y0 + 4],
    [nx0 + 3, y0 + 4],
    [nx0 + 4, y0 + 5],
    [nx0 + 4, y0 + 6],
    [nx0 + 3, y0 + 7],
    [nx0 + 2, y0 + 7],
    [nx0 + 1, y0 + 6],
    [nx0 + 2, y0 + 5],
    [nx0 + 1, y0 + 9],
    [nx0 + 2, y0 + 9],
    [nx0 + 3, y0 + 9],
    [nx0 + 4, y0 + 10],
    [nx0 + 2, y0 + 11],
    [nx0 + 3, y0 + 11],
  ])
    v.px(x, y, B[1]);
  v.px(nx0 + 3, y0 + 6, B[3]);
  // góc bìa bọc đồng ở trên-phải và dưới-phải
  for (const [x, y] of [
    [x1 - 1, y0],
    [x1 - 2, y0],
    [x1 - 1, y0 + 1],
    [x1 - 1, y1 - 1],
    [x1 - 2, y1 - 1],
    [x1 - 1, y1 - 2],
  ])
    v.px(x, y, y < 8 ? 0xe8c070 : 0xa47a34);
  v.vien(VIEN, { dam: 0.76 });
  return v.s;
}

/** VP-079 kiếm gỗ khảm nanh sói: lưỡi hai mặt sáng / tối theo sống kiếm, mũi nhọn, chắn là hai nanh ngà, chuôi quấn dây, đầu chuôi nanh. */
export function kiemNanhSoi() {
  const v = new Ve(24, 24);
  const GO = [0x5c3420, 0x8e5a36, 0xbe8a58, 0xe6c08a];
  const NGA = [0x8c7c5c, 0xd2c6a4, 0xfaf4e2];
  const DAY = [0x4e1a1c, 0x963a2c];
  v.bong(11, 22.3, 8, 1.2, 60);
  // lưỡi bản ba điểm chéo từ chắn lên mũi (20,3): mặt trên-trái sáng, sống giữa, mặt dưới-phải tối
  for (let k = 0; k <= 10; k++) {
    const x = 10 + k;
    const y = 13 - k;
    v.px(x, y - 1, k >= 9 ? GO[3] : GO[3]);
    v.px(x, y, k >= 9 ? GO[2] : GO[2]);
    if (k <= 8) v.px(x + 1, y, GO[1]);
    if (k <= 8) v.px(x + 1, y + 1, GO[0]);
    // vân gỗ: vệt tối ngắn trên mặt sáng
    if (k === 2 || k === 6) v.px(x, y - 1, GO[2]);
  }
  v.px(21, 1, GO[3]);
  v.px(21, 2, GO[2]);
  // chắn: hai nanh ngà cong ra hai phía, gốc bọc vòng đồng
  for (const [x, y, k] of [
    [8, 12, 1],
    [7, 11, 2],
    [7, 10, 2],
    [8, 10, 0],
    [6, 10, 1],
    [11, 15, 1],
    [12, 16, 2],
    [13, 16, 2],
    [13, 17, 0],
    [13, 15, 1],
  ])
    v.px(x, y, NGA[k]);
  for (const [x, y, c] of [
    [9, 13, 0xf0cc70],
    [10, 14, 0xb8862e],
    [9, 14, 0xd8a440],
    [10, 13, 0xd8a440],
    [8, 13, 0xd8a440],
    [10, 15, 0xb8862e],
  ])
    v.px(x, y, c);
  // chuôi quấn dây: xen hai tông theo nấc
  for (let k = 0; k < 4; k++) {
    const x = 8 - k;
    const y = 15 + k;
    v.px(x, y, DAY[k % 2]);
    v.px(x + 1, y, DAY[(k + 1) % 2]);
  }
  // đầu chuôi: một nanh nhỏ chĩa xuống
  v.px(4, 19, NGA[1]);
  v.px(3, 20, NGA[2]);
  v.px(4, 20, NGA[0]);
  v.px(2, 21, NGA[1]);
  v.vien(VIEN, { dam: 0.8 });
  return v.s;
}

export const ICON = [
  { ma: "VP-001", ten: "Hồi Huyết Đan (đan)", ve: danDo },
  { ma: "VP-011", ten: "phù hoả cầu lửa (phù)", ve: phuHoa },
  { ma: "VP-258", ten: "Thanh Minh Phong Kinh (kinh quyển)", ve: kinhPhong },
  { ma: "VP-079", ten: "kiếm gỗ nanh sói (trang bị)", ve: kiemNanhSoi },
];
export { mix };
