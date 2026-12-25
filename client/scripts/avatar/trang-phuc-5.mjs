// Trang phục đợt năm (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 31-36, mũ 17-20, áo choàng 11-12, hài 16-17. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-4.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua, quan } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { dau, du, rai, tamVat, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];

export const OUTFITS_TP5 = {
  // khung xương sườn trắng ôm ngực, sọ thú trên vai, vạt da xé dải
  31: {
    ten: "Bạch cốt chiến giáp",
    id: "outfit_bach_cot",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.5, flare: 0.5 }, skirt: { len: 0.94, flare: 1.6 } },
    nu: { sleeve: { len: 0.54, flare: 0.6 }, skirt: { len: 0.94, flare: 2 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const c = Math.round(J.shC.x);
      const y0 = Math.round(J.shC.y);
      quan(L, S, J);
      // vạt da: dải dọc hai màu, chót dải dài ngắn xen nhau
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN || y <= yW + 1) return;
        const o = Math.floor((x - cx + 60) / 3);
        const i = du(x - cx, 3);
        const chot = bottom - (o & 1 ? 3 : 0);
        if (y > chot) L.decal(x, y, WHITE, p, 2);
        else L.decal(x, y, o & 1 ? SUB : MAIN, p, i === 0 ? 3 : i === 1 ? 0 : 1);
      });
      // xương sườn: ba đôi cong xuống, xương sống ở lưng dày hơn
      const lech = J.dir === "right" ? 2 : 0;
      qua(L, [PART.TORSO], (x, y, p) => {
        const a = x + 0.5 - c - lech;
        const h = y - y0 - 1;
        if (y >= yW || h < 0) return;
        const cot = Math.abs(a) < 1;
        const cong = h - Math.floor(Math.abs(a) * 0.45);
        if (cot) L.decal(x, y, WHITE, p, h & 1 ? 2 : 0);
        else if (cong >= 0 && cong % 3 === 0 && Math.abs(a) < 5.6)
          L.decal(x, y, WHITE, p, Math.abs(a) > 4 ? 2 : a < 0 ? 0 : 1); // prettier-ignore
        else L.decal(x, y, SUB, p, 3);
      });
      // sọ thú trên hai vai: trán trắng, hốc mắt sẫm, hàm răng thưa
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ]) {
        const [x, y] = [Math.round(A.sh.x), Math.round(A.sh.y) - 1];
        dau(L, x - 3, y - 1, ["wwwwww", "wwwwwo", "wkwwko", "wwkwoo", ".wkwo."], { w: [WHITE, 0], o: [WHITE, 2], k: [SUB, 3] }, [part]); // prettier-ignore
      }
      // khoá đai nanh chéo
      if (J.dir !== "up") dau(L, cx - 2 + lech, yW, ["w..w", ".ww.", "w..w"], { w: [WHITE, 0] });
    },
  },
  // hỷ phục đỏ: vân kiên vàng, hoa tròn lớn giữa vạt, gấu sóng vàng
  32: {
    ten: "Hỷ phục uyên ương",
    id: "outfit_hy_phuc",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "mui",
    kim_vai: true,
    boi: true,
    nam: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vat(1.9) },
    nu: { sleeve: { len: 0.94, flare: 3 }, skirt: vatNu(2.7) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      // gấu: dải sóng vàng nhọn trên nền sẫm
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        const s = Math.abs(du(x - cx, 6) - 3);
        if (h > 4 + (s < 2 ? 1 : 0)) return;
        if (h === 0) L.decal(x, y, GOLD, p, 1);
        else if (h === 2 + s || h === 3 + s) L.decal(x, y, GOLD, p, h === 3 + s ? 0 : 1);
        else L.decal(x, y, SUB, p, 1);
      });
      // hoa tròn: vành vàng, đôi uyên ương quay mặt vào nhau (đối xứng, không giống chữ)
      const HOA = { g: [GOLD, 1], G: [GOLD, 0], s: [SUB, 1], w: [WHITE, 0] };
      const y = Math.round(lerp(yW, bottom, 0.4));
      const lon = ["..ggggg..", ".gsssssg.", "gsGsssGsg", "gGwGsGwGg", "gsGGGGGsg", "gssGwGssg", ".gsGsGsg.", "..ggggg.."]; // prettier-ignore
      dau(L, tam(y) - (J.dir === "right" ? 5 : 4), y - 3, lon, HOA, [PART.SKIRT]);
      // chuỗi vàng rủ quanh vai áo
      const ay = Math.round(J.shC.y) + 5;
      qua(L, TAY, (x, y1, p, r) => {
        if (r === MAIN && y1 >= ay && y1 < ay + 2 && du(x, 2) === 0) L.decal(x, y1, GOLD, p, y1 - ay); // prettier-ignore
      });
    },
  },
  // tinh thể băng mọc từ gấu, mỗi mũi hai mặt sáng tối, hoa tuyết sau lưng
  33: {
    ten: "Băng tinh vũ y",
    id: "outfit_bang_tinh",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "nhon",
    nam: { sleeve: { len: 0.86, flare: 2 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2.4 }, skirt: vatNu(2.8) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const c = tam(bottom);
      const cao = bottom - yW;
      const CAO = [0.86, 0.5, 0.68, 0.4, 0.6];
      qua(L, [PART.SKIRT], (x, y, p) => {
        const o = Math.floor((x - c + 2 + 60) / 5);
        const i = du(x - c + 2, 5) - 2; // -2..2, sống mũi ở 0
        const n = cao * CAO[du(o - 12, 5)];
        const v = (bottom - y) / n;
        if (v > 1 || Math.abs(i) > 2.6 * Math.min(1, (1 - v) * 2.2)) return;
        if (i === 0) L.decal(x, y, WHITE, p, 0);
        else if (i < 0) L.decal(x, y, WHITE, p, 1);
        else L.decal(x, y, SUB, p, i === 2 ? 2 : 1);
      });
      const T = { w: [WHITE, 0], s: [SUB, 0], k: [SUB, 1] };
      if (J.dir === "up") dau(L, Math.round(J.shC.x) - 4, Math.round(J.shC.y) + 3, ["w...w...w", ".w..w..w.", "..w.w.w..", "...www...", "wwwwkwwww", "...www...", "..w.w.w..", ".w..w..w.", "w...w...w"], T, [PART.TORSO]); // prettier-ignore
      else dau(L, Math.round(J.shC.x) - (J.dir === "right" ? 0 : 2), Math.round(J.shC.y) + 4, ["..w..", ".wsw.", "wsksw", ".wsw.", "..w.."], T, [PART.TORSO]); // prettier-ignore
    },
  },
  // áo tơi rơm ba tầng phủ vai và lưng, dây thừng thắt eo, quần xắn
  34: {
    ten: "Thoa y ngư ẩn",
    id: "outfit_thoa_y",
    cho: "nam",
    collar: "tron",
    belt: false,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.24, flare: 2.4 }, skirt: { len: 0.96, flare: 2.5 } },
    nu: { sleeve: { len: 0.28, flare: 2.4 }, skirt: { len: 0.96, flare: 2.8 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const y0 = Math.round(J.shC.y) - 1;
      quan(L, S, J);
      const moc = [yW - 3, Math.round(lerp(yW, bottom, 0.42)), bottom + 1];
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        // mép tầng so le từng sợi
        const le = [0, 2, 1, 3, 0, 1, 2][du((x - cx) * 3, 7)];
        const k = moc.findIndex((m) => y < m - le);
        const tren = k > 0 ? moc[k - 1] - le : y0;
        const sau = k < 0 ? 0 : y - tren;
        const soi = du((x - cx) * 5 + (k < 0 ? 2 : k) * 2, 4);
        if (k > 0 && sau < 2) L.decal(x, y, SUB, p, sau ? 2 : 3);
        else L.decal(x, y, soi === 0 ? SUB : MAIN, p, soi === 0 ? 0 : soi === 1 ? 0 : soi === 2 ? 1 : 2); // prettier-ignore
      });
      // dây thừng thắt eo, nút và hai đuôi trước bụng
      qua(L, THAN, (x, y, p) => {
        if (y === yW || y === yW + 1) L.decal(x, y, GOLD, p, du(x + y, 2) ? 0 : 2);
      });
      if (J.dir !== "up") dau(L, cx - 1 + (J.dir === "right" ? 2 : 0), yW, ["GgG", "gGg", "G.g", "g.G", "G.g"], { G: [GOLD, 0], g: [GOLD, 2] }); // prettier-ignore
      // cá khô treo hông (nhìn sau đổi bên)
      const x = J.dir === "right" ? cx - 5 : cx + (J.dir === "up" ? -6 : 4);
      dau(L, x, yW + 2, [".k.", "wsw", "wso", "wso", ".s.", "s.s"], { k: [SUB, 3], w: [WHITE, 0], o: [WHITE, 2], s: [WHITE, 1] }, [PART.SKIRT, ...TAY]); // prettier-ignore
    },
  },
  // gấu nhuộm loang màu lá, lá phong lớn nhỏ bay chéo
  35: {
    ten: "Thu phong lạc diệp",
    id: "outfit_thu_phong",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.3 }, skirt: vat(1.8) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(2.4) },
    ve(L, S, J, { rows, yW, bottom }) {
      const tam = tamVat(rows, J);
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      // loang từ gấu lên: rải điểm, không cần nửa trong suốt
      qua(L, [PART.SKIRT], (x, y, p, _r, t) => {
        const v = (bottom - y) / (cao * 0.36);
        if (v * 16 < 15.5 - rai(x - cx, y - bottom)) L.decal(x, y, SUB, p, Math.min(2, t));
      });
      const s = J.dir === "up" ? -1 : 1;
      const g = J.dir === "right" ? 0.4 : 1;
      const LA = { G: [GOLD, 0], g: [GOLD, 1], k: [GOLD, 2], w: [WHITE, 0], r: [SUB, 0], d: [SUB, 1] }; // prettier-ignore
      const vang = ["...G...", ".G.G.G.", ".GGgGG.", "GGgggGG", ".GggkG.", "..gkg..", "...k..."];
      const nho = ["..r..", "r.r.r", ".rdr.", "rrdrr", "..d.."];
      const lon = ["...r...", ".r.r.r.", ".rrdrr.", "rrdddrr", ".rrdrr.", "..rdr..", "...d..."];
      const dat = (v, dx, h) => {
        const y = Math.round(bottom - v * cao);
        dau(L, tam(y) + Math.round(s * dx * g) - (h[0].length >> 1), y - (h.length >> 1), h, LA); // prettier-ignore
      };
      dat(0.13, 4, vang);
      dat(0.5, -2, lon);
      dat(0.78, 4, nho);
      // một lá trên vai / lưng áo
      dau(L, Math.round(J.shC.x) + (J.dir === "up" ? -3 : J.dir === "right" ? -3 : 2), Math.round(J.shC.y) + (J.dir === "up" ? 4 : 5), J.dir === "up" ? lon : nho, LA, [PART.TORSO]); // prettier-ignore
    },
  },
  // chàm sẫm, vòng cổ bạc trăng khuyết, dải thêu hình thoi, tua bạc quanh gấu
  36: {
    ten: "Sơn tộc ngân sức",
    id: "outfit_son_toc",
    cho: "nu",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.7, flare: 1.2 }, skirt: { len: 0.96, flare: 1.8 } },
    nu: { sleeve: { len: 0.74, flare: 1.6 }, skirt: { len: 0.98, flare: 2.7 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const c = Math.round(J.shC.x) + (J.dir === "right" ? 2 : 0);
      const y0 = Math.round(J.shC.y) - 1;
      quan(L, S, J);
      // dải thêu hình thoi giữa hai chỉ đỏ, dưới cùng là tua bạc
      const theu = (x, h, p, y) => {
        const i = Math.abs(du(x - cx, 6) - 3);
        const j = Math.abs(h - 2);
        if (i + j === 2) L.decal(x, y, GOLD, p, i ? 1 : 0);
        else if (i + j < 2) L.decal(x, y, SUB, p, 0);
        else L.decal(x, y, MAIN, p, 3);
      };
      const yd = bottom - 8;
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = y - yd;
        if (h < -1) return;
        if (h === -1 || h === 5) L.decal(x, y, SUB, p, 1);
        else if (h < 5) theu(x, h, p, y);
        else L.decal(x, y, du(x - cx, 2) ? WHITE : MAIN, p, du(x - cx, 2) ? (h === 8 ? 0 : 1) : 3);
      });
      // cổ tay cùng dải đỏ + bạc
      for (const [A, part] of [
        [J.armR, PART.ARM_R],
        [J.armL, PART.ARM_L],
      ])
        // prettier-ignore
        qua(L, [part], (x, y) => {
          const d = Math.floor(Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y));
          if (d < 6 && d > 1) L.decal(x, y, d === 5 ? WHITE : SUB, part, d === 5 ? 0 : d === 3 ? 0 : 1);
        });
      // vòng cổ bạc
      if (J.dir !== "up")
        dau(L, c - 4, y0 + 1, ["w.......o", "ww.....oo", ".wwwwwoo.", "..wwwoo..", "...w.o..."], { w: [WHITE, 0], o: [WHITE, 1], k: [WHITE, 3] }, [PART.TORSO]); // prettier-ignore
      else {
        // địu thêu sau lưng
        qua(L, [PART.TORSO], (x, y, p) => {
          const h = y - y0 - 4;
          if (Math.abs(x + 0.5 - c) > 5 || h < -1 || y >= yW) return;
          if (h === -1 || h === 5) L.decal(x, y, WHITE, p, 0);
          else if (h < 5) theu(x, h, p, y);
        });
      }
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP5_MAU = {
  31: [0x4a4356, 0x6e2f42],
  32: [0xc42a34, 0x7c1622],
  33: [0xbfe2f2, 0x5b9ad6],
  34: [0xc2a35e, 0x7a6236],
  35: [0xefe0bc, 0xcc5a2a],
  36: [0x34406e, 0xc43a54],
};

export const MU_TP5 = {
  // lá sen úp ngược: mép lượn, gân toả, cuống cong, giọt sương
  17: {
    ten: "Nón lá sen",
    id: "hat_la_sen",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const vanh = R + 3.6;
      const [y0, y1] = [Y(-1.75), Y(-0.72)];
      for (let x = Math.floor(cx - vanh); x < Math.ceil(cx + vanh); x++) {
        const u = (x + 0.5 - cx) / vanh;
        if (Math.abs(u) > 1 || x < 2 || x > T.w - 3) continue;
        // vòm thoải; mép dưới lượn sóng ba nhịp, hai đầu cụp xuống
        const tren = Math.round(lerp(y0, y1 - 1, Math.abs(u) ** 2.2));
        const duoi = y1 + Math.round(Math.cos(u * 9) * 0.9 + Math.abs(u) * 1.6);
        for (let y = tren; y <= duoi; y++) {
          const v = (y - y0) / (y1 - y0);
          const gan = v > 0.25 && Math.abs((((u / (0.35 + v * 0.65) + 1) * 3) % 1) - 0.5) < 0.13;
          L.put(x, y, y === duoi ? SUB : MAIN, y === duoi ? (u < 0 ? 0 : 1) : gan ? 0 : u > 0.45 ? 2 : 1, 50, 5); // prettier-ignore
        }
      }
      const c = Math.round(cx);
      for (const [i, j, t] of [[0, 0, 1], [0, -1, 0], [1, -2, 0], [2, -2, 1]]) nho.push([c + i, y0 - 1 + j, SUB, t]); // prettier-ignore
      // giọt sương
      const g = c + (sau ? 3 : ngang ? 2 : -4);
      for (const [i, j, t] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 2]]) nho.push([g + i, Y(-1.2) + j, WHITE, t]); // prettier-ignore
    },
  },
  // mũ đầu hổ: hai tai tròn, vằn trán, mắt, răng nanh trên trán người đội, vạt che gáy
  18: {
    ten: "Mũ đầu hổ",
    id: "hat_dau_ho",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.95, -0.62, (t) => R * 1.14 * Math.sqrt(Math.min(1, 0.3 + t * 1.3)), MAIN, 50, 4);
      // vạt má / vạt gáy
      const y1 = Y(sau ? 1.15 : 0.62);
      for (let y = Y(-0.62); y <= y1; y++)
        for (let x = 1; x < T.w - 1; x++) {
          const u = (x + 0.5 - cx) / R;
          // nhìn sau là tấm da: thon dần xuống, gấu chia hai chân và đuôi khoang ở giữa
          const v = (y - Y(-0.62)) / (y1 - Y(-0.62));
          const au = Math.abs(u);
          const da = au < 1.12 - Math.max(0, v - 0.35) * 0.45 && (v < 0.74 || au > 0.34);
          const co = sau ? da : ngang ? u < -0.12 && u > -1.14 : Math.abs(Math.abs(u) - 1.1) < 0.22; // prettier-ignore
          if (co) L.put(x, y, y > y1 - 2 ? WHITE : MAIN, y > y1 - 2 ? 1 : u > 0.5 ? 2 : u < -0.6 ? 0 : 1, 50, 3); // prettier-ignore
        }
      // đuôi khoang rủ giữa gáy
      if (sau)
        for (let y = y1 - 4; y <= Math.min(T.h - 2, y1 + 3); y++)
          for (const i of [-2, -1, 0, 1]) {
            const vien = i === -2 || i === 1 || y === Math.min(T.h - 2, y1 + 3);
            nho.push([Math.round(cx) + i, y, SUB, 3]);
            if (!vien) nho.push([Math.round(cx) + i, y, (y - y1) & 2 ? SUB : MAIN, i ? 0 : 1]);
          }
      // tai tròn ruột sáng
      const tai = (x0, d) => {
        const r = R * 0.4;
        const oy = Y(-1.78);
        for (let y = Math.floor(oy - r); y <= oy + r; y++)
          for (let x = Math.floor(x0 - r); x <= x0 + r; x++) {
            const e = Math.hypot(x + 0.5 - x0, y + 0.5 - oy);
            if (e <= r && y > 1) L.put(x, y, !sau && e < r * 0.5 ? WHITE : MAIN, e < r * 0.5 ? 1 : 0, 51, d); // prettier-ignore
          }
      };
      if (ngang) tai(cx - R * 0.35, 6);
      else for (const s of [-1, 1]) tai(cx + s * R * 0.86, 5);
      const c = Math.round(cx);
      const cham = (hang, x, y, B) => hang.forEach((h, j) => [...h].forEach((k, i) => B[k] && nho.push([x + i, y + j, ...B[k]]))); // prettier-ignore
      const B = { k: [SUB, 3], G: [GOLD, 0], w: [WHITE, 0], o: [WHITE, 1], s: [SUB, 1] };
      if (sau) cham(["k..kk..k", ".kk..kk.", "........", "k..kk..k", ".kk..kk.", "........", "k..kk..k", ".kk..kk."], c - 4, Y(-1.5), B); // prettier-ignore
      else if (ngang) cham(["k..k....", ".k..k.Gk", "k..k..kk", ".k..wwww", "...ws.wo"], c - 2, Y(-1.42), B); // prettier-ignore
      else cham(["...kk...", "k..kk..k", ".k....k.", "Gk.ww.kG", "..wssw..", ".wwwwww.", "w.o..o.w"], c - 4, Y(-1.72), B); // prettier-ignore
      if (ngang)
        cham(["k..k", ".kk.", "....", "k..k", ".kk."], c - Math.round(R * 0.95), Y(-0.5), B);
    },
  },
  // quan năm cánh sen vàng dựng quanh trán, mỗi cánh một viên ngọc
  19: {
    ten: "Ngũ Liên bảo quan",
    id: "hat_ngu_lien",
    cho: "nam",
    ve({ L, R, cx, ngang, sau, Y, vach, nho }) {
      const y1 = Y(-0.66);
      const canh = (x0, rong, cao, d) => {
        const y0 = Y(cao);
        for (let y = y0; y <= y1; y++) {
          const t = (y - y0) / (y1 - y0);
          const hw = rong * Math.sin(Math.min(1, 0.12 + t * 1.05) ** 0.7 * 2.1);
          for (let x = Math.floor(x0 - hw); x < Math.ceil(x0 + hw); x++) {
            const u = (x + 0.5 - x0) / Math.max(hw, 0.6);
            if (Math.abs(u) <= 1) L.put(x, y, MAIN, Math.abs(u) > 0.72 ? 2 : u < 0.1 ? 0 : 1, 50 + d, d); // prettier-ignore
          }
        }
        nho.push([Math.round(x0 - 0.5), Math.round(lerp(y0, y1, 0.55)), SUB, 0], [Math.round(x0 - 0.5), Math.round(lerp(y0, y1, 0.55)) + 1, SUB, 1]); // prettier-ignore
      };
      const w = R * 0.36;
      const DS = ngang ? [[-0.85, -1.7, 5], [0.75, -1.9, 5], [-0.05, -2.05, 6]] : [[-0.98, -1.65, 4], [0.98, -1.65, 4], [-0.52, -1.9, 5], [0.52, -1.9, 5], [0, -2.15, 6]]; // prettier-ignore
      for (const [k, v, d] of DS) canh(cx + k * R, w, v, d);
      vach(-0.68, R * 1.08, SUB, 8);
      // dải lụa sau gáy
      if (sau || ngang)
        for (const s of sau ? [-1, 1] : [-1])
          for (let i = 0; i < Math.round(R * 1.7); i++) {
            const x = Math.round(cx + (sau ? s * 1.5 : -R * 0.95) + s * i * 0.18 - 0.5); // prettier-ignore
            nho.push([x, y1 + 1 + i, SUB, i & 3 ? 0 : 2], [x + 1, y1 + 1 + i, SUB, 2]);
          }
    },
  },
  // cặp trâm quạt hai bên thái dương, chuỗi hạt đung đưa, giọt ngọc giữa trán
  20: {
    ten: "Bộ dao song trâm",
    id: "hat_bo_dao",
    cho: "nu",
    ve({ R, T, cx, ngang, sau, Y, nho }) {
      const B = { G: [GOLD, 0], g: [GOLD, 1], k: [GOLD, 2], m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], d: [SUB, 1] }; // prettier-ignore
      const cham = (hang, x, y, lat = false) =>
        hang.forEach((h, j) =>
          [...h].forEach((k, i) => {
            const xx = x + (lat ? h.length - 1 - i : i);
            if (B[k] && xx > 0 && xx < T.w - 1) nho.push([xx, y + j, ...B[k]]);
          }),
        );
      const QUAT = [".GgG.", "GmgmG", "gmGmg", ".gnk.", "..g..", "..s..", "..g..", "..d..", "..g..", "..s.."]; // prettier-ignore
      const c = Math.round(cx);
      const y = Y(-0.95);
      const x = Math.round(R * 1.3);
      if (ngang) {
        cham(QUAT, c - Math.round(R * 0.55), y);
      } else {
        cham(QUAT, c - x - 1, y);
        cham(QUAT, c + x - 4, y, true);
      }
      // xích mảnh vắt trán (nhìn sau: lược vàng cài ngang)
      if (sau) cham(["GgGgGg", "g.gg.g"], c - 3, Y(-0.75));
      else if (!ngang) cham(["g......g", ".gg..gg.", "...gg...", "...sd..."], c - 4, Y(-0.8));
      else cham(["g...", ".gg.", "...g", "...s"], c + Math.round(R * 0.25), Y(-0.8));
    },
  },
};
export const MU_TP5_MAU = {
  17: [0x4f9a58, 0x8cc46a],
  18: [0xe39a3c, 0x4a2c22],
  19: [0xe2b652, 0xb8343e],
  20: [0xe0567a, 0x5ac0b4],
};

export const CHOANG_TP5 = {
  // cánh dơi: gân toả từ cổ xuống, gấu khoét vòm giữa các gân
  11: {
    ten: "Dạ dực phi phong",
    id: "cloak_da_duc",
    cho: "chung",
    dai: 0.05,
    xoe: 6.4,
    co: "dung",
    /** Gấu khoét vòm: số hàng cắt ở vị trí `u` (0..1 theo bề ngang). */
    khoet: (u, ngang) => Math.abs(Math.sin(u * Math.PI * (ngang ? 2 : 4))) * 4,
    ve(L, S, J, { rows, vai }) {
      const n = J.dir === "right" ? 2 : 4;
      for (const [y, lo, hi, t] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < vai.y + 3) continue;
          const u = (x + 0.5 - lo) / (hi - lo + 1);
          const o = du(u * n, 1);
          const cach = (Math.min(o, 1 - o) * (hi - lo + 1)) / n;
          // gân sáng, màng sẫm dần xuống dưới
          if (cach < 0.6) L.decal(x, y, SUB, PART.CHOANG, t < 0.5 ? 0 : 1);
          else if (cach < 1.6) L.decal(x, y, MAIN, PART.CHOANG, 0);
          else if (t > 0.45) L.decal(x, y, MAIN, PART.CHOANG, 2);
        }
    },
  },
  // lông đuôi phượng xếp chữ V, chuyển từ sẫm ở vai sang lửa vàng ở gấu
  12: {
    ten: "Phượng vĩ phi phong",
    id: "cloak_phuong_vi",
    cho: "chung",
    dai: 0.02,
    xoe: 5.4,
    co: "long",
    khoet: (u, ngang) => (1 - Math.sin(u * Math.PI)) * (ngang ? 3 : 6) + (Math.floor(u * 14) & 1 ? 1 : 0), // prettier-ignore
    ve(L, S, J, { rows, vai }) {
      const cx = Math.round(vai.x);
      for (const [y, lo, hi, t] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < vai.y + 4) continue;
          const g = Math.abs(du(x - cx + 3, 6) - 2.5); // trục lông ở mỗi 6 cột
          const v = du(y - Math.round(vai.y) - Math.floor(g), 5);
          const lua = t > 0.72 ? GOLD : t > 0.4 ? SUB : MAIN;
          if (v === 0) L.decal(x, y, lua === MAIN ? SUB : GOLD, PART.CHOANG, lua === GOLD ? 0 : 1);
          else L.decal(x, y, lua, PART.CHOANG, v === 1 ? 0 : v > 3 ? 2 : 1);
        }
    },
  },
};
export const CHOANG_TP5_MAU = { 11: [0x3a3052, 0x9a4a78], 12: [0x9c2434, 0xe8743a] };

export const HAI_TP5 = {
  // đế toà sen: hàng cánh trắng ôm quanh bàn chân, mũi ngọc
  16: {
    ten: "Hài liên đài",
    id: "boots_lien_dai",
    cho: "nu",
    co: 1.66,
    no: 0.25,
    vien: 1,
    ve(L, S, J, { G, part }) {
      const day = S.ground - 1;
      const c = Math.round(G.ankle.x);
      qua(L, [part], (x, y, p) => {
        const h = day - y;
        const i = du(x - c, 4);
        if (h > (i === 0 ? 1 : i === 2 ? 3 : 2) || h < 0) return;
        L.decal(x, y, i === 0 ? SUB : WHITE, p, i === 0 ? 1 : h === 0 ? 1 : 0);
      });
    },
  },
  // bàn chân thú: lông trắng ở cổ, ba vuốt ngà ở mũi
  17: {
    ten: "Thú trảo ngoa",
    id: "boots_thu_trao",
    cho: "chung",
    co: 1.36,
    no: 0.7,
    vien: 1.6,
    long: true,
    ve(L, S, J, { G, part }) {
      const day = S.ground - 1;
      const [tx, ax] = [Math.round(G.toe.x), Math.round(G.ankle.x)];
      const D = J.dir;
      // vằn lông trên mu bàn chân
      qua(L, [part], (x, y, p, r) => {
        if (r === MAIN && du(x - ax + (day - y) * 2, 5) === 0 && day - y > 2)
          L.decal(x, y, SUB, p, 2);
      });
      const y0 = Math.min(day - 1, Math.round(G.toe.y));
      // vuốt đặt trong lòng hình: điểm ngoài cùng sẽ thành mực viền
      const W = { w: [WHITE, 0] };
      if (D === "right") dau(L, Math.floor(G.toe.x) - 4, y0 - 1, ["....w", "w.w.w"], W, [part]);
      else if (D === "down") dau(L, tx - 2, y0 - 1, ["wwwww"], W, [part]);
    },
  },
};
export const HAI_TP5_MAU = { 16: [0xe8a0b8, 0xc4527a], 17: [0x7a5638, 0x3e2a20] };

export const MA_OUTFIT_TP5 = Object.keys(OUTFITS_TP5);
export const MA_MU_TP5 = Object.keys(MU_TP5);
export const MA_CHOANG_TP5 = Object.keys(CHOANG_TP5);
export const MA_HAI_TP5 = Object.keys(HAI_TP5);
