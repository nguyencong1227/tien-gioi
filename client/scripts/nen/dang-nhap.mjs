// NEN-01: nền MÀN ĐĂNG NHẬP tự làm, 180x180 (vuông như ảnh đang dùng), dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: bình minh trên đỉnh núi; trời lam tím chuyển cam vàng ở chân trời, mặt trời đang nhô khỏi biển mây; các đỉnh xa nhô khỏi mây;
// vách đá bên trái có cây thông cổ và một lầu gỗ hai tầng mái cong nhìn ra biển mây; hai cánh hạc xa. Màu theo `lac_ha` (ấm) + `gold` + `paper`.
// Không chữ, không người.
import { mix, Nen, rng } from "./khung.mjs";

export const W = 180;
export const H = 180;
const HAT = 2026122101;

const P = {
  troi0: 0x1e2450,
  troi1: 0x5a4a7a,
  troi2: 0xd8887a,
  troi3: 0xffd8a0,
  mat: 0xfff4d8,
  quang: 0xffc070,
  nuiXa: 0x6a6a96,
  nuiXaVien: 0xffd0a0,
  nuiGiua: 0x4a4a78,
  may: 0xf0d8c8,
  maySang: 0xfff4e0,
  mayBong: 0xa88aa0,
  da: 0x2a2234,
  daVien: 0x7a5a6a,
  go: 0x5a3424,
  goSang: 0xa86a3a,
  mai: 0x2a2030,
  maiSang: 0x6a4a5a,
  la: 0x1e3028,
  laSang: 0x3e5a44,
};

/** Lầu gỗ hai tầng mái cong trên vách: cột, lan can, cửa sổ ấm, đầu mái vểnh. `x` = tâm, `y` = sàn. */
function lauGo(n, x, y) {
  // nền đá kê
  n.chunhat(x - 13, y, 27, 3, P.da);
  n.chunhat(x - 13, y, 27, 1, P.daVien);
  // tầng dưới
  n.chunhat(x - 10, y - 12, 21, 12, P.go);
  n.chunhat(x - 10, y - 12, 2, 12, P.goSang);
  for (const cx of [x - 10, x - 3, x + 4, x + 9]) n.chunhat(cx, y - 12, 1, 12, 0x3a2018);
  n.chunhat(x - 6, y - 9, 4, 5, 0xffc870); // cửa sổ sáng
  n.chunhat(x + 3, y - 9, 4, 5, 0xffb050);
  // lan can tầng dưới
  n.chunhat(x - 12, y - 3, 25, 1, P.goSang);
  for (let cx = x - 12; cx <= x + 12; cx += 3) n.set(cx, y - 2, P.goSang);
  const mai = (yy, rong, cao) => {
    n.da(
      [
        [x - rong - 3, yy - 2],
        [x - rong, yy],
        [x - rong + 3, yy - cao],
        [x + rong - 2, yy - cao],
        [x + rong + 1, yy],
        [x + rong + 4, yy - 2],
        [x + rong + 1, yy + 1],
        [x - rong, yy + 1],
      ],
      P.mai,
    );
    n.chunhat(x - rong + 3, yy - cao, rong * 2 - 4, 1, P.maiSang);
    n.set(x - rong - 3, yy - 3, P.maiSang);
    n.set(x + rong + 4, yy - 3, P.maiSang);
  };
  mai(y - 12, 14, 4);
  // tầng trên
  n.chunhat(x - 7, y - 23, 15, 7, P.go);
  n.chunhat(x - 7, y - 23, 2, 7, P.goSang);
  n.chunhat(x - 2, y - 21, 5, 4, 0xffd890);
  mai(y - 23, 10, 4);
  // chóp + chuông gió
  n.chunhat(x, y - 31, 1, 4, P.mai);
  n.set(x, y - 32, 0xc9a24a);
  n.set(x - 13, y - 11, 0xc9a24a);
  n.set(x + 14, y - 11, 0xc9a24a);
}

/** Hạc bay xa: hình chữ V cong hai cánh, thân mảnh. */
function hac(n, x, y, sai) {
  const c = 0x2a2a44;
  n.set(x, y, c);
  n.set(x - 1, y - 1 + sai, c);
  n.set(x - 2, y - 1 + sai, c);
  n.set(x - 3, y + sai, c);
  n.set(x + 1, y - 1 + sai, c);
  n.set(x + 2, y - 1 + sai, c);
  n.set(x + 3, y + sai, c);
}

export function dangNhap() {
  const n = new Nen(W, H);
  n.troi([
    [0, P.troi0],
    [0.3, P.troi1],
    [0.5, P.troi2],
    [0.6, P.troi3],
    [1, P.troi3],
  ]);
  // vài sao mờ còn sót ở đỉnh trời
  const r = rng(HAT);
  for (let i = 0; i < 14; i++)
    n.phu(Math.floor(r() * W), Math.floor(r() * 30), 0xe8e0f8, 0.35 + r() * 0.4);
  // mặt trời nhô khỏi biển mây (phải giữa)
  n.trang(158, 100, 10, { mau: P.mat, quang: P.quang, quangR: 44, quangA: 0.6 });
  // đỉnh xa nhô khỏi mây, mép sáng phía mặt trời
  n.nui(HAT + 1, {
    y: 112,
    cao: 34,
    buoc: 36,
    mau: P.nuiXa,
    vien: P.nuiXaVien,
    chan: P.nuiGiua,
    nhon: 0.8,
  });
  n.may(HAT + 2, {
    y: 108,
    day: 14,
    cao: 5,
    rong: 12,
    mau: P.may,
    sang: P.maySang,
    bong: P.mayBong,
  });
  n.nui(HAT + 3, {
    y: 128,
    cao: 26,
    buoc: 28,
    mau: P.nuiGiua,
    vien: 0xe8a888,
    chan: 0x3a3a62,
    nhon: 0.6,
  });
  n.may(HAT + 4, {
    y: 126,
    day: 22,
    cao: 8,
    rong: 16,
    mau: P.may,
    sang: P.maySang,
    bong: P.mayBong,
  });
  n.may(HAT + 5, {
    y: 150,
    day: 40,
    cao: 11,
    rong: 22,
    mau: mix(P.may, P.mayBong, 0.15),
    sang: P.maySang,
    bong: P.mayBong,
  });
  hac(n, 96, 58, 0);
  hac(n, 106, 64, 1);
  hac(n, 150, 50, 1);
  // vách đá bên trái (gần), mép sáng phía mặt trời
  const vach = (yy) => 18 + 60 * ((yy - 96) / 84) ** 0.6 + Math.sin(yy * 0.4) * 2;
  for (let yy = 96; yy < H; yy++) {
    const xr = Math.round(vach(yy));
    for (let x = 0; x <= xr; x++)
      n.set(x, yy, x >= xr - 1 ? P.daVien : mix(P.da, 0x140e1c, x < 10 ? 0.4 : 0));
    if (yy % 7 === 0) for (let x = 4; x < xr - 6; x += 9) n.set(x + (yy % 3), yy, 0x3a3044);
  }
  n.chunhat(0, 96, 26, 3, P.da);
  n.chunhat(0, 96, 26, 1, P.daVien);
  n.thong(HAT + 6, 8, 97, { cao: 46, nghieng: 0.45, la: P.la, laSang: P.laSang, than: 0x2a1a14 });
  lauGo(n, 30, 95);
  n.gonMau(12);
  return n.s;
}
