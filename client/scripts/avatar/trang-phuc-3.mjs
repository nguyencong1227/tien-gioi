// Trang phục đợt ba (QUYET_DINH_M3 mục 100.3, #2831): y phục 19-24, mũ 9-12, áo choàng 7-8, hài 12-13. Đã duyệt 25/12 và nằm trong gói game, TRỪ hài (đang vẽ lại, mục 106).
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-2.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua, quan } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { dau, du, tamVat, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];

export const OUTFITS_TP3 = {
  // cà sa đỏ kẻ ô vàng khoác chéo ngoài áo tu, hở một bên vai
  19: {
    ten: "Kim ô cà sa",
    id: "outfit_ca_sa",
    cho: "nam",
    collar: "cheo",
    belt: false,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.86, flare: 2 }, skirt: vat(1.7) },
    nu: { sleeve: { len: 0.88, flare: 2.2 }, skirt: vatNu(2.3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.shC.x);
      const y0 = Math.round(J.shC.y) - 1;
      const s = J.dir === "up" ? -1 : 1; // vai trái của người mặc: bên phải ảnh khi nhìn thẳng
      const mep = Math.max(yW + 3, bottom - 5);
      const trong = (x, y) => {
        if (y > mep) return false;
        if (J.dir === "right") return y > y0 + 3 || x < cx;
        // mép chéo từ cổ bên vai khoác xuống hông bên kia
        return (x - cx) * s > lerp(1, -9, (y - y0) / Math.max(1, yW + 2 - y0));
      };
      qua(L, THAN, (x, y, p, _r, t) => {
        if (!trong(x, y)) return;
        const vien = y === mep || !trong(x - s, y) || !trong(x, y - 1);
        const o = du(x - cx, 5) === 0 || du(y - y0 + (du(Math.floor((x - cx) / 5), 2) ? 3 : 0), 6) === 0; // prettier-ignore
        if (vien || o) L.decal(x, y, GOLD, p, vien ? 0 : 1);
        else L.decal(x, y, SUB, p, t);
      });
      // ống tay bên vai khoác cũng là cà sa
      qua(L, [PART.ARM_L], (x, y, p, _r, t) => {
        if (y < J.armL.elbow.y) L.decal(x, y, SUB, p, t);
      });
      // khoen vàng cài trước ngực
      if (J.dir !== "up") dau(L, cx + (J.dir === "right" ? 0 : 1), y0 + 4, [".G.", "G.G", ".g."], { G: [GOLD, 0], g: [GOLD, 2] }); // prettier-ignore
    },
  },
  // da thú đốm, lông trắng ở vai và eo, chuỗi nanh trước ngực, quần dài
  20: {
    ten: "Thú bì chiến y",
    id: "outfit_thu_bi",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.3, flare: 0.6 }, skirt: { len: 0.82, flare: 1.7 } },
    nu: { sleeve: { len: 0.34, flare: 0.7 }, skirt: { len: 0.84, flare: 2.1 } },
    ve(L, S, J, { yW }) {
      const cx = Math.round(J.hipC.x);
      const y0 = Math.round(J.shC.y) - 1;
      // đốm báo: vành sẫm hở, ruột sáng
      qua(L, THAN, (x, y, p, r) => {
        if (r !== MAIN) return;
        const k = Math.floor((y - yW) / 5);
        const i = du(x - cx + (du(k, 2) ? 3 : 0), 6);
        const j = du(y - yW, 5);
        const c = ["....", ".kk.", "k.ok", ".k.."][j]?.[i];
        if (c === "k") L.decal(x, y, SUB, p, 2);
        else if (c === "o") L.decal(x, y, MAIN, p, 0);
      });
      quan(L, S, J);
      // lông trắng: sợi dài ngắn xen nhau ở vai và quanh eo
      const long = (parts, ya, dai) =>
        qua(L, parts, (x, y, p) => {
          const n = dai + (du(x - cx, 3) === 0 ? 1 : 0) - (du(x - cx, 5) === 2 ? 1 : 0);
          if (y >= ya && y < ya + n) L.decal(x, y, WHITE, p, y === ya + n - 1 ? 2 : du(x, 2));
        });
      long([PART.TORSO, PART.ARM_R, PART.ARM_L], y0, 4);
      long(THAN, yW + 1, 3);
      // chuỗi nanh
      if (J.dir !== "up") {
        const c = Math.round(J.shC.x) + (J.dir === "right" ? 2 : 0);
        dau(L, c - 4, y0 + 4, ["g.......g", ".g.....g.", "..wgggw..", "..w.w.w..", "....w...."], { g: [GOLD, 1], w: [WHITE, 0] }); // prettier-ignore
      } else {
        // sau lưng: sống da sẫm
        for (let y = y0 + 5; y < yW; y++) L.decal(cx, y, SUB, PART.TORSO, y & 1 ? 1 : 2);
      }
    },
  },
  // cánh sen lớn mọc ngược từ gấu váy, sau lưng cả bông sen nở
  21: {
    ten: "Liên hoa vũ y",
    id: "outfit_lien_hoa",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "tron",
    nam: { sleeve: { len: 0.86, flare: 2.2 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2.6 }, skirt: vatNu(2.8) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cao = bottom - yW;
      const cx = tam(bottom);
      // hai lớp cánh: lớp sau cao và lệch nửa cánh, lớp trước thấp
      const canh = (lech, h, nua, dam) =>
        qua(L, [PART.SKIRT], (x, y, p) => {
          const v = (bottom - y) / h;
          if (v > 1) return;
          const d = Math.abs(du(x - cx + nua + lech, nua * 2) - nua + 0.5);
          const rong = nua * Math.sqrt(Math.max(0, 1 - v ** 2.4));
          if (d > rong) return;
          if (d > rong - 1.1) L.decal(x, y, WHITE, p, dam ? 1 : 0);
          else L.decal(x, y, SUB, p, d < 0.8 ? 0 : (v < 0.3 ? 2 : 1) - (dam ? 0 : 1));
        });
      canh(4, cao * 0.62, 4, true);
      canh(0, cao * 0.4, 4, false);
      if (J.dir !== "up") return;
      // bông sen giữa lưng vạt: đài vàng, năm cánh
      dau(L, Math.round(J.hipC.x) - 6, yW + 2, ["......s......", ".....sws.....", ".s..swwws..s.", "sws.swwws.sws", "swwsswwwsswws", "swwwsgGgswwws", ".swwsgggswws.", "..sssssssss.."], { w: [SUB, 0], s: [SUB, 2], g: [GOLD, 1], G: [GOLD, 0] }); // prettier-ignore
    },
  },
  // áo ngắn, quần bó, thắt lưng treo hàng đồng vàng, ngực đeo chuỗi
  22: {
    ten: "Linh lung hồ phục",
    id: "outfit_linh_lung",
    cho: "nu",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    boi: true,
    nam: { sleeve: { len: 0.7, flare: 0.8 }, skirt: { len: 0.7, flare: 1.4 } },
    nu: { sleeve: { len: 0.74, flare: 1.1 }, skirt: { len: 0.72, flare: 2 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const c = Math.round(J.shC.x);
      const y0 = Math.round(J.shC.y) - 1;
      quan(L, S, J);
      // hai hàng đồng vàng so le, hàng dưới sát gấu
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const i = du(x - cx, 3);
        const h = bottom - y;
        if (h >= 1 && h <= 2 && i !== 0) L.decal(x, y, GOLD, p, h === 2 ? 0 : 1);
        else if (h === 3) L.decal(x, y, SUB, p, 1);
        const g = y - yW - 3;
        if (g >= 0 && g <= 1 && du(x - cx + 1, 3) !== 0) L.decal(x, y, GOLD, p, g);
      });
      // yếm màu phụ viền vàng trước ngực, chuỗi hạt
      if (J.dir === "up") {
        dau(L, c - 3, y0 + 4, ["s.....s", ".s...s.", "..sGs..", ".s...s.", "s.....s"], { s: [SUB, 1], G: [GOLD, 0] }); // prettier-ignore
      } else {
        const k = J.dir === "right" ? 2 : 0;
        dau(L, c - 4 + k, y0 + 1, ["g.......g", "sg.....gs", "ssg...gss", "sssgGgsss", "ssssGssss", ".sssssss."], { g: [GOLD, 1], G: [GOLD, 0], s: [SUB, 1] }, [PART.TORSO]); // prettier-ignore
      }
    },
  },
  // sóng vảy cuộn từ gấu, ngọn sóng bọt trắng, mặt trời vàng trên lưng
  23: {
    ten: "Hải triều trường bào",
    id: "outfit_hai_trieu",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "tron",
    boi: true,
    nam: { sleeve: { len: 0.88, flare: 2.4 }, skirt: vat(1.9) },
    nu: { sleeve: { len: 0.9, flare: 2.6 }, skirt: vatNu(2.5) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      // vảy sóng: vòng đồng tâm so le, hàng dưới đè hàng trên
      const song = (x, y) => {
        for (let k = 0; k < 2; k++) {
          const hang = Math.floor((bottom - y) / 4) - k;
          if (hang < 0) continue;
          const u = du(x - cx + (hang & 1 ? 4 : 0), 8) - 3.5;
          const d = Math.hypot(u, bottom - hang * 4 - y);
          if (d < 4.6) return d;
        }
        return 9;
      };
      const dinh = Math.max(9, Math.round(cao * 0.46));
      qua(L, [PART.SKIRT], (x, y, p) => {
        // mặt nước nhấp nhô
        const nuoc = dinh + Math.sin((x - cx) * 0.75) * 1.6;
        const h = bottom - y;
        if (h > nuoc) return;
        const d = song(x, y);
        if (h > nuoc - 1.4) L.decal(x, y, WHITE, p, 0);
        else L.decal(x, y, d > 3.4 ? WHITE : SUB, p, d > 3.4 ? 1 : d > 2.2 ? 1 : d > 1.2 ? 0 : 2);
      });
      const B = { w: [WHITE, 0], o: [WHITE, 1], G: [GOLD, 0], g: [GOLD, 1], s: [SUB, 0] };
      const y = bottom - dinh - 6;
      if (J.dir === "up") dau(L, cx - 4, yW - 1, ["..kkkk..", ".kGGggk.", "kGGgggok", "kGgggook", "kggggook", ".kgoook.", "..kkkk.."], { G: [GOLD, 0], g: [GOLD, 1], o: [GOLD, 2], k: [SUB, 2] }); // prettier-ignore
      // ngọn sóng cuộn
      else dau(L, tam(y) - (J.dir === "right" ? 3 : 1), y, ["..wwww..", ".wsssww.", "wss.wow.", "ws...w..", "wss.....", "wsssw..."], B); // prettier-ignore
    },
  },
  // cành mai vắt chéo từ gấu lên đai, hoa đỏ nhuỵ vàng, cánh rơi lác đác
  24: {
    ten: "Hồng mai trường sam",
    id: "outfit_hong_mai",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.5 }, skirt: vat(1.7) },
    nu: { sleeve: { len: 0.92, flare: 2.7 }, skirt: vatNu(2.3) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      const s = J.dir === "up" ? -1 : 1;
      const g = J.dir === "right" ? 0.55 : 1;
      const cao = bottom - yW;
      /** Điểm trên cành ở độ cao `t` (0 gấu, 1 đai). */
      const canh = (t) => {
        const y = Math.round(bottom - 2 - t * (cao - 4));
        return [tam(y) + Math.round(s * g * (lerp(-6, 5, t) + Math.sin(t * 7) * 1.3)), y];
      };
      const n = cao * 2;
      for (let i = 0; i <= n; i++) {
        const [x, y] = canh(i / n);
        for (const w of i < n * 0.55 ? [0, 1] : [0]) for (const p of THAN) L.decal(x + w, y, SUB, p, 3); // prettier-ignore
      }
      // nhánh phụ
      for (const [t, k, dai] of [
        [0.3, 1, 5],
        [0.55, -1, 5],
      ]) {
        const [x, y] = canh(t);
        for (let i = 1; i <= dai; i++) L.decal(x + Math.round(s * k * i * g), y - (i >> 1), SUB, PART.SKIRT, 3); // prettier-ignore
      }
      const HOA = { "#": [SUB, 0], o: [SUB, 1], G: [GOLD, 0], w: [WHITE, 0] };
      const lon = [".#.#.", "##o##", ".oGo.", "#o#o#", ".#.#."];
      const nho = [".#.", "#Go", ".o."];
      const dat = (t, dx, h) => {
        const [x, y] = canh(t);
        dau(L, x + Math.round(s * dx * g) - (h[0].length >> 1), y - (h.length >> 1), h, HOA);
      };
      dat(0.3, 5, nho);
      dat(0.55, -5, lon);
      dat(0.84, 0, lon);
      dat(0.12, 1, nho);
      // cánh rơi
      qua(L, [PART.SKIRT, PART.ARM_R, PART.ARM_L], (x, y, p, r) => {
        if (r === MAIN && du((x - cx) * 7 + (y - yW) * 13, 53) === 9) L.decal(x, y, SUB, p, 0);
      });
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP3_MAU = {
  19: [0xd9b36a, 0xa8302c],
  20: [0xb98a52, 0x4e3524],
  21: [0xdff0e4, 0xe58aa8],
  22: [0x2f8f8a, 0xa83a5c],
  23: [0xe6ecf2, 0x2f6ea6],
  24: [0xc3d0dc, 0xb82f3e],
};

export const MU_TP3 = {
  // ván phẳng trên quan nhỏ, hàng chuỗi ngọc rủ trước trán và sau gáy
  9: {
    ten: "Miện quan chuỗi ngọc",
    id: "hat_mien_quan",
    cho: "nam",
    ve({ L, R, cx, ngang, sau, Y, khoi, vach, nho }) {
      khoi(-1.75, -0.7, (t) => R * lerp(0.8, 1.02, t), MAIN, 50, 4);
      vach(-0.7, R * 1.06, GOLD, 5);
      const y = Y(-1.95);
      const hw = ngang ? R * 1.55 : R * 1.2;
      for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++)
        for (const i of [0, 1, 2]) L.put(x, y + i, i === 2 ? GOLD : MAIN, i === 0 ? 0 : 1, 51, 6);
      // chuỗi: hạt ngọc xen dây vàng, dừng trên lông mày
      const chuoi = (x, dai) => {
        for (let i = 0; i < dai; i++) nho.push([x, y + 3 + i, i & 1 ? GOLD : SUB, i & 1 ? 1 : 0]);
      };
      const het = Y(sau ? 0.1 : -0.45) - y - 3;
      const c = Math.round(cx);
      if (ngang)
        for (const k of [-1, 1]) for (const i of [0, 2]) chuoi(c + k * (Math.floor(hw) - 1 - i) - (k > 0 ? 1 : 0), het + 2); // prettier-ignore
      else for (let i = -3; i <= 3; i++) chuoi(c + i * 2 - (i > 0 ? 1 : 0), het);
      // trâm ngang giữ quan
      if (!ngang) for (const k of [-1, 1]) for (const i of [0, 1]) nho.push([c + k * (Math.round(R * 1.08) + i) - (k > 0 ? 1 : 0), Y(-1.1), GOLD, i]); // prettier-ignore
    },
  },
  // bờm tai cáo: vòng mảnh sát chân tóc, hai tai nhọn ruột hồng
  10: {
    ten: "Tai hồ ly",
    id: "hat_tai_ho",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y }) {
      const tai = (x0, s, d) => {
        const y0 = Y(-2.15);
        const y1 = Y(-0.85);
        const n = y1 - y0;
        for (let y = y0; y <= y1; y++) {
          const t = (y - y0) / n;
          // chót choãi ra ngoài, gốc rộng ôm chân tóc
          const hw = 1 + t * R * 0.48;
          const c = x0 + s * (1 - t) * R * 0.3;
          for (let x = Math.floor(c - hw); x < Math.ceil(c + hw); x++) {
            const u = (x + 0.5 - c) / hw;
            if (Math.abs(u) > 1) continue;
            const ruot = !sau && t > 0.4 && Math.abs(u) < 0.34;
            L.put(x, y, ruot ? SUB : t < 0.32 ? WHITE : MAIN, ruot ? 1 : u * s > 0.4 ? 2 : u * s < -0.3 ? 0 : 1, 50, d); // prettier-ignore
          }
        }
      };
      if (ngang) {
        tai(cx + R * 0.3, 1, 4);
        tai(cx - R * 0.45, -1, 5);
      } else for (const s of [-1, 1]) tai(cx + s * R * 0.72, s, 5);
      for (let x = Math.floor(cx - R); x < Math.ceil(cx + R); x++) {
        const u = (x + 0.5 - cx) / R;
        if (Math.abs(u) <= 1) L.put(x, Y(-0.98 + u * u * 0.3), MAIN, u < 0 ? 1 : 2, 51, 3);
      }
    },
  },
  // vòng hoa đội đầu: hoa to nhỏ xen lá, hai dải lụa sau gáy
  11: {
    ten: "Hoa quan bách sắc",
    id: "hat_hoa_quan",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const c = Math.round(cx);
      const y = Y(-0.82);
      const cong = (u) => Math.round((sau ? -1 : 1) * (u * u - 0.5) * -1.6);
      // dây lá
      for (let x = Math.floor(cx - R - 1); x < Math.ceil(cx + R + 1); x++) {
        const u = (x + 0.5 - cx) / (R + 1);
        for (const i of [0, 1, 2]) L.put(x, y + cong(u) + i, MAIN, du(x, 3) === 0 ? 0 : i, 50, 4);
      }
      const hoa = (dx, r, to) => {
        const v = y + cong(dx / (R + 1)) + 1;
        const o = to
          ? [[0, -2, 0], [-1, -1, 0], [1, -1, 0], [-2, 0, 0], [2, 0, 1], [-1, 1, 1], [1, 1, 1], [0, 2, 2], [0, -1, 0], [-1, 0, 0], [1, 0, 1], [0, 1, 1]]
          : [[0, -1, 0], [-1, 0, 0], [1, 0, 1], [0, 1, 1]]; // prettier-ignore
        for (const [i, j, t] of o) nho.push([c + dx + i, v + j, r, t]);
        nho.push([c + dx, v, GOLD, 0]);
      };
      const b = Math.round(R);
      hoa(-b + 1, WHITE, false);
      hoa(b - 2, WHITE, false);
      hoa(ngang ? 1 : -Math.round(b * 0.45), SUB, true);
      if (!ngang) hoa(Math.round(b * 0.4), sau ? SUB : WHITE, sau);
      if (sau || ngang)
        for (const k of sau ? [-1, 1] : [-1]) {
          const x0 = sau ? c + k * 2 : c - b;
          for (let i = 0; i < Math.round(R * 1.7); i++) {
            const x = Math.round(x0 + k * (i * 0.25 + Math.sin(i * 0.8) * 0.8));
            if (x > 1 && x < T.w - 3) for (const w of [0, 1]) nho.push([x + w, y + 3 + i, SUB, w + 1]); // prettier-ignore
          }
        }
    },
  },
  // mũ trụ sắt: chóp nhọn, gờ vàng, tấm che má, chùm lông đỏ hất ra sau
  12: {
    ten: "Chiến khôi hồng anh",
    id: "hat_chien_khoi",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, vach, nho }) {
      khoi(-1.95, -0.7, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.08 + t * 1.15)), MAIN, 50, 5, {
        sac: (u, t) => (Math.abs(u) < 0.1 ? 0 : t > 0.3 && Math.abs(Math.abs(u) - 0.55) < 0.09 ? 2 : null), // prettier-ignore
      });
      vach(-0.72, R * 1.16, GOLD, 6);
      vach(-0.72, R * 1.16, GOLD, 6, -1);
      // tấm che má / che gáy
      const y0 = Y(-0.6);
      const y1 = Y(sau ? 0.85 : 0.7);
      for (let y = y0; y <= y1; y++)
        for (let x = 1; x < T.w - 1; x++) {
          const u = (x + 0.5 - cx) / R;
          const co = sau ? Math.abs(u) < 1.14 : ngang ? u > -1.1 && u < -0.12 : Math.abs(u) < 1.2 && Math.abs(u) > 0.84; // prettier-ignore
          if (co) L.put(x, y, y === y1 ? GOLD : MAIN, du(y - y0, 3) === 2 ? 2 : 1, 52, 4);
        }
      const c = Math.round(cx);
      // ngọc trước trán
      if (!sau) for (const [i, j, t] of [[0, 0, 0], [-1, 0, 0], [0, 1, 1], [-1, 1, 1]]) nho.push([c + (ngang ? Math.round(R * 0.7) : 0) + i, Y(-0.95) + j, SUB, t]); // prettier-ignore
      // chùm lông
      const n = Math.round(R * (sau ? 1.9 : 1.5));
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const x = ngang ? c - Math.round(t * R * 1.5) - 1 : c - 1 + (sau ? 0 : Math.round((0.5 - Math.abs(t - 0.5)) * 2 * R * 0.6)); // prettier-ignore
        const y = Y(-2) + Math.round(ngang ? t * t * R * 1.5 : sau ? i : 0);
        const day = ngang ? 3 : 3 - (t > 0.8 ? 1 : 0);
        if (ngang || sau) for (let w = 0; w < day; w++) if (x > 1) nho.push([ngang ? x : x + w, ngang ? y + w : y, SUB, w]); // prettier-ignore
      }
      if (!ngang && !sau) dauNho(nho, c - 3, Y(-2) - 1, ["..##..", ".#oo#.", "#o##ko", ".o..k."]);
    },
  },
};
const dauNho = (nho, x, y, hang) =>
  hang.forEach((h, j) =>
    [...h].forEach((k, i) => k !== "." && nho.push([x + i, y + j, SUB, k === "#" ? 0 : k === "o" ? 1 : 2])),
  ); // prettier-ignore
export const MU_TP3_MAU = {
  9: [0x23263a, 0x7fc8b4],
  10: [0xe08a4c, 0xf2b4b8],
  11: [0x5f9a58, 0xe0607c],
  12: [0x8d97a8, 0xc2303a],
};

export const CHOANG_TP3 = {
  // vảy rồng xếp lớp viền vàng, sống lưng một hàng gai
  7: {
    ten: "Long lân phi phong",
    id: "cloak_long_lan",
    cho: "chung",
    dai: 0.1,
    xoe: 5,
    co: "dung",
    vien: true,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      for (const [y, lo, hi] of rows)
        for (let x = lo + 2; x <= hi - 2; x++) {
          const r = day - 2 - y;
          if (r < 0) continue;
          const k = Math.floor(r / 4);
          const u = Math.abs(du(x - cx + (k & 1 ? 3 : 0), 6) - 2.5);
          const h = du(r, 4);
          // vảy chữ U: chót dưới bo tròn
          const mep = h === (u > 2 ? 2 : u > 1 ? 1 : 0);
          if (mep) L.decal(x, y, k % 3 === 0 ? GOLD : MAIN, PART.CHOANG, k % 3 === 0 ? 1 : 2);
          else if (h === 3 && u < 1) L.decal(x, y, MAIN, PART.CHOANG, 0);
        }
      if (J.dir !== "up") return;
      for (let y = Math.round(vai.y) + 5; y < day - 4; y++) {
        const g = du(y - Math.round(vai.y), 5);
        for (let i = -1; i <= 0; i++) if (g < 4) L.decal(cx + i, y, SUB, PART.CHOANG, g);
        if (g === 1) for (const i of [-2, 1]) L.decal(cx + i, y, GOLD, PART.CHOANG, 0);
      }
    },
  },
  // tranh thuỷ mặc: núi xa núi gần, sương trắng, mặt trời đỏ
  8: {
    ten: "Sơn thuỷ phi phong",
    id: "cloak_son_thuy",
    cho: "chung",
    dai: 0.12,
    xoe: 5.4,
    co: "long",
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const cao = day - vai.y;
      /** Đường đỉnh núi: các chóp cao thấp khác nhau, sườn gãy khúc. */
      const nui = (x, ds) =>
        Math.max(
          ...ds.map(([c, h, d]) => h - Math.abs(x - cx - c) * d - (du(x - cx, 3) ? 0 : 0.02)),
        );
      const xa = [[-11, 0.5, 0.07], [-3, 0.66, 0.075], [6, 0.54, 0.07], [13, 0.62, 0.075]]; // prettier-ignore
      const gan = [[-8, 0.34, 0.06], [1, 0.22, 0.06], [9, 0.4, 0.06]]; // prettier-ignore
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          const v = (day - y) / cao;
          const [a, b] = [nui(x, xa), nui(x, gan)];
          // núi gần đậm; sau nó là dải sương trắng nằm ngang; núi xa nhạt, sườn khuất sẫm hơn
          if (v < b) L.decal(x, y, SUB, PART.CHOANG, b - v < 0.06 ? 3 : 2);
          else if (v < 0.25 + 0.03 * Math.sin((x - cx) * 0.9)) L.decal(x, y, WHITE, PART.CHOANG, 0);
          else if (v < a) L.decal(x, y, SUB, PART.CHOANG, a - v < 0.05 ? 1 : 0);
        }
      if (J.dir !== "up") return;
      const y = Math.round(day - cao * 0.84);
      dau(L, cx - 6, y, [".GG.", "GGGg", "GGgg", ".gg."], { G: [GOLD, 0], g: [GOLD, 1] }, [PART.CHOANG]); // prettier-ignore
      // đàn nhạn
      for (const [i, j] of [[3, 0], [4, 1], [5, 0], [7, 2], [8, 3], [9, 2]]) L.decal(cx + i, y + j, SUB, PART.CHOANG, 3); // prettier-ignore
    },
  },
};
export const CHOANG_TP3_MAU = { 7: [0x2f7466, 0xe0c070], 8: [0xe9ece6, 0x4f7484] };

export const HAI_TP3 = {
  // guốc gỗ hai răng, quai màu, tất trắng
  12: {
    ten: "Guốc mộc",
    id: "boots_guoc_moc",
    cho: "chung",
    co: 1.62,
    no: 0.2,
    vien: 1,
    ve(L, S, J, { G, part }) {
      const day = S.ground - 1;
      qua(L, [part], (x, y, p, _r, t) => {
        const h = day - y;
        // tất trắng ở trên, đế gỗ hai hàng dưới
        if (h > 2) L.decal(x, y, WHITE, p, t);
      });
      const [x, y] = [Math.round(lerp(G.ankle.x, G.toe.x, 0.5)), Math.round(G.toe.y - 1)];
      for (const [i, j] of [[-1, -1], [0, 0], [1, -1], [0, 1]]) L.decal(x + i, y + j, SUB, part, 1); // prettier-ignore
    },
  },
  // ống sắt ba đốt, gờ vàng, mũi bọc thép
  13: {
    ten: "Thiết giáp chiến ngoa",
    id: "boots_thiet_giap",
    cho: "chung",
    co: 1.36,
    no: 0.8,
    vien: 1.4,
    mui: true,
    venh: 0.4,
    ve(L, S, J, { G, part }) {
      const ay = Math.round(G.ankle.y);
      qua(L, [part], (x, y, p, r) => {
        if (r !== MAIN || y > ay) return;
        const h = du(ay - y, 3);
        if (h === 0) L.decal(x, y, MAIN, p, 2);
        else if (h === 2) L.decal(x, y, MAIN, p, 0);
      });
      for (const i of [0, 1]) L.decal(Math.round(G.ankle.x) - i, ay - 1, GOLD, part, i);
    },
  },
};
export const HAI_TP3_MAU = { 12: [0xa8703c, 0xc23a3a], 13: [0x7f8a9c, 0xd8a94c] };

export const MA_OUTFIT_TP3 = Object.keys(OUTFITS_TP3);
export const MA_MU_TP3 = Object.keys(MU_TP3);
export const MA_CHOANG_TP3 = Object.keys(CHOANG_TP3);
export const MA_HAI_TP3 = Object.keys(HAI_TP3);
