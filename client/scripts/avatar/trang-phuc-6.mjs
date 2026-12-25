// Trang phục đợt sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 37-42, mũ 21-24, áo choàng 13-14, hài 18-19. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-5.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua, quan } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { dau, du, tamVat, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];

export const OUTFITS_TP6 = {
  // giáp gỗ ghép ván đóng đinh, bánh răng vàng giữa ngực, tấm gỗ treo quanh hông
  37: {
    ten: "Cơ quan mộc giáp",
    id: "outfit_co_quan",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.5, flare: 0.8 }, skirt: { len: 0.92, flare: 1.9 } },
    nu: { sleeve: { len: 0.54, flare: 0.9 }, skirt: { len: 0.92, flare: 2.2 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const c = Math.round(J.shC.x) + (J.dir === "right" ? 2 : 0);
      const y0 = Math.round(J.shC.y);
      quan(L, S, J);
      // thân: ván ngang, khe sẫm, đinh ở hai mép
      qua(L, [PART.TORSO, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        const h = du(y - y0, 4);
        L.decal(x, y, MAIN, p, h === 3 ? 3 : h === 0 ? 0 : du(x * 3 + y, 7) === 0 ? 2 : 1);
      });
      // tấm gỗ treo: rộng 4 cột, hai hàng so le, mỗi tấm một đinh vàng
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN || y <= yW + 1) return;
        const t = Math.floor(((y - yW - 2) * 2) / Math.max(1, bottom - yW - 1));
        const i = du(x - cx + (t ? 2 : 0), 5);
        const j = y - yW - 2 - (t * (bottom - yW - 1)) / 2;
        if (i === 4) L.decal(x, y, SUB, p, 3);
        else if (j >= 0 && j < 1) L.decal(x, y, SUB, p, 1);
        else if (i === 1 && j >= 2 && j < 3) L.decal(x, y, GOLD, p, 0);
        else L.decal(x, y, MAIN, p, i === 0 ? 0 : i === 3 ? 2 : 1);
      });
      // bánh răng: tám răng, lỗ trục sẫm (nhìn sau: bánh nhỏ)
      const B = { G: [GOLD, 0], g: [GOLD, 1], o: [GOLD, 2], k: [SUB, 3], s: [SUB, 0] };
      const lon = ["..G.G..", ".GGGgG.", "GGkkkgg", ".GkskG.", "GgkkkgG", ".gGgoo.", "..g.o.."];
      const nho = [".G.G.", "GGgGg", ".gkg.", "GggoG", ".g.o."];
      if (J.dir === "up") dau(L, c - 3, y0 + 3, lon, B, [PART.TORSO]);
      else dau(L, c - 3, y0 + 2, J.dir === "right" ? nho : lon, B, [PART.TORSO]);
      // bánh răng nhỏ ốp vai
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        dau(L, Math.round(A.sh.x) - 3, Math.round(A.sh.y) - 1, nho, B, [part]);
    },
  },
  // men trắng vẽ lam: hoa dây lớn giữa vạt, hàng cánh sen lam quanh gấu
  38: {
    ten: "Thanh hoa từ y",
    id: "outfit_thanh_hoa",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.2 }, skirt: vat(1.9) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(2.7) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      // gấu: cánh sen dựng, viền lam đậm ruột nhạt, dưới hai chỉ lam
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        if (h > 7) return;
        if (h === 0 || h === 7) return L.decal(x, y, SUB, p, h ? 0 : 2);
        const i = Math.abs(du(x - cx + 3, 6) - 2.5);
        const w = h > 4 ? 2.6 - (h - 4) * 0.9 : 2.6;
        L.decal(x, y, i > w ? MAIN : i > w - 1 ? SUB : MAIN, p, i > w ? 0 : i > w - 1 ? 1 : 1);
      });
      // hoa mẫu lớn, dây uốn hai bên
      const B = { b: [SUB, 1], d: [SUB, 2], n: [SUB, 0], w: [WHITE, 0] };
      const HOA = ["...bbb...", ".bbnwnb..", "bnwndnwnb", "bbndddnbb", ".bnwdwnb.", "..bbbbb..", "d...d...d", ".dd.d.dd.", "...dd...."]; // prettier-ignore
      const y = Math.round(lerp(yW, bottom, 0.45));
      dau(L, tam(y) - (J.dir === "right" ? 5 : 4), y - 4, HOA, B, [PART.SKIRT]);
      // ngực: cành nhỏ; lưng: đoá lớn
      const c = Math.round(J.shC.x);
      const y0 = Math.round(J.shC.y);
      if (J.dir === "up") dau(L, c - 4, y0 + 3, HOA, B, [PART.TORSO]);
      else dau(L, c + (J.dir === "right" ? -3 : 2), y0 + 5, [".b.", "bnb", ".bd", "d.."], B, [PART.TORSO]); // prettier-ignore
      // chấm lam trên tay áo
      qua(L, TAY, (x, y1, p, r) => {
        if (r === MAIN && du(x - c, 4) === 0 && du(y1 - y0, 4) === 0) L.decal(x, y1, SUB, p, 1);
      });
    },
  },
  // áo đen bó, khăn quàng đỏ, đai chéo cài dao nhỏ, tay quấn băng
  39: {
    ten: "Dạ hành ảnh y",
    id: "outfit_anh_y",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.62, flare: 0.3 }, skirt: { len: 0.7, flare: 1.2 } },
    nu: { sleeve: { len: 0.66, flare: 0.3 }, skirt: { len: 0.72, flare: 1.6 } },
    ve(L, S, J, { yW }) {
      const c = Math.round(J.shC.x);
      const y0 = Math.round(J.shC.y) - 1;
      const D = J.dir;
      quan(L, S, J);
      // đai chéo màu phụ sẫm, dao trắng cài thành hàng
      const s = D === "up" ? -1 : 1;
      qua(L, [PART.TORSO], (x, y, p) => {
        const a = (x + 0.5 - c) * s;
        const h = y - y0 - 7;
        const e = a - h * 0.9;
        if (y >= yW) return;
        if (Math.abs(e) < 1.6) L.decal(x, y, GOLD, p, e < 0 ? 2 : 3);
        else if (D !== "up" && e >= 1.6 && e < 4.2 && du(y - y0, 3) === 0) L.decal(x, y, WHITE, p, e < 3 ? 1 : 0); // prettier-ignore
      });
      // khăn quàng hai vòng quanh cổ và vai
      qua(L, [PART.TORSO, ...TAY], (x, y, p) => {
        const a = Math.abs(x + 0.5 - c);
        const h = y - y0 + Math.floor(a * 0.25);
        if (a > J.G.shHW + 1.5 || h > 3) return;
        L.decal(x, y, SUB, p, h === 3 ? 3 : h < 2 ? 0 : 1);
      });
      // đuôi khăn: sau lưng hai dải, nhìn ngang một dải; phía trước để lộ đai dao
      const day = D === "up" ? [[-2, 13], [1, 10]] : D === "right" ? [[-4, 9]] : []; // prettier-ignore
      for (const [dx, n] of day)
        for (let i = 0; i < n; i++)
          for (const [k, t] of [[0, 0], [1, 1], [2, 2]]) for (const p of THAN) L.decal(c + dx + k, y0 + 4 + i, SUB, p, i === n - 1 ? 3 : t); // prettier-ignore
      // băng quấn cẳng tay
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        // prettier-ignore
        qua(L, [part], (x, y) => {
          const d = Math.floor(Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y));
          if (d < 8 && d > 1) L.decal(x, y, WHITE, part, d % 3 === 1 ? 3 : 1);
        });
    },
  },
  // đôi cánh bướm khổng lồ xoè trên vạt, bướm nhỏ ở ngực và lưng
  40: {
    ten: "Thải điệp vũ quần",
    id: "outfit_thai_diep",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.88, flare: 2 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2.4 }, skirt: vatNu(3) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cao = bottom - yW;
      const c = tam(Math.round(lerp(yW, bottom, 0.5)));
      // cánh: trên lớn dưới nhỏ, viền sẫm, dải vàng, đốm trắng; thân ở giữa vạt
      const canh = [
        [0.42, cao * 0.27, 0.34],
        [0.79, cao * 0.17, 0.27],
      ];
      qua(L, [PART.SKIRT], (x, y, p) => {
        const a = Math.abs(x + 0.5 - c - 0.5);
        const v = (y - yW) / cao;
        if (a < 1 && v > 0.16 && v < 0.88) return L.decal(x, y, SUB, p, 3);
        for (const [vc, ry, k] of canh) {
          const rx = cao * k;
          const [i, j] = [(a - rx - 0.6) / rx, (y - yW - cao * vc - (vc < 0.5 ? -a * 0.25 + 1 : 0)) / ry]; // prettier-ignore
          const e = Math.hypot(i, j);
          if (e > 1) continue;
          if (e > 0.74) L.decal(x, y, SUB, p, 2);
          else if (Math.hypot(i - 0.15, j) < 0.27) L.decal(x, y, WHITE, p, 0);
          else L.decal(x, y, e > 0.46 ? SUB : GOLD, p, e > 0.46 ? 0 : i < 0 ? 1 : 0);
          return;
        }
      });
      const B = { d: [SUB, 2], s: [SUB, 0], G: [GOLD, 0], k: [SUB, 3] };
      const nho = ["ds.sd", "sGkGs", ".sks.", "ds.sd"];
      const lon = ["dd...dd", "dssksss", "dsGkGsd", ".dsksd.", ".sGkGs.", ".dd.dd."];
      const [vx, vy] = [Math.round(J.shC.x), Math.round(J.shC.y)];
      if (J.dir === "up") dau(L, vx - 3, vy + 4, lon, B, [PART.TORSO]);
      else dau(L, vx - (J.dir === "right" ? 3 : 2), vy + 6, nho, B, [PART.TORSO]);
    },
  },
  // nửa ngày nửa đêm: bên sáng có mặt trời vàng, bên tối có trăng khuyết và sao
  41: {
    ten: "Nhật nguyệt đạo bào",
    id: "outfit_nhat_nguyet",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.94, flare: 2.7 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.94, flare: 2.9 }, skirt: vatNu(2.6) },
    ve(L, S, J, { rows, yW, bottom }) {
      const D = J.dir;
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      // bên phải của người mặc là ngày; nhìn ngang thấy trọn bên ngày, mép trước hé bên đêm
      const dem = (x, y) => {
        const m = D === "right" ? Math.max(cx + 3, tam(y) + 3) : cx;
        return D === "up" ? x < m : x >= m;
      };
      const to = (x, y, p, r, t) => {
        if (r === MAIN) L.decal(x, y, SUB, p, Math.min(2, t));
      };
      qua(L, THAN, (x, y, p, r, t) => dem(x, y) && to(x, y, p, r, t));
      qua(L, [PART.ARM_L], to);
      // viền gấu và tay: vàng bên ngày, bạc bên đêm
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        if (h === 1 || h === 2) L.decal(x, y, dem(x, y) ? WHITE : GOLD, p, h === 1 ? 1 : 0);
      });
      const B = { G: [GOLD, 0], g: [GOLD, 1], o: [GOLD, 2], w: [WHITE, 0], v: [WHITE, 1] };
      const NHAT = ["G..G..G", ".GgggG.", ".gGGGg.", "GgGGGgG", ".gGGGo.", ".Gggoo.", "G..G..G"];
      const NGUYET = [".www..", "wwv...", "wwv...", "wwvv.w", ".wwwww", "..www."];
      const s = D === "up" ? -1 : 1;
      const y1 = Math.round(lerp(yW, bottom, 0.66));
      const y2 = Math.round(lerp(yW, bottom, 0.64));
      if (D === "right") dau(L, tam(y1) - 7, y1 - 3, NHAT, B, [PART.SKIRT]);
      else {
        dau(L, cx - s * 4 - 4, y1 - 3, NHAT, B, [PART.SKIRT]);
        dau(L, cx + s * 4 - 3, y2 - 3, NGUYET, B, [PART.SKIRT]);
      }
      // sao lác đác bên đêm
      qua(L, [...THAN, PART.ARM_L], (x, y, p, r) => {
        if (r === SUB && (p === PART.ARM_L || dem(x, y)) && du(x * 5 + (y - yW) * 3, 19) === 0) L.decal(x, y, WHITE, p, 0); // prettier-ignore
      });
    },
  },
  // áo trăm mảnh vá, chỉ khâu lộ, dây thừng đeo bầu rượu
  42: {
    ten: "Bách nạp y",
    id: "outfit_bach_nap",
    cho: "nam",
    collar: "cheo",
    belt: false,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.72, flare: 1.4 }, skirt: { len: 1.05, flare: 2 } },
    nu: { sleeve: { len: 0.76, flare: 1.6 }, skirt: { len: 1.05, flare: 2.4 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const D = J.dir;
      quan(L, S, J);
      const MANH = [[MAIN, 1], [SUB, 1], [MAIN, 0], [GOLD, 2], [MAIN, 2], [WHITE, 2], [SUB, 0]]; // prettier-ignore
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        // mảnh vá 6x5, hàng lệch nhau; chỉ khâu nét đứt ở mép mảnh
        const h = Math.floor((y - yW + 100) / 5);
        const lech = (h % 3) * 2;
        const o = Math.floor((x - cx + lech + 120) / 6);
        const [i, j] = [du(x - cx + lech, 6), du(y - yW, 5)];
        const [m, t] = MANH[du(o * 3 + h * 5, 7)];
        if (i === 0) L.decal(x, y, j & 1 ? MAIN : m, p, j & 1 ? 3 : t);
        else if (j === 0) L.decal(x, y, i & 1 ? MAIN : m, p, i & 1 ? 3 : t);
        else L.decal(x, y, m, p, t);
        // gấu rách: chót sợi sẫm so le
        if (p === PART.SKIRT && bottom - y < [1, 3, 0, 2][du(x - cx, 4)]) L.decal(x, y, MAIN, p, 3);
      });
      // dây thừng quanh eo
      qua(L, THAN, (x, y, p) => {
        if (y === yW || y === yW + 1) L.decal(x, y, GOLD, p, du(x + y, 2) ? 0 : 2);
      });
      // bầu rượu treo hông (nhìn sau đổi bên)
      const x = D === "right" ? cx - 5 : cx + (D === "up" ? 2 : -7);
      const B = { r: [SUB, 1], G: [GOLD, 0], g: [GOLD, 1], o: [GOLD, 2] };
      dau(L, x, yW + 1, ["..r..", ".Gg..", ".Ggo.", ".rrr.", "GGggo", "GGggo", "Ggggo", ".goo."], B, [PART.SKIRT, ...TAY]); // prettier-ignore
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP6_MAU = {
  37: [0xa9743f, 0x3f5a62],
  38: [0xeef2f6, 0x2f5fc0],
  39: [0x343848, 0xb42c3c],
  40: [0xd9c4f0, 0x7a3fa8],
  41: [0xf0e6cc, 0x2c3468],
  42: [0x9a8468, 0x5a7488],
};

export const MU_TP6 = {
  // mũ ô sa hai tầng, cặp cánh chuồn chìa ngang, ngọc giữa trán
  21: {
    ten: "Ô sa cánh chuồn",
    id: "hat_o_sa",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, vach, ngoc }) {
      khoi(-2.2, -1.45, (t) => R * lerp(0.62, 0.8, Math.sqrt(t)), MAIN, 51, 4, { lech: () => (ngang ? -R * 0.22 : 0) }); // prettier-ignore
      khoi(-1.55, -0.64, (t) => R * lerp(0.98, 1.08, t), MAIN, 50, 5);
      vach(-0.66, R * 1.08, SUB, 6);
      // cánh chuồn: phiến bầu dục mỏng, gốc hẹp đầu tròn
      const y = Y(-1.05);
      const canh = (s, x0, dai) => {
        for (let i = 0; i < dai; i++) {
          const t = i / (dai - 1);
          const n = t < 0.25 ? 1 : 2;
          const x = Math.round(x0) + (s > 0 ? i : -1 - i);
          if (x < 1 || x > T.w - 2) continue;
          for (let j = -n; j <= n; j++) L.put(x, y + j, j ? MAIN : SUB, j < 0 ? 0 : j ? 1 : 0, 53, 7); // prettier-ignore
        }
      };
      if (ngang) canh(-1, cx - R * 0.55, Math.round(R * 0.75));
      else for (const s of [-1, 1]) canh(s, cx + s * R * 1.02, T.w);
      if (!sau) ngoc(Math.round(cx + (ngang ? R * 0.62 : 0)) - 1, Y(-1.25), 8);
    },
  },
  // tán nấm đỏ chấm trắng, mép dưới có hàng phiến kem
  22: {
    ten: "Mũ linh cô",
    id: "hat_linh_co",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y }) {
      const vanh = R + 3.4;
      const [y0, y1] = [Y(-2.2), Y(-0.74)];
      const DOM = ngang ? [[-0.45, 0.62, 1.9], [0.35, 0.36, 1.7], [0.78, 0.8, 1.2], [-0.1, 0.12, 1.1]] : sau ? [[0, 0.42, 2], [-0.6, 0.72, 1.6], [0.62, 0.66, 1.7], [0.3, 0.1, 1.1]] : [[-0.42, 0.5, 2], [0.36, 0.3, 1.6], [0.62, 0.78, 1.7], [-0.85, 0.86, 1.1], [0.06, 0.84, 1.1]]; // prettier-ignore
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const hw = vanh * Math.sqrt(1 - (1 - t) ** 2 * 0.93) * (t > 0.94 ? 0.94 : 1);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const u = (x + 0.5 - cx) / vanh;
          if (Math.abs(x + 0.5 - cx) > hw || x < 1 || x > T.w - 2) continue;
          const dom = DOM.some(([a, b, r]) => Math.hypot((u - a) * vanh, (t - b) * (y1 - y0)) < r); // prettier-ignore
          L.put(x, y, dom ? WHITE : MAIN, dom ? (u > 0.5 ? 1 : 0) : u < -0.45 || t < 0.2 ? 0 : u > 0.45 ? 2 : 1, 50, 5); // prettier-ignore
        }
      }
      // phiến nấm dưới tán
      const hw = R * 1.12;
      for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++)
        for (const j of [1, 2])
          if (Math.abs(x + 0.5 - cx) <= hw) L.put(x, y1 + j, SUB, du(x - Math.round(cx), 2) ? 0 : 2, 51, 4.5); // prettier-ignore
    },
  },
  // vầng hào quang vàng sau đầu, tia nhọn, hở ở đỉnh; giữ nguyên kiểu tóc
  23: {
    ten: "Nhật luân bảo quang",
    id: "hat_nhat_luan",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const oy = T.oy - R * 0.25;
      const [r0, r1] = [R + 0.7, R + 3.9];
      if (ngang) {
        // nhìn cạnh: vành dẹt dựng sau gáy, giữa sáng
        const x0 = cx - R * 1.2;
        for (let y = Math.max(1, Math.round(oy - r1)); y <= oy + R * 0.8; y++) {
          const hw = 2.7 * Math.sqrt(Math.max(0, 1 - ((y + 0.5 - oy) / (r1 + 0.6)) ** 2));
          for (let x = Math.floor(x0 - hw); x < x0 + hw; x++)
            if (x > 0) L.put(x, y, MAIN, 1, 50, 5);
          if (hw > 1.6) nho.push([Math.round(x0) - 1, y, MAIN, 0], [Math.round(x0), y, du(y, 3) ? MAIN : SUB, 1]); // prettier-ignore
        }
      } else
        for (let y = 1; y < T.h - 1; y++)
          for (let x = 1; x < T.w - 1; x++) {
            const [a, b] = [x + 0.5 - cx, y + 0.5 - oy];
            const e = Math.hypot(a, b);
            // vành hở ở đỉnh: cột giữa đầu có điểm đặc thì bộ ghép coi là mũ phủ và giấu búi tóc
            if (b > R * 0.75 || (b < 0 && Math.abs(x + 0.5 - T.ox) < 1.2)) continue;
            // mười hai tia: chỗ có tia thì vành dày thêm, chót màu phụ
            const g = Math.atan2(b, a) / Math.PI;
            const tia = Math.abs(du(g * 6 + 0.5, 1) - 0.5) < 0.24;
            if (e < r0 || e > (tia ? r1 + 0.8 : r1 - 0.5)) continue;
            L.put(x, y, MAIN, 1, 50, 5);
            // lòng vành đặt sau khi viền mực để không bị nuốt
            if (e > r0 + 0.7 && e < r1 - 1) nho.push([x, y, MAIN, a < 0 ? 0 : 1]);
            else if (tia && e >= r1 - 1 && e < r1) nho.push([x, y, SUB, 0]);
          }
      // xích trán ngọc giữ vầng sáng
      const c = Math.round(cx);
      if (!sau && !ngang) for (const [i, j, r, t] of [[-4, 0, MAIN, 1], [-3, 0, MAIN, 0], [-2, 1, MAIN, 0], [2, 0, MAIN, 1], [3, 0, MAIN, 1], [1, 1, MAIN, 1], [-1, 1, SUB, 0], [0, 1, SUB, 1], [-1, 2, SUB, 1], [0, 2, SUB, 2]]) nho.push([c + i, Y(-0.72) + j, r, t]); // prettier-ignore
      if (ngang) for (const [i, j, r] of [[0, 0, MAIN], [1, 0, MAIN], [2, 1, MAIN], [3, 1, SUB], [3, 2, SUB]]) nho.push([c + Math.round(R * 0.25) + i, Y(-0.72) + j, r, 0]); // prettier-ignore
    },
  },
  // băng đô nơ cài đôi tai thỏ: một tai dựng, một tai gập
  24: {
    ten: "Tai thỏ ngọc",
    id: "hat_tai_tho",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, vach, nho }) {
      const [y0, y1] = [Y(-2.25), Y(-0.95)];
      const tai = (x0, s, gap, d) => {
        // trục tai đi từ gốc lên; tai gập thì nửa trên đổ ra ngoài
        const N = 24;
        const cao = y1 - y0;
        const w = R * 0.3;
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          const x = x0 + s * (gap && t > 0.5 ? cao * 0.1 + (t - 0.5) * cao * 1.15 : t * cao * 0.2);
          const y = gap && t > 0.5 ? y1 - cao * 0.5 - Math.sin((t - 0.5) * Math.PI * 2) * cao * 0.08 + (t - 0.5) * cao * 0.2 : y1 - t * cao; // prettier-ignore
          const r = w * (0.72 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.05)));
          for (let b = Math.floor(y - r); b <= y + r; b++)
            for (let a = Math.floor(x - r); a <= x + r; a++) {
              const e = Math.hypot(a + 0.5 - x, b + 0.5 - y);
              if (e > r || a < 1 || a > T.w - 2 || b < 1) continue;
              const ruot = !sau && t > 0.12 && t < 0.92 && e < r * 0.5;
              L.put(a, b, ruot ? SUB : MAIN, ruot ? 0 : a + 0.5 < x ? 0 : 1, 51, d + (ruot ? 0.2 : 0)); // prettier-ignore
            }
        }
      };
      if (ngang) {
        // chừa cột giữa đầu: có điểm đặc ở đó thì bộ ghép coi là mũ phủ và giấu búi tóc
        tai(cx + R * 0.66, 0.4, false, 6);
        tai(cx - R * 0.5, -1, true, 7);
      } else {
        const s = sau ? -1 : 1;
        tai(cx - s * R * 0.5, -s, false, 6);
        tai(cx + s * R * 0.5, s, true, 6);
      }
      vach(-0.92, R * 0.98, SUB, 8);
      // nơ ở chân tai gập
      const c = Math.round(cx + (ngang ? -R * 0.35 : sau ? -R * 0.6 : R * 0.6));
      ["s...s", "ssdss", "s.d.s"].forEach((h, j) => [...h].forEach((k, i) => k !== "." && nho.push([c - 2 + i, Y(-0.98) + j, SUB, k === "d" ? 2 : 0]))); // prettier-ignore
    },
  },
};
export const MU_TP6_MAU = {
  21: [0x2c3044, 0xc9a24a],
  22: [0xd2423c, 0xf0dcb4],
  23: [0xf2c04a, 0xe8783a],
  24: [0xf4f0f4, 0xf08aa4],
};

export const CHOANG_TP6 = {
  // lá xanh lớn xếp lớp như mái ngói, gân sáng, gấu là mũi lá
  13: {
    ten: "Thiên diệp phi phong",
    id: "cloak_thien_diep",
    cho: "chung",
    dai: 0.04,
    xoe: 5,
    co: "dung",
    khoet: (u, ngang) => Math.abs(du(u * (ngang ? 2 : 4), 1) - 0.5) * 8,
    ve(L, S, J, { rows, vai }) {
      const cx = Math.round(vai.x);
      const y0 = Math.round(vai.y) + 3;
      const [W, H] = [8, 6];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          // hàng lá trên đè hàng dưới: thử lá hàng trên (mũi thò xuống) trước
          const h = Math.floor((y - y0) / H);
          let ve = null;
          for (const k of [h - 1, h]) {
            const a = du(x - cx + (k & 1 ? 0 : W / 2), W) - (W - 1) / 2;
            const v = (y - y0 - k * H) / (H * 1.6);
            const w = v < 0.3 ? 3.9 : 3.9 * (1 - (v - 0.3) / 0.7) ** 0.8;
            if (k < 0 || v > 1 || Math.abs(a) > w) continue;
            const mep = Math.abs(a) > w - 1;
            // chót lá viền sáng, gân sẫm, gốc lá chìm trong bóng
            ve = mep
              ? [SUB, v > 0.4 ? (a < 0 ? 0 : 1) : 2]
              : Math.abs(a) < 0.6 && v < 0.85
                ? [MAIN, 3]
                : [MAIN, v < 0.35 ? 2 : a < 0 ? 0 : 1];
            break;
          }
          const [r, s] = ve ?? [MAIN, 3];
          L.decal(x, y, r, PART.CHOANG, s);
        }
    },
  },
  // tấm da hổ: vằn hai bên, sống lưng sẫm, chân và đuôi rủ ở gấu
  14: {
    ten: "Hổ bì phi phong",
    id: "cloak_ho_bi",
    cho: "nam",
    dai: 0.02,
    xoe: 4.8,
    co: "long",
    khoet: (u, ngang) => (ngang ? (u < 0.42 ? 0 : u < 0.62 ? 7 : 3) : Math.abs(u - 0.5) < 0.08 ? 0 : Math.abs(u - 0.5) > 0.27 ? 2 : 8), // prettier-ignore
    ve(L, S, J, { rows, vai, day }) {
      const y0 = Math.round(vai.y) + 3;
      const ngang = J.dir === "right";
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const u = (x + 0.5 - lo) / (hi - lo + 1);
          const m = ngang ? u : Math.abs(u - 0.5) * 2; // 0 ở sống lưng, 1 ở mép
          const mm = ngang ? 1 - u : m;
          const h = y - y0 + Math.floor(mm * 3);
          // vằn nhọn dần vào giữa; đuôi khoanh
          const van = du(h, 5) < (mm > 0.62 ? 2 : 1) && mm > (Math.floor(h / 5) & 1 ? 0.28 : 0.42);
          const cuoi = day - y;
          if (cuoi < 4 && mm > 0.5) L.decal(x, y, WHITE, PART.CHOANG, cuoi > 2 ? 1 : 0);
          else if (van || (!ngang && m < 0.12 && du(y - y0, 4) < 3))
            L.decal(x, y, SUB, PART.CHOANG, 2); // prettier-ignore
          else L.decal(x, y, MAIN, PART.CHOANG, mm > 0.8 ? 0 : mm < 0.3 ? 2 : 1);
        }
    },
  },
};
export const CHOANG_TP6_MAU = { 13: [0x4f9a4a, 0xc8e08a], 14: [0xe0943a, 0x3a2420] };

export const HAI_TP6 = {
  // vành lửa vàng quay dưới bàn chân
  18: {
    ten: "Phong hoả luân",
    id: "boots_phong_hoa",
    cho: "chung",
    co: 1.5,
    no: 0.3,
    vien: 1,
    ve(L, S, J, { G, part }) {
      const k = S.headR / 7;
      const r = 4.3 * k;
      const c = lerp(G.ankle.x, G.toe.x, J.dir === "right" ? 0.55 : 0.5);
      const y0 = Math.min(S.ground - 1 - r, G.toe.y + 0.5);
      for (let y = Math.floor(y0 - r - 2); y <= Math.min(S.ground - 1, y0 + r + 1); y++)
        for (let x = Math.floor(c - r - 2); x <= c + r + 2; x++) {
          if (x < 1 || x > S.W - 2) continue;
          const [a, b] = [(x + 0.5 - c) * (J.dir === "right" ? 1 : 1.25), y + 0.5 - y0];
          const e = Math.hypot(a, b);
          if (e > r || e < r - 2.8 * k) continue;
          // vành trong vàng, vành ngoài là lửa xoay theo bước chân
          const g = Math.atan2(b, a) / Math.PI;
          const lua = du(g * 3 + e * 0.35 + J.legR.ankle.x * 0.13, 1) < 0.5;
          const vang = e < r - 1.7 * k;
          L.put(x, y, vang || lua ? GOLD : SUB, vang ? 0 : lua ? 1 : 0, part, G.toe.d + 6);
        }
    },
  },
  // dép cỏ: đế rơm, bàn chân quấn vải trắng, dây bắt chéo lên cổ chân
  19: {
    ten: "Thảo hài hành cước",
    id: "boots_thao_hai",
    cho: "chung",
    co: 1.2,
    no: 0.1,
    vien: 1.2,
    ve(L, S, J, { G, part }) {
      const day = S.ground - 1;
      const c = Math.round(G.ankle.x);
      const y0 = Math.round(G.ankle.y);
      const de = Math.min(day, Math.round(G.toe.y + S.footH / 2));
      qua(L, [part], (x, y, p, r) => {
        if (r !== MAIN) return;
        if (y >= de - 1) return L.decal(x, y, MAIN, p, du(x - c, 2) ? 0 : 2);
        // hai dây chéo nhau: nét gãy zích zắc đối xứng quanh ống chân
        const z = Math.abs(du(y - y0, 6) - 3) - 1.5;
        const a = x + 0.5 - c;
        const day2 = Math.abs(a - z) < 0.6 || Math.abs(a + z) < 0.6;
        L.decal(x, y, day2 ? SUB : WHITE, p, day2 ? 1 : a < 0 ? 0 : 1);
      });
    },
  },
};
export const HAI_TP6_MAU = { 18: [0x8a2c34, 0xf0702c], 19: [0xcaa45c, 0x8a5a30] };

export const MA_OUTFIT_TP6 = Object.keys(OUTFITS_TP6);
export const MA_MU_TP6 = Object.keys(MU_TP6);
export const MA_CHOANG_TP6 = Object.keys(CHOANG_TP6);
export const MA_HAI_TP6 = Object.keys(HAI_TP6);
