// CHÂN DUNG hộp thoại lô ba (CD-15..19, #2378): năm người ở Tuyết Đao Quan và trên đường lên Kinh Đô. Cùng khuôn mặt, đèn và dải màu với hai lô
// trước; áo, mũ, đồ cầm theo thân NPC-16..20 tự làm. Thêm khuôn mặt NỮ trẻ (`matNu`) dùng cho các lô sau.
import { buou, dai, nep, soi, Tranh, VIEN } from "./chan-dung-khung.mjs";
import { BAC, coAo, cungTayAo, DA, DEN, GO, gui, mat, namNgon, than, THEP, trucRau, VANG } from "./chan-dung.mjs"; // prettier-ignore
import { gay, kep, long, NAU, NGOC, P, tapDe } from "./chan-dung-2.mjs";

export const DA_NU = dai(0x9a5a4c, 0xf0c4a4, 0xffeedc);

/** Đoạn THẲNG liền nét (bút `net` lấy ít mẫu nên đoạn dài bị đứt chấm). */
export const thang = (t, [x0, y0], [x1, y1], mau, rong, trong) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
  const p = Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); // prettier-ignore
  t.net(p, mau, rong, trong);
};

/** Khuôn mặt nữ trẻ: cằm thon, mắt to mi cong, mày mảnh, môi đỏ, má ửng. Mắt nằm đúng chỗ như `mat` nên tóc / mũ dùng chung được. */
export function matNu(t, { da: S = DA_NU, mong = 0x5a3420, may = DEN, moi = 0xc84850 } = {}) {
  t.hinh(P("52,60 74,64 74,82 75,102 55,102 52,82"), S, { phong: 12, them: buou([[65, 75, 16, 8, -0.5]]) }); // prettier-ignore
  t.hinh(P("47,46 43,45 41,49 43,56 45,61 49,58"), S, { phong: 4 });
  const da = t.hinh(P("58,17 73,19 81,28 83,40 82,47 83,55 80.4,63 75,71 68.6,76 61,72 53,64.6 47,55 44,40 48,26"), S, { phong: 18, them: buou([[59, 45, 8, 4, -0.1], [84, 54, 9, 26, 0.3], [73, 54, 1.6, 5, 0.16], [77, 56, 1, 3.4, -0.14], [74, 62, 4, 1.4, -0.12], [57, 57, 9, 7, 0.14], [70, 68, 12, 9, 0.22]]) }); // prettier-ignore
  // má ửng: một mảng nhạt nhỏ dưới mắt
  for (const [cx, cy, r] of [[56, 57, 5], [80, 56, 2]]) // prettier-ignore
    for (let y = -2; y <= 2; y++)
      for (let x = -r; x <= r; x++)
        if ((x / r) ** 2 + (y / 2.4) ** 2 <= 1 && da[(cy + y) * 128 + cx + x]) t.s.set(cx + x, cy + y, 0xf6b6a2); // prettier-ignore
  const M = { k: 0x20121a, w: 0xfcf6f0, i: mong, p: 0x160c12, g: 0xffffff, s: S[1] };
  t.dau(53, 43, ["...kkkkkk..", ".kkkkkkkkk.", "k.wwippiwwk", "k.wwigpiww.", "..wwippiw..", "...wiiiw...", "....sss...."], M); // prettier-ignore
  t.dau(75, 43, ["..kkkk..", ".kkkkkk.", "kwippiwk", ".wigpiwk", ".wippiw.", "..iiiw..", "...ss..."], M); // prettier-ignore
  t.net(P("52,40 57,37 64,38.4"), may[1], [1, 2, 1.4], da);
  t.net(P("76,38.4 79,37.4 83,39.4"), may[1], [1.4, 1.6, 1], da);
  // mũi nhỏ, môi hai mảng
  t.net(P("77,55 78.4,59 76.6,61"), S[1], 1, da);
  t.s.set(73, 61, S[0]);
  t.s.set(75, 57, S[5]);
  t.s.set(75, 58, S[5]);
  t.dau(67, 65, ["...mm.mm..", ".mmmmmmmm.", "nnnnnnnnnn", "..oohooo..", "...oooo..."], { m: moi, n: 0x7a2430, o: 0xe0646a, h: 0xffc0b8 }); // prettier-ignore
  t.net(P("68,72.6 71,73 74,72.6"), S[2], 1, da);
  return da;
}

/** CD-15 Đồng Lão Thiết, lão thợ rèn Tuyết Đao: mũ viền lông nâu xám, râu bạc dài, da sói choàng vai còn nguyên đầu, giơ lưỡi đao vừa ra lò. */
function dongLaoThiet() {
  const t = new Tranh();
  const S = DA.ram;
  const SOI = dai(0x23252c, 0x6c727e, 0xc0c8d2);
  gay(t, BAC);
  than(t, dai(0x24140e, 0x6e4836, 0xa87c5c), { v: 4 });
  mat(t, { da: S, map: 1.5, tuoi: 0.95, mat: "du", may: BAC, mayY: [42, 38, 41], mayRong: 3.6, giauMieng: true }); // prettier-ignore
  tapDe(t, dai(0x1c120e, 0x4e3a2e, 0x86684e));
  // da sói phủ hai vai, đầu sói nằm trên vai trái: tai, mõm, mắt nhắm
  long(t, "2,122 10,108 22,98 34,92 46,90", 7, SOI);
  long(t, "4,132 14,118 28,106 40,99 50,97", 7, SOI);
  long(t, "90,92 102,97 114,106 124,118", 7, SOI);
  t.hinh(P("12,88 14,74 20,82"), SOI, { phong: 4, thang: true });
  t.hinh(P("30,82 37,71 39,86"), SOI, { phong: 4, thang: true });
  t.hinh(P("11,88 20,80 32,80 40,87 38,98 31,106 28,117 21,118 18,107 11,98"), SOI, { phong: 10, them: nep([[P("25,82 25,96 24,112"), 2, 0.26]]) }); // prettier-ignore
  t.hinh(P("20,113 29,112 28,119 21,120"), DEN, { phong: 3 });
  t.net(P("14,95 18,97 21,95"), VIEN, 1.6);
  t.net(P("29,95 33,97 36,94"), VIEN, 1.6);
  t.net(P("16,84 18,79"), 0xb0888c, 1.6);
  t.net(P("34,82 36,77"), 0xb0888c, 1.6);
  // râu dài buộc thắt cuối
  t.hinh(P("48,60 56,69 64,66 73,64 80,66 85,61 86,78 82,96 76,110 64,110 56,96 49,78"), BAC, { phong: 12, them: soi(trucRau(69, 20), 1.8) }); // prettier-ignore
  t.hinh(P("64,112 76,112 74,126 69,132 65,124"), BAC, { phong: 5, them: soi((x) => x / 5) });
  t.hinh(P("63,107 77,107 77,113 63,113"), GO, { phong: 3 });
  t.hinh(P("73,63 65,65 58,72 55,84 63,80 70,71 74,68 80,73 86,83 86,72 80,65"), BAC, { phong: 5, nen: 0.1, vien: BAC[1] }); // prettier-ignore
  t.net(P("70,71 73,72 76,71"), S[1], 1.6);
  // mũ
  t.hinh(P("40,30 42,15 52,6 64,3 78,7 86,18 88,30 64,26"), NAU, { phong: 13, them: nep([[P("64,4 58,14 55,28"), 1.6, 0.34], [P("66,4 74,14 77,28"), 1.6, 0.3]]) }); // prettier-ignore
  t.hinh(P("39,34 48,34 48,48 45,60 39,60 36,46"), BAC, { phong: 6, them: soi((x, y) => (x + y * 2) / 9, 1, 0.3) }); // prettier-ignore
  long(t, "39,35 48,30 58,27 68,26 78,28 88,34", 5.4, dai(0x4a3a30, 0x9a8672, 0xd8c8ae));
  // lưỡi đao: thân thép, mép nung đỏ trắng, chuôi trần quấn vải
  const luoi = P("104,86 102,60 104,34 110,14 124,2 120,22 117,46 115,86");
  const m = t.hinh(luoi, THEP, { phong: 5, thang: true });
  t.net(P("103,84 103.6,58 106,34 112,16 122,4"), 0xa02410, 7, m);
  t.net(P("103,84 103,58 105.4,34 111.6,16 122,4"), 0xff7a20, 4.6, m);
  t.net(P("103,84 103,58 105,34 111,16 122,4"), 0xffe8a0, 2.4, m);
  t.hinh(P("100,84 119,84 119,90 100,90"), GO, { phong: 3 });
  t.hinh(P("106,90 113,90 113,140 106,140"), dai(0x4a4030, 0xa89878, 0xe8dcc0), { phong: 3, thang: true, them: (x, y) => ((x + y) % 6 < 2 ? -0.3 : 0) }); // prettier-ignore
  namNgon(t, 100, 96, S);
  t.hinh(P("100,115 116,115 126,140 94,140"), S, { phong: 8 });
  for (const [x, y, c] of [[98, 24, 0xffd050], [96, 44, 0xff8a28], [124, 34, 0xff8a28], [99, 10, 0xff8a28], [122, 58, 0xffd050]]) t.net([[x, y - 1], [x, y]], c, 1); // prettier-ignore
  return t.s;
}

/** CD-16 Ngô Cự, quan úy Tuyết Đao: mũ sắt chỏm lông xanh có che gáy, giáp lá xếp hàng, ria tỉa, giáo tua trắng. */
function ngoCu() {
  const t = new Tranh();
  const AO = dai(0x161e32, 0x46587e, 0x8ca4cc);
  const LONG = dai(0x12306a, 0x3a78d0, 0xa8dcff);
  // giáo có ngạnh
  t.hinh(P("107,38 112,38 113,140 106,140"), GO, { phong: 3, thang: true });
  t.hinh(P("109.5,0 116,16 113,28 121,24 124,31 113,36 106,36 104,28 103,16"), THEP, { phong: 6, thang: true }); // prettier-ignore
  t.net(P("109.5,4 109.5,33"), THEP[5], 1);
  t.hinh(P("103,37 116,37 119,54 114,50 110,59 105,50 100,55"), BAC, { phong: 5, them: soi((x) => x / 5) }); // prettier-ignore
  // chỏm lông uốn ra sau
  t.hinh(P("64,6 58,-4 44,-4 30,4 22,18 20,34 28,24 36,20 34,30 44,18 56,12"), LONG, { phong: 7, them: soi((x, y) => (x * 0.5 + y) / 9, 1.2) }); // prettier-ignore
  gay(t, DEN);
  than(t, AO, { v: 3 });
  mat(t, { da: DA.hong, map: 0.5, mat: "du", mong: 0x3a4a5a, may: DEN, mayY: [37.4, 38, 41.4], mayRong: 3, tuoi: 0.45, moi: 0xa8624e }); // prettier-ignore
  // ria tỉa gọn
  t.net(P("73,65 67,66 62,69"), DEN[0], [3, 2.6, 1]);
  t.net(P("75,65 79.6,66 82.2,68.4"), DEN[0], [2.6, 2.2, 1]);
  t.net(P("72,64.6 67,65.4"), DEN[4], 1);
  // giáp lá: hàng phiến so le, đinh sáng ở góc phiến
  const giap = t.hinh(P("38,92 52,98 66,102 82,96 96,92 102,140 32,140"), THEP, { phong: 9, nen: -0.1 }); // prettier-ignore
  for (let h = 0; h < 5; h++) {
    const y = 102 + h * 8;
    for (const [d, c, w] of [
      [0, THEP[0], 1.4],
      [1, THEP[5], 1],
    ]) {
      // prettier-ignore
      thang(t, [30, y + d], [66, y + 3 + d], c, w, giap);
      thang(t, [66, y + 3 + d], [104, y + d], c, w, giap);
    }
    for (let x = 32 + (h & 1) * 4; x < 104; x += 8) {
      const cy = y + 3 - Math.abs(x - 66) * 0.08;
      t.net([[x, cy + 1], [x, cy + 7]], THEP[1], 1, giap); // prettier-ignore
      if (giap[Math.round(cy + 4) * 128 + x + 4]) t.s.set(x + 4, Math.round(cy + 4), 0xc83028);
    }
  }
  t.hinh(P("46,82 58,91 70,93 80,84 85,92 73,102 56,100 41,90"), LONG, { phong: 5 });
  // cầu vai ba lớp
  for (const [cx, a] of [[18, 1], [113, -1]]) // prettier-ignore
    for (const [d, r] of [[0, 17], [-8, 14], [-15, 10]]) // prettier-ignore
      t.hinh(P(`${cx - r},${110 + d} ${cx - r * 0.6 * a - 2},${99 + d} ${cx},${96 + d} ${cx + r * 0.8},${101 + d} ${cx + r},${112 + d} ${cx},${118 + d}`), THEP, { phong: 6 }); // prettier-ignore
  // mũ sắt: chỏm chia múi, sống giữa vàng, che gáy + má
  t.hinh(P("47,34 51,38 50,54 48,66 41,68 34,60 35,46 40,34"), THEP, { phong: 6, them: (x, y) => (y % 8 < 1.2 ? -0.4 : 0) }); // prettier-ignore
  t.hinh(P("39,34 41,17 51,7 64,3 78,7 86,18 88,33 64,27"), THEP, { phong: 14, them: nep([[P("62,4 52,14 48,30"), 1.4, 0.4], [P("68,4 78,14 81,28"), 1.4, 0.36]]) }); // prettier-ignore
  t.hinh(P("61,3 68,3 74,14 76,26 69,27 65,14"), VANG, { phong: 3 });
  t.hinh(P("37,32 51,25 66,23.6 80,26 90,33 90,39 78,33.6 66,31.4 52,32.6 38,40"), THEP, { phong: 4, nen: 0.1 }); // prettier-ignore
  t.hinh(P("60,5 61,-2 68,-2 69,5"), VANG, { phong: 3 });
  t.bauDuc(73, 29, 3.4, 3.8, NGOC, { phong: 4 });
  namNgon(t, 101, 100, DA.hong);
  cungTayAo(t, AO, THEP);
  return t.s;
}

/** CD-17 Chu Bách Lượng, lái buôn qua ải: mũ nỉ rộng vành cài lông đỏ, mặt gầy, râu dê, tay giơ bàn tính. */
function chuBachLuong() {
  const t = new Tranh();
  const DAT = dai(0x2e2010, 0x84643a, 0xc8a468);
  const NI = dai(0x22140e, 0x5e4230, 0x9a745a);
  gui(t, [dai(0x16343c, 0x3c8890, 0xa0e0d8), dai(0x5a1418, 0xb84838, 0xf09878)]);
  gay(t, NAU);
  than(t, DAT);
  mat(t, { da: DA.hong, map: -1, mat: "hien", may: NAU, mayY: [41, 36, 39.4], mayRong: 2.4, cuoi: 2, tuoi: 0.55, moi: 0xb8644e }); // prettier-ignore
  coAo(t, dai(0x5a4a34, 0xc8b490, 0xfff4dc), VANG);
  t.hinh(P("30,90 38,87 44,140 34,140"), GO, { phong: 3, thang: true });
  // ria mảnh + râu dê nhọn
  t.net(P("73,65 67,66 62,69.4"), NAU[0], [2.4, 1.8, 1]);
  t.net(P("75,65 79.6,66 82.2,68.6"), NAU[0], [2, 1.8, 1]);
  t.hinh(P("66,74 73,73 78,75 77,84 73,98 68,86"), NAU, { phong: 5, them: soi((x) => x / 4) });
  t.hinh(P("43,32 50,32 49,46 46,54 42,48"), NAU, { phong: 4 });
  // mũ nỉ: vành võng, chỏm bằng, băng vàng, lông chim
  t.hinh(P("20,32 38,27 64,25 92,27 112,28 96,39 66,36 40,41"), NI, { phong: 5, nen: -0.4 });
  t.hinh(P("88,20 92,6 102,-4 116,-8 114,4 104,16 94,24"), dai(0x5a0e14, 0xd03428, 0xff9070), { phong: 6, them: (x, y) => ((x * 2 + y * 3) % 11 < 2 ? -0.24 : 0) }); // prettier-ignore
  t.net(P("89,22 98,9 113,-5"), 0xffc0a0, 1);
  t.hinh(P("42,28 43,6 48,1 66,0 82,2 87,7 88,28 64,23"), NI, { phong: 10, them: nep([[P("50,4 62,8 80,5"), 2.4, 0.34], [P("56,6 54,16 55,24"), 2, 0.2]]) }); // prettier-ignore
  t.hinh(P("41,20 64,15 88,20 89,28 64,23 41,28"), VANG, { phong: 3, nen: -0.06 });
  t.hinh(P("13,31 36,24 64,22 94,24 119,26 108,33 90,33 66,30 40,34 24,38"), NI, { phong: 7, nen: 0.06 }); // prettier-ignore
  // bàn tính: khung gỗ, thanh ngang, năm hàng hạt
  t.hinh(P("90,50 126,44 127,92 93,96"), GO, { phong: 3, thang: true });
  t.hinh(P("95,55 122,50 123,87 97,91"), [VIEN, 0x241a20, 0x2e222a, 0x382a32, 0x382a32, 0x443640], { phong: 2, thang: true }); // prettier-ignore
  const HAT = dai(0x5a1a10, 0xc85838, 0xffc098);
  for (let c = 0; c < 4; c++) {
    const x = 99.6 + c * 6.4;
    const y = 53.6 - c * 1.1;
    t.net([[x, y], [x + 1.2, y + 35]], GO[4], 1); // prettier-ignore
    for (const d of [3 + (c % 2) * 3, 17 + (c % 3) * 2, 22 + (c % 3) * 2, 31]) t.bauDuc(x + d * 0.03, y + d, 2.9, 2.2, d < 8 ? VANG : HAT, { phong: 2.4 }); // prettier-ignore
  }
  t.net(P("95,66 122,61.6"), GO[3], 2.4);
  namNgon(t, 98, 94, DA.hong);
  cungTayAo(t, DAT, VANG);
  return t.s;
}

/** CD-18 Đỗ Thập Tam Nương, nữ tán tu con nhà thợ săn: búi cao cài trâm đỏ, tóc mai dài, áo lục, cung lớn, ống tên sau vai. */
function doThapTamNuong() {
  const t = new Tranh();
  const LUC = dai(0x182a18, 0x4e7440, 0x9cc47c);
  const TOC = dai(0x140c10, 0x3a2a2a, 0x84645a);
  // ống tên + lông tên
  t.hinh(P("10,58 28,50 46,108 28,116"), NAU, { phong: 6, thang: true });
  for (const [x, y, c] of [
    [9, 40, 0xc83028],
    [17, 34, 0xe8e0d0],
    [25, 37, 0xc83028],
  ]) {
    // prettier-ignore
    t.net([[x, y + 4], [x + 6, y + 24]], GO[4], 2); // prettier-ignore
    t.hinh(P(`${x - 4},${y - 6} ${x},${y - 10} ${x + 4},${y - 7} ${x + 7},${y + 8} ${x + 2},${y + 11} ${x - 2},${y + 6}`), dai(VIEN, c, 0xffffff), { phong: 3 }); // prettier-ignore
  }
  t.hinh(P("8,58 28,50 30,56 11,65"), VANG, { phong: 3, thang: true });
  // cánh cung + dây
  thang(t, [101, 0], [111, 140], 0xe8dcc8, 1);
  t.net(P("99,-2 108,8 117,30 119,62 119,100 112,140"), GO[0], 7.4);
  t.net(P("99,-2 108,8 117,30 119,62 119,100 112,140"), GO[3], 5);
  t.net(P("106,6 115.4,30 117.4,62 117.4,100 111,136"), GO[5], 1.4);
  for (const [x, y] of [[113, 20], [119, 48]]) { t.hinh(P(`${x - 5},${y - 3} ${x + 4},${y - 5} ${x + 5},${y + 2} ${x - 4},${y + 4}`), VANG, { phong: 2 }); } // prettier-ignore
  // tóc dài sau lưng
  t.hinh(P("50,16 40,28 36,48 35,72 38,96 46,106 56,98 56,40"), TOC, { phong: 9, them: soi((x) => x / 8) }); // prettier-ignore
  than(t, LUC, { v: -9, vai: 2 });
  matNu(t, { mong: 0x5a7a34, may: TOC });
  coAo(t, dai(0x6a5a4c, 0xe4d4bc, 0xffffff), VANG, 6);
  // dây ống tên qua ngực
  t.hinh(P("34,92 41,89 84,140 74,140"), NAU, { phong: 3, thang: true });
  t.bauDuc(58, 117, 4, 4, VANG, { phong: 4 });
  // mái chéo + tóc mai
  t.hinh(P("60,13 74,15 83,24 85,36 86,50 82.6,42 79,31 71,25 65,31 56,36 49,44 47,54 43,50 42,32 48,18"), TOC, { phong: 9, them: soi((x, y) => (x * 0.7 + y * 0.6) / 9) }); // prettier-ignore
  t.hinh(P("43,44 49,42 50,58 48,76 50,92 45,100 42,84 43,64"), TOC, { phong: 4, them: soi((x) => x / 5) }); // prettier-ignore
  t.hinh(P("83,38 87,42 87,58 84,74 82,66 84,54"), TOC, { phong: 3 });
  // búi cao + dây vàng + trâm hạt đỏ
  t.bauDuc(60, 9, 12, 8, TOC, { phong: 9, them: soi((x, y) => (x + y * 0.5) / 8) });
  t.hinh(P("50,13 60,16 71,14 71,18 60,20 50,17"), VANG, { phong: 3 });
  t.net(P("42,14 62,9 82,5"), VANG[0], 3.6);
  t.net(P("42,14 62,9 82,5"), VANG[4], 1.8);
  t.bauDuc(83, 5.6, 4, 4, dai(0x6a1420, 0xd83838, 0xffb0a0), { phong: 4 });
  t.net(P("83,10 84,16 83,22"), 0xd83838, 1.4);
  namNgon(t, 107, 92, DA_NU);
  t.hinh(P("104,113 122,111 134,140 96,140"), LUC, { phong: 8 });
  t.hinh(P("102,110 123,108 124,116 103,118"), VANG, { phong: 3 });
  return t.s;
}

/** CD-19 Đoan Mộc Thu, người xem cờ: khăn nho sinh đai lam, ria mảnh, áo lam ngọc, hai ngón kẹp quân cờ trắng trên bàn cờ. */
function doanMocThu() {
  const t = new Tranh();
  const NG = dai(0x10282a, 0x37706e, 0x88c4b8);
  const LAM = dai(0x1c3460, 0x5480c0, 0xb0d4f4);
  t.hinh(P("40,26 30,32 22,44 18,62 26,60 34,48 43,40"), LAM, { phong: 4 });
  t.hinh(P("40,30 34,42 31,60 33,78 40,74 40,56 45,42"), LAM, { phong: 4, nen: -0.12 });
  gay(t, DEN);
  than(t, NG);
  mat(t, { da: DA.hong, map: -0.5, mat: "hien", may: DEN, mayY: [40.6, 37, 39.6], mayRong: 2, cuoi: 1.4, moi: 0xb8685a }); // prettier-ignore
  coAo(t, dai(0x4c6468, 0xbcd4d4, 0xffffff), dai(0x6a8088, 0xdfe6f0, 0xffffff), 8);
  t.net(P("73,65 68,66 63,69 61,73"), DEN[1], [2, 1.6, 1]);
  t.net(P("75,65 79.6,66 81.6,68.6 82,72"), DEN[1], [2, 1.6, 1]);
  t.net(P("72,74 72.6,79 71.6,84"), DEN[1], [2.4, 2, 1]);
  // tóc mai + khăn nho hai nếp
  t.hinh(P("43,30 50,29 49,44 47,58 42,50"), DEN, { phong: 4 });
  t.hinh(P("43,27 44,10 50,1 58,3 64,-3 76,-1 82,8 84,27 64,22"), DEN, { phong: 9, them: nep([[P("59,2 57,12 58,23"), 2, 0.4], [P("70,-1 71,10 73,22"), 1.6, 0.28]]) }); // prettier-ignore
  t.hinh(P("41,27 52,21.6 66,19.4 79,21.4 86.6,27 86.6,33.6 78,28.6 66,27 52,29 41,35"), LAM, { phong: 4 }); // prettier-ignore
  t.bauDuc(75, 24.4, 3.4, 4, BAC, { phong: 4 });
  // bàn cờ chếch ở góc dưới trái
  const ban = P("-6,112 46,104 80,124 74,140 -6,140");
  t.hinh(ban, dai(0x6a4418, 0xd8a858, 0xffe0a0), { phong: 3, thang: true, nen: 0.04 });
  const g = (u, v) => [2 + u * 11 + v * 9, 114 - u * 1.7 + v * 5.4];
  const trong = (() => {
    const s = new Tranh();
    return s.hinh(P("-4,114 46,106 77,124 72,140 -4,140"), DEN, { thang: true, vien: null });
  })();
  for (let i = -2; i <= 6; i++) {
    thang(t, g(i, -1), g(i, 6), 0x7a4e20, 1, trong);
    thang(t, g(-3, i), g(7, i), 0x7a4e20, 1, trong);
  }
  const TR = dai(0x8a8c98, 0xe8e8ec, 0xffffff);
  for (const [u, v, m] of [
    [0, 1, 0],
    [1, 1, 1],
    [2, 1, 0],
    [3, 2, 1],
    [1, 2, 0],
    [2, 3, 1],
    [0, 3, 1],
    [4, 1, 0],
    [3, 3, 0],
    [1, 4, 0],
  ])
    // prettier-ignore
    t.bauDuc(...g(u, v), 4.2, 3, m ? TR : DEN, { phong: 3 });
  // quân cờ kẹp giữa hai ngón, đốm sáng
  kep(t, 105, 72, DA.hong);
  t.bauDuc(108.6, 70, 6.4, 6, TR, { phong: 5 });
  t.net(P("117,58 117,64"), 0xffffff, 1);
  t.net(P("114,61 120,61"), 0xffffff, 1);
  t.hinh(P("99,101 116,100 122,112 132,140 88,140 95,116"), NG, { phong: 9, them: nep([[P("104,106 101,122 98,138"), 2.4, 0.3]]) }); // prettier-ignore
  t.hinh(P("96,99 118,97 121,105 95,108"), dai(0x6a8088, 0xdfe6f0, 0xffffff), { phong: 3 });
  return t.s;
}

/** `id` = mã NPC ở `shared/src/npcs.ts`, `than` = thân 36x42 tự làm cùng người. Chưa ai trong lô này có chân dung ở game. */
export const CHAN_DUNG_3 = [
  { ma: "CD-15", id: "tho_ren_tuyet_dao", than: "NPC-16", ten: "Đồng Lão Thiết", ve: dongLaoThiet, chu_thich: "lão thợ rèn Tuyết Đao: mũ viền lông nâu xám, râu bạc dài thắt vòng gỗ, da sói còn đầu choàng vai, tạp dề da, giơ lưỡi đao mép nung đỏ" }, // prettier-ignore
  { ma: "CD-16", id: "quan_uy_tuyet_dao", than: "NPC-17", ten: "Ngô Cự", ve: ngoCu, chu_thich: "quan úy Tuyết Đao: mũ sắt sống vàng chỏm lông xanh, che gáy, ria tỉa, giáp lá xếp hàng, cầu vai ba lớp, giáo ngạnh tua trắng" }, // prettier-ignore
  { ma: "CD-17", id: "lai_buon_tuyet_dao", than: "NPC-18", ten: "Chu Bách Lượng", ve: chuBachLuong, chu_thich: "lái buôn qua ải: mũ nỉ rộng vành cài lông đỏ, mặt gầy cười, râu dê, áo vàng đất nẹp vàng, gùi vải, tay giơ bàn tính" }, // prettier-ignore
  { ma: "CD-18", id: "do_thap_tam_nuong", than: "NPC-19", ten: "Đỗ Thập Tam Nương", ve: doThapTamNuong, chu_thich: "NỮ tán tu: tóc búi cao cài trâm hạt đỏ, tóc mai dài, mắt lục, áo lục nẹp vàng, tay giữ cung lớn, ống tên sau vai" }, // prettier-ignore
  { ma: "CD-19", id: "doan_moc_thu", than: "NPC-20", ten: "Đoan Mộc Thu", ve: doanMocThu, chu_thich: "người xem cờ: khăn nho sinh đai lam buông dải, ria mảnh, áo lam ngọc nẹp trắng, hai ngón kẹp quân cờ trắng trên bàn cờ vây" }, // prettier-ignore
];
