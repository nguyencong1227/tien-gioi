// Trang phục đợt bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 25-30, mũ 13-16, áo choàng 9-10, hài 14-15. Đã duyệt 25/12 và nằm trong gói game, TRỪ hài (đang vẽ lại, mục 106).
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-3.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua, quan } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { dau, du, tamVat, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];

export const OUTFITS_TP4 = {
  // giáp vảy ngực, hộ tâm kính vàng, váy giáp phiến hai tầng, bao tay sắt
  25: {
    ten: "Vảy giáp chiến bào",
    id: "outfit_vay_giap",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.62, flare: 0.5 }, skirt: { len: 0.9, flare: 1.7 } },
    nu: { sleeve: { len: 0.66, flare: 0.6 }, skirt: { len: 0.9, flare: 2.1 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const c = Math.round(J.shC.x) + (J.dir === "right" ? 2 : 0);
      quan(L, S, J);
      // vảy so le ở ngực: chóp sáng, khe tối
      qua(L, [PART.TORSO], (x, y, p, r) => {
        if (r !== MAIN || y >= yW) return;
        const h = du(y - yW, 2);
        const i = du(x - cx + (du(Math.floor((y - yW) / 2), 2) ? 2 : 0), 4);
        if (h === 1) L.decal(x, y, MAIN, p, i === 0 ? 3 : 2);
        else if (i === 2) L.decal(x, y, MAIN, p, 0);
      });
      // váy giáp: phiến dọc cách nhau khe tối, hai tầng đều viền vàng ở mép dưới
      const giua = Math.round(lerp(yW, bottom, 0.52));
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN || y <= yW + 1) return;
        const tang = y > giua ? 1 : 0;
        const i = du(x - cx + tang * 2, 4);
        if (y === giua || y === bottom || y === bottom - 1)
          L.decal(x, y, GOLD, p, y === bottom ? 2 : 1); // prettier-ignore
        else if (i === 0) L.decal(x, y, MAIN, p, 3);
        else L.decal(x, y, SUB, p, i === 1 ? 0 : i === 3 ? 2 : 1);
      });
      if (J.dir !== "up") dau(L, c - 2, Math.round(J.shC.y) + 4, [".gg.", "gWGg", "gGGk", ".kk."], { g: [GOLD, 1], G: [GOLD, 0], W: [WHITE, 0], k: [GOLD, 2] }); // prettier-ignore
      // giáp vai: phiến chồng, phiến dưới viền vàng
      const ay = Math.round(J.shC.y) - 1;
      qua(L, TAY, (x, y, p) => {
        const h = y - ay;
        if (h >= 0 && h < 6) L.decal(x, y, h === 5 ? GOLD : SUB, p, h === 5 ? 1 : h & 1 ? 2 : 0);
      });
      // bao tay sắt
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        // prettier-ignore
        qua(L, [part], (x, y) => {
          const d = Math.floor(Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y));
          if (d < S.headR * 0.95) L.decal(x, y, d === 4 ? GOLD : MAIN, part, d === 4 ? 1 : d & 1 ? 0 : 2); // prettier-ignore
        });
    },
  },
  // áo thầy thuốc: tạp dề trắng thêu cành lá, hồ lô và túi thuốc bên hông
  26: {
    ten: "Dược cốc thanh sam",
    id: "outfit_duoc_coc",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.72, flare: 1 }, skirt: vat(1.6) },
    nu: { sleeve: { len: 0.76, flare: 1.3 }, skirt: vatNu(2.1) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      const het = bottom - 5;
      if (J.dir !== "up") {
        const nua = J.dir === "right" ? 3 : 5;
        qua(L, [PART.SKIRT], (x, y, p) => {
          const d = Math.abs(x + 0.5 - tam(y));
          if (y <= yW + 1 || y > het || d > nua) return;
          const vien = d > nua - 1 || y === het;
          L.decal(x, y, vien ? SUB : WHITE, p, vien ? 1 : d > nua - 2 ? 1 : 0);
        });
        // cành lá mọc giữa tạp dề
        const y1 = het - 2;
        for (let i = 0; i < 11; i++) {
          const y = y1 - i;
          if (y < yW + 3) break;
          const x = tam(y);
          L.decal(x, y, SUB, PART.SKIRT, 2);
          if (i % 3 === 1) for (const [a, b] of i % 2 ? [[1, 0], [2, -1]] : [[-1, 0], [-2, -1]]) L.decal(x + a, y + b, SUB, PART.SKIRT, 0); // prettier-ignore
        }
      } else {
        // sau lưng: dây tạp dề thắt nơ, hai đuôi dài
        dau(L, cx - 4, yW, ["ww.....ww", "wkww.wwkw", ".wwkwkww.", "...w.w...", "..ww.ww..", "..w...w..", ".ww...ww.", ".w.....w."], { w: [WHITE, 0], k: [WHITE, 2] }); // prettier-ignore
      }
      // hồ lô treo hông: nhìn thẳng ở hông trái ảnh, nhìn sau đổi bên
      const s = J.dir === "up" ? 1 : -1;
      const x = J.dir === "right" ? cx - 4 : cx + s * 5 - 1;
      dau(L, x, yW + 7, [".s.", ".g.", "gGg", ".g.", "GGg", "Ggk", ".k."], { s: [SUB, 2], G: [GOLD, 0], g: [GOLD, 1], k: [GOLD, 2] }, [...THAN, ...TAY]); // prettier-ignore
    },
  },
  // váy ngang ngực xếp ly hai màu, mẫu đơn lớn ở gấu, yếm thêu
  27: {
    ten: "Mẫu đơn cung trang",
    id: "outfit_mau_don",
    cho: "nu",
    collar: "tron",
    belt: false,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.6 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.94, flare: 3 }, skirt: vatNu(2.9) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.shC.x) + (J.dir === "right" ? 1 : 0);
      const y0 = Math.round(J.shC.y) + 4;
      const cao = bottom - y0;
      // ly váy toả từ ngực xuống gấu, xen màu phụ và trắng
      qua(L, THAN, (x, y, p, _r, t) => {
        if (y < y0) return;
        if (y < y0 + 2) return L.decal(x, y, GOLD, p, y === y0 ? 0 : 2);
        const g = lerp(1.6, 3.4, (y - y0) / cao);
        const i = Math.floor((x + 0.5 - (y > yW ? tam(y) : cx)) / g + 0.5);
        L.decal(x, y, du(i, 2) ? WHITE : SUB, p, Math.min(2, t));
      });
      // dải thắt buông từ nơ trước ngực
      if (J.dir !== "up") {
        const x = cx - 1;
        for (let i = 0; i < Math.round(cao * 0.42); i++) for (const p of THAN) L.decal(x + (i % 5 < 2 ? 0 : 1), y0 + 2 + i, MAIN, p, i % 5 < 2 ? 0 : 2); // prettier-ignore
        dau(L, x - 2, y0, ["mm.mmk", ".mGm.."], { m: [MAIN, 0], k: [MAIN, 2], G: [GOLD, 0] });
      }
      const HOA = { m: [MAIN, 0], n: [MAIN, 1], k: [MAIN, 2], G: [GOLD, 0], w: [WHITE, 0], l: [SUB, 3] }; // prettier-ignore
      const lon = ["...mmm..", ".mmnkmm.", "mmnmmnkm", "mkmGmmnk", "nmmmGnkm", ".nkmnkmn", "l.nnmnk.", "lll.kk.l"]; // prettier-ignore
      const y = bottom - 9;
      dau(L, tam(y) - (J.dir === "right" ? 5 : J.dir === "up" ? 7 : 1), y, lon, HOA);
      dau(L, tam(y) + (J.dir === "up" ? 3 : J.dir === "right" ? 2 : -7), y + 3, [".mm.", "mGnk", "nmkk", ".kk."], HOA); // prettier-ignore
    },
  },
  // nền sẫm, tia sét vàng gãy khúc chạy từ vai xuống gấu, mây cuộn ở gấu
  28: {
    ten: "Lôi vân kình bào",
    id: "outfit_loi_van",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "nhon",
    kim_vai: true,
    nam: { sleeve: { len: 0.82, flare: 1.6 }, skirt: vat(1.8) },
    nu: { sleeve: { len: 0.84, flare: 1.8 }, skirt: vatNu(2.4) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      // mây cuộn: hai hàng cung tròn, ruột sáng dần lên mép
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        const u = du(x - cx, 7) - 3;
        const dinh = 3.4 + Math.sqrt(Math.max(0, 12 - u * u)) * 0.9;
        const v = du(x - cx + 3, 7) - 3;
        const thap = Math.sqrt(Math.max(0, 12 - v * v)) * 0.9;
        if (h > dinh) return;
        if (h > dinh - 1.2) L.decal(x, y, WHITE, p, 0);
        else if (h > thap) L.decal(x, y, SUB, p, 0);
        else L.decal(x, y, h > thap - 1.2 ? WHITE : SUB, p, 1);
      });
      // tia sét: gãy khúc zíc zắc, lõi trắng
      const set = (x0, y0, buoc, s) => {
        let [x, y] = [x0, y0];
        for (const [dx, n] of buoc)
          for (let i = 0; i < n; i++) {
            for (const p of THAN) {
              L.decal(x, y, i ? GOLD : WHITE, p, 0);
              L.decal(x + 1, y, GOLD, p, 1);
            }
            if (dx > 1) for (const p of THAN) L.decal(x - s, y, GOLD, p, 1);
            x += s * Math.sign(dx) * (Math.abs(dx) > 1 ? 2 : i & 1);
            y++;
          }
      };
      const n = bottom - 8 - yW;
      const s = J.dir === "up" ? -1 : 1;
      const g = J.dir === "right" ? 0 : 3;
      set(tam(yW + 2) - s * g, yW + 2, [[1, Math.round(n * 0.4)], [-2, 2], [1, Math.round(n * 0.45)]], s); // prettier-ignore
      if (J.dir !== "right") set(tam(yW + 4) + s * 4, yW + 4, [[-1, Math.round(n * 0.3)], [2, 1], [-1, Math.round(n * 0.3)]], s); // prettier-ignore
      // ấn sét sau lưng
      if (J.dir === "up") dau(L, cx - 3, Math.round(J.shC.y) + 4, ["...GG", "..GG.", ".GWG.", "GGGGG", "..gG.", ".gG..", ".g..."], { G: [GOLD, 0], g: [GOLD, 1], W: [WHITE, 0] }, [PART.TORSO]); // prettier-ignore
    },
  },
  // váy ba tầng mép lượn, mỗi tầng một màu, hạt vàng dọc mép
  29: {
    ten: "Nghê thường tam tầng",
    id: "outfit_nghe_thuong",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "mui",
    nam: { sleeve: { len: 0.88, flare: 2.4 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.92, flare: 2.8 }, skirt: vatNu(3) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cao = bottom - yW;
      const c = tam(bottom);
      // mép tầng: vòng cung võng xuống giữa hai múi
      const mep = (x, v, lech) => yW + cao * v + Math.abs(Math.cos(((x + 0.5 - c + lech) * Math.PI) / 8)) * 2.6; // prettier-ignore
      qua(L, [PART.SKIRT], (x, y, p, _r, t) => {
        if (y <= yW + 1) return;
        const [a, b] = [mep(x, 0.28, 0), mep(x, 0.6, 4)];
        const m = y < a ? a : y < b ? b : bottom + 1;
        const cach = m - y;
        const r = y < a ? MAIN : y < b ? WHITE : SUB;
        // bóng của tầng trên đổ xuống tầng dưới
        const bong = (y >= a && y - a < 1.6) || (y >= b && y - b < 1.6);
        if (cach > 0 && cach <= 1 && m <= bottom)
          L.decal(x, y, du(x - c, 4) === 0 ? GOLD : r, p, 0); // prettier-ignore
        else if (y === bottom) L.decal(x, y, GOLD, p, 1);
        else L.decal(x, y, r, p, bong ? 2 : Math.min(2, t));
      });
      // nơ lớn sau lưng
      if (J.dir === "up") dau(L, Math.round(J.hipC.x) - 5, yW - 2, ["sss...sss", "sksss.ssks", "sssksGsksss", ".ssksGskss.", "...sskss...", "..sk...ks..", ".sk.....ks."], { s: [SUB, 0], k: [SUB, 2], G: [GOLD, 0] }); // prettier-ignore
    },
  },
  // nửa vạt là bàn cờ vây kẻ lưới, quân đen trắng; nửa kia trơn
  30: {
    ten: "Kỳ bàn đạo bào",
    id: "outfit_ky_ban",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.4 }, skirt: vat(1.8) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(2.4) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      const s = J.dir === "up" ? -1 : 1;
      // mép bàn cờ chạy chéo từ đai xuống gấu
      const trong = (x, y) =>
        J.dir === "right" || (x - tam(y)) * s > lerp(4, -5, (y - yW) / Math.max(1, bottom - yW));
      const O = 4;
      qua(L, [PART.SKIRT], (x, y, p) => {
        if (y <= yW + 1 || y > bottom - 2 || !trong(x, y)) return;
        const [i, j] = [du(x - cx, O), du(bottom - 4 - y, O)];
        if (!trong(x - s, y)) L.decal(x, y, SUB, p, 2);
        else L.decal(x, y, GOLD, p, i === 0 || j === 0 ? 2 : 1);
      });
      // quân cờ 3x3 đặt đúng giao điểm; thế cờ cố định, không ngẫu nhiên
      const QUAN = [[0, 0, 1], [1, 0, 0], [2, 1, 1], [1, 1, 1], [0, 2, 0], [2, 2, 0], [1, 3, 1], [-1, 1, 0], [-2, 0, 1], [3, 0, 0], [-1, 3, 0], [2, 4, 1]]; // prettier-ignore
      for (const [a, b, den] of QUAN) {
        const [x, y] = [cx + s * a * O, bottom - 4 - b * O];
        if (y - 1 <= yW + 1 || !trong(x - s * 2, y)) continue;
        dau(L, x - 1, y - 1, den ? [".k.", "kkk", ".k."] : [".w.", "wwo", ".o."], { k: [SUB, 3], w: [WHITE, 0], o: [WHITE, 2] }, [PART.SKIRT]); // prettier-ignore
      }
      // sau lưng: một cặp quân đen trắng
      if (J.dir === "up") dau(L, Math.round(J.shC.x) - 3, Math.round(J.shC.y) + 4, [".kkw..", "kkkwww", "kkkwwo", ".kkwo."], { k: [SUB, 3], w: [WHITE, 0], o: [WHITE, 1] }, [PART.TORSO]); // prettier-ignore
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP4_MAU = {
  25: [0x7c8798, 0x9a2f34],
  26: [0x7fae8e, 0x3d6b4a],
  27: [0xd8486a, 0x4f9a94],
  28: [0x3c3560, 0x6f78c0],
  29: [0xf0a8b8, 0x9a7ad0],
  30: [0x4a5666, 0x2c3440],
};

export const MU_TP4 = {
  // khăn vuông trùm búi tóc, gấp nếp trước trán, hai dải buông sau gáy
  13: {
    ten: "Khăn thư sinh",
    id: "hat_thu_sinh",
    cho: "nam",
    ve({ R, cx, ngang, sau, Y, khoi, vach, nho }) {
      khoi(-2.05, -0.72, (t) => R * lerp(0.74, 1.08, t), MAIN, 50, 4, {
        lech: (t) => (ngang ? -R * 0.22 * (1 - t) : 0),
        sac: (u, t) => (Math.abs(u - (ngang ? 0.3 : 0)) < 0.09 && t > 0.1 ? 2 : null),
      });
      vach(-0.72, R * 1.1, SUB, 5);
      vach(-0.72, R * 1.1, SUB, 5, -1);
      const c = Math.round(cx);
      if (!sau) { for (const [i, j, t] of [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 2]]) nho.push([c + (ngang ? Math.round(R * 0.55) : -1) + i, Y(-0.72) - 1 + j, WHITE, t]); } // prettier-ignore
      // hai dải khăn
      if (sau || ngang)
        for (const k of sau ? [-1, 1] : [-1])
          for (let i = 0; i < Math.round(R * 1.9); i++) {
            const x = (sau ? c + k * 2 - (k > 0 ? 1 : 0) : c - Math.round(R * 0.95)) + Math.round(k * i * (sau ? 0.16 : 0.1)); // prettier-ignore
            for (const w of [0, 1]) nho.push([x + w * (k < 0 ? -1 : 1), Y(-0.6) + i, MAIN, i > R * 1.9 - 2 ? 3 : w ? 2 : 0]); // prettier-ignore
          }
    },
  },
  // mũ lông dày, vành lông trắng, hai vạt che tai, đuôi chồn sau gáy
  14: {
    ten: "Mũ lông chồn",
    id: "hat_long_chon",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.95, -1, (t) => R * 1.06 * Math.sqrt(Math.min(1, 0.22 + t)), MAIN, 50, 4, {
        sac: (u, t) => (Math.abs(u) < 0.08 ? 2 : t < 0.3 ? 0 : null),
      });
      // vành lông: mép trên dưới lởm chởm
      const [a, b] = [Y(-1.2), Y(-0.6)];
      const hw = R * (ngang ? 1.12 : 1.24);
      for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
        const u = (x + 0.5 - cx) / hw;
        if (Math.abs(u) > 1) continue;
        // nhìn ngang: mép trơn, hai đầu bo, không để răng lông lổm nhổm
        const bo = Math.abs(u) > 0.86 ? 1 : 0;
        const l = ngang ? -bo : du(x, 3) === 0 ? 1 : 0;
        const d = ngang ? bo : du(x, 4) === 1 ? 1 : 0;
        for (let y = a - l; y <= b - d; y++) L.put(x, y, WHITE, y >= b - d - 1 ? 2 : du(x + y, 3) === 0 ? 1 : 0, 51, 6); // prettier-ignore
      }
      // vạt tai
      const y1 = Y(0.55);
      for (let y = b; y <= y1; y++) {
        const t = (y - b) / (y1 - b);
        for (let x = 1; x < T.w - 1; x++) {
          const u = (x + 0.5 - cx) / R;
          const co = sau ? false : ngang ? Math.abs(u + 0.42) < 0.34 - t * 0.1 : Math.abs(Math.abs(u) - 1.06) < 0.2; // prettier-ignore
          if (co) L.put(x, y, y > y1 - 2 ? WHITE : MAIN, y > y1 - 2 ? 1 : t < 0.5 ? 1 : 2, 52, 5);
        }
      }
      // đuôi chồn: khoang sáng tối, chót trắng
      if (sau || ngang) {
        const c = Math.round(cx) - (ngang ? Math.round(R * 1.05) : 1);
        const n = Math.round(R * 2);
        for (let i = 0; i < n; i++) {
          const w = i < 2 ? 1 : i > n - 3 ? 1 : 2;
          for (let k = -w; k < w; k++) {
            const x = c + k - (ngang ? Math.round(Math.sin((i / n) * 2.4) * 1.5) : 0);
            nho.push([x, Y(-0.8) + i, i > n - 5 ? WHITE : du(i, 4) < 2 ? MAIN : SUB, i > n - 5 ? 0 : k < 0 ? 0 : 1]); // prettier-ignore
          }
        }
      }
    },
  },
  // cặp sừng bạc cong lớn trên vành bạc, hàng chuông nhỏ rủ trước trán
  15: {
    ten: "Ngân giác quan",
    id: "hat_ngan_giac",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, vach, khoi, nho }) {
      khoi(-1.35, -0.78, (t) => R * lerp(0.92, 1.05, t), MAIN, 50, 4, {
        sac: (u, t, x) => (t > 0.3 && t < 0.8 && du(x, 3) === 0 ? 3 : null),
      });
      vach(-0.76, R * 1.08, MAIN, 5);
      // sừng: cung trăng ngửa, dày ở gốc, nhọn ở chót
      const c = Math.round(cx);
      const n = 14;
      for (const s of ngang ? [1, -1] : [-1, 1])
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const g = t * 1.75;
          const rong = ngang ? R * 0.72 : R * 1.12;
          const x = c + s * Math.sin(g) * rong;
          const y = lerp(Y(-1.3), Y(-2.2), (1 - Math.cos(g)) / 1.18);
          const d = 1.5 * (1 - t) + 0.75;
          for (let yy = Math.floor(y - d); yy <= y + d; yy++)
            for (let xx = Math.floor(x - d); xx <= x + d; xx++)
              if (Math.hypot(xx + 0.5 - x, yy + 0.5 - y) <= d && yy > 1 && xx > 1 && xx < T.w - 2) L.put(xx, yy, MAIN, yy + 0.5 < y ? 0 : s < 0 ? 1 : 2, 53, 6); // prettier-ignore
        }
      // ngọc giữa vành
      for (const [i, j, t] of [[0, 0, 0], [-1, 0, 0], [0, 1, 1], [-1, 1, 2]]) nho.push([c + (ngang ? Math.round(R * 0.62) : 0) + i, Y(-1.1) + j, SUB, t]); // prettier-ignore
      // chuông rủ
      const y = Y(-0.76) + 1;
      for (let i = -3; i <= 3; i++) {
        const x = c + i * 2 - (i > 0 ? 1 : 0);
        if (Math.abs(x + 0.5 - cx) > R * 1.02) continue;
        nho.push([x, y, MAIN, 2]);
        if (du(i, 2) === 0 || sau) nho.push([x, y + 1, SUB, 0]);
      }
    },
  },
  // mặt nạ cáo trắng cài lệch một bên đầu, dây đỏ quấn ngang
  16: {
    ten: "Hồ diện cài tóc",
    id: "hat_ho_dien",
    cho: "chung",
    ve({ R, T, cx, ngang, sau, Y, nho }) {
      const c = Math.round(cx);
      // dây buộc
      for (let x = Math.floor(cx - R); x < Math.ceil(cx + R); x++) {
        const u = (x + 0.5 - cx) / R;
        if (Math.abs(u) <= 1) nho.push([x, Y(-0.86) + Math.round((sau ? 1 : -1) * u * 1.2), SUB, u < 0 ? 0 : 1]); // prettier-ignore
      }
      const MAT = ["wk....kw", "wrk..krw", "wwwwwwwo", "wrwwwwro", "wkkwwkko", ".wwwwwo.", "..wkko..", "...oo..."]; // prettier-ignore
      const NGHIENG = ["wk..", "wrk.", "wwwo", "wrwo", "wkko", ".wwo", "..ko"];
      const M = { w: [WHITE, 0], o: [WHITE, 2], k: [MAIN, 3], r: [SUB, 0] };
      const ve = (hang, x0, y0) =>
        hang.forEach((h, j) => [...h].forEach((k, i) => {
          const x = x0 + i;
          if (M[k] && x > 0 && x < T.w - 1) nho.push([x, y0 + j, ...M[k]]);
        })); // prettier-ignore
      const y = Y(-1.75);
      // nhìn thẳng: mặt nạ ở bên phải ảnh; nhìn sau: chỉ thấy mép ló ra bên trái
      if (sau) ve(NGHIENG, c - Math.round(R) - 1, y);
      else if (ngang)
        ve(MAT, c - Math.round(R * 1.15), Y(-0.98)); // thấp hơn đỉnh đầu: không giấu búi tóc
      else ve(MAT, c + 1, y);
      if (sau) for (const [i, j] of [[-1, 0], [0, 0], [-1, 1], [0, 1], [-2, 2], [1, 2], [-2, 3], [1, 3], [-2, 4], [2, 4], [-3, 5], [2, 5]]) nho.push([c + i, Y(-0.86) + j, SUB, j ? 1 : 0]); // prettier-ignore
    },
  },
};
export const MU_TP4_MAU = {
  13: [0x3f5a86, 0x24324e],
  14: [0x8a5a38, 0x5a3826],
  15: [0xc4cedc, 0x4a9ac0],
  16: [0x5a4038, 0xc8323c],
};

export const CHOANG_TP4 = {
  // lông công xếp lớp, mỗi chót lông một "mắt" vàng lam
  9: {
    ten: "Khổng tước phi phong",
    id: "cloak_khong_tuoc",
    cho: "chung",
    dai: 0.08,
    xoe: 5.6,
    co: "long",
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const [W, H] = [6, 6];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          const r = day - y;
          const k = Math.floor(r / H);
          if (y < vai.y + 5) continue;
          const u = du(x - cx + (k & 1 ? W / 2 : 0), W) - W / 2 + 0.5;
          const v = du(r, H) - 2.5;
          const d = Math.hypot(u, v * 0.9);
          if (d < 0.9) L.decal(x, y, SUB, PART.CHOANG, 2);
          else if (d < 1.9) L.decal(x, y, GOLD, PART.CHOANG, v > 0 ? 0 : 1);
          else if (d < 2.7) L.decal(x, y, SUB, PART.CHOANG, 0);
          else if (du(x - cx, 2) === 0) L.decal(x, y, MAIN, PART.CHOANG, 2);
        }
    },
  },
  // thái cực lớn giữa lưng, vòng quẻ quanh, gấu viền
  10: {
    ten: "Thái cực phi phong",
    id: "cloak_thai_cuc",
    cho: "chung",
    dai: 0.12,
    xoe: 5,
    co: "dung",
    vien: true,
    ve(L, S, J, { rows, vai, day }) {
      // vạch quẻ dọc gấu: vạch liền và vạch đứt xen nhau
      const cx = Math.round(vai.x);
      for (const [y, lo, hi] of rows)
        for (let x = lo + 2; x <= hi - 2; x++) {
          const h = day - 3 - y;
          const o = Math.floor((x - cx + 60) / 5);
          const i = du(x - cx, 5);
          if (h < 0 || h > 4 || h & 1 || i === 4) continue;
          const lien = (o * 3 + h / 2) % 2 === 0;
          if (lien || i < 1 || i > 2) L.decal(x, y, SUB, PART.CHOANG, 1);
        }
      // nhìn trước / ngang: khoá cài thái cực nhỏ ở cổ, hai dây nối sang vai
      if (J.dir !== "up") {
        const [x0, y0] = [cx + (J.dir === "right" ? 1 : 0) - 3, Math.round(vai.y) + 3];
        const K = { w: [WHITE, 0], k: [SUB, 3], g: [GOLD, 1], G: [GOLD, 0] };
        [".GGgg.", "Gwwwkg", "Gwwkkg", "gwwkkg", "gwkkkg", ".gggg."].forEach((h, j) =>
          [...h].forEach((c, i) => {
            if (K[c]) L.put(x0 + i, y0 + j, K[c][0], K[c][1], PART.VAI, 70);
          }),
        );
        return;
      }
      const r = Math.min(6.4, J.G.shHW * 0.95);
      const oy = Math.round(lerp(vai.y, day, 0.42));
      qua(L, [PART.CHOANG], (x, y, p) => {
        const [a, b] = [x + 0.5 - cx, y + 0.5 - oy];
        const d = Math.hypot(a, b);
        if (d > r + 1) return;
        if (d > r) return L.decal(x, y, GOLD, p, a + b < 0 ? 0 : 1);
        const [tr, du2] = [Math.hypot(a, b + r / 2), Math.hypot(a, b - r / 2)];
        let den = a > 0;
        if (tr < r / 2) den = false;
        if (du2 < r / 2) den = true;
        if (tr < 1.1) den = true;
        if (du2 < 1.1) den = false;
        L.decal(x, y, den ? SUB : WHITE, p, den ? 3 : 0);
      });
    },
  },
};
export const CHOANG_TP4_MAU = { 9: [0x1f7a78, 0x3458b0], 10: [0xd4dae2, 0x343a4c] };

export const HAI_TP4 = {
  // hài lụa mũi cong đính bông tua tròn
  14: {
    ten: "Hài tua cầu",
    id: "boots_tua_cau",
    cho: "nu",
    co: 1.7,
    no: 0.25,
    vien: 1,
    mui: true,
    venh: 1.4,
    ve(L, S, J, { G, part }) {
      const [x, y] = [Math.round(G.toe.x), Math.round(G.toe.y - 1)];
      for (const [i, j, t] of [[-1, -1, 0], [0, -1, 0], [-1, 0, 1], [0, 0, 1], [1, 0, 2], [0, 1, 2]]) L.decal(x + i, y + j, WHITE, part, t); // prettier-ignore
      L.decal(x, y, GOLD, part, 0);
    },
  },
  // ủng sẫm, lửa liếm từ đế lên cổ ủng
  15: {
    ten: "Liệt diễm ngoa",
    id: "boots_liet_diem",
    cho: "chung",
    co: 1.3,
    no: 0.6,
    vien: 1.3,
    ve(L, S, J, { G, part }) {
      const day = S.ground - 1;
      const c = Math.round(G.ankle.x);
      qua(L, [part], (x, y, p) => {
        const cao = [4, 1, 3, 5, 2, 3][du(x - c, 6)];
        const h = day - y;
        if (h > cao) return;
        if (h < cao * 0.35) L.decal(x, y, GOLD, p, 0);
        else L.decal(x, y, SUB, p, h > cao - 1 ? 1 : 0);
      });
    },
  },
};
export const HAI_TP4_MAU = { 14: [0xc94a68, 0xe6b4c0], 15: [0x3a3038, 0xe0582c] };

export const MA_OUTFIT_TP4 = Object.keys(OUTFITS_TP4);
export const MA_MU_TP4 = Object.keys(MU_TP4);
export const MA_CHOANG_TP4 = Object.keys(CHOANG_TP4);
export const MA_HAI_TP4 = Object.keys(HAI_TP4);
