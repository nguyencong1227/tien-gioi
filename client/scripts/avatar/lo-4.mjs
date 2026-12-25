// Lô ngoại hình bốn (QUYET_DINH_M3 mục 100.3, #2830): kiểu tóc 27-32, mặt 25-30, phụ kiện 15-18, ngoại hình vũ khí 14-19. Đã duyệt 25/12, nằm trong gói game.
// Cùng dạng bảng và bút vẽ với `lo-3.mjs` / `phu-kien-3.mjs`; món nào người dùng tick thì mới nối vào gói.
import { hai, hoa, tua, vong } from "./dau-moi.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { cham, khoen } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_4 = {
  // hai bên cạo sát, sống tóc dựng cao giữa đầu, đuôi tết nhỏ sau gáy
  27: {
    ten: "chiến mào",
    cho: "nam",
    dai: 0.35,
    rong: 0.8,
    mai: "vuot",
    mai_ben: 0.05,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        tua(k, [[-26, 0.5], [-13, 0.72], [0, 0.85], [13, 0.72], [26, 0.5]], 1.8); // prettier-ignore
        // sống tóc: dải sáng giữa hai khe tối chạy dọc sau đầu
        for (let v = -Math.round(k.R * 0.95); v < k.R * 0.3; v++) for (const [i, t] of [[-3, 3], [-2, 0], [-1, du(v, 3) ? 0 : 1], [0, 1], [1, 2], [2, 3]]) cham(k, 0, 0, HAIR, t, 2.2, i, v); // prettier-ignore
        k.lon([[0, 0.1, 0.28], [l * 0.5, 0.9, 0.26], [l, 1.8, 0.1]], 2.4, { tet: true }); // prettier-ignore
        khoen(k, l * 0.6, 1.1, SUB, 3, 1, 2);
      } else if (dir === "right") {
        tua(k, [[-88, 0.5], [-62, 0.66]], 1); // prettier-ignore
        k.lon([[-0.85, 0.3, 0.26], [-1.05 - l * 0.4, 1, 0.24], [-1.05 - l, 1.75, 0.09]], 1.5, { tet: true }); // prettier-ignore
      }
    },
    truoc(k, dir) {
      if (dir === "down") tua(k, [[-30, 0.5], [30, 0.5], [-15, 0.7], [15, 0.7], [0, 0.88]], 3); // prettier-ignore
      else tua(k, [[-58, 0.7], [-34, 0.8], [-10, 0.78], [14, 0.62]], 3); // prettier-ignore
    },
  },
  // tóc dài xoã, hai bím nhỏ trước tai đeo khoen đồng
  28: {
    ten: "trường phát khoen đồng",
    cho: "nam",
    dai: 2.5,
    rong: 0.95,
    mai: "lech",
    mai_ben: 0.8,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hai((s) => k.lon([[s * 0.35, -0.5, 0.2], [s * 0.45, 0.6, 0.22], [s * 0.4, 1.7, 0.12]], 2, { tet: true })); // prettier-ignore
      if (dir === "up") hai((s) => { for (const v of [0.7, 1.15, 1.6]) for (const i of [-1, 0]) cham(k, s * 0.42, v, GOLD, i ? 1 : 2, 3, i); }); // prettier-ignore
    },
    truoc(k, dir) {
      const bim = (u) => {
        k.lon([[u, 0.1, 0.18], [u * 1.03, 1.1, 0.22], [u * 0.98, 2, 0.12]], 3.4, { tet: true }); // prettier-ignore
        for (const v of [0.75, 1.5]) khoen(k, u, v, GOLD, 4, 1, 2);
      };
      if (dir === "down") hai((s) => bim(s * 1.02));
      else bim(-0.35);
    },
  },
  // tóc ngắn xoăn từng lọn tròn như mây
  29: {
    ten: "vân quyển ngắn",
    cho: "nam",
    dai: 0.75,
    rong: 1,
    mai: "ngoi",
    mai_ben: 0.35,
    bui: null,
    sau(k, dir) {
      if (dir === "up") for (const [u, v] of [[-0.75, -0.6], [0.75, -0.6], [0, -1], [-0.4, -0.1], [0.45, -0.1], [-0.9, 0.2], [0.9, 0.2], [0, 0.5], [-0.55, 0.75], [0.55, 0.75]]) k.bau(u, v, 0.42, 0.38, 2); // prettier-ignore
      else if (dir === "right") for (const [u, v] of [[-1, -0.35], [-1.08, 0.2], [-0.85, 0.75]]) k.bau(u, v, 0.42, 0.38, 1); // prettier-ignore
      else hai((s) => [[1.05, 0], [0.98, 0.55]].forEach(([u, v]) => k.bau(s * u, v, 0.36, 0.36, 1))); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down") for (const [u, v] of [[-0.95, -0.55], [0.95, -0.55], [-0.6, -1], [0.62, -1], [0, -1.18]]) k.bau(u, v, 0.42, 0.36, 3); // prettier-ignore
      else for (const [u, v] of [[-0.85, -0.8], [-0.3, -1.12], [0.32, -1.05], [0.72, -0.72]]) k.bau(u, v, 0.42, 0.36, 3); // prettier-ignore
    },
  },
  // ba vòng tóc dựng xoè trên đỉnh, chân cài hoa và trâm vàng
  30: {
    ten: "tam hoàn vọng tiên",
    cho: "nu",
    dai: 1.7,
    rong: 0.6,
    mai: "ngoi",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir) {
      if (dir === "up") tamHoan(k, 0, 2);
    },
    truoc(k, dir) {
      tamHoan(k, dir === "down" ? 0 : -0.3, 2, dir === "right");
    },
  },
  // hai vòng bím cuộn bên tai buộc nơ, tua lụa buông
  31: {
    ten: "song hoàn bên tai",
    cho: "nu",
    dai: 0.95,
    rong: 0.75,
    mai: "thua",
    mai_ben: 0.4,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hai((s) => vongTai(k, s * 0.98, s, 2));
    },
    truoc(k, dir, sway = 0) {
      if (dir === "down") hai((s) => vongTai(k, s * 1.12, s, 3));
      else vongTai(k, -0.55, -1, 3, sway);
    },
  },
  // bím tết quấn ngang đỉnh đầu như vương miện cài hoa trắng nhỏ, tóc gợn dài
  32: {
    ten: "bím vương miện",
    cho: "nu",
    dai: 2.6,
    rong: 1.05,
    mai: "ngoi",
    mai_ben: 1.3,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        bimQuan(k, 2);
        hai((s) => k.lon([[s * 0.55, 0.4, 0.4], [s * 0.85, 1.2, 0.3], [s * 0.5 + l, 2.1, 0.34], [s * 0.75 + l, 2.7, 0.1]], 1.5)); // prettier-ignore
      } else if (dir === "right") k.lon([[-0.8, 0.4, 0.4], [-1.15, 1.2, 0.34], [-0.85 - l, 2, 0.32], [-1.1 - l, 2.7, 0.1]], 1); // prettier-ignore
    },
    truoc(k, dir) {
      bimQuan(k, 3, dir === "right");
    },
  },
};
/** Ba vòng tóc xoè trên đỉnh đầu, hoa ở chân vòng giữa. */
function tamHoan(k, u, d, ngang = false) {
  const x = ngang ? 0.5 : 0.8;
  hai((s) => vong(k, u + s * x, -1.22, 0.44, 0.5, d));
  vong(k, u, -1.42, 0.52, 0.56, d + 0.5);
  hoa(k, u, -0.92, d + 2);
  hai((s) => { for (const i of [2, 3, 4]) cham(k, u, -0.92, GOLD, i - 2, d + 1, s * i - (s > 0 ? 1 : 0), 0); }); // prettier-ignore
}
/** Vòng bím bên tai: vòng rỗng, nơ màu phụ ở trên, hai tua buông. */
function vongTai(k, u, s, d) {
  vong(k, u, 0.35, 0.44, 0.62, d);
  for (const [i, j, t] of [[-2, -1, 0], [-2, 0, 1], [-1, 0, 0], [0, 0, 2], [1, 0, 1], [1, -1, 0], [-1, 1, 2], [0, 1, 1]]) cham(k, u, -0.32, SUB, t, d + 1, i, j); // prettier-ignore
  for (const i of [-1, 0]) for (let j = 2; j < Math.round(k.R * 1.5) + (i ? 0 : 1); j++) cham(k, u, 0.55, SUB, i ? 0 : 1, d + 0.5, i, j); // prettier-ignore
}
/** Bím tết vắt ngang đỉnh đầu: mắt bím sáng tối xen kẽ, ba bông trắng. */
function bimQuan(k, d, ngang = false) {
  const n = Math.round(k.R * 0.98);
  for (let i = -n; i < n; i++) {
    const cong = Math.round(((i + 0.5) / n) ** 2 * k.R * 0.42);
    for (let j = -1; j <= 1; j++) cham(k, 0, -0.86, HAIR, j === -1 ? 0 : du(i + j, 3) === 0 ? 3 : j === 1 ? 2 : du(i, 3) === 1 ? 0 : 1, d, i, cong + j); // prettier-ignore
  }
  for (const u of ngang ? [-0.4, 0.35] : [-0.62, 0, 0.62]) {
    const j = Math.round(u * u * k.R * 0.42);
    for (const [a, b, t] of [[-1, 0, 0], [1, 0, 1], [0, -1, 0], [0, 1, 1]]) cham(k, u, -0.86, WHITE, t, d + 1, a, j + b); // prettier-ignore
    cham(k, u, -0.86, GOLD, 0, d + 1.1, 0, j);
  }
}
export const MA_TOC_LO_4 = Object.keys(TOC_LO_4).map(Number);

const THUONG = [null, [-2, 2], [-2, 2]];
/** Khuôn mặt 25-30: cùng trường với `MAT_LO_3`. */
export const MAT_LO_4 = {
  25: {
    ten: "liên ấn kim trang",
    cho: "nu",
    may: [null, [-3, 2], [-3, 1]],
    duoi: -1,
    mo: 1,
    mi_day: true,
    moi: [[0, 0, 1]],
    // ấn sen vàng giữa mày, vệt nhũ vàng dưới đuôi mắt, má ửng
    ma_hong: true,
    them(c) {
      for (const [n, x] of c.giua.entries()) {
        c.cham(x, -3, GOLD, 0);
        c.cham(x, -2, GOLD, 1);
        if (!c.ngang) c.cham(x + (n ? 1 : -1), -2, GOLD, 2);
      }
      for (const [x, s] of c.trong) for (const i of [1, 2]) c.cham(x + s * i, c.day + 1, GOLD, i - 1); // prettier-ignore
    },
  },
  26: {
    ten: "tuồng diện",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-4, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1], [1, 0, 2]], // prettier-ignore
    // mặt vẽ tuồng: má trắng, vệt đỏ xếch qua đuôi mắt và dọc sống mũi
    them(c) {
      for (const [x, s] of c.trong) {
        for (let y = c.day + 1; y < c.my + 1; y++) for (let i = -1; i < 4; i++) c.cham(x + s * i, y, WHITE, i > 1 ? 1 : 0); // prettier-ignore
        for (const [i, y] of [[2, 1], [3, 0], [3, -1], [2, c.day + 1], [3, c.day]]) c.cham(x + s * i, y, LIP, 1); // prettier-ignore
      }
      for (const x of c.giua) for (const y of [-3, -2, -1]) c.cham(x, y, LIP, y + 3);
    },
  },
  27: {
    ten: "kính lưu ly",
    cho: "chung",
    may: THUONG.map((m) => m && [m[0] - 1, m[1]]),
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1], [1, 0, 2]], // prettier-ignore
    // kính gọng vàng tròn, cầu kính ngang sống mũi
    them(c) {
      for (const [x, s] of c.trong) {
        const [t, d] = [-1, c.day + 1];
        for (const i of [0, 1]) for (const y of [t, d]) c.cham(x + s * i, y, GOLD, y === t ? 0 : 1);
        for (let y = t + 1; y < d; y++) for (const i of [-1, 2]) c.cham(x + s * i, y, GOLD, i < 0 ? 0 : 2); // prettier-ignore
      }
      if (!c.ngang) for (const x of c.giua) c.cham(x, 0, GOLD, 1);
    },
  },
  28: {
    ten: "hồng cân che mặt",
    cho: "chung",
    may: [[-2, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [],
    // khăn đỏ che từ sống mũi xuống cằm, nếp gấp chéo
    them(c) {
      const y0 = c.day + 1;
      for (let y = y0; c.nua(y) > 1.5; y++) {
        const n = c.nua(y) - 0.4;
        const [a, b] = c.ngang ? [0, n / 1.12] : [-n, n];
        for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++)
          c.cham(c.ox + i, y, LIP, y === y0 ? 0 : du(i - y, 4) === 0 ? 3 : 2);
      }
    },
  },
  29: {
    ten: "tuý tiên",
    cho: "nam",
    may: [null, [-2, 2], [-1, 2]],
    duoi: null,
    mo: 0,
    moi: [[0, 0, 1], [1, -1, 2]], // prettier-ignore
    // má và chóp mũi đỏ vì rượu, mắt lim dim, cười ngà ngà
    them(c) {
      for (const [x, s] of c.trong) for (const [i, y, t] of [[1, 1, 0], [2, 1, 1], [3, 1, 0]]) c.cham(x + s * i, c.day + y, LIP, t); // prettier-ignore
      for (const x of c.giua) c.cham(x, c.day + (c.ngang ? 1 : 0), LIP, 0); // nhìn ngang mũi sát mắt: hạ một hàng
    },
  },
  30: {
    ten: "miêu tiếu",
    cho: "nu",
    may: [null, [-3, 2], [-2, 1]],
    duoi: -1,
    mo: 2,
    moi: [[0, -1, 2], [1, 0, 2], [2, -1, 2]], // prettier-ignore
    // hai vệt ria mỗi bên, chóp mũi hồng, miệng cong hình mèo
    them(c) {
      for (const [x, s] of c.trong)
        for (const [i, y] of c.day > 1 ? [[1, 1], [2, 1], [1, 3], [2, 3]] : [[2, 0], [3, 0], [1, 2]]) c.cham(x + s * i, c.day + y, HAIR, 3); // prettier-ignore
      for (const x of c.giua) c.cham(x, c.my - 2, LIP, 1);
    },
  },
};
export const MA_MAT_LO_4 = Object.keys(MAT_LO_4).map(Number);

/** Phụ kiện 15-18: `ve(c)` như `PHU_KIEN_3`. */
export const PHU_KIEN_4 = {
  // chiếc dù giấy xoè nghiêng sau vai, nan toả từ tâm, hai vòng hoa văn
  15: {
    ten: "Tán hoa sau vai",
    id: "acc_tan_hoa",
    ve({ L, S, J, k, ngang, sau, truoc, khoetThan, khoetTay }) {
      const { x: ax, y: ay } = J.headAnchor;
      const s = truoc ? 1 : -1;
      const r = Math.min(13 * k, S.W * 0.31);
      const cx = Math.max(r + 2, Math.min(S.W - r - 2, ax + s * (ngang ? 7 : 6) * k));
      const cy = Math.max(r + 2, Math.min(S.ground - r, ay + 2 * k));
      for (let y = Math.floor(cy - r); y <= cy + r; y++)
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          const [p, q] = [x + 0.5 - cx, y + 0.5 - cy];
          const e = Math.hypot(p, q) / r;
          if (e > 1) continue;
          const nan = du((Math.atan2(q, p) / Math.PI) * 5 + 0.5, 1);
          const vongHoa = (e > 0.86 && e < 0.97) || (e > 0.42 && e < 0.54);
          const ramp = e < 0.13 ? GOLD : vongHoa ? SUB : nan < 0.16 && e > 0.2 ? WHITE : MAIN;
          L.put(x, y, ramp, p + q < -r * 0.5 ? 0 : p + q > r * 0.6 ? 2 : 1, 71, sau ? 80 : 40);
        }
      if (sau) khoetTay(1 * k);
      else khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // ba cánh bướm sáng bay quanh người, cánh khép mở theo nhịp
  16: {
    ten: "Linh điệp vờn quanh",
    id: "acc_linh_diep",
    ve({ S, J, k, vai, hong, phat, ngang, sau, cham }) {
      const mo = phat > 0.3 ? 1 : 0;
      const s = sau ? -1 : 1;
      const cho = [[-13, vai.y - 1 * k, 0], [14, hong.y - 3 * k, 1], [ngang ? -14 : 12, J.headAnchor.y - 4 * k, 1]]; // prettier-ignore
      const HINH = [["##...##", "#o#k#o#", "##oko##", ".##k##.", "#o#k#o#", ".#...#."], ["..##...", ".#o#k..", ".##ok..", "..##k..", ".#o#k..", "..#...."]]; // prettier-ignore
      cho.forEach(([dx, y, c], n) => {
        const x0 = Math.round(Math.max(3, Math.min(S.W - 9, vai.x + s * dx * k - 3)));
        const y0 = Math.round(Math.max(2, Math.min(S.ground - 8, y - 1 + (n & 1 ? phat : -phat))));
        HINH[mo ^ (n & 1)].forEach((h, j) => [...h].forEach((q, i) => {
          if (q !== ".") cham(x0 + i, y0 + j, q === "k" ? GRIP : c ? SUB : MAIN, q === "#" ? 0 : q === "o" ? 1 : 2, 300); // prettier-ignore
        })); // prettier-ignore
      });
      return 0;
    },
  },
  // hộp kiếm gỗ sơn sau lưng, ba chuôi kiếm nhô trên vai, đai chéo ngực
  17: {
    ten: "Kiếm hạp",
    id: "acc_kiem_hap",
    ve({ L, S, J, k, vai, hong, G, ngang, sau, truoc, nguc, kep, khoetThan, khoetTay, cham }) {
      const s = truoc ? 1 : -1;
      const d = sau ? 80 : 40;
      const x0 = vai.x - (ngang ? G.chestD + 2.4 * k : 0);
      const nghieng = ngang ? 0 : 5.5 * k * s;
      const p = (t, m = 0) => kep({ x: x0 + lerp(nghieng, -nghieng * 0.8, t) + m, y: lerp(vai.y - 4 * k, hong.y + 7 * k, t) }, 1.5 * k); // prettier-ignore
      const r = (ngang ? 2.4 : 4.6) * k;
      // chuôi trước, hộp phủ lên chân chuôi
      for (const m of ngang ? [-1, 1.4] : [-4, 0, 4]) {
        const a = p(0, m * k);
        const b = kep({ x: a.x + nghieng * 0.45, y: a.y - (8 - Math.abs(m) * 0.5) * k }, 1.2 * k);
        L.capsule({ ...a, d: d - 2 }, { ...b, d: d - 2 }, 1.4 * k, 1.4 * k, SUB, 77);
        L.capsule({ ...b, d: d - 1 }, { ...b, d: d - 1 }, 2 * k, 2 * k, GOLD, 76);
      }
      for (const m of ngang ? [0] : [-2.2, 0, 2.2]) L.capsule({ ...p(0.02, m * k), d }, { ...p(0.96, m * k), d }, r * 0.55, r * 0.5, MAIN, 71); // prettier-ignore
      for (const t of [0.12, 0.5, 0.88]) L.capsule({ ...p(t, -r * 0.7), d: d + 1 }, { ...p(t, r * 0.7), d: d + 1 }, 0.7, 0.7, t === 0.5 ? SUB : GOLD, 72); // prettier-ignore
      if (truoc) {
        khoetThan(0.4 * k);
        const n = Math.round(hong.y - vai.y);
        const { x: ax, y: ay } = J.headAnchor;
        for (let i = 1; i < n; i++) {
          const x = Math.round(lerp(nguc.x + G.shHW * 0.55, nguc.x - G.shHW * 0.6, i / n) - 0.5);
          if (Math.hypot(x + 0.5 - ax, vai.y + i - ay) > S.headR + 0.5) cham(x, vai.y + i, i === n >> 1 ? GOLD : GRIP, i % 3 ? 1 : 2, 300); // prettier-ignore
        }
      } else khoetTay(1 * k);
      return sau ? 60 : 260;
    },
  },
  // chim nhỏ đậu trên vai không cầm kiếm, đuôi dài, nghiêng đầu theo nhịp
  18: {
    ten: "Linh tước đậu vai",
    id: "acc_linh_tuoc",
    ve({ S, J, k, vai, G, phat, ngang, truoc, cham }) {
      const s = truoc ? 1 : -1;
      const x0 = Math.round(vai.x + (ngang ? -G.chestD - 1.5 * k : s * (G.shHW + 1.2 * k)));
      const y0 = Math.round(vai.y - 1);
      const gat = phat > 0.5 ? 1 : 0;
      // [cột ra ngoài, hàng lên, dải, sắc]
      const CHIM = [
        [-1, 5, SUB, 0], [0, 5, MAIN, 0], [1, 5, MAIN, 0], [-1, 4, GOLD, 1], [0, 4, GRIP, 3], [1, 4, MAIN, 0], [2, 4, MAIN, 1],
        [0, 3, WHITE, 0], [1, 3, MAIN, 0], [2, 3, MAIN, 1], [0, 2, WHITE, 0], [1, 2, WHITE, 1], [2, 2, MAIN, 1], [3, 2, MAIN, 2],
        [0, 1, WHITE, 1], [1, 1, MAIN, 2], [2, 1, MAIN, 2], [3, 1, SUB, 1], [4, 0, SUB, 1], [4, -1, SUB, 0], [5, -2, SUB, 1], [5, -3, SUB, 2], [1, 0, GOLD, 2],
      ]; // prettier-ignore
      for (const [i, j, r, t] of CHIM) {
        const x = x0 + s * i;
        const y = y0 - j + (j > 3 ? gat : 0);
        const { x: ax, y: ay } = J.headAnchor;
        if (x < 2 || x > S.W - 3 || y < 2 || y > S.ground - 3) continue;
        if (Math.hypot(x + 0.5 - ax, y + 0.5 - ay) > S.headR * 0.62) cham(x, y, r, t, 300);
      }
      return 0;
    },
  },
};
export const PHU_KIEN_4_MAU = {
  15: [0xe86a5c, 0xf6d9a0],
  16: [0x7fd6f2, 0xf2a6dc],
  17: [0x5a2f2a, 0xc23a3a],
  18: [0x4f9fd8, 0xf0c04c],
};
export const MA_PHU_KIEN_4 = Object.keys(PHU_KIEN_4);

/** Ngoại hình vũ khí 14-19: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_4 = {
  // bút lớn: cán sơn, khoen vàng, ngòi lông trắng chấm mực
  14: {
    ten: "Phán quan bút",
    id: "ws_phan_quan",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.52) return a < 1.6 ? [MAIN, null] : null;
      if (v < 0.62) return a < 2.4 ? [GOLD, null] : null;
      const t = (v - 0.62) / 0.38;
      const w = t < 0.35 ? lerp(2, 3.1, t / 0.35) : 3.1 * Math.sqrt(1 - (t - 0.35) / 0.65) + 0.5;
      return a < w ? (t > 0.5 ? [SUB, 3] : [WHITE, t > 0.4 && s > 0 ? 1 : 0]) : null;
    },
  },
  // vòng lưỡi răng cưa, tay nắm bắt ngang lòng vòng
  15: {
    ten: "Nhật nguyệt luân",
    id: "ws_nhat_nguyet",
    chan: "khong",
    mau_chan: SUB,
    hinh({ t, s, dai }) {
      const r = dai * 0.5;
      const e = Math.hypot(t - r, s);
      const g = Math.atan2(s, t - r);
      const rang = du((g / Math.PI) * 4 + 0.5, 1);
      if (e > r - 1.4 + 1.6 * (1 - Math.abs(rang - 0.5) * 2) && !(Math.abs(s) < 0.8 && t > r)) return null; // prettier-ignore
      if (e > r) return null;
      if (e > r * 0.46) return [MAIN, e < r * 0.6 ? 2 : null];
      return Math.abs(s) < 1.4 ? [SUB, null] : null;
    },
  },
  // ô gập: vải xếp nếp phình giữa, đầu sắt nhọn
  16: {
    ten: "Thiên la tán",
    id: "ws_thien_la",
    chan: "ngan",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      if (v > 0.86) return Math.abs(s) < 1.7 * (1 - (v - 0.86) / 0.2) ? [GOLD, null] : null;
      const w = v < 0.3 ? lerp(1.9, 3.7, v / 0.3) : lerp(3.7, 1.7, (v - 0.3) / 0.56);
      if (Math.abs(s) > w) return null;
      if (v > 0.24 && v < 0.33) return [SUB, 1];
      const nep = s / w;
      return Math.abs(Math.abs(nep) - 0.45) < 0.16 ? [SUB, 2] : [MAIN, nep < 0 ? 0 : 1];
    },
  },
  // roi hình rắn uốn khúc, đầu rắn há, mắt vàng
  17: {
    ten: "Linh xà tiên",
    id: "ws_linh_xa",
    chan: "khong",
    mau_chan: GRIP,
    hinh({ t, s, v, dai }) {
      const giua = Math.sin(v * 9.5) * 2.2 * (v > 0.78 ? (1 - v) / 0.22 : 1);
      const e = s - giua;
      const w = v > 0.78 ? 3 * Math.sqrt(Math.max(0.12, 1 - ((v - 0.88) / 0.13) ** 2)) : 2.3;
      if (Math.abs(e) > w) return null;
      if (Math.abs(t - dai * 0.86) < 0.8 && Math.abs(e) > 0.9 && Math.abs(e) < 2.1)
        return [GOLD, 0];
      return du(t, 3) < 1 ? [SUB, 1] : [MAIN, e < 0 ? 0 : 1];
    },
  },
  // chuỳ cán ngắn, đầu tròn gai nhọn
  18: {
    ten: "Lang nha chuỳ",
    id: "ws_lang_nha",
    chan: "dia",
    mau_chan: GOLD,
    hinh({ t, s, dai }) {
      const c = dai * 0.68;
      const e = Math.hypot((t - c) * 0.86, s);
      const g = Math.atan2(s, t - c);
      const gai = Math.abs(du((g / Math.PI) * 4 + 0.5, 1) - 0.5) * 2;
      if (e < 3) return [MAIN, s + (t - c) * 0.4 < -0.6 ? 0 : e > 2.2 ? 2 : 1];
      if (e < 4.7 - gai * 2.4 && t < dai) return [WHITE, 0];
      return t < c && Math.abs(s) < 1.4 ? [GRIP, null] : null;
    },
  },
  // liềm lớn: cán dài, lưỡi cong quặp về phía chuôi
  19: {
    ten: "Câu hồn liêm",
    id: "ws_cau_hon",
    chan: "khong",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ t, s, dai }) {
      // lưỡi: khoảng giữa hai cung tròn lệch tâm, chỉ ở một bên cán
      const a = Math.hypot(t - dai * 0.42, s - 0.4);
      const b = Math.hypot(t - dai * 0.24, s - 0.6);
      if (s > 0.6 && a < dai * 0.585 && b > dai * 0.545 && t > dai * 0.28) return [b < dai * 0.6 ? WHITE : MAIN, b < dai * 0.6 ? 0 : null]; // prettier-ignore
      if (Math.abs(s) < 1.3) return t > dai * 0.78 && t < dai * 0.9 ? [GOLD, null] : t < dai * 0.98 ? [SUB, null] : null; // prettier-ignore
      return s < 0 && s > -3 && Math.abs(t - dai * 0.84) < 1.6 + s * 0.4 ? [MAIN, 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_4_MAU = {
  14: [0x9c2f2f, 0x2a2a38],
  15: [0xf0c65a, 0x4a6ac0],
  16: [0xd2566e, 0x6a2440],
  17: [0x58b06a, 0x2a5a3c],
  18: [0x6c7486, 0x9a3030],
  19: [0x8fa3c8, 0x3a2c4a],
};
export const MA_KIEM_LO_4 = Object.keys(KIEM_LO_4);
