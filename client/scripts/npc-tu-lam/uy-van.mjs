// NPC tự làm NPC-21..28 (lão tiều phu, sáu người Uy Vân Kinh, thợ rèn Bến Vong Xuyên), người dùng duyệt 25/12/2026 (#2378), đang dùng trong game. Thân, tay áo, mặt và râu vẫn do
// `drawNpcSpriteTuLam` (gen-assets.mjs) vẽ nên cùng phong cách với NPC-01..20; mỗi người ở đây chỉ khai cấu hình + ba nét riêng:
// `sau` (sau lưng, trước khi vẽ thân), `than` (đồ cầm tay, sau tay áo), `dau` (mũ / tóc), `cuoi` (trên cùng). `K` mang màu da và vài phép vẽ chung.
// Khung 36x42; viền tối cộng thêm 1 px nên mọi nét nằm trong x 2..33, y 2..39.

//
// Mỗi nét nhận thêm tư thế `P` (#2864): `P.dau` / `P.tayT` / `P.tayP` dịch theo hơi thở, `P.rieng` là động tác riêng (`dong-tac-uy-van.mjs`).
// `P` rỗng thì ra đúng từng điểm hình đã duyệt.
import { canhTay, diem, lech } from "./dong-tac-npc.mjs";

const VANG = 0xc9a24a;
const GO = 0x5c3d24;

/** Bàn tay phải nắm vật ở (x, y), có cổ tay áo. */
export const tayPhai = (s, K, x = 29.6, y = 27.4) => {
  s.ellipse(x - 2.2, y, 2.6, 1.4, K.trimD);
  s.circle(x, y, 1.7, K.SKIN);
  s.set(Math.round(x), Math.round(y) + 1, K.SKIN_D);
};

/** Bề mặt dịch theo phần `ten` của tư thế (đầu, tay trái, tay phải). */
export const theo = (s, P, ten) => lech(s, ...(P[ten] ?? [0, 0]));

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
      than(s, K, P) {
        // miếng vá áo + rìu giắt đai
        s.rect(10, 30, 3, 3, 0x9a8a62);
        s.set(10, 30, 0x4a3f2a);
        s.set(12, 32, 0x4a3f2a);
        s.line(20, 24, 23, 33, GO, 1);
        s.rect(21, 29, 5, 3, 0x9aa4ae);
        s.rect(21, 29, 5, 1, 0xe0e8ee);
        // hai bó củi treo dây
        const { don = 0, vong = 0, cui = [] } = P.rieng ?? {};
        for (const [i, x] of [4, 31].entries()) {
          const dy = cui[i]?.[1] ?? 0;
          s.line(x, 19 + don, x, 24 + dy, 0xb8a070, 0.8);
          boCui(s, x - 2, 23 + dy, 13);
        }
        // đòn gánh tre cong nhẹ, hai tay vịn
        for (let x = 2; x <= 33; x++) {
          const y = 18.4 + don + ((x - 17.5) / 16) ** 2 * (1.6 + vong);
          s.rect(x, Math.round(y), 1, 2, 0xb08a4a);
          s.set(x, Math.round(y), 0xd8b878);
        }
        for (const x of [9, 26]) {
          s.circle(x, 20 + don, 1.7, K.SKIN);
          s.set(x, 21 + don, K.SKIN_D);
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
      sau(s, K, P) {
        const c = P.rieng?.choang ?? 0; // vạt áo choàng bay (chỉ thu vào trong ô)
        const [a, b] = [Math.max(0, c), Math.min(0, c)];
        K.quad(s, 9, 18, 27, 18, 33 + b, 36, 3 + a, 36, 0xa82c2c);
        K.quad(s, 22, 18, 27, 18, 33 + b, 36, 27 + b, 36, 0x7c1c22);
        s.line(5 + a, 34, 8, 22, 0xcc4a40, 1);
      },
      than(s, K, P) {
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
        const { dao = 0, bui = 0 } = P.rieng ?? {};
        const d = lech(s, 0, dao);
        // đao chống đất: lưỡi rộng, sống tối, vòng đồng ở chắn tay
        d.rect(16, 29, 5, 7, 0xd4dee6);
        d.rect(19, 29, 2, 7, 0x8c98a4);
        d.rect(16, 29, 1, 7, 0xffffff);
        d.tri(16, 35.6, 21, 35.6, 20, 38, 0xb4c0cc);
        d.rect(14, 27, 9, 2, VANG);
        d.rect(14, 28, 9, 1, 0x8a6a24);
        d.rect(17, 21, 3, 6, 0x4a2a22);
        d.circle(18.5, 20.4, 1.5, VANG);
        // hai bàn tay chồng trên chuôi
        d.ellipse(14, 25.4, 2.6, 1.6, K.trim);
        d.ellipse(23, 25.4, 2.6, 1.6, K.trimD);
        d.circle(16.8, 25, 1.7, K.SKIN);
        d.circle(20.4, 24.4, 1.7, K.SKIN_D);
        // bụi tung quanh mũi đao lúc dằn xuống
        const BUI = [
          [],
          [
            [-5, 0],
            [5, 0],
            [-4, -1],
            [4, -1],
          ],
          [
            [-7, -1],
            [7, -2],
            [-6, 0],
            [6, 0],
          ],
          [
            [-8, -2],
            [8, -3],
          ],
        ][bui];
        for (const [x, y] of BUI) s.set(18 + x, 37 + y, 0xd8ccb0);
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
      sau(s, K, P) {
        const { tay, quang = 1 } = P.rieng ?? {};
        s.ellipse(30, 15, 4, 9, 0xff7a4a, 46);
        const [x, y] = tay ? [tay[0] - 0.6, tay[1] + 5] : [6, 33 + (P.tayT?.[1] ?? 0)];
        s.ellipse(x, y, Math.min(4.4 * quang, x - 1), 4.6 * quang, 0xff7a4a, 60);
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
      cuoi(s, K, P) {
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
        const { tay, khuyu, dua = [0, 0] } = P.rieng ?? {};
        den(30 + Math.min(0, dua[0]), 8);
        den(30 + Math.min(0, dua[1]), 18);
        if (tay) {
          // tay trái giơ đèn: tay áo từ vai, đèn treo dưới bàn tay
          canhTay(s, K, [11, 21.6], khuyu, tay);
          den(Math.round(tay[0] - 0.6), Math.round(tay[1]) + 4);
          return;
        }
        const dy = P.tayT?.[1] ?? 0;
        den(6, 31 + dy);
        s.line(6, 29 + dy, 9.6, 30.6 + dy, 0x3d2e28, 0.8);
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
      than(s, K, P) {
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
        const { da = 0, tia = 1 } = P.rieng ?? {};
        const m = lech(s, Math.round(da), Math.round(-da * 0.38)); // đá mài + tay trượt dọc lưỡi
        if (da) s.line(26.6, 23, 23.4 + da, 23.4 - da * 0.38, K.robeD, 3.6);
        m.rect(17, 24, 9, 4, 0x4e5660);
        m.rect(17, 24, 9, 1, 0x8c96a2);
        m.ellipse(25.4, 25, 2.4, 1.4, K.trimD);
        m.circle(23.4, 22.8, 1.8, K.SKIN);
        const TIA = [
          [],
          [
            [28, 19, 0xffe08a],
            [30, 17, 0xff9a3a],
            [31, 20, 0xffe08a],
            [32, 15, 0xff9a3a],
          ],
          [
            [31, 18, 0xfff6d0],
            [32, 16, 0xffe08a],
            [30, 15, 0xff9a3a],
            [33, 19, 0xffe08a],
            [29, 17, 0xffe08a],
          ],
          [
            [32, 17, 0xfff6d0],
            [33, 14, 0xffe08a],
            [31, 12, 0xff9a3a],
            [29, 14, 0xffe08a],
            [33, 11, 0xff9a3a],
            [30, 10, 0xffe08a],
            [28, 16, 0xff9a3a],
          ],
        ][tia];
        for (const [x, y, c] of TIA) s.set(x, y, c);
      },
      dau(s, K, P) {
        const d = P.rieng?.dai ?? 0;
        // đuôi ngựa hất sang trái, dải buộc trán + hai đuôi dải
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 6.8, 3.8, 0x1f1c1e);
        s.tri(16, 5, 20, 5.4, 9, 2, 0x1f1c1e);
        s.tri(8, 2, 13, 4, 6, 10, 0x1f1c1e);
        s.line(12, 3, 8.4, 5.6, 0x5a5058, 1);
        s.rect(15, 4, 3, 2, 0xc8323a);
        s.rect(12, 10, 12, 1, 0xc8323a);
        s.rect(20, 10, 4, 1, 0x8c1c24);
        s.tri(24, 9.6, 29, 11 + d, 27, 13 + d, 0xc8323a);
        s.set(16, 6, 0x5a5058);
      },
      cuoi(s, K, P) {
        theo(s, P, "dau").line(21, 15, 23, 17, 0xa8584a, 0.8);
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
      than(s, K, P) {
        const p = theo(s, P, "tayP");
        // mảnh sổ xé: mép răng cưa, dòng mực gạch, vết máu
        p.rect(26, 13, 7, 10, 0xefe2bc);
        p.rect(26, 13, 1, 10, 0xc8b484);
        for (const [x, y] of [
          [26, 13],
          [28, 13],
          [31, 13],
          [27, 22],
          [30, 22],
          [32, 22],
        ])
          p.erase(x, y, 1, 1);
        for (const y of [15, 17, 19]) p.rect(28, y, y === 17 ? 3 : 4, 1, 0x6a5a4a);
        p.circle(31, 20.6, 1.3, 0xb02430);
        tayPhai(p, K, 28.6, 24.4);
        // phất trần: cán gỗ + chùm lông trắng rủ
        const v = P.rieng;
        if (v) {
          canhTay(s, K, [11, 21.6], v.khuyu, v.tay);
          s.line(...v.tay, ...v.can, GO, 1.2);
          // chùm lông: hai mảng sáng / tối toả từ đầu cán tới ngọn
          const goc = (Math.atan2(v.ngon[1] - v.can[1], v.ngon[0] - v.can[0]) * 180) / Math.PI;
          const dai = Math.hypot(v.ngon[1] - v.can[1], v.ngon[0] - v.can[0]);
          const o = (u, w) => diem(...v.can, goc, u, w);
          s.tri(...o(0, -1.6), ...o(0, 1.6), ...o(dai, -2.2), 0xf4f2fa);
          s.tri(...o(0, -1.6), ...o(dai, -2.2), ...o(dai * 0.94, 1.6), 0xf4f2fa);
          s.tri(...o(0, 1.6), ...o(dai * 0.94, 1.6), ...o(dai * 0.8, 3.2), 0xc8c4dc);
          s.line(...o(1, 0), ...o(dai * 0.85, 0), 0xa8a2c4, 0.7);
          s.circle(...v.can, 1.2, VANG);
          s.circle(...v.tay, 1.6, K.SKIN);
          return;
        }
        const t = theo(s, P, "tayT");
        t.line(11, 32, 7.6, 24, GO, 1.2);
        t.circle(7.4, 23.4, 1.2, VANG);
        t.tri(5.6, 22, 9, 22, 4.4, 34, 0xf4f2fa);
        t.tri(4.4, 23, 7, 22, 2.4, 32, 0xc8c4dc);
        t.line(6.6, 23, 4.6, 31, 0xa8a2c4, 0.7);
        t.circle(10.2, 30.4, 1.6, K.SKIN);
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
      cuoi(s, K, P) {
        const d = theo(s, P, "dau");
        // mạng che từ sống mũi tới cằm: vải mỏng phẳng, mép trên sáng, mép dưới thẳng có tua (không nhọn xuống ngực: sẽ đọc thành râu)
        d.rect(12, 15, 12, 4, 0x9c8cc8);
        d.rect(12, 15, 12, 1, 0xf4f0ff);
        d.rect(13, 19, 10, 1, 0x7a68ac);
        d.rect(21, 16, 3, 3, 0x7a68ac);
        for (const x of [14, 17, 20]) d.set(x, 20, 0xe4e0f4);
        d.rect(17, 16, 1, 2, 0xc4b8e4);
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
      than(s, K, P) {
        const { but, net = 0, giot = 0 } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        // sổ mở: hai trang có gáy, dòng kẻ; bìa sẫm
        K.quad(t, 5, 23, 21, 25, 21, 33, 5, 31, 0x4a1c22);
        K.quad(t, 6, 22.4, 12.6, 23.6, 12.6, 31, 6, 29.8, 0xf2e8cc);
        K.quad(t, 13.4, 23.6, 20, 24.2, 20, 31.8, 13.4, 31, 0xd8caa4);
        for (const d of [2, 4, 6]) {
          t.line(7, 22.6 + d, 11, 23.4 + d, 0x6a5a4a, 0.7);
          t.line(15, 23.6 + d, 18, 24 + d, 0x6a5a4a, 0.7);
        }
        t.rect(16, 29, 2, 2, 0xa82834);
        t.circle(9, 31.4, 1.7, K.SKIN);
        // nét mực mới hiện dần theo ngòi bút (vạch trừu tượng, không phải chữ)
        for (const [x, y, w] of [
          [15, 25, 2],
          [17, 25, 2],
          [15, 28, 2],
          [17, 28, 2],
        ].slice(0, net))
          t.rect(x, y, w, 1, 0x7c1420);
        const b = but ? lech(s, Math.round(but[0]), Math.round(but[1])) : theo(s, P, "tayP");
        if (but) s.line(27, 23.4, 26 + but[0], 23 + but[1], K.robeD, 3.4);
        if (!but) for (const y of [31, 33]) b.set(21, y, 0x7c1420);
        if (giot) for (const y of [giot, giot + 1]) s.set(22, y, 0x7c1420);
        // bút lông chấm xuống trang, giọt mực đỏ đen
        b.line(29.6, 15.6, 23.4, 25.6, 0x8a5f38, 1.3);
        b.line(30, 15, 29, 16.4, VANG, 1.2);
        b.tri(22, 25, 24.6, 26.6, 21, 29, 0x3a0c14);
        b.ellipse(27.6, 24, 2.4, 1.7, K.trimD);
        b.circle(26, 22.4, 1.8, K.SKIN);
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
      than(s, K, P) {
        // đe con trên khúc gỗ bên phải
        s.rect(27, 32, 6, 6, 0x6a4628);
        s.rect(27, 32, 2, 6, 0x8a5f38);
        s.rect(26, 28, 8, 2, 0x8c949e);
        s.rect(26, 28, 8, 1, 0xc8d0d8);
        s.rect(28, 30, 4, 2, 0x4c525a);
        const { goc, tay, tia = 0, ngoc = 0, dua = 0 } = P.rieng ?? {};
        if (tay) {
          // tư thế gõ: búa quay quanh bàn tay, đầu búa vuông góc với cán
          const o = (u, w) => diem(...tay, goc, u, w);
          s.line(26, 21.6, ...tay, K.robeD, 4);
          s.line(...o(-1.6, 0), ...o(7.6, 0), 0x8a5f38, 1.4);
          s.line(...o(8, -2.2), ...o(8, 2.2), 0x6e767f, 3);
          s.line(...o(9, -2.2), ...o(9, 1.8), 0xc0c8d0, 1);
          s.circle(...tay, 1.8, K.SKIN);
          if (tia)
            for (const [x, y, c] of [
              [-3, -3, 0xffe08a],
              [2, -4, 0xfff6d0],
              [-1, -5, 0xff9a3a],
              [1, -2, 0xff9a3a],
            ])
              s.set(Math.round(30 + x * Math.min(tia, 1.4)), Math.round(25 + y * tia), c);
        } else {
          // búa nhỏ giơ cao
          const b = theo(s, P, "tayP");
          b.line(27, 24.4, 30.6, 17, 0x8a5f38, 1.4);
          b.line(28, 15, 32, 17, 0x6e767f, 3);
          b.line(28, 14.2, 31.8, 16.1, 0xc0c8d0, 1);
          b.circle(27, 24, 1.8, K.SKIN);
        }
        // tay trái giơ dây ngọc bội (ngọc đung đưa, sáng lên theo nhịp)
        const t = theo(s, P, "tayT");
        const n = lech(t, Math.max(0, dua), 0);
        if (ngoc) n.circle(5, 27, 2.8 + ngoc * 0.4, 0xff5a4a, 40 + ngoc * 25);
        t.ellipse(9, 22, 2.6, 3, K.robe);
        t.circle(7.4, 19, 1.8, K.SKIN);
        t.line(6, 20, 4.6 + Math.max(0, dua), 24, 0xd23440, 0.8);
        n.circle(5, 27, 2.8, ngoc > 1 ? 0xff5648 : 0xe0343c);
        n.circle(5, 27, 1, 0x4a0c18);
        n.set(4, 25, 0xffd0b0);
        n.set(3, 26, 0xff8a70);
        n.rect(5, 30, 1, 4, 0xe6c365);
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
      sau(s, K, P) {
        const { lua = 1, kiem = 0 } = P.rieng ?? {};
        s.ellipse(6, 35 - 7 * lua, 5, 7 * lua, 0x5af0ff, 46);
        s.ellipse(30, 11 + kiem, 4, 9, 0x5af0ff, 40);
      },
      than(s, K, P) {
        // vảy trên tạp dề
        for (let y = 29; y <= 34; y += 2)
          for (let x = 14 + ((y >> 1) % 2); x <= 21; x += 2) s.set(x, y, 0x6ab0bc);
        // chậu lửa ma
        const { lua = 1, lay = 0, kiem = 0, chay } = P.rieng ?? {};
        const ngon = (x, y) => [x + lay, 30 - (30 - y) * lua];
        s.tri(3, 30, 9, 30, ...ngon(5, 20.4), 0x28b8d8);
        s.tri(5, 30, 10, 30, ...ngon(8.4, 24), 0x28b8d8);
        s.tri(4.4, 30, 8, 30, ...ngon(6, 24.4), 0xb8fcff);
        s.rect(3, 34, 2, 4, 0x2a2f36);
        s.rect(8, 34, 2, 4, 0x2a2f36);
        s.ellipse(6.4, 32.4, 4, 2.7, 0x3c444e);
        s.rect(2, 30, 9, 1, 0x7c8894);
        s.set(4, 32, 0x8c98a4);
        const g = lech(s, 0, kiem);
        // lưỡi kiếm sừng giao đang nung
        K.quad(g, 28, 7, 32, 5, 32, 22, 28, 22, 0x7ae8f8);
        g.tri(28, 7.6, 32.4, 6, 32, 2, 0x7ae8f8);
        g.rect(29, 7, 1, 14, 0xf0ffff);
        g.rect(32, 6, 1, 15, 0x2888b0);
        g.rect(27, 21, 7, 2, 0x8a6a34);
        g.rect(29, 23, 3, 6, 0x4a3428);
        tayPhai(g, K, 29.8, 26);
        if (chay === undefined || chay === null) return;
        // quầng lửa ma chạy từ chắn tay lên mũi kiếm, tới mũi thì toé ra
        if (chay <= 1) {
          const y = Math.round(20 - chay * 14);
          g.rect(28, y - 1, 5, 4, 0xffffff);
          g.rect(27, y, 1, 2, 0xb8fcff);
          g.set(33, y + 1, 0xb8fcff);
          g.set(28, y + 3, 0xb8fcff);
          g.set(31, y + 4, 0xb8fcff);
        }
        if (chay >= 1)
          for (const [x, y] of [
            [27, 3],
            [26, 7],
            [33, 1],
            [29, 0],
          ])
            g.set(x, y - (chay > 1 ? 1 : 0), chay > 1 ? 0x7ae8f8 : 0xffffff);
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
