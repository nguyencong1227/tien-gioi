// Lô ngoại hình mười lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 77-80, mặt 75-78, phụ kiện 59-62, ngoại hình vũ khí 64-67. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-14.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, dangNam } from "./ben-mon.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { chamMat, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const SUNG = [
  ".gg...........gg.",
  "gww...........wwg",
  "www...........www",
  "wwww.........wwww",
  ".wwwww..h..wwwww.",
  "..wwwwwhhhwwwww..",
  "...wwwssssswww...",
  "....hhsssSShh....",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
const KIEM = [
  "........w........",
  ".......www.......",
  "..w....wwS....w..",
  ".www...wwS...www.",
  ".wwS...wwS...wwS.",
  ".wwS..ggggg..wwS.",
  "ggggg..sSs..ggggg",
  ".sSs...sSs...sSs.",
  "..ggggggggggggG..",
  "...hhhhhhhhhhh...",
];
const BANG = [
  ".......www.......",
  "...ww..wwv..ww...",
  "...wwv.wwv.wwv...",
  "ww.wwv.wwv.wwv.ww",
  "wwvwwvvwwvvwwvvww",
  "wwvwwvvwwvvwwvvww",
  ".wvwwvvwwvvwwvvw.",
  "..gggggggggggGG..",
  "..hhhhhhhhhhhhh..",
];
// ba viên cách nhau bằng khe sẫm để ở cỡ thật vẫn đếm được ba
const BANH = [
  "...........sss.k.",
  "..........swssk..",
  "......www.sssss..",
  ".....wwwwwksssS..",
  ".ggg.wwwwwkkSS...",
  "gwggkwwwwv.hhh...",
  "gggggkwwvhhhhh...",
  "ggggGhkkhhhhhhh..",
  ".GGGhhhhhhhhhhh..",
];
export const TOC_LO_15 = {
  // cặp sừng trâu trắng cong ra hai bên rồi vút lên, chót vàng
  77: { ten: "ngưu giác kế", cho: "nam", dai: 1.8, rong: 1.0, mai: "lech", mai_ben: 1.1, ...kieu(SUNG, -0.62) }, // prettier-ignore
  // ba thanh kiếm nhỏ dựng trên đai vàng
  78: { ten: "tam kiếm quan", bop_xa: 0.86, cho: "nam", dai: 1.3, rong: 0.9, mai: "vuot", mai_ben: 0.9, ...kieu(KIEM, -0.66) }, // prettier-ignore
  // vương miện năm mũi băng
  79: { ten: "băng tinh miện", bop_xa: 0.86, cho: "nu", dai: 2.6, rong: 1.0, mai: "ngoi", mai_ben: 1.6, ...kieu(BANG, -0.6) }, // prettier-ignore
  // xiên bánh trôi ba viên cài chéo
  80: { ten: "đoàn tử kế", cho: "nu", dai: 1.4, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(BANH, -0.7) }, // prettier-ignore
};
export const MA_TOC_LO_15 = Object.keys(TOC_LO_15).map(Number);

/** Khuôn mặt 75-78: cùng trường với `MAT_LO_3`. */
export const MAT_LO_15 = {
  75: {
    ten: "kinh ngạc",
    cho: "chung",
    may: [[-4, 3], [-4, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // miệng tròn há to: vành môi đỏ, lòng miệng sẫm
    them(c) {
      const a = Math.min(...c.giua) - (c.ngang ? 2 : 1);
      const w = c.ngang ? 3 : 4;
      for (let j = -1; j <= 2; j++)
        for (let i = 0; i < w; i++) {
          const [u, v] = [i === 0 || i === w - 1, j === -1 || j === 2];
          if (u && v) continue;
          c.cham(a + i, c.my + j, ...(u || v ? [LIP, 1] : [GRIP, 3]));
        }
    },
  },
  76: {
    ten: "bạch tu",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // râu bạc phủ nửa dưới mặt, ria vểnh, môi lộ giữa râu
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = c.day + 1; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const e = Math.max(a - x, x - b, 0);
          // hàng trên cùng chỉ có hai bên má và ria, chừa sống mũi
          if (v < c.my && e < (v < c.my - 1 ? 3 : 1)) continue;
          if (Math.abs(x + 0.5 - c.ox) > c.nua(v)) continue;
          c.cham(x, v, WHITE, v > c.my + 1 ? ((x + v) % 3 ? 1 : 2) : e > 3 ? 1 : 0);
        }
      for (const x of c.giua) c.cham(x, c.my, LIP, 2);
    },
  },
  77: {
    ten: "khóc ròng",
    cho: "chung",
    may: [[-3, 3], [-2, 3], [-1, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // hai dòng lệ chảy như thác từ mắt xuống cằm, miệng mếu trễ hai khoé
    them(c) {
      for (const [x, s] of c.trong)
        for (let v = c.day + 1; v <= c.my + 3; v++)
          for (const i of [1, 2]) c.cham(x + s * i, v, WHITE, i === 1 && v > c.day + 1 ? 0 : 2);
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a - 1; x <= b + 1; x++) {
        const mep = x < a || x > b;
        c.cham(x, c.my + (mep ? 1 : 0), ...(mep ? [LIP, 3] : [GRIP, 3]));
        if (!mep) c.cham(x, c.my + 1, LIP, 1);
      }
    },
  },
  78: {
    ten: "dưỡng nhan",
    cho: "nu",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // đắp mặt nạ dưỡng da: tấm trắng phủ kín mặt, chừa hai lỗ mắt và lỗ miệng, sống mũi hằn bóng
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = -4; v <= c.my + 2; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          if (Math.abs(x + 0.5 - c.ox) > c.nua(v) - 1) continue;
          const mat = v >= 0 && v <= c.day && c.trong.some(([q, s]) => (x - q) * s >= -1 && (x - q) * s <= 3); // prettier-ignore
          if (mat || (v === c.my && x >= a - 1 && x <= b + 1)) continue;
          const bong = v > c.day && v < c.my && x === b;
          c.cham(x, v, WHITE, bong || v === c.my + 2 ? 2 : v < -2 ? 0 : 1);
        }
      for (const x of c.giua) c.cham(x, c.my, LIP, 1);
    },
  },
};
export const MA_MAT_LO_15 = Object.keys(MAT_LO_15).map(Number);

/** Phụ kiện 59-62: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_15 = {
  // rồng con mập bay cạnh đầu, vỗ cánh
  59: {
    ten: "Ấu long tuỳ thân",
    id: "acc_au_long",
    ve({ S, J, k, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      // cánh nâng / cánh hạ
      const THAN = ["..g.g........", "..kgkgk......", ".kmmmmmk.....", "kmmkmmmk.....", "kmmmmmmmk...k", ".kkkwwmmmk.kg", "...kwwmmmnkmk", "...kwwmmnnmk.", "....kwwnnkk..", "....kmkmk...."]; // prettier-ignore
      const LEN = [".....k...", "....ksk..", "..kksSk..", "..ksSSk..", "..ksSk...", "...kk...."]; // prettier-ignore
      const XUONG = ["..kkkkkk.", "..ksssSSk", "...ksSSk.", "....kkk.."];
      const X = canhDau(S, J, k, benBay(J, sau ? -1 : 1), 13);
      const Y = Math.max(5, J.headAnchor.y - 6 * k + (phat > 0.5 ? -1 : 0));
      // mặt rồng luôn quay về phía người
      const lat = X + 6 < J.headAnchor.x;
      const g = (h) => (lat ? h.map((r) => [...r].reverse().join("")) : h);
      dong(cham, S, g(THAN), B, X, Y, 300);
      const canh = phat > 0 ? LEN : XUONG;
      dong(cham, S, g(canh), B, lat ? X - 1 : X + 5, Y + (phat > 0 ? 0 : 4), 301);
      return 0;
    },
  },
  // vòng lửa quanh chân
  60: {
    ten: "Hoả hoàn hộ túc",
    id: "acc_hoa_hoan",
    ve({ S, J, k, hong, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const CAO = ["..m...", "..mm..", ".mmm..", ".msmm.", "mssmmn", "msgsmn", "mggsnn", ".mgsn."]; // prettier-ignore
      const THAP = ["...m..", "..mm..", ".mmmm.", "mmssmn", "msggsn", ".msgn."];
      const rx = Math.min(15 * k, S.W / 2 - 5);
      const cx = Math.max(rx + 4, Math.min(S.W - rx - 4, hong.x));
      const cy = S.ground - 5 * k;
      // ba ngọn trước, hai ngọn sau đặt xen kẽ để không ngọn nào chồng lên ngọn nào
      for (const [i, goc] of [20, 90, 160, 233, 307].entries()) {
        const g = (goc * Math.PI) / 180;
        const [a, b] = [Math.cos(g), Math.sin(g)];
        const h = (i % 2 === 0) === phat > 0 ? CAO : THAP;
        const [x, y] = [cx + a * rx, cy + b * 2.6 * k];
        // nằm gục thì ngọn nào rơi vào mặt sẽ ẩn đi
        if (chamMat(S, J, x, y - h.length / 2, h.length / 2 + 1)) continue;
        dong(cham, S, h, B, x - 3, y - h.length + 1, b > 0 ? 300 + i : 40);
      }
      return 0;
    },
  },
  // rương báu có hai chân chạy theo, nắp hé lộ vàng
  61: {
    ten: "Bảo rương tuỳ thân",
    id: "acc_bao_ruong",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], N: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3] }; // prettier-ignore
      const NAP = ["..kkkkkkkkk..", ".kmgmmmmmgnk.", "kmmgmmmmmgnnk", "kmmgmmmmmgnnk", "kggggggggGGGk"]; // prettier-ignore
      const VANG = ["kgwgggwggggGk"];
      const THUNG = ["kkkkkkkkkkkkk", "kmmgmgggmgnnk", "kmmgmgkgmgnnk", "kmmgmmgmmgnNk", "knngnnnnngNNk", ".kkkkkkkkkkk."]; // prettier-ignore
      const THUNG_SAU = THUNG.map((h, i) => (i ? h.replace(/gggm|gkgm|mgmm/, "mmmm") : h));
      const nam = dangNam(J, hong, k);
      const x = ngang || nam ? hong.x - 14 * k - 6.5 : hong.x + (sau ? 1 : -1) * 15 * k - 6.5;
      const X = Math.max(2, Math.min(S.W - 15, x));
      const mo = phat > 0;
      const chan = S.ground - 3;
      const thung = sau ? THUNG_SAU : THUNG;
      const Y = chan - thung.length;
      dong(cham, S, mo ? [".kssk..kssk..", ".kkkk..kkkk.."] : ["..kssk..kssk.", "..kkkk..kkkk."], B, X, chan, 300); // prettier-ignore
      dong(cham, S, thung, B, X, Y, 301);
      if (mo && !sau) dong(cham, S, VANG, B, X, Y - 1, 301);
      dong(cham, S, NAP, B, X, Y - NAP.length - (mo && !sau ? 1 : 0), 302);
      return 0;
    },
  },
  // chùm ba bong bóng buộc dây sau vai
  62: {
    ten: "Khí cầu tam sắc",
    id: "acc_khi_cau",
    ve({ S, J, k, vai, hong, sau, phat, cham }) {
      const B = { k: [GRIP, 3], m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0], b: [GRIP, 1] }; // prettier-ignore
      const BONG = ["..kkk..", ".kmmmk.", "kmwmmnk", "kmwmmnk", "kmmmmnk", ".kmnnk.", "..knk.."];
      const mau = (h, a, b) => h.map((r) => r.replaceAll("m", a).replaceAll("n", b));
      const X = canhDau(S, J, k, benBay(J, sau ? -1 : 1), 13);
      const s = X + 6.5 < J.headAnchor.x ? -1 : 1;
      const Y = Math.max(3, J.headAnchor.y - 14 * k + (phat > 0 ? -1 : 0));
      const [gx, gy] = [lerp(vai.x, hong.x, 0.4) + s * 5 * k, lerp(vai.y, hong.y, 0.4)];
      const d = 300;
      for (const [i, [x, y, a, b]] of [
        [3, 0, "m", "n"],
        [0, 6, "g", "G"],
        [6, 6, "s", "S"],
      ].entries()) {
        const [bx, by] = [X + 3.5 + x, Y + y + 7];
        // dây thả từ cuống bóng về một chỗ sau vai
        for (let q = Math.round(by); q <= gy; q++)
          dong(cham, S, ["b"], B, Math.floor(lerp(bx, gx, (q - by) / (gy - by))), q, sau ? 90 : 40);
        dong(cham, S, mau(BONG, a, b), B, X + x, Y + y, d + i);
      }
      return 0;
    },
  },
};
export const PHU_KIEN_15_MAU = {
  59: [0x68c878, 0xf0a048],
  60: [0xf07030, 0xf8b840],
  61: [0xa8683c, 0xd88850],
  62: [0xf06078, 0x58a8f0],
};
export const MA_PHU_KIEN_15 = Object.keys(PHU_KIEN_15);

/** Ngoại hình vũ khí 64-67: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_15 = {
  // búa gỗ lớn: đầu vuông nằm ngang ngọn cán, hai đai sắt
  64: {
    ten: "Cự mộc chuỳ",
    id: "ws_moc_chuy",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const b = Math.abs(s);
      const a = t - (dai - 8);
      if (a > 0 && t < dai && b < 6.6) {
        if (b > 3.8 && b < 5.4) return [SUB, s < 0 ? 0 : 1];
        return [MAIN, a > 6 ? 0 : a < 2 ? 2 : 1];
      }
      return b < 1.5 && a <= 0 ? [GRIP, s < 0 ? 1 : 2] : null;
    },
  },
  // cà rốt: lá xoè phía tay, củ thon về mũi
  65: {
    ten: "Hồng la bặc",
    id: "ws_ca_rot",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = (t - dai * 0.22) / (dai * 0.78);
      const b = Math.abs(s);
      if (u < 0) {
        // ba cọng lá toả ra từ cuống củ
        const w = -u * 9;
        if (b < 1.2 || (Math.abs(b - w) < 1.3 && u > -0.4)) return [SUB, s < 0 ? 0 : 1];
        return null;
      }
      const w = 4.2 * (1 - u) ** 0.7 * Math.min(1, 0.72 + u * 3) + 0.3;
      if (b > w || u > 1) return null;
      if (Math.floor(t) % 4 === 0 && s < w * 0.1 && s > -w * 0.7) return [MAIN, 3];
      return [MAIN, s < -w * 0.2 ? 0 : s < w * 0.5 ? 1 : 2];
    },
  },
  // trống bỏi: mặt trống tròn viền đỏ, hai hạt gõ treo hai bên
  66: {
    ten: "Trống bỏi",
    id: "ws_trong_boi",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const r = 5.6;
      const [a, b] = [t - (dai - r), Math.abs(s)];
      const e = Math.hypot(a, s);
      // hai chấm đỏ xoay quanh tâm mặt trống
      if (Math.min(Math.hypot(a - 1.3, s - 1), Math.hypot(a + 1.3, s + 1)) < 1.35) return [MAIN, 1];
      if (e < r - 1.6) return [WHITE, s < 1 ? 0 : 1];
      if (e < r) return [MAIN, s < 0 ? 0 : 1];
      // hạt gõ
      if (Math.hypot(a, b - 7) < 1.7) return [GOLD, s < 0 ? 0 : 1];
      return b < 1.4 && a < 0 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // kẹo bông: cuộn mây tròn trên que
  67: {
    ten: "Vân đường",
    id: "ws_keo_bong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const f = dai - 1;
      // sáu múi mây; múi nào gần nhất thì tô theo múi đó
      const M = [[f - 7.6, -2.6, 3], [f - 7.4, 2.6, 2.9], [f - 4.4, -3.4, 3.2], [f - 4.2, 3.4, 3.1], [f - 2.4, 0, 3.2], [f - 5, 0, 2.4]]; // prettier-ignore
      let tot = null;
      for (const [i, [a, b, r]] of M.entries()) {
        const e = Math.hypot(t - a, s - b) / r;
        if (e < 1 && (!tot || e < tot[0])) tot = [e, i, s - b];
      }
      if (tot) return tot[0] > 0.72 && tot[2] > 0 ? [SUB, 0] : [MAIN, tot[2] < -0.6 ? 0 : 1];
      // que tre nâu: que trắng lộ giữa tay và bông trông như khe hở
      return Math.abs(s) < 1.2 && t < f - 7 ? [GRIP, s < 0 ? 1 : 2] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_15_MAU = {
  64: [0xc08850, 0x6c7890],
  65: [0xf08030, 0x58b050],
  66: [0xd84038, 0xb07840],
  67: [0xf8b0d0, 0xe880b0],
};
export const MA_KIEM_LO_15 = Object.keys(KIEM_LO_15);
