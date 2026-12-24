// CHÂN DUNG hộp thoại 128x128 tự vẽ (CD-01..07, #2378), thay ảnh Xianxia Pixel Pack của bảy NPC đầu tiên. Nhìn chếch ba phần tư sang phải
// (quay về khung lời thoại), đèn trên-trái; màu áo, mũ, đồ cầm theo ĐÚNG thân NPC-01..08 tự làm để nhìn hộp thoại nhận ra người ngoài bản đồ.
// Riêng Hà lão là BÀ lão (người dùng chốt, QUYET_DINH_M3 mục 89).
import { buou, cung, dai, nep, soi, Tranh, VIEN } from "./chan-dung-khung.mjs";

export const DA = {
  gia: dai(0x7a4438, 0xdda884, 0xfae0c0),
  ram: dai(0x5e2e22, 0xb8744c, 0xe8b084),
  hong: dai(0x7e4034, 0xe0a67e, 0xffe0ba),
};
export const BAC = dai(0x5c6070, 0xbfc0c4, 0xfaf8f0);
export const XAM = dai(0x34363e, 0x7c7e86, 0xb8bac0);
export const DEN = dai(0x120e16, 0x342c36, 0x6c6070);
export const GO = dai(0x3a2014, 0x80502c, 0xc08a50);
export const VANG = dai(0x6a3c10, 0xd09a30, 0xffe890);
export const THEP = dai(0x2c3444, 0x7e8c9e, 0xe4eef6);

/** Khuôn mặt ba phần tư: hộp sọ + tai + mắt mũi miệng. `o`: da, mập (px), tuổi 0..1, mắt, mày, miệng. */
export function mat(t, o) {
  const m = o.map ?? 0;
  const g = o.tuoi ?? 0;
  const S = o.da;
  // cổ
  const co = t.hinh(
    [
      [49 - m, 60],
      [76, 66],
      [77 + m, 84],
      [74, 102],
      [56, 102],
      [48 - m, 84],
    ],
    S,
    { phong: 14, them: buou([[66, 76, 18, 9, -0.5]]) },
  );
  // tai gần
  t.hinh(
    [
      [46 - m, 45],
      [41 - m, 43],
      [38 - m, 48],
      [40 - m, 56],
      [43 - m, 62],
      [48 - m, 59],
    ],
    S,
    { phong: 4 },
  );
  t.net(
    [
      [45 - m, 48],
      [41 - m, 48],
      [43 - m, 55],
    ],
    S[1],
    1,
  );
  const da = t.hinh(
    [
      [58, 16],
      [73, 18],
      [82, 28],
      [84, 40],
      [82.5, 46],
      [85 + m * 0.6, 54],
      [83 + m, 63],
      [78 + m * 0.6, 72 + m * 0.4],
      [70, 78 + m * 0.4],
      [61, 76 + m * 0.4],
      [51 - m, 69],
      [45 - m, 57],
      [43, 40],
      [47, 25],
    ],
    S,
    {
      phong: 20,
      them: buou([
        [58, 45, 8, 4, -0.2 - g * 0.06], // hốc mắt gần
        [79, 45, 5, 4, -0.1 - g * 0.06],
        [84, 54, 8, 26, 0.26], // nửa mặt khuất: bớt tối để còn thấy nét
        [73, 53, 1.8, 6, 0.22], // sống mũi
        [77.4, 54, 1.1, 5, -0.24], // khuất mũi
        [74, 64, 5, 1.8, -0.2], // dưới mũi
        [57, 57, 8, 6, 0.1], // gò má
        [53, 66, 5, 4, -g * 0.08], // hóp má
        [73, 73, 4, 1.4, -0.14], // dưới môi
        [71, 69, 11, 8, 0.2], // quanh miệng: kéo sáng lại
        [68, 80, 12, 4, 0.12],
      ]),
    },
  );
  const net = S[0];
  // mũi: cánh gần, đầu mũi, lỗ mũi
  t.net(
    [
      [77.4, 51],
      [78.6, 54],
      [80, 58],
      [79, 61],
    ],
    S[0],
    1,
    da,
  );
  t.net(
    [
      [79, 61],
      [76, 62.5],
      [73, 61.5],
    ],
    net,
    1,
    da,
  );
  t.net(
    [
      [70, 57],
      [68.5, 60],
      [70, 62],
    ],
    S[1],
    1,
    da,
  );
  t.s.set(72, 62, net);
  t.s.set(74, 57, S[5]);
  t.s.set(75, 58, S[5]);
  t.s.set(74, 58, S[5]);
  // mắt
  const M = {
    k: 0x1c1218,
    w: 0xf6efe4,
    i: o.mong ?? 0x5a3420,
    p: 0x140c10,
    s: S[1],
    g: 0xffffff,
    d: 0xc9bcb4,
  };
  const [gan, xa] = MAT[o.mat ?? "thuong"];
  t.dau(53, 44, gan, M);
  t.dau(75, 44, xa, M);
  // mày
  const MA = o.may ?? DEN;
  const [ya, yb, yc] = o.mayY ?? [41, 38, 41];
  const rm = o.mayRong ?? 2.4;
  t.net(
    [
      [51, ya],
      [57, yb],
      [66, yc],
    ],
    MA[1],
    [1.4, rm + 1, rm],
  );
  t.net(
    [
      [53, ya - 1],
      [58, yb - 0.4],
      [65, yc - 0.8],
    ],
    MA[3],
    [1, rm - 1, 1],
  );
  t.net(
    [
      [75, yc],
      [79, yb + 0.6],
      [83, ya],
    ],
    MA[1],
    [rm, rm, 1],
  );
  t.net(
    [
      [76, yc - 0.8],
      [79, yb],
    ],
    MA[3],
    1,
  );
  // miệng
  const c = o.cuoi ?? 0;
  if (!o.giauMieng) {
    t.net(
      [
        [66, 68.4 - c],
        [70, 68.4 + c * 0.4],
        [74, 68 + c * 0.4],
        [79, 68 - c],
      ],
      net,
      1,
      da,
    );
    t.net(
      [
        [69, 70.4],
        [73, 70.8],
        [76, 70],
      ],
      o.moi ?? S[2],
      1.6,
      da,
    );
  }
  // nếp nhăn theo tuổi
  if (g > 0.4) {
    const nhan = S[g > 0.8 ? 1 : 2];
    t.net(
      [
        [68, 60],
        [65, 64],
        [64, 68],
      ],
      nhan,
      1,
      da,
    );
    t.net(
      [
        [54, 51],
        [58, 52.4],
        [63, 51.4],
      ],
      nhan,
      1,
      da,
    );
    t.net(
      [
        [50, 47],
        [48, 49],
      ],
      nhan,
      1,
      da,
    );
  }
  if (g > 0.6)
    for (const y of [30, 34])
      t.net(
        [
          [57, y],
          [65, y - 1.4],
          [75, y],
        ],
        S[2],
        1,
        da,
      );
  return { da, co };
}
/** Mắt gần (11 cột) và mắt xa (8 cột). */
const MAT = {
  thuong: [
    ["..kkkkkkk..", ".kwwipiwdk.", "k.wwpgpwd..", "..dwipiw...", "....sss...."],
    [".kkkkkk.", "kwipiwk.", ".wpgpw..", ".wipid..", "..sss..."],
  ],
  hien: [
    ["...kkkkk...", ".kkipppikk.", "k.wwpgpwd.k", "..ssssss..."],
    ["..kkkk..", "kkpppkk.", ".wpgpwk.", "..sss..."],
  ],
  du: [
    ["kk.........", ".kkkkkkkk..", "..kwipgpwk.", "...wwipiw..", "....ssss..."],
    [".....kk.", ".kkkkk..", "kipgpk..", ".wipw...", "..sss..."],
  ],
};

/** Bàn tay nắm cán, bốn đốt ngón; (x, y) là góc trên-trái, khoảng 17x18. */
function nam(t, x, y, S) {
  const m = t.hinh(
    [
      [x + 3, y + 1],
      [x + 12, y],
      [x + 17, y + 4],
      [x + 17, y + 14],
      [x + 12, y + 18],
      [x + 4, y + 18],
      [x, y + 12],
      [x, y + 5],
    ],
    S,
    { phong: 6 },
  );
  for (const j of [5, 9, 13])
    t.net(
      [
        [x + 6, y + j],
        [x + 11, y + j + 0.6],
        [x + 16, y + j],
      ],
      S[0],
      1,
      m,
    );
  t.net(
    [
      [x + 5, y + 3],
      [x + 6, y + 9],
      [x + 4, y + 15],
    ],
    S[1],
    1,
    m,
  );
  return m;
}

/** Danh sách điểm viết gọn: "x,y x,y ...". */
const P = (s) => s.split(" ").map((p) => p.split(",").map(Number));
/** Bàn tay nắm cán thấy RÕ bốn ngón vòng qua và ngón cái đè lên; (x, y) là góc trên-trái, khoảng 18x20. */
export function namNgon(t, x, y, S) {
  t.hinh(P(`${x + 1},${y + 4} ${x + 8},${y} ${x + 15},${y + 2} ${x + 17},${y + 12} ${x + 12},${y + 20} ${x + 3},${y + 19} ${x - 1},${y + 12}`), S, { phong: 7, nen: -0.12 }); // prettier-ignore
  for (let i = 0; i < 4; i++)
    t.bauDuc(x + 11 - i * 0.7, y + 4 + i * 4.4, 6.4 - i * 0.5, 2.7, S, { phong: 3, vien: S[0] });
  t.hinh(P(`${x},${y + 8} ${x + 3},${y + 2} ${x + 9},${y - 2} ${x + 11},${y + 1} ${x + 6},${y + 6} ${x + 4},${y + 12}`), S, { phong: 3, vien: S[0], nen: 0.06 }); // prettier-ignore
}
/** Thân áo: vai rộng `v`, vạt chéo cổ, nếp vải chung. Trả mặt nạ thân. */
export function than(t, mau, { v = 0, them, vai = 0 } = {}) {
  return t.hinh(
    [
      [46, 84],
      [30 - v, 91 + vai],
      [14 - v, 100 + vai],
      [6 - v, 114],
      [2 - v, 140],
      [126 + v, 140],
      [121 + v, 114],
      [110 + v, 100 + vai],
      [96 + v, 92 + vai],
      [80, 86],
      [64, 92],
    ],
    mau,
    {
      phong: 16,
      them: cung(
        nep([
          [
            [
              [24, 98],
              [22, 112],
              [25, 130],
            ],
            3,
            0.34,
          ],
          [
            [
              [37, 96],
              [34, 112],
              [30, 130],
            ],
            2.4,
            0.22,
          ],
          [
            [
              [104, 98],
              [107, 112],
              [104, 130],
            ],
            3,
            0.3,
          ],
          [
            [
              [92, 98],
              [96, 114],
              [98, 130],
            ],
            2.4,
            0.2,
          ],
          [
            [
              [52, 104],
              [50, 116],
              [54, 130],
            ],
            2.4,
            0.22,
          ],
          [
            [
              [82, 106],
              [84, 118],
              [80, 130],
            ],
            2.4,
            0.2,
          ],
        ]),
        them ?? (() => 0),
      ),
    },
  );
}
/** Áo lót + hai vạt chéo có nẹp. */
export function coAo(t, lot, nepMau, rong = 7) {
  t.hinh(
    [
      [46, 84],
      [64, 96],
      [80, 84],
      [76, 104],
      [66, 116],
      [54, 102],
    ],
    lot,
    { phong: 8, nen: -0.08 },
  );
  // vạt phải nằm dưới, vạt trái đè lên
  t.hinh(
    [
      [79, 80],
      [79 + rong, 86],
      [80, 104],
      [66, 124],
      [58, 120],
      [72, 103],
    ],
    nepMau,
    { phong: 4 },
  );
  return t.hinh(
    [
      [47, 80],
      [47 - rong, 87],
      [54, 106],
      [72, 126],
      [76, 140],
      [86, 140],
      [80, 120],
      [62, 102],
    ],
    nepMau,
    { phong: 4 },
  );
}
export const trucRau = (cx, rong) => (x, y) =>
  (x - cx) / Math.max(4, rong - Math.max(0, y - 74) * 0.16);

/** CD-01 Lâm Thanh Tùng, trưởng trấn: tóc búi, mày râu bạc dài, áo nâu nẹp vàng, trượng đầu ngọc. */
function truongTran() {
  const t = new Tranh();
  // trượng sau vai phải
  t.hinh(
    [
      [105, 34],
      [111, 34],
      [112, 140],
      [104, 140],
    ],
    GO,
    { phong: 3, thang: true },
  );
  t.hinh(
    [
      [98, 30],
      [104, 38],
      [112, 38],
      [118, 30],
      [116, 26],
      [110, 33],
      [106, 33],
      [100, 26],
    ],
    VANG,
    { phong: 3 },
  );
  t.bauDuc(108, 20, 10, 10, dai(0x8a5a10, 0xf0c040, 0xfffbd0), { phong: 10 });
  t.s.set(104, 15, 0xffffff);
  t.s.set(105, 15, 0xffffff);
  t.s.set(104, 16, 0xffffff);
  // tóc sau
  t.hinh(
    [
      [52, 14],
      [40, 26],
      [36, 44],
      [37, 66],
      [42, 84],
      [52, 84],
      [56, 40],
    ],
    BAC,
    { phong: 8, them: soi((x) => x / 9), nen: -0.12 },
  );
  than(t, dai(0x2e1a14, 0x7e5636, 0xb88a58));
  mat(t, {
    da: DA.gia,
    tuoi: 0.9,
    mat: "hien",
    may: BAC,
    mayY: [43, 37, 39],
    mayRong: 3.4,
    giauMieng: true,
  });
  coAo(t, dai(0x5a4630, 0xc4a878, 0xf0dcb0), VANG);
  // tóc trên + búi
  t.hinh(
    [
      [60, 13],
      [74, 15],
      [82, 25],
      [80, 27],
      [70, 22],
      [58, 25],
      [50, 34],
      [47, 48],
      [42, 46],
      [41, 32],
      [48, 19],
    ],
    BAC,
    { phong: 8, them: soi((x, y) => (x * 0.5 + y) / 11) },
  );
  t.bauDuc(60, 8, 11, 8, BAC, { phong: 8, them: soi((x, y) => (x + y * 0.4) / 8) });
  t.hinh(
    [
      [50, 11],
      [60, 15],
      [71, 12],
      [72, 16],
      [60, 20],
      [49, 16],
    ],
    VANG,
    { phong: 3 },
  );
  t.net(
    [
      [42, 17],
      [60, 14],
      [79, 10],
    ],
    GO[1],
    2,
  );
  t.net(
    [
      [42, 16.6],
      [60, 13.6],
      [78, 9.6],
    ],
    GO[4],
    1,
  );
  // râu dài
  t.hinh(
    [
      [50, 62],
      [56, 68],
      [64, 66],
      [73, 64],
      [80, 66],
      [84, 62],
      [83, 76],
      [79, 92],
      [73, 108],
      [69, 122],
      [64, 108],
      [57, 94],
      [51, 78],
    ],
    BAC,
    { phong: 12, them: soi(trucRau(69, 18), 2) },
  );
  t.hinh(
    [
      [73, 63],
      [66, 65],
      [60, 72],
      [57, 84],
      [63, 80],
      [70, 71],
      [74, 68],
      [79, 73],
      [82, 82],
      [84, 72],
      [80, 65],
    ],
    BAC,
    { phong: 5, nen: 0.1, vien: BAC[1] },
  );
  t.net(
    [
      [70, 71],
      [73, 72],
      [76, 71],
    ],
    DA.gia[1],
    1.6,
  );
  namNgon(t, 99, 98, DA.gia);
  return t.s;
}

/** CD-02 Hà lão, BÀ lão dược sư: tóc bạc búi thấp cài trâm gỗ, áo lục, bó linh thảo. */
function haLao() {
  const t = new Tranh();
  const LUC = dai(0x12301f, 0x35784a, 0x7cc07e);
  t.bauDuc(37, 34, 13, 13, BAC, {
    phong: 12,
    them: soi((x, y) => Math.atan2(y - 34, x - 37) * 1.2 + Math.hypot(x - 37, y - 34) / 9),
    nen: -0.05,
  });
  t.net(
    [
      [20, 26],
      [38, 33],
      [52, 38],
    ],
    GO[0],
    3,
  );
  t.net(
    [
      [20, 25.4],
      [38, 32.4],
    ],
    GO[4],
    1,
  );
  t.bauDuc(20, 26, 3.4, 3.4, dai(0x6a1420, 0xc83838, 0xff9a80), { phong: 3 });
  than(t, LUC, { v: -6 });
  mat(t, {
    da: DA.gia,
    tuoi: 1,
    mat: "thuong",
    may: XAM,
    mayY: [41, 38.5, 40.5],
    mayRong: 1.6,
    cuoi: 1.6,
    moi: 0xb8604e,
  });
  t.net(
    [
      [62, 74],
      [68, 76],
      [74, 75],
    ],
    DA.gia[2],
    1,
  );
  coAo(t, dai(0x5a5440, 0xd0c4a0, 0xfaf4dc), dai(0x2a5a34, 0x86bc72, 0xdcf0b0));
  t.hinh(
    [
      [62, 11],
      [75, 14],
      [84, 25],
      [84, 32],
      [78, 25],
      [70, 22],
      [60, 27],
      [52, 35],
      [47, 46],
      [41, 47],
      [40, 32],
      [47, 18],
    ],
    BAC,
    { phong: 10, them: soi((x, y) => (x * 0.55 + y) / 12) },
  );
  // dây túi thuốc
  t.hinh(
    [
      [96, 92],
      [102, 96],
      [52, 140],
      [42, 140],
    ],
    GO,
    { phong: 3, thang: true },
  );
  // bó linh thảo trong tay
  const LA = dai(0x1e5a2c, 0x5cc060, 0xd0ffa0);
  for (const [x, y, gx] of [
    [90, 72, 100],
    [98, 62, 102],
    [108, 60, 103],
    [117, 68, 105],
    [121, 80, 106],
  ]) {
    t.net(
      [
        [gx, 112],
        [(x + gx) / 2, (y + 112) / 2],
        [x, y],
      ],
      LUC[1],
      2,
    );
    const dx = (x - gx) / 24;
    for (const k of [0, 12, 23]) {
      const px = x + ((gx - x) * k) / 46;
      const py = y + k;
      t.hinh(
        [
          [px, py + 3],
          [px - 7 + dx * 2, py - 1],
          [px - 5 + dx * 4, py - 8],
          [px + dx * 2, py - 3],
        ],
        LA,
        { phong: 3, vien: LUC[0] },
      );
      t.hinh(
        [
          [px, py + 3],
          [px + 7 + dx * 2, py - 1],
          [px + 5 + dx * 4, py - 8],
          [px + dx * 2, py - 3],
        ],
        LA,
        { phong: 3, vien: LUC[0], nen: -0.12 },
      );
    }
  }
  for (const [x, y] of [
    [98, 54],
    [109, 52],
  ])
    t.bauDuc(x, y, 3.6, 3.6, dai(0x8a2050, 0xf07aa0, 0xffe0e8), { phong: 4 });
  nam(t, 95, 100, DA.gia);
  t.hinh(
    [
      [93, 118],
      [112, 117],
      [122, 140],
      [88, 140],
    ],
    LUC,
    { phong: 8 },
  );
  return t.s;
}

/** CD-03 Thiết Ngưu, thợ rèn: da rám, mặt nhẵn, vai trần rộng, khăn trán, tạp dề da, búa sắt vác vai. */
function thietNguu() {
  const t = new Tranh();
  const S = DA.ram;
  t.hinh(
    [
      [44, 20],
      [40, 34],
      [40, 52],
      [46, 58],
      [52, 40],
    ],
    DEN,
    { phong: 7 },
  );
  // cán búa sau vai trái
  t.hinh(
    [
      [20, 36],
      [26, 33],
      [52, 118],
      [45, 120],
    ],
    GO,
    { phong: 3, thang: true },
  );
  // vai trần + bắp tay
  than(t, S, { v: 6, vai: -5 });
  // áo đỏ ba lỗ
  t.hinh(
    [
      [42, 83],
      [24, 88],
      [29, 112],
      [26, 140],
      [108, 140],
      [103, 112],
      [107, 88],
      [86, 83],
      [66, 98],
    ],
    dai(0x3c0e10, 0x9a3428, 0xd86a48),
    {
      phong: 12,
      them: nep([
        [
          [
            [40, 94],
            [44, 108],
            [42, 126],
          ],
          3,
          0.3,
        ],
        [
          [
            [92, 94],
            [90, 110],
            [94, 126],
          ],
          3,
          0.3,
        ],
      ]),
    },
  );
  // tạp dề
  const TD = dai(0x1e120e, 0x5a3a28, 0x92684a);
  t.hinh(
    [
      [36, 88],
      [42, 86],
      [50, 108],
      [43, 110],
    ],
    TD,
    { phong: 3 },
  );
  t.hinh(
    [
      [90, 86],
      [96, 89],
      [90, 110],
      [82, 108],
    ],
    TD,
    { phong: 3 },
  );
  t.hinh(
    [
      [40, 107],
      [92, 107],
      [98, 140],
      [34, 140],
    ],
    TD,
    {
      phong: 6,
      thang: true,
      them: buou([
        [56, 118, 7, 4, -0.18],
        [80, 126, 8, 3, -0.16],
        [70, 114, 6, 3, 0.12],
      ]),
    },
  );
  for (const x of [46, 86]) t.bauDuc(x, 112, 2.6, 2.6, THEP, { phong: 3 });
  mat(t, {
    da: S,
    map: 1.5,
    mat: "du",
    may: DEN,
    mayY: [38, 38.6, 42],
    mayRong: 3.6,
    moi: 0x9c5440,
  });
  // tóc + khăn trán
  t.hinh(
    [
      [60, 8],
      [74, 11],
      [83, 23],
      [84, 31],
      [70, 27],
      [54, 30],
      [45, 44],
      [40, 40],
      [41, 24],
      [48, 13],
    ],
    DEN,
    { phong: 12, them: soi((x, y) => (x * 0.7 + y) / 12) },
  );
  t.bauDuc(58, 8, 9, 7, DEN, { phong: 7, them: soi((x) => x / 7) });
  const KH = dai(0x6e6450, 0xd4c8a4, 0xfffbe4);
  t.hinh(
    [
      [39, 40],
      [48, 28],
      [62, 22],
      [76, 23],
      [85, 29],
      [85, 35],
      [74, 30],
      [62, 30],
      [50, 36],
      [42, 47],
    ],
    KH,
    { phong: 4 },
  );
  t.hinh(
    [
      [42, 40],
      [34, 38],
      [24, 44],
      [30, 47],
      [40, 46],
    ],
    KH,
    { phong: 3 },
  );
  t.hinh(
    [
      [42, 43],
      [34, 48],
      [29, 58],
      [36, 56],
      [43, 48],
    ],
    KH,
    { phong: 3, nen: -0.1 },
  );
  // đầu búa
  t.hinh(
    [
      [4, 25],
      [36, 13],
      [42, 29],
      [10, 41],
    ],
    THEP,
    { phong: 5, thang: true },
  );
  t.net(
    [
      [33, 16],
      [38, 29],
    ],
    THEP[1],
    1,
  );
  t.net(
    [
      [8, 26],
      [13, 39],
    ],
    THEP[1],
    1,
  );
  nam(t, 33, 90, S);
  t.hinh(
    [
      [33, 104],
      [48, 106],
      [44, 126],
      [30, 140],
      [8, 140],
      [16, 120],
    ],
    S,
    { phong: 9 },
  );
  // tàn lửa
  for (const [x, y, c] of [
    [110, 52, 0xffc040],
    [116, 66, 0xff7a28],
    [104, 72, 0xffe890],
    [120, 40, 0xff7a28],
    [108, 30, 0xffc040],
  ]) {
    t.s.set(x, y, c);
    t.s.set(x, y - 1, c);
  }
  return t.s;
}

/** Khung gùi hàng sau lưng của lái buôn. */
export function gui(t, vai) {
  t.hinh(
    [
      [8, 46],
      [30, 40],
      [36, 110],
      [6, 110],
    ],
    GO,
    {
      phong: 6,
      thang: true,
      them: (x, y) => ((y + (x >> 2)) % 7 < 2 ? -0.28 : (x + y) % 9 < 1 ? 0.12 : 0),
    },
  );
  t.bauDuc(14, 42, 9, 7, vai[0], { phong: 6 });
  t.bauDuc(28, 36, 9, 8, vai[1], { phong: 6 });
  // lõi cuộn vải
  for (const [i, x, y] of [
    [0, 14, 42],
    [1, 28, 36],
  ]) {
    t.bauDuc(x, y, 5, 4, vai[i], { phong: 3, vien: vai[i][1] });
    t.s.set(x, y, VIEN);
    t.s.set(x + 1, y, VIEN);
  }
}
/** Xâu tiền đồng giơ trong tay. */
function xauTien(t, x, y, S, tay = nam) {
  t.net(
    [
      [x, y - 34],
      [x + 1, y - 10],
      [x, y + 4],
    ],
    0x9a2a28,
    1.4,
  );
  for (let i = 0; i < 4; i++) {
    t.bauDuc(x + (i & 1), y - 30 + i * 8, 7, 5.4, VANG, { phong: 4 });
    t.dau(x - 1 + (i & 1), y - 31 + i * 8, ["kkk", "k.k", "kkk"], { k: VANG[0] });
  }
  return tay(t, x - 9, y, S);
}
export const cungTayAo = (t, mau, vien) => {
  t.hinh(
    [
      [96, 116],
      [114, 114],
      [124, 140],
      [88, 140],
    ],
    mau,
    { phong: 8 },
  );
  t.hinh(
    [
      [95, 114],
      [115, 112],
      [117, 119],
      [95, 121],
    ],
    vien,
    { phong: 3 },
  );
};

/** CD-04 Mạc Thông, lái buôn Thanh Lộ: mặt tròn, ria mép, mũ quả dưa tím, gùi vải đỏ, xâu tiền. */
function macThong() {
  const t = new Tranh();
  const TIM = dai(0x22143c, 0x624a92, 0xa890d0);
  gui(t, [dai(0x5a1418, 0xc84838, 0xffa078), VANG]);
  t.hinh(
    [
      [42, 26],
      [38, 44],
      [42, 62],
      [50, 64],
      [54, 36],
    ],
    DEN,
    { phong: 6 },
  );
  than(t, TIM, { v: 2 });
  mat(t, {
    da: DA.hong,
    map: 4,
    mat: "hien",
    may: DEN,
    mayY: [40, 36.6, 39],
    mayRong: 2.6,
    cuoi: 2,
    moi: 0xc4705c,
  });
  t.net(
    [
      [62, 76.6],
      [69, 80],
      [76, 78],
    ],
    DA.hong[2],
    1,
  );
  coAo(t, dai(0x5a4e6a, 0xd0c4dc, 0xffffff), VANG);
  // quai gùi
  t.hinh(
    [
      [30, 90],
      [38, 87],
      [44, 140],
      [34, 140],
    ],
    GO,
    { phong: 3, thang: true },
  );
  // ria mép vểnh
  for (const p of [
    [
      [73, 65.4],
      [67, 66],
      [62, 68],
      [59, 64],
    ],
    [
      [75, 65.4],
      [80, 66],
      [84, 67],
      [87, 63],
    ],
  ])
    t.net(p, DEN[0], [3, 2.4, 1]);
  t.net(
    [
      [72, 65],
      [67, 65.4],
    ],
    DEN[3],
    1,
  );
  t.hinh(
    [
      [68, 75],
      [73, 74],
      [76, 76],
      [73, 84],
      [70, 83],
    ],
    DEN,
    { phong: 4 },
  );
  // tóc mai + mũ
  t.hinh(
    [
      [42, 32],
      [49, 32],
      [49, 44],
      [46, 52],
      [42, 46],
    ],
    DEN,
    { phong: 4 },
  );
  t.hinh(
    [
      [41, 30],
      [42, 17],
      [52, 7],
      [65, 4],
      [77, 8],
      [85, 18],
      [86, 30],
      [64, 26],
    ],
    TIM,
    {
      phong: 14,
      them: nep([
        [
          [
            [64, 5],
            [57, 14],
            [54, 28],
          ],
          1.6,
          0.3,
        ],
        [
          [
            [66, 5],
            [75, 14],
            [77, 28],
          ],
          1.6,
          0.3,
        ],
      ]),
    },
  );
  t.hinh(
    [
      [39, 28],
      [52, 23],
      [66, 22],
      [80, 24],
      [88, 29],
      [88, 36],
      [78, 31],
      [66, 29],
      [52, 30],
      [40, 36],
    ],
    VANG,
    { phong: 4 },
  );
  t.bauDuc(65, 3, 4.6, 4, VANG, { phong: 4 });
  t.bauDuc(76, 27, 4, 4.6, dai(0x0e4a40, 0x40c0a0, 0xd0fff0), { phong: 4 });
  xauTien(t, 106, 98, DA.hong);
  cungTayAo(t, TIM, VANG);
  return t.s;
}

/** CD-05 Lôi Báo, trạm úy: mũ da nẹp thép, râu quai nón ngắn, giáp da đinh tán trên áo ô-liu, giáo tua đỏ. */
function loiBao() {
  const t = new Tranh();
  const S = DA.ram;
  const OL = dai(0x1a2814, 0x55702c, 0x9cb45c);
  const GIAP = dai(0x24160e, 0x6e5032, 0xaa8456);
  // giáo
  t.hinh(
    [
      [106, 40],
      [111, 40],
      [112, 140],
      [105, 140],
    ],
    GO,
    { phong: 3, thang: true },
  );
  t.hinh(
    [
      [108.5, 0],
      [116, 18],
      [112, 32],
      [105, 32],
      [101, 18],
    ],
    THEP,
    { phong: 7, thang: true },
  );
  t.net(
    [
      [108.5, 3],
      [108.5, 30],
    ],
    THEP[5],
    1,
  );
  t.hinh(
    [
      [102, 32],
      [115, 32],
      [118, 50],
      [113, 46],
      [109, 54],
      [105, 46],
      [99, 50],
    ],
    dai(0x5a0e14, 0xc83028, 0xff8060),
    { phong: 5, them: soi((x) => x / 5) },
  );
  t.hinh(
    [
      [44, 24],
      [39, 42],
      [42, 62],
      [52, 66],
      [54, 34],
    ],
    DEN,
    { phong: 6 },
  );
  than(t, OL, { v: 2 });
  mat(t, { da: S, map: 1, mat: "du", may: DEN, mayY: [37, 38, 42], mayRong: 3.4, tuoi: 0.5 });
  t.hinh(
    [
      [45, 56],
      [51, 65],
      [60, 69],
      [65, 65],
      [73, 63.6],
      [80, 65],
      [84, 60],
      [83, 71],
      [78, 80],
      [70, 86],
      [61, 82],
      [49, 71],
    ],
    DEN,
    { phong: 9, them: soi(trucRau(69, 16), 1.6, 0.2) },
  );
  t.net(
    [
      [68, 69],
      [73, 69.6],
      [78, 68.6],
    ],
    S[2],
    1.8,
  );
  t.net(
    [
      [67, 68],
      [73, 68],
      [79, 67.6],
    ],
    VIEN,
    1,
  );
  // sẹo
  t.net(
    [
      [56, 52],
      [59, 57],
      [60, 62],
    ],
    S[5],
    1,
  );
  t.net(
    [
      [57, 52],
      [60, 57],
      [61, 62],
    ],
    S[1],
    1,
  );
  // giáp ngực da + cầu vai
  t.hinh(
    [
      [42, 88],
      [56, 96],
      [70, 98],
      [84, 90],
      [94, 96],
      [98, 140],
      [34, 140],
      [34, 98],
    ],
    GIAP,
    {
      phong: 8,
      them: nep([
        [
          [
            [38, 116],
            [66, 120],
            [96, 114],
          ],
          2,
          0.4,
        ],
      ]),
    },
  );
  for (const [x, y] of [
    [43, 99],
    [57, 105],
    [72, 106],
    [87, 99],
    [42, 124],
    [58, 128],
    [74, 128],
    [90, 122],
  ])
    t.bauDuc(x, y, 2.4, 2.4, THEP, { phong: 3 });
  t.hinh(
    [
      [46, 82],
      [58, 90],
      [70, 92],
      [80, 84],
      [84, 92],
      [72, 101],
      [56, 99],
      [42, 90],
    ],
    OL,
    { phong: 5 },
  );
  for (const [cx, a] of [
    [20, 1],
    [112, -1],
  ]) {
    t.hinh(
      [
        [cx - 18, 106],
        [cx - 10 * a - 2, 92],
        [cx + 6 * a, 88],
        [cx + 17, 98],
        [cx + 17, 114],
        [cx, 121],
        [cx - 17, 118],
      ],
      GIAP,
      { phong: 9 },
    );
    // hai lớp phiến da chồng lên phiến gốc
    t.hinh(
      [
        [cx - 17, 108],
        [cx - 13, 97],
        [cx, 91],
        [cx + 13, 95],
        [cx + 17, 108],
        [cx, 113],
      ],
      GIAP,
      { phong: 7 },
    );
    t.hinh(
      [
        [cx - 14, 98],
        [cx - 9, 90],
        [cx + 2, 86],
        [cx + 13, 93],
        [cx + 14, 100],
        [cx, 103],
      ],
      GIAP,
      { phong: 6 },
    );
    for (const d of [-10, 0, 10])
      t.bauDuc(cx + d, 107 + (d === 0 ? 2 : 0), 1.8, 1.8, THEP, { phong: 3 });
  }
  // mũ
  t.hinh(
    [
      [40, 34],
      [41, 18],
      [51, 7],
      [64, 4],
      [77, 8],
      [85, 19],
      [86, 32],
      [64, 27],
    ],
    GIAP,
    {
      phong: 13,
      them: nep([
        [
          [
            [63, 5],
            [56, 14],
            [54, 28],
          ],
          1.6,
          0.34,
        ],
        [
          [
            [67, 5],
            [75, 14],
            [76, 28],
          ],
          1.6,
          0.34,
        ],
      ]),
    },
  );
  t.hinh(
    [
      [41, 34],
      [50, 34],
      [49, 48],
      [47, 60],
      [41, 62],
      [37, 50],
    ],
    GIAP,
    { phong: 5 },
  );
  t.hinh(
    [
      [38, 30],
      [52, 24],
      [66, 23],
      [80, 25],
      [88, 31],
      [88, 38],
      [78, 33],
      [66, 31],
      [52, 32],
      [39, 39],
    ],
    THEP,
    { phong: 4 },
  );
  t.hinh(
    [
      [60, 5],
      [64, -4],
      [69, 5],
      [66, 9],
    ],
    THEP,
    { phong: 3 },
  );
  nam(t, 100, 96, S);
  cungTayAo(t, OL, GIAP);
  return t.s;
}

/** CD-06 Tống Vân Hạc, trạm trưởng Vọng Sương: nho sinh già, khăn nho sẫm, râu bạc ngắn, áo lam xám, đèn lồng. */
function tongVanHac() {
  const t = new Tranh();
  const LAM = dai(0x142434, 0x47708a, 0x94c0cc);
  // dải khăn buông sau
  t.hinh(
    [
      [40, 28],
      [30, 36],
      [24, 58],
      [22, 82],
      [31, 78],
      [36, 56],
      [44, 44],
    ],
    dai(0x1c3460, 0x5480c0, 0xb0d4f4),
    { phong: 5 },
  );
  t.hinh(
    [
      [52, 16],
      [41, 28],
      [38, 46],
      [42, 64],
      [50, 66],
      [54, 36],
    ],
    BAC,
    { phong: 7, nen: -0.1, them: soi((x) => x / 8) },
  );
  // gậy + đèn lồng
  t.hinh(
    [
      [118, 24],
      [123, 24],
      [124, 140],
      [118, 140],
    ],
    GO,
    { phong: 3, thang: true },
  );
  t.net(
    [
      [121, 26],
      [116, 18],
      [106, 18],
      [104, 26],
    ],
    GO[1],
    3,
  );
  t.net(
    [
      [120, 24],
      [115, 17.4],
      [106, 17.4],
    ],
    GO[4],
    1,
  );
  t.hinh(
    [
      [95, 31],
      [113, 31],
      [117, 45],
      [113, 60],
      [95, 60],
      [91, 45],
    ],
    dai(0xb05a18, 0xffc850, 0xfffbdc),
    { phong: 12, nen: 0.12, them: buou([[104, 46, 8, 10, 0.3]]) },
  );
  for (const x of [98, 104, 110])
    t.net(
      [
        [x, 32],
        [x + (x - 104) * 0.5, 45],
        [x, 59],
      ],
      0xc87820,
      1,
    );
  t.hinh(
    [
      [93, 27],
      [115, 27],
      [115, 32],
      [93, 32],
    ],
    GO,
    { phong: 2, thang: true },
  );
  t.hinh(
    [
      [93, 59],
      [115, 59],
      [115, 64],
      [93, 64],
    ],
    GO,
    { phong: 2, thang: true },
  );
  t.net(
    [
      [104, 64],
      [104, 76],
    ],
    0xc83028,
    3,
  );
  than(t, LAM);
  mat(t, {
    da: DA.gia,
    tuoi: 0.8,
    mat: "thuong",
    may: BAC,
    mayY: [42, 38.6, 40],
    mayRong: 2.6,
    giauMieng: true,
  });
  coAo(t, dai(0x4c5a6c, 0xbccad6, 0xffffff), dai(0x5a748c, 0xb4d0dc, 0xffffff));
  // râu ngắn ba chòm
  t.hinh(
    [
      [50, 64],
      [57, 69],
      [64, 67],
      [73, 64.6],
      [80, 66],
      [84, 62],
      [82, 76],
      [77, 88],
      [71, 97],
      [64, 90],
      [55, 78],
    ],
    BAC,
    { phong: 10, them: soi(trucRau(69, 16), 1.8) },
  );
  t.hinh(
    [
      [73, 63.6],
      [66, 65],
      [60, 70],
      [58, 77],
      [65, 74],
      [73, 68],
      [78, 72],
      [83, 76],
      [83, 69],
      [79, 65],
    ],
    BAC,
    { phong: 4, nen: 0.1, vien: BAC[1] },
  );
  t.net(
    [
      [70, 70.6],
      [73, 71.4],
      [76, 70.6],
    ],
    DA.gia[1],
    1.6,
  );
  // tóc mai + khăn nho
  t.hinh(
    [
      [43, 30],
      [51, 28],
      [49, 42],
      [47, 54],
      [42, 50],
    ],
    BAC,
    { phong: 5, them: soi((x) => x / 6) },
  );
  t.hinh(
    [
      [43, 26],
      [42, 6],
      [50, 0],
      [70, -2],
      [80, 4],
      [83, 26],
      [64, 22],
    ],
    DEN,
    {
      phong: 9,
      thang: false,
      nen: 0.02,
      them: nep([
        [
          [
            [62, 0],
            [60, 10],
            [61, 24],
          ],
          2,
          0.34,
        ],
      ]),
    },
  );
  t.hinh(
    [
      [41, 26],
      [52, 21],
      [66, 19],
      [79, 21],
      [86, 26],
      [86, 33],
      [78, 28],
      [66, 27],
      [52, 28],
      [41, 34],
    ],
    dai(0x1c3460, 0x5480c0, 0xb0d4f4),
    { phong: 4 },
  );
  t.bauDuc(75, 24, 3.6, 4.4, dai(0x0e5060, 0x50d0e0, 0xf0ffff), { phong: 4 });
  // ngọc phù trước ngực
  t.net(
    [
      [56, 100],
      [64, 116],
      [78, 100],
    ],
    0xc83028,
    1,
  );
  t.hinh(
    [
      [60, 114],
      [72, 114],
      [74, 124],
      [66, 132],
      [58, 124],
    ],
    dai(0x0e5060, 0x50d0e0, 0xf0ffff),
    { phong: 5 },
  );
  nam(t, 110, 98, DA.gia);
  t.hinh(
    [
      [104, 116],
      [128, 114],
      [140, 140],
      [96, 140],
    ],
    LAM,
    { phong: 8 },
  );
  return t.s;
}

/** Nón lá rộng vành: mặt dưới tối rồi chóp đan. */
export function nonLa(t) {
  const NON = dai(0x6a4c1c, 0xd0a850, 0xfff0b0);
  t.hinh(
    [
      [14, 36],
      [40, 28],
      [66, 26],
      [94, 28],
      [118, 34],
      [96, 40],
      [66, 37],
      [38, 41],
    ],
    dai(0x2c1c10, 0x5c4424, 0x8c6c38),
    { phong: 6 },
  );
  t.hinh(
    [
      [64, 0],
      [90, 18],
      [121, 34],
      [92, 32],
      [66, 31],
      [38, 33],
      [10, 37],
      [38, 18],
    ],
    NON,
    {
      phong: 16,
      thang: true,
      them: (x, y) => {
        const g = Math.atan2(x - 64, y + 4) * 15;
        const r = Math.hypot((x - 64) * 0.55, y + 4);
        return (
          (Math.abs(g - Math.round(g)) < 0.16 ? -0.2 : 0) +
          (r % 8 < 1.2 ? -0.24 : 0) -
          (x - 64) * 0.004
        );
      },
    },
  );
  t.bauDuc(64, 2, 4, 3.6, GO, { phong: 4 });
}
/** CD-07 Phó Quang, lái buôn Vọng Sương: nón lá rộng vành, râu hoa râm, áo tím xám, gùi hàng, xâu tiền. */
function phoQuang() {
  const t = new Tranh();
  const TX = dai(0x261c30, 0x6c5878, 0xaa96b4);
  gui(t, [dai(0x16343c, 0x3c8890, 0xa0e0d8), dai(0x5a1418, 0xb84838, 0xf09878)]);
  t.hinh(
    [
      [46, 30],
      [39, 42],
      [41, 60],
      [50, 64],
      [54, 36],
    ],
    XAM,
    { phong: 6, them: soi((x) => x / 7) },
  );
  than(t, TX);
  mat(t, {
    da: DA.gia,
    map: 0.5,
    tuoi: 0.6,
    mat: "thuong",
    may: XAM,
    mayY: [41, 39, 41],
    mayRong: 2.6,
    cuoi: 1.6,
  });
  // áo cài giữa, khuy vải vàng; khăn ngọc quấn cổ, một đuôi vắt trước ngực (khác vạt chéo của Mạc Thông)
  t.net(P("71,96 72,116 72,140"), TX[0], 2);
  for (const y of [112, 124]) {
    t.net(P(`65,${y} 72,${y + 0.6} 79,${y}`), VANG[1], 4);
    t.net(P(`66,${y - 0.4} 78,${y - 0.4}`), VANG[4], 1);
  }
  const KQ = dai(0x123038, 0x347c84, 0x90d0cc);
  t.hinh(P("50,96 60,98 60,116 56,134 45,132 48,114"), KQ, { phong: 6, them: nep([[P("54,98 53,114 51,130"), 1.8, 0.3]]) }); // prettier-ignore
  t.net(P("46,128 51,130 57,130"), VANG[3], 2);
  t.hinh(P("43,82 52,90 64,94 76,90 83,82 90,88 84,99 70,105 54,103 40,93"), KQ, { phong: 7, them: nep([[P("44,88 58,98 72,99 86,90"), 2, 0.32]]) }); // prettier-ignore
  t.hinh(
    [
      [30, 90],
      [38, 87],
      [44, 140],
      [34, 140],
    ],
    GO,
    { phong: 3, thang: true },
  );
  t.hinh(
    [
      [46, 58],
      [51, 66],
      [60, 71],
      [65, 66],
      [73, 64],
      [80, 65.6],
      [84, 61],
      [82, 73],
      [77, 82],
      [69, 87],
      [60, 82],
      [50, 72],
    ],
    XAM,
    { phong: 9, them: soi(trucRau(69, 16), 1.7, 0.24) },
  );
  t.net(
    [
      [67, 68],
      [73, 69.6],
      [79, 67],
    ],
    VIEN,
    1,
  );
  t.net(
    [
      [69, 70.6],
      [73, 71.4],
      [77, 70],
    ],
    0xb8705c,
    1.6,
  );
  // quai nón
  t.net(
    [
      [46, 36],
      [48, 58],
      [58, 80],
    ],
    0x9a2a28,
    1.6,
  );
  nonLa(t);
  xauTien(t, 106, 98, DA.gia, namNgon);
  cungTayAo(t, TX, VANG);
  return t.s;
}

/** `id` = mã NPC ở `shared/src/npcs.ts`, `than` = thân 36x42 tự làm cùng người, `cu` = tệp Xianxia đang dùng. */
export const CHAN_DUNG = [
  {
    ma: "CD-01",
    id: "truong_tran",
    than: "NPC-01",
    cu: "elder",
    ten: "Lâm Thanh Tùng",
    ve: truongTran,
    chu_thich:
      "trưởng trấn 128x128: tóc bạc búi vành vàng cài trâm, mày râu bạc dài phủ ngực, áo nâu nẹp vàng, tay cầm trượng đầu ngọc vàng; cùng màu với thân NPC-01",
  },
  {
    ma: "CD-02",
    id: "duoc_su",
    than: "NPC-02",
    cu: "herbalist",
    ten: "Hà lão",
    ve: haLao,
    chu_thich:
      "BÀ lão dược sư 128x128: tóc bạc vấn búi thấp cài trâm hạt đỏ, mặt nhăn mỉm cười, áo lục nẹp lục nhạt, dây túi thuốc chéo, tay cầm bó linh thảo có hoa; màu áo theo NPC-02",
  },
  {
    ma: "CD-03",
    id: "tho_ren",
    than: "NPC-03",
    cu: "blacksmith",
    ten: "Thiết Ngưu",
    ve: thietNguu,
    chu_thich:
      "thợ rèn 128x128: da rám, mặt nhẵn, mày rậm xếch, tóc đen búi buộc khăn trán, vai trần rộng, áo đỏ gạch + tạp dề da, vác búa sắt, tàn lửa; theo thân NPC-03",
  },
  {
    ma: "CD-04",
    id: "lai_buon",
    than: "NPC-05",
    cu: "peddler",
    ten: "Mạc Thông",
    ve: macThong,
    chu_thich:
      "lái buôn 128x128: mặt tròn cười, ria vểnh, mũ quả dưa tím nẹp vàng đính ngọc, áo tím nẹp vàng, gùi mây chất cuộn vải, tay giơ xâu tiền đồng; theo thân NPC-05",
  },
  {
    ma: "CD-05",
    id: "tran_uy",
    than: "NPC-06",
    cu: "constable",
    ten: "Lôi Báo",
    ve: loiBao,
    chu_thich:
      "trạm úy 128x128: da rám, mày xếch, râu quai nón đen, sẹo má, mũ da nẹp thép, giáp da đinh tán + cầu vai ba lớp trên áo ô-liu, giáo thép tua đỏ; theo thân NPC-06",
  },
  {
    ma: "CD-06",
    id: "tram_truong",
    than: "NPC-07",
    cu: "general",
    ten: "Tống Vân Hạc",
    ve: tongVanHac,
    chu_thich:
      "trạm trưởng Vọng Sương 128x128: nho sinh già râu bạc, khăn nho sẫm đai lam buông dải, áo lam xám, ngọc phù trước ngực, tay chống gậy treo đèn lồng sáng; theo thân NPC-07",
  },
  {
    ma: "CD-07",
    id: "lai_buon_suong",
    than: "NPC-08",
    cu: "peddler",
    ten: "Phó Quang",
    ve: phoQuang,
    chu_thich:
      "lái buôn Vọng Sương 128x128: nón lá rộng vành quai đỏ, râu tóc hoa râm, áo tím xám khuy vàng, khăn ngọc quấn cổ, gùi mây chất cuộn vải, tay giơ xâu tiền; theo thân NPC-08",
  },
];
