// Áo THEO TRANG BỊ, chín áo bào còn lại (AO-04..12, tiếp NV-03, #2378): Kim Đan tới Độ Kiếp. Cùng cách với ba áo mẫu ở `ao-trang-bi.mjs`: hoạ tiết lấy
// từ TÊN món đồ, `ve` vẽ nét riêng trên lớp y phục (vẫn là dải màu, nhuộm được), hiệu ứng nhẹ lặp bốn nhịp ở RÌA khung.
// CHƯA vào gói game: chỉ ở trang duyệt. Màu chính = màu pháp bào đang dùng trong game (`gen-assets.mjs`).
import { PART, RAMP } from "./layers.mjs";
import { Surface } from "./surface.mjs";

const du = (n, m) => ((n % m) + m) % m;
const { MAIN, SUB, WHITE, GOLD, STEEL } = RAMP;
const TAY = [PART.ARM_R, PART.ARM_L];
const THAN = [PART.TORSO, PART.SKIRT];

const quaMain = (L, parts, fn) => {
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x;
      if (L.ramp[i] === MAIN && parts.includes(L.part[i])) fn(x, y, L.part[i], L.tone[i]);
    }
};
/** Đóng dấu hình nhỏ lên thân + vạt; `bang` = ký tự -> [dải, sắc độ]. (x, y) là góc trên-trái. */
const dau = (L, x, y, hang, bang, parts = THAN) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (bang[c]) for (const p of parts) L.decal(x + i, y + j, bang[c][0], p, bang[c][1]);
    }),
  );
/** Cột giữa của thân nhìn từ mỗi hướng (nhìn ngang thì lệch ra mép trước). */
const giua = (J) => Math.round(J.hipC.x) + (J.dir === "right" ? 2 : 0);

/** Phần chung của bảng: tay rộng, vạt phủ tới mu bàn chân (vạt càng xoè thì `len` càng ngắn, xem `OUTFITS`). */
const dang = (o, tay = 1.9, vat = 1.8) => ({
  collar: "cheo",
  belt: true,
  chua_mep: true,
  hem: true,
  cuff: true,
  nam: { sleeve: { len: 0.82, flare: tay }, skirt: { len: 1.9 - vat * 0.13, flare: vat } },
  nu: {
    sleeve: { len: 0.86, flare: tay + 0.3 },
    skirt: { len: 1.82 - vat * 0.13, flare: vat + 0.6 },
  },
  ...o,
});

export const OUTFITS_TB2 = {
  // Sương Hồ Bào: lông cáo sương. Cổ lông, vạt tan dần thành khói trắng; sau lưng buông ĐUÔI CÁO chóp sẫm; trước ngực mặt cáo nhỏ ở khoá đai
  suong_ho_bao: dang({
    vai: "long",
    suong: true,
    hem: false,
    ve(L, S, J, { yW }) {
      const cx = Math.round(J.hipC.x);
      const B = { "#": [WHITE, 0], o: [WHITE, 2], s: [SUB, 1], S: [SUB, 0], k: [SUB, 3] };
      if (J.dir === "up")
        dau(L, cx - 5, yW, ["..k##k...", "..k###k..", "...k###k.", "...k####k", "..k####ok", ".k####ook", ".k###ook.", ".kSS#ook.", "..kSSsk..", "...kkk..."], B); // prettier-ignore
      else
        dau(
          L,
          giua(J) - 3,
          yW - 1,
          ["k...k", "SkkkS", "S###S", "#k#k#", "k###k", ".k#k.", "..k.."],
          B,
        );
    },
  }),
  // Quy Giáp Bào: mai rùa đá. Lưng là MAI lục giác viền vàng; trước ngực hai phiến yếm; vạt lát phiến lục giác lớn, rãnh sâu
  quy_giap_bao: dang({
    vai: "tron",
    kim_vai: true,
    boi: true,
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      // phiến 6x5 so le: hàng đầu + hai góc là rãnh, mặt phiến sáng trên-trái
      const PHIEN = [".3333.", "3000 1", "3011 1", "301112", ".3222."];
      quaMain(L, [PART.SKIRT, ...TAY], (x, y, part, tone) => {
        const h = du(y - yW, 5);
        const c = du(x - cx + (Math.floor((y - yW) / 5) & 1 ? 3 : 0), 6);
        const k = PHIEN[h][c];
        const t = k === "." ? 3 : k === " " ? 1 : Number(k);
        L.decal(x, y, MAIN, part, t === 3 ? 3 : tone === 2 ? Math.min(2, t + 1) : t);
      });
      if (J.dir === "right") return;
      const B = { g: [GOLD, 1], G: [GOLD, 0], a: [SUB, 0], b: [SUB, 1], c: [SUB, 2], k: [SUB, 3] };
      // mai rùa sau lưng: vành vàng, ô giữa và sáu ô quanh
      if (J.dir === "up")
        dau(L, cx - 5, yW - 1, ["..GGGGGg..", ".GaakkbbG.", "GaakaabkbG", "GkkaaabbkG", "GakaaabbkG", "GakkabbkbG", "GaakkkkcbG", ".gkbbbckg.", "..gkkkkg..", "...gggg..."], B); // prettier-ignore
      else {
        // yếm mai trước bụng: hai cột ba phiến
        const y0 = yW + 3;
        dau(L, cx - 4, y0, ["GGGGGGGG", "GaakabbG", "GabkabcG", "gkkkkkkg", "GabkabcG", "gbckbccg", ".gggggg."].slice(0, Math.max(0, bottom - y0 - 2)), B); // prettier-ignore
      }
    },
  }),
  // Giao Lân Bào: vảy giao. Vảy giọt nước DỌC so le có ánh ngọc, gấu cuộn sóng, vai vây vểnh, sống lưng hàng vây trắng
  giao_lan_bao: dang(
    {
      vai: "nhon",
      kim_vai: true,
      song: true,
      ve(L, S, J, { yW, bottom }) {
        const cx = Math.round(J.hipC.x);
        const VAY = ["101", "111", "121", "323"];
        quaMain(L, [...THAN, ...TAY], (x, y, part, tone) => {
          const o = Math.floor((x - cx) / 3);
          const h = du(y - yW + (o & 1 ? 2 : 0), 4);
          const t = Number(VAY[h][du(x - cx, 3)]);
          // vài vảy ánh ngọc
          if (h < 2 && du(o * 5 + Math.floor((y - yW + (o & 1 ? 2 : 0)) / 4) * 3, 7) === 0)
            L.decal(x, y, SUB, part, h);
          else L.decal(x, y, MAIN, part, tone === 2 ? Math.max(1, t) : t);
        });
        if (J.dir === "up")
          for (let y = yW + 2; y < bottom - 4; y++)
            for (let i = 0; i <= 2 - du(y - yW, 4); i++) {
              L.decal(cx - i, y, WHITE, PART.SKIRT, i ? 0 : 1);
              L.decal(cx + i, y, WHITE, PART.SKIRT, i ? 2 : 1);
            }
      },
    },
    2.1,
    2,
  ),
  // Hàn Lang Bào: lông sói + xương voi. Cổ và gấu lông dày, sợi lông xoã trên thân; ba khuy NGÀ dài cài ngang vạt; vuốt sói đeo hông
  han_lang_bao: dang({
    vai: "long",
    long_gau: true,
    hem: false,
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      quaMain(L, [...THAN, ...TAY], (x, y, part) => {
        // túm lông chữ V lệch hàng
        const h = du(y - yW, 4);
        const c = du(x - cx + (Math.floor((y - yW) / 4) & 1 ? 3 : 0), 6);
        if (c === h) L.decal(x, y, MAIN, part, 0);
        if (c === 5 - h || (h === 3 && c === 2)) L.decal(x, y, MAIN, part, 2);
      });
      if (J.dir === "up") {
        // đầu sói thêu sau lưng: tai nhọn, mắt, mõm
        dau(L, cx - 5, yW, ["ka......bk", "kaak..kbbk", "kaaakkbbbk", "kaaaaabbbk", "kakkaakkbk", ".kaaaabbk.", "..kaabbk..", "..kakkbk..", "...kkkk..."], { a: [WHITE, 0], b: [WHITE, 1], k: [SUB, 3] }); // prettier-ignore
        return;
      }
      const x0 = giua(J) - 3;
      for (let y = yW + 3; y < bottom - 3; y += 4)
        dau(L, x0, y, ["kWWWWk", "kwwwwk"], { W: [WHITE, 0], w: [WHITE, 2], k: [SUB, 3] });
    },
  }),
  // Bào Huyết Nguyệt: TRĂNG MÁU. Lưỡi liềm lớn trên vạt trước, trăng tròn sau lưng có bóng sói tru; gấu nhỏ giọt đỏ; vòng răng sói ở cổ
  bao_huyet_nguyet: dang(
    {
      vai: "nhon",
      ve(L, S, J, { yW, top }) {
        const cx = Math.round(J.hipC.x);
        // giọt rủ xuống từ khoác vai và loang lên từ gấu
        for (let x = 0; x < S.W; x++) {
          let y = S.H - 1;
          while (y >= top && !(L.at(x, y) >= 0 && L.part[y * S.W + x] === PART.SKIRT)) y--;
          if (y < top + 4) continue;
          const cao = [2, 4, 3, 1, 3, 5, 2][du(x - cx, 7)];
          for (let i = 0; i <= cao; i++) L.decal(x, y - i, SUB, PART.SKIRT, i > 2 ? 0 : 1);
        }
        const B = { r: [SUB, 0], R: [SUB, 1], d: [SUB, 2], k: [MAIN, 3], w: [WHITE, 0] };
        if (J.dir === "up")
          dau(L, cx - 5, yW, ["...rrrr...", ".rrrrkRR..", ".rrrkkRRR.", "rrrkkRRRRR", "rrRkkkRRRR", "rRRkkkkRRd", "rRRRkkkkRd", ".RRRkkkkd.", ".Rkkkkkkk.", "...dddd..."], B); // prettier-ignore
        else {
          dau(L, giua(J) - (J.dir === "right" ? 6 : 5), yW + 5, ["..kkkkk..", ".kkrrrkk.", "kkrrkkkkk", "krrkkkkkk", "krrkkkkkk", "krrRkkkRk", "kkRRRRRkk", ".kkRRRkk.", "..kkkkk.."], B); // prettier-ignore
          // vòng răng sói
          const yV = Math.round(J.shC.y) + 2;
          for (let i = -4; i <= 3; i++) {
            const y = yV + (Math.abs(i + 0.5) < 2 ? 2 : 1);
            L.decal(Math.round(J.shC.x) + i, y, i & 1 ? WHITE : GOLD, PART.VAI, i & 1 ? 0 : 1);
            if (i & 1) L.decal(Math.round(J.shC.x) + i, y + 1, WHITE, PART.VAI, 1);
          }
        }
      },
    },
    2.2,
    2,
  ),
  // Bào Lân Giao: lân giao khâu bằng GÂN. Dải vảy lớn xen dải gân trắng bện chéo chạy ngang vạt; trân châu ở đai; chân gấu sóng
  bao_lan_giao: dang(
    {
      vai: "mui",
      song: true,
      kim_gau: true,
      ve(L, S, J, { yW }) {
        const cx = Math.round(J.hipC.x);
        quaMain(L, [...THAN, ...TAY], (x, y, part, tone) => {
          const r = du(y - yW - 2, 7);
          const c = du(x - cx + (Math.floor((y - yW - 2) / 7) & 1 ? 2 : 0), 5);
          if (r < 2) {
            // gân bện: hai hàng vạch chéo
            const v = du(x - cx + r, 3);
            L.decal(x, y, v === 2 ? SUB : WHITE, part, v === 2 ? 2 : v);
          } else {
            const VAY = ["21012", "21112", "21112", "32123", "13231"];
            const t = Number(VAY[r - 2][c]);
            L.decal(x, y, MAIN, part, tone === 2 && t === 0 ? 1 : t);
          }
        });
        if (J.dir !== "up") {
          const x = giua(J);
          dau(L, x - 2, yW - 1, [".gg.", "gWwg", "gwog", ".gg."], { g: [GOLD, 1], W: [WHITE, 0], w: [WHITE, 1], o: [WHITE, 2] }); // prettier-ignore
        }
      },
    },
    2.2,
    2.1,
  ),
  // Bào Sa Giáp: giáp BỌ CẠP. Đốt giáp ngang bóng chồng nhau; sau lưng thêu cả con bọ cạp; hai càng vàng kẹp đai; nang độc tím
  bao_sa_giap: dang({
    vai: "nhon",
    kim_vai: true,
    ve(L, S, J, { yW, rows, bottom }) {
      const cx = Math.round(J.hipC.x);
      for (const [y, lo, hi] of rows) {
        const r = du(y - yW, 4);
        for (let x = lo; x <= hi; x++) {
          const u = (x - lo) / Math.max(1, hi - lo);
          // mép dưới đốt võng ở giữa
          const v = du(r + (u > 0.25 && u < 0.75 ? 0 : 1), 4);
          L.decal(x, y, MAIN, PART.SKIRT, v === 3 ? 3 : v === 0 ? 0 : u > 0.7 ? 2 : 1);
        }
        // nang độc hai sườn
        if (r === 1 && y < bottom - 2)
          for (const [x, t] of [
            [lo + 2, 0],
            [lo + 3, 1],
            [hi - 3, 1],
            [hi - 2, 2],
          ])
            // prettier-ignore
            L.decal(x, y, SUB, PART.SKIRT, t);
      }
      quaMain(L, TAY, (x, y, part, tone) => {
        if (du(y - yW, 3) === 2) L.decal(x, y, MAIN, part, 3);
        else if (du(y - yW, 3) === 0 && tone < 2) L.decal(x, y, MAIN, part, 0);
      });
      const B = {
        g: [GOLD, 0],
        G: [GOLD, 1],
        d: [GOLD, 2],
        k: [GOLD, 3],
        s: [SUB, 0],
        S: [SUB, 1],
      };
      if (J.dir === "up")
        // cả con bọ cạp nhìn từ trên, trên nền mai sẫm: hai càng, ba đôi chân, đuôi có ngòi độc tím
        dau(L, cx - 4, yW + 1, ["sSkkkksS", "sksSSdkS", "ksksSkSk", "kkssSSkk", "SksSSdkS", "kSsSSdSk", "SksSSdkS", "kSkSdkSk", "kkkSdkkk", "kkgGGgkk", ".kkgGkk."], { k: [MAIN, 3], s: [GOLD, 0], S: [GOLD, 1], g: [SUB, 0], G: [SUB, 0] }); // prettier-ignore
      else
        dau(
          L,
          giua(J) - 5,
          yW - 1,
          ["gg......gg", "g.g....g.G", "gG.ssS.GGd", ".gGsSSGGd.", "..kkkkkk.."],
          B,
        );
    },
  }),
  // Bào Khôi Giáp: giáp KHÔI LỖI cổ. Phiến chữ nhật đinh vàng kết hàng; lệnh bài gỗ treo giữa vạt; khớp tay lộ bánh răng; lưng có chốt lên dây
  bao_khoi_giap: dang(
    {
      vai: "tron",
      kim_vai: true,
      ve(L, S, J, { yW, bottom }) {
        const cx = Math.round(J.hipC.x);
        quaMain(L, [...THAN, ...TAY], (x, y, part, tone) => {
          const h = du(y - yW - 2, 4);
          const c = du(x - cx, 4);
          if (h === 3 || c === 3) L.decal(x, y, STEEL, part, 3);
          else if (h === 1 && c === 1) L.decal(x, y, GOLD, part, 0);
          else L.decal(x, y, MAIN, part, h === 0 || c === 0 ? Math.max(0, tone - 1) : tone);
        });
        const B = { g: [GOLD, 0], G: [GOLD, 1], k: [SUB, 3], a: [SUB, 0], b: [SUB, 1], c: [SUB, 2], r: [WHITE, 0] }; // prettier-ignore
        if (J.dir === "up")
          // bánh răng + chìa lên dây
          dau(L, cx - 5, yW - 2, ["...g..G...", "..gGGGGG..", ".gGkkkkGG.", "..GkkkkG..", "gGGkgGkGGG", "gGGkGGkGGG", "..GkkkkG..", ".gGkkkkGG.", "..gGGGGG..", "...g..G..."], B); // prettier-ignore
        else {
          const x = giua(J) - 3;
          const hang = ["..gG..", ".kkkk.", "kaaabk", "karrbk", "krkkrk", "krkkrk", "karrbk", "kbbcck", ".kkkk.", "..gG..", "..gG.."]; // prettier-ignore
          dau(L, x, yW + 1, hang.slice(0, Math.max(0, bottom - yW - 2)), B);
        }
      },
    },
    1.6,
    1.7,
  ),
  // Bào Hào Quang: xích phong ấn + hào quang. Hai dây XÍCH bắt chéo khắp thân, ấn vàng ở chỗ giao; tia vàng toả trên vạt; lưng là mặt trời
  bao_hao_quang: dang(
    {
      vai: "mui",
      kim_vai: true,
      kim_gau: true,
      song: true,
      ve(L, S, J, { yW, rows, bottom }) {
        const cx = Math.round(J.hipC.x);
        // tia toả từ đai xuống gấu
        for (const [y, lo, hi] of rows)
          for (let x = lo; x <= hi; x++) {
            const g = (Math.atan2(x + 0.5 - cx, y - yW + 5) * 14) / Math.PI;
            if (y > yW + 2 && y < bottom - 3 && du(Math.round(g * 2), 4) === 0)
              L.decal(x, y, GOLD, PART.SKIRT, x < cx ? 0 : 1);
          }
        if (J.dir === "up") {
          // mặt trời: đĩa vàng, tám tia
          dau(L, cx - 6, yW - 3, [".....gG.....", ".g...gG...G.", "..g.gggG.G..", "...gwwwwG...", "..gwwwwwwG..", "gggwwwwwwGGG", "gggwwwwwwGGG", "..gwwwwwwG..", "...GwwwwG...", "..g.GGGG.G..", ".g...gG...G.", ".....gG....."], { g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0] }); // prettier-ignore
          return;
        }
        // xích: mắt dài sáng + khe tối, hai dây bắt chéo ngang vạt dưới ấn
        const g0 = giua(J);
        for (let i = 0; i < 11; i++)
          for (const b of [-1, 1])
            for (const w of [0, 1, 2]) {
              const x = g0 - (b > 0 ? 6 - i : i - 5);
              L.decal(x, yW + 4 + i + w, STEEL, PART.SKIRT, w === 2 || i % 3 === 2 ? 3 : w);
            }
        dau(L, g0 - 3, yW, [".gGGg.", "gGrrGG", "GrGGrG", "GrGGrG", "gGrrGd", ".gGGd."], { g: [GOLD, 0], G: [GOLD, 1], d: [GOLD, 2], r: [SUB, 3] }); // prettier-ignore
      },
    },
    2.4,
    2.2,
  ),
};

/** Màu gốc (chính, phụ) của từng áo. */
export const AO_TB2_MAU = {
  suong_ho_bao: [0xd9e7ec, 0x6f86b4],
  quy_giap_bao: [0x6c7d5c, 0x3f5a4a],
  giao_lan_bao: [0x23507c, 0x46c4c0],
  han_lang_bao: [0x7fa6cc, 0x3c5478],
  bao_huyet_nguyet: [0x54303a, 0xd23434],
  bao_lan_giao: [0x2f5f95, 0x8ccfe4],
  bao_sa_giap: [0xb08a54, 0x8a4cb4],
  bao_khoi_giap: [0x8a919c, 0x8a5a34],
  bao_hao_quang: [0x7f8a9c, 0xe6d9ae],
};
export const MA_AO_TB2 = Object.keys(OUTFITS_TB2);

/** Vị trí hạt: [x so với tâm, y so với chân, pha]. Mọi hạt cách tâm ít nhất 11 điểm nên không che mặt, tay. */
const HAT = [
  [-14, 22, 0],
  [14, 30, 1],
  [-13, 36, 2],
  [15, 14, 3],
  [-16, 9, 1],
];
const SAO = [[0, 0, 255], [1, 0, 190], [-1, 0, 190], [0, 1, 190], [0, -1, 190]]; // prettier-ignore

/** Hiệu ứng nhẹ quanh áo, bốn nhịp (`f` 0..3), cỡ khung thân. */
export function hieuUngAo2(S, id, f) {
  const s = new Surface(S.W, S.H);
  const cx = S.W / 2;
  const chan = S.H - 4;
  const hat = (fn) =>
    HAT.forEach(([dx, dy, pha], i) => fn(cx + dx, chan - dy, du(f + pha, 4), i, Math.sign(dx)));
  const cham = (x, y, c, a = 255) => {
    if (Math.abs(x - cx) >= 10) s.set(Math.round(x), Math.round(y), c, a);
  };
  /** Cung tròn quanh thân: góc tính từ đỉnh, bán kính (rx, ry), chỉ giữ phần ở rìa. */
  const cung = (yc, rx, ry, g0, g1, c, a) => {
    for (let g = g0; g <= g1; g += 0.05)
      for (const b of [-1, 1]) cham(cx - 0.5 + b * Math.sin(g) * rx, yc - Math.cos(g) * ry, c, a);
  };
  if (id === "suong_ho_bao")
    // cuộn khói mỏng trôi lên rồi tan
    hat((x, y, t, i, b) => {
      for (let k = 0; k < 5 - t; k++)
        cham(x + b * (k - t * 0.6), y - t * 2 + [0, -1, -1, 0, 1][k], 0xf4fbff, 220 - t * 45);
    });
  else if (id === "quy_giap_bao")
    // hộ thuẫn: vòng cung lục loé từng phiến
    [0, 1, 2, 3].forEach((k) => {
      const a = k === f ? 240 : k === du(f - 1, 4) ? 120 : 0;
      if (a) cung(chan - 20, 17, 21, 0.75 + k * 0.45, 1.1 + k * 0.45, 0xb8e08a, a);
    });
  else if (id === "giao_lan_bao")
    // bọt nước nổi: vòng tròn nhỏ
    hat((x, y, t, i) => {
      const yy = y - t * 3;
      if (i % 2) cham(x, yy, 0xc8fbff, 230);
      else
        for (const [u, v] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) cham(x + u, yy + v, u + v < 0 ? 0xffffff : 0x7fe0e8, 230); // prettier-ignore
    });
  else if (id === "han_lang_bao")
    // bông tuyết chữ thập rơi
    hat((x, y, t, i) => {
      const yy = y + t * 2;
      for (const [u, v, a] of i % 2 ? [SAO[0]] : SAO) cham(x + u, yy + v, 0xffffff, a);
    });
  else if (id === "bao_huyet_nguyet") {
    // trăng khuyết đỏ mọc bên vai rồi lặn, tàn đỏ bay lên
    const LIEM = ["..##", ".##.", "##..", "##..", "##..", ".##.", "..##"];
    const [tx, ty] = [cx - 19, chan - 34 - [0, 1, 2, 1][f]];
    LIEM.forEach((h, j) => [...h].forEach((c, i) => c === "#" && cham(tx + i, ty + j, i < 1 ? 0xff8a78 : 0xe02c34, [255, 255, 255, 220][f]))); // prettier-ignore
    hat((x, y, t, i) => i !== 2 && cham(x, y - t * 2, t < 2 ? 0xff5a4a : 0x9c1c28, 240 - t * 40));
  } else if (id === "bao_lan_giao")
    // sóng vỗ hai bên chân, đầu sóng trắng
    for (const b of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const x = cx - 0.5 + b * (10.5 + i);
        const cao = Math.round(2.4 + Math.sin(i * 0.9 - f * (Math.PI / 2)) * 2);
        cham(x, chan - cao, 0xffffff, 240);
        for (let k = 0; k < cao; k++) cham(x, chan - k, k > 1 ? 0x8cd8f0 : 0x4a9cd0, 190);
      }
  else if (id === "bao_sa_giap")
    // cát xoáy: hai dải hạt chạy vòng quanh thân
    for (let i = 0; i < 14; i++) {
      const g = (i / 14) * Math.PI * 2 + (f / 4) * ((Math.PI * 2) / 7);
      const lop = i % 2;
      cham(cx - 0.5 + Math.cos(g) * (16.5 - lop * 2), chan - 8 - lop * 14 + Math.sin(g) * 4, lop ? 0xffe2a0 : 0xe0b068, 235); // prettier-ignore
    }
  else if (id === "bao_khoi_giap")
    // tiếng chuông: vòng ngân lan ra rồi nhạt
    for (const [k, c] of [
      [0, 0xffe9a0],
      [2, 0xe8b84a],
    ]) {
      // prettier-ignore
      const t = du(f + k, 4);
      cung(chan - 20, 11.5 + t * 2, 10 + t * 2, 1.15, 1.95, c, 240 - t * 55);
    }
  // tia hào quang quanh người, sáng luân phiên
  else if (id === "bao_hao_quang")
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * Math.PI * 2 + 0.13;
      const dai = du(i + f, 4) === 0 ? 5 : du(i + f, 2) ? 2 : 3;
      for (let r = 0; r < dai; r++)
        cham(cx - 0.5 + Math.sin(g) * (13 + r), chan - 20 - Math.cos(g) * (17 + r), r ? 0xffd860 : 0xfff6c8, 245 - r * 25); // prettier-ignore
    }
  return s;
}
