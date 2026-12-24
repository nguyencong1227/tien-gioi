// CHÂN DUNG hộp thoại lô bốn (CD-20..27, #2378): lão tiều phu Lãng Hoang, sáu người Uy Vân Kinh, thợ rèn Bến Vong Xuyên. Cùng khuôn mặt, đèn và
// dải màu với ba lô trước; áo, mũ, đồ cầm theo thân NPC-21..28 tự làm (`uy-van.mjs`).
import { buou, dai, nep, soi, Tranh, VIEN } from "./chan-dung-khung.mjs";
import { BAC, coAo, DA, DEN, GO, mat, namNgon, nonLa, than, THEP, trucRau, VANG, XAM } from "./chan-dung.mjs"; // prettier-ignore
import { gay, kep, LUA, NAU, P, rauNgan, tapDe } from "./chan-dung-2.mjs";
import { DA_NU, matNu, thang } from "./chan-dung-3.mjs";

const GIAY = dai(0x8a6c40, 0xeadcb0, 0xfffbe6);
const DO = dai(0x4a0c14, 0xc02c2c, 0xff8c68);

/** Vảy xếp so le (giáp, da cá): mép cong tối, giữa phiến sáng. */
const vay = (w, h) => (x, y) => {
  const r = Math.floor(y / h);
  const u = ((((x + (r & 1) * (w / 2)) % w) + w) % w) - w / 2;
  const d = y - r * h - h * (1 - ((2 * u) / w) ** 2 * 0.7);
  return Math.abs(d) < 0.8 ? -0.7 : d < 0 ? 0.16 : 0.02;
};

/** CD-20 Lạc Thanh Sơn, lão tiều phu: nón lá, râu bạc dài, đòn gánh ngang vai, hai bó củi, rìu cắm trong bó bên phải. */
function lacThanhSon() {
  const t = new Tranh();
  const AO = dai(0x2c2414, 0x7e6c48, 0xc2b486);
  gay(t, BAC);
  than(t, AO, { v: -2 });
  // miếng vá khâu tay
  t.hinh(P("34,110 47,108 49,121 36,123"), dai(0x4a4026, 0xa89668, 0xe0d2a4), { phong: 3, thang: true }); // prettier-ignore
  for (const [x, y] of [[37, 111], [43, 110], [47, 114], [48, 119], [41, 121], [36, 116]]) t.net([[x, y - 1], [x, y + 1]], AO[0], 1); // prettier-ignore
  // đòn gánh tre võng hai đầu, nằm sau gáy
  t.hinh(P("-6,95 14,89 40,84 66,82 92,84 114,89 134,95 134,101 114,95 92,90 66,88 40,90 14,95 -6,101"), dai(0x5a3c14, 0xc09a50, 0xf4dc9c), { phong: 4, them: (x) => (x % 22 < 1.4 ? -0.4 : 0) }); // prettier-ignore
  mat(t, { da: DA.ram, map: -0.5, tuoi: 0.95, mat: "hien", may: BAC, mayY: [42, 38, 40], mayRong: 3, giauMieng: true }); // prettier-ignore
  coAo(t, dai(0x5a5440, 0xd0c4a0, 0xfaf4dc), dai(0x6a5630, 0xc8b48a, 0xf8ecc8), 6);
  // râu dài + ria rẽ hai bên
  t.hinh(P("48,60 56,69 64,66 73,64 80,66 85,61 86,78 82,96 76,112 70,126 63,112 56,96 49,78"), BAC, { phong: 12, them: soi(trucRau(69, 19), 1.8) }); // prettier-ignore
  t.hinh(P("73,63 65,65 58,72 55,84 63,80 70,71 74,68 80,73 86,83 86,72 80,65"), BAC, { phong: 5, nen: 0.1, vien: BAC[1] }); // prettier-ignore
  t.net(P("70,71 73,72 76,71"), DA.ram[1], 1.6);
  t.net(P("46,36 48,58 58,80"), 0x6a5630, 1.6);
  nonLa(t);
  // rìu cắm trong bó củi bên phải
  t.hinh(P("111,52 116,52 116,110 110,110"), GO, { phong: 3, thang: true });
  t.hinh(P("108,52 118,51 119,64 108,65"), THEP, { phong: 4, thang: true });
  t.hinh(P("108,53 98,48 95,58 98,70 108,64"), THEP, { phong: 5, thang: true, nen: 0.08 });
  t.net(P("97.4,50 95.4,58 97.4,67"), 0xffffff, 1);
  // hai bó củi: khúc tròn đầu cắt sáng, dây buộc
  for (const x0 of [2, 102]) {
    for (let i = 0; i < 5; i++) {
      const [x, y] = [x0 + i * 5.4, 104 + [3, 0, 4, 1, 5][i]];
      t.hinh(P(`${x - 1},${y} ${x + 5},${y} ${x + 5},140 ${x - 1},140`), i % 2 ? GO : NAU, { phong: 3, thang: true, them: soi((_u, v) => v / 16) }); // prettier-ignore
      t.bauDuc(x + 2, y, 3.4, 2.6, GIAY, { phong: 3, vien: GO[0] });
      t.s.set(Math.round(x + 2), Math.round(y), GO[3]);
    }
    t.net(P(`${x0 - 2},120 ${x0 + 12},122 ${x0 + 26},120`), 0x3a2414, 4);
    t.net(P(`${x0 - 2},120 ${x0 + 12},122 ${x0 + 26},120`), 0xd8c088, 2);
    for (const x of [x0 + 4, x0 + 20]) t.net([[x0 + 12, 92], [x, 104]], 0xd8c088, 1); // prettier-ignore
  }
  return t.s;
}

/** CD-21 Lỗ Trọng, đô úy giữ cổng nam: mũ trụ thép ngù đỏ, râu quai nón đen, giáp vảy, áo choàng đỏ, đao bản lớn dựng bên vai. */
function loTrong() {
  const t = new Tranh();
  // áo choàng sau vai
  t.hinh(P("44,82 22,88 4,102 -6,140 134,140 126,104 108,90 84,82"), DO, { phong: 10, them: nep([[P("18,94 10,112 6,134"), 3, 0.4], [P("112,96 118,112 122,134"), 3, 0.36]]) }); // prettier-ignore
  // đao bản lớn: lưỡi rộng vát mũi, sống dày, rãnh máu
  t.hinh(P("97,84 95,40 95,16 104,6 122,0 121,84"), THEP, { phong: 7, thang: true, nen: 0.04 });
  t.hinh(P("113,8 122,2 121,84 113,84"), THEP, { phong: 3, thang: true, nen: -0.22, vien: null });
  thang(t, [113, 9], [113, 83], THEP[1], 1);
  thang(t, [97, 18], [98, 82], 0xffffff, 1);
  gay(t, DEN);
  mat(t, {
    da: DA.hong,
    map: 2,
    mat: "du",
    may: DEN,
    mayY: [37, 38, 42],
    mayRong: 3.8,
    tuoi: 0.55,
  });
  // giáp vảy + viền cổ vàng
  t.hinh(P("40,90 54,98 66,101 80,96 92,90 102,140 30,140"), THEP, { phong: 9, nen: -0.12, them: vay(9, 8) }); // prettier-ignore
  t.hinh(P("44,82 56,92 68,95 82,86 87,92 74,103 56,101 39,90"), VANG, { phong: 4 });
  rauNgan(t, DEN, 88);
  // cầu vai mặt sáng, đinh vàng
  for (const [cx, n] of [
    [20, 0.06],
    [110, -0.1],
  ]) {
    // prettier-ignore
    for (const [d, r] of [[0, 19], [-10, 15]]) t.hinh(P(`${cx - r},${115 + d} ${cx - r * 0.7},${101 + d} ${cx},${96 + d} ${cx + r * 0.7},${101 + d} ${cx + r},${115 + d} ${cx},${120 + d}`), THEP, { phong: 8, nen: n }); // prettier-ignore
    t.bauDuc(cx, 97, 4, 4, VANG, { phong: 4 });
  }
  // dây choàng đỏ cài hai khuy
  t.net(P("36,98 52,108 68,111 84,108 97,98"), DO[0], 5);
  t.net(P("36,98 52,108 68,111 84,108 97,98"), DO[4], 2.6);
  // mũ trụ: chỏm thép, sống vàng, vành vàng, cánh che má loe
  t.hinh(P("40,34 50,34 51,48 48,62 40,70 30,68 35,54 37,44"), THEP, { phong: 6 });
  t.hinh(P("84,34 90,34 93,48 98,60 90,62 86,54"), THEP, { phong: 4, nen: -0.16 });
  t.hinh(P("39,34 41,20 51,9 64,5 78,9 86,20 89,34 64,28"), THEP, { phong: 14, them: buou([[52, 17, 6, 5, 0.24]]) }); // prettier-ignore
  t.hinh(P("61,5 68,5 72,16 73,28 66,29 63,16"), VANG, { phong: 3 });
  t.hinh(P("37,31 51,25 66,23 80,25 90,31 90,37 78,31 66,29.4 52,31 38,38"), VANG, { phong: 4 });
  // ngù đỏ: chùm lông xoè từ chóp, rủ xuống hai bên chỏm
  t.hinh(P("65,-2 56,0 48,7 44,18 49,16 50,21 55,14 57,19 61,11 65,16 69,11 73,18 75,13 80,19 81,14 86,17 81,6 74,0"), DO, { phong: 6, them: soi((x, y) => Math.atan2(x - 65, y + 8) * 2.6, 1, 0.3) }); // prettier-ignore
  t.bauDuc(65, 1, 4.4, 3.4, VANG, { phong: 4 });
  // chắn tay + hai tay
  t.hinh(P("90,82 125,82 127,90 89,90"), VANG, { phong: 3 });
  t.hinh(P("104,89 112,89 112,100 104,100"), DO, { phong: 3, thang: true });
  namNgon(t, 99, 93, DA.hong);
  t.hinh(P("94,113 119,111 128,140 88,140"), THEP, { phong: 7, them: (_x, y) => (y % 9 < 1.4 ? -0.4 : 0) }); // prettier-ignore
  return t.s;
}

/** CD-22 Đàm bà, bán đèn đỏ ba mươi năm: bà lão trùm khăn đỏ gạch, tóc bạc rẽ ngôi, sào treo hai đèn lồng đỏ sáng. */
function damBa() {
  const t = new Tranh();
  const AO = dai(0x34180e, 0x8e5238, 0xcf9470);
  const KH = dai(0x4c1a14, 0xb04c3a, 0xec9478);
  // sào + tay treo
  t.hinh(P("117,4 122,4 124,140 118,140"), GO, { phong: 3, thang: true });
  t.net(P("122,8 110,6 98,9"), GO[0], 4.4);
  t.net(P("122,8 110,6 98,9"), GO[4], 2);
  // hai đèn: bụng tròn đỏ có gân, lõi sáng, nắp vàng, tua
  const den = (x, y) => {
    t.net(P(`${x},${y - 18} ${x},${y - 11}`), 0x5a3a20, 1);
    t.hinh(P(`${x - 9},${y - 10} ${x + 9},${y - 10} ${x + 13},${y} ${x + 9},${y + 10} ${x - 9},${y + 10} ${x - 13},${y}`), [0x6a0c14, 0xb01c1c, 0xe03424, 0xff6a30, 0xffb450, 0xfff0a0], { phong: 9, them: buou([[x, y, 6, 7, 0.34]]) }); // prettier-ignore
    for (const d of [-7, 7]) t.net(P(`${x + d * 0.6},${y - 9} ${x + d},${y} ${x + d * 0.6},${y + 9}`), 0x8c1418, 1); // prettier-ignore
    t.hinh(P(`${x - 7},${y - 13} ${x + 7},${y - 13} ${x + 7},${y - 9} ${x - 7},${y - 9}`), VANG, { phong: 2, thang: true }); // prettier-ignore
    t.hinh(P(`${x - 6},${y + 9} ${x + 6},${y + 9} ${x + 6},${y + 13} ${x - 6},${y + 13}`), VANG, { phong: 2, thang: true }); // prettier-ignore
    for (const d of [-2, 0, 2]) t.net(P(`${x + d},${y + 14} ${x + d * 1.4},${y + 20}`), d ? 0xd03028 : 0xffc050, 1); // prettier-ignore
  };
  den(103, 28);
  den(103, 72);
  // lòng khăn, thân, mặt
  t.hinh(P("50,10 40,24 36,46 37,70 46,90 82,90 89,66 89,40 83,18 68,8"), KH, { phong: 8, nen: -0.42 }); // prettier-ignore
  than(t, AO, { v: -7 });
  mat(t, { da: DA.gia, tuoi: 1, mat: "hien", may: BAC, mayY: [42, 38.4, 40], mayRong: 1.6, cuoi: 2, moi: 0xb8604e }); // prettier-ignore
  coAo(t, dai(0x5a4030, 0xd8c0a0, 0xfff0d8), dai(0x7a5a20, 0xe8c668, 0xfff4bc), 5);
  // tóc bạc rẽ ngôi lộ dưới khăn
  t.hinh(P("63,18 72,18 82,26 84,36 76,28 65,25 55,31 49,42 45,44 47,28"), BAC, { phong: 5, them: soi((x, y) => (x * 0.5 + y) / 9) }); // prettier-ignore
  // khăn: chỏm + vành ôm mặt, thắt dưới cằm, vạt phủ vai
  t.hinh(P("38,50 40,24 51,9 66,4 80,9 88,22 89,36 85,27 76,21 62,20 51,27 46,42 45,58 49,72 58,84 66,91 58,98 47,90 40,74"), KH, { phong: 9, them: nep([[P("66,5 52,14 43,32 41,58"), 2, 0.3], [P("72,8 62,13 53,22"), 1.6, 0.2]]) }); // prettier-ignore
  t.hinh(P("89,36 91,54 88,70 80,83 70,93 63,92 72,84 80,74 85,62 87,48"), KH, { phong: 4, nen: -0.1 }); // prettier-ignore
  t.hinh(P("60,90 48,92 28,98 16,112 30,116 48,108 64,100"), KH, { phong: 7, them: nep([[P("56,94 38,102 24,112"), 2.2, 0.34]]) }); // prettier-ignore
  t.hinh(P("68,90 82,92 98,98 106,110 94,113 80,106 66,100"), KH, { phong: 7, nen: -0.06 });
  t.hinh(P("61,98 56,116 63,121 67,102"), KH, { phong: 4 });
  t.hinh(P("68,99 74,117 80,113 73,98"), KH, { phong: 4, nen: -0.1 });
  t.bauDuc(66, 95, 6, 5.4, KH, { phong: 5, nen: 0.06 });
  namNgon(t, 109, 98, DA.gia);
  t.hinh(P("104,118 128,116 140,140 94,140"), AO, { phong: 8 });
  t.hinh(P("102,115 128,113 129,120 103,122"), dai(0x7a5a20, 0xe8c668, 0xfff4bc), { phong: 3 });
  return t.s;
}

/** CD-23 Cố Tẫn, lính ải trẻ: đuôi ngựa buộc cao, dải trán đỏ, sẹo má, giáp cũ nứt, đá mài miết trên lưỡi đao toé lửa. */
function coTan() {
  const t = new Tranh();
  const TOC = dai(0x0e0a10, 0x2c2630, 0x6e6272);
  const AO = dai(0x401a10, 0xb0583a, 0xe89a70);
  const GIAP = dai(0x261e18, 0x6e5e4e, 0xb4a088);
  // đuôi ngựa hất ra sau + hai đuôi dải đỏ
  t.hinh(P("52,8 40,0 26,2 14,14 10,32 14,50 20,58 20,44 26,54 27,38 34,44 34,28 44,20 56,16"), TOC, { phong: 8, them: soi((x, y) => (x * 0.7 - y * 0.35) / 7) }); // prettier-ignore
  t.hinh(P("42,33 30,38 20,50 16,66 24,62 34,48 44,40"), DO, { phong: 3 });
  t.hinh(P("43,36 36,46 33,62 36,74 41,66 41,52 46,42"), DO, { phong: 3, nen: -0.12 });
  gay(t, TOC);
  than(t, AO, { v: 1 });
  const da = mat(t, { da: DA.hong, map: -0.5, mat: "thuong", mong: 0x4a3020, may: DEN, mayY: [38.6, 37.4, 41], mayRong: 3, moi: 0xb0604e }).da; // prettier-ignore
  // sẹo ngang má gần
  t.net(P("49,51 54,57 58,65"), 0x8c3c30, 1.6, da);
  t.net(P("50.4,50.6 55.4,56.4 59.4,64"), 0xffd8bc, 1, da);
  coAo(t, dai(0x50443c, 0xb8a898, 0xf0e4d4), dai(0x6a4c28, 0xd8b078, 0xfff0cc), 5);
  // giáp cũ quá khổ: yếm nứt, miếng vá, cầu vai xệ
  t.hinh(P("36,96 50,102 66,120 82,102 97,96 104,140 28,140"), GIAP, { phong: 8, thang: true });
  t.net(P("40,104 47,113 44,122 52,132"), GIAP[0], 1.6);
  t.net(P("47,113 56,117"), GIAP[0], 1);
  for (const [cx, n] of [[18, 0.04], [111, -0.12]]) for (const [d, r] of [[0, 19], [-11, 14]]) t.hinh(P(`${cx - r},${117 + d} ${cx - r * 0.7},${103 + d} ${cx},${98 + d} ${cx + r * 0.7},${103 + d} ${cx + r},${117 + d} ${cx},${122 + d}`), GIAP, { phong: 7, nen: n }); // prettier-ignore
  t.net(P("12,93 17,99 15,106 21,112"), GIAP[0], 1.4);
  // tóc: chỏm vuốt ngược, mái lệch, dải trán
  t.hinh(P("43,38 43,21 52,9 65,5 78,9 85,20 86,32 76,24 64,24 53,30 48,42"), TOC, { phong: 11, them: soi((x, y) => (x * 0.5 + y) / 9) }); // prettier-ignore
  t.hinh(P("43,32 50,31 49,46 46,56 42,48"), TOC, { phong: 4 });
  t.hinh(P("50,3 58,2 60,14 52,17 47,11"), DO, { phong: 4 });
  t.hinh(P("42,31 54,26.6 68,25 80,27 85.6,31 85.6,36 78,32.6 67,30.6 54,32.4 42,37"), DO, { phong: 3, nen: 0.04 }); // prettier-ignore
  t.hinh(P("66,18 74,22 78,34 74,40 72,30 65,25"), TOC, { phong: 3 });
  // đao chéo ngang người: sống tối, lưỡi sáng, chuôi quấn đỏ
  t.hinh(P("26,138 34,128 122,70 128,62 126,82 40,140"), THEP, { phong: 7, thang: true });
  thang(t, [33, 130], [124, 69], 0xffffff, 1.6);
  thang(t, [42, 137], [125, 82], THEP[1], 1.6);
  t.hinh(P("20,126 27,121 40,138 33,143"), VANG, { phong: 3, thang: true });
  // đá mài + bàn tay đè
  t.hinh(P("70,106 112,78 119,89 78,117"), dai(0x20262e, 0x66727e, 0xb4c0cc), { phong: 3, thang: true }); // prettier-ignore
  t.hinh(P("92,104 104,96 116,100 124,114 134,140 100,140 94,122"), AO, { phong: 9, them: nep([[P("108,104 112,120 114,138"), 2.4, 0.3]]) }); // prettier-ignore
  t.hinh(P("89,98 99,90 110,90 115,99 108,109 97,112 90,107"), DA.hong, { phong: 7 });
  for (let i = 0; i < 4; i++) t.hinh(P(`${88 + i * 5},${103 - i * 3.4} ${87 + i * 5},${97 - i * 3.4} ${91 + i * 5},${95 - i * 3.4} ${96 + i * 5},${103 - i * 3} ${93 + i * 5},${107 - i * 3}`), DA.hong, { phong: 3, vien: DA.hong[0] }); // prettier-ignore
  t.hinh(P("96,113 110,108 118,104 121,109 112,115 99,120"), dai(0x6a4c28, 0xd8b078, 0xfff0cc), { phong: 3 }); // prettier-ignore
  // tia lửa mài
  for (const [x, y, u, v, c] of [[106, 76, 112, 66, 3], [110, 78, 121, 70, 2], [103, 74, 104, 62, 2], [114, 60, 116, 56, 1], [107, 54, 108, 50, 2], [122, 56, 124, 53, 1], [98, 66, 97, 60, 1], [118, 46, 119, 43, 2]]) thang(t, [x, y], [u, v], LUA[c], 1); // prettier-ignore
  return t.s;
}

/** CD-24 Thanh Tố, đạo cô dò tin: mũ trùm tím nẹp trắng, mạng mỏng che nửa mặt, giơ mảnh sổ xé dính máu, phất trần trắng vắt vai. */
function thanhTo() {
  const t = new Tranh();
  const TIM = dai(0x1c1638, 0x5c4a94, 0xa896dc);
  const TRANG = dai(0x6a6690, 0xe4e0f4, 0xffffff);
  const MANG = dai(0x54468a, 0xa898d4, 0xe4dcfa);
  // phất trần: chùm lông trắng rủ sau vai trái, cán chéo
  t.hinh(P("26,40 14,44 5,60 2,84 4,108 10,98 14,112 20,96 24,106 30,84 33,60"), TRANG, { phong: 8, them: soi((x, y) => (x + (y - 40) * 0.12) / 6, 1, 0.3) }); // prettier-ignore
  t.hinh(P("23,32 33,30 35,42 24,45"), VANG, { phong: 3 });
  t.hinh(P("26,18 31,17 34,32 27,33"), GO, { phong: 3 });
  t.hinh(P("52,6 40,20 34,46 36,74 46,94 86,94 91,66 91,40 83,16 66,2"), TIM, { phong: 8, nen: -0.5 }); // prettier-ignore
  than(t, TIM, { v: -8, vai: 2 });
  matNu(t, { mong: 0x6a4aa0, may: DEN });
  coAo(t, dai(0x54468a, 0xb8acdc, 0xf4f0ff), TRANG, 5);
  // tóc mái rẽ
  t.hinh(P("62,17 73,18 82,27 84,38 78,30 68,25 58,30 51,40 46,48 45,32"), dai(0x120c1a, 0x30263c, 0x70608a), { phong: 5, them: soi((x, y) => (x * 0.6 + y) / 8) }); // prettier-ignore
  // mạng che: mép trên ôm sống mũi, rủ thẳng xuống dưới cằm, nếp dọc mảnh
  const m = t.hinh(P("44,53 56,57 68,56 78,52 85,52 85,66 80,80 76,92 64,95 54,90 47,74"), MANG, { phong: 12, nen: 0.02, them: nep([[P("56,59 58,74 62,92"), 1.8, 0.26], [P("70,60 71,74 70,93"), 1.8, 0.22], [P("79,56 78,70 75,88"), 1.6, 0.2]]) }); // prettier-ignore
  t.net(P("44,54 56,58 68,57 78,53 85,53"), 0xfaf6ff, 1.6, m);
  // mũ trùm + nẹp trắng + trâm vàng nạm ngọc trên trán
  t.hinh(P("48,92 38,80 34,52 36,28 45,11 56,3 66,2 78,8 87,20 91,36 91,50 87,34 78,22 64,18 52,25 46,40 45,58 48,74 55,86"), TIM, { phong: 10, them: nep([[P("62,3 47,17 40,40 41,66"), 2.2, 0.3], [P("68,5 56,13 47,27"), 1.8, 0.24]]) }); // prettier-ignore
  t.hinh(P("91,42 94,60 90,80 83,93 77,91 85,76 88,60"), TIM, { phong: 5, nen: -0.1 });
  for (const [c, w] of [[VIEN, 4.4], [TRANG[2], 2.8], [0xffffff, 1]]) t.net(P("55,86 47,73 44.4,58 45.4,40 52,25.6 64,18.4 78,22.4 87,34 90.4,48"), c, w); // prettier-ignore
  t.hinh(P("60,13 70,12 74,20 66,25 58,20"), VANG, { phong: 4 });
  t.bauDuc(66, 18, 3, 3.4, dai(0x0e4a40, 0x40c0a0, 0xd0fff0), { phong: 4 });
  // mảnh sổ xé: mép răng cưa, dòng mực, vết máu; hai ngón kẹp
  const so = t.hinh(P("97,30 102,33 107,29 112,33 118,28 123,31 125,58 124,78 119,75 114,80 109,76 104,80 98,77 96,54"), GIAY, { phong: 3, thang: true, nen: 0.06 }); // prettier-ignore
  for (const [y, w] of [[39, 20], [45, 16], [51, 20], [57, 11]]) t.net([[101, y], [101 + w, y - 0.6]], 0x6a5038, 1.6, so); // prettier-ignore
  t.bauDuc(117, 66, 6, 5, [0x6a0c18, 0x8c141e, 0xa81c26, 0xb42430, 0xc83840, 0xd85050], { phong: 5, vien: null }); // prettier-ignore
  t.net(P("117,68 118,73 117.4,76"), 0xa81c26, 2, so);
  kep(t, 103, 72, DA_NU);
  t.hinh(P("97,101 114,100 122,114 132,140 88,140 93,116"), TIM, { phong: 9, them: nep([[P("104,106 101,122 98,138"), 2.4, 0.3]]) }); // prettier-ignore
  t.hinh(P("95,99 116,97 119,105 94,108"), TRANG, { phong: 3 });
  return t.s;
}

/** CD-25 Tạ Hoài Chu, phong chủ ghi sổ: mũ quan đen hai cánh ngang, mặt tái, ria rủ, áo đen viền đỏ, sổ mở, bút lông nhỏ giọt mực đỏ đen. */
function taHoaiChu() {
  const t = new Tranh();
  const S = dai(0x6a5460, 0xdcc8bc, 0xfcf2ea);
  const AO = dai(0x14141e, 0x363648, 0x747492);
  const MU = dai(0x0e0a12, 0x282230, 0x625a6e);
  // hai cánh mũ ngang, đầu nở
  t.hinh(P("48,16 26,17 10,13 3,17 3,24 10,27 26,22 48,22"), MU, { phong: 4 });
  t.hinh(P("80,16 102,17 118,13 125,17 125,24 118,27 102,22 80,22"), MU, { phong: 4 });
  gay(t, DEN);
  than(t, AO);
  mat(t, { da: S, map: -1.5, mat: "hien", mong: 0x5a1c24, may: DEN, mayY: [38, 37, 40.6], mayRong: 2, tuoi: 0.6, moi: 0x9c6468 }); // prettier-ignore
  coAo(t, dai(0x54545c, 0xc0bcc4, 0xffffff), DO, 6);
  // ria rủ dài hai bên mép + râu dê mảnh
  t.net(P("73,65 67,65.6 62,70 60,80"), DEN[1], [2.4, 2, 1]);
  t.net(P("75,65 80,66 82,71 82,80"), DEN[1], [2.4, 1.8, 1]);
  t.hinh(P("69,74 73,73.4 77,74.6 76,86 72,99 69,87"), DEN, { phong: 4, them: soi((x) => x / 4) });
  // mũ quan: bậc trước thấp, bậc sau cao, đai vàng, hạt đỏ
  t.hinh(P("43,31 50,30 49,45 47,56 42,48"), DEN, { phong: 4 });
  t.hinh(P("47,20 48,2 54,-4 76,-4 81,3 82,20"), MU, { phong: 8 });
  t.hinh(P("41,30 43,14 52,10 66,9 80,11 86,17 87,30 64,24"), MU, { phong: 9, nen: 0.06 });
  t.hinh(P("40,29 52,24 66,22 79,24 87.4,29 87.4,34 78,29.6 66,27.4 52,29.4 40,35"), VANG, { phong: 3 }); // prettier-ignore
  t.bauDuc(69, 16.6, 4, 4.4, DO, { phong: 4 });
  // sổ mở: bìa đỏ sẫm, hai trang, dòng mực, vết son
  t.hinh(P("-6,108 28,112 58,106 66,136 34,148 -6,146"), dai(0x2c0a10, 0x6c1c26, 0xa84048), { phong: 3, thang: true }); // prettier-ignore
  const a = t.hinh(P("-6,104 14,104 29,110 34,142 -6,142"), GIAY, { phong: 6, thang: true });
  const b = t.hinh(P("29,110 42,103 56,102 63,132 48,136 34,142"), GIAY, { phong: 6, thang: true, nen: -0.1 }); // prettier-ignore
  for (const y of [110, 116, 122, 128, 134]) {
    thang(t, [2, y], [25, y + 3.4], 0x5a4438, 1, a);
    if (y > 113) thang(t, [35, y + 1], [53 + (y % 4), y - 4], 0x5a4438, 1, b);
  }
  t.hinh(P("38,106 45,103.6 47,109 40,111.6"), DO, { phong: 2, thang: true });
  // bút lông: ngọn chấm mực, giọt rơi xuống trang
  t.hinh(P("111,38 115,40 93,104 88,102"), GO, { phong: 3, thang: true });
  t.hinh(P("110,34 117,37 115,44 108,41"), VANG, { phong: 3 });
  t.hinh(P("87,99 95,102 91,110 82,119 83,108"), [0x20060c, 0x3a0c14, 0x5c121c, 0x7c1822, 0xa82c34, 0xd86058], { phong: 5 }); // prettier-ignore
  t.net(P("80,121 79.4,124"), 0x8c141e, 2);
  t.net(P("78,130 78,132"), 0x8c141e, 2);
  namNgon(t, 95, 76, S);
  t.hinh(P("96,97 113,93 124,108 136,140 92,140 96,116"), AO, { phong: 9, them: nep([[P("108,100 110,118 108,138"), 2.4, 0.3]]) }); // prettier-ignore
  t.hinh(P("94,95 113,91 116,98 95,103"), DO, { phong: 3 });
  return t.s;
}

/** CD-26 Mặc Lão Thiết, thợ rèn đồ đeo: kính vành đồng đẩy lên trán, râu xám chẻ đôi, tạp dề da, giơ ngọc bội đỏ treo dây. */
function macLaoThiet() {
  const t = new Tranh();
  const S = DA.hong;
  const AO = dai(0x241420, 0x643e54, 0xa87c92);
  gay(t, XAM);
  than(t, AO, { v: 1 });
  mat(t, { da: S, map: 1, tuoi: 0.75, mat: "thuong", may: XAM, mayY: [42, 38.4, 40.4], mayRong: 3, giauMieng: true }); // prettier-ignore
  t.hinh(P("48,84 64,97 80,84 77,99 66,108 54,100"), dai(0x4a4048, 0xb0a4a8, 0xece4e4), { phong: 8, nen: -0.12 }); // prettier-ignore
  tapDe(t, dai(0x1e120e, 0x523a2c, 0x8e6c50));
  // túi yếm cài búa nhỏ
  t.hinh(P("83,112 87,112 88,130 84,130"), GO, { phong: 2, thang: true });
  t.hinh(P("77,106 93,104 94,112 78,114"), THEP, { phong: 4, thang: true });
  t.hinh(P("73,122 95,120 97,140 74,140"), dai(0x1e120e, 0x523a2c, 0x8e6c50), { phong: 4, thang: true }); // prettier-ignore
  // râu chẻ đôi + ria
  t.hinh(P("48,60 56,69 64,66 70,66 71,82 65,98 57,110 54,97 49,80"), XAM, { phong: 9, them: soi((x, y) => (x + y * 0.24) / 9, 1.4), nen: 0.06 }); // prettier-ignore
  t.hinh(P("69,66 74,64 80,66 85,61 86,78 86,94 82,108 76,97 71,82"), XAM, { phong: 9, them: soi((x, y) => (x - y * 0.14) / 8, 1.4) }); // prettier-ignore
  t.hinh(P("73,63 66,65 60,70 57,79 65,75 73,68 79,73 84,79 84,70 80,65"), XAM, { phong: 4, nen: 0.14, vien: XAM[0] }); // prettier-ignore
  t.net(P("70,70.6 73,71.6 76,70.6"), S[1], 1.6);
  // tóc xám vuốt ngược + búi nhỏ, tóc mai
  t.bauDuc(58, 6, 9, 7, XAM, { phong: 8, them: soi((x, y) => (x + y * 0.4) / 7) });
  t.hinh(P("43,42 42,23 51,11 65,8 78,12 85,22 86,33 76,26 64,25 53,31 48,44"), XAM, { phong: 10, them: soi((x, y) => (x * 0.5 + y) / 10) }); // prettier-ignore
  t.hinh(P("43,34 50,33 49,48 47,60 42,52"), XAM, { phong: 4, them: soi((x) => x / 5) });
  // kính: quai da, hai tròng vành đồng
  t.net(P("41,31 54,25 68,23.4 80,25 87,30"), VIEN, 5.4);
  t.net(P("41,31 54,25 68,23.4 80,25 87,30"), NAU[3], 3.2);
  const KINH = dai(0x1c5870, 0x78c8dc, 0xf4ffff);
  for (const [x, y, r] of [
    [58, 24, 10],
    [78, 24, 8],
  ]) {
    // prettier-ignore
    t.bauDuc(x, y, r, 9, VANG, { phong: 4 });
    t.bauDuc(x, y, r - 3, 6, KINH, { phong: 7, vien: VANG[0], nen: -0.04 });
    t.net([[x - r * 0.4, y - 1], [x - 0.6, y - 4]], 0xffffff, 1.4); // prettier-ignore
  }
  t.net(P("67,23 70,23"), VANG[3], 3);
  // tay giơ dây ngọc bội: vòng ngọc đỏ khoét lỗ, nút vàng, tua
  t.hinh(P("104,66 121,66 127,88 134,140 98,140 101,96"), AO, { phong: 9, them: nep([[P("112,74 112,100 110,134"), 2.4, 0.3]]) }); // prettier-ignore
  t.hinh(P("101,62 122,61 124,69 101,71"), VANG, { phong: 3 });
  namNgon(t, 103, 42, S);
  t.net(P("104,56 99,62 98,72"), DO[4], 1.6);
  t.bauDuc(98, 84, 11, 11, [0x5a0814, 0x9c1424, 0xd42434, 0xf04848, 0xff8a78, 0xffe0d0], { phong: 6 }); // prettier-ignore
  t.bauDuc(98, 84, 4, 4, AO, { phong: 3, nen: -0.4 });
  t.hinh(P("94,70 102,70 102,75 94,75"), VANG, { phong: 2 });
  t.bauDuc(98, 98, 3.4, 3.4, VANG, { phong: 3 });
  for (const d of [-3, -1, 1, 3]) t.net(P(`${98 + d * 0.5},101 ${98 + d},116`), d % 3 ? VANG[4] : VANG[2], 1); // prettier-ignore
  t.net(P("87,70 87,75"), 0xffffff, 1);
  t.net(P("85,72.6 90,72.6"), 0xffffff, 1);
  return t.s;
}

/** CD-27 Hải Lão Thiết, thợ rèn bến nước: khăn vảy giao long, râu dài xanh bạc, tạp dề da cá, lưỡi kiếm nung lửa xanh, chậu lửa ma. */
function haiLaoThiet() {
  const t = new Tranh();
  const S = DA.ram;
  const AO = dai(0x10242e, 0x3a6072, 0x7cb0c0);
  const RAU = dai(0x44606c, 0xacc4ca, 0xf4ffff);
  const VAY = dai(0x123848, 0x3c90a8, 0xb4f0f4);
  const MA = [0x146090, 0x28a0d0, 0x4ad8f0, 0x8cf4ff, 0xd0ffff, 0xffffff];
  // đuôi khăn hình vây cá
  t.hinh(P("44,26 28,14 12,12 20,22 8,28 20,34 10,44 26,44 22,56 36,48 46,38"), VAY, { phong: 7, thang: true, them: soi((x, y) => Math.atan2(y - 32, x - 46) * 2.4, 1, 0.34) }); // prettier-ignore
  gay(t, RAU);
  than(t, AO, { v: 3 });
  mat(t, { da: S, map: 1, tuoi: 0.9, mat: "du", mong: 0x2c8aa0, may: RAU, mayY: [41, 38, 41], mayRong: 3.4, giauMieng: true }); // prettier-ignore
  tapDe(t, dai(0x14262e, 0x335460, 0x6c98a4));
  t.hinh(P("42,113 91,113 97,140 36,140"), dai(0x14262e, 0x3e6876, 0x86bcc6), { phong: 6, thang: true, vien: null, them: vay(9, 8) }); // prettier-ignore
  // râu dài gợn sóng
  t.hinh(P("48,60 56,69 64,66 73,64 80,66 85,61 87,78 83,92 82,106 73,118 69,130 63,118 57,104 55,92 48,78"), RAU, { phong: 12, them: soi((x, y) => (x - 69 + Math.sin(y / 7) * 2.4) / Math.max(5, 19 - Math.max(0, y - 74) * 0.16), 1.8) }); // prettier-ignore
  t.hinh(P("73,63 65,65 58,72 55,84 63,80 70,71 74,68 80,73 86,83 86,72 80,65"), RAU, { phong: 5, nen: 0.1, vien: RAU[1] }); // prettier-ignore
  t.net(P("70,71 73,72 76,71"), S[1], 1.6);
  t.hinh(P("43,34 50,33 49,48 47,60 42,52"), RAU, { phong: 4, them: soi((x) => x / 5) });
  // khăn vảy + vành
  t.hinh(P("40,33 42,17 52,7 65,4 78,8 86,19 87,32 64,26"), VAY, { phong: 14, them: vay(8, 7) });
  t.hinh(P("39,31 52,25.6 66,23.4 80,25.6 88,31 88,36.6 78,31.6 66,29.4 52,31.4 39,38"), dai(0x0c2838, 0x24647c, 0x5cb4c4), { phong: 4 }); // prettier-ignore
  for (const [x, y] of [[46, 32], [55, 28.6], [66, 26.6], [76, 28.4], [84, 32]]) t.bauDuc(x, y, 2, 2, GIAY, { phong: 3, vien: null }); // prettier-ignore
  // lưỡi kiếm sừng giao nung xanh, quầng lửa liếm quanh
  t.hinh(P("98,88 92,66 97,50 92,36 99,22 98,8 108,-4 114,4 122,-2 122,20 127,34 122,50 127,66 121,88"), [MA[0], MA[0], MA[1], MA[1], MA[2], MA[2]], { phong: 6, vien: null, nen: -0.1 }); // prettier-ignore
  t.hinh(P("102,86 101,30 106,12 116,0 118,30 117,86"), MA, { phong: 6, thang: true, nen: 0.12 });
  thang(t, [106, 18], [106, 84], 0xffffff, 1.6);
  for (const y of [28, 44, 60, 74]) t.net(P(`110,${y + 5} 113,${y} 116,${y + 4}`), MA[1], 1);
  t.hinh(P("94,84 124,84 126,91 93,91"), GIAY, { phong: 3 });
  t.hinh(P("105,90 114,90 114,102 105,102"), NAU, { phong: 3, thang: true });
  namNgon(t, 100, 95, S);
  t.hinh(P("100,115 117,114 127,140 94,140"), S, { phong: 8 });
  t.hinh(P("94,124 126,122 134,140 88,140"), AO, { phong: 6 });
  // chậu lửa ma góc trái
  t.hinh(P("4,118 -2,104 6,96 4,82 13,90 17,72 24,88 31,80 32,96 39,106 33,118"), MA, { phong: 9, vien: MA[0] }); // prettier-ignore
  t.hinh(P("12,118 10,106 17,94 23,104 27,118"), [MA[3], MA[4], MA[4], MA[5], MA[5], MA[5]], { phong: 5, vien: null }); // prettier-ignore
  t.hinh(P("-6,120 40,120 36,134 30,142 0,142"), THEP, { phong: 9, nen: -0.3, thang: true });
  t.hinh(P("-6,115 42,115 42,121 -6,121"), THEP, { phong: 3, thang: true });
  for (const [x, y, k] of [[8, 74, 2], [30, 68, 3], [90, 20, 2], [88, 48, 3], [20, 62, 2]]) t.net([[x, y - 1], [x, y]], MA[k], 1); // prettier-ignore
  return t.s;
}

/** `id` = mã NPC ở `shared/src/npcs.ts`, `than` = thân 36x42 tự làm cùng người. Chưa ai trong lô này có chân dung ở game. */
export const CHAN_DUNG_4 = [
  { ma: "CD-20", id: "lac_thanh_son", than: "NPC-21", ten: "Lạc Thanh Sơn", ve: lacThanhSon, chu_thich: "lão tiều phu: nón lá, râu bạc dài, áo vải nâu vá, đòn gánh tre ngang vai treo hai bó củi, rìu cắm trong bó bên phải" }, // prettier-ignore
  { ma: "CD-21", id: "do_uy_uy_van", than: "NPC-22", ten: "Lỗ Trọng", ve: loTrong, chu_thich: "đô úy giữ cổng nam: mũ trụ thép ngù đỏ, râu quai nón đen, giáp vảy, áo choàng đỏ, đao bản lớn dựng bên vai" }, // prettier-ignore
  { ma: "CD-22", id: "dam_ba", than: "NPC-23", ten: "Đàm bà", ve: damBa, chu_thich: "BÀ lão bán đèn: khăn đỏ gạch trùm đầu thắt dưới cằm, tóc bạc rẽ ngôi, sào treo hai đèn lồng đỏ thắp sáng" }, // prettier-ignore
  { ma: "CD-23", id: "co_tan", than: "NPC-24", ten: "Cố Tẫn", ve: coTan, chu_thich: "lính ải trẻ: tóc đuôi ngựa buộc cao, dải trán đỏ, sẹo trên má, giáp cũ nứt, tay miết đá mài trên lưỡi đao toé lửa" }, // prettier-ignore
  { ma: "CD-24", id: "dao_co_do_tin", than: "NPC-25", ten: "Thanh Tố", ve: thanhTo, chu_thich: "NỮ đạo cô dò tin: mũ trùm tím nẹp trắng, mạng mỏng che nửa mặt, hai ngón kẹp mảnh sổ xé dính máu, phất trần trắng sau vai" }, // prettier-ignore
  { ma: "CD-25", id: "phong_chu", than: "NPC-26", ten: "Tạ Hoài Chu", ve: taHoaiChu, chu_thich: "phong chủ ghi sổ: mũ quan đen hai cánh ngang, mặt tái, ria rủ râu dê, áo đen viền đỏ, sổ mở, bút lông nhỏ giọt mực đỏ đen" }, // prettier-ignore
  { ma: "CD-26", id: "tho_ren_uy_van", than: "NPC-27", ten: "Mặc Lão Thiết", ve: macLaoThiet, chu_thich: "thợ rèn đồ đeo: kính vành đồng đẩy lên trán, râu xám chẻ đôi, tạp dề da cài búa nhỏ, tay giơ ngọc bội đỏ treo dây" }, // prettier-ignore
  { ma: "CD-27", id: "tho_ren_ben_vong_xuyen", than: "NPC-28", ten: "Hải Lão Thiết", ve: haiLaoThiet, chu_thich: "thợ rèn bến nước: khăn vảy giao long đuôi vây cá, râu dài xanh bạc, tạp dề da cá, lưỡi kiếm nung lửa xanh, chậu lửa ma" }, // prettier-ignore
];
