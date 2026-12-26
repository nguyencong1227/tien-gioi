// Nhà mái ngói ghép theo tham số (QUYET_DINH_M3 mục 114): cỡ chân nhà tính bằng ô, một hoặc hai tầng, màu theo vùng (`kieu.mjs`), biển hiệu là HÌNH, không có chữ.
// Vẽ ở nửa cỡ như đồ trấn (1 điểm = 2 px trong game, một ô = 16 điểm). `neo` là điểm giữa chân tường trước; `chan` là số ô chặn đường, tính từ chân tường trước lùi về sau.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";

export const O = 16;
const MUC = 0x1d1820;
/** Lề hai bên cho mái đua ra ngoài tường, và lề dưới cho bậc thềm. */
const LE = 11;
const THEM = 5;
/** Vách cao `CAO` điểm: người cao khoảng 20 điểm nên cửa cao hơn đầu người. */
const CAO = 27;

/** Nửa bề ngang của mái ở độ cao `v` (0 = nóc, 1 = diềm): dốc lõm, xoè ở đuôi. */
const loe = (v, noc, nua) => noc + (nua - noc) * v ** 1.7;

/**
 * Một lớp mái: nóc ở `yNoc`, diềm ở `yMai`, tâm `cx`. Ngói ống chạy dọc, bờ dải theo hai mép dốc, góc hất lên.
 * `chau`: hồ lô giữa nóc. `cut` = true: mái hiên của tầng dưới (đầu trên bị tầng trên che nên không có bờ nóc).
 */
export function mai(t, K, { cx, nua, noc, yNoc, yMai, cut = false, chau = true, hat = 1 }) {
  const { NGOI, BO, VANG, DIEM } = K;
  const cao = yMai - yNoc;
  const hat4 = (x) => K.venh * (Math.abs(x + 0.5 - cx) / nua) ** 5;
  for (let y = yNoc - K.venh; y <= yMai; y++)
    for (let x = Math.floor(cx - nua); x <= Math.ceil(cx + nua); x++) {
      const day = yMai - hat4(x);
      const v = (y - yNoc) / (day - yNoc);
      if (v < 0 || y > day) continue;
      const d = Math.abs(x + 0.5 - cx);
      const r = loe(Math.min(1, v), noc, nua);
      if (d > r) continue;
      const con = day - y;
      let c;
      if (con < 1) c = NGOI[0];
      else if (con < 3) {
        // đầu ngói tròn nối với diềm: chấm sáng cách bốn điểm
        const p = (((x - Math.floor(cx)) % 4) + 4) % 4;
        c = con < 2 ? (p === 1 ? VANG[3] : p === 2 ? VANG[2] : NGOI[0]) : NGOI[p === 1 ? 4 : 2];
      } else if (!cut && d > r - 2.2) c = BO[d > r - 1.1 ? (x < cx ? 3 : 1) : x < cx ? 2 : 0];
      else {
        const p = (((x - Math.floor(cx)) % 4) + 4) % 4;
        const hang = (y + (Math.floor((x - cx) / 4) & 1) * 2) % 5 === 0;
        // sáng ở lưng mái và nửa trái, tối dần về nóc
        let m =
          1.5 +
          v * 0.9 -
          (x > cx ? 0.35 : 0) +
          (p === 1 ? 1.25 : p === 0 ? -1.1 : p === 3 ? -0.45 : 0.2);
        if (hang && p !== 1) m -= 0.55;
        m += (bam(Math.floor((x - cx) / 4), Math.floor(y / 5), hat) - 0.5) * 0.45;
        if (cut && y - yNoc < 3) m -= 1.2;
        c = NGOI[Math.max(0, Math.min(4, Math.round(m)))];
      }
      t.px(x, y, c);
    }
  // góc đao cuộn lên
  for (const h of [-1, 1]) {
    const x = cx + h * (nua - 0.5) - (h < 0 ? 1 : 0);
    const y = yMai - K.venh;
    t.net([[x - h * 2, y + 1], [x + h, y - 1], [x + h * 2, y - 4]], BO[h < 0 ? 3 : 2]); // prettier-ignore
    t.px(x + h, y - 4, VANG[3]);
  }
  if (cut) {
    hop(
      t,
      Math.round(cx - noc),
      yNoc - 1,
      Math.round(cx + noc),
      yNoc,
      (x, y) => BO[y < yNoc ? 2 : 0],
    );
    return;
  }
  // bờ nóc + hai đầu kìm
  const [a, b] = [Math.round(cx - noc - 1), Math.round(cx + noc)];
  hop(
    t,
    a,
    yNoc - 3,
    b,
    yNoc + 1,
    (x, y) => BO[y === yNoc - 3 ? 3 : y === yNoc + 1 ? 0 : y === yNoc ? 1 : 2],
  );
  for (let x = a + 5; x < b - 3; x += 6) hop(t, x, yNoc - 1, x + 1, yNoc - 1, DIEM[2]);
  for (const [x, h] of [
    [a, -1],
    [b, 1],
  ]) {
    // prettier-ignore
    if (K.dinh === "rong") {
      // đầu kìm: đuôi cuộn ngược vào trong, mắt vàng
      t.khoi([[x, yNoc - 2, 2.6, x + h * 0.5, yNoc - 6, 2], [x + h * 0.5, yNoc - 6, 2, x - h * 2, yNoc - 9, 1.1]],
        (_x, _y, s) => VANG[Math.min(4, 1 + Math.floor(s * 3.6))], { day: 2 }); // prettier-ignore
      t.px(x, yNoc - 4, MUC);
    } else {
      t.khoi([[x, yNoc - 1, 2.2, x + h * 2.5, yNoc - 5, 1.2]], (_x, _y, s) => BO[Math.min(3, Math.floor(s * 4.2))], { day: 2 }); // prettier-ignore
      t.px(x + h * 1.5, yNoc - 6, BO[3]);
    }
  }
  // hồ lô / hoả châu giữa nóc (nóc ngắn thì bỏ, khỏi dính vào đầu kìm)
  if (!chau) return;
  const cm = Math.round(cx - 0.5);
  t.khoi([[cm + 0.5, yNoc - 4, 2.3], [cm + 0.5, yNoc - 7, 1.5]], (_x, _y, s) => VANG[Math.min(4, 1 + Math.floor(s * 3.8))], { day: 2 }); // prettier-ignore
  t.px(cm, yNoc - 9, VANG[3]);
}

/** Một gian vách giữa hai cột: `kieu` = "cua" | "so" (cửa sổ) | "tron" (cửa sổ tròn) | "vach". */
function gian(t, K, x0, x1, y0, y1, loai) {
  const { VACH, COT, CUA, GIAY, DIEM } = K;
  const cx = (x0 + x1) / 2;
  hop(
    t,
    x0,
    y0,
    x1,
    y1,
    (x, y) =>
      VACH[y - y0 < 5 ? 0 : y - y0 < 8 ? 1 : bam(x >> 1, y, 3) > 0.9 ? 1 : x - x0 < 2 ? 1 : 2],
  );
  // ván chân vách
  if (loai !== "cua")
    hop(
      t,
      x0,
      y1 - 5,
      x1,
      y1,
      (x, y) => COT[y === y1 - 5 ? 3 : (x - x0) % 5 === 4 ? 0 : y === y1 ? 1 : 2],
    );
  const sang = (x, y, a, b, c, d) =>
    GIAY[(x - a) / (c - a) + (y - b) / (d - b) < 0.75 ? 2 : (x + y) % 7 === 0 ? 0 : 1];
  if (loai === "cua") {
    const nua = Math.min(9, Math.floor((x1 - x0) / 2) - 1);
    const [a, b] = [Math.ceil(cx) - nua, Math.floor(cx) + nua];
    const tr = y1 - 21;
    hop(t, a - 1, tr - 2, b + 1, tr - 1, (_x, y) => COT[y === tr - 2 ? 4 : 1]);
    hop(t, a, tr, b, y1, (x, y) => {
      const u = x - a;
      const w = b - a;
      if (u === 0 || u === w) return COT[u === 0 ? 3 : 1];
      const giua = Math.abs(u - w / 2);
      if (giua < 1) return CUA[0];
      // nửa trên song hoa sáng đèn, nửa dưới ván
      const trong = y - tr;
      const p = Math.floor(giua) % 3;
      if (trong > 1 && trong < 11)
        return p === 0 || trong % 4 === 1 ? CUA[1] : sang(x, y, a, tr, b, tr + 12);
      if (trong === 11 || trong === 1 || trong === 0) return CUA[3];
      return giua < 2 || giua > w / 2 - 2 ? CUA[2] : trong === 13 || trong === 19 ? CUA[0] : CUA[1];
    });
    for (const h of [-1, 1]) t.px(cx + h * 2, tr + 13, K.VANG[3]);
  } else if (loai === "so" && x1 - x0 >= 8) {
    const [a, b, c, d] = [x0 + 2, y0 + 8, x1 - 2, y1 - 7];
    hop(t, a - 1, b - 1, c + 1, d + 1, (x, y) => COT[y === b - 1 || x === a - 1 ? 3 : 1]);
    hop(t, a, b, c, d, (x, y) =>
      (x - a) % 4 === 2 || (y - b) % 4 === 3 ? CUA[1] : sang(x, y, a, b, c, d),
    );
  } else if (loai === "tron" && x1 - x0 >= 10) {
    const [my, r] = [(y0 + y1) / 2 + 0.5, Math.min(6, (x1 - x0) / 2 - 1)];
    for (let y = Math.floor(my - r - 1); y <= my + r + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - my);
        if (d <= r + 0.4)
          t.px(x, y, d > r - 0.8 ? COT[x + y < cx + my ? 4 : 2] : Math.abs(x - cx) < 0.6 || Math.abs(y - my) < 0.6 || Math.abs(d - r * 0.5) < 0.45 ? CUA[1] : sang(x, y, cx - r, my - r, cx + r, my + r)); // prettier-ignore
      }
  } else if (loai === "vach") hop(t, x0 + 2, y0 + 8, x1 - 2, y0 + 8, DIEM[0]);
}

/** Vách một tầng: cột chia gian, xà ngang có hoa văn, bóng mái đổ xuống. Số gian lẻ, cửa ở gian giữa. */
function vach(t, K, cx, nua, y0, y1, cacGian) {
  const { COT, DIEM, VANG } = K;
  const [a, b] = [Math.round(cx - nua), Math.round(cx + nua) - 1];
  const n = cacGian.length;
  // gian giữa rộng hơn khi có cửa
  const rong = cacGian.map((g) => (g === "cua" ? 1.35 : 1));
  const tongRong = rong.reduce((s, r) => s + r, 0);
  const moc = [a];
  for (const r of rong) moc.push(moc.at(-1) + ((b - a) * r) / tongRong);
  // đối xứng: mốc bên phải soi gương mốc bên trái
  const M = moc.map((m, i) => (i <= n / 2 ? Math.round(m) : a + b - Math.round(moc[n - i])));
  cacGian.forEach((g, i) => gian(t, K, M[i] + 1, M[i + 1] - 1, y0, y1, g));
  for (const m of M) {
    const x = Math.min(b - 1, Math.max(a + 1, m));
    hop(t, x - 1, y0, x + 1, y1, (px, y) =>
      y > y1 - 2 ? K.DA[px < x ? 4 : 2] : COT[px < x ? 4 : px === x ? 3 : 1],
    );
  }
  hop(t, a, y0 + 2, b, y0 + 5, (x, y) => {
    const p = (((x - Math.floor(cx)) % 8) + 8) % 8;
    if (y === y0 + 2) return COT[3];
    if (y === y0 + 5) return COT[0];
    return p === 0 ? VANG[3] : p === 1 || p === 7 ? DIEM[2] : DIEM[y === y0 + 3 ? 1 : 0];
  });
  // bóng mái
  for (let y = y0; y < y0 + 5; y++)
    for (let x = a; x <= b; x++)
      t.px(x, y, tron(t.mau(x, y), MUC, y < y0 + 2 ? 0.72 : 0.5 - (y - y0) * 0.09));
}

/** Biển hiệu treo trên cửa: ván gỗ viền vàng với một hình nghề. */
const HIEU = {
  ren: (t, x, y, K) => { hop(t, x - 3, y - 2, x + 2, y, K.DA[3]); hop(t, x - 3, y, x + 2, y, K.DA[1]); hop(t, x - 1, y + 1, x, y + 3, K.COT[4]); }, // prettier-ignore
  duoc: (t, x, y) => { t.khoi([[x, y + 1.6, 2.6], [x, y - 1.8, 1.6]], (_a, _b, s) => [0x2f6a3a, 0x4f9a4c, 0x8cc86a, 0xd6f0a0][Math.min(3, Math.floor(s * 4))], { dinh: 0.6, day: 2 }); }, // prettier-ignore
  tra: (t, x, y) => { hop(t, x - 3, y, x + 2, y + 2, 0xe8f0ea); hop(t, x - 2, y + 3, x + 1, y + 3, 0x9ab4b0); t.px(x + 3, y + 1, 0xe8f0ea); hop(t, x - 2, y, x + 1, y, 0x6a9a4a); t.px(x - 1, y - 2, 0xffffff); }, // prettier-ignore
  vai: (t, x, y) => { hop(t, x - 3, y - 2, x + 2, y - 1, 0xe05a78); hop(t, x - 3, y, x + 2, y + 1, 0x5aa0d8); hop(t, x - 3, y + 2, x + 2, y + 3, 0xf0c850); }, // prettier-ignore
  phu: (t, x, y) => { hop(t, x - 2, y - 2, x + 1, y + 3, 0xf4dc7a); t.net([[x - 1, y - 1], [x, y], [x - 1, y + 1], [x, y + 2]], 0xc0302c); }, // prettier-ignore
};
function bienHieu(t, K, ten, cx, y) {
  const x = Math.round(cx - 0.5);
  hop(t, x - 7, y - 5, x + 7, y + 5, (px, py) =>
    py === y - 5 || px === x - 7 ? K.VANG[3] : py === y + 5 || px === x + 7 ? K.VANG[1] : K.COT[0],
  );
  HIEU[ten](t, x, y, K);
}

/**
 * Nhà: `ngang` x `sau` ô (chân nhà, chặn đường), `tang` 1 | 2, `hieu` biển nghề (hoặc không), `cuaSo` "so" | "tron".
 * Mái trùm hết phần chân nhà lùi về sau nên người đứng sau nhà bị che đúng chỗ.
 */
export function nha(K, { ngang = 5, sau = 3, tang = 1, hieu = null, cuaSo = "so", hat = 1 } = {}) {
  const rong = ngang * O;
  const w = rong + LE * 2;
  // mái phủ chiều sâu chân nhà; phối cảnh từ trên xuống nên nén còn 0,8
  const sauMai = Math.round(sau * O * 0.8);
  const len = tang === 2 ? 34 : 0;
  const h = 13 + sauMai + CAO + len + THEM + 2;
  const t = new Tranh(w, h);
  const cx = w / 2;
  const day = h - 2 - THEM;
  const nua = rong / 2;
  // bệ đá + bậc thềm trước cửa
  hop(
    t,
    LE - 2,
    day - 1,
    w - LE + 1,
    day + 1,
    (x, y) => K.DA[y === day - 1 ? 4 : (x + (y & 1) * 4) % 9 === 0 ? 0 : 2],
  );
  const n = ngang >= 7 ? 5 : 3;
  const cacGian = Array.from({ length: n }, (_, i) =>
    i === (n - 1) / 2 ? "cua" : n === 5 && (i === 0 || i === 4) ? "tron" : cuaSo,
  );
  vach(t, K, cx, nua - 2, day - CAO, day - 2, cacGian);
  const them = ngang >= 7 ? 14 : 10;
  for (let i = 0; i < 3; i++)
    hop(
      t,
      Math.round(cx) - them - i,
      day - 1 + i * 2,
      Math.round(cx) + them + i - 1,
      day + i * 2,
      (_x, y) => K.DA[y === day - 1 + i * 2 ? 4 : 1],
    );
  const yMai = day - CAO + 3;
  if (tang === 2) {
    // mái hiên tầng dưới, rồi tầng trên thụt vào
    const nuaTren = nua - 9;
    const yVach = yMai - 12;
    vach(
      t,
      K,
      cx,
      nuaTren,
      yVach - 19,
      yVach,
      Array.from({ length: n }, () => "so"),
    );
    // lan can
    hop(t, Math.round(cx - nuaTren - 2), yVach - 5, Math.round(cx + nuaTren + 1), yVach, (x, y) =>
      y === yVach - 5 ? K.COT[4] : (x - Math.round(cx)) % 4 === 0 || y === yVach ? K.COT[2] : t.dac(x, y) ? tron(t.mau(x, y), MUC, 0.45) : K.COT[0]); // prettier-ignore
    mai(t, K, { cx, nua: nua + 7, noc: nuaTren + 2, yNoc: yVach, yMai, cut: true, hat });
    mai(t, K, {
      cx,
      nua: nuaTren + 9,
      noc: nuaTren * 0.6,
      yNoc: yVach - 17 - sauMai,
      yMai: yVach - 16,
      hat: hat + 3,
    });
  } else mai(t, K, { cx, nua: nua + 8, noc: nua * 0.66, yNoc: yMai - sauMai, yMai, hat });
  if (hieu) bienHieu(t, K, hieu, cx, yMai + 3);
  return { hinh: vien(t, MUC), neo: [Math.round(cx), day + 1], chan: [ngang, sau] };
}
