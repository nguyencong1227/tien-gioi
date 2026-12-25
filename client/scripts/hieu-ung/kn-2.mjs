// KHOẢNH KHẮC CỦA NHÂN VẬT, lô 2 (#2895): đi vào / bước ra khỏi cổng, nhặt đồ hiếm (tím, cam), nhận / trả nhiệm vụ. Bảng thẻ ở `kn.mjs`.
import { Man, bam, cong, cung, doi, em, mang, net } from "./but.mjs";
import { sauLung } from "./kn-but.mjs";

const { PI, abs, cos, floor, hypot, max, sin } = Math;
const TAU = PI * 2;
const CONG = { trang: 0xffffff, sang: 0xc8dcff, vua: 0x7090f0, toi: 0x3038a0 };
const TIM = { trang: 0xf8e8ff, sang: 0xd098ff, vua: 0x9040d8, toi: 0x401870, vien: 0x1c0830 };
const CAM = { trang: 0xfffbe0, sang: 0xffd070, vua: 0xf08820, toi: 0x984008, vien: 0x401804 };
const GIAY = { sang: 0xfff4d8, vua: 0xe8d0a0, toi: 0xb89058, vien: 0x4c3018, muc: 0x584838 };
const SON = { sang: 0xff8868, vua: 0xd83828, toi: 0x901818 };

/** KN-07 Đi vào cổng: tơ sáng dệt thành kén quanh người, khép thành khe đứng rồi chụm một điểm. */
export function vaoCong(k) {
  const m = new Man(84, 112);
  const [nx, ny] = [42, 94];
  const mo = [0.7, 1, 1, 1, 1, 1, 0.9, 0.3][k];
  const r = [29, 26, 22, 15, 8, 0, 0, 0][k];
  const [tren, duoi] = [ny - 72, ny + 3];
  if (k >= 5) {
    // khe sáng: dài -> ngắn -> một ngôi sao
    const y = ny - 34;
    const L = [35, 13, 4][k - 5];
    net(m, [[nx, y - L], [nx, y + L]], (t) => 0.4 + [3.4, 3.2, 1.2][k - 5] * sin(PI * t), [[0.45, CONG.trang, 255], [0.15, CONG.sang, 245], [0, CONG.vua, 200]], mo); // prettier-ignore
    if (k === 6)
      net(m, [[nx - 17, y], [nx + 17, y]], (t) => 0.3 + 1.8 * sin(PI * t), [[0.4, CONG.trang, 255], [0, CONG.vua, 210]], mo); // prettier-ignore
    for (let i = 0; i < 8; i++) {
      const [a, b] = doi(nx, y, (i / 8) * TAU + 0.4, [6, 16, 24][k - 5] + bam(i, 1) * 6);
      m.sao(a, b, i % 3 ? 1 : 2, CONG.sang, CONG.trang, 240 * mo);
    }
    return m;
  }
  const doc = (s, q) => cong([nx, duoi], [nx + s * r * 1.3 * q, ny - 8], [nx + s * r * 1.3 * q, ny - 58], [nx, tren], 40); // prettier-ignore
  const dai = (t) => [ny - 6 - t * 58, r * 0.98 * sin(PI * (0.14 + t * 0.72)) ** 0.7];
  // vòng tơ ngang: nửa sau lưng mờ, nửa trước rõ; quay nhờ mỗi khung lệch một quãng
  const vong = (truoc) => {
    for (let i = 0; i < 5; i++) {
      const [y, R] = dai((i + (k % 2) * 0.5) / 5);
      const ngh = (i % 2 ? 1 : -1) * 0.3; // tơ chéo nhau như dệt
      const V = cung(nx, y, R, R * 0.24, truoc ? 0.15 : PI + 0.15, truoc ? PI - 0.15 : TAU - 0.15);
      net(m, V.map(([a, b]) => [a, b + (a - nx) * ngh * (truoc ? 1 : -1)]), (t) => 0.4 + 1.1 * sin(PI * t), [[0.4, truoc ? CONG.trang : CONG.vua, truoc ? 225 : 130], [0, CONG.vua, truoc ? 180 : 100]], mo); // prettier-ignore
    }
  };
  vong(false);
  for (const s of [-1, 1]) net(m, doc(s, 0.62), () => 0.9, [[0, CONG.vua, 170]], mo);
  sauLung(m, nx, ny);
  vong(true);
  for (const s of [-1, 1]) net(m, doc(s, 1), (t) => 0.8 + 1.7 * sin(PI * t), [[0.5, CONG.trang, 255], [0.2, CONG.sang, 235], [0, CONG.toi, 190]], mo); // prettier-ignore
  // đầu tơ bay từ ngoài vào kén
  if (k <= 3)
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1;
      const x = nx + s * (r * 0.9 + 3 + bam(i, 2) * 2);
      m.sao(x, ny - 6 - bam(i + k * 8, 3) * 60, i % 3 ? 1 : 2, CONG.sang, CONG.trang, 235 * mo);
    }
  return m;
}

/** KN-08 Bước ra khỏi cổng: khe sáng hé, hai vạt màn sáng vén sang hai bên như rèm, gợn sáng lan trước mũi chân. */
export function buocRa(k) {
  const m = new Man(100, 114);
  const [nx, ny] = [50, 94];
  const mo = [0.9, 1, 1, 1, 0.95, 0.75, 0.5, 0.2][k];
  const mo2 = [0, 7, 17, 25, 30, 33, 35, 36][k]; // độ vén ở gấu màn
  const w = [1.6, 7, 12, 12, 11, 9, 7, 5][k];
  const [tren, duoi] = [ny - 80, ny + 1];
  m.to((x, y) => {
    if (y < tren || y > duoi) return null;
    const t = (y - tren) / (duoi - tren);
    const u = abs(x - nx);
    // mép trong cong như rèm buộc: chụm ở đỉnh, xoè dần xuống gấu
    const trong = mo2 * (1 - (1 - t) ** 2.4);
    const v = (u - trong) / (w * (0.55 + 0.45 * t));
    if (v < 0 || v > 1) return null;
    const mo3 = mo * (k >= 5 ? max(0, 1 - t * (k - 4) * 0.3) : 1); // tan từ gấu lên
    if (k === 0) return [CONG.trang, 255 * mo];
    if (v < 0.18) return [CONG.trang, 250 * mo3];
    if (v > 0.9) return [CONG.toi, 200 * mo3];
    const nep = sin(v * 13 + t * 2 + k * 0.7); // nếp màn
    return [nep > 0.35 ? CONG.sang : nep > -0.4 ? CONG.vua : CONG.toi, (nep > 0.35 ? 225 : 185) * mo3]; // prettier-ignore
  });
  if (k === 0) m.sao(nx, ny - 40, 3, CONG.sang, CONG.trang, 255);
  // đỉnh màn: nút sao
  if (k >= 1 && k <= 5) m.sao(nx, tren, 3, CONG.sang, CONG.trang, 250 * mo);
  if (k >= 2) sauLung(m, nx, ny);
  // gợn sáng dưới chân: nửa cung trước, lan ra ngoài
  for (let i = 0; i < 3; i++) {
    const R = (k - 2 - i) * 9 + 9;
    if (k < 2 || R < 8 || R > 40) continue;
    net(m, cung(nx, ny, R, R * 0.36, 0.12, PI - 0.12), (t) => 0.3 + 1.5 * sin(PI * t), [[0.4, CONG.trang, 245], [0, CONG.vua, 200]], mo * (1 - R / 58)); // prettier-ignore
  }
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1;
    const t = (bam(i, 1) + k * 0.12) % 1;
    if (k) m.sao(nx + s * (mo2 * 0.8 + 6 + bam(i, 2) * 6), ny - 4 - t * 66, i % 4 ? 1 : 2, CONG.sang, CONG.trang, 240 * mo * sin(PI * t)); // prettier-ignore
  }
  return m;
}

/** Tinh thạch tám cạnh có mặt cắt sáng tối. */
function tinhThach(m, x, y, r, P, a) {
  mang(m, [[x, y - r * 1.35, 1], [x + r * 0.85, y - r * 0.4, 1], [x + r * 0.6, y + r * 0.7, 1], [x, y + r * 1.3, 1], [x - r * 0.6, y + r * 0.7, 1], [x - r * 0.85, y - r * 0.4, 1]], (u, v) => (v < y - r * 0.4 ? (u < x ? P.trang : P.sang) : abs(u - x) < r * 0.3 ? P.sang : u < x ? P.vua : P.toi), P.vien, a, 1); // prettier-ignore
}

/** KN-09 Nhặt đồ hiếm TÍM: tinh thạch bật khỏi mặt đất, lượn lên trên đầu, loé bốn cánh rồi rã thành bụi. */
export function nhatTim(k) {
  const m = new Man(72, 104);
  const [nx, ny] = [36, 88];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.75, 0.3][k];
  const duong = (t) => [nx + 21 * sin(PI * t) * (1 - t * 0.2), ny - 4 - t * 58];
  const t = [0, 0.14, 0.46, 0.8, 1, 1, 1, 1][k];
  const [x, y] = duong(t);
  // vòng thoi trên đất chỗ đồ rơi
  if (k <= 3) {
    const r = 10 + k * 5;
    net(m, [[nx - r, ny], [nx, ny - r * 0.34], [nx + r, ny], [nx, ny + r * 0.34], [nx - r, ny]], () => 1.2, [[0.4, TIM.trang, 240], [0, TIM.vua, 210]], mo * (1 - k * 0.22)); // prettier-ignore
  }
  // đuôi sáng theo đường lượn
  if (k >= 1 && k <= 4) {
    const t0 = max(0, t - 0.42);
    net(m, Array.from({ length: 24 }, (_, i) => duong(t0 + ((t - t0) * i) / 23)), (q) => 0.3 + 3.2 * q, [[0.55, TIM.trang, 240], [0.2, TIM.sang, 220], [0, TIM.vua, 170]], mo); // prettier-ignore
  }
  // loé bốn cánh
  if (k >= 4 && k <= 6) {
    const L = [13, 20, 15][k - 4];
    for (let i = 0; i < 4; i++) {
      const g = (i / 4) * TAU;
      const d = i % 2 ? L * 0.68 : L; // ngang dài, dọc ngắn hơn cho khỏi chạm mặt
      net(m, [doi(x, y, g, 4), doi(x, y, g, d + 5)], (q) => 2.6 * (1 - q) + 0.2, [[0.4, TIM.trang, 255], [0, TIM.sang, 220]], mo); // prettier-ignore
    }
  }
  if (k <= 5) tinhThach(m, x, y, [6, 6.5, 7, 7, 7.5, 7][k], TIM, 255 * mo);
  else
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU;
      const r = 8 + (k - 6) * 8 + bam(i, 1) * 5;
      m.sao(x + cos(g) * r * 1.3, y + sin(g) * r * 0.8 + (k - 5) * 4, i % 3 ? 1 : 2, i % 2 ? TIM.sang : TIM.vua, TIM.trang, 250 * mo); // prettier-ignore
    }
  return m;
}

/** KN-10 Nhặt đồ hiếm CAM: bảo châu lên đỉnh đầu, quạt hào quang xoè sau lưng, hai dải lụa tung sang hai bên. */
export function nhatCam(k) {
  const m = new Man(108, 128);
  const [nx, ny] = [54, 106];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.95, 0.6, 0.24][k];
  const y = ny - [4, 20, 44, 62, 66, 66, 66, 66, 66][k];
  const x = nx + [0, 17, 15, 4, 0, 0, 0, 0, 0][k];
  const no = [0, 0, 0, 0.66, 0.88, 1, 1, 1.02, 1.04][k];
  // quạt hào quang: mười một tia dài ngắn xen kẽ, gốc ở lưng, chỉ nửa trên
  if (no)
    for (let i = 0; i < 11; i++) {
      const g = -PI / 2 + (i - 5) * 0.31;
      const L = (i % 2 ? 39 : 50) * no;
      const [a, b] = [doi(nx, ny - 30, g, 17), doi(nx, ny - 30, g, L)];
      const n = [-sin(g), cos(g)];
      const r = i % 2 ? 2 : 3.2;
      mang(m, [[...a, 1], [a[0] + (b[0] - a[0]) * 0.7 + n[0] * r, a[1] + (b[1] - a[1]) * 0.7 + n[1] * r], [...b, 1], [a[0] + (b[0] - a[0]) * 0.7 - n[0] * r, a[1] + (b[1] - a[1]) * 0.7 - n[1] * r]], (u, v) => ((u - a[0]) * n[0] + (v - a[1]) * n[1] < 0 ? CAM.sang : CAM.vua), CAM.toi, 225 * mo, 0.7); // prettier-ignore
    }
  // dải lụa: từ sau vai uốn ra hai bên, bay lượn theo khung
  if (k >= 3)
    for (const s of [-1, 1]) {
      const d = em(2, 6, k);
      const L = Array.from({ length: 36 }, (_, i) => {
        const t = (i / 35) * d;
        return [nx + s * (8 + t * 38), ny - 24 + sin(t * 6.2 - k * 0.75) * 7 * t + t * 8];
      });
      net(m, L, (t) => 3.8 * (1 - t * 0.6), [[0.62, CAM.trang, 250], [0.25, CAM.sang, 245], [0, CAM.toi, 230]], mo); // prettier-ignore
    }
  sauLung(m, nx, ny);
  // vòng đất
  if (k <= 4) {
    const R = 12 + k * 8;
    net(m, cung(nx, ny, R, R * 0.32, 0, TAU), () => 1.6 - k * 0.2, [[0.4, CAM.trang, 245], [0, CAM.vua, 210]], mo * (1 - k * 0.15)); // prettier-ignore
  }
  if (k >= 1 && k <= 3) {
    const D = cong([nx, ny - 4], [nx + 26, ny - 16], [nx + 22, ny - 48], [nx + 4, ny - 62], 48);
    const duoi = D.slice([0, 0, 4, 22][k], [0, 16, 34, 49][k]);
    net(m, duoi, (t) => 0.5 + 3.4 * t, [[0.5, CAM.trang, 245], [0.2, CAM.sang, 225], [0, CAM.vua, 175]], mo); // prettier-ignore
  }
  // bảo châu: cầu sáng có vành vàng nghiêng
  const r = [6, 7, 7.5, 8, 9, 9, 9, 7, 5][k];
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    if (d > r) return null;
    const l = hypot(u - x + r * 0.35, v - y + r * 0.4) / r;
    return [d > r - 1.1 ? CAM.vien : l < 0.35 ? 0xffffff : l < 0.75 ? CAM.sang : l < 1.05 ? CAM.vua : CAM.toi, 255 * mo]; // prettier-ignore
  });
  net(m, cung(x, y, r + 5, (r + 5) * 0.34, 0.1, PI - 0.1), () => 1.2, [[0.4, CAM.trang, 250], [0, CAM.vua, 225]], mo); // prettier-ignore
  if (k >= 3)
    for (let i = 0; i < 14; i++) {
      const t = (bam(i, 1) + k * 0.12) % 1;
      const s = i % 2 ? 1 : -1;
      m.sao(nx + s * (15 + bam(i, 2) * 32), ny - 88 + t * 84, i % 4 ? 1 : 2, CAM.sang, CAM.trang, 250 * mo * sin(PI * t)); // prettier-ignore
    }
  return m;
}

/** Trục cuốn: thanh gỗ có hai núm. `dung` là trục đứng (cuộn mở ngang), ngược lại là trục nằm. */
function truc(m, x, y, L, dung, a) {
  m.to((u, v) => {
    const [p, q] = dung ? [abs(u - x), abs(v - y)] : [abs(v - y), abs(u - x)];
    if (q > L + 2.5 || p > (q > L ? 1.3 : 2.4)) return null;
    if (q > L) return [SON.vua, a];
    return [p > 1.5 ? GIAY.vien : (dung ? u < x : v < y) ? GIAY.sang : GIAY.toi, a];
  });
}

/** KN-11 Nhận nhiệm vụ: cuộn trục rơi xuống trên đầu, mở ngang, nét mực hiện dần, cuộn lại rồi bay vào ngực áo. */
export function nhanViec(k) {
  const m = new Man(64, 100);
  const [nx, ny] = [32, 86];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.9, 0.5][k];
  const y = ny - [72, 63, 62, 62, 62, 60, 44, 24][k];
  const w = [0, 7, 17, 20, 20, 7, 0, 0][k];
  if (k <= 5) {
    if (w)
      m.to((u, v) => {
        const [p, q] = [abs(u - nx), abs(v - y)];
        if (p > w || q > 7) return null;
        if (q > 6) return [GIAY.vien, 255 * mo];
        // nét mực: bốn cột vạch ngắn, viết từ phải sang trái; chỉ là vạch, không phải chữ
        const cot = floor((nx + 16 - u) / 6);
        const viet = [0, 0, 2, 4, 6, 6, 0, 0][k];
        if (w > 16 && cot >= 0 && cot < viet && cot < 5 && abs((nx + 16 - u) % 6) < 1.6 && (floor(v - y + 7) + cot) % 4 !== 0 && q < 5) return [GIAY.muc, 245 * mo]; // prettier-ignore
        return [q > 4.6 ? GIAY.vua : GIAY.sang, 255 * mo];
      });
    for (const s of [-1, 1]) truc(m, nx + s * (w + 1.5), y, 8, true, 255 * mo);
    if (k >= 2 && k <= 4) for (let i = 0; i < 6; i++) m.sao(nx + (i - 2.5) * 9, y + (i % 2 ? 12 : -12) + (k - 3), i % 3 ? 1 : 2, CAM.sang, CAM.trang, 235); // prettier-ignore
  } else {
    // bay vào ngực áo: đốm sáng có đuôi
    net(m, [[nx, y - [20, 9][k - 6]], [nx, y]], (t) => 0.3 + [3.2, 2][k - 6] * t, [[0.5, CAM.trang, 255], [0, CAM.sang, 220]], mo); // prettier-ignore
    if (k === 7) for (let i = 0; i < 8; i++) { const [a, b] = doi(nx, y, (i / 8) * TAU + 0.2, 13); m.sao(a, b, i % 2 ? 1 : 2, CAM.sang, CAM.trang, 230 * mo); } // prettier-ignore
  }
  return m;
}

/** KN-12 Trả nhiệm vụ: tờ trục treo đứng, ấn son đóng xuống để lại dấu đỏ có nét đánh dấu, tờ trục hoá sao vàng. */
export function traViec(k) {
  const m = new Man(64, 120);
  const [nx, ny] = [32, 106];
  const mo = [0.85, 1, 1, 1, 1, 1, 0.85, 0.28][k];
  const y = ny - 66;
  if (k <= 5) {
    const lac = k === 2 ? 1.5 : 0; // nảy xuống khi bị đóng ấn
    m.to((u, v) => {
      const [p, q] = [abs(u - nx), v - y - lac];
      if (p > 10 || q < -13 || q > 13) return null;
      if (p > 9) return [GIAY.vien, 255 * mo];
      if (q < -4 && q > -10 && floor(q + 20) % 3 === 0 && p < 7) return [GIAY.muc, 235 * mo];
      return [p > 7.6 ? GIAY.vua : GIAY.sang, 255 * mo];
    });
    for (const s of [-1, 1]) truc(m, nx, y + lac + s * 14, 11, false, 255 * mo);
    // dấu ấn: ô son có nét đánh dấu xong để trắng
    if (k >= 3) {
      m.to((u, v) => (abs(u - nx) < 6.5 && abs(v - y - 4) < 6.5 ? [abs(u - nx) + abs(v - y - 4) > 11 ? GIAY.sang : SON.vua, 255 * mo] : null)); // prettier-ignore
      net(m, [[nx - 3.8, y + 4], [nx - 1, y + 7], [nx + 4, y + 0.6]], () => 1.25, [[0, 0xfff8e8, 255]], mo); // prettier-ignore
    }
    if (k <= 3) {
      // ấn: đế son vuông, núm vàng tròn
      const a = y + 4 - [25, 17, 0, 19][k] - 5;
      m.to((u, v) => {
        const [p, q] = [abs(u - nx), v - a];
        if (hypot(p, q + 7) < 3.6) return [hypot(u - nx + 1, q + 8) < 1.6 ? CAM.trang : CAM.vua, 255 * mo]; // prettier-ignore
        if (p > 7 || abs(q) > 5) return null;
        return [p > 6 || abs(q) > 4 ? SON.toi : q < -1 ? SON.sang : SON.vua, 255 * mo];
      });
    }
    if (k === 2 || k === 3)
      for (let i = 0; i < 10; i++) {
        const g = (i / 10) * TAU + 0.31;
        net(m, [doi(nx, y + 3, g, 15 + (k - 2) * 4), doi(nx, y + 3, g, 21 + (k - 2) * 4)], (t) => 1.6 * (1 - t) + 0.3, [[0.4, CAM.trang, 250], [0, CAM.vua, 220]], k === 2 ? 1 : 0.7); // prettier-ignore
      }
  }
  if (k >= 4)
    for (let i = 0; i < 14; i++) {
      const g = (i / 14) * TAU;
      const r = [18, 20, 15, 23][k - 4] + bam(i, 1) * 5;
      m.sao(nx + cos(g) * r * 0.95, y + sin(g) * r + max(0, k - 5) * 3, i % 3 ? 1 : k === 6 ? 3 : 2, CAM.sang, CAM.trang, 250 * mo); // prettier-ignore
    }
  return m;
}
