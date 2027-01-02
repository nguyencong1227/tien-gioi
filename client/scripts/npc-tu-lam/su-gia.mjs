// NPC-74..76 (#3853): ba sứ giả tông môn đang mượn khung người khác. CHỜ NGƯỜI DÙNG DUYỆT, game vẫn dùng khung mượn (`muon`): bảng TÁCH khỏi `NPC_CHO_DUYET` (bảng đó dựng atlas)
// như `dong-phu.mjs`; có tick thì trải vào `NPC_CHO_DUYET`, bỏ ba dòng `pushAlias` và thêm ba id vào danh sách `push` của atlas.
// Ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-su-gia.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { cham, dauTroc } from "./ben-do.mjs";
import { canhTay, diem } from "./dong-tac-npc.mjs";
import { tayPhai, theo } from "./uy-van.mjs";

export const SU_GIA_NGAY = "2027-01-02";
const VANG = 0xe0b040;
const VANG_S = 0xfff0a8;
const VANG_D = 0x9a6c1c;

/** Thiền trượng dựng đứng, chân ở (x, y): cán gỗ sẫm, đầu vòng vàng treo bốn khoen; `lac` = khoen lệch sang bên. */
const thienTruong = (s, x, y, lac = 0) => {
  s.rect(x, y - 25, 2, 24, 0x6a3c20);
  s.rect(x, y - 25, 1, 24, 0xa8683a);
  s.rect(x, y - 1, 2, 1, VANG_D);
  for (const d of [24, 12]) s.rect(x, y - d, 2, 1, VANG);
  // đầu trượng: vòng hình lá đề rỗng, chóp nhọn
  const [cx, cy] = [x + 0.5, y - 29];
  s.circle(cx, cy, 4.2, VANG);
  s.line(cx + 3, cy - 2, cx + 3, cy + 2, VANG_D, 1);
  s.line(cx - 3, cy - 2, cx - 3, cy + 1, VANG_S, 1);
  s.erase(x - 2, y - 31, 6, 5);
  s.rect(x, y - 31, 2, 5, VANG_D);
  s.tri(x - 1, y - 32, x + 3, y - 32, x + 1, y - 35, VANG);
  s.set(x, y - 32, VANG_S);
  // khoen hai bên
  for (const [dx, h] of [
    [-4, 26],
    [5, 26],
  ]) {
    const kx = x + dx + lac;
    s.rect(kx, y - h, 1, 3, VANG_S);
    s.set(kx + (dx < 0 ? 1 : -1), y - h + 2, VANG_D);
  }
};

/** Kiếm Thanh Vân cầm ở (x, y), lưỡi chỉ hướng `g`: lưỡi xanh thép, chắn tay hình mây bạc, tua lam. */
const kiemThanh = (s, K, x, y, g, sang = 0) => {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  if (sang) s.line(...o(3), ...o(18), 0xbfeaff, 5 + sang, 70);
  K.quad(s, ...o(2, -1.5), ...o(14, -1.5), ...o(14, 1.5), ...o(2, 1.5), 0x8fb4d4);
  s.tri(...o(14, -1.5), ...o(14, 1.5), ...o(17.4), 0x8fb4d4);
  s.line(...o(2.6, -0.5), ...o(16, -0.3), 0xf4fbff, 1);
  s.line(...o(2, -3), ...o(2, 3), 0xe4ecf4, 1.8);
  s.line(...o(1), ...o(-4), 0x2c4468, 2);
  s.circle(...o(-4.6), 1.2, 0xe4ecf4);
};

/** Cụm mây bên phải người: `tach` 0 = liền, lớn hơn = hai nửa trôi xa nhau. */
const may = (s, x, y, tach, a) => {
  for (const b of [-1, 1]) {
    const cx = x + b * (3.4 + tach);
    const cy = y + b * tach * 0.35;
    s.ellipse(cx, cy + 1, 5, 2.4, 0xc4d6e8, a);
    s.circle(cx + b * 0.6, cy - 1, 2.8, 0xf4faff, a);
    s.circle(cx + b * 3, cy + 0.6, 1.8, 0xe2eef8, a);
  }
};

/** Quạt xếp giấy trắng viền bạc, chốt ở (x, y), trục hướng `g`, nửa góc xoè `xoe` độ; xoè rộng thì hiện hình chim hạc. */
const quat = (s, K, x, y, g, xoe) => {
  const R = 9;
  const buoc = xoe / 4;
  for (let i = -4; i < 4; i++) {
    const [a, b] = [g + i * buoc, g + (i + 1) * buoc];
    K.quad(s, ...diem(x, y, a, 4), ...diem(x, y, a, R), ...diem(x, y, b, R), ...diem(x, y, b, 4), i % 2 ? 0xfdf8ee : 0xe2dccf); // prettier-ignore
    s.line(...diem(x, y, a, R), ...diem(x, y, b, R), 0xa8b8c8, 1);
  }
  for (const a of xoe > 20 ? [-xoe, 0, xoe] : [0])
    s.line(x, y, ...diem(x, y, g + a, a === 0 || Math.abs(a) < xoe ? 5 : R), 0x7a4a2c, 1);
  if (xoe > 45) {
    // chim hạc bạc dang cánh giữa mặt quạt: thân, hai cánh, đỉnh đầu đỏ
    const o = (u, v) => diem(x, y, g, u, v).map(Math.round);
    cham(s, [
      [...o(7, 0), 0x5c7088],
      [...o(7.6, -2), 0x5c7088],
      [...o(8.4, -3.4), 0x8ca0b4],
      [...o(7.6, 2), 0x5c7088],
      [...o(8.4, 3.4), 0x8ca0b4],
      [...o(8.8, 0), 0xd8402c],
    ]);
  }
  s.circle(x, y, 1, 0xc9a24a);
};

/** Chim hạc lửa nhỏ bay ra từ quạt: thân (x, y), cánh nhấc `canh`. */
const hacLua = (s, x, y, canh, r = 1) => {
  s.circle(x, y, 6 * r, 0xffb050, 55);
  s.tri(x - 1, y, x - 6 * r, y - canh, x - 3 * r, y + 1.4, 0xff8a2a);
  s.tri(x + 1, y, x + 4 * r, y - canh - 1, x + 3 * r, y + 1.4, 0xf0602a);
  s.ellipse(x, y + 0.4, 3 * r, 1.5 * r, 0xffc850);
  s.line(x + 2, y, x + 5 * r, y - 2.4 * r, 0xffe9a0, 1);
  s.line(x - 2, y + 1, x - 6 * r, y + 2.6, 0xe0482a, 1);
};

export const NPC_SU_GIA = {
  // Huệ Nghiêm: sứ giả Kim Cương Tự, giọng đều như mõ; vóc vững, cà sa đỏ chỉ vàng, thiền trượng
  hue_nghiem: {
    ma: "NPC-74",
    ten: "Huệ Nghiêm — Sứ giả Kim Cương",
    muon: "quan_uy_vong_quan",
    robe: 0xd09030,
    trim: 0xf4dfa4,
    hair: 0x4a3624,
    skin: 0xd8a474,
    prop: "thien_truong",
    giauTay: true,
    beard: "clean",
    chu_thich:
      "hoà thượng 36x42: đầu trọc ba chấm giới, áo vàng nghệ khoác cà sa đỏ ô chỉ vàng, tràng hạt gỗ; tay trái dựng chưởng, tay phải chống thiền trượng đầu vòng vàng; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // cà sa đỏ vắt vai trái xuống hông phải, chỉ vàng kẻ ô
        K.quad(s, 9.6, 19.4, 16, 19, 25.4, 30, 24.6, 36.6, 0xb0302a);
        K.quad(s, 9.6, 19.4, 24.6, 36.6, 12.4, 36.8, 9.4, 27, 0xb0302a);
        s.line(16, 19, 25.4, 30, VANG, 1);
        s.line(13, 24, 24, 35.6, 0x7c1c1c, 1);
        s.line(17, 24.6, 12.4, 30, VANG, 0.8);
        s.line(21, 29.4, 16, 35.4, VANG, 0.8);
        s.rect(13, 36, 11, 1, VANG);
        // tràng hạt gỗ
        for (const [x, y] of [
          [12, 20],
          [13, 22.5],
          [15, 24.5],
          [17.5, 25.5],
          [20, 24.5],
          [22, 22.5],
          [23, 20],
        ]) {
          s.circle(x, y, 1.2, 0x6a3a1e);
          s.set(Math.round(x) - 1, Math.round(y) - 1, 0xc08850);
        }
        s.rect(17, 27, 1, 3, 0xe0b040);
        // tay trái dựng chưởng trước ngực
        const t = theo(s, P, "tayT");
        t.line(10.4, 24, 11.4, 28, K.robe, 4.4);
        t.line(11.4, 28, 13.6, 27.4, K.robeD, 3);
        t.rect(13, 23, 3, 4, K.SKIN);
        t.rect(13, 22, 2, 1, K.SKIN);
        t.rect(15, 23, 1, 4, K.SKIN_D);
        t.rect(12, 27, 4, 1, K.trim);
        if (P.rieng?.truong) return;
        thienTruong(s, 28, 38);
        tayPhai(theo(s, P, "tayP"), K, 28.4, 26);
      },
      dau(s, K) {
        dauTroc(s, K, 0xf6cc9c);
        for (const x of [16, 18, 20]) s.set(x, 7, 0x8a5430);
        s.rect(13, 11, 4, 1, K.SKIN_D);
        s.rect(19, 11, 4, 1, K.SKIN_D);
      },
      cuoi(s, K, P) {
        const { truong, song = 0, quang = 0 } = P.rieng ?? {};
        if (song)
          // cánh sen vàng bật lên từ đất, lan dần sang hai bên
          for (const b of [-1, 1])
            for (const k of [0, 1]) {
              const x = 18 + b * (11 + song * 3 + k * 4);
              const h = 5 - song + (k ? 0 : 1.6);
              s.tri(x - 2, 37, x + 2, 37, x + b * 1.4, 37 - h, k ? VANG : VANG_S);
            }
        // vòng hào quang quanh đầu: mỗi điểm tô một lần, chừa phía thiền trượng
        const da = new Set();
        for (let g = 150; quang && g <= 310; g += 3) {
          const [x, y] = diem(18, 12, g, 8.6 + quang).map(Math.round);
          if (da.has(y * 99 + x)) continue;
          da.add(y * 99 + x);
          s.set(x, y, VANG_S, quang > 1 ? 230 : 130);
        }
        if (!truong) return;
        const [dy, lac] = truong;
        thienTruong(s, 28, 38 + dy, lac);
        canhTay(s, K, [25.4, 21.8], [27.6, 25 + dy * 0.4], [28.6, 25.6 + dy], { toi: true });
      },
    },
  },
  // Tô Kiếm Thanh: sứ giả Thanh Vân Kiếm Tông, kiếm để dùng chứ không để treo; trẻ, nghiêm, áo thanh thiên
  to_kiem_thanh: {
    ma: "NPC-75",
    ten: "Tô Kiếm Thanh — Sứ giả Thanh Vân",
    muon: "kiem_nhan_gia",
    robe: 0x5484bc,
    trim: 0xf0f6fc,
    hair: 0x232a3c,
    skin: 0xf0d0b0,
    prop: "kiem_thanh",
    giauTay: true,
    beard: "clean",
    chu_thich:
      "kiếm khách trẻ 36x42: tóc đen buộc cao quan bạc, áo xanh trời viền mây, đai bạc ngọc lam; tay phải dựng kiếm trần sát vai, tay trái bắt kiếm chỉ; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // đuôi tóc dài bay sau vai trái
        const d = P.dau?.[0] ?? 0;
        s.line(20, 5, 9.6 + d, 11, 0x232a3c, 3.4);
        s.line(9.6 + d, 11, 6.6 + d, 20, 0x232a3c, 3);
        s.line(6.6 + d, 20, 7.6 + d, 25, 0x232a3c, 1.6);
        s.line(9 + d, 12, 6.4 + d, 19, 0x46547a, 1);
      },
      than(s, K, P) {
        // vạt trong trắng, cổ chéo
        K.quad(s, 15, 19, 21, 19, 19, 26, 17, 26, 0xf0f6fc);
        s.line(14, 19, 18.4, 26, 0x2f5688, 1.2);
        s.line(22, 19, 18.4, 26, 0x2f5688, 1.2);
        // đai bạc, ngọc lam, dải buông
        s.rect(11, 26, 15, 2, 0xdfe8f0);
        s.rect(11, 27, 15, 1, 0xa4b4c6);
        s.rect(17, 26, 3, 2, 0x38b0d8);
        s.rect(18, 28, 1, 7, 0xdfe8f0);
        s.rect(20, 28, 1, 5, 0xa4b4c6);
        // mây cuộn ở gấu áo
        for (const [x, y] of [
          [11, 34],
          [15, 35],
          [22, 34],
        ]) {
          s.rect(x, y, 4, 1, 0xe8f2fc);
          s.rect(x + 1, y - 1, 2, 1, 0xe8f2fc);
        }
        // tay trái bắt kiếm chỉ
        const t = theo(s, P, "tayT");
        t.line(10.4, 23, 11.4, 27.4, K.robe, 4.4);
        t.line(11.4, 27.4, 14, 25.4, K.robeD, 3);
        t.circle(15, 24.4, 1.6, K.SKIN);
        t.line(15.6, 23.4, 16.6, 20.6, K.SKIN, 1.4);
        t.set(13, 26, K.trim);
        t.set(13, 25, K.trim);
        if (P.rieng?.kiem) return;
        const p = theo(s, P, "tayP");
        kiemThanh(p, K, 28.6, 27, -82);
        tayPhai(p, K, 28.6, 27);
      },
      dau(s, K) {
        // tóc chải ngược buộc cao, quan bạc nạm lam
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 8, 6.8, 3.6, 0x232a3c);
        s.ellipse(18.4, 4.6, 3, 2.2, 0x232a3c);
        s.line(13.4, 7.4, 17, 5.6, 0x54648c, 1);
        s.rect(16, 5, 5, 2, 0xe4ecf4);
        s.rect(16, 6, 5, 1, 0x9fb0c4);
        s.set(18, 5, 0x38b0d8);
        s.tri(17, 4, 20, 4, 18.5, 2, 0xe4ecf4);
        // trán cao, mày kiếm, hai lọn mai mảnh
        s.rect(14, 10, 8, 3, K.SKIN);
        s.set(13, 11, K.SKIN);
        s.set(22, 11, K.SKIN);
        s.rect(11, 9, 1, 8, 0x232a3c);
        s.rect(24, 9, 1, 8, 0x232a3c);
      },
      cuoi(s, K, P) {
        const { kiem, khuyu, khoi, vet } = P.rieng ?? {};
        if (khoi) may(s, 43, 13, ...khoi);
        if (vet) {
          // mỗi điểm tô một lần, độ đục dưới 255 để bước viền mực bỏ qua: vết sáng liền nét, không bị viền cắt vằn
          for (let y = vet; y <= 26; y++) {
            const x = Math.round(50 - y * 0.54);
            const ria = y < 4 || y > 23;
            if (!ria) s.rect(x - 2, y, 1, 1, 0x9fdcff, 130);
            s.rect(x - 1, y, ria ? 1 : 2, 1, 0xffffff, vet > 1 ? 200 : 250);
            if (!ria) s.rect(x + 1, y, 1, 1, 0x9fdcff, 130);
          }
        }
        if (!kiem) return;
        kiemThanh(s, K, ...kiem);
        canhTay(s, K, [25.4, 21.8], khuyu, [kiem[0], kiem[1]], { toi: true });
      },
    },
  },
  // Yến Bắc Quy: kiếm khách Ngân Hạc Kiếm Tông, tuấn tú, giọng buôn bán; gác kiếm chờ trận thứ một trăm
  yen_bac_quy: {
    ma: "NPC-76",
    ten: "Yến Bắc Quy — Kiếm khách Ngân Hạc",
    muon: "kiem_nhan_gia",
    robe: 0xcc4a2c,
    trim: 0xfbeccc,
    hair: 0x35221c,
    skin: 0xf4d6b8,
    prop: "quat_hac",
    beard: "clean",
    chu_thich:
      "kiếm khách phong lưu 36x42: tóc nửa buông cài trâm hạc, áo đỏ lửa, khoác vai trắng như lông hạc; tay phải xoè quạt vẽ hạc, kiếm vỏ bạc gác ngang hông; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // tóc buông sau lưng
        const d = P.dau?.[0] ?? 0;
        K.quad(s, 11 + d, 9, 25 + d, 9, 23 + d, 19, 12 + d, 19, 0x35221c);
        // phần dài gom về sau vai trái, lộ cằm và cổ
        s.line(12 + d, 16, 8 + d, 20, 0x35221c, 2);
        s.line(8 + d, 19, 6.6 + d, 24, 0x35221c, 2);
        // kiếm vỏ bạc gác sau hông: chuôi chếch lên bên trái, đuôi vỏ thò bên phải
        s.line(5, 26, 30, 35, 0x8c9cb0, 3);
        s.line(5, 25.4, 30, 34.4, 0xe4ecf4, 1);
      },
      than(s, K, P) {
        // vạt trong kem, cổ rộng
        K.quad(s, 14.4, 19, 21.6, 19, 19, 27, 17, 27, 0xfbeccc);
        s.line(14, 19, 18, 27, 0x8c2818, 1.2);
        s.line(22, 19, 18, 27, 0x8c2818, 1.2);
        // khoác vai trắng bạc như lông hạc
        for (const [x, b] of [
          [11, -1],
          [25, 1],
        ]) {
          s.ellipse(x, 20.6, 3.6, 2, 0xeef2f6);
          for (const k of [0, 1, 2])
            s.line(
              x + b * (k - 0.6) * 1.4,
              21,
              x + b * k * 1.6,
              23.4 - k * 0.5,
              k % 2 ? 0xc2ced8 : 0xeef2f6,
              1,
            );
        }
        // đai đen khoá lửa, ngọc bội
        s.rect(11, 27, 15, 2, 0x35221c);
        s.tri(16, 29, 20, 29, 18, 25.6, 0xffb040);
        s.set(18, 28, 0xfff0a8);
        s.rect(22, 29, 1, 2, 0xc9a24a);
        s.rect(21, 31, 3, 3, 0xe4ecf4);
        s.set(22, 32, 0x8ca0b4);
        s.rect(22, 34, 1, 2, 0xc8323a);
        // ngọn lửa thêu gấu áo
        for (const x of [11, 14, 22, 25]) {
          s.rect(x - 1, 35, 2, 1, 0xff9a3a);
          s.set(x, 34, 0xffc860);
        }
        // chuôi kiếm trước hông trái
        s.line(7, 26.8, 3, 25.2, 0x35221c, 2);
        s.line(7.4, 24.6, 6.4, 29, 0xe4ecf4, 1.6);
        s.circle(3, 25.2, 1.1, 0xc9a24a);
        if (P.rieng?.quat) return;
        const p = theo(s, P, "tayP");
        quat(p, K, 24, 28, -72, 54);
        tayPhai(p, K, 24, 28.4);
      },
      dau(s, K) {
        // tóc nửa buông: mái lệch, trâm hạc bạc
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 7, 4, 0x35221c);
        s.circle(18.6, 4.4, 2.2, 0x35221c);
        s.line(13, 7.4, 17.6, 5, 0x7a5040, 1);
        // trán cao, mày rậm; một lọn mái rủ bên trái
        s.rect(14, 10, 8, 3, K.SKIN);
        s.tri(13, 9, 17, 9, 13, 13, 0x35221c);
        s.rect(11, 9, 2, 5, 0x35221c);
        s.rect(23, 9, 2, 5, 0x2a1a16);
        s.rect(11, 14, 1, 2, 0x35221c);
        s.rect(24, 14, 1, 2, 0x2a1a16);
        s.line(14, 5, 23.4, 3.8, 0xe4ecf4, 1);
        s.tri(22.6, 3, 26.4, 2.2, 23.6, 5, 0xe4ecf4);
        s.set(26, 2, 0xd8402c);
      },
      cuoi(s, K, P) {
        const { quat: q, khuyu, hac } = P.rieng ?? {};
        if (hac) hacLua(s, ...hac);
        if (!q) return;
        quat(s, K, ...q);
        canhTay(s, K, [25.4, 21.8], khuyu, [q[0], q[1]], { toi: true });
      },
    },
  },
};
