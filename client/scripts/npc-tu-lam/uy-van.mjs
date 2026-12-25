// NPC tự làm NPC-21..28 (lão tiều phu, sáu người Uy Vân Kinh, thợ rèn Bến Vong Xuyên), người dùng duyệt 25/12/2026 (#2378), đang dùng trong game. Thân, tay áo, mặt và râu vẫn do
// `drawNpcSpriteTuLam` (gen-assets.mjs) vẽ nên cùng phong cách với NPC-01..20; mỗi người ở đây chỉ khai cấu hình + ba nét riêng:
// `sau` (sau lưng, trước khi vẽ thân), `than` (đồ cầm tay, sau tay áo), `dau` (mũ / tóc), `cuoi` (trên cùng). `K` mang màu da và vài phép vẽ chung.
// Khung 36x42; viền tối cộng thêm 1 px nên mọi nét nằm trong x 2..33, y 2..39.

const VANG = 0xc9a24a;
const GO = 0x5c3d24;

/** Bàn tay phải nắm vật ở (x, y), có cổ tay áo. */
const tayPhai = (s, K, x = 29.6, y = 27.4) => {
  s.ellipse(x - 2.2, y, 2.6, 1.4, K.trimD);
  s.circle(x, y, 1.7, K.SKIN);
  s.set(Math.round(x), Math.round(y) + 1, K.SKIN_D);
};

/** Bó củi dựng đứng: các thanh gỗ có đầu cắt sáng, hai dây buộc. */
const boCui = (s, x, y, h) => {
  const G = [0x8a5f38, 0xa8764a, 0x7a5230, 0x94683e, 0x6a4628];
  for (let i = 0; i < 5; i++) {
    const cao = [1, 0, 2, 0, 1][i];
    s.rect(x + i, y + cao, 1, h - cao - (i % 2), G[i]);
    s.set(x + i, y + cao, 0xe6c792);
  }
  for (const d of [3, h - 4]) s.rect(x, y + d, 5, 1, 0x3d2a18);
};

export const NPC_UY_VAN = {
  // Lạc Thanh Sơn, lão tiều phu tu bằng gánh củi: nón lá, râu bạc, ĐÒN GÁNH ngang vai, hai bó củi treo hai đầu; rìu giắt đai
  lac_thanh_son: {
    ma: "NPC-21",
    robe: 0x7a6a4a,
    trim: 0xc8b48a,
    hair: 0xdcd8cc,
    prop: "ganh",
    giauTay: true,
    head: "strawhat",
    chu_thich:
      "lão tiều phu 36x42: nón lá, râu bạc dài, áo vải nâu vá; đòn gánh ngang vai, hai đầu treo hai bó củi, rìu giắt đai; cùng phong cách NPC-01",
    ve: {
      than(s, K) {
        // miếng vá áo + rìu giắt đai
        s.rect(10, 30, 3, 3, 0x9a8a62);
        s.set(10, 30, 0x4a3f2a);
        s.set(12, 32, 0x4a3f2a);
        s.line(20, 24, 23, 33, GO, 1);
        s.rect(21, 29, 5, 3, 0x9aa4ae);
        s.rect(21, 29, 5, 1, 0xe0e8ee);
        // hai bó củi treo dây
        for (const x of [4, 31]) s.line(x, 19, x, 24, 0xb8a070, 0.8);
        boCui(s, 2, 23, 13);
        boCui(s, 29, 23, 13);
        // đòn gánh tre cong nhẹ, hai tay vịn
        for (let x = 2; x <= 33; x++) {
          const y = 18.4 + ((x - 17.5) / 16) ** 2 * 1.6;
          s.rect(x, Math.round(y), 1, 2, 0xb08a4a);
          s.set(x, Math.round(y), 0xd8b878);
        }
        for (const x of [9, 26]) {
          s.circle(x, 20, 1.7, K.SKIN);
          s.set(x, 21, K.SKIN_D);
        }
      },
    },
  },
  // Lỗ Trọng, đô úy giữ cổng nam mười lăm năm: mũ trụ thép ngù đỏ dựng đứng, râu quai nón đen, giáp vảy, áo choàng đỏ; hai tay chống ĐAO BẢN LỚN trước người
  do_uy_uy_van: {
    ma: "NPC-22",
    robe: 0x7a3a3a,
    trim: 0xdfe6f0,
    hair: 0x2e2c34,
    skin: 0xe0b890,
    prop: "chong_dao",
    giauTay: true,
    beard: "short",
    chu_thich:
      "đô úy Uy Vân 36x42: mũ trụ thép ngù đỏ dựng đứng, râu quai nón đen, giáp vảy thép, áo choàng đỏ; hai tay chống đao bản lớn trước người; cùng phong cách NPC-01",
    ve: {
      sau(s, K) {
        K.quad(s, 9, 18, 27, 18, 33, 36, 3, 36, 0xa82c2c);
        K.quad(s, 22, 18, 27, 18, 33, 36, 27, 36, 0x7c1c22);
        s.line(5, 34, 8, 22, 0xcc4a40, 1);
      },
      than(s, K) {
        // giáp vảy: hàng vảy so le
        K.quad(s, 13, 20, 23, 20, 23, 30, 13, 30, 0x69727e);
        for (let y = 21; y <= 29; y += 2)
          for (let x = 13 + ((y >> 1) % 2); x <= 22; x += 2) s.set(x, y, 0xb4c0cc);
        s.rect(13, 20, 10, 1, VANG);
        // cầu vai mặt sáng
        for (const [x, c] of [
          [10, 0x8a94a0],
          [26, 0x5c6672],
        ]) {
          s.ellipse(x, 20.4, 3.4, 2.4, c);
          s.rect(x - 2, 19, 3, 1, 0xc4ced8);
        }
        // đao chống đất: lưỡi rộng, sống tối, vòng đồng ở chắn tay
        s.rect(16, 29, 5, 7, 0xd4dee6);
        s.rect(19, 29, 2, 7, 0x8c98a4);
        s.rect(16, 29, 1, 7, 0xffffff);
        s.tri(16, 35.6, 21, 35.6, 20, 38, 0xb4c0cc);
        s.rect(14, 27, 9, 2, VANG);
        s.rect(14, 28, 9, 1, 0x8a6a24);
        s.rect(17, 21, 3, 6, 0x4a2a22);
        s.circle(18.5, 20.4, 1.5, VANG);
        // hai bàn tay chồng trên chuôi
        s.ellipse(14, 25.4, 2.6, 1.6, K.trim);
        s.ellipse(23, 25.4, 2.6, 1.6, K.trimD);
        s.circle(16.8, 25, 1.7, K.SKIN);
        s.circle(20.4, 24.4, 1.7, K.SKIN_D);
      },
      dau(s, K) {
        s.erase(13, 0, 11, 5);
        s.ellipse(18, 7.6, 7.4, 4.4, 0x7c8894);
        s.ellipse(16, 6.2, 3.4, 1.7, 0xc0ccd6);
        s.rect(17, 5, 2, 5, VANG);
        s.rect(10, 10, 16, 1, VANG);
        s.rect(20, 10, 6, 1, 0x8a6a24);
        // cánh che má cong ra
        s.tri(10, 9, 12, 16, 8, 14, 0x7c8894);
        s.tri(26, 9, 24, 16, 28, 14, 0x56606c);
        s.rect(13, 11, 10, 2, K.SKIN);
        // ngù đỏ
        s.tri(15.6, 4.6, 20.6, 4.6, 18, 2, 0xd23434);
        s.rect(16, 3, 4, 2, 0xd23434);
        s.rect(18, 3, 2, 2, 0x8c1c20);
      },
    },
  },
  // Đàm bà bán đèn đỏ ba mươi năm: bà lão tóc bạc trùm khăn, SÀO treo ba đèn lồng đỏ
  dam_ba: {
    ma: "NPC-23",
    robe: 0x8a5038,
    trim: 0xf0d27a,
    hair: 0xd8d4cc,
    skin: 0xe8c49c,
    prop: "sao_den",
    beard: "clean",
    nu: true,
    gia: true,
    chu_thich:
      "bà bán đèn đỏ 36x42: bà lão tóc bạc trùm khăn vải đỏ gạch, má có nếp nhăn; tay cầm sào treo hai đèn lồng đỏ, tay kia xách một đèn thắp sáng; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        s.ellipse(30, 15, 4, 9, 0xff7a4a, 46);
        s.ellipse(6, 33, 4.4, 4.6, 0xff7a4a, 60);
      },
      than(s, K) {
        s.rect(26, 6, 2, 31, GO);
        s.rect(26, 7, 1, 30, 0x94683e);
        s.rect(26, 5, 6, 1, 0x7a5230);
        tayPhai(s, K, 26.6, 27.4);
        // khăn vai sẫm buộc trước ngực
        s.tri(12, 19, 24, 19, 18, 24.6, 0x6a3428);
        s.set(18, 24, 0xf0d27a);
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 8.4, 7.8, 5, 0xb04a38);
        s.ellipse(16, 6, 4, 1.7, 0xd6705a);
        s.rect(10, 9, 2, 9, 0xb04a38);
        s.rect(24, 9, 2, 9, 0x7e3024);
        s.tri(10, 17, 13, 17, 14, 20.4, 0xb04a38);
        s.tri(26, 17, 23, 17, 22, 20.4, 0x7e3024);
        // trán + mái tóc bạc lộ dưới khăn
        s.rect(13, 10, 10, 4, K.SKIN);
        s.rect(13, 10, 10, 1, 0xe8e4dc);
        s.rect(13, 11, 3, 1, 0xd8d4cc);
        s.rect(20, 11, 3, 1, 0xd8d4cc);
        s.rect(17, 11, 2, 1, K.SKIN);
      },
      cuoi(s) {
        // đèn lồng đỏ: nắp vàng, bụng tròn có gân sáng, tua
        const den = (x, y) => {
          s.rect(x, y - 2, 1, 1, 0x3d2e28);
          s.rect(x - 1, y - 1, 3, 1, 0xe6c365);
          s.rect(x - 2, y, 5, 5, 0xd42c24);
          s.rect(x - 3, y + 1, 7, 3, 0xd42c24);
          s.rect(x + 2, y, 1, 5, 0x941a1c);
          s.rect(x, y, 1, 5, 0xffb060);
          s.set(x, y + 2, 0xfff0b0);
          s.rect(x - 1, y + 5, 3, 1, 0xe6c365);
          s.rect(x, y + 6, 1, 2, 0xf0a040);
        };
        den(30, 8);
        den(30, 18);
        den(6, 31);
        s.line(6, 29, 9.6, 30.6, 0x3d2e28, 0.8);
      },
    },
  },
  // Cố Tẫn, lính ải mài đao: trẻ, tóc buộc cao dải đỏ, sẹo ngang mắt, áo giáp cũ của người chết trước (rộng, nứt); đao dài ngang người, đá mài toé lửa
  co_tan: {
    ma: "NPC-24",
    robe: 0xb0583a,
    trim: 0xe6c08a,
    hair: 0x1f1c1e,
    skin: 0xdcae84,
    prop: "mai_dao",
    beard: "clean",
    chu_thich:
      "lính mài đao 36x42: trẻ, tóc buộc đuôi ngựa dải đỏ, sẹo trên má, giáp cũ nứt quá khổ; đao dài đặt ngang người, tay kia miết đá mài toé lửa; cùng phong cách NPC-01",
    ve: {
      than(s, K) {
        // giáp cũ quá khổ, vết nứt + miếng vá
        K.quad(s, 11, 19, 25, 19, 24, 27, 12, 27, 0x6a5a4c);
        s.rect(11, 19, 14, 1, 0x9a8874);
        s.line(14, 20, 17, 25, 0x2e2620, 0.8);
        s.line(17, 23, 20, 22, 0x2e2620, 0.8);
        s.rect(21, 22, 3, 3, 0x8a7a68);
        for (const [x, c] of [
          [9.4, 0x7c6a58],
          [26.6, 0x54463a],
        ]) {
          s.ellipse(x, 20.6, 3.8, 2.7, c);
          s.rect(x - 2, 19, 3, 1, 0xa8947c);
        }
        // đao dài chéo ngang người: chuôi quấn đỏ dưới trái, lưỡi vát lên phải
        s.line(3, 33.6, 9, 31, 0x8c2420, 2);
        s.line(9, 29, 11, 33, VANG, 1.4);
        s.line(11, 30.6, 31, 23, 0x8c98a4, 3.4);
        s.line(11, 29.8, 32.4, 21.4, 0xf2f8fc, 1.2);
        // tay trái nắm chuôi, tay phải đè đá mài
        s.circle(8, 31.4, 1.8, K.SKIN);
        s.rect(17, 24, 9, 4, 0x4e5660);
        s.rect(17, 24, 9, 1, 0x8c96a2);
        s.ellipse(25.4, 25, 2.4, 1.4, K.trimD);
        s.circle(23.4, 22.8, 1.8, K.SKIN);
        for (const [x, y, c] of [
          [28, 19, 0xffe08a],
          [30, 17, 0xff9a3a],
          [31, 20, 0xffe08a],
          [32, 15, 0xff9a3a],
        ])
          s.set(x, y, c);
      },
      dau(s) {
        // đuôi ngựa hất sang trái, dải buộc trán + hai đuôi dải
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 6.8, 3.8, 0x1f1c1e);
        s.tri(16, 5, 20, 5.4, 9, 2, 0x1f1c1e);
        s.tri(8, 2, 13, 4, 6, 10, 0x1f1c1e);
        s.line(12, 3, 8.4, 5.6, 0x5a5058, 1);
        s.rect(15, 4, 3, 2, 0xc8323a);
        s.rect(12, 10, 12, 1, 0xc8323a);
        s.rect(20, 10, 4, 1, 0x8c1c24);
        s.tri(24, 9.6, 29, 11, 27, 13, 0xc8323a);
        s.set(16, 6, 0x5a5058);
      },
      cuoi(s) {
        s.line(21, 15, 23, 17, 0xa8584a, 0.8);
      },
    },
  },
  // Thanh Tố, đạo cô dò tin: mũ trùm tím, MẠNG CHE nửa mặt; tay phải giơ mảnh sổ xé, tay trái cầm phất trần trắng
  dao_co_do_tin: {
    ma: "NPC-25",
    robe: 0x5a4a8a,
    trim: 0xe4e0f4,
    hair: 0x241f2e,
    skin: 0xf2d8c0,
    prop: "manh_so",
    beard: "clean",
    nu: true,
    chu_thich:
      "đạo cô dò tin 36x42: mũ trùm tím viền trắng, mạng mỏng che nửa mặt; tay phải giơ mảnh sổ xé dính máu, tay trái cầm phất trần lông trắng; cùng phong cách NPC-01",
    ve: {
      than(s, K) {
        // mảnh sổ xé: mép răng cưa, dòng mực gạch, vết máu
        s.rect(26, 13, 7, 10, 0xefe2bc);
        s.rect(26, 13, 1, 10, 0xc8b484);
        for (const [x, y] of [
          [26, 13],
          [28, 13],
          [31, 13],
          [27, 22],
          [30, 22],
          [32, 22],
        ])
          s.erase(x, y, 1, 1);
        for (const y of [15, 17, 19]) s.rect(28, y, y === 17 ? 3 : 4, 1, 0x6a5a4a);
        s.circle(31, 20.6, 1.3, 0xb02430);
        tayPhai(s, K, 28.6, 24.4);
        // phất trần: cán gỗ + chùm lông trắng rủ
        s.line(11, 32, 7.6, 24, GO, 1.2);
        s.circle(7.4, 23.4, 1.2, VANG);
        s.tri(5.6, 22, 9, 22, 4.4, 34, 0xf4f2fa);
        s.tri(4.4, 23, 7, 22, 2.4, 32, 0xc8c4dc);
        s.line(6.6, 23, 4.6, 31, 0xa8a2c4, 0.7);
        s.circle(10.2, 30.4, 1.6, K.SKIN);
      },
      dau(s, K) {
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 8, 8.2, 5.6, 0x5e4c96);
        s.ellipse(15.8, 5.8, 4, 1.8, 0x8a78c4);
        s.tri(10, 8, 7.4, 21, 13, 20, 0x5e4c96);
        s.tri(26, 8, 28.6, 21, 23, 20, 0x3e3068);
        s.rect(12, 10, 1, 9, K.trim);
        s.rect(23, 10, 1, 9, K.trimD);
        s.rect(13, 9, 10, 1, K.trim);
        s.rect(13, 10, 10, 1, 0x241f2e);
        s.rect(16, 6, 4, 1, VANG);
        s.set(18, 5, 0x8fd6b4);
      },
      cuoi(s) {
        // mạng che từ sống mũi tới cằm: vải mỏng phẳng, mép trên sáng, mép dưới thẳng có tua (không nhọn xuống ngực: sẽ đọc thành râu)
        s.rect(12, 15, 12, 4, 0x9c8cc8);
        s.rect(12, 15, 12, 1, 0xf4f0ff);
        s.rect(13, 19, 10, 1, 0x7a68ac);
        s.rect(21, 16, 3, 3, 0x7a68ac);
        for (const x of [14, 17, 20]) s.set(x, 20, 0xe4e0f4);
        s.rect(17, 16, 1, 2, 0xc4b8e4);
      },
    },
  },
  // Tạ Hoài Chu, phong chủ ghi sổ: mũ quan hai cánh ngang, mặt tái, áo đen viền đỏ; SỔ mở trên tay trái, bút lông nhỏ mực đỏ đen
  phong_chu: {
    ma: "NPC-26",
    robe: 0x3a3a4a,
    trim: 0xa82834,
    hair: 0x1d1a1e,
    skin: 0xe6d4c4,
    prop: "ghi_so",
    beard: "goatee",
    chu_thich:
      "phong chủ ghi sổ 36x42: mũ quan đen hai cánh ngang, mặt tái, ria rủ râu dê, áo đen viền đỏ; sổ mở trên tay, bút lông nhỏ giọt mực như máu khô; cùng phong cách NPC-01",
    ve: {
      than(s, K) {
        // sổ mở: hai trang có gáy, dòng kẻ; bìa sẫm
        K.quad(s, 5, 23, 21, 25, 21, 33, 5, 31, 0x4a1c22);
        K.quad(s, 6, 22.4, 12.6, 23.6, 12.6, 31, 6, 29.8, 0xf2e8cc);
        K.quad(s, 13.4, 23.6, 20, 24.2, 20, 31.8, 13.4, 31, 0xd8caa4);
        for (const d of [2, 4, 6]) {
          s.line(7, 22.6 + d, 11, 23.4 + d, 0x6a5a4a, 0.7);
          s.line(15, 23.6 + d, 18, 24 + d, 0x6a5a4a, 0.7);
        }
        s.rect(16, 29, 2, 2, 0xa82834);
        s.circle(9, 31.4, 1.7, K.SKIN);
        // bút lông chấm xuống trang, giọt mực đỏ đen
        s.line(29.6, 15.6, 23.4, 25.6, 0x8a5f38, 1.3);
        s.line(30, 15, 29, 16.4, VANG, 1.2);
        s.tri(22, 25, 24.6, 26.6, 21, 29, 0x3a0c14);
        s.set(21, 31, 0x7c1420);
        s.set(21, 33, 0x7c1420);
        s.ellipse(27.6, 24, 2.4, 1.7, K.trimD);
        s.circle(26, 22.4, 1.8, K.SKIN);
      },
      dau(s) {
        s.erase(13, 0, 11, 5);
        s.rect(13, 5, 10, 5, 0x1c181c);
        s.rect(14, 2, 7, 4, 0x1c181c);
        s.rect(14, 2, 7, 1, 0x5a5058);
        s.rect(13, 5, 7, 1, 0x4a4048);
        // hai cánh mũ mảnh, đầu nở
        s.rect(4, 7, 28, 1, 0x1c181c);
        s.rect(3, 6, 5, 2, 0x1c181c);
        s.rect(28, 6, 5, 2, 0x1c181c);
        s.rect(3, 6, 5, 1, 0x5a5058);
        s.rect(28, 6, 5, 1, 0x4a4048);
        s.rect(13, 9, 10, 1, VANG);
        s.set(18, 7, 0xd23440);
        s.set(18, 8, 0x8c1c24);
      },
    },
  },
  // Mặc Lão Thiết, thợ rèn đồ đeo: KÍNH LÚP đẩy lên trán, râu xám chẻ đôi, tạp dề da; tay trái giơ ngọc bội đỏ treo dây, tay phải búa nhỏ
  tho_ren_uy_van: {
    ma: "NPC-27",
    robe: 0x5a3a4a,
    trim: 0xe6c365,
    hair: 0x8a8680,
    skin: 0xd8a87c,
    prop: "kim_hoan",
    giauTay: true,
    apron: 0x4a3428,
    beard: "fork",
    chu_thich:
      "thợ rèn đồ đeo 36x42: kính lúp đẩy lên trán, râu xám chẻ đôi, tạp dề da; tay trái giơ ngọc bội đỏ rực treo dây, tay phải búa nhỏ, đe con bên chân; cùng phong cách NPC-01",
    ve: {
      than(s, K) {
        // đe con trên khúc gỗ bên phải
        s.rect(27, 32, 6, 6, 0x6a4628);
        s.rect(27, 32, 2, 6, 0x8a5f38);
        s.rect(26, 28, 8, 2, 0x8c949e);
        s.rect(26, 28, 8, 1, 0xc8d0d8);
        s.rect(28, 30, 4, 2, 0x4c525a);
        // búa nhỏ giơ cao
        s.line(27, 24.4, 30.6, 17, 0x8a5f38, 1.4);
        s.line(28, 15, 32, 17, 0x6e767f, 3);
        s.line(28, 14.2, 31.8, 16.1, 0xc0c8d0, 1);
        s.circle(27, 24, 1.8, K.SKIN);
        // tay trái giơ dây ngọc bội
        s.ellipse(9, 22, 2.6, 3, K.robe);
        s.circle(7.4, 19, 1.8, K.SKIN);
        s.line(6, 20, 4.6, 24, 0xd23440, 0.8);
        s.circle(5, 27, 2.8, 0xe0343c);
        s.circle(5, 27, 1, 0x4a0c18);
        s.set(4, 25, 0xffd0b0);
        s.set(3, 26, 0xff8a70);
        s.rect(5, 30, 1, 4, 0xe6c365);
      },
      dau(s) {
        // khăn trán sẫm + kính lúp tròn vành đồng
        s.rect(12, 9, 12, 2, 0x33242c);
        s.circle(15, 8, 2.6, VANG);
        s.circle(15, 8, 1.5, 0x9fdcec);
        s.set(14, 7, 0xffffff);
        s.circle(21, 8, 2.6, 0x9a7428);
        s.circle(21, 8, 1.5, 0x74b8cc);
        s.set(20, 7, 0xeafcff);
        s.line(14, 4.6, 22.6, 5, GO, 1);
      },
    },
  },
  // Hải Lão Thiết, thợ rèn bến nước: khăn VẢY giao long, râu dài xanh bạc, áo lam sẫm; tay phải giơ lưỡi kiếm sừng giao nung LỬA XANH, chậu lửa ma bên trái
  tho_ren_ben_vong_xuyen: {
    ma: "NPC-28",
    robe: 0x3a5a6a,
    trim: 0x9cd4e0,
    hair: 0xb4c8cc,
    skin: 0xcfa27c,
    prop: "lua_xanh",
    apron: 0x2c4450,
    chu_thich:
      "thợ rèn bến nước 36x42: khăn vảy giao long lam ngọc, râu dài xanh bạc, tạp dề da cá; tay phải giơ lưỡi kiếm nung lửa xanh, chậu lửa ma cháy bên trái; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        s.ellipse(6, 28, 5, 7, 0x5af0ff, 46);
        s.ellipse(30, 11, 4, 9, 0x5af0ff, 40);
      },
      than(s, K) {
        // vảy trên tạp dề
        for (let y = 29; y <= 34; y += 2)
          for (let x = 14 + ((y >> 1) % 2); x <= 21; x += 2) s.set(x, y, 0x6ab0bc);
        // chậu lửa ma
        s.tri(3, 30, 9, 30, 5, 20.4, 0x28b8d8);
        s.tri(5, 30, 10, 30, 8.4, 24, 0x28b8d8);
        s.tri(4.4, 30, 8, 30, 6, 24.4, 0xb8fcff);
        s.rect(3, 34, 2, 4, 0x2a2f36);
        s.rect(8, 34, 2, 4, 0x2a2f36);
        s.ellipse(6.4, 32.4, 4, 2.7, 0x3c444e);
        s.rect(2, 30, 9, 1, 0x7c8894);
        s.set(4, 32, 0x8c98a4);
        // lưỡi kiếm sừng giao đang nung
        K.quad(s, 28, 7, 32, 5, 32, 22, 28, 22, 0x7ae8f8);
        s.tri(28, 7.6, 32.4, 6, 32, 2, 0x7ae8f8);
        s.rect(29, 7, 1, 14, 0xf0ffff);
        s.rect(32, 6, 1, 15, 0x2888b0);
        s.rect(27, 21, 7, 2, 0x8a6a34);
        s.rect(29, 23, 3, 6, 0x4a3428);
        tayPhai(s, K, 29.8, 26);
      },
      dau(s) {
        // khăn vảy ba tông, mép có sóng, đuôi vây cá bên trái
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.6, 7.2, 4.6, 0x3c8ca4);
        for (let y = 4; y <= 9; y++)
          for (let x = 11 + (y % 2); x <= 24; x += 3)
            if (((x - 18) / 6.6) ** 2 + ((y - 7.6) / 4) ** 2 < 1) {
              s.set(x, y, 0xa4e4ec);
              s.set(x + 1, y, 0x1f5a72);
            }
        s.rect(12, 10, 12, 1, 0x1f5a72);
        for (let x = 12; x < 24; x += 3) s.set(x, 10, 0xe8d8a4);
        s.tri(12, 8, 6, 5, 8, 11, 0x5ab4c8);
        s.tri(12, 9, 6, 10, 9.6, 14, 0x3c8ca4);
      },
    },
  },
};
