// Trang phục đợt hai (QUYET_DINH_M3 mục 100.3, #2831): y phục 13-18, mũ 5-8, áo choàng 5-6, hài 10-11. Đã duyệt 25/12 và nằm trong gói game, TRỪ hài (đang vẽ lại, mục 106).
// Để RIÊNG khỏi `OUTFITS_NT` / `MU` / `CHOANG` / `HAI` như `do-khoi-dau.mjs`: món nào vào `shared/` thì mới nối vào gói.
// Cùng dạng bảng với các tệp đó; nét riêng vẽ bằng `ve` trên dải màu quy ước nên nhuộm được. `cho` = giới nên khai ở `for`.
import { qua, quan } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";

const { MAIN, SUB, WHITE, GOLD, LIP } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];
export const du = (n, m) => ((n % m) + m) % m;
/** Ma trận rải điểm 4x4 (0..15): chuyển màu dần mà không cần nửa trong suốt. */
const RAI = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const rai = (x, y) => RAI[du(y, 4) * 4 + du(x, 4)];

/** Đóng dấu hình nhỏ lên `parts`: `bang` = ký tự -> [dải, sắc]; (x, y) là góc trên-trái. */
export const dau = (L, x, y, hang, bang, parts = THAN) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (bang[c]) for (const p of parts) L.decal(x + i, y + j, bang[c][0], p, bang[c][1]);
    }),
  );
/** Tâm vạt ở hàng `y` (nhìn ngang thì lệch về mép trước). */
export const tamVat = (rows, J) => {
  const m = new Map(rows.map(([y, lo, hi]) => [y, lerp(lo, hi, J.dir === "right" ? 0.62 : 0.5)]));
  return (y) => Math.round(m.get(y) ?? J.hipC.x);
};
/** Vạt dài: càng xoè thì `len` càng ngắn để gấu dừng ở mu bàn chân. */
export const vat = (flare) => ({ len: 1.72 - 0.13 * (flare - 1.4), flare });
export const vatNu = (flare) => ({ len: 1.63 - 0.13 * (flare - 2.1), flare });

export const OUTFITS_TP2 = {
  // áo ngắn gọn, đai da chéo ngực, một bên vai giáp, bao tay da: kiếm khách
  13: {
    ten: "Kiếm khách kình trang",
    id: "outfit_kiem_khach",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: false,
    nam: { sleeve: { len: 0.6, flare: 0.4 }, skirt: { len: 0.92, flare: 1.4 } },
    nu: { sleeve: { len: 0.64, flare: 0.5 }, skirt: { len: 0.92, flare: 1.9 } },
    ve(L, S, J, { yW }) {
      quan(L, S, J);
      // bao tay da có khoá vàng
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        qua(L, [part], (x, y) => {
          const d = Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y);
          if (d < S.headR * 0.95) L.decal(x, y, Math.floor(d) === 4 ? GOLD : SUB, part, -1);
        });
      // giáp vai: hai phiến chồng ở vai phải (vai cầm kiếm)
      const ax = J.armR.sh.x;
      const ay = Math.round(J.shC.y);
      qua(L, [PART.ARM_R, PART.TORSO], (x, y, p) => {
        const h = y - ay;
        if (h < -1 || h > 4 || Math.abs(x + 0.5 - ax) > (J.dir === "right" ? 3.2 : 3)) return;
        L.decal(x, y, h === 1 || h === 4 ? GOLD : SUB, p, h === 1 || h === 4 ? 1 : h < 1 ? 0 : 1);
      });
      // đai chéo ngực, khoá vàng ở giữa
      const y0 = ay;
      const n = yW - y0;
      const s = J.dir === "up" ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(1, n - 1);
        const x = Math.round(J.shC.x + s * lerp(-J.G.shHW * 0.7, J.G.shHW * 0.7, t));
        if (J.dir === "right") continue;
        L.decal(x, y0 + i, SUB, PART.TORSO, 2);
        L.decal(x - 1, y0 + i, i === n >> 1 ? GOLD : SUB, PART.TORSO, 0);
      }
    },
  },
  // rồng vàng uốn từ gấu lên ngực, sau lưng là rồng cuộn tròn
  14: {
    ten: "Long văn cẩm bào",
    id: "outfit_long_van",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "tron",
    kim_vai: true,
    kim_gau: true,
    nam: { sleeve: { len: 0.86, flare: 2.2 }, skirt: vat(1.8) },
    nu: { sleeve: { len: 0.88, flare: 2.4 }, skirt: vatNu(2.4) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const B = { g: [GOLD, 1], G: [GOLD, 0], o: [GOLD, 2], r: [WHITE, 0], k: [SUB, 3] };
      if (J.dir === "up") {
        // rồng cuộn quanh ngọc giữa lưng vạt
        const y = yW + Math.round((bottom - yW) * 0.18);
        dau(L, tam(y + 5) - 6, y, ["...G..G.....", "..GGGGGgg...", ".GrGGgkkgg..", "GGGGgk..kgg.", ".okk.....kg.", "k...GG...kgo", "gk..Gg...kg.", "Ggk......kgo", ".Gggk..kkgg.", "o.GgggggggoG", "...oGgggo.g.", "....o..o...."], B); // prettier-ignore
        return;
      }
      const dau0 = yW + 3;
      const cuoi = bottom - 4;
      // thân rồng uốn một khúc rưỡi, dày giữa thon đuôi: lưng sáng, bụng tối, vây xen kẽ
      const rong = J.dir === "right" ? 2 : 3.4;
      for (let y = dau0 + 3; y <= cuoi; y++) {
        const t = (y - dau0 - 3) / Math.max(1, cuoi - dau0 - 3);
        const x = tam(y) - 1 + Math.round(Math.sin(t * 4.4) * rong);
        const day = t > 0.85 ? 1 : t > 0.6 ? 2 : 3;
        L.decal(x + day, y, SUB, PART.SKIRT, 3);
        for (let i = 0; i < day; i++) L.decal(x + i, y, GOLD, PART.SKIRT, i);
        if (y & 1) L.decal(x - 1, y, GOLD, PART.SKIRT, 1);
      }
      // đầu rồng: sừng, mắt, râu
      dau(L, tam(dau0) - 3, dau0 - 1, ["G..G..", ".GGGGk", "GrGGgk", "GGGgok", "o.kk.."], B);
    },
  },
  // váy chuyển màu dần xuống gấu, đàn bướm trắng bay quanh vạt, nơ lớn sau lưng
  15: {
    ten: "Bách điệp quần",
    id: "outfit_bach_diep",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.88, flare: 2.4 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2.7 }, skirt: vatNu(3) },
    ve(L, S, J, { rows, yW, top, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        const v = (y - top) / Math.max(1, bottom - top);
        if (r === MAIN && rai(x - cx, y - yW) < (v - 0.45) * 30) L.decal(x, y, SUB, p);
      });
      // ống tay cũng ngả màu về phía bàn tay
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        qua(L, [part], (x, y) => {
          const d = Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y);
          if (rai(x - cx, y - yW) < (S.headR * 0.95 - d) * 4) L.decal(x, y, SUB, part);
        });
      const BUOM = { "#": [WHITE, 0], o: [WHITE, 1], g: [GOLD, 0], k: [SUB, 2] };
      const NO = { "#": [SUB, 0], o: [SUB, 1], g: [GOLD, 0], k: [SUB, 3] };
      const h = bottom - yW;
      if (J.dir === "up") {
        // nơ lụa hai cánh, đuôi buông
        dau(L, cx - 5, yW - 1, ["##......##", "####kk####", "#ookggkoo#", "##.kggk.##", "#..#kk#..#", "...#k#o...", "..#o..#o..", "..#o..#o..", ".#o....#o.", ".#......#."], NO); // prettier-ignore
        dau(L, tam(bottom - 6) + 2, bottom - 8, ["#k#", "ogo", "#k#"], BUOM);
        dau(L, tam(bottom - 6) - 6, bottom - 6, ["#k#", "ogo", "#k#"], BUOM);
        return;
      }
      const lon = ["##k##", "#ogo#", "kogok", "#okok"];
      const nho = ["#k#", "ogo", "#k#"];
      const g = J.dir === "right" ? 0 : 1;
      dau(L, tam(yW + Math.round(h * 0.34)) - 4 * g - 1, yW + Math.round(h * 0.28), lon, BUOM);
      dau(L, tam(yW + Math.round(h * 0.6)) + 2 * g, yW + Math.round(h * 0.56), nho, BUOM);
      dau(L, tam(bottom - 5) - 6 * g, bottom - 6, nho, BUOM);
    },
  },
  // vạt là ba tầng lông phượng, sau lưng buông ba lông đuôi có mắt vàng
  16: {
    ten: "Phượng vũ hà y",
    id: "outfit_phuong_vu",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "nhon",
    kim_vai: true,
    boi: true,
    nam: { sleeve: { len: 0.86, flare: 2.2 }, skirt: vat(1.9) },
    nu: { sleeve: { len: 0.88, flare: 2.5 }, skirt: vatNu(2.7) },
    ve(L, S, J, { rows, yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const tang = Math.max(4, Math.round((bottom - yW) / 4));
      qua(L, [PART.SKIRT], (x, y, p, _r, t) => {
        const k = Math.floor((y - yW) / tang);
        const h = du(y - yW, tang);
        const c = du(x - cx + (k & 1 ? 2 : 0), 4);
        // chót mỗi lông bo tròn màu phụ viền vàng, sống lông sáng
        const cuoi = tang - 1 - (c === 0 ? 1 : c === 2 ? -1 : 0);
        // sau lưng bớt vàng để ba lông đuôi nổi lên
        if (h >= cuoi && J.dir !== "up") L.decal(x, y, GOLD, p, c < 2 ? 0 : 1);
        else if (h >= cuoi - 2) L.decal(x, y, SUB, p, t);
        else L.decal(x, y, MAIN, p, c === 1 ? 0 : c === 3 ? 2 : t);
      });
      if (J.dir !== "up") return;
      const tam = tamVat(rows, J);
      const B = { G: [GOLD, 0], g: [GOLD, 1], S: [SUB, 3], w: [WHITE, 0] };
      for (const [dx, dai] of [
        [-5, 0.66],
        [5, 0.66],
        [0, 0.86],
      ]) {
        const y1 = yW + Math.round((bottom - yW) * dai) - 4;
        for (let y = yW + 1; y < y1; y++) {
          const x = Math.round(lerp(cx, tam(y1) + dx, (y - yW) / Math.max(1, y1 - yW)));
          L.decal(x, y, GOLD, PART.SKIRT, 0);
          L.decal(x + 1, y, SUB, PART.SKIRT, 3);
        }
        dau(L, tam(y1) + dx - 2, y1, [".GGg.", "GGSgg", "GSwSg", "GgSgg", ".ggg."], B);
      }
    },
  },
  // áo trắng vẽ trúc bằng mực, gấu và tay loang mực
  17: {
    ten: "Mặc trúc trường sam",
    id: "outfit_mac_truc",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.92, flare: 2.7 }, skirt: vat(1.6) },
    nu: { sleeve: { len: 0.92, flare: 2.8 }, skirt: vatNu(2.2) },
    ve(L, S, J, { rows, yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const tam = tamVat(rows, J);
      qua(L, [PART.SKIRT], (x, y, p) => {
        if (rai(x - cx, y - yW) < (y - bottom + 5) * 3.4) L.decal(x, y, SUB, p, 1);
      });
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        qua(L, [part], (x, y) => {
          const d = y + 0.5 - A.hand.y;
          if (rai(x - cx, y - yW) < (d + 1.5) * 5) L.decal(x, y, SUB, part, 1);
        });
      /** Một thân trúc: đốt sáng, thân mực; `la` = [hàng tính từ gốc, chiều]. */
      const truc = (dx, y0, la) => {
        for (let y = y0; y < bottom - 1; y++) {
          const x = tam(y) + dx;
          if (du(bottom - y, 5) === 4) continue;
          L.decal(x, y, SUB, PART.SKIRT, 2);
          L.decal(x, y, SUB, PART.TORSO, 2);
        }
        for (const [r, s] of la)
          for (const [i, j] of [
            [1, 0],
            [2, 0],
            [2, 1],
            [3, 1],
            [4, 2],
            [1, -1],
            [2, -2],
            [3, -2],
          ])
            for (const p of THAN)
              L.decal(tam(bottom - r + j) + dx + s * i, bottom - r + j, SUB, p, j < 0 ? 0 : 1);
      };
      const cao = bottom - yW;
      if (J.dir === "up") {
        truc(-3, yW - 3, [[Math.round(cao * 0.95), 1], [Math.round(cao * 0.55), -1]]); // prettier-ignore
        truc(3, yW + 5, [[Math.round(cao * 0.68), 1], [Math.round(cao * 0.42), -1]]); // prettier-ignore
      } else if (J.dir === "down") {
        truc(4, yW + 3, [[Math.round(cao * 0.78), -1], [Math.round(cao * 0.45), 1], [Math.round(cao * 0.42), -1]]); // prettier-ignore
      } else truc(-1, yW + 4, [[Math.round(cao * 0.7), 1], [Math.round(cao * 0.45), -1]]); // prettier-ignore
    },
  },
  // nền trời đêm, dải ngân hà vắt chéo vạt, sao trắng vàng; sau lưng trăng khuyết
  18: {
    ten: "Tinh hà đạo bào",
    id: "outfit_tinh_ha",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "tron",
    kim_gau: true,
    boi: true,
    nam: { sleeve: { len: 0.88, flare: 2.4 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2.6 }, skirt: vatNu(2.6) },
    ve(L, S, J, { rows, yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const tam = tamVat(rows, J);
      const s = J.dir === "up" ? 1 : -1;
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        // khoảng cách tới trục dải ngân hà
        const v = (y - yW) / cao;
        const d = Math.abs(x - tam(y) - s * lerp(7, -7, v)) / 3.6;
        if (rai(x - cx, y - yW) < (1.15 - d) * 15) L.decal(x, y, SUB, p, d < 0.4 ? 0 : 1);
      });
      qua(L, [...THAN, ...TAY], (x, y, p) => {
        const h = du((x - cx) * 7 + (y - yW) * 11, 41);
        if (h === 0) L.decal(x, y, WHITE, p, 0);
        else if (h === 20) L.decal(x, y, GOLD, p, 0);
      });
      const B = { G: [GOLD, 0], g: [GOLD, 1], w: [WHITE, 0] };
      if (J.dir === "up") {
        dau(L, cx - 5, yW + 2, ["..GGG...", ".GGg....", "GGg...w.", "GGg..www", "GGg...w.", "GGGg...g", ".GGGggg.", "..Gggg.."], B); // prettier-ignore
      } else {
        // sao bốn cánh lớn
        const y = yW + Math.round(cao * 0.52);
        dau(
          L,
          tam(y) + (J.dir === "right" ? -3 : 1),
          y,
          ["..G..", "..w..", "GwwwG", "..w..", "..G.."],
          B,
        );
      }
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP2_MAU = {
  13: [0x4c6a8c, 0x5a3a28],
  14: [0x2f5488, 0x1d2440],
  15: [0xeab4da, 0x7f58c4],
  16: [0xd2452f, 0x7c1f3c],
  17: [0xf0eee4, 0x3e4a4c],
  18: [0x2c2f62, 0x7a62c4],
};

export const MU_TP2 = {
  // nón rộng vành, rèm lụa rủ quanh, vén ở trước mặt
  5: {
    ten: "Nón rủ màn lụa",
    id: "hat_man_lua",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi }) {
      const vanh = R + 3.6;
      khoi(-2.1, -0.72, (t) => lerp(1.4, vanh, t ** 0.8), MAIN, 50, 5, {
        sac: (u, t) => (t > 0.15 && Math.abs((((u + 1) * 3) % 1) - 0.5) < 0.13 ? 2 : null),
      });
      khoi(-2.28, -2.02, () => 1.5, SUB, 51, 5.4);
      const y0 = Y(-0.72) + 1;
      const y1 = Math.min(T.h - 3, T.oy + Math.round(R * 1.75));
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const hw = vanh - 0.6 + t * 0.8;
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const u = x + 0.5 - cx;
          if (Math.abs(u) > hw) continue;
          // khe vén trước mặt, rộng dần xuống dưới
          if (!sau && (ngang ? u > -R * 0.35 : Math.abs(u) < R * 0.98 + t * 1.2)) continue;
          const nep = du(Math.round(u - t * 2 * Math.sign(u)), 4);
          const duoi = y >= y1 - 1;
          L.put(x, y, duoi ? SUB : WHITE, duoi ? 1 : nep === 0 ? 2 : nep === 1 ? 0 : 1, 55, 1);
        }
      }
    },
  },
  // mũ vàng hình phượng xoè cánh, chuỗi ngọc rủ hai bên
  6: {
    ten: "Phượng quan",
    id: "hat_phuong_quan",
    cho: "nu",
    ve({ R, cx, ngang, sau, Y, khoi, vach, ngoc, nho, T }) {
      khoi(-1.9, -0.66, (t) => R * 1.02 * Math.sqrt(Math.min(1, 0.3 + t * 1.1)), MAIN, 50, 4, {
        sac: (u, _t, x, y) => (du(x + y * 2, 5) === 0 ? 0 : null),
      });
      vach(-0.68, R * 1.06, GOLD, 5);
      vach(-0.68, R * 1.06, SUB, 5, -2);
      const px = (x, y, r, t) => {
        if (x > 1 && x < T.w - 2 && y > 1) nho.push([x, y, r, t]);
      };
      const c = Math.round(cx);
      if (ngang) {
        // phượng nhìn nghiêng: mỏ trước, đuôi ba lông sau
        const y = Y(-1.7);
        ["....GG.", "....GrG", "g..GG..", ".gGGg..", "g.ggg..", ".g....."].forEach((h, j) =>
          [...h].forEach((k, i) => k !== "." && px(c - 2 + i, y + j - 1, k === "r" ? LIP : GOLD, k === "g" ? 1 : 0)),
        ); // prettier-ignore
      } else {
        const y = Y(-1.62);
        const HINH = sau
          ? ["g..GG..g", "Gg.GG.gG", ".GgGGgG.", "..GggG..", "...gg..."]
          : ["...GG...", "g..rr..g", "Gg.GG.gG", "GGgGGgGG", ".GGggGG.", "..grrg.."];
        HINH.forEach((h, j) =>
          [...h].forEach((k, i) => k !== "." && px(c - 4 + i, y + j - 1, k === "r" ? LIP : GOLD, k === "g" ? 1 : 0)),
        ); // prettier-ignore
      }
      // chuỗi ngọc bên thái dương
      const ben = ngang ? [-R * 0.55] : [-R * 1.12, R * 1.12];
      for (const k of ben)
        for (let v = Y(-0.6), i = 0; v <= Y(0.75); v++, i++)
          px(Math.round(cx + k - 0.5), v, i % 3 === 2 ? LIP : GOLD, i % 3 ? 1 : 0);
      if (sau) ngoc(c - 1, Y(-0.95), 6);
    },
  },
  // dải lụa buộc trán có ngọc, hai đuôi bay sau gáy
  7: {
    ten: "Mạt ngạch ngọc",
    id: "hat_mat_ngach",
    cho: "chung",
    ve({ R, T, cx, ngang, sau, Y, nho }) {
      // dải chỉ dày hai điểm: đặt sau khi viền mực, nếu không mực nuốt hết màu
      const y = Y(-0.6);
      const hw = R + 0.6;
      for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
        const u = (x + 0.5 - cx) / hw;
        if (Math.abs(u) > 1) continue;
        const cong = Math.round((ngang ? 0 : u * u) * -1);
        for (const i of [0, 1])
          nho.push([x, y + i + cong, MAIN, u > 0.5 ? 2 : i || (u < -0.3 ? 0 : 1)]);
      }
      const duoi = (x0, s, dai) => {
        for (let i = 0; i < dai; i++) {
          const x = Math.round(x0 + s * (i * 0.32 + Math.sin(i * 0.7) * 0.9));
          for (const w of [0, 1])
            if (x + w > 1 && x + w < T.w - 2)
              nho.push([x + w, y + 1 + i, i > dai - 3 ? SUB : MAIN, w ? 2 : 0]);
        }
      };
      const c = Math.round(cx);
      if (sau) {
        for (const s of [-1, 1]) duoi(c - 1 + s * 1.5, s, Math.round(R * 1.9));
        for (const [i, j] of [
          [-3, 0],
          [-2, -1],
          [-2, 1],
          [-1, 0],
          [0, 0],
          [1, -1],
          [1, 1],
          [2, 0],
        ])
          // prettier-ignore
          nho.push([c + i, y + j + 1, MAIN, 0]);
      } else if (ngang) {
        duoi(cx - R - 1, -1, Math.round(R * 1.7));
        duoi(cx - R, -0.4, Math.round(R * 1.4));
        for (const [i, t] of [[0, 0], [1, 1]]) nho.push([c + Math.round(R * 0.6) + i, y, SUB, t], [c + Math.round(R * 0.6) + i, y + 1, SUB, t + 1]); // prettier-ignore
      } else
        for (const [i, j, r, t] of [
          [-1, 0, SUB, 0],
          [0, 0, SUB, 1],
          [-1, 1, SUB, 1],
          [0, 1, SUB, 2],
          [-2, 0, GOLD, 0],
          [1, 0, GOLD, 1],
          [-2, 1, GOLD, 1],
          [1, 1, GOLD, 1],
        ])
          nho.push([c + i, y + j, r, t]);
    },
  },
  // mũ trùm kín đầu, chóp hơi nhọn, viền màu phụ quanh mặt
  8: {
    ten: "Mũ trùm dạ hành",
    id: "hat_mu_trum",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const y0 = Y(-2);
      const y1 = T.oy + Math.round(R * 1.5);
      for (let y = y0; y <= y1; y++) {
        const v = (y + 0.5 - T.oy) / R;
        // vòm nhọn ở đỉnh, ôm má, thu vào ở cổ
        const t = (y - y0) / Math.max(1, T.oy - y0);
        const hw =
          v < 0
            ? (R + 2.6) * Math.min(1, t ** 0.45) + 0.6
            : R + 3.2 - (v > 0.7 ? (v - 0.7) * R * 0.5 : 0);
        const lech = ngang ? -(1 - Math.min(1, t)) * R * 0.35 - R * 0.08 : 0;
        for (let x = Math.floor(cx + lech - hw); x < Math.ceil(cx + lech + hw); x++) {
          const u = x + 0.5 - cx - lech;
          if (Math.abs(u) > hw) continue;
          // nhìn ngang: dưới cằm vải ôm cổ, không chìa ra trước
          if (ngang && v > 0.75 && x > cx + R * 0.35) continue;
          // ô mặt: bầu dục, nhìn ngang lệch ra trước
          const mx = ngang ? (x + 0.5 - cx - R * 0.95) / (R * 1.25) : (x + 0.5 - cx) / (R * 0.98);
          const my = (v - 0.22) / 0.98;
          const o = Math.hypot(mx, my);
          if (!sau && o < 1) continue;
          const vien = !sau && o < 1.26;
          const k = u / hw;
          const nep = sau ? Math.abs(k + 0.12) < 0.1 || Math.abs(k - 0.4) < 0.08 : false;
          L.put(
            x,
            y,
            vien ? SUB : MAIN,
            vien ? (k < 0 ? 0 : 1) : nep || k > 0.5 ? 2 : k < -0.4 ? 0 : 1,
            50,
            4,
          );
        }
      }
      // khuy cài dưới cằm
      if (!sau && !ngang)
        for (const i of [-1, 0]) nho.push([Math.round(cx) + i, y1 - 1, GOLD, i + 1]);
    },
  },
};
export const MU_TP2_MAU = {
  5: [0xc9b07a, 0x7fb4cc],
  6: [0xb8303c, 0x3fae9c],
  7: [0xe9edf5, 0x3f8fd0],
  8: [0x343a4e, 0x8c2f3c],
};

export const CHOANG_TP2 = {
  // lông hạc xếp lớp, hàng lông cuối đen
  5: {
    ten: "Hạc vũ sưởng",
    id: "cloak_hac_vu",
    cho: "chung",
    dai: 0.14,
    xoe: 5.2,
    co: "long",
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          const r = day - y;
          const k = Math.floor(r / 4);
          const h = du(r, 4);
          const c = du(x - cx + (k & 1 ? 2 : 0), 4);
          // chót lông bo tròn: khe tối giữa hai lông
          if (r < 7 - (c === 0 ? 2 : 0)) L.decal(x, y, SUB, PART.CHOANG, c === 1 ? 0 : 1);
          else if (h === 0 && c !== 0) L.decal(x, y, MAIN, PART.CHOANG, 2);
          else if (h === 1 && c === 0) L.decal(x, y, MAIN, PART.CHOANG, 2);
        }
    },
  },
  // nền đen, lửa bốc từ gấu lên, lõi vàng
  6: {
    ten: "Viêm vân phi phong",
    id: "cloak_viem_van",
    cho: "chung",
    dai: 0.1,
    xoe: 5.6,
    co: "dung",
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const cao = day - vai.y;
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          const p = du(x - cx + 2, 7);
          const lua = [3, 6, 10, 13, 9, 5, 2][p] * (cao / 30);
          const uon = du(Math.floor((x - cx + 2) / 7), 2) ? 0.72 : 1;
          const r = day - y;
          if (r < lua * uon * 0.45) L.decal(x, y, GOLD, PART.CHOANG, r < 2 ? 0 : 1);
          else if (r < lua * uon) L.decal(x, y, SUB, PART.CHOANG, r > lua * uon - 1.5 ? 2 : 0);
          // tàn lửa bay trên vạt
          else if (r < cao * 0.75 && du((x - cx) * 5 + y - Math.round(vai.y) * 1, 29) === 0)
            L.decal(x, y, SUB, PART.CHOANG, 0);
        }
    },
  },
};
export const CHOANG_TP2_MAU = { 5: [0xf2f3f0, 0x2c303c], 6: [0x35262c, 0xe2562c] };

export const HAI_TP2 = {
  // hài lụa mũi cong, hoa thêu ở mu
  10: {
    ten: "Hài thêu hoa",
    id: "boots_theu_hoa",
    cho: "nu",
    co: 1.6,
    no: 0.3,
    vien: 1,
    mui: true,
    venh: 1.8,
    ve(L, S, J, { G, part }) {
      const x = Math.round(lerp(G.ankle.x, G.toe.x, 0.45));
      const y = Math.round(G.toe.y - 1);
      L.decal(x - 1, y, WHITE, part, 0);
      L.decal(x, y - 1, WHITE, part, 0);
      L.decal(x, y, GOLD, part, 0);
    },
  },
  // ống bó, sau cổ chân mọc đôi cánh trắng nhỏ
  11: {
    ten: "Hài phi vũ",
    id: "boots_phi_vu",
    cho: "chung",
    co: 1.42,
    no: 0.4,
    vien: 1,
    ve(L, S, J, { G, part }) {
      const side = part === PART.LEG_R ? 1 : -1;
      const s = J.dir === "right" ? -1 : Math.sign(G.ankle.x - J.hipC.x) || side;
      const ax = Math.round(G.ankle.x + s * 1.6);
      const ay = Math.round(G.ankle.y);
      ["##...", "###..", "#####", ".#o##", "..##."].forEach((h, j) =>
        [...h].forEach((c, i) => {
          const x = ax + s * (4 - i) - (s < 0 ? 1 : 0);
          const y = ay - 6 + j;
          if (c !== "." && x > 1 && x < S.W - 2 && y < S.ground - 1)
            L.put(x, y, WHITE, c === "o" ? 2 : 0, part, G.ankle.d + 2);
        }),
      );
      L.decal(Math.round(G.ankle.x), ay, GOLD, part, 0);
    },
  },
};
export const HAI_TP2_MAU = { 10: [0xd8586c, 0xf0d9a0], 11: [0x3f6fa8, 0xe6c56a] };

export const MA_OUTFIT_TP2 = Object.keys(OUTFITS_TP2);
export const MA_MU_TP2 = Object.keys(MU_TP2);
export const MA_CHOANG_TP2 = Object.keys(CHOANG_TP2);
export const MA_HAI_TP2 = Object.keys(HAI_TP2);
