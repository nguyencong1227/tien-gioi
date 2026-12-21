// Cảnh quan Hồ Lâm Hải của bản thử Opus (#2369): ba cây + hoa / nấm / đá, vẽ lại từ docs/canh-quan/ho_lam_hai.md
// (bảng màu + ghi chú từng dòng), giữ cỡ khung và neo giữa đáy như tờ cảnh quan đang có. Không gọi mã vẽ cây / thảm / cảnh cũ.
import { Ve, mix } from "./ve.mjs";

// Bảng màu của bản đồ (docs/canh-quan/ho_lam_hai.md)
const M = {
  reu: 0x4f7a3c,
  reuToi: 0x3b5f2e,
  cam: 0xe8873a,
  hoPhach: 0xf3c27a,
  da: 0x8f8a78,
  daToi: 0x6b6858,
  nam: 0xd9703a,
  namNau: 0xa84e2a,
  buiTham: 0x2f4f2a,
  buiToi: 0x223b1f,
  anhReu: 0xa8c98a,
  vien: 0x07140c,
};

/** Bộ sinh số tất định theo hạt giống chữ. */
export function rng(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/**
 * Tán lá từ nhiều cụm tròn: mỗi cụm tự đổ khối (sáng trên-trái), cụm vẽ sau có viền dưới-phải tối để tách lớp,
 * mép ngoài mọc mũi lá nhọn (răng cưa) cho dáng lá xoè. `R` là thang 5 bậc tối -> sáng.
 */
function tan(v, cum, R, r, { rang = 0.45, diem = [], tach = 2 } = {}) {
  for (const [cx, cy, rx, ry] of cum)
    v.elip(cx, cy, rx, ry, (x, y, nx, ny) => {
      const d = nx * nx + ny * ny;
      const l = -nx * 0.55 - ny * 0.75 + (1 - d) * 0.35;
      let k = l > 0.55 ? 4 : l > 0.15 ? 3 : l > -0.3 ? 2 : 1;
      if (d > 0.8 && nx + ny > 0.45) k = Math.max(0, k - tach);
      if (k === 4 && r() < 0.35) k = 3;
      return R[k];
    });
  // mũi lá: điểm trống kề tán được mọc thêm (phía trên + hai bên nhiều hơn phía dưới)
  const mui = [];
  for (let y = 1; y < v.h - 1; y++)
    for (let x = 1; x < v.w - 1; x++) {
      if (v.co(x, y)) continue;
      const duoi = v.co(x, y + 1);
      const ben = v.co(x - 1, y) || v.co(x + 1, y);
      if ((duoi || ben) && r() < rang)
        mui.push([x, y, duoi ? v.mau(x, y + 1) : v.mau(x + (v.co(x - 1, y) ? -1 : 1), y)]);
    }
  for (const [x, y, c] of mui) v.px(x, y, c);
  for (const [x, y, c] of diem) v.px(x, y, c);
}

/** Thân cây thon dần: `R` thang vỏ 4 bậc; sáng phía trái, tối phía phải, vân vỏ dọc. */
function than(v, cx, top, base, r0, r1, R, r) {
  for (let y = top; y <= base; y++) {
    const t = (y - top) / Math.max(1, base - top);
    const rr = r0 + (r1 - r0) * t * t;
    for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
      const u = (x + 0.5 - cx) / rr;
      if (Math.abs(u) > 1) continue;
      let k = u < -0.45 ? 3 : u < 0.1 ? 2 : u < 0.6 ? 1 : 0;
      if (r() < 0.08 && k > 0) k--;
      v.px(x, y, R[k]);
    }
  }
}

/** Phong đỏ lông cáo (32x48, neo 16,48): tán phong lá xoè cam đỏ, thân nâu đỏ sẫm. Biến thể 0 = đỏ cam. */
export function phongDo() {
  const v = new Ve(32, 48);
  const r = rng("phong_do#0");
  const VO = [0x3a1a14, 0x6a2e1c, M.namNau, 0xc8764a];
  const LA = [0x4a1612, 0x8e2a1c, 0xc84a24, M.cam, M.hoPhach];
  v.bong(16, 46.5, 9, 2, 90, 0x0c1a10);
  than(v, 16, 26, 47, 1.6, 3.2, VO, r);
  // rễ loe hai bên + nhánh chẽ đỡ tán
  for (const [x, y, c] of [
    [12, 47, 1],
    [13, 46, 2],
    [20, 47, 0],
    [19, 46, 1],
  ])
    v.px(x, y, VO[c]);
  v.net(15, 30, 11, 24, VO[2]);
  v.net(17, 29, 21, 23, VO[1]);
  tan(
    v,
    [
      [10, 22, 6, 5],
      [22, 21, 6.5, 5],
      [16, 16, 9, 7],
      [9, 13, 5.5, 4.5],
      [23, 12, 5.5, 4.5],
      [16, 8, 7.5, 5.5],
      [15, 25, 6, 3],
    ],
    LA,
    r,
    {
      rang: 0.5,
      diem: [
        [12, 6, M.hoPhach],
        [10, 9, M.hoPhach],
        [18, 5, 0xffe2a8],
        [7, 15, M.hoPhach],
      ],
    },
  );
  // vài lá phong rơi dưới gốc
  for (const [x, y] of [
    [8, 45],
    [23, 46],
    [11, 47],
  ])
    v.px(x, y, M.nam);
  v.vien(M.vien, { dam: 0.7 });
  return v.s;
}

/** Tre cáo rừng mị (32x48, neo 16,48): thân sẫm xanh rêu, đốt cong như đuôi cáo, lá rũ mềm. Biến thể 0 = xanh rêu. */
export function treCao() {
  const v = new Ve(32, 48);
  const r = rng("tre_cao#0");
  const TH = [0x1c3018, M.buiTham, M.reuToi, M.reu, 0x86ac62];
  const LA = [M.buiToi, M.buiTham, M.reuToi, M.reu, M.anhReu];
  v.bong(16, 46.5, 8, 2, 90, 0x0c1a10);
  // bốn thân: gốc chụm, ngọn cong ra ngoài như đuôi cáo
  const THAN = [
    { x: 13, cong: -7, cao: 6 },
    { x: 16, cong: 2, cao: 2 },
    { x: 19, cong: 8, cao: 7 },
    { x: 15, cong: -3, cao: 13 },
  ];
  const ngon = [];
  for (const t of THAN) {
    const top = t.cao;
    for (let y = 47; y >= top; y--) {
      const u = (47 - y) / (47 - top);
      const x = t.x + t.cong * u * u * u;
      const xi = Math.round(x);
      const dot = (47 - y) % 7 === 0 && y < 46;
      v.px(xi, y, dot ? TH[0] : TH[3]);
      v.px(xi + 1, y, dot ? TH[1] : TH[1]);
      if (dot) v.px(xi - 1, y, TH[0]);
      else if ((47 - y) % 7 === 1) v.px(xi, y, TH[4]);
    }
    ngon.push([Math.round(t.x + t.cong), top]);
  }
  // lá rũ: chùm lá thuôn treo dọc ngọn và các đốt trên, rủ xuống về phía ngoài
  const chum = (x0, y0, huong, n) => {
    for (let i = 0; i < n; i++) {
      const dai = 3 + Math.floor(r() * 3);
      const lech = (r() - 0.3) * 2;
      for (let k = 0; k < dai; k++) {
        const x = x0 + huong * (1 + k) + Math.round(lech * (k > 1 ? 1 : 0));
        const y = y0 + Math.round(k * 0.7) + i;
        v.px(x, y, LA[k === 0 ? 3 : k === dai - 1 ? 1 : 2]);
        if (k < dai - 1 && r() < 0.5) v.px(x, y - 1, LA[k === 0 ? 4 : 3]);
      }
    }
  };
  for (const [x, y] of ngon) {
    chum(x, y + 1, -1, 3);
    chum(x, y + 1, 1, 3);
  }
  for (const [x, y, h] of [
    [11, 16, -1],
    [21, 18, 1],
    [14, 24, -1],
    [18, 27, 1],
    [12, 31, -1],
    [20, 33, 1],
  ])
    chum(x, y, h, 2);
  v.vien(M.vien, { dam: 0.72 });
  return v.s;
}

/** Cổ thụ hồ ly (64x64, neo 32,64): thân to đầy rêu, gốc có hốc tối như hang cáo, tán rộng ánh hổ phách. Biến thể 0 = xanh rêu. */
export function coThu() {
  const v = new Ve(64, 64);
  const r = rng("co_thu#0");
  const VO = [0x2a2018, 0x4a3828, 0x6e5640, 0x93785a];
  const LA = [0x1e3218, M.reuToi, M.reu, 0x78a050, M.anhReu];
  v.bong(32, 61.5, 20, 3, 100, 0x0c1a10);
  // thân: rất to, loe gốc, hai nhánh lớn chẽ lên
  than(v, 32, 26, 63, 5, 10, VO, r);
  for (const [x0, y0, x1, y1, w] of [
    [29, 30, 18, 20, 2.4],
    [35, 30, 46, 19, 2.4],
    [32, 27, 32, 16, 2],
  ])
    for (let t = 0; t <= 1; t += 0.04) {
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      v.elip(
        x,
        y,
        w * (1 - t * 0.4),
        w * (1 - t * 0.4),
        (px, py, nx) => VO[nx < -0.2 ? 3 : nx < 0.4 ? 2 : 1],
      );
    }
  // rễ nổi bò ra hai bên
  for (const [x0, x1, y] of [
    [18, 24, 62],
    [41, 47, 62],
    [21, 26, 60],
    [39, 44, 60],
  ])
    for (let x = x0; x <= x1; x++) v.px(x, y + (x === x0 || x === x1 ? 1 : 0), VO[x < 32 ? 2 : 1]);
  // rêu phủ thân: vài mảng loang mép rách bám phía trái thân và gốc rễ, mép mảng hoà sắc
  for (const [mx, my, rx, ry] of [
    [27, 36, 3, 5],
    [25, 47, 3.5, 4],
    [30, 31, 2, 2.5],
    [23, 58, 4, 2.5],
    [40, 57, 3, 2],
  ])
    v.elip(mx, my, rx, ry, (x, y, nx, ny) => {
      if (!v.co(x, y)) return null;
      const d = nx * nx + ny * ny;
      if (d > 0.6 && (x + y) % 2) return null;
      return ny < -0.3 ? LA[3] : LA[2];
    });
  // hốc hang cáo ở gốc: vòm tối có mép sáng phía trên
  v.elip(33, 59, 5, 5.5, (x, y, nx, ny) => (ny > 0.55 ? null : ny < -0.7 ? VO[0] : M.vien));
  v.chunhat(28, 59, 38, 62, (x) => (x === 28 || x === 38 ? VO[0] : M.vien));
  for (let x = 29; x <= 37; x++) v.px(x, 53 + (Math.abs(x - 33) > 3 ? 1 : 0), VO[3]);
  v.px(31, 60, 0x3a2a18);
  v.px(35, 60, 0x3a2a18);
  // tán rộng: nhiều cụm, ánh hổ phách lấm tấm
  tan(
    v,
    [
      [13, 22, 9, 6],
      [51, 21, 9, 6.5],
      [20, 14, 11, 8],
      [44, 13, 11, 8],
      [32, 10, 13, 9],
      [8, 15, 6, 5],
      [56, 14, 6, 5],
      [32, 24, 10, 5],
      [25, 4, 7, 4],
      [40, 4, 7, 4],
    ],
    LA,
    r,
    { rang: 0.4, tach: 1 },
  );
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(4 + r() * 56);
    const y = Math.floor(1 + r() * 28);
    if (v.co(x, y) && v.mau(x, y) !== LA[0]) {
      v.px(x, y, i % 3 ? M.hoPhach : 0xffe8b8);
    }
  }
  v.vien(M.vien, { dam: 0.7 });
  return v.s;
}

/** Hoa cam đuôi cáo (16x16): bông dài rủ như chiếc đuôi cáo, cam đỏ pha hổ phách. Biến thể 0 = cam cáo. */
export function hoaDuoiCao() {
  const v = new Ve(16, 16);
  const HOA = [0x8e2e18, 0xc84e22, M.cam, M.hoPhach, 0xffe8c0];
  v.bong(8, 15, 5, 1, 70, 0x0c1a10);
  // lá gốc: ba lá dải xoè
  for (const [x0, y0, x1, y1] of [
    [7, 15, 4, 12],
    [9, 15, 12, 12],
    [8, 15, 8, 11],
  ])
    v.net(x0, y0, x1, y1, M.reuToi);
  v.px(4, 12, M.reu);
  v.px(12, 12, M.reu);
  // cuống vươn lên, uốn qua đỉnh rồi bông treo rủ xuống: gốc bông cam đỏ, giữa cam, chóp hổ phách nhạt
  const bong = (duong, chum) => {
    for (const [x, y] of duong) v.px(x, y, M.reuToi);
    chum.forEach(([x, y, w], i) => {
      const t = i / (chum.length - 1);
      const c = t < 0.25 ? HOA[1] : t < 0.75 ? HOA[2] : HOA[3];
      for (let k = 0; k < w; k++) v.px(x + k, y, k === w - 1 && w > 1 ? mix(c, HOA[0], 0.35) : c);
    });
    const [lx, ly] = chum[chum.length - 1];
    v.px(lx, ly + 1, HOA[4]);
  };
  bong(
    [
      [7, 13],
      [7, 12],
      [6, 11],
      [6, 10],
      [6, 9],
      [6, 8],
      [5, 7],
      [5, 6],
    ],
    [
      [4, 5, 2],
      [3, 5, 2],
      [2, 6, 2],
      [2, 7, 2],
      [2, 8, 2],
      [2, 9, 1],
      [2, 10, 1],
    ],
  );
  bong(
    [
      [9, 13],
      [9, 12],
      [10, 11],
      [10, 10],
      [10, 9],
      [10, 8],
      [10, 7],
      [11, 6],
      [11, 5],
    ],
    [
      [12, 4, 2],
      [13, 4, 1],
      [13, 5, 2],
      [13, 6, 2],
      [13, 7, 2],
      [13, 8, 1],
      [14, 9, 1],
    ],
  );
  bong(
    [
      [8, 12],
      [8, 11],
      [8, 10],
    ],
    [
      [8, 9, 1],
      [7, 8, 2],
      [7, 7, 2],
      [8, 6, 1],
    ],
  );
  v.vien(M.vien, { dam: 0.65 });
  return v.s;
}

/** Nấm cam dưới tán (16x16): cụm nấm mũ tròn cam đỏ lấm tấm chấm sáng. Biến thể 0 = cam. */
export function namCam() {
  const v = new Ve(16, 16);
  const MU = [0x6e2414, M.namNau, M.nam, 0xf0a060];
  const CHAN = [0xb8a888, 0xe8dcc0];
  v.bong(8, 14.5, 6, 1.3, 80, 0x0c1a10);
  // chân nấm (vẽ trước, mũ đè lên)
  for (const [x, y0, y1] of [
    [5, 9, 14],
    [10, 7, 14],
    [12, 12, 14],
  ]) {
    for (let y = y0; y <= y1; y++) {
      v.px(x, y, CHAN[1]);
      v.px(x + 1, y, CHAN[0]);
    }
  }
  // mũ: vòm nửa elip, sáng trên-trái, vành dưới tối, chấm sáng
  for (const [cx, cy, rx, ry] of [
    [5.8, 9.2, 4, 3],
    [10.8, 7.2, 4.6, 3.6],
    [12.8, 12.2, 2.4, 1.8],
  ])
    v.elip(cx, cy, rx, ry, (x, y, nx, ny) => {
      if (ny > 0.35) return y === Math.floor(cy + ry * 0.35) + 1 ? MU[0] : null;
      const l = -nx * 0.6 - ny * 0.8;
      return MU[l > 0.55 ? 3 : l > 0 ? 2 : 1];
    });
  for (const [x, y] of [
    [9, 5],
    [12, 6],
    [4, 8],
    [11, 4],
    [6, 7],
  ])
    v.px(x, y, 0xfff0d0);
  v.vien(M.vien, { dam: 0.65 });
  return v.s;
}

/** Đá hổ phách nứt (16x16): tảng đá nâu vàng nứt thành mảng, khe có ánh hổ phách mờ. */
export function daHoPhach() {
  const v = new Ve(16, 16);
  const DA = [0x4e4230, 0x7a6a4c, 0xa08a62, 0xc4ae80];
  v.bong(8, 14.6, 7, 1.4, 90, 0x0c1a10);
  // khối đá: đáy phẳng, đỉnh hơi lệch trái, mặt trên sáng, mặt phải khuất
  v.da(
    [
      [1.5, 14.5],
      [2, 9],
      [5, 5],
      [9, 4],
      [13, 6.5],
      [14.5, 11],
      [14.5, 14.5],
    ],
    (x, y) => {
      if (y <= 6 || (y <= 8 && x < 8)) return DA[3];
      if (x >= 11) return y > 12 ? DA[0] : DA[1];
      return y > 12 ? DA[1] : DA[2];
    },
  );
  // vết nứt chia mảng: khe tối, lõi hổ phách, quầng mờ hai bên
  const KHE = [
    [8, 4],
    [8, 5],
    [7, 6],
    [7, 7],
    [8, 8],
    [8, 9],
    [9, 10],
    [9, 11],
    [10, 12],
    [10, 13],
    [7, 7],
    [6, 8],
    [5, 9],
    [4, 10],
    [8, 9],
    [10, 9],
    [11, 8],
  ];
  for (const [x, y] of KHE) v.px(x, y, DA[0]);
  for (const [x, y] of [
    [8, 8],
    [8, 9],
    [9, 10],
    [9, 11],
    [7, 7],
  ])
    v.px(x, y, M.hoPhach);
  for (const [x, y] of [
    [9, 8],
    [7, 9],
    [10, 11],
    [8, 11],
  ])
    v.hoa(x, y, M.cam, 110);
  // rêu đọng chân đá
  for (const [x, y] of [
    [2, 13],
    [3, 14],
    [4, 14],
    [12, 14],
  ])
    v.px(x, y, M.reu);
  v.vien(M.vien, { dam: 0.72 });
  return v.s;
}

export const CANH = [
  { id: "ho_lam_hai.cay.phong_do_long_cao#0", ten: "Phong đỏ lông cáo (đỏ cam)", ve: phongDo },
  { id: "ho_lam_hai.cay.tre_cao_rung_mi#0", ten: "Tre cáo rừng mị (xanh rêu)", ve: treCao },
  { id: "ho_lam_hai.cay.co_thu_ho_ly_reu_phu#0", ten: "Cổ thụ hồ ly (xanh rêu)", ve: coThu },
  { id: "ho_lam_hai.tham.hoa_cam_duoi_cao#0", ten: "Hoa cam đuôi cáo", ve: hoaDuoiCao },
  { id: "ho_lam_hai.tham.nam_cam_duoi_tan#0", ten: "Nấm cam dưới tán", ve: namCam },
  { id: "ho_lam_hai.canh.da_ho_phach_nut#0", ten: "Đá hổ phách nứt", ve: daHoPhach },
];
