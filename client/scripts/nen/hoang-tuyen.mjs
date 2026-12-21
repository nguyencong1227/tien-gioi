// NEN-11: nền HOÀNG TUYỀN (màn gục / luân hồi) tự làm, 320x180, dựng bằng bộ khung `khung.mjs` (#2379, mẫu lô 2).
// Cảnh: đêm tím âm phủ, trăng nhạt quầng đỏ; núi xa nhiều lớp sương; Quỷ Môn (cổng hai mái) trên đồi trái, điện Diêm La mờ bên phải;
// sông Vong Xuyên có cầu Nại Hà vòm đá bắc ngang (phản chiếu xuống nước); hoa bỉ ngạn đỏ ven bờ (điểm nhấn nhỏ), đèn hồn lam ngọc lơ lửng.
// Tông tím giữ đúng màn Hoàng Tuyền của giao diện (style.css); đỏ chỉ là điểm nhấn. Không chữ, không người.
import { mix, Nen, rng } from "./khung.mjs";

export const W = 320;
export const H = 180;
const HAT = 2026122111;

const P = {
  troi0: 0x0c0918,
  troi1: 0x241638,
  troi2: 0x4a2a54,
  trang: 0xe8dccc,
  quangDo: 0x9a2c40,
  nuiXa: 0x2c1e44,
  nuiXaVien: 0x56406e,
  nuiGan: 0x1d1530,
  nuiGanChan: 0x140e22,
  suong: 0x7c5c8c,
  bo: 0x130d1c,
  boVien: 0x3c2c4a,
  da: 0x3e3150,
  daSang: 0x6c5a80,
  daToi: 0x1c1428,
  nuoc: 0x181230,
  vang: 0xc9a24a,
  do: 0xa31d1d,
  doSang: 0xd8443a,
  hon: 0x7fe3d4,
};

/** Cổng Quỷ Môn: hai cột, xà ngang, hai tầng mái cong vểnh, đèn lồng đỏ treo hai bên. `x` = tâm, `y` = chân cột. */
function quyMon(n, x, y) {
  const cot = 0x120c1a;
  const mai = 0x1a1226;
  n.chunhat(x - 11, y - 18, 3, 18, cot);
  n.chunhat(x + 9, y - 18, 3, 18, cot);
  n.chunhat(x - 13, y - 15, 27, 2, cot);
  // mái dưới + mái trên, đầu mái vểnh lên
  for (const [yy, rong, day] of [
    [y - 20, 17, 3],
    [y - 26, 12, 3],
  ]) {
    n.da(
      [
        [x - rong - 2, yy - 2],
        [x - rong + 2, yy],
        [x + rong - 1, yy],
        [x + rong + 3, yy - 2],
        [x + rong, yy + day],
        [x - rong + 1, yy + day],
      ],
      mai,
    );
    n.chunhat(x - rong + 2, yy - 1, rong * 2 - 3, 1, 0x2e2240);
  }
  n.chunhat(x - 6, y - 23, 13, 3, cot);
  // đèn lồng đỏ hai bên + quầng
  for (const lx of [x - 15, x + 15]) {
    n.chunhat(lx, y - 14, 1, 2, cot);
    n.chunhat(lx - 1, y - 12, 3, 3, P.doSang);
    n.set(lx, y - 11, 0xffb070);
    for (const [dx, dy] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ])
      n.phu(lx + dx, y - 11 + dy, P.do, 0.4);
  }
}

/** Điện Diêm La: khối điện ba tầng mái thấp dần, cửa sổ vàng le lói, mờ sau sương. `x` = tâm, `y` = nền. */
function dienDiemLa(n, x, y) {
  const khoi = 0x23183a;
  const mai = 0x1a1230;
  n.chunhat(x - 26, y - 10, 53, 10, khoi);
  n.chunhat(x - 18, y - 19, 37, 9, khoi);
  n.chunhat(x - 9, y - 27, 19, 8, khoi);
  for (const [yy, rong] of [
    [y - 11, 30],
    [y - 20, 21],
    [y - 28, 12],
  ])
    n.da(
      [
        [x - rong - 2, yy - 1],
        [x + rong + 3, yy - 1],
        [x + rong - 1, yy + 2],
        [x - rong + 1, yy + 2],
      ],
      mai,
    );
  n.chunhat(x, y - 32, 1, 4, mai);
  const r = rng(HAT + 5);
  for (let i = 0; i < 9; i++) {
    const wx = x - 22 + Math.floor(r() * 45);
    const wy = i < 5 ? y - 6 : i < 8 ? y - 15 : y - 23;
    n.set(wx, wy, r() < 0.5 ? P.vang : 0x8a6a3a);
  }
}

/** Cầu Nại Hà: vòm đá cong từ bờ trái sang bờ phải, lan can cột thấp, lòng vòm tối; `y0` = mặt nước. */
function caiCau(n, x0, x1, y0) {
  const giua = (x0 + x1) / 2;
  const nua = (x1 - x0) / 2;
  const mat = (x) => y0 - 6 - 20 * (1 - ((x - giua) / nua) ** 2); // mặt cầu
  for (let x = x0; x <= x1; x++) {
    const top = Math.round(mat(x));
    // thân cầu dày 5, đáy thân theo vòm; lòng vòm (bán elip) để trống cho nước
    const vom = Math.abs(x - giua) < nua * 0.68;
    const dayVom = vom
      ? Math.round(y0 - 13 * Math.sqrt(Math.max(0, 1 - ((x - giua) / (nua * 0.68)) ** 2)))
      : y0;
    for (let y = top; y < Math.max(top + 5, dayVom); y++) {
      let c = P.da;
      if (y === top) c = P.daSang;
      else if (y - top >= 4) c = mix(P.da, P.daToi, 0.6);
      if (vom && y >= dayVom - 1) c = P.daToi;
      n.set(x, y, c);
    }
    // gạch đá: mạch vữa ngang + dọc thưa trên thân
    if (!vom || top + 5 < dayVom)
      for (let y = top + 2; y < Math.min(dayVom, y0); y += 3)
        if ((x + y) % 7 === 0) n.set(x, y, P.daToi);
    // lan can: cột mỗi 9 điểm + tay vịn
    n.set(x, top - 3, P.daSang);
    if ((x - x0) % 9 === 0) {
      n.set(x, top - 1, P.da);
      n.set(x, top - 2, P.da);
      n.set(x, top - 4, P.daSang);
    }
  }
  // chân cầu hai bờ
  n.chunhat(x0 - 2, Math.round(mat(x0)), 6, y0 - Math.round(mat(x0)), P.daToi);
  n.chunhat(x1 - 3, Math.round(mat(x1)), 6, y0 - Math.round(mat(x1)), P.daToi);
  // đèn lồng đỏ treo giữa cầu
  const ly = Math.round(mat(giua)) - 9;
  n.chunhat(Math.round(giua), ly, 1, 5, P.daToi);
  n.chunhat(Math.round(giua) - 1, ly + 5, 3, 3, P.doSang);
  n.set(Math.round(giua), ly + 6, 0xffb070);
}

/** Hoa bỉ ngạn: cụm cánh đỏ mảnh cong ra ngoài trên cuống lục sẫm, mọc thành bụi thưa ven bờ. */
function biNgan(n, seed, x0, x1, yFn, so) {
  const r = rng(seed);
  for (let i = 0; i < so; i++) {
    const x = Math.round(x0 + r() * (x1 - x0));
    const y = Math.round(yFn(x)) - 1;
    const cao = 3 + Math.floor(r() * 3);
    for (let k = 1; k <= cao; k++) n.set(x, y - k + 1, 0x2a3a24);
    const ty = y - cao;
    n.set(x, ty, P.doSang);
    n.set(x - 1, ty, P.do);
    n.set(x + 1, ty, P.do);
    n.set(x - 2, ty - 1, P.do);
    n.set(x + 2, ty - 1, P.do);
    n.set(x, ty - 1, r() < 0.5 ? 0xf08060 : P.doSang);
  }
}

/** Cây khô làm khung bên trái: thân cong nghiêng, cành trơ chĩa ra, vài sợi rễ; bóng đen tím, mép sáng mảnh phía trăng. */
function cayKho(n, x, y) {
  const toi = 0x0e0916;
  const mep = 0x3a2a4c;
  const nhanh = (x0, y0, goc, dai, day) => {
    let cx = x0;
    let cy = y0;
    for (let i = 0; i < dai; i++) {
      const g = goc + Math.sin(i * 0.35) * 0.18;
      cx += Math.cos(g);
      cy += Math.sin(g);
      const d = Math.max(1, Math.round(day * (1 - i / dai)));
      for (let k = 0; k < d; k++) n.set(cx + k, cy, toi);
      if (d > 1) n.set(cx + d - 1, cy, mep);
    }
    return [cx, cy];
  };
  const [tx, ty] = nhanh(x, y, -1.45, 48, 5);
  nhanh(x + 1, y - 20, -2.4, 16, 2);
  nhanh(x + 2, y - 30, -0.6, 22, 2);
  nhanh(tx, ty, -2.2, 14, 2);
  nhanh(tx, ty, -0.9, 18, 2);
  nhanh(x + 2, y - 40, -0.3, 12, 1);
  for (const [dx, g] of [
    [-3, 2.6],
    [5, 0.5],
  ])
    nhanh(x + dx + 2, y - 1, g, 5, 2);
}

export function hoangTuyen() {
  const n = new Nen(W, H);
  const MAT_NUOC = 128;
  n.troi([
    [0, P.troi0],
    [0.42, P.troi1],
    [0.66, P.troi2],
    [1, P.troi2],
  ]);
  // sao thưa ở nửa trên
  const r = rng(HAT);
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * 60);
    n.phu(x, y, 0xd8c8e8, 0.3 + r() * 0.5);
  }
  n.trang(250, 38, 11, {
    mau: P.trang,
    quang: P.quangDo,
    quangR: 36,
    quangA: 0.55,
    vet: [
      [-0.3, -0.2, 0.28],
      [0.25, 0.3, 0.22],
    ],
  });
  n.nui(HAT + 1, {
    y: 116,
    cao: 78,
    buoc: 52,
    mau: P.nuiXa,
    vien: P.nuiXaVien,
    chan: P.nuiGan,
    nhon: 0.15,
  });
  dienDiemLa(n, 268, 98);
  n.suong(HAT + 2, { y: 98, day: 9, mau: P.suong, dac: 0.55 });
  const songGan = n.nui(HAT + 3, {
    y: 126,
    cao: 40,
    buoc: 30,
    mau: P.nuiGan,
    chan: P.nuiGanChan,
    nhon: 0.1,
  });
  quyMon(n, 58, Math.round(songGan(58)) + 2);
  n.suong(HAT + 4, { y: 119, day: 7, mau: P.suong, dac: 0.42 });
  // hai bờ sông gần (bờ trái cao hơn, thoải xuống nước)
  const boTrai = (x) => MAT_NUOC - 12 + x * 0.1 + Math.sin(x * 0.12) * 1.5;
  const boPhai = (x) => MAT_NUOC - 3 - (x - 228) * 0.11 + Math.sin(x * 0.15) * 1.5;
  for (let x = 0; x < 100; x++)
    for (let y = Math.round(boTrai(x)); y < MAT_NUOC; y++)
      n.set(x, y, y === Math.round(boTrai(x)) ? P.boVien : P.bo);
  for (let x = 222; x < W; x++)
    for (let y = Math.round(boPhai(x)); y < MAT_NUOC; y++)
      n.set(x, y, y === Math.round(boPhai(x)) ? P.boVien : P.bo);
  caiCau(n, 92, 232, MAT_NUOC);
  n.nuoc(HAT + 6, { y0: MAT_NUOC, mau: P.nuoc, tron: 0.5, gon: 0xc8b8e0, soGon: 34 });
  // vệt trăng trên nước
  for (let y = MAT_NUOC + 2; y < H; y += 2) {
    const dai = 2 + ((y * 7) % 5);
    for (let k = 0; k < dai; k++) n.phu(250 - (dai >> 1) + k + ((y * 3) % 3) - 1, y, P.trang, 0.35);
  }
  cayKho(n, 16, Math.round(boTrai(16)));
  biNgan(n, HAT + 7, 4, 90, boTrai, 16);
  biNgan(n, HAT + 8, 236, 316, boPhai, 12);
  n.suong(HAT + 9, { y: 134, day: 6, mau: 0x5c4a7c, dac: 0.32 });
  n.dom(HAT + 10, { n: 22, vung: [10, 62, 310, 168], mau: P.hon, loi: 0xe8fff8, a: 0.4 });
  n.gonMau(12);
  return n.s;
}
