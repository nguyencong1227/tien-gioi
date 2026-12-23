// Bộ VẼ CẢNH theo cột `Loại` của bảng Cảnh trong `docs/canh-quan/<id>.md` (mục 84, #2141): đá tảng, vách, bia, đèn đá, tượng, cổng, cầu, đình lầu, tàn tích.
// Cỡ khung = `Chân` (rộng) x `Cao`, 16 px mỗi ô; neo ở giữa đáy. Bảng Cảnh không có cột biến thể: màu lấy từ "Bảng màu" của bản đồ (`da` = đá, `go` = gỗ,
// `mai` = mái / điểm nhấn, `reu` = rêu / lá), hình dáng đổi theo hạt giống + từ khoá trong id (`reu`, `nut`, `tron`, `gay`...).
import { Canvas, rng } from "./ve-cay.mjs";

/** Khối hộp có mặt trên sáng, mặt phải tối. */
function box(c, r, x0, y0, x1, y1, topLight = true) {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      c.put(x, y, r, topLight && y === y0 ? 0 : x >= x1 - 1 ? 2 : x === x0 ? 0 : 1);
}
/** Tảng đá: khối tròn dẹt nhiều mặt; `kieu`: tron | reu | nut | nhon. */
function rock(c, R, P, cx, base, rx, ry, kieu) {
  // dáng theo hạt giống: vai đá lệch trái / phải, to nhỏ khác nhau, đôi khi thêm một u thấp bên kia (đá cùng loại ở các bản đồ không còn chung một khuôn bầu dục)
  const ben = R() < 0.5 ? -1 : 1;
  const vai = 0.5 + R() * 0.2;
  c.blob(cx, base - ry, rx, ry, P.da);
  c.blob(
    cx + ben * rx * (0.25 + R() * 0.2),
    base - ry * (1.15 + R() * 0.2),
    rx * vai,
    ry * 0.7,
    P.da,
  );
  if (R() < 0.55) c.blob(cx - ben * rx * 0.55, base - ry * 0.75, rx * 0.4, ry * 0.62, P.da);
  if (kieu === "nhon") c.blob(cx - ben * rx * 0.25, base - ry * 1.7, rx * 0.42, ry * 0.7, P.da);
  // mặt cắt: vệt tối chéo
  for (let i = 0; i < rx; i++) {
    const x = Math.round(cx + rx * 0.15 + i * 0.5);
    const y = Math.round(base - ry * 1.3 + i);
    if (c.has(x, y) && c.has(x + 1, y) && c.has(x, y + 1)) c.put(x, y, P.da, 2);
  }
  if (kieu === "reu")
    // rêu phủ đỉnh: hai điểm trên cùng của mỗi cột ở nửa trên tảng đá
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      for (let y = 0; y < base - ry * 0.9; y++)
        if (c.has(x, y)) {
          c.put(x, y, P.reu, 1);
          if (c.has(x, y + 1)) c.put(x, y + 1, P.reu, R() < 0.5 ? 0 : 1);
          if (c.has(x, y + 2) && R() < 0.4) c.put(x, y + 2, P.reu, 2);
          break;
        }
  if (kieu === "nut") {
    let x = cx - rx * 0.2;
    for (let y = Math.round(base - ry * 1.8); y < base - 1; y++) {
      if (c.has(Math.round(x), y) && c.has(Math.round(x) - 1, y) && c.has(Math.round(x) + 1, y))
        c.put(x, y, P.trang, 0);
      x += R() < 0.5 ? 0.7 : -0.4;
    }
  }
}
const kieuDa = (id, R) =>
  /reu/.test(id)
    ? "reu"
    : /nut|van/.test(id)
      ? "nut"
      : /tron|cuoi/.test(id)
        ? "tron"
        : R() < 0.5
          ? "nhon"
          : "tron";

const LOAI = {
  da_tang(c, R, P, o) {
    if (o.w === 1) {
      const kieu = kieuDa(o.id, R);
      const rx = 5 + R() * 1.2;
      rock(c, R, P, 8 + (R() < 0.5 ? -0.5 : 0.5), 15.5, rx, 4 + R() * 0.9, kieu);
      // viên cuội con nằm kề (không phải viên nào cũng có)
      if (R() < 0.45) c.blob(R() < 0.5 ? 3.5 : 12.5, 13.5, 2.5, 2, P.da);
    } else {
      rock(c, R, P, 15, 31.5, 12.5, 9, kieuDa(o.id, R));
      rock(c, R, P, 24, 31.5, 5.5, 4.4, "tron");
    }
  },
  /** Vách đá 2x2 cao 3: ba phiến đá dựng đứng cao thấp khác nhau, đỉnh vát phẳng, khe nứt dọc giữa các phiến, thớ ngang, rêu trên đỉnh. */
  vach(c, R, P) {
    const j = () => Math.round(R() * 2 - 1);
    // phiến: [x0, x1, đỉnh ở x0, đỉnh ở x1] (đỉnh vát thẳng giữa hai đầu); phiến giữa cao nhất, vẽ sau cùng để đè mép hai phiến bên
    const phien = [
      [3, 12, 21 + j(), 17 + j()],
      [19, 28, 14 + j(), 20 + j()],
      [9, 22, 6 + j(), 11 + j()],
    ];
    for (const [x0, x1, t0, t1] of phien)
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) / (x1 - x0);
        const top = Math.round(t0 + (t1 - t0) * k);
        // chân vách: hai góc ngoài cùng vát 2 px cho bớt hộp
        const day = 47 - (x <= 4 ? 5 - x : x >= 27 ? x - 26 : 0);
        for (let y = top; y <= day; y++)
          c.put(x, y, P.da, y <= top + 1 ? 0 : k < 0.35 ? (y < top + 9 ? 0 : 1) : k > 0.72 ? 2 : 1);
        // khe nứt dọc ở mép phải của phiến (tối), hơi gãy khúc
        if (x === x1 && x < 28) for (let y = top + 2; y <= day; y++) c.put(x, y, P.da, 2);
      }
    // thớ ngang: vài vạch tối ngắn + một gờ sáng ngay dưới (bậc đá)
    for (let i = 0; i < 9; i++) {
      const x = 5 + Math.floor(R() * 20);
      const y = 12 + Math.floor(R() * 32);
      const len = 3 + Math.floor(R() * 4);
      for (let d = 0; d < len; d++)
        if (c.has(x + d, y) && c.has(x + d, y - 2) && c.has(x + d + 1, y) && c.has(x + d - 1, y)) {
          c.put(x + d, y, P.da, 2);
          if (c.has(x + d, y + 2)) c.put(x + d, y + 1, P.da, 0);
        }
    }
    for (let x = 4; x < 28; x++)
      for (let y = 4; y < 30; y++)
        if (c.has(x, y) && !c.has(x, y - 1) && R() < 0.55) c.put(x, y, P.reu, R() < 0.5 ? 0 : 1);
  },
  /** Bia đá: phiến đứng đầu bo trên bệ, không chữ (chỉ hai vạch khắc trừu tượng). */
  bia(c, R, P) {
    box(c, P.da, 3, 27, 12, 31);
    box(c, P.da, 5, 9, 10, 27);
    c.blob(8, 9.5, 3, 3, P.da);
    for (const y of [14, 18, 22]) for (let x = 6; x <= 8; x++) if (R() < 0.8) c.put(x, y, P.da, 2);
    if (R() < 0.6) for (let x = 3; x <= 6; x++) c.put(x, 26, P.reu, 1);
  },
  /** Đèn đá: bệ, trụ, lồng đèn có lửa, mái chóp. */
  den_da(c, R, P) {
    box(c, P.da, 4, 28, 11, 31);
    box(c, P.da, 6, 19, 9, 28);
    box(c, P.da, 4, 13, 11, 19);
    for (let y = 14; y <= 17; y++) for (let x = 6; x <= 9; x++) c.put(x, y, P.lua, y < 16 ? 0 : 1);
    for (let i = 0; i < 5; i++)
      for (let x = 3 + i; x <= 12 - i; x++) c.put(x, 12 - i, P.da, i === 0 ? 2 : x < 8 ? 0 : 1);
    c.put(7, 7, P.da, 0);
    c.put(8, 7, P.da, 1);
  },
  /** Tượng đá: bệ + hình người ngồi cách điệu (đầu, vai, thân), không mặt. */
  tuong(c, R, P) {
    box(c, P.da, 3, 26, 12, 31);
    c.blob(8, 21, 4.6, 5.5, P.da);
    c.blob(8, 16, 3.4, 2.4, P.da);
    c.blob(8, 11, 2.6, 2.8, P.da);
    for (let x = 6; x <= 9; x++) c.put(x, 23, P.da, 2);
    if (R() < 0.7) for (let x = 4; x <= 7; x++) c.put(x, 25, P.reu, 1);
  },
  /** Cổng gỗ 2x1: hai cột + xà ngang + mái nhỏ. */
  cong(c, R, P) {
    box(c, P.go, 4, 10, 7, 31);
    box(c, P.go, 24, 10, 27, 31);
    box(c, P.go, 2, 11, 29, 14);
    box(c, P.go, 5, 17, 26, 18);
    for (let i = 0; i < 5; i++)
      for (let x = 1 + i * 2; x <= 30 - i * 2; x++)
        c.put(x, 9 - i, P.mai, i === 4 ? 0 : x < 16 ? 1 : 2);
    c.put(1, 9, P.mai, 0);
    c.put(30, 9, P.mai, 2);
  },
  /** Cầu / bến gỗ 2x1 cao 1: ván ngang + cọc. */
  cau(c, R, P) {
    box(c, P.go, 1, 5, 30, 11);
    for (let x = 4; x < 30; x += 5) for (let y = 6; y <= 10; y++) c.put(x, y, P.go, 2);
    for (const x of [3, 14, 26]) box(c, P.go, x, 11, x + 2, 15, false);
    for (const x of [2, 27]) box(c, P.go, x, 1, x + 2, 5);
  },
  /** Đình / miếu nhỏ: nền đá, thân gỗ có cửa tối, mái cong. */
  dinh_lau(c, R, P, o) {
    const W = o.w * 16;
    const m = W / 2;
    box(c, P.da, 2, 28, W - 3, 31);
    box(c, P.go, 4, 17, W - 5, 28);
    for (let y = 20; y <= 27; y++) for (let x = m - 2; x <= m + 1; x++) c.put(x, y, P.toi, 1);
    for (let i = 0; i < 7; i++) {
      const hw = m - 1 - i * (m / 8);
      for (let x = Math.round(m - hw); x <= Math.round(m + hw - 1); x++)
        c.put(x, 16 - i, P.mai, i === 6 ? 0 : x < m ? 1 : 2);
    }
    // đầu đao cong lên
    c.put(1, 15, P.mai, 0);
    c.put(W - 2, 15, P.mai, 2);
    c.put(m - 1, 8, P.lua, 0);
    c.put(m, 8, P.lua, 1);
  },
  /** Tàn tích: cột gãy + mảng tường đổ, phủ rêu. */
  tan_tich(c, R, P, o) {
    const W = o.w * 16;
    const H = o.h * 16;
    box(c, P.da, 2, H - 4, W - 3, H - 1);
    const colH = H > 16 ? 16 + Math.floor(R() * 6) : 8;
    box(c, P.da, 4, H - 4 - colH, 8, H - 4);
    // đầu cột gãy chéo
    for (let i = 0; i < 4; i++)
      for (let x = 4; x <= 4 + i; x++) c.put(x, H - 5 - colH - (3 - i) + 3, P.da, 0);
    if (o.w > 1) {
      box(c, P.da, 14, H - 14, 27, H - 4);
      for (let x = 14; x <= 27; x += 4)
        for (let y = H - 13; y < H - 4; y += 3) c.put(x + ((y / 3) % 2 ? 2 : 0), y, P.da, 2);
      for (let x = 20; x <= 27; x++)
        for (let y = H - 14; y < H - 14 + (x - 20) * 0.8; y++) c.put(x, y, P.da, 2);
    }
    for (let x = 2; x < W - 2; x++) if (R() < 0.35) c.put(x, H - 5, P.reu, R() < 0.5 ? 0 : 1);
  },
};
/** Loại riêng chưa có hình: trụ đá thấp có đỉnh sáng. */
LOAI.khac = (c, R, P) => {
  box(c, P.da, 4, 27, 11, 31);
  box(c, P.da, 6, 12, 9, 27);
  c.blob(8, 10, 2.6, 2.6, P.mai);
};

/** Cảnh RIÊNG của từng vùng (cột `Loại` = `khac`): nhận theo slug cuối của id trong md; khung 16 x 32 (Chân 1x1, Cao 2, không chặn). */
export const KHAC_CANH = {
  /** Kiếm cắm lẻ loi: một thanh kiếm dài cắm thẳng, chuôi quấn vải mục, lưỡi sáng yếu. */
  kiem_cam_le_loi(c, R, P) {
    const thep = c.use(0xa9b0b8);
    const vai = c.use(0x7a5a48);
    for (let y = 12; y <= 29; y++) {
      c.put(7, y, thep, 0, 1);
      c.put(8, y, thep, y % 7 === 3 ? 2 : 1, 1);
      c.put(9, y, thep, 2, 1);
    }
    c.put(8, 16, P.trang, 0, 1); // ánh loé trên lưỡi
    c.put(7, 15, P.trang, 0, 1);
    box(c, P.toi, 4, 10, 12, 11);
    for (let y = 4; y <= 9; y++) {
      c.put(7, y, vai, y % 2 ? 0 : 2, 1);
      c.put(8, y, vai, y % 2 ? 1 : 2, 1);
      c.put(9, y, vai, 2, 1);
    }
    c.blob(8.5, 3, 1.8, 1.6, P.toi);
    // dải vải mục buông
    for (let i = 0; i < 5; i++) c.put(10 + (i > 2 ? 1 : 0), 6 + i, vai, i % 2 ? 1 : 0, 1);
    c.blob(8.5, 30, 5, 1.8, P.da);
    void R;
  },
  /** Cọc neo xích gỉ: cọc gỗ đen quấn vòng xích gỉ, một đoạn xích buông xuống bùn. */
  coc_neo_xich_gi(c, R, P) {
    const gi = c.use(0x9a5a34);
    box(c, P.toi, 6, 8, 10, 31);
    for (let y = 11; y < 30; y += 4) c.put(7 + ((y >> 2) % 2), y, P.toi, 0);
    // đầu cọc vát
    c.put(6, 8, P.toi, 0);
    for (const y of [14, 16, 18])
      for (let x = 5; x <= 11; x++) c.put(x, y, gi, x < 8 ? 0 : x > 9 ? 2 : 1, 1);
    // xích buông: mắt xích so le xuống đất
    for (let i = 0; i < 6; i++) {
      const x = 12 + (i > 3 ? 1 : 0);
      const y = 19 + i * 2;
      c.put(x, y, gi, 0, 1);
      c.put(x + (i % 2 ? 0 : 1), y + 1, gi, 2, 1);
    }
    c.put(12, 31, gi, 1, 1);
    c.put(11, 31, gi, 2, 1);
    void R;
  },
  /** Cọc cờ huyết: cọc gỗ đen căng lá cờ đỏ thẫm rách tua, bay lệch. */
  coc_co_huyet(c, R, P) {
    const co = c.use(0x8a1f24);
    for (let y = 2; y <= 31; y++) {
      c.put(3, y, P.toi, 0, 1);
      c.put(4, y, P.toi, 2, 1);
    }
    c.blob(4, 2, 1.6, 1.4, P.toi);
    for (let x = 5; x <= 13; x++) {
      const k = x - 5;
      const top = 4 + Math.round(Math.sin(k / 2.2) * 1.2);
      const rach = 13 - Math.floor(k * 0.5) + (k % 3 === 1 ? 3 : k % 3 === 2 ? -1 : 1);
      for (let y = top; y <= rach; y++) {
        const nep = Math.sin(k / 1.6 + y / 5);
        c.put(x, y, co, nep > 0.45 ? 0 : nep < -0.35 ? 2 : 1, 1);
      }
    }
    // tua rách bay
    c.put(13, 15, co, 2, 1);
    c.put(11, 17, co, 1, 1);
    c.blob(4, 31, 2.6, 1.2, P.da);
    void R;
  },
};

/** Bệ + chén hương khô đặt trước tượng thú (chén nhỏ giữa mặt bệ, một chân hương). */
function beTuong(c, P) {
  box(c, P.da, 2, 27, 13, 31);
  for (let x = 7; x <= 9; x++) c.put(x, 28, P.toi, x === 7 ? 0 : 1, 1);
  c.put(8, 29, P.toi, 2, 1);
  c.put(8, 27, P.lua, 1, 1);
}
/** Khắc theo lưới chữ số (0 sáng | 1 gốc | 2 tối | `.` bỏ qua) bằng màu đá; `vien`: thêm một vòng quanh lưới để `finish` tô thành mực viền. */
function luoi(c, P, x0, y0, hang, vien = false) {
  const moi = (f) =>
    hang.forEach((h, y) =>
      [...h].forEach((t, x) => {
        if (t !== ".") f(x0 + x, y0 + y, Number(t));
      }),
    );
  if (vien)
    moi((x, y) => {
      for (const [u, v] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ])
        if (!c.has(u, v)) c.put(u, v, P.da, 2);
    });
  moi((x, y, t) => c.put(x, y, P.da, t, 1));
}
/** TƯỢNG THÚ theo slug cuối của id (cột `Loại` = `tuong`); tượng không có trong bảng thì dùng hình người ngồi của `LOAI.tuong`. */
export const TUONG_THU = {
  /** Gấu ngồi lì: thân to bè, đầu lớn tai tròn, mõm nhô sáng, hai tay ôm bụng, đỉnh đầu và vai phủ giá. */
  tuong_gau_da(c, R, P) {
    beTuong(c, P);
    c.blob(8, 21, 6.6, 7.2, P.da);
    luoi(
      c,
      P,
      2,
      4,
      [
        ".000....000.",
        "00110..00112",
        "011111111112",
        "001111111122",
        "001211112122",
        "001110011122",
        "001100001122",
        "011100201122",
        ".0111221122.",
        "..01111122..",
      ],
      true,
    );
    // hai tay gập ôm bụng, bụng sáng
    luoi(c, P, 4, 18, ["2.0000.2", "12000012", "11200211", ".112211."]);
    for (const [x, y] of [
      [5, 6],
      [6, 5],
      [7, 5],
      [8, 5],
      [9, 6],
      [3, 17],
      [4, 16],
      [11, 16],
      [12, 17],
    ])
      c.put(x, y, P.trang, 0, 1);
    void R;
  },
  /** Hổ ngồi dựng: thân thon, hai chân trước chống thẳng, tai nhọn, trán và thân khắc vằn, đuôi vắt bên hông. */
  tuong_ho_da(c, R, P) {
    beTuong(c, P);
    c.blob(8, 20.5, 5, 7.6, P.da);
    c.limb(12, 26, 14, 19, 0.8, 0.8, P.da);
    luoi(
      c,
      P,
      2,
      4,
      [
        ".0........2.",
        ".01......12.",
        ".0101221012.",
        ".0111221112.",
        "001121121112",
        "021211112122",
        "001110011112",
        "021100001122",
        ".0110220112.",
        "..01122112..",
      ],
      true,
    );
    // vằn hai bên hông + ngực sáng + hai chân trước tách nhau
    luoi(c, P, 4, 16, [
      "01000012",
      "22000022",
      "01100112",
      "22000022",
      "01122112",
      "01122112",
      "01122112",
      "01122112",
      "00122012",
    ]);
    void R;
  },
  /** Vượn ngồi nghe: đầu tròn, khuôn mặt sáng hình tim, mắt nhắm, tai to hai bên, một tay đỡ má, tay kia buông trên gối. */
  tuong_vien_da(c, R, P) {
    beTuong(c, P);
    c.blob(8, 20, 5, 7.4, P.da);
    c.blob(4.4, 25, 2.8, 2.4, P.da);
    c.blob(11.8, 25, 2.8, 2.4, P.da);
    luoi(
      c,
      P,
      2,
      5,
      [
        "...011112...",
        "..01111112..",
        ".0110110112.",
        "001000000122",
        "012022022012",
        "012000000012",
        ".0100220012.",
        "..01000012..",
        "...011112...",
      ],
      true,
    );
    // tay trái buông lên gối; tay phải gập, bàn tay áp má
    c.limb(4, 17, 3, 24, 1, 1, P.da);
    c.limb(12, 23, 13, 18, 1, 0.9, P.da);
    c.limb(13, 18, 11, 13, 0.9, 0.9, P.da);
    luoi(c, P, 6, 17, ["2..2", ".22."]);
    for (const [x, y] of [
      [5, 15],
      [6, 15],
      [3, 23],
      [4, 23],
    ])
      c.put(x, y, P.reu, 0, 1);
    void R;
  },
};

/** Vẽ một cảnh. `w` / `h` = `Chân` rộng / `Cao` (ô); màu gốc `da`, `go`, `mai`, `reu`. */
export function veCanh({
  loai,
  id,
  w = 1,
  h = 2,
  da = 0xb3aca0,
  go = 0x8a6444,
  mai = 0x6a4a3a,
  reu = 0x628048,
  seed,
}) {
  const bangRieng = loai === "khac" ? KHAC_CANH : loai === "tuong" ? TUONG_THU : undefined;
  const fn = (id ? bangRieng?.[id.split(".").pop()] : undefined) ?? LOAI[loai];
  if (!fn) throw new Error(`veCanh: chưa có loại '${loai}'`);
  const c = new Canvas(16 * w, 16 * h);
  const P = {
    da: c.use(da),
    go: c.use(go),
    mai: c.use(mai),
    reu: c.use(reu),
    lua: c.use(0xffd98a),
    trang: c.use(0xf4f0e6),
    toi: c.use(0x3a2c26),
  };
  fn(c, rng(seed), P, { id: id ?? seed, w, h });
  return c.finish();
}
export const LOAI_CANH = Object.keys(LOAI);
