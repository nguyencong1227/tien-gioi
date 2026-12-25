// CHÂN DUNG hộp thoại lô hai (CD-08..14, #2378): bảy NPC chưa có chân dung ở Vọng Sương, Hàn Vân và ba lão nhân trong trấn. Cùng khuôn mặt, đèn
// và dải màu với lô một (`chan-dung.mjs`); áo, mũ, đồ cầm theo thân NPC-09..15 tự làm.
import { buou, dai, nep, soi, Tranh, VIEN } from "./chan-dung-khung.mjs";
import {
  BAC,
  coAo,
  cungTayAo,
  DA,
  DEN,
  GO,
  gui,
  mat,
  namNgon,
  than,
  THEP,
  trucRau,
  VANG,
  XAM,
} from "./chan-dung.mjs";

/** Danh sách điểm viết gọn: "x,y x,y ...". */
export const P = (s) => s.split(" ").map((p) => p.split(",").map(Number));
export const NAU = dai(0x20130e, 0x5c4030, 0x9a7654);
export const NGOC = dai(0x0e5060, 0x50d0e0, 0xf0ffff);
const DONG = dai(0x3a2410, 0x9a6a30, 0xf0c878);
export const LUA = [0xc83c18, 0xff8a28, 0xffd050, 0xfff6c0];

/** Bàn tay KẸP vật mỏng: ngón trỏ và giữa duỗi thẳng lên, ngón cái đè, hai ngón còn lại gập. (x, y) = đầu ngón trỏ. */
export function kep(t, x, y, S) {
  t.hinh(P(`${x - 4},${y + 14} ${x + 8},${y + 12} ${x + 13},${y + 20} ${x + 10},${y + 31} ${x - 2},${y + 31} ${x - 7},${y + 22}`), S, { phong: 7 }); // prettier-ignore
  for (const [dx, dy] of [
    [6, 2],
    [1, 0],
  ])
    t.hinh(P(`${x + dx - 2},${y + dy + 17} ${x + dx - 3},${y + dy + 6} ${x + dx - 1},${y + dy} ${x + dx + 2},${y + dy} ${x + dx + 3},${y + dy + 6} ${x + dx + 3},${y + dy + 18}`), S, { phong: 3, vien: S[0] }); // prettier-ignore
  for (const dy of [19, 24]) t.bauDuc(x + 8, y + dy, 5, 2.8, S, { phong: 3, vien: S[0] });
  t.hinh(P(`${x - 7},${y + 22} ${x - 6},${y + 12} ${x - 3},${y + 6} ${x},${y + 8} ${x - 1},${y + 15} ${x + 1},${y + 21} ${x - 3},${y + 25}`), S, { phong: 3, vien: S[0] }); // prettier-ignore
}
/** Lông thú viền theo đường `s`: túm so le hai lớp. */
export function long(t, s, r, mau = BAC) {
  const p = P(s);
  for (const lop of [0, 1])
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 1.15)));
      for (let k = 0; k < n; k++) {
        const u = (k + (lop ? 0.5 : 0)) / n;
        const j = (i * 7 + k * 3 + lop) % 4;
        t.bauDuc(a[0] + (b[0] - a[0]) * u + (j - 1.5) * 0.5, a[1] + (b[1] - a[1]) * u + (lop ? 1.4 : -0.8), r + (j % 2) * 0.8, r - (j % 3) * 0.4, mau, { phong: r, vien: lop ? null : mau[1], nen: lop ? 0.08 : -0.06 }); // prettier-ignore
      }
    }
}
/** Khoác tóc sau gáy ngắn. */
export const gay = (t, mau) =>
  t.hinh(P("46,28 39,42 41,60 50,64 54,36"), mau, { phong: 6, them: soi((x) => x / 7) });
/** Râu ngắn ôm hàm + ria phủ mép. */
export function rauNgan(t, mau, day = 84) {
  t.hinh(P(`46,57 51,66 59,70 65,66 73,64 80,65.6 84,61 82,73 77,${day - 2} 69,${day + 3} 60,${day - 2} 50,72`), mau, { phong: 9, them: soi(trucRau(69, 16), 1.7, 0.24) }); // prettier-ignore
  t.net(P("67,68 73,69.6 79,67"), VIEN, 1);
  t.net(P("69,70.6 73,71.4 77,70"), 0xb8705c, 1.6);
}
/** Tạp dề da có yếm, hai quai, đinh tán. */
export function tapDe(t, mau) {
  t.hinh(P("35,89 42,86 51,108 43,110"), mau, { phong: 3 });
  t.hinh(P("89,86 96,89 91,110 82,108"), mau, { phong: 3 });
  t.hinh(P("40,106 92,106 99,140 33,140"), mau, { phong: 6, thang: true, them: buou([[58, 118, 7, 4, -0.18], [80, 127, 8, 3, -0.16], [70, 113, 6, 3, 0.12]]) }); // prettier-ignore
  for (const x of [46, 86]) t.bauDuc(x, 111, 2.6, 2.6, THEP, { phong: 3 });
}

/** CD-08 Hồ Thiết, thợ rèn Vọng Sương: khăn đỏ trùm đầu, râu nâu, giơ kìm kẹp phôi sắt nung. */
function hoThiet() {
  const t = new Tranh();
  const S = DA.ram;
  const DO = dai(0x4a1014, 0xb83c2c, 0xf08058);
  const AO = dai(0x34140e, 0x8c4229, 0xc87a50);
  gay(t, NAU);
  // phôi nung + quầng nóng
  t.hinh(P("100,8 112,4 118,10 113,44 103,46"), [0x8a2010, ...LUA, 0xffffff], { phong: 8, thang: true, nen: 0.05 }); // prettier-ignore
  than(t, AO, { v: 4 });
  mat(t, {
    da: S,
    map: 1.5,
    mat: "thuong",
    may: NAU,
    mayY: [39, 37.6, 41],
    mayRong: 3.2,
    tuoi: 0.5,
  });
  t.hinh(P("48,84 64,97 80,84 77,99 66,108 54,100"), S, { phong: 8, nen: -0.12 });
  tapDe(t, dai(0x14100f, 0x3e332f, 0x75645a));
  rauNgan(t, NAU, 82);
  // khăn trùm: chỏm, vành gập, nút thắt hai đuôi
  t.hinh(P("41,40 41,20 50,8 64,4 78,9 85,20 85,30 66,24 50,31"), DO, { phong: 14, them: nep([[P("70,5 58,14 49,28"), 1.8, 0.34], [P("74,7 70,16 71,24"), 1.6, 0.26]]) }); // prettier-ignore
  t.hinh(P("38,42 47,29 62,22.6 76,23 87,29 87,35 75,30 62,30 50,36 42,48"), DO, {
    phong: 4,
    nen: 0.1,
  });
  t.hinh(P("40,43 31,44 20,54 25,58 34,53 42,48"), DO, { phong: 3 });
  t.hinh(P("41,46 35,54 33,68 39,66 42,56 46,49"), DO, { phong: 3, nen: -0.12 });
  t.bauDuc(40, 45, 4.4, 4.4, DO, { phong: 4 });
  // kìm: hai càng bắt chéo ở chốt
  t.hinh(P("103,38 107,40 111,58 119,140 111,140 106,62"), THEP, { phong: 3, thang: true });
  t.hinh(P("116,38 112,40 107,58 98,140 105,140 113,62"), THEP, { phong: 3, thang: true, nen: 0.05 }); // prettier-ignore
  t.bauDuc(109.5, 60, 3, 3, THEP, { phong: 3 });
  namNgon(t, 98, 96, S);
  t.hinh(P("98,115 114,115 122,140 92,140"), S, { phong: 8 });
  t.hinh(P("91,128 122,126 128,140 84,140"), AO, { phong: 6 });
  for (const [x, y, k] of [[95, 14, 1], [122, 26, 2], [92, 34, 2], [121, 48, 1], [98, 56, 3]]) t.net([[x, y - 1], [x, y]], LUA[k], 1); // prettier-ignore
  return t.s;
}

/** CD-09 trạm trưởng Hàn Vân: mũ lông sói xám, chóp lam đính ngọc, cổ lông, râu bạc, đèn lồng phủ tuyết. */
function tramTruongHan() {
  const t = new Tranh();
  const LAM = dai(0x101e3c, 0x355c96, 0x86b0e0);
  const SOI = dai(0x2c2a30, 0x857c78, 0xd8cec0);
  gay(t, BAC);
  // gậy + đèn sáu cạnh ánh lam, nắp đọng tuyết
  t.hinh(P("118,22 123,22 124,140 118,140"), GO, { phong: 3, thang: true });
  t.net(P("121,24 116,15 106,16 104,25"), GO[1], 3);
  t.net(P("120,22 115,14.6 106,15.6"), GO[4], 1);
  t.hinh(P("93,34 115,34 118,47 113,62 95,62 90,47"), dai(0x2c68a0, 0xa8e4ff, 0xffffff), { phong: 12, thang: true, nen: 0.1, them: buou([[104, 48, 8, 10, 0.3]]) }); // prettier-ignore
  for (const x of [99, 109]) t.net([[x, 35], [x + (x - 104) * 0.3, 47], [x, 61]], 0x3a78b0, 1); // prettier-ignore
  t.hinh(P("90,34 97,27 111,27 118,34"), GO, { phong: 3, thang: true });
  t.hinh(P("89,33 96,24 104,22 112,24 119,33 112,31 104,33 97,30"), BAC, { phong: 4, nen: 0.12, vien: BAC[1] }); // prettier-ignore
  t.hinh(P("94,61 114,61 112,66 96,66"), GO, { phong: 2, thang: true });
  t.net(P("104,66 104,78"), 0x355c96, 3);
  than(t, LAM, { v: 2 });
  mat(t, { da: DA.gia, tuoi: 0.8, map: 0.5, mat: "thuong", may: BAC, mayY: [42, 38, 40], mayRong: 3, giauMieng: true }); // prettier-ignore
  // hai vạt cài thẳng, khuy ngọc
  t.hinh(P("62,98 70,96 78,98 80,140 60,140"), dai(0x4c6a90, 0xb4d4ee, 0xffffff), { phong: 4 });
  for (const y of [112, 124]) t.bauDuc(70, y, 3, 3, NGOC, { phong: 3 });
  long(t, "38,92 48,99 60,104 70,105 80,103 91,96 99,90", 6, SOI);
  rauNgan(t, BAC, 90);
  t.hinh(P("73,63.6 66,65 59,70 56,77 65,74 73,68 78,72 84,76 84,69 79,65"), BAC, { phong: 4, nen: 0.1, vien: BAC[1] }); // prettier-ignore
  t.net(P("70,70.6 73,71.4 76,70.6"), DA.gia[1], 1.6);
  // mũ lông
  t.hinh(P("40,30 42,14 53,5 65,3 78,7 86,18 87,30 64,26"), LAM, { phong: 14, them: nep([[P("64,4 56,14 53,28"), 1.6, 0.3], [P("66,4 75,14 77,28"), 1.6, 0.3]]) }); // prettier-ignore
  t.hinh(P("40,32 48,32 48,46 45,60 39,60 36,46"), SOI, { phong: 6, them: soi((x, y) => (x + y * 2) / 9, 1, 0.3) }); // prettier-ignore
  long(t, "40,34 48,29 58,26 68,25 78,27 87,32", 5, SOI);
  t.hinh(P("58,7 60,2 68,2 70,7 64,9"), VANG, { phong: 3 });
  t.bauDuc(64, 1, 3.4, 4, NGOC, { phong: 4 });
  namNgon(t, 110, 98, DA.gia);
  t.hinh(P("102,120 128,118 140,140 94,140"), LAM, { phong: 8 });
  long(t, "102,119 112,117 124,117", 4, SOI);
  return t.s;
}

/** CD-10 lái buôn Hàn Vân: mũ da che tai lót lông ngà, mặt nhẵn trẻ trung, giơ một đồng tiền bằng hai ngón. */
function laiBuonHan() {
  const t = new Tranh();
  const AO = dai(0x1c2440, 0x52689a, 0x9cb2dc);
  const NGA = dai(0x7a6a50, 0xe0d0b0, 0xfffaea);
  gui(t, [dai(0x5a2a10, 0xd08038, 0xffd088), dai(0x5a1418, 0xb84838, 0xf09878)]);
  gay(t, NAU);
  than(t, AO);
  mat(t, { da: DA.hong, map: 1.5, mat: "thuong", mong: 0x3c5a34, may: NAU, mayY: [40.6, 37, 39.6], mayRong: 2, cuoi: 2.2, moi: 0xc4705c }); // prettier-ignore
  coAo(t, dai(0x4e5474, 0xbcc4dc, 0xffffff), VANG);
  // khăn lông quấn cổ
  long(t, "44,86 54,95 66,99 78,95 86,86", 5, NGA);
  t.hinh(P("29,91 37,88 43,140 33,140"), GO, { phong: 3, thang: true });
  // vành che tai buông hai bên, dây buộc
  t.hinh(P("38,34 49,33 50,48 48,62 45,72 38,70 35,52"), NAU, { phong: 6 });
  t.hinh(P("47,36 51,36 52,50 50,64 46,71 46,52"), NGA, { phong: 3 });
  t.net(P("43,70 45,80 42,90"), NAU[1], 2);
  t.hinh(P("84,34 89,36 90,50 88,60 85,56 86,46"), NAU, { phong: 3 });
  t.hinh(P("38,34 40,16 51,6 64,3 78,7 87,18 89,34 64,28"), NAU, { phong: 14, them: nep([[P("64,4 63,14 64,28"), 1.4, 0.36], [P("48,10 44,20 43,32"), 1.6, 0.2]]) }); // prettier-ignore
  long(t, "39,35 48,30 58,27 68,26 78,28 88,34", 4.6, NGA);
  // đồng tiền kẹp hai ngón + ánh
  t.bauDuc(108, 74, 9, 9, VANG, { phong: 5 });
  t.bauDuc(108, 74, 6, 6, VANG, { phong: 3, vien: VANG[1] });
  t.hinh(P("106,72 110.6,72 110.6,76.6 106,76.6"), DEN, { phong: 1, thang: true });
  t.net(P("116,60 116,68"), 0xffffff, 1);
  t.net(P("112,64 120,64"), 0xffffff, 1);
  kep(t, 105, 82, DA.hong);
  cungTayAo(t, AO, VANG);
  return t.s;
}

/** CD-11 thợ rèn Hàn Vân: khăn choàng lam trùm đầu phủ vai, râu xám, búa lớn dựng trước vai. */
function thoRenHan() {
  const t = new Tranh();
  const S = DA.ram;
  const KH = dai(0x1a2a4c, 0x5a7cb0, 0xa8c6ea);
  const MAN = dai(0x24101c, 0x6a3448, 0xa86a80);
  than(t, MAN, { v: 5 });
  // lòng khăn sau đầu
  t.hinh(P("50,10 40,24 36,46 37,70 46,92 84,92 90,66 90,40 84,18 68,8"), KH, {
    phong: 8,
    nen: -0.4,
  });
  mat(t, { da: S, map: 1, mat: "du", may: XAM, mayY: [40, 38.4, 41.6], mayRong: 3.2, tuoi: 0.7 });
  t.hinh(P("48,84 64,97 80,84 77,99 66,108 54,100"), dai(0x4a4048, 0x9a8c94, 0xd8ccd0), { phong: 8, nen: -0.12 }); // prettier-ignore
  tapDe(t, dai(0x1c2430, 0x4c5a6a, 0x8c9cac));
  rauNgan(t, XAM, 85);
  // khăn trùm: chỏm + vành ôm mặt, hai vạt phủ vai, mối vắt chéo
  t.hinh(P("46,82 36,86 20,94 8,110 6,126 24,122 42,112 56,104"), KH, { phong: 9, them: nep([[P("44,86 30,98 20,118"), 2.4, 0.34], [P("50,92 40,104 34,116"), 2, 0.26]]) }); // prettier-ignore
  t.hinh(P("84,80 94,86 110,94 120,108 122,124 106,116 90,108 78,102"), KH, { phong: 9, them: nep([[P("88,84 100,98 108,114"), 2.4, 0.34]]) }); // prettier-ignore
  t.hinh(P("38,50 40,24 51,9 66,4 80,9 88,22 90,38 86,30 76,23 62,21 51,28 46,42 45,58 49,72 58,84 68,90 60,98 48,90 40,74"), KH, { phong: 9, them: nep([[P("66,5 52,14 43,32 41,58"), 2, 0.3], [P("72,8 62,14 52,24"), 1.6, 0.2]]) }); // prettier-ignore
  t.hinh(P("90,36 93,54 91,72 84,86 70,96 60,97 70,89 80,82 86,70 88,54 87,40"), KH, { phong: 5, nen: -0.08 }); // prettier-ignore
  t.hinh(P("58,90 70,88 76,95 72,104 60,104 54,97"), KH, { phong: 6, nen: 0.06 });
  // búa lớn
  t.hinh(P("104,34 111,33 116,140 107,140"), GO, { phong: 3, thang: true });
  t.hinh(P("92,8 121,4 126,10 127,28 122,35 95,38"), THEP, { phong: 6, thang: true, them: buou([[116, 20, 4, 6, -0.2]]) }); // prettier-ignore
  t.net(P("99,9 101,37"), THEP[1], 1.4);
  t.net(P("117,6 120,34"), THEP[1], 1.4);
  namNgon(t, 102, 94, S);
  t.hinh(P("102,113 118,113 128,140 96,140"), S, { phong: 8 });
  t.hinh(P("96,126 126,124 134,140 88,140"), MAN, { phong: 6 });
  return t.s;
}

/** CD-12 Huyền Cơ, thủ môn bí cảnh: mũ áo trùm nhọn, mắt khuất bóng nhìn sâu, râu bạc dài, gậy cong treo đèn vàng có quầng. */
function huyenCo() {
  const t = new Tranh();
  const LAM = dai(0x0e2230, 0x2f6480, 0x7cbcd4);
  // gậy cong như móc trăng
  t.hinh(P("116,30 122,28 123,140 116,140"), GO, { phong: 3, thang: true });
  t.net(P("119,34 122,18 114,7 103,8 99,17"), GO[0], 6);
  t.net(P("119,34 121.6,18 114,7.6 103,8.6 99,17"), GO[2], 4);
  t.net(P("118,30 120,18 113,7 104,7.6"), GO[4], 1);
  for (let i = 0; i < 14; i++) {
    const g = (i / 14) * Math.PI * 2;
    if (Math.cos(g) > 0.75) continue;
    t.net([[101 + Math.cos(g) * 15, 40 + Math.sin(g) * 19], [101 + Math.cos(g) * 18, 40 + Math.sin(g) * 23]], i % 2 ? 0xffe08a : 0xe8a030, 1); // prettier-ignore
  }
  t.net(P("99,17 100,25"), VANG[1], 1);
  t.hinh(P("94,29 108,29 112,41 107,53 95,53 90,41"), dai(0xb05a18, 0xffc850, 0xfffbdc), { phong: 11, nen: 0.14, them: buou([[101, 41, 7, 9, 0.3]]) }); // prettier-ignore
  for (const x of [97, 105]) t.net([[x, 30], [x + (x - 101) * 0.5, 41], [x, 52]], 0xc87820, 1); // prettier-ignore
  t.hinh(P("92,25 110,25 110,30 92,30"), VANG, { phong: 2, thang: true });
  t.hinh(P("93,52 109,52 109,56 93,56"), VANG, { phong: 2, thang: true });
  t.net(P("101,56 101,70"), 0xc83028, 3);
  // lòng mũ + thân
  t.hinh(P("52,6 40,20 34,46 36,74 46,94 86,94 92,66 92,40 84,16 66,2"), LAM, {
    phong: 8,
    nen: -0.5,
  });
  than(t, LAM, { v: 1 });
  mat(t, { da: DA.gia, tuoi: 0.95, mat: "hien", mong: 0x2c6a80, may: BAC, mayY: [42.6, 38, 40], mayRong: 3.2, giauMieng: true }); // prettier-ignore
  // bóng mũ đổ lên trán
  t.hinh(P("46,40 50,28 62,21 76,22 85,31 84,34 75,29 62,29 52,35"), [DA.gia[0], DA.gia[0], DA.gia[1], DA.gia[1], DA.gia[2], DA.gia[2]], { phong: 4, vien: null }); // prettier-ignore
  coAo(t, dai(0x0e2230, 0x2f6480, 0x7cbcd4), dai(0x4a7890, 0xb8e0f0, 0xffffff), 5);
  // mũ trùm: chóp nhọn lệch sau, vành nẹp sáng
  t.hinh(P("48,90 38,78 34,52 36,28 44,12 54,1 60,-3 74,6 85,17 91,32 93,48 88,34 78,23 64,19 52,26 46,40 45,58 48,72 54,82"), LAM, { phong: 10, them: nep([[P("60,0 46,16 39,40 40,66"), 2.2, 0.3], [P("66,4 54,14 45,28"), 1.8, 0.24]]) }); // prettier-ignore
  t.hinh(P("91,42 95,60 91,80 84,92 78,90 86,76 89,60"), LAM, { phong: 5, nen: -0.1 });
  for (const s of ["54,83 47,72 44,58 45,40 52,26 64,19 78,22.6 88,34 90.6,44"]) {
    t.net(P(s), VIEN, 4.4);
    t.net(P(s), 0x8cc4d8, 2.6);
    t.net(P(s), 0xe4f8ff, 1);
  }
  // râu dài chẻ sóng
  t.hinh(P("50,64 57,69 64,66 73,64 80,66 84,62 85,78 81,96 77,112 69,127 64,113 56,98 50,80"), BAC, { phong: 12, them: soi(trucRau(69, 18), 1.8) }); // prettier-ignore
  t.hinh(P("73,63 66,65 60,71 56,82 63,79 70,71 74,68 79,73 83,82 84,72 80,65"), BAC, { phong: 5, nen: 0.1, vien: BAC[1] }); // prettier-ignore
  t.net(P("70,71 73,72 76,71"), DA.gia[1], 1.6);
  namNgon(t, 108, 98, DA.gia);
  t.hinh(P("100,120 126,118 140,140 90,140"), LAM, { phong: 8 });
  t.net(P("99,121 112,118.6 127,118"), 0x8cc4d8, 2.4);
  return t.s;
}

/** CD-13 Mộc Diên, lão đan sư: tóc bạc búi kim quan, râu chẻ đôi, quạt lá, lò đan bốc khói lục. */
function mocDien() {
  const t = new Tranh();
  const DAT = dai(0x3c220e, 0xa46e34, 0xe0b070);
  const NGA = dai(0x8a7440, 0xf0deb0, 0xfffcf0);
  gay(t, BAC);
  // quạt lá: phiến tròn xoè gân từ cuống
  t.hinh(P("108,82 96,72 90,56 92,38 101,26 112,22 123,28 128,42 127,60 119,74"), dai(0x4a5a1c, 0xa8b050, 0xf0f0a8), { phong: 9, them: (x, y) => { const g = Math.atan2(x - 109, 90 - y) * 15; return Math.abs(g - Math.round(g)) < 0.17 ? -0.34 : 0; } }); // prettier-ignore
  t.hinh(P("107,76 111,76 112,140 107,140"), GO, { phong: 3, thang: true });
  than(t, DAT);
  mat(t, { da: DA.gia, tuoi: 0.9, map: 0.5, mat: "hien", may: BAC, mayY: [43, 38, 39], mayRong: 3, giauMieng: true }); // prettier-ignore
  coAo(t, dai(0x6a5030, 0xd4bc88, 0xfff4d4), NGA, 8);
  t.hinh(P("62,12 76,15 84,26 83,31 74,24 62,25 52,34 47,48 42,46 41,31 48,18"), BAC, { phong: 9, them: soi((x, y) => (x * 0.5 + y) / 11) }); // prettier-ignore
  t.hinh(P("43,32 50,32 49,46 46,58 42,54"), BAC, { phong: 4, them: soi((x) => x / 5) });
  // búi + kim quan: hộp vàng bo tròn ôm búi, trâm xuyên ngang
  t.bauDuc(61, 7, 10, 8, BAC, { phong: 8, them: soi((x, y) => (x + y * 0.4) / 8) });
  t.net(P("38,14 61,12 86,8"), VANG[0], 4);
  t.net(P("38,14 61,12 86,8"), VANG[4], 2);
  t.hinh(P("50,21 49,12 53,6 61,3 69,6 73,12 72,21 61,24"), VANG, { phong: 6, them: nep([[P("57,4 54,12 55,22"), 1.4, 0.36], [P("65,4 68,12 67,22"), 1.4, 0.36]]) }); // prettier-ignore
  t.bauDuc(61, 14, 3.2, 4, dai(0x0e4a40, 0x40c0a0, 0xd0fff0), { phong: 4 });
  // râu chẻ đôi
  t.hinh(P("50,63 57,69 64,66 70,66 71,82 66,98 57,112 55,98 50,80"), BAC, { phong: 9, them: soi((x, y) => (x + y * 0.24) / 9, 1.4) }); // prettier-ignore
  t.hinh(P("69,66 74,64 80,66 84,62 86,78 86,94 82,110 76,98 71,82"), BAC, { phong: 9, them: soi((x, y) => (x - y * 0.14) / 8, 1.4), nen: -0.04 }); // prettier-ignore
  t.hinh(P("73,63 66,65 60,70 57,79 65,75 73,68 79,73 84,79 84,70 80,65"), BAC, { phong: 4, nen: 0.1, vien: BAC[1] }); // prettier-ignore
  t.net(P("70,70.6 73,71.6 76,70.6"), DA.gia[1], 1.6);
  // lò đan góc trái: nắp mở hé lửa, khói lục cuộn lên
  for (const [s, c] of [["16,98 10,86 18,76 11,64 17,54", 0x4aa060], ["22,98 27,86 20,78 25,68", 0x7cd488], ["17,96 12,86 19,77 13,66", 0xb8f4b0]]) t.net(P(s), c, [4, 2.6, 1]); // prettier-ignore
  t.hinh(P("6,100 34,100 37,106 3,106"), [0x8a2010, ...LUA, 0xffffff], { phong: 4, thang: true, nen: 0.1 }); // prettier-ignore
  t.hinh(P("5,96 12,90 28,90 35,96 30,99 10,99"), DONG, { phong: 5 });
  t.hinh(P("1,107 39,107 43,118 38,132 34,140 4,140 -2,130 -3,116"), DONG, { phong: 12, them: buou([[20, 121, 6, 6, -0.3]]) }); // prettier-ignore
  t.net(P("-2,112 20,115 42,112"), VANG[3], 2.4);
  t.bauDuc(20, 124, 5, 5, [0x8a2010, ...LUA, 0xffffff], { phong: 5 });
  namNgon(t, 99, 97, DA.gia);
  t.hinh(P("93,118 120,116 130,140 84,140"), DAT, { phong: 8 });
  t.net(P("92,119.6 106,117 121,116.6"), NGA[3], 3.4);
  return t.s;
}

/** CD-14 Tô Linh Ấn, lão phù sư: mũ cao sẫm đính ngọc, ria rủ, râu dê, hai ngón kẹp lá phù vàng nét son. */
function toLinhAn() {
  const t = new Tranh();
  const TIM = dai(0x24163a, 0x7050a0, 0xb898dc);
  const NHAT = dai(0x5c4c80, 0xc8b8e8, 0xffffff);
  gay(t, BAC);
  than(t, TIM);
  mat(t, { da: DA.gia, tuoi: 0.85, map: -0.5, mat: "thuong", may: BAC, mayY: [40, 37, 41], mayRong: 2.8, cuoi: 0.6 }); // prettier-ignore
  coAo(t, dai(0x4c4460, 0xc0b8d0, 0xffffff), NHAT, 8);
  // bút lông gài sau tai
  t.net(P("28,34 40,45 52,53"), GO[0], 4);
  t.net(P("28,34 40,45 52,53"), GO[4], 2);
  t.hinh(P("30,38 22,33 13,24 24,27 33,33"), DEN, { phong: 3 });
  t.net(P("14,25 18,29"), 0xc83028, 2);
  // ria rủ + râu dê
  for (const [s, r] of [["72,64.6 65,66 60,71 57,86", [3, 3, 1]], ["75,64.6 81,66 85,72 86,85", [3, 2.6, 1]]]) { t.net(P(s), BAC[0], r.map((v) => v + 1.6)); t.net(P(s), BAC[4], r); } // prettier-ignore
  t.hinh(P("67,74 73,73 77,75 77,86 72,104 68,88"), BAC, { phong: 5, them: soi((x) => x / 4) });
  // tóc mai + mũ cao
  t.hinh(P("43,30 51,28 50,42 47,55 42,50"), BAC, { phong: 5, them: soi((x) => x / 6) });
  t.hinh(P("45,24 41,2 47,-3 79,-3 84,3 82,24 64,20"), DEN, { phong: 9, thang: true, nen: 0.02, them: nep([[P("62,-2 61,8 62,22"), 1.8, 0.3]]) }); // prettier-ignore
  t.hinh(P("40,27 52,21 66,19 79,21 87,27 87,34 78,28.6 66,27 52,29 40,36"), DEN, {
    phong: 4,
    nen: 0.16,
  });
  t.net(P("42,29 53,23 66,21 79,23 86,29"), TIM[4], 1);
  t.hinh(P("66,6 71,12 66,19 61,12"), NGOC, { phong: 5, thang: true });
  // lá phù: giấy vàng, đầu ấn đỏ, nét son ngoằn ngoèo (không phải chữ)
  const giay = t.hinh(P("96,8 119,4 124,62 102,66"), dai(0xa06a18, 0xf4d060, 0xfff4b8), { phong: 3, thang: true, them: (x, y) => ((x + y * 3) % 31 === 0 ? -0.14 : 0) }); // prettier-ignore
  const SON = 0xc02818;
  t.hinh(P("102,12 114,10 115,19 103,21"), dai(0x801010, 0xc02818, 0xf06040), { phong: 2, thang: true, vien: null }); // prettier-ignore
  t.net(P("108,23 104,29 114,32 105,38 116,42 108,47 113,54"), SON, 2, giay);
  t.net(P("101,33 103,45 107,58"), SON, 1, giay);
  t.net(P("118,28 118,40 118,54"), SON, 1, giay);
  for (const [x, y] of [[91, 18], [127, 40], [94, 52], [126, 14]]) t.net([[x, y - 1], [x, y + 1]], 0xffe890, 1); // prettier-ignore
  kep(t, 107, 57, DA.gia);
  t.hinh(P("99,86 116,85 121,96 130,140 88,140 95,100"), TIM, { phong: 9, them: nep([[P("104,92 100,112 98,136"), 2.4, 0.3]]) }); // prettier-ignore
  t.hinh(P("96,84 118,82 121,91 95,93"), NHAT, { phong: 3 });
  return t.s;
}

/** `id` = mã NPC ở `shared/src/npcs.ts`, `than` = thân 36x42 tự làm cùng người. Chưa ai trong lô này có chân dung ở game. */
export const CHAN_DUNG_2 = [
  { ma: "CD-08", id: "tho_ren_suong", than: "NPC-09", ten: "Hồ Thiết", ve: hoThiet, chu_thich: "thợ rèn Vọng Sương: da sạm, khăn đỏ trùm đầu thắt nút, râu nâu, áo đỏ đất, tạp dề đen, giơ kìm kẹp phôi sắt nung sáng" }, // prettier-ignore
  { ma: "CD-09", id: "tram_truong_han", than: "NPC-10", ten: "Thôi Tuyết Phong", ve: tramTruongHan, chu_thich: "trạm trưởng Hàn Vân: mũ lông sói xám chóp lam đính ngọc, cổ lông, râu bạc, áo lam băng khuy ngọc, gậy treo đèn ánh lam đọng tuyết" }, // prettier-ignore
  { ma: "CD-10", id: "lai_buon_han", than: "NPC-11", ten: "Kỳ Thiên Lộc", ve: laiBuonHan, chu_thich: "lái buôn Hàn Vân: mũ da che tai lót lông ngà, mặt nhẵn tươi cười, áo lam xám nẹp vàng, gùi vải, hai ngón kẹp một đồng tiền sáng" }, // prettier-ignore
  { ma: "CD-11", id: "tho_ren_han", than: "NPC-12", ten: "Lô Băng Thiết", ve: thoRenHan, chu_thich: "thợ rèn Hàn Vân: khăn choàng lam trùm đầu phủ hai vai, râu xám, áo màu mận, tạp dề xám thép, dựng búa lớn bên vai" }, // prettier-ignore
  { ma: "CD-12", id: "thu_mon", than: "NPC-13", ten: "Huyền Cơ", ve: huyenCo, chu_thich: "thủ môn bí cảnh: mũ áo lam trùm đầu nẹp sáng, trán khuất bóng, râu bạc dài, gậy cong treo đèn vàng có quầng và tua đỏ" }, // prettier-ignore
  { ma: "CD-13", id: "lao_dan", than: "NPC-14", ten: "Mộc Diên", ve: mocDien, chu_thich: "lão đan sư: tóc bạc búi kim quan đính ngọc, râu chẻ đôi, áo vàng đất viền ngà, tay cầm quạt lá, lò đan đỏ lửa bốc khói lục" }, // prettier-ignore
  { ma: "CD-14", id: "lao_phu", than: "NPC-15", ten: "Tô Linh Ấn", ve: toLinhAn, chu_thich: "lão phù sư: mũ cao sẫm đính ngọc, ria rủ râu dê bạc, bút lông gài tai, áo tím nẹp tím nhạt, hai ngón kẹp lá phù vàng nét son" }, // prettier-ignore
];
