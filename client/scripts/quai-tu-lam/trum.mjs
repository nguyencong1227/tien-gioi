// TRÙM TỰ LÀM (THÂN trên bản đồ) của lô 1 trong 137 mã GIU (mục 89, #2378: T-17..25). CHỜ DUYỆT: chỉ ra trang duyệt, game vẫn dùng hình
// trong gói trùm (`atlas:dai_thua`, `atlas:do_kiep`...) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung của gói (atlas chính chỉ có BÍ DANH mượn
// hình nên thẻ duyệt ghi cỡ khác) để thanh máu / bóng / vùng bấm không lệch; đầu / mặt hướng như bản đang dùng; hai nhịp (lơ lửng / bước).
// Cách vẽ như Hạt / Giao tự làm: khối có bóng (sáng trên-trái theo thang màu), viền chọn lọc, phần hồn bán trong suốt.
import { bac, mix, sang, thang, Ve } from "../so-sanh-opus/ve.mjs";
import {
  veBachSatHoVuong,
  veDaiThanhVien,
  veThinhPhapVienVuong,
  veUHungVuong,
} from "./trum-vien-ho.mjs";

export const TRUM_TU_LAM = {
  van_kiem_oan_hon: {
    ma: "T-17",
    goi: "atlas-dai_thua",
    w: 102,
    h: 126,
    giap: 0x7fa0c8,
    hon: 0xaac8e8,
    kiem: 0xdce8f4,
    mat: 0xe8fbff,
    chu_thich:
      "Vạn Kiếm Oán Hồn 102x126 x2 nhịp: hồn tướng giáp ma lơ lửng, vòng kiếm xoè sau lưng, thân cắm kiếm gãy, mặt nạ tối hai mắt sáng, nửa dưới tan thành khói",
  },
  ngu_to_tan_tran: {
    ma: "T-18",
    goi: "atlas-dai_thua",
    w: 150,
    h: 110,
    giap: 0xc8a050,
    hon: 0xffe08a,
    kiem: 0xd8d2c0,
    mat: 0xfff4c0,
    ao: [0xc8a050, 0x5f9a82, 0xb25a44, 0x6f8fb8, 0xd8d2c0],
    chu_thich:
      "Ngũ Tổ Tàn Trận 150x110 x2 nhịp: năm lão tổ năm sắc, mỗi người một dáng + pháp khí (ấn đá, mộc trượng, lửa, cầu nước, kiếm), nhịp 2 cùng giơ lên; đĩa đồng vỡ phía sau, trận đồ sao sáng dưới chân",
  },
  tan_bang_lao_to: {
    ma: "T-19",
    goi: "atlas-do_kiep",
    w: 108,
    h: 84,
    giap: 0xb8d4ec,
    hon: 0xdff2ff,
    kiem: 0xd8b060,
    mat: 0xeaffff,
    chu_thich:
      "Tàn Bằng Lão Tổ 108x84 x2 nhịp: chim Bằng cổ lông băng, một cánh lành xoè cao nhiều lớp lông, một cánh gãy rách rủ sau lưng, mỏ móc vàng, mào vuốt sau, mắt sáng, sương băng bay",
  },
  ho_hoang_tan_hon: {
    ma: "T-20",
    goi: "atlas-do_kiep",
    w: 126,
    h: 88,
    giap: 0x3a3240,
    hon: 0xffb050,
    kiem: 0xf0e8d8,
    mat: 0xfff0a0,
    chu_thich:
      "Hổ Hoàng Tàn Hồn 126x88 x2 nhịp: hổ hồn tàn đen than vai u cao, vằn than hồng rực, bờm lửa dọc gáy, mắt rực, nanh kiếm; nửa sau tan thành tàn tro bay, đuôi cháy thành ngọn lửa",
  },
  tan_hon_yeu_hoang: {
    ma: "T-21",
    goi: "atlas-do_kiep",
    w: 120,
    h: 108,
    giap: 0x3a2a4c,
    hon: 0x8a5ac8,
    kiem: 0xf0d078,
    mat: 0xfff0b0,
    chu_thich:
      "Tàn hồn Yêu Hoàng 120x108 x2 nhịp: đế vương áo bào tím đen viền vàng, vương miện gãy một ngọn + đôi sừng ngà, mắt vàng, giáp vai gai, xích phong ấn đứt ở cổ tay, gấu áo tan khói",
  },
  ngoc_dien_ho_co: {
    ma: "T-22",
    goi: "moi",
    w: 64,
    h: 64,
    giap: 0xc8608c,
    hon: 0xffa8d0,
    kiem: 0xf0c060,
    mat: 0xffe27a,
    chu_thich:
      "Ngọc Diện Hồ Cơ 64x64 x2 nhịp (khung MỚI): hồ nữ hoá hình, mặt ngọc trắng, tai cáo, búi tóc đen trâm vàng, áo lụa hồng, quạt vàng, ba đuôi cáo kem xoè sau lưng, hồ hoả hồng bay quanh",
  },
  van_tuong_ho_vuong: {
    ma: "T-23",
    goi: "moi",
    w: 72,
    h: 72,
    giap: 0xf0c070,
    hon: 0xfff0c8,
    kiem: 0xfff4d8,
    mat: 0xff4030,
    chu_thich:
      "Vạn Tướng Hồ Vương 72x72 x2 nhịp (khung MỚI): hồ vương lông vàng kim đứng nghiêng, chín đuôi xoè quạt sau lưng mũi bạc, mặt che mặt nạ trắng vân vàng chỉ lộ khe mắt đỏ, bóng ảo phân thân mờ phía sau",
  },
  huyen_lan_xa_quan: {
    ma: "T-24",
    goi: "moi",
    w: 64,
    h: 64,
    giap: 0x1a2e2a,
    hon: 0xb8b4aa,
    kiem: 0xffa040,
    mat: 0xd8f060,
    chu_thich:
      "Huyền Lân Xà Quân 64x64 x2 nhịp (khung MỚI): mãng xà vảy đen ánh lục cuộn hai vòng, cổ dựng cao bụng ngà, mắt vàng lục, vảy bám tro hương xám, ba nén hương cháy đỏ cắm giữa vòng cuộn, khói hương bay",
  },
  bach_mieu_xa_vuong: {
    ma: "T-25",
    goi: "moi",
    w: 72,
    h: 72,
    giap: 0x4a5a4c,
    hon: 0xc8c4b8,
    kiem: 0xd8b050,
    mat: 0xff8a30,
    chu_thich:
      "Bách Miếu Xà Vương 72x72 x2 nhịp (khung MỚI): mãng xà như pho tượng đá rêu được thờ, vảy nứt thếp vàng bong, mũ rắn viền vàng, vương miện, dải lụa đỏ buộc cổ, khói hương chảy về thân, xác da lột",
  },
  vien_lao_to: {
    ma: "T-26",
    goi: "moi",
    ngay: "2026-12-23",
    w: 80,
    h: 72,
    giap: 0x6a5038,
    hon: 0xb8f070,
    kiem: 0xd8d2c0,
    mat: 0xffd850,
    chu_thich:
      "Đại Thánh Viên 80x72 x2 nhịp (khung MỚI): cụ vượn lông nâu chống hai nắm tay, rêu phủ vai và lưng, mầm cây mọc trên lưng, mày và râu bạc, mắt vàng, đốm sáng bay quanh đầu",
  },
  thinh_phap_vien_vuong: {
    ma: "T-27",
    goi: "moi",
    ngay: "2026-12-23",
    w: 88,
    h: 80,
    giap: 0xc8c4bc,
    hon: 0xffe48a,
    kiem: 0xe0a838,
    mat: 0xffe860,
    chu_thich:
      "Thính Pháp Viên Vương 88x80 x2 nhịp (khung MỚI): vượn trắng đứng tấn, áo tăng cam hở một vai, chuỗi hạt gỗ lớn, vòng vàng trên trán, một tay dựng chưởng, vòng kim thân sau lưng",
  },
  bach_sat_ho_vuong: {
    ma: "T-28",
    goi: "moi",
    ngay: "2026-12-23",
    w: 88,
    h: 80,
    giap: 0xdfe6f0,
    hon: 0xd02030,
    kiem: 0xe8f6ff,
    mat: 0x60d8ff,
    chu_thich:
      "Bạch Sát Hổ Vương 88x80 x2 nhịp (khung MỚI): hổ trắng vằn đen vai u, giọt máu đỏ giữa trán, mắt xanh, há miệng lộ nanh, cỏ sắc như lưỡi dao mọc dưới chân, vệt sát khí bạc",
  },
  u_hung_vuong: {
    ma: "T-29",
    goi: "moi",
    ngay: "2026-12-24",
    w: 96,
    h: 88,
    giap: 0x5a4028,
    hon: 0x9fe4ff,
    kiem: 0xc8ccd0,
    mat: 0xffb030,
    chu_thich:
      "U Hùng Vương 96x88 x2 nhịp (khung MỚI): gấu khổng lồ đứng thẳng, vết thệ ấn Tuyết Bằng hình chim xoè cánh sáng băng trên ngực, đá phủ tuyết mọc trên vai, nhịp 2 giơ chưởng và gầm",
  },
};

const NGAY = "2026-12-21";
export const TRUM_NGAY = NGAY;

/** Vẽ một khung (nhịp `buoc` 0 / 1) của trùm `id`; trả `{ w, h, data }` RGBA. */
export function veTrum(id, buoc) {
  const p = TRUM_TU_LAM[id];
  if (!p) throw new Error(`veTrum: không có trùm '${id}'`);
  const v = new Ve(p.w, p.h);
  const nhip = buoc % 2 === 1;
  /** Elip khối có bóng (pháp tuyến -> bậc thang màu). */
  const khoi = (cx, cy, rx, ry, R, { lech = 0 } = {}) =>
    v.elip(cx, cy, Math.max(0.8, rx), Math.max(0.8, ry), (x, y, nx, ny) =>
      bac(R, Math.max(0, Math.min(1, sang(nx, ny) + lech)), x, y),
    );
  /** Nét dày bằng chuỗi chấm tròn (màu cố định hoặc hàm theo t). */
  const net = (x0, y0, x1, y1, day, c) => {
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    const r = Math.max(0.5, day / 2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const cc = typeof c === "function" ? c(t) : c;
      for (let dy = -r; dy <= r; dy += 0.5)
        for (let dx = -r; dx <= r; dx += 0.5)
          if (dx * dx + dy * dy <= r * r) v.px(x + dx, y + dy, cc);
    }
  };

  /**
   * Ống thân (rắn) theo đường `pts` (đã lấy mẫu dày), bề rộng `rong(t)`, thang vảy `S`, `bung` = thang bụng (dải bụng có vạch đốt) hoặc null: tô từng điểm theo vị trí NGANG trên mặt cắt (pháp tuyến giả hình trụ),
   * nên hai mẫu kề nhau tô cùng màu ở cùng vị trí ngang (không dính bẫy chuỗi khối: mép tối khối sau đè tâm khối trước).
   */
  const ong = (pts, rong, S, { bung = null } = {}) => {
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const [xa, ya] = pts[Math.max(0, i - 1)];
      const [xb, yb] = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(xb - xa, yb - ya) || 1;
      let nx = -(yb - ya) / l;
      let ny = (xb - xa) / l;
      if (ny < 0) {
        nx = -nx;
        ny = -ny;
      } // pháp tuyến luôn chỉ XUỐNG: phía dưới là bụng
      const w = rong(i / (pts.length - 1));
      for (let k = -w; k <= w; k += 0.4) {
        const u = k / w;
        const xx = x + nx * k;
        const yy = y + ny * k;
        if (bung && u > 0.35) {
          // dải bụng ngà có vạch đốt
          const vach = Math.round(i * 0.9) % 3 === 0;
          v.px(
            xx,
            yy,
            vach ? bung[1] : bac(bung, 0.75 - (u - 0.35), Math.round(xx), Math.round(yy)),
          );
        } else
          v.px(
            xx,
            yy,
            bac(S, Math.max(0, Math.min(1, sang(nx * u, ny * u))), Math.round(xx), Math.round(yy)),
          );
      }
    }
  };
  /** Lấy mẫu elip từ góc a0 tới a1 (tham số t của elip). */
  const cung = (cx, cy, rx, ry, a0, a1) => {
    const out = [];
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.5);
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  };

  if (id === "van_kiem_oan_hon") {
    const G = thang(p.giap, 5, { toi: 0x0c1426, sang: 0xf4faff });
    const K = thang(p.kiem, 4, { toi: 0x4a5a70, sang: 0xffffff });
    const bob = nhip ? -1.5 : 0; // lơ lửng: cả thân nhích lên
    const cx = 51;
    const Y = (y) => y + bob;
    /**
     * Một thanh kiếm: mũi ở (tx, ty), chuôi ở (hx, hy); lưỡi sáng có sống tối, đốc ngang, chuôi tối. `gay` > 0: lưỡi gãy còn phần đó (0..1).
     */
    const kiem = (hx, hy, tx, ty, rong, { gay = 1, chuoi = true } = {}) => {
      const dx = tx - hx;
      const dy = ty - hy;
      const l = Math.hypot(dx, dy) || 1;
      const ux = dx / l;
      const uy = dy / l;
      const nx = -uy;
      const ny = ux;
      const goc = 4; // độ dài chuôi
      const bx = hx + ux * goc;
      const by = hy + uy * goc;
      const dai = (l - goc) * gay;
      // lưỡi: hai nửa (nửa trên-trái sáng, nửa kia tối hơn), thu nhọn về mũi (gãy thì mũi bằng, răng cưa)
      for (let t = 0; t <= dai; t += 0.5) {
        const w = gay < 1 ? rong : rong * Math.min(1, (dai - t) / (rong * 2.2));
        for (let k = -w; k <= w; k += 0.5) {
          const c = k < -w * 0.15 ? K[3] : k > w * 0.35 ? K[1] : K[2];
          v.px(bx + ux * t + nx * k, by + uy * t + ny * k, c);
        }
      }
      if (gay < 1) v.px(bx + ux * dai + nx * rong * 0.5, by + uy * dai + ny * rong * 0.5, K[0]);
      if (!chuoi) return;
      // đốc ngang + chuôi
      net(
        bx - nx * rong * 2.6,
        by - ny * rong * 2.6,
        bx + nx * rong * 2.6,
        by + ny * rong * 2.6,
        1.4,
        G[1],
      );
      net(hx - ux * 1, hy - uy * 1, bx, by, 1.6, G[0]);
    };

    // --- bóng đổ (hồn lơ lửng: bóng nhỏ, nhạt, cách thân)
    v.bong(cx, 120, 26, 2.8, 70);
    // --- quầng hồn mờ sau thân
    for (let y = 18; y < 112; y++)
      for (let x = 8; x < 94; x++) {
        const d = Math.hypot((x - cx) / 40, (y - 62) / 48);
        if (d < 1) v.hoa(x, y, p.hon, Math.round(38 * (1 - d)));
      }
    // --- VẠN KIẾM: vòng kiếm xoè sau lưng, mũi chĩa ra ngoài, xoay nhẹ theo nhịp
    const xoay = nhip ? 0.05 : 0;
    const tam = [cx, Y(60)];
    const SO = 11;
    for (let i = 0; i < SO; i++) {
      const g = Math.PI + 0.12 + (i / (SO - 1)) * (Math.PI - 0.24) + xoay;
      const r0 = 27 + (i % 2) * 3;
      const r1 = r0 + 18 + (i % 3) * 3;
      kiem(
        tam[0] + Math.cos(g) * r0,
        tam[1] + Math.sin(g) * r0 * 0.92,
        tam[0] + Math.cos(g) * r1,
        tam[1] + Math.sin(g) * r1 * 0.92,
        1.3,
        { gay: i % 4 === 1 ? 0.6 : 1 },
      );
    }
    // --- nửa dưới: áo choàng rách tan thành khói (bán trong suốt, mờ dần xuống), mép răng cưa lượn theo nhịp
    for (let y = 80; y < 116; y++) {
      const t = (y - 80) / 36;
      const rong = 15 + t * 14;
      for (let x = Math.floor(cx - rong); x <= cx + rong; x++) {
        const u = (x - cx) / rong;
        const rach = Math.sin(x * 0.9 + (nhip ? 1.6 : 0)) * 4 + Math.sin(x * 0.37) * 3;
        if (y > 104 + rach) continue;
        const a = Math.round(255 * (1 - t * 0.85) * (1 - Math.abs(u) * 0.35));
        const c = u < -0.3 ? G[2] : u > 0.4 ? G[0] : G[1];
        v.px(x, Y(y), c, Math.max(40, Math.min(255, a)));
      }
    }
    // dải khói cuộn hai bên
    for (const s of [-1, 1])
      for (let t = 0; t < 1; t += 0.02) {
        const x = cx + s * (18 + t * 16 + Math.sin(t * 8 + (nhip ? 1 : 0)) * 3);
        const y = Y(92 + t * 18);
        v.hoa(x, y, p.hon, Math.round(150 * (1 - t)));
        v.hoa(x + 1, y, p.hon, Math.round(90 * (1 - t)));
      }
    // --- GIÁP TẤM cắt mặt (góp ý B #2411: trước đây thân là quả bóng, tay là ống kết thúc bằng khối tròn, mắt quá nhỏ)
    const A = [0x0c1426, 0x24365a, 0x44608c, 0x7496c4, 0xa9c4e4, 0xe6f0fc];
    /** Một tấm giáp: đa giác, sáng từ trái sang phải theo [xa, xb] + tối dần xuống, `lech` chỉnh cả tấm; mép trên bắt sáng. */
    const giapTam = (pts, xa, xb, lech = 0) => {
      const y0 = Math.min(...pts.map((q) => q[1]));
      const y1 = Math.max(...pts.map((q) => q[1]));
      const o = new Set();
      v.da(
        pts.map(([x, y]) => [x, Y(y)]),
        (x, y) => {
          o.add(y * p.w + x);
          const l = 0.74 - ((x - xa) / (xb - xa)) * 0.5 - ((y - Y(y0)) / (y1 - y0)) * 0.2 + lech;
          return A[Math.max(1, Math.min(4, Math.round(l * 5)))];
        },
      );
      for (const k of o) {
        const x = k % p.w;
        const y = (k - x) / p.w;
        if (!o.has(k - p.w)) v.px(x, y, x < (xa + xb) / 2 ? A[5] : A[4]);
        else if (!o.has(k + p.w)) v.px(x, y, A[0]);
      }
    };
    // --- tay: bắp tay -> giáp khuỷu nhọn -> ống tay loe -> găng có ngón
    for (const s of [-1, 1]) {
      const X = (x) => cx + s * x;
      const [xa, xb] = s < 0 ? [X(30), X(18)] : [X(18), X(31)];
      const lech = s < 0 ? 0 : -0.12;
      giapTam(
        [
          [X(17), 58],
          [X(26), 58],
          [X(28.5), 72],
          [X(20), 73],
        ],
        xa,
        xb,
        lech - 0.16,
      );
      giapTam(
        [
          [X(19.5), 73],
          [X(29), 72],
          [X(31), 86],
          [X(20.5), 87],
        ],
        xa,
        xb,
        lech,
      );
      giapTam(
        [
          [X(19), 70],
          [X(25), 67.5],
          [X(33), 69],
          [X(29), 76],
          [X(20), 77],
        ],
        xa,
        xb,
        lech + 0.1,
      );
      // găng: mu bàn tay + bốn ngón (tay phải nắm chuôi kiếm nên ngón cụt)
      giapTam(
        [
          [X(20), 86],
          [X(31), 85],
          [X(31), 91],
          [X(21), 92],
        ],
        xa,
        xb,
        lech + 0.06,
      );
      for (let i = 0; i < 4; i++) {
        const x = X(22 + i * 2.7);
        const dai = s < 0 ? 5 + (i === 1 || i === 2 ? 2 : 0) : 2;
        net(x, Y(91), x + (s < 0 ? -0.6 : 0), Y(91 + dai), 1.8, i % 2 ? A[2] : A[3]);
        if (s < 0) v.px(x - 0.6, Y(92 + dai), A[5]);
      }
    }
    // trọng kiếm gãy trong tay phải (bên PHẢI hình), mũi gãy chĩa xuống đất
    kiem(77, Y(88), 81, Y(110), 2.4, { gay: 0.85 });
    // --- cổ tối + thân giáp: tấm ngực hai mảnh vai rộng, eo thót ba lá, giáp hông xoè
    v.da(
      [
        [cx - 6, Y(47)],
        [cx + 6, Y(47)],
        [cx + 9, Y(57)],
        [cx - 9, Y(57)],
      ],
      A[0],
    );
    for (const s of [-1, 0, 1]) {
      const X = (x) => cx + s * 9 + x;
      giapTam(
        [
          [X(-5), 83],
          [X(5), 83],
          [X(6 + s), 93 - Math.abs(s) * 2],
          [X(s), 97 - Math.abs(s) * 2],
          [X(-6 + s), 93 - Math.abs(s) * 2],
        ],
        cx - 15,
        cx + 15,
        -0.06,
      );
    }
    for (let i = 2; i >= 0; i--) {
      const r = 10.5 + i * 0.9;
      giapTam(
        [
          [cx - r, 74 + i * 3.4],
          [cx + r, 74 + i * 3.4],
          [cx + r + 0.5, 79 + i * 3.4],
          [cx, 80.5 + i * 3.4],
          [cx - r - 0.5, 79 + i * 3.4],
        ],
        cx - 13,
        cx + 13,
        -0.04,
      );
    }
    giapTam(
      [
        [cx, 54],
        [cx, 77],
        [cx - 9, 75],
        [cx - 14, 68],
        [cx - 18, 57],
        [cx - 10, 53],
      ],
      cx - 18,
      cx + 10,
      0.08,
    );
    giapTam(
      [
        [cx, 54],
        [cx + 10, 53],
        [cx + 18, 57],
        [cx + 14, 68],
        [cx + 9, 75],
        [cx, 77],
      ],
      cx - 6,
      cx + 18,
      -0.06,
    );
    net(cx, Y(55), cx, Y(76), 1, A[5]); // sống ngực
    // --- giáp vai ba lá chồng, gai nhọn
    for (const s of [-1, 1]) {
      const X = (x) => cx + s * x;
      const [xa, xb] = s < 0 ? [X(33), X(11)] : [X(11), X(35)];
      const lech = s < 0 ? 0.06 : -0.08;
      giapTam(
        [
          [X(18), 60],
          [X(32), 59],
          [X(31), 67],
          [X(20), 68],
        ],
        xa,
        xb,
        lech - 0.14,
      );
      giapTam(
        [
          [X(14), 55],
          [X(33), 54],
          [X(33), 62],
          [X(17), 64],
        ],
        xa,
        xb,
        lech - 0.04,
      );
      giapTam(
        [
          [X(11), 52],
          [X(20), 47],
          [X(31), 49],
          [X(34), 56],
          [X(16), 59],
        ],
        xa,
        xb,
        lech + 0.06,
      );
      v.da(
        [
          [X(20), Y(49)],
          [X(29), Y(37)],
          [X(27), Y(50)],
        ],
        s < 0 ? A[5] : A[4],
      );
    }
    // --- KIẾM GÃY CẮM KÍN THÂN: chuôi + đoạn lưỡi lộ ra, cắm chéo nhiều hướng
    for (const [hx, hy, tx, ty] of [
      [36, 64, 46, 72],
      [66, 60, 56, 70],
      [44, 86, 50, 78],
      [62, 84, 55, 77],
      [30, 54, 38, 60],
      [70, 50, 64, 57],
    ])
      kiem(hx, Y(hy), tx, Y(ty), 1.1, { gay: 0.9 });
    // --- ĐẦU: mũ trụ góc cạnh, vành trán nhọn, tấm má, hốc mặt TỐI với hai mắt lớn xếch rực (hồn không mặt)
    giapTam(
      [
        [cx, 29],
        [cx + 8, 33],
        [cx + 11, 42],
        [cx + 9, 53],
        [cx + 3, 57],
        [cx - 3, 57],
        [cx - 9, 53],
        [cx - 11, 42],
        [cx - 8, 33],
      ],
      cx - 11,
      cx + 11,
      0.04,
    );
    v.da(
      [
        [cx - 8, Y(42)],
        [cx, Y(45)],
        [cx + 8, Y(42)],
        [cx + 7, Y(50)],
        [cx + 3, Y(55)],
        [cx - 3, Y(55)],
        [cx - 7, Y(50)],
      ],
      0x0a1020,
    );
    net(cx - 10, Y(40), cx, Y(43.4), 1.8, A[4]);
    net(cx + 10, Y(40), cx, Y(43.4), 1.8, A[2]);
    v.da(
      [
        [cx - 1.6, Y(43)],
        [cx + 1.6, Y(43)],
        [cx, Y(51)],
      ],
      A[3],
    ); // sống mũi
    v.da(
      [
        [cx - 2.4, Y(40)],
        [cx, Y(19)],
        [cx + 0.4, Y(40)],
      ],
      A[5],
    ); // chóp mũ
    v.da(
      [
        [cx + 0.4, Y(40)],
        [cx, Y(19)],
        [cx + 2.4, Y(40)],
      ],
      A[2],
    );
    for (const s of [-1, 1]) {
      for (let yy = -4; yy <= 4; yy++)
        for (let xx = -5; xx <= 5; xx++) {
          const r = Math.hypot(xx / 5, yy / 4);
          if (r < 1) v.hoa(cx + s * 4.5 + xx, Y(47) + yy, 0x5fc8ff, Math.round(150 * (1 - r)));
        }
      v.da(
        [
          [cx + s * 1.8, Y(48.6)],
          [cx + s * 7, Y(45)],
          [cx + s * 6.4, Y(48.4)],
          [cx + s * 3.4, Y(50)],
        ],
        p.mat,
      );
    }
  }
  if (id === "ngu_to_tan_tran") {
    // Tinh chỉnh theo góp ý B (#2413): năm lão tổ mỗi người một DÁNG + pháp khí (thổ ấn / mộc trượng / hỏa / thủy / kim kiếm), đĩa đồng hạ
    // tông thành nền xỉn rêu, trận đồ sáng rõ; nhịp 2 cả năm CÙNG giơ pháp khí (cử động cùng một nhịp), trận bừng cột sáng năm sắc.
    const D = [0x1e1a16, 0x34302a, 0x4c463a, 0x665c48, 0x8a7a58]; // đồng xỉn
    const S = thang(0x6a6258, 4, { toi: 0x1a1610, sang: 0xd8d0c0 }); // đá bệ
    const DA = [0x2e1a10, 0x6e4a2c, 0xa87848, 0xd8ac74]; // da đồng
    const RAU = [0x8a8478, 0xb8b2a6, 0xe8e4dc]; // râu bạc
    const cx = 75;
    v.bong(cx, 99, 68, 3, 80);
    // --- đĩa trận đồng VỠ: vành ngoài, vành trong, nêm khuyết góc trên-phải, rêu bám
    const dy0 = 42;
    const R0 = 38;
    for (let y = dy0 - R0; y <= dy0 + R0; y++)
      for (let x = cx - R0; x <= cx + R0; x++) {
        const ux = (x + 0.5 - cx) / R0;
        const uy = (y + 0.5 - dy0) / R0;
        const d = Math.hypot(ux, uy);
        if (d > 1) continue;
        const g = Math.atan2(uy, ux);
        const rang = Math.sin(d * 23) * 0.06;
        if (g > -1.25 + rang && g < -0.45 + rang && d > 0.42) continue;
        let c = bac(D, Math.max(0.2, Math.min(0.78, sang(ux * 0.7, uy * 0.7) - 0.18)), x, y);
        const reu = Math.sin(x * 0.31 + y * 0.17) + Math.sin(y * 0.43 - x * 0.11);
        if (reu > 1.25) c = mix(c, 0x3e6a58, 0.5);
        if (Math.abs(d - 0.92) < 0.03 || Math.abs(d - 0.7) < 0.025) c = D[0];
        if (Math.abs(d - 0.96) < 0.025) c = ux + uy < 0.2 ? D[4] : D[2];
        v.px(x, y, c);
      }
    // ngôi sao khắc: nhịp 1 rãnh tối, nhịp 2 rãnh rực sáng
    const sao = (ox, oy, rx, ry) =>
      Array.from({ length: 5 }, (_, i) => {
        const g = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
        return [ox + Math.cos(g) * rx, oy + Math.sin(g) * ry];
      });
    const khac = sao(cx, dy0, R0 * 0.66, R0 * 0.66);
    khac.forEach(([x, y], i) => {
      const [x1, y1] = khac[(i + 1) % 5];
      const n = Math.ceil(Math.hypot(x1 - x, y1 - y));
      for (let k = 0; k <= n; k++) {
        const xx = x + ((x1 - x) * k) / n;
        const yy = y + ((y1 - y) * k) / n;
        if (!v.co(Math.round(xx), Math.round(yy))) continue; // không vẽ lơ lửng qua mảng vỡ
        v.px(xx, yy, nhip ? 0xffe08a : D[0]);
      }
    });
    v.net(cx + 6, dy0 - 10, cx - 4, dy0 + 6, D[0]);
    v.net(cx - 4, dy0 + 6, cx - 14, dy0 + 10, D[0]);
    // --- năm lão tổ: [x, hàng chân bệ, màu áo]; hai bên đứng sau, giữa đứng trước
    const TO = [
      [20, 91, 0],
      [130, 91, 4],
      [46, 95, 1],
      [104, 95, 3],
      [75, 98, 2],
    ];
    // --- cột sáng năm sắc bốc lên sau mỗi người ở nhịp 2
    if (nhip)
      for (const [x, chan, mau] of TO)
        for (let y = chan - 74; y < chan - 4; y++)
          for (let xx = x - 11; xx <= x + 11; xx++) {
            const a = (1 - Math.abs(xx - x) / 12) * ((y - chan + 74) / 70);
            v.hoa(xx, y, mix(p.ao[mau], 0xffffff, 0.3), Math.round(120 * a));
          }
    // --- trận đồ sáng dưới chân (phối cảnh elip): vành đôi + sao, lõi sáng có quầng
    const gy = 91;
    const net2 = (x, y) => {
      for (const d of [-1, 1]) v.hoa(x, y + d, 0xffb030, nhip ? 110 : 70);
      v.hoa(x, y, nhip ? 0xfffbe0 : p.hon, nhip ? 245 : 200);
    };
    const vong = new Set();
    const cham = (x, y) => {
      const k = `${Math.round(x)},${Math.round(y)}`;
      if (vong.has(k)) return;
      vong.add(k);
      net2(Math.round(x), Math.round(y));
    };
    for (let g = 0; g < Math.PI * 2; g += 0.01) cham(cx + Math.cos(g) * 67, gy + Math.sin(g) * 12);
    const dinh = sao(cx, gy, 62, 11);
    dinh.forEach(([x, y], i) => {
      const [x1, y1] = dinh[(i + 1) % 5];
      for (let k = 0; k <= 200; k++) cham(x + ((x1 - x) * k) / 200, y + ((y1 - y) * k) / 200);
    });

    /** Dải (tay áo / râu / dải lụa) qua các điểm [x, y, nửa rộng]: viền tối trước, lòng tô theo pháp tuyến ngang. */
    const dai = (pts, R, vien = true) => {
      for (const luot of vien ? [1, 0] : [0]) {
        const best = new Map();
        for (let i = 0; i + 1 < pts.length; i++) {
          const [x0, y0, r0] = pts[i];
          const [x1, y1, r1] = pts[i + 1];
          const l2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 || 1;
          const m = Math.max(r0, r1) + 1.5;
          for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++)
            for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
              const t = Math.max(
                0,
                Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / l2),
              );
              const ox = x - x0 - (x1 - x0) * t;
              const oy = y - y0 - (y1 - y0) * t;
              const r = r0 + (r1 - r0) * t + luot * 0.9;
              const d = Math.hypot(ox, oy) / r;
              const k = y * p.w + x;
              if (d > 1 || (best.has(k) && best.get(k)[0] <= d)) continue;
              best.set(k, [d, ox / r, oy / r]);
            }
        }
        for (const [k, [, nx, ny]] of best) {
          const x = k % p.w;
          const y = (k - x) / p.w;
          v.px(x, y, luot ? R[0] : bac(R, Math.max(0.25, sang(nx * 0.9, ny * 0.9)), x, y));
        }
      }
    };
    /** Áo: đa giác đối xứng / lệch cho sẵn, sáng trái tối phải theo bề ngang từng hàng, nếp vạt đậm dần xuống gấu. */
    const ao = (pts, A, nep) => {
      const o = new Map();
      v.da(pts, (x, y) => {
        const h = o.get(y) ?? [x, x];
        o.set(y, [Math.min(h[0], x), Math.max(h[1], x)]);
        return A[2];
      });
      const ys = [...o.keys()];
      const y0 = Math.min(...ys);
      const y1 = Math.max(...ys);
      for (const [y, [a, b]] of o)
        for (let x = a; x <= b; x++) {
          const u = (x - a) / Math.max(1, b - a);
          const t = (y - y0) / (y1 - y0);
          let l = 0.82 - u * 0.62;
          if (t > 0.45) {
            const s = Math.sin(u * Math.PI * nep + 0.6);
            l += s > 0.55 ? 0.16 : s < -0.55 ? -0.24 : 0;
          }
          v.px(x, y, y === y1 ? A[0] : A[Math.max(0, Math.min(4, Math.round(l * 4)))]);
        }
    };
    /** Mặt: da đồng, hốc mắt tối, hai mắt rực; `may` = màu mày (null thì không có). */
    const mat = (x, y, rx, ry, may, R = DA) => {
      khoi(x, y, rx, ry, R, { lech: 0.05 });
      for (const s of [-1, 1]) {
        const e = Math.round(x + (s < 0 ? -2.5 : 1.5));
        v.px(e, y, DA[0]);
        v.px(e + 1, y, DA[0]);
        v.px(e, y + 1, p.mat);
        v.px(e + 1, y + 1, p.mat);
        if (may != null) {
          v.px(e - 0.4 + s * 0.6, y - 1, may);
          v.px(e + 0.6 + s * 0.6, y - 1, may);
        }
      }
    };
    const tay = (x, y) => khoi(x, y, 2.2, 2.2, DA, { lech: 0.12 });
    /** Quầng sáng pháp khí. */
    const quang = (x, y, r, c, a) => {
      for (let yy = -r; yy <= r; yy++)
        for (let xx = -r; xx <= r; xx++) {
          const d = Math.hypot(xx, yy) / r;
          if (d < 1) v.hoa(x + xx, y + yy, c, Math.round(a * (1 - d)));
        }
    };
    /** Ngọn lửa ba lớp, gốc (x, y), cao `h`. */
    const lua = (x, y, h) => {
      for (const [k, c] of [
        [1, 0xd84018],
        [0.68, 0xff9a30],
        [0.36, 0xfff0a0],
      ])
        for (let t = 0; t <= h * k; t += 0.5) {
          const w = h * 0.36 * k * Math.sin(Math.PI * Math.min(1, 0.32 + (0.68 * t) / (h * k)));
          const lx = Math.sin(t * 0.7 + (nhip ? 1.6 : 0)) * t * 0.09;
          for (let q = -w; q <= w; q += 0.5) v.px(x + q + lx, y - t, c);
        }
    };

    for (const [x, chan, mau] of TO) {
      const A = thang(p.ao[mau], 5, { toi: 0x140c08, sang: 0xfff8e8 });
      const b = chan - 5;
      // bệ đá + vành sáng màu của người đó
      v.chunhat(x - 11, b, x + 11, chan, (xx, yy) =>
        yy === b
          ? mix(p.ao[mau], 0xffffff, nhip ? 0.6 : 0.15)
          : xx < x - 5
            ? S[2]
            : xx > x + 6
              ? S[0]
              : S[1],
      );
      if (mau === 0) {
        // THỔ: lùn, bụng to, đầu trọc, râu quai nón; ôm ấn đá vuông trước bụng, nhịp 2 đội ấn qua đầu
        ao(
          [
            [x - 8, b - 25],
            [x + 8, b - 25],
            [x + 12, b - 12],
            [x + 11, b - 1],
            [x - 11, b - 1],
            [x - 12, b - 12],
          ],
          A,
          5,
        );
        mat(x, b - 30, 5.5, 5.8, RAU[2]);
        v.da(
          [
            [x - 6, b - 28],
            [x + 6, b - 28],
            [x + 5, b - 22],
            [x, b - 19],
            [x - 5, b - 22],
          ],
          (xx, yy) => (yy < b - 26 && Math.abs(xx - x) < 3 ? null : xx < x + 1 ? RAU[2] : RAU[1]),
        );
        const ay = nhip ? b - 47 : b - 16;
        const an = () => {
          v.chunhat(x - 7, ay, x + 7, ay + 9, (xx, yy) =>
            xx === x - 7 || xx === x + 7 || yy === ay + 9
              ? 0x3a2410
              : yy <= ay + 1
                ? 0xf4d890
                : xx < x
                  ? 0xb88838
                  : 0x8e6428,
          );
          v.chunhat(x - 3, ay - 3, x + 3, ay - 1, (xx) => (xx < x ? 0xd8a850 : 0x8e6428)); // núm ấn
          for (let k = -3; k <= 3; k++)
            for (const [q, w] of [
              [k, -2],
              [k, 3],
              [-3, k],
              [3, k],
            ])
              if (w >= -2 && w <= 3) v.px(x + q, ay + 5 + w - 1, nhip ? 0xfffbe0 : 0xffd870);
        };
        if (nhip) quang(x, ay + 4, 13, 0xffd870, 130);
        if (nhip) an();
        for (const s of [-1, 1])
          dai(
            nhip
              ? [
                  [x + s * 9, b - 22, 3.4],
                  [x + s * 12, b - 30, 3],
                  [x + s * 9, b - 36, 3],
                ]
              : [
                  [x + s * 9, b - 22, 3.4],
                  [x + s * 12, b - 14, 3.2],
                  [x + s * 9, b - 9, 3],
                ],
            A,
          );
        if (!nhip) an();
        for (const s of [-1, 1]) tay(x + s * 7.5, nhip ? b - 38 : b - 8);
      } else if (mau === 1) {
        // MỘC: lưng gù, nón rộng vành, râu dài chấm gối, chống trượng gốc cây đâm lá; nhịp 2 nhấc trượng
        const n = nhip ? -5 : 0;
        ao(
          [
            [x - 7, b - 27],
            [x + 3, b - 27],
            [x + 7, b - 18],
            [x + 9, b - 1],
            [x - 10, b - 1],
            [x - 11, b - 19],
          ],
          A,
          5,
        );
        // trượng: thân cong mấu, chùm lá trên ngọn; nhịp 2 ngọn nghiêng về TRÁI để tán lá không dính lửa tay trái của Hỏa (góp ý B #2485)
        const ng = nhip ? -6 : 0;
        dai(
          [
            [x + 11, b - 2 + n, 0.9],
            [x + 10, b - 18 + n, 1],
            [x + 12 + ng * 0.4, b - 30 + n, 1.2],
            [x + 9 + ng, b - 39 + n, 1.4],
          ],
          [0x24140a, 0x4a2e18, 0x7a5030, 0xa87848],
        );
        if (nhip) quang(x + 9 + ng, b - 42 + n, 12, 0xa0ff90, 150);
        for (const [lx, ly] of [
          [4, -40],
          [13, -41],
          [6, -45],
          [11, -46],
          [9, -42],
        ])
          khoi(
            x + lx + ng,
            b + ly + n,
            3.4,
            2.6,
            [0x123018, 0x2a6a34, 0x58a848, nhip ? 0xe0ffa0 : 0x9ad868],
            {
              lech: 0.1,
            },
          );
        mat(x + 1, b - 30, 4.6, 4.6, RAU[2]);
        dai(
          [
            [x + 1, b - 25, 2.8],
            [x + 2, b - 18, 2.4],
            [x + (nhip ? 4 : 1), b - 9, 0.8],
          ],
          [RAU[0], RAU[1], RAU[2], RAU[2]],
        );
        // nón lá rộng vành
        v.da(
          [
            [x + 1, b - 41],
            [x + 10, b - 33],
            [x - 8, b - 33],
          ],
          (xx, yy) =>
            yy >= b - 34
              ? 0x5a4020
              : (xx - x - 1) / (yy - b + 42) < -0.15
                ? 0xe8cc88
                : (xx - x - 1) / (yy - b + 42) < 0.5
                  ? 0xc4a058
                  : 0x8e6c34,
        );
        dai(
          [
            [x + 4, b - 23, 3],
            [x + 8, b - 18, 2.8],
            [x + 10, b - 22 + n, 2.4],
          ],
          A,
        );
        tay(x + 10.5, b - 23 + n);
        dai(
          nhip
            ? [
                [x - 7, b - 23, 3.2],
                [x - 11, b - 28, 3],
                [x - 11, b - 34, 2.6],
              ]
            : [
                [x - 7, b - 23, 3.2],
                [x - 9, b - 15, 3.2],
                [x - 4, b - 13, 2.8],
              ],
          A,
        );
        tay(x - (nhip ? 11 : 2), nhip ? b - 37 : b - 13);
      } else if (mau === 2) {
        // HỎA (chủ trận): cao lớn nhất, tóc dựng thành lửa, râu lửa ngắn; hai tay nâng hai ngọn lửa, nhịp 2 giơ cao
        ao(
          [
            [x - 8, b - 33],
            [x + 8, b - 33],
            [x + 7, b - 20],
            [x + 12, b - 1],
            [x - 12, b - 1],
            [x - 7, b - 20],
          ],
          A,
          6,
        );
        v.chunhat(x - 7, b - 20, x + 7, b - 18, (xx, yy) =>
          yy === b - 19 ? (Math.abs(xx - x) < 2 ? 0xfff0a0 : 0xe0a840) : 0x5a1c10,
        );
        v.chunhat(x - 1, b - 17, x + 1, b - 3, (xx) => (xx < x ? 0xe0a840 : 0x9a5c20)); // dải đai buông
        mat(x, b - 39, 5, 5.2, 0xff9a30);
        for (const [q, h] of [
          [-4, 9],
          [4, 9],
          [0, 14],
        ])
          lua(x + q, b - 42, h);
        v.da(
          [
            [x - 4, b - 36],
            [x + 5, b - 36],
            [x + 0.5, b - 28],
          ],
          (xx) => (xx < x + 1 ? 0xffb048 : 0xc84c1c),
        );
        for (const s of [-1, 1]) {
          const [hx, hy] = nhip ? [x + s * 13, b - 40] : [x + s * 14, b - 22];
          quang(hx, hy - 6, 10, 0xff9030, 120);
          dai(
            [
              [x + s * 8, b - 30, 3.4],
              [x + s * 12, nhip ? b - 29 : b - 21, 3.2],
              [hx, hy + 3, 3.2],
            ],
            A,
          );
          tay(hx, hy);
          lua(hx, hy - 2, nhip ? 13 : 9);
        }
      } else if (mau === 3) {
        // THỦY: nữ tổ mảnh, tóc búi cao cài trâm, không râu, tay áo dài thướt tha; nâng cầu nước, nhịp 2 tung cầu lên
        const T = [0x101828, 0x24344e, 0x40587c, 0x6c8cb4];
        dai(
          [
            [x - 3, b - 34, 2.6],
            [x - 6, b - 22, 2],
            [x - 7, b - 13, 1],
          ],
          T,
        ); // tóc xoã sau lưng
        ao(
          [
            [x - 5, b - 29],
            [x + 5, b - 29],
            [x + 3.5, b - 19],
            [x + 7, b - 8],
            [x + 11, b - 1],
            [x - 10, b - 1],
            [x - 6, b - 8],
            [x - 3.5, b - 19],
          ],
          A,
          5,
        );
        v.chunhat(x - 3, b - 20, x + 3, b - 18, (xx, yy) => (yy === b - 19 ? 0xe8f4ff : A[0]));
        khoi(x, b - 35, 5, 5, T);
        khoi(x, b - 42, 3.2, 3, T, { lech: 0.1 }); // búi tóc
        v.net(x - 5, b - 43, x + 5, b - 41, 0xffe08a); // trâm
        mat(x, b - 34, 3.8, 4.4, null, [0x8a5a48, 0xc89878, 0xe8c4a0, 0xf8e0c4]);
        v.px(x, b - 31, 0xb03848);
        v.chunhat(x - 4, b - 38, x + 3, b - 37, T[2]); // tóc mái
        const oy = nhip ? b - 49 : b - 28;
        const ox = x + (nhip ? 9 : 12);
        quang(ox, oy, nhip ? 11 : 8, 0x80d0ff, 150);
        v.elip(ox, oy, 4.2, 4.2, (xx, yy, nx, ny) =>
          nx < -0.1 && ny < -0.2 && nx * nx + ny * ny < 0.6
            ? 0xf0fcff
            : nx + ny > 0.6
              ? 0x2a68b0
              : 0x60b0ec,
        );
        dai(
          [
            [x + 5, b - 27, 2.4],
            nhip ? [x + 9, b - 31, 2.6] : [x + 7, b - 18, 2.6],
            nhip ? [x + 10, b - 38, 2.8] : [x + 11, b - 18, 2.6],
          ],
          A,
        );
        tay(x + (nhip ? 10 : 12), nhip ? b - 42 : b - 21);
        // tay kia: ống tay buông dài, nhịp 2 bay sang trái
        dai(
          nhip
            ? [
                [x - 5, b - 27, 2.4],
                [x - 10, b - 24, 2.8],
                [x - 13, b - 16, 3.4],
              ]
            : [
                [x - 5, b - 27, 2.4],
                [x - 8, b - 18, 2.8],
                [x - 9, b - 9, 3.6],
              ],
          A,
        );
      } else {
        // KIM: cao gầy, quan vàng búi tóc, râu mảnh; hai tay chống kiếm trước thân, nhịp 2 dựng kiếm chỉ trời
        ao(
          [
            [x - 7, b - 32],
            [x + 7, b - 32],
            [x + 5.5, b - 19],
            [x + 9, b - 1],
            [x - 9, b - 1],
            [x - 5.5, b - 19],
          ],
          A,
          5,
        );
        khoi(x, b - 39, 4.8, 4.6, RAU);
        v.chunhat(x - 2, b - 47, x + 2, b - 43, (xx, yy) =>
          yy === b - 45 ? 0x7a5420 : xx < x ? 0xffe08a : 0xc89038,
        );
        mat(x, b - 37, 4.4, 4.8, RAU[2]);
        dai(
          [
            [x + 0.5, b - 32, 2.4],
            [x + 0.5, b - 26, 1.8],
            [x + 0.5, b - 21, 0.6],
          ],
          [RAU[0], RAU[1], RAU[2], RAU[2]],
        );
        const kx = nhip ? x - 9 : x;
        const hy = nhip ? b - 34 : b - 21; // tâm chuôi
        const m = nhip ? b - 66 : b - 1; // mũi kiếm
        const h = Math.sign(m - hy);
        if (nhip) for (let k = 0; k < 5; k++) quang(kx, hy - 5 - k * 6, 6, 0xe8f4ff, 110);
        for (let t = 3; t <= Math.abs(m - hy); t++) {
          const w = Math.abs(m - hy) - t < 3 ? 0 : 1;
          v.px(kx - w - 1, hy + h * t, 0x2c3850);
          v.px(kx + w + 1, hy + h * t, 0x2c3850);
          for (let q = -w; q <= w; q++)
            v.px(kx + q, hy + h * t, q < 0 ? 0xffffff : q ? 0x7088a8 : 0xc4d4e8);
        }
        v.chunhat(kx - 4, hy + h * 3, kx + 4, hy + h * 3, 0xe0a840);
        v.chunhat(kx - 4, hy + h * 4, kx + 4, hy + h * 4, 0x5a3a14);
        v.chunhat(
          kx - 1,
          Math.min(hy + h * 2, hy - h * 4),
          kx,
          Math.max(hy + h * 2, hy - h * 4),
          0x6a2c20,
        );
        dai(
          [
            [x + 6, b - 29, 2.8],
            [x + 9, b - 22, 3],
            nhip ? [x + 4, b - 18, 2.8] : [x + 4, b - 20, 2.6],
          ],
          A,
        );
        dai(
          [
            [x - 6, b - 29, 2.8],
            [x - (nhip ? 11 : 9), nhip ? b - 25 : b - 22, 3],
            nhip ? [kx - 1, hy + 4, 2.6] : [x - 4, b - 20, 2.6],
          ],
          A,
        );
        tay(nhip ? kx : x - 1.5, nhip ? hy : b - 21);
        tay(nhip ? x + 1.5 : x + 1.5, nhip ? b - 19 : b - 22);
      }
    }
  }
  if (id === "tan_bang_lao_to") {
    const L = thang(p.giap, 5, { toi: 0x1a2a48, sang: 0xffffff }); // lông băng
    const V = thang(p.kiem, 4, { toi: 0x3a2a10, sang: 0xfff4d0 }); // mỏ / vuốt vàng
    const vo = nhip ? -3 : 3; // cánh vỗ
    const hs = nhip ? 1 : 0; // đầu nhún
    /** Lông vũ dài: gốc (x0, y0) -> ngọn (x1, y1), nửa rộng `rong` ở gốc thu nhọn về ngọn; nửa trên-trái sáng, sống lông tối. */
    const long = (x0, y0, x1, y1, rong, R, { rach = 0 } = {}) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const l = Math.hypot(dx, dy) || 1;
      const ux = dx / l;
      const uy = dy / l;
      for (let t = 0; t <= l; t += 0.5) {
        const w = rong * (1 - (t / l) ** 1.6);
        // lông rách: khuyết vài khúc dọc mép ngọn
        if (rach && t > l * 0.45 && Math.sin(t * 1.7 + rach) > 0.35) continue;
        for (let k = -w; k <= w; k += 0.5) {
          const c = Math.abs(k) < 0.5 ? R[1] : k < 0 ? R[3] : R[2];
          v.px(x0 + ux * t - uy * k, y0 + uy * t + ux * k, c);
        }
      }
    };
    // --- bóng
    v.bong(52, 70, 26, 2.6, 80);
    const LX = L.map((c) => mix(c, 0x0a1428, 0.3));
    // --- cánh LÀNH (phía XA, sau thân): giơ cao, xương cánh từ vai lên cổ tay, lông sơ cấp dài xoè về sau-trên
    const vai = [56, 38];
    const coTay = [42, 18 + vo * 0.6];
    long(vai[0], vai[1], coTay[0], coTay[1], 3.6, LX);
    for (let i = 0; i < 7; i++) {
      const g = -2.35 - i * 0.15 + vo * 0.01;
      const dai = 26 - i * 1.4;
      long(
        coTay[0] + i * 1.3,
        coTay[1] + i * 1.8,
        coTay[0] + Math.cos(g) * dai,
        Math.max(4, coTay[1] + Math.sin(g) * dai + i * 2.2),
        2.4,
        LX,
      );
    }
    // --- đuôi: lông dài trải về trái-dưới
    for (let i = 0; i < 5; i++) long(32, 50, 5 + i * 2, 52 + i * 2.6, 2.6, L);
    // --- chân + vuốt (sau thân để thân che đùi)
    for (const [gx, bx] of [
      [48, 46],
      [58, 60],
    ]) {
      long(gx, 54, bx, 65, 1.6, V);
      for (const dx of [-3, 0, 3]) long(bx, 65, bx + dx, 67.5, 0.9, V);
    }
    // --- thân: khối lông thuôn nghiêng + vảy lông ngực
    khoi(48, 46, 21, 11, L, { lech: 0.04 });
    khoi(60, 44, 9, 9, L, { lech: 0.08 }); // ngực ưỡn
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        const x = 61 + j * 3.5 - i;
        const y = 41 + i * 3.2;
        v.px(x, y, L[1]);
        v.px(x + 1, y + 1, L[1]);
      }
    // --- cổ dài thon cong + đầu
    for (let t = 0; t <= 1; t += 0.04) {
      const x = 64 + t * 14 + Math.sin(t * Math.PI) * 2;
      const y = 40 - t * 18 + hs * t;
      khoi(x, y, 4.6 - t * 1.4, 4.6 - t * 1.4, L, { lech: 0.06 });
    }
    khoi(82, 21 + hs, 7, 5.6, L, { lech: 0.08 });
    // mào lông vuốt ra sau
    for (const [tx, ty] of [
      [66, 10],
      [69, 7],
      [73, 6],
    ])
      long(80, 18 + hs, tx, ty + hs, 1.7, L);
    // mỏ móc vàng dài: hàm trên móc xuống, hàm dưới ngắn
    v.da(
      [
        [86, 18 + hs],
        [100, 20 + hs],
        [102, 26 + hs],
        [97, 23.5 + hs],
        [87, 24 + hs],
      ],
      (x, y) => (y < 21 + hs ? V[3] : V[2]),
    );
    v.da(
      [
        [87, 24.5 + hs],
        [95, 25 + hs],
        [87, 27 + hs],
      ],
      V[1],
    );
    // mắt sáng có quầng
    for (let yy = -2; yy <= 2; yy++)
      for (let xx = -2; xx <= 2; xx++)
        if (xx * xx + yy * yy <= 5) v.hoa(83 + xx, 20 + hs + yy, 0x9fe8ff, 90);
    v.px(83, 20 + hs, p.mat);
    v.px(84, 20 + hs, p.mat);
    v.px(84, 21 + hs, 0x0a1428);
    // --- cánh GÃY (phía GẦN, trước thân; góp ý B: bản trước giống chùm lông đuôi): cánh trên còn lông xám, khuỷu gãy LÌA lộ hai đầu
    // xương ngà lởm chởm, cẳng cánh trơ xương TREO THẲNG xuống trước thân với vài lông rách thưa
    const LG = thang(0x8e9cb4, 5, { toi: 0x141c2c, sang: 0xe8eef8 });
    const XG = [0x6a5c4c, 0xb8a888, 0xf0e6cc]; // xương ngà
    const dua = nhip ? 1.6 : 0; // cẳng cánh đung đưa
    /** Khúc xương: thân mảnh, sáng bên trái, hai đầu khớp phình. */
    const xuong = (x0, y0, x1, y1) => {
      net(x0, y0, x1, y1, 3, XG[0]);
      net(x0 - 0.4, y0, x1 - 0.4, y1, 1.6, XG[2]);
    };
    xuong(41, 41, 34 + dua, 52); // cẳng cánh, trơ ở đoạn gần vết gãy
    xuong(34 + dua, 52, 37 + dua, 58); // ngón cánh gập ngược
    // lông rách xám sẫm bám nửa dưới cẳng cánh, rủ THẲNG xuống, dài ngắn xen kẽ
    const LS = LG.map((c) => mix(c, 0x1a2438, 0.28));
    for (const [x, y, dai, lech] of [
      [38, 47, 11, 3],
      [30, 52, 11, -4],
      [36, 51, 13, 2],
      [33, 52, 13, -1],
    ])
      long(x + dua * 0.8, y, x + lech + dua * 1.6, y + dai, 2.4, LS, { rach: dai });
    // cánh trên: vai -> khuỷu, lông phủ ngắn so le
    long(57, 40, 42, 32, 4.2, LG);
    for (let i = 0; i < 5; i++)
      long(54 - i * 2.6, 40 - i * 1.6, 51 - i * 2.8, 47 - i * 1.2, 2.2, LG);
    // khuỷu gãy: đầu xương trên nhọn xiên thò khỏi lông, khe hở tối, đầu dưới vỡ răng cưa
    v.da(
      [
        [45, 31.5],
        [37, 32],
        [41, 34],
        [38.5, 36],
        [45, 36],
      ],
      (x, y) => (y < 34 ? XG[2] : XG[1]),
    );
    for (const [x, y] of [
      [38, 40],
      [40, 39],
      [42, 40],
    ])
      v.px(x, y, XG[2]);
    for (const [x, y] of [
      [40, 37],
      [41, 37],
      [42, 37],
      [39, 38],
      [41, 38],
    ])
      v.px(x, y, 0x5a1a2c); // máu tối ở vết gãy
    // vài lông rụng rời dưới đất
    long(16, 66, 24, 65, 1, L);
    long(70, 66.5, 76, 66, 1, L);
    // --- sương băng bay quanh (bán trong suốt)
    for (const [x, y] of [
      [14, 30],
      [22, 44],
      [92, 44],
      [100, 34],
      [10, 46],
      [86, 60],
      [24, 12],
    ]) {
      v.hoa(x + vo * 0.3, y, p.hon, 160);
      v.hoa(x + 1 + vo * 0.3, y, p.hon, 90);
    }
  }
  if (id === "ho_hoang_tan_hon") {
    const T = thang(p.giap, 5, { toi: 0x0a0608, sang: 0x8a7a90 }); // lông than
    const E = thang(p.hon, 4, { toi: 0x8a2a10, sang: 0xfff0c0 }); // than hồng / lửa
    const buoc = nhip ? 1 : 0;
    const hs = nhip ? 1 : 0;
    /** Ống chân: chuỗi khối từ (x0, y0) tới (x1, y1), bán kính r0 -> r1. */
    const ongChan = (x0, y0, x1, y1, r0, r1, R) => {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        khoi(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t, r0 + (r1 - r0) * t, R, {
          lech: 0.04,
        });
      }
    };
    // --- bóng
    v.bong(64, 79, 40, 3, 85);
    // --- đuôi cháy: MỌC LIỀN từ đỉnh hông (gốc nằm trong khối hông), cong lên-sau, ngọn là lửa (góp ý B #2416: đuôi que tách khỏi mông)
    for (let t = 0; t <= 1; t += 0.03) {
      // cung cong VỒNG lên rồi hạ ngọn (dáng đuôi hổ), dày ở gốc thuôn dần
      const x = 34 - t * 24;
      const y = 46 - t * 22 - Math.sin(t * Math.PI) * 7 + (nhip ? t * 2 : 0);
      khoi(x, y, 4.2 - t * 2.2, 4.2 - t * 2.2, T, { lech: 0.05 });
    }
    for (let i = 0; i < 9; i++) {
      const g = -Math.PI / 2 + (i - 4) * 0.22;
      const dai = 9 - Math.abs(i - 4) * 1.4 + (nhip ? 1.5 : 0);
      net(
        10,
        24 + hs,
        10 + Math.cos(g) * dai,
        24 + hs + Math.sin(g) * dai,
        2.2 - Math.abs(i - 4) * 0.2,
        (t) => (t > 0.6 ? E[3] : t > 0.3 ? E[2] : E[1]),
      );
    }
    // --- DÁNG MÈO LỚN (góp ý B #2416: trước đây ba khối tròn bằng nhau ra dáng gấu / hà mã): ngực sâu, eo thót, hông gọn, cổ rõ,
    // chân trước thẳng thon, chân sau có đùi + khuỷu gập về sau.
    const TX = T.map((c) => mix(c, 0x000000, 0.35));
    /** Chân sau: đùi (xuống-sau) rồi cẳng (xuống-trước) tới bàn chân ở (bx, 76). */
    const chanSau = (hx0, hy0, bx, R) => {
      ongChan(hx0, hy0, hx0 - 5, hy0 + 12, 7, 4.2, R); // đùi
      ongChan(hx0 - 5, hy0 + 12, bx, 76, 3.6, 2.8, R); // cẳng
    };
    // chân phía xa (tối hơn)
    chanSau(54, 55, 50 - buoc, TX); // bước lên trước chân gần: thấy đủ hai chân sau (góp ý B #2469)
    ongChan(84, 56, 84 + buoc, 76, 4.6, 3, TX);
    // thân: hông gọn, eo thót, ngực sâu + vai u cao, cổ
    khoi(42, 52, 12, 11, T, { lech: 0.02 }); // hông
    khoi(58, 51, 14, 9, T, { lech: 0.03 }); // eo (thấp, mỏng)
    khoi(78, 49, 14, 14, T, { lech: 0.06 }); // ngực sâu + vai
    khoi(92, 44, 9, 10, T, { lech: 0.06 }); // cổ
    khoi(76, 60, 10, 4, T, { lech: -0.12 }); // ức tối dưới ngực
    // chân phía gần
    chanSau(40, 56, 34 + buoc, T);
    ongChan(88, 56, 90 - buoc, 76, 5, 3.2, T);
    for (const bx of [34 + buoc, 90 - buoc]) {
      khoi(bx + 1.5, 76, 4.4, 2.4, T, { lech: 0.1 });
      for (const ox of [-1, 2, 5]) v.px(bx + ox, 78, p.kiem); // móng vuốt trắng xương
    }
    // --- đầu: sọ to, mõm, hàm dưới há, tai, nanh kiếm
    const hx = 104;
    const hy = 40 + hs;
    khoi(hx - 6, hy - 9, 4, 4, T, { lech: 0.1 }); // tai sau
    khoi(hx + 3, hy - 10, 4, 4, T, { lech: 0.1 }); // tai trước
    v.px(hx + 3, hy - 10, E[1]);
    v.px(hx - 6, hy - 9, E[1]);
    khoi(hx, hy, 13, 11, T, { lech: 0.06 });
    khoi(hx + 10, hy + 5, 7.5, 5.5, T, { lech: 0.1 }); // mõm
    khoi(hx + 8, hy + 11, 7, 3, T, { lech: -0.05 }); // hàm dưới
    v.elip(hx + 9, hy + 8.5, 5, 1.4, 0x3a0808); // miệng đỏ thẫm
    v.chunhat(hx + 16, Math.round(hy + 3), hx + 17, Math.round(hy + 4), 0x0a0608); // mũi
    for (const [nx, dai] of [
      [hx + 5, 7],
      [hx + 12, 6],
    ])
      for (let k = 0; k < dai; k++) {
        v.px(nx, hy + 7 + k, p.kiem);
        if (k < dai - 2) v.px(nx + 1, hy + 7 + k, mix(p.kiem, 0x8a7a6a, 0.4));
      }
    // mắt rực có quầng + dấu lửa trên trán (hình thoi, không chữ)
    // mắt TO hơn (góp ý B: mắt nhỏ): hốc mắt tối 5x3, tròng rực 4x2, con ngươi dọc tối, quầng lửa
    for (let yy = -4; yy <= 4; yy++)
      for (let xx = -4; xx <= 4; xx++)
        if (xx * xx + yy * yy <= 16) v.hoa(hx + 5 + xx, hy - 2 + yy, p.hon, 110);
    // mắt hạnh xếch: mày tối chéo phía trên, tròng rực năm điểm xếch lên về phía mõm, con ngươi dọc tối
    const ey = Math.round(hy);
    for (const [x, y] of [
      [hx + 1, ey - 4],
      [hx + 2, ey - 4],
      [hx + 3, ey - 4],
      [hx + 4, ey - 5],
      [hx + 5, ey - 5],
      [hx + 6, ey - 5],
      [hx + 7, ey - 6],
      [hx + 2, ey - 1],
      [hx + 3, ey - 1],
    ])
      v.px(x, y, 0x0a0608);
    for (const [x, y] of [
      [hx + 2, ey - 2],
      [hx + 3, ey - 3],
      [hx + 4, ey - 2],
      [hx + 5, ey - 3],
      [hx + 6, ey - 4],
    ])
      v.px(x, y, p.mat);
    v.px(hx + 4, ey - 3, 0x2a0a04); // con ngươi dọc
    v.px(hx + 3, ey - 2, 0x2a0a04);
    v.da(
      [
        [hx - 2, hy - 8],
        [hx + 1, hy - 4],
        [hx - 2, hy],
        [hx - 5, hy - 4],
      ],
      E[2],
    );
    v.px(hx - 2, hy - 4, E[3]);
    // --- VẰN THAN HỒNG: chỉ tô lên điểm đã có lông (không tràn ra ngoài hình), cong theo thân
    const van = (x0, y0, dai, cong) => {
      for (let t = 0; t <= 1; t += 0.04) {
        const x = Math.round(x0 + Math.sin(t * Math.PI) * cong);
        const y = Math.round(y0 + t * dai);
        const day = t > 0.2 && t < 0.7 ? 2 : 1; // thuôn hai đầu
        for (let w = 0; w < day; w++)
          if (v.co(x + w, y) && v.s.alpha(x + w, y) === 255) v.px(x + w, y, w === 0 ? E[2] : E[1]);
      }
    };
    for (const [x, y, d, c] of [
      [38, 44, 12, -2],
      [45, 42, 17, -2.5],
      [51, 42, 9, -1.5],
      [57, 41, 18, -3],
      [63, 41, 10, -1.5],
      [69, 39, 18, -2.5],
      [76, 35, 11, -1.5],
      [83, 34, 16, -2],
      [96, 31, 8, -1],
      [104, 31, 6, -0.5],
      [86, 62, 7, 1],
      [89, 66, 5, 1],
      [34, 64, 6, -1],
      [108, 44, 4, 1],
    ])
      van(x, y, d, c);
    // --- bờm lửa dọc gáy và lưng (ngọn nhọn hắt lên, cao dần về vai)
    for (let i = 0; i < 9; i++) {
      const x = 44 + i * 6;
      const y = (i < 5 ? 41 : 36 - (i - 5) * 1.5) + 1;
      const cao = 4 + Math.min(i, 6) * 1.1 + ((i + buoc) % 2) * 2;
      v.da(
        [
          [x - 3, y],
          [x - 1, y - cao],
          [x + 3, y],
        ],
        (xx, yy) => (yy < y - cao * 0.55 ? E[3] : yy < y - cao * 0.25 ? E[2] : E[1]),
      );
    }
    // --- NỬA SAU TAN THÀNH TÀN TRO: điểm đặc phía sau mông mờ dần theo hoà sắc, tàn lửa bay lên-sau
    // (góp ý B: mông chưa mờ dần rõ) -> dốc mờ DÀI hơn (x 52 -> 24) và sâu hơn, mép tan có vệt tro xám, mảnh tàn vỡ bay ra sau
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < 52; x++) {
        if (v.s.alpha(x, y) !== 255 || y < 40) continue; // đuôi (y < 40) giữ đặc: ngọn đuôi lửa vẫn rõ
        const k = (52 - x) / 28; // 0 ở x = 52, 1 ở x = 24
        if (k <= 0) continue;
        if (((x * 7 + y * 3 + buoc) % 5) / 5 < k * 1.1) {
          const xam = k > 0.55 && (x + y) % 3 === 0;
          v.px(x, y, xam ? 0x8a8288 : v.mau(x, y), Math.max(24, Math.round(255 * (1 - k * 0.9))));
        }
      }
    // mảnh tàn vỡ (khối than nhỏ viền hồng) rời khỏi hông bay lên-sau
    for (const [x, y, r] of [
      [22, 50, 1.6],
      [16, 44, 1.2],
      [26, 62, 1.4],
      [12, 56, 1],
    ]) {
      khoi(x - buoc, y - buoc, r, r, TX, { lech: 0.1 });
      v.px(x - buoc + 1, y - buoc - 1, E[2]);
    }
    for (const [x, y] of [
      [20, 40],
      [14, 48],
      [24, 34],
      [8, 40],
      [18, 56],
      [30, 30],
      [6, 52],
      [12, 34],
    ]) {
      v.hoa(x - buoc, y - buoc, E[2], 200);
      v.hoa(x - buoc + 1, y - buoc, E[1], 110);
    }
  }
  if (id === "tan_hon_yeu_hoang") {
    const T = thang(p.giap, 5, { toi: 0x08040e, sang: 0x9a86b8 }); // áo bào tím đen
    const V = thang(p.kiem, 4, { toi: 0x5a3a10, sang: 0xfffae0 }); // vàng
    const X = thang(0xd8ccb0, 4, { toi: 0x4a4030, sang: 0xffffff }); // sừng ngà
    const bob = nhip ? -1 : 0;
    const Y = (y) => y + bob;
    const cx = 60;
    // --- quầng tối sau lưng + tia gai (vầng hào quang của đế vương bị phong)
    for (let y = 2; y < 96; y++)
      for (let x = 10; x < 110; x++) {
        const d = Math.hypot((x - cx) / 48, (y - 46) / 44);
        if (d < 1) v.hoa(x, y, p.hon, Math.round(70 * (1 - d) ** 0.7));
      }
    for (let i = 0; i < 9; i++) {
      const g = Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5) + (nhip ? 0.03 : 0);
      const r0 = 24;
      const r1 = 36 + (i % 2) * 4;
      v.da(
        [
          [cx + Math.cos(g - 0.06) * r0, Y(46) + Math.sin(g - 0.06) * r0],
          [cx + Math.cos(g) * r1, Y(46) + Math.sin(g) * r1],
          [cx + Math.cos(g + 0.06) * r0, Y(46) + Math.sin(g + 0.06) * r0],
        ],
        (x) => (x < cx ? T[2] : T[1]),
      );
      v.px(cx + Math.cos(g) * r1, Y(46) + Math.sin(g) * r1, V[2]);
    }
    // --- áo bào: thân hình thang rộng dần xuống, tô theo pháp tuyến giả (trái sáng), gấu rách
    v.da(
      [
        [cx - 16, Y(40)],
        [cx + 16, Y(40)],
        [cx + 32, Y(86)],
        [cx - 32, Y(86)],
      ],
      (x, y) => {
        const t = (y - Y(40)) / 46;
        const u = (x - cx) / (16 + t * 16);
        return bac(T, Math.max(0, Math.min(1, 0.55 - u * 0.45 - t * 0.15)), x, y);
      },
    );
    // gấu áo tan thành khói (bán trong suốt, mép răng cưa đổi theo nhịp)
    for (let y = 86; y < 100; y++) {
      const t = (y - 86) / 14;
      for (let x = cx - 33; x <= cx + 33; x++) {
        const rach = Math.sin(x * 0.8 + (nhip ? 1.4 : 0)) * 3 + Math.sin(x * 0.31) * 2;
        if (y > 92 + rach) continue;
        v.px(x, Y(y), x < cx ? T[1] : T[0], Math.round(220 * (1 - t)));
      }
    }
    // NẾP VẠT áo bào (vạch tối + vạch sáng cạnh) loe dần từ đai xuống gấu (góp ý B #2437: thân dưới là khối chuông phẳng)
    for (const [x0, x1] of [
      [cx - 6, cx - 11],
      [cx - 14, cx - 24],
      [cx + 6, cx + 11],
      [cx + 14, cx + 24],
    ])
      for (let y = 67; y <= 88; y++) {
        const x = x0 + ((x1 - x0) * (y - 67)) / 21;
        v.px(x, Y(y), T[0]);
        v.px(x + 1, Y(y), T[3]);
      }
    // viền vàng: cổ áo chữ V, đường giữa, đai lưng
    net(cx - 10, Y(41), cx, Y(56), 1.6, V[2]);
    net(cx + 10, Y(41), cx, Y(56), 1.6, V[1]);
    net(cx, Y(56), cx, Y(86), 1.4, V[1]);
    v.chunhat(cx - 18, Math.round(Y(64)), cx + 18, Math.round(Y(66)), (x) =>
      x < cx ? V[2] : V[1],
    );
    // --- tay áo rộng + bao tay, BÀN TAY VUỐT NGÀ lộ dưới vòng xiềng, XÍCH PHONG ẤN đứt treo mép ngoài cổ tay.
    // Nhịp 2: tay TRÁI giơ lên xoè vuốt, xích văng mạnh (góp ý B #2437: hai nhịp chỉ khác vương miện / gai vai, tay áo che hết tay)
    for (const s of [-1, 1]) {
      const vx = cx + s * 24;
      const gio = nhip && s < 0;
      for (let t = 0; t <= 1; t += 0.05)
        khoi(vx + s * t * (gio ? 11 : 8), Y(48 + t * (gio ? 12 : 22)), 7 - t * 1.5, 6, T, {
          lech: s < 0 ? 0.05 : -0.05,
        });
      const wx = vx + s * (gio ? 11 : 8);
      const wy = Y(gio ? 60 : 70);
      // bàn tay: lòng tay tím xám, ba vuốt ngà (buông: chĩa xuống; giơ: xoè lên ngoài), đầu vuốt sẫm
      const HX = thang(0x6a5a7a, 4, { toi: 0x1a1024, sang: 0xb0a0c0 });
      const [ux, uy] = gio ? [s * 0.55, -0.85] : [s * 0.15, 1];
      const px = wx + ux * 4;
      const py = wy + uy * 4;
      khoi(px, py, 3.2, 2.8, HX, { lech: 0.1 });
      for (const j of [-1, 0, 1]) {
        // ba vuốt mảnh 1 px, cách nhau 2 px, cong nhẹ ra ngoài; thân vuốt ngà sẫm, đầu vuốt tối
        const ax = px + ux * 2 - uy * j * 2.2;
        const ay = py + uy * 2 + ux * j * 2.2;
        for (let q = 0; q <= 5; q++) {
          const cong = (q / 5) ** 2 * j * 1.2;
          v.px(ax + ux * q - uy * cong, ay + uy * q + ux * cong, q < 4 ? X[1] : X[0]);
        }
      }
      khoi(wx, wy, 5, 3, V, { lech: 0.1 }); // vòng xiềng vàng
      // mắt xích rủ xuống mép ngoài, mắt cuối đứt hở
      for (let k = 0; k < 4; k++) {
        const lx = wx + s * 4 + s * (k % 2) * 1.5 + (nhip ? k * s * (gio ? 1.6 : 0.8) : 0);
        const ly = wy + (gio ? 3 : 5) + k * 3.8 + (nhip && !gio ? k * s * 0.4 : 0); // tay buông: mắt xích cuối giữ hàng chân như bản trước
        for (let g = 0; g < Math.PI * 2; g += 0.25) {
          if (k === 3 && g > 0.6 && g < 2.2) continue; // mắt cuối đứt
          v.px(lx + Math.cos(g) * 1.8, ly + Math.sin(g) * 2.4, g < Math.PI ? V[1] : V[3]);
        }
      }
    }
    // --- giáp vai lớn có gai, viền vàng
    for (const s of [-1, 1]) {
      khoi(cx + s * 19, Y(42), 11, 7, T, { lech: 0.1 });
      net(cx + s * 9, Y(37), cx + s * 29, Y(41), 1.4, V[2]);
      for (const [dx, cao] of [
        [12, 12],
        [20, 9],
      ])
        v.da(
          [
            [cx + s * (dx - 3), Y(38)],
            [cx + s * (dx + 4), Y(38 - cao)],
            [cx + s * (dx + 3), Y(40)],
          ],
          s < 0 ? T[3] : T[2],
        );
    }
    // --- lõi sáng ở ngực
    for (let yy = -6; yy <= 6; yy++)
      for (let xx = -6; xx <= 6; xx++) {
        const d = Math.hypot(xx, yy) / 6;
        if (d < 1) v.hoa(cx + xx, Y(58) + yy, p.kiem, Math.round(120 * (1 - d)));
      }
    khoi(cx, Y(58), 2.6, 2.6, V, { lech: 0.3 });
    // --- đầu: mặt tối, đôi sừng cong ngà, vương miện vàng gãy một ngọn, mắt vàng rực
    for (const s of [-1, 1])
      for (let t = 0; t <= 1; t += 0.05) {
        const x = cx + s * (7 + t * 12 + t * t * 3);
        const y = Y(25 - t * 16 + t * t * 5);
        khoi(x, y, 3.2 - t * 2.2, 3.2 - t * 2.2, X, { lech: 0.05 });
      }
    khoi(cx, Y(27), 8.5, 9, T, { lech: 0.04 });
    v.elip(cx, Y(29), 6, 4.6, 0x06030a);
    for (const ex of [-3, 3]) {
      for (let yy = -2; yy <= 2; yy++)
        for (let xx = -3; xx <= 3; xx++)
          if (xx * xx + yy * yy * 2 <= 9) v.hoa(cx + ex + xx, Y(28) + yy, p.kiem, 110);
      v.chunhat(cx + ex - 1, Math.round(Y(28)), cx + ex + 1, Math.round(Y(28)), p.mat);
    }
    // vương miện: vành vàng + năm ngọn, ngọn thứ tư GÃY (cụt, mặt gãy xiên)
    v.chunhat(cx - 8, Math.round(Y(18)), cx + 8, Math.round(Y(20)), (x) => (x < cx ? V[3] : V[2]));
    for (const [dx, cao] of [
      [-6, 6],
      [-3, 8],
      [0, 11],
      [3, 3],
      [6, 6],
    ])
      v.da(
        [
          [cx + dx - 1.6, Y(18)],
          [cx + dx + (cao === 3 ? 1.5 : 0), Y(18 - cao)],
          [cx + dx + 1.6, Y(18)],
        ],
        dx <= 0 ? V[3] : V[2],
      );
    v.px(cx, Y(8), 0xffffff);
  }
  if (id === "ngoc_dien_ho_co") {
    // Khung MỚI 64x64 (trùm Kim Đan bán kính 21 hiện mượn hình Hắc Hổ 48x48; trùm cùng bậc bán kính 22-24 như Xích Mãng / Thanh Xà dùng 64x64).
    const A = thang(p.giap, 5, { toi: 0x3a0a24, sang: 0xffe8f0 }); // áo lụa hồng
    const L = thang(0xf4ecf0, 4, { toi: 0x9a8094, sang: 0xffffff }); // áo lót trắng / lông đuôi
    const V = thang(p.kiem, 4, { toi: 0x6a4010, sang: 0xfff8d8 }); // vàng
    const N = thang(0xf2ece6, 4, { toi: 0xa89098, sang: 0xffffff }); // mặt ngọc
    const D = thang(0xf6d4a8, 5, { toi: 0x9a5048, sang: 0xfffaf0, cao: 0.7 }); // lông đuôi kem đào
    const TOC = thang(0x2a1a2a, 4, { toi: 0x080408, sang: 0x6a5470 });
    const bob = nhip ? -1 : 0;
    const Y = (y) => y + bob;
    const cx = 32;
    v.bong(cx, 60, 15, 2.6, 80);
    // --- hồ hoả: đốm lửa hồng lơ lửng (quầng bán trong suốt + lõi sáng), đổi chỗ theo nhịp
    const hoaHo = (x, y, r) => {
      for (let yy = -r; yy <= r; yy++)
        for (let xx = -r; xx <= r; xx++) {
          const d = Math.hypot(xx, yy) / r;
          if (d < 1) v.hoa(x + xx, y + yy, p.hon, Math.round(150 * (1 - d) ** 1.3));
        }
      const F = [0xe05090, 0xff88bc, 0xffc8e0, 0xffffff];
      v.da(
        [
          [x - 2.2, y + 0.5],
          [x + (nhip ? 0.8 : -0.8), y - 4.5],
          [x + 2.2, y + 0.5],
        ],
        F[1],
      );
      khoi(x, y + 0.6, 2.2, 2, F, { lech: 0.25 });
      v.px(x, y, 0xffffff);
    };
    // --- BA ĐUÔI CÁO từ hông xoè NGANG ra sau về bên TRÁI (bezier bậc hai): phình giữa thuôn mũi, mũi trắng, lắc theo nhịp.
    // Cả ba về một phía và thấp hơn đầu: hai đuôi đối xứng cong lên ngang đầu từng đọc như hai cánh tay giơ (góp ý B, #2444).
    const lac = nhip ? 2 : 0;
    const DUOI = [
      [
        [28, 48],
        [12, 56],
        [5 + lac * 0.5, 46 - lac],
      ],
      [
        [28, 46],
        [8, 44],
        [6 + lac * 0.5, 31 - lac],
      ],
      [
        [29, 44],
        [14, 32],
        [11 + lac, 19 + lac * 0.5],
      ],
    ];
    for (const [[x0, y0], [x1, y1], [x2, y2]] of DUOI)
      for (let t = 0; t <= 1; t += 0.025) {
        const q = 1 - t;
        const x = q * q * x0 + 2 * q * t * x1 + t * t * x2;
        const y = Y(q * q * y0 + 2 * q * t * y1 + t * t * y2);
        const day = 2 + Math.sin(Math.PI * Math.min(1, t * 0.95)) * 4.4;
        khoi(x, y, day, day, t > 0.8 ? L : D, { lech: t > 0.8 ? 0.22 : 0.08 });
      }
    // --- áo dài: vạt ngoài hồng loe xuống, vạt trong trắng hở giữa, gấu lượn
    v.da(
      [
        [cx - 8, Y(28)],
        [cx + 8, Y(28)],
        [cx + 16, Y(58)],
        [cx - 16, Y(58)],
      ],
      (x, y) => {
        const t = (y - Y(28)) / 30;
        const u = (x - cx) / (8 + t * 8);
        return bac(A, Math.max(0, Math.min(1, 0.62 - u * 0.5 - t * 0.12)), x, y);
      },
    );
    v.da(
      [
        [cx - 2, Y(36)],
        [cx + 3, Y(36)],
        [cx + 7, Y(58)],
        [cx - 5, Y(58)],
      ],
      (x, y) => bac(L, Math.max(0, Math.min(1, 0.75 - (x - cx) * 0.08)), x, y),
    );
    // nếp vạt áo ngoài (vạch tối + vạch sáng cạnh) loe dần xuống gấu, gấu áo có viền sáng lượn (góp ý B: thân dưới phẳng)
    for (const [x0, x1] of [
      [cx - 6, cx - 11],
      [cx - 9, cx - 15],
      [cx + 9, cx + 12],
      [cx + 12, cx + 15],
    ])
      for (let y = 42; y <= 57; y++) {
        const x = x0 + ((x1 - x0) * (y - 42)) / 15;
        v.px(x, Y(y), A[1]);
        v.px(x + 1, Y(y), A[3]);
      }
    for (let x = cx - 15; x <= cx + 15; x++)
      if (Math.abs(x - cx) > 5) v.px(x, Y(57) + (Math.floor(x / 3) % 2), A[3]);
    // đai lưng đỏ son + dây vàng rủ
    v.chunhat(cx - 10, Math.round(Y(36)), cx + 10, Math.round(Y(38)), (x) =>
      x < cx ? 0xc8303c : 0x9a2030,
    );
    net(cx + 3, Y(38), cx + 5, Y(48), 1, V[2]);
    v.px(cx + 5, Y(49), V[3]);
    // --- tay áo rộng: tay trái (bên trái hình) buông, tay phải nâng ngang ngực cầm quạt lụa
    for (let t = 0; t <= 1; t += 0.06)
      khoi(cx - 10 - t * 4, Y(30 + t * 16), 4.2 + t * 1.6, 4, A, { lech: 0.08 });
    for (let t = 0; t <= 1; t += 0.06)
      khoi(cx + 10 + t * 5, Y(30 + t * 6), 4 + t * 0.8, 3.6, A, { lech: -0.06 });
    khoi(cx + 16, Y(36), 1.8, 1.6, N);
    // quạt lụa xoè (nan vàng, mặt lụa trắng hồng)
    for (let g = -1.9; g <= -0.5; g += 0.07)
      for (let r = 2; r <= 9; r += 0.5)
        v.px(
          cx + 16 + Math.cos(g) * r,
          Y(35) + Math.sin(g) * r,
          r > 8 ? V[2] : g < -1.2 ? L[3] : L[2],
        );
    for (let g = -1.9; g <= -0.5; g += 0.35)
      net(cx + 16, Y(35), cx + 16 + Math.cos(g) * 9, Y(35) + Math.sin(g) * 9, 0.6, V[1]);
    // --- cổ áo chữ V viền vàng
    net(cx - 6, Y(28), cx, Y(35), 1, V[2]);
    net(cx + 6, Y(28), cx, Y(35), 1, V[1]);
    // --- đầu: tóc đen phủ vai, mặt ngọc, tai cáo, búi tóc + trâm vàng
    khoi(cx, Y(20), 8.5, 8, TOC, { lech: 0.05 }); // khối tóc sau
    for (const s of [-1, 1]) khoi(cx + s * 7, Y(27), 2.6, 5, TOC); // tóc rủ hai bên
    // tai cáo: tam giác lông tóc, lòng hồng
    for (const s of [-1, 1]) {
      v.da(
        [
          [cx + s * 3, Y(13)],
          [cx + s * 10, Y(4)],
          [cx + s * 9, Y(15)],
        ],
        s < 0 ? TOC[2] : TOC[1],
      );
      v.da(
        [
          [cx + s * 5, Y(12.5)],
          [cx + s * 9.2, Y(6.5)],
          [cx + s * 8.4, Y(13)],
        ],
        0xf2a0c0,
      );
    }
    // búi tóc trên đỉnh + trâm vàng ngang có tua
    khoi(cx - 1, Y(10), 4.2, 3.4, TOC, { lech: 0.1 });
    net(cx - 5, Y(10), cx + 5, Y(8.5), 0.8, V[2]);
    khoi(cx + 6.5, Y(8), 1.3, 1.3, V, { lech: 0.3 });
    net(cx + 7, Y(9), cx + 8, Y(13), 0.6, 0xd83050);
    // mặt ngọc trắng (hơi nghiêng phải), tóc mái
    khoi(cx + 0.5, Y(20.5), 5, 5.4, N, { lech: 0.12 });
    v.chunhat(cx - 5, Math.round(Y(15)), cx + 5, Math.round(Y(16)), (x) =>
      x < cx ? TOC[1] : TOC[0],
    );
    // mắt hồ ly (to hơn, góp ý B: ở 64x64 khó thấy): hàng mi đen ba điểm xếch lên ngoài, con ngươi vàng dưới mi, khoé son
    for (const [ex, s] of [
      [-2.5, -1],
      [3, 1],
    ]) {
      v.px(cx + ex - s, Y(19), 0x1a0812);
      v.px(cx + ex, Y(19), 0x1a0812);
      v.px(cx + ex + s, Y(18), 0x1a0812);
      v.px(cx + ex - s, Y(20), 0x3a1a20);
      v.px(cx + ex, Y(20), p.mat);
      v.px(cx + ex + s * 2, Y(18), 0xc02848);
    }
    // má hồng + môi son
    v.hoa(cx - 3, Y(22), 0xf08aa8, 120);
    v.hoa(cx + 4, Y(22), 0xf08aa8, 120);
    v.px(cx + 0.5, Y(23), 0xd02840);
    // --- hồ hoả bay quanh (vẽ sau cùng: nổi trên mọi lớp)
    hoaHo(cx + 24, Y(nhip ? 44 : 47), 5);
    hoaHo(cx + 23, Y(nhip ? 22 : 19), 4);
    hoaHo(cx - 13, Y(nhip ? 8 : 11), 4);
  }
  if (id === "van_tuong_ho_vuong") {
    // Khung MỚI 72x72 (trùm CHƯƠNG Kim Đan bán kính 22, đang mượn Hắc Hổ 48x48): to hơn trùm nhỏ Hồ Cơ 64x64, bằng Yêu Vương 72x72 (trùm chương cùng dải).
    const F = thang(p.giap, 5, { toi: 0x5a2a10, sang: 0xfff4d0 }); // lông vàng kim
    const B = thang(0xe8e0d8, 4, { toi: 0x8a8090, sang: 0xffffff }); // bạc (mũi đuôi, ngực)
    const M = thang(0xf4f0ea, 4, { toi: 0xa09888, sang: 0xffffff }); // mặt nạ
    const bob = nhip ? -1 : 0;
    const Y = (y) => y + bob + 2; // thân hạ 2 px, chân giữ nguyên đáy: chân ngắn lại (góp ý B, #2447: chân như que)
    v.bong(38, 66, 22, 2.8, 85);
    /** Hình thân hồ (thân + ngực + đầu + tai) dời (ox, oy); `to(x, y, nx, ny, phan)` trả màu hoặc null. */
    const than = (ox, oy, to) => {
      v.elip(34 + ox, Y(46) + oy, 15, 8.5, (x, y, nx, ny) => to(x, y, nx, ny, "than"));
      v.elip(48 + ox, Y(40) + oy, 8, 9, (x, y, nx, ny) => to(x, y, nx, ny, "nguc"));
      v.elip(56 + ox, Y(27) + oy, 8, 7, (x, y, nx, ny) => to(x, y, nx, ny, "dau"));
      v.da(
        [
          [58 + ox, Y(25) + oy],
          [68 + ox, Y(30) + oy],
          [58 + ox, Y(32) + oy],
        ],
        (x, y) => to(x, y, 0.3, 0, "mom"),
      );
      for (const [dx, s] of [
        [-4, -1],
        [2, 1],
      ])
        v.da(
          [
            [55 + dx - 3 + ox, Y(23) + oy],
            [55 + dx + s + ox, Y(11) + oy],
            [55 + dx + 3 + ox, Y(23) + oy],
          ],
          (x, y) => to(x, y, s * 0.4, -0.6, "tai"),
        );
    };
    // --- CHÍN ĐUÔI xoè quạt từ mông lên trên-trái: lượt 1 viền tối cả chín đuôi, lượt 2 tô lông từ ngoài vào trong, xen hai tông để tách từng đuôi; mũi bạc
    const goc = [28, Y(46)];
    const lac = nhip ? 0.07 : -0.03;
    const thuTu = [0, 8, 1, 7, 2, 6, 3, 5, 4]; // ngoài -> trong
    // tô từ MŨI về GỐC: khối sau nằm dưới-phải khối trước nên mép sáng của nó phủ mép tối khối trước (đi gốc -> mũi thì mép tối phủ tâm, cả đuôi thành tông tối nhất)
    const duoi = (i, fn) => {
      const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.65 + lac * (1 - Math.abs(i - 4) / 8);
      const dai = 22 + (4 - Math.abs(i - 4)) * 1.6;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const c1 = [goc[0] + ux * dai * 0.5 + 2, goc[1] + uy * dai * 0.5 - 3];
      const tip = [goc[0] + ux * dai, goc[1] + uy * dai];
      for (let k = 28; k >= 0; k--) {
        const t = 0.15 + k * 0.03;
        const q = 1 - t;
        fn(
          q * q * goc[0] + 2 * q * t * c1[0] + t * t * tip[0],
          q * q * goc[1] + 2 * q * t * c1[1] + t * t * tip[1],
          1.5 + Math.sin(Math.PI * Math.min(1, t * 0.95)) * 2.3,
          t,
        );
      }
    };
    for (const i of thuTu) duoi(i, (x, y, day) => v.elip(x, y, day + 0.9, day + 0.9, F[0]));
    for (const i of thuTu)
      duoi(i, (x, y, day, t) =>
        khoi(x, y, day - 0.2, day - 0.2, t > 0.8 ? B : F, {
          lech: t > 0.8 ? 0.15 : i % 2 ? 0.08 : -0.14,
        }),
      );
    // --- BÓNG ẢO PHÂN THÂN: hai đầu hồ (đầu + mõm + đôi tai) mờ phủ lên quạt đuôi phía trên-trái, lệch theo nhịp.
    // Chỉ đầu + tai để đọc ra "hồ" (bóng ảo toàn thân trước đây lẫn vào đuôi thành hình gai / cây thông, góp ý B #2447).
    for (const [ox, oy, a] of nhip
      ? [
          [-14, -12, 120],
          [-27, -7, 80],
        ]
      : [
          [-13, -11, 120],
          [-26, -6, 80],
        ]) {
      than(ox, oy, (x, y, _nx, _ny, phan) => {
        if (phan === "dau" || phan === "mom" || phan === "tai") v.hoa(x, y, p.hon, a);
        return null;
      });
      // mặt nạ mờ + hai khe mắt đỏ mờ: cùng một gương mặt với thân thật
      v.elip(57 + ox, Y(27) + oy, 5.6, 4.8, (x, y) => {
        v.hoa(x, y, 0xffffff, Math.round(a * 0.7));
        return null;
      });
      for (const [ex, ey] of [
        [55, 26],
        [56, 25],
        [59, 26],
        [60, 25],
      ])
        v.hoa(ex + ox, Y(ey) + oy, p.mat, Math.min(230, a + 70));
    }
    // --- chân: hai chân xa (tối) rồi thân, hai chân gần; bước đổi theo nhịp
    const buoc = nhip ? 2 : -1;
    const chan = (x0, y0, x1, y1, R) => {
      net(x0, y0, x1, y1, 5, R[1]);
      net(x0 + 0.6, y0, x1 + 0.6, y1, 2.6, R[2]);
      khoi(x1 + 1, y1 + 0.5, 2.6, 1.6, R, { lech: 0.1 });
    };
    chan(25, Y(48), 24 - buoc, 62, [F[0], F[1], F[2], F[3]]);
    chan(47, Y(44), 49 + buoc, 62, [F[0], F[1], F[2], F[3]]);
    than(0, 0, (x, y, nx, ny, phan) => {
      if (phan === "nguc") return bac(F, Math.max(0, Math.min(1, sang(nx, ny) + 0.02)), x, y);
      if (phan === "tai") return null;
      return bac(F, Math.max(0, Math.min(1, sang(nx, ny) + (phan === "dau" ? 0.1 : -0.1))), x, y);
    });
    chan(30, Y(49), 31 + buoc, 63, F);
    chan(51, Y(45), 52 - buoc, 63, F);
    // tai: lông vàng, lòng tối đỏ
    for (const [dx, s] of [
      [-4, -1],
      [2, 1],
    ]) {
      v.da(
        [
          [55 + dx - 3, Y(23)],
          [55 + dx + s, Y(11)],
          [55 + dx + 3, Y(23)],
        ],
        s < 0 ? F[2] : F[3],
      );
      v.da(
        [
          [55 + dx - 1.4, Y(22)],
          [55 + dx + s * 0.6, Y(15)],
          [55 + dx + 1.4, Y(22)],
        ],
        0x7a2a20,
      );
    }
    // --- MẶT NẠ trắng che mặt (không ai biết mặt thật): phủ đầu + mõm, vân vàng, khe mắt đỏ
    v.elip(57, Y(27), 5.6, 4.8, (x, y, nx, ny) =>
      bac(M, Math.max(0, Math.min(1, sang(nx, ny) + 0.15)), x, y),
    );
    v.da(
      [
        [59, Y(25)],
        [67, Y(29.5)],
        [59, Y(31)],
      ],
      (x, y) => bac(M, 0.6 - (y - Y(25)) * 0.06, x, y),
    );
    // vân vàng trên mặt nạ: vệt trán + hai vạch má
    net(57, Y(22.5), 57, Y(25), 0.8, p.giap);
    net(60, Y(29), 64, Y(30), 0.6, F[2]);
    // khe mắt đỏ rực (hai khe xếch)
    v.px(55, Y(26), p.mat);
    v.px(56, Y(25), p.mat);
    v.px(59, Y(26), p.mat);
    v.px(60, Y(25), p.mat);
    v.px(67, Y(29), 0x2a1810); // mũi
    // --- mảng lông bạc trước ngực (xù ba mũi xuống)
    khoi(53, Y(37), 3.6, 4.4, B, { lech: 0.1 });
    for (const dx of [-2, 0, 2])
      v.da(
        [
          [53 + dx - 1.2, Y(40)],
          [53 + dx, Y(43.5)],
          [53 + dx + 1.2, Y(40)],
        ],
        B[2],
      );
  }
  if (id === "huyen_lan_xa_quan") {
    // Khung MỚI 64x64 (trùm NHỎ Kim Đan bán kính 19, đang mượn Hàn Giao Ấu): cùng cỡ trùm nhỏ Hồ Cơ (T-22), như Xích Mãng / Thanh Xà 64x64.
    const S = thang(p.giap, 5, { toi: 0x020404, sang: 0x5a9a8a, cao: 0.7 }); // vảy đen ánh lục
    const BUNG = thang(0xd0c49a, 4, { toi: 0x6a5a3a, sang: 0xfff4d8 }); // bụng ngà
    const bob = nhip ? -1 : 0;
    const Y = (y) => y + bob - 3; // dời lên 3 px: hàng chân ~58 như Hồ Cơ (cùng khung 64x64)
    v.bong(32, 56, 22, 2.8, 85);
    const P = Math.PI;
    // --- vòng cuộn dưới (to) và trên (nhỏ): nửa SAU trước, nửa TRƯỚC sau
    ong(cung(31, Y(50), 19, 5.5, P, 2 * P), () => 5.2, S);
    ong(cung(31, Y(43), 13, 4.5, P, 2 * P), () => 4.6, S);
    // ba nén hương cắm giữa vòng cuộn (sau vòng trước), đầu cháy đỏ, khói bay lên lượn theo nhịp
    const HUONG = [
      [24, 0.2],
      [31, -0.05],
      [38, -0.25],
    ];
    const dauHuong = [];
    for (const [hx, nghieng] of HUONG) {
      const top = [hx + nghieng * 14, Y(31)];
      dauHuong.push(top);
      v.net(hx, Y(46), top[0], top[1], 0x9a4028);
      v.px(top[0], top[1], p.kiem);
      v.px(top[0], top[1] - 1, 0xffe0a0);
      for (let t = 0; t < 1; t += 0.04) {
        const sx = top[0] + Math.sin(t * 7 + hx + (nhip ? 1.3 : 0)) * 2.2 * t;
        const sy = top[1] - 2 - t * 22;
        v.hoa(sx, sy, p.hon, Math.round(150 * (1 - t)));
      }
    }
    ong(cung(31, Y(50), 19, 5.5, 0, P), () => 5.2, S);
    // vòng trên: nửa trước rồi cổ dựng lên từ đầu phải của vòng, cong về phải tới đầu
    ong(cung(31, Y(43), 13, 4.5, 0, P * 0.85), () => 4.6, S);
    const co = [];
    const lac = nhip ? 1.5 : 0;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      // Bezier bậc ba: từ mép phải vòng trên lên đầu (44, 15)
      const q = 1 - t;
      const P0 = [44, Y(43)];
      const P1 = [52, Y(34)];
      const P2 = [36 + lac, Y(22)];
      const P3 = [44 + lac, Y(15)];
      co.push([
        q ** 3 * P0[0] + 3 * q * q * t * P1[0] + 3 * q * t * t * P2[0] + t ** 3 * P3[0],
        q ** 3 * P0[1] + 3 * q * q * t * P1[1] + 3 * q * t * t * P2[1] + t ** 3 * P3[1],
      ]);
    }
    ong(co, (t) => 4.6 - t * 1.3, S, { bung: BUNG });
    // tro hương xám bám trên lưng vảy (mặt trên các vòng + cổ): đốm theo băm điểm
    for (let y = 4; y < 58; y++)
      for (let x = 4; x < 60; x++) {
        if (v.s.alpha(x, y) !== 255 || v.s.alpha(x, y - 1) === 255) continue; // chỉ mép trên của thân ĐẶC (lưng hứng tro; khói bán trong suốt không tính)
        const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        if (h % 100 < 40) {
          v.px(x, y, h % 3 ? 0x8a8680 : 0xb0aca4);
          if (h % 5 === 0 && v.s.alpha(x, y + 1) === 255) v.px(x, y + 1, 0x6a6660);
        }
      }
    // đầu nén hương vẽ lại SAU tro (đốm tro thứ hai có thể đè lên)
    for (const [x, y] of dauHuong) {
      v.px(x, y, p.kiem);
      v.px(x, y - 1, 0xffe0a0);
    }
    // --- đầu: hình nêm hướng phải, gờ mày, mắt vàng lục, lưỡi chẻ đỏ thè ra ở nhịp 2
    const hx = 44 + lac;
    const hy = Y(15);
    v.elip(hx, hy, 6.2, 4.4, (x, y, nx, ny) =>
      bac(S, Math.max(0, Math.min(1, sang(nx, ny) + 0.1)), x, y),
    );
    v.da(
      [
        [hx + 2, hy - 3.6],
        [hx + 11, hy - 0.5],
        [hx + 10, hy + 2],
        [hx + 2, hy + 3.8],
      ],
      (x, y) => bac(S, Math.max(0, Math.min(1, 0.62 - (y - hy) * 0.09)), x, y),
    );
    net(hx + 1, hy - 3.6, hx + 7, hy - 2.2, 1, S[4]); // gờ mày sáng
    v.px(hx + 4, hy - 1, p.mat);
    v.px(hx + 5, hy - 1, p.mat);
    v.px(hx + 4, hy, 0x101804);
    net(hx + 6, hy + 1.6, hx + 10, hy + 0.8, 0.6, S[0]); // miệng
    if (nhip) {
      net(hx + 11, hy + 1, hx + 14, hy + 1.5, 0.6, 0xd02838);
      v.px(hx + 15, hy + 1, 0xd02838);
      v.px(hx + 15, hy + 2.5, 0xd02838);
    }
    // đuôi nhọn thò ra phía trước bên trái vòng dưới
    ong(
      Array.from({ length: 16 }, (_, i) => [12 - i * 0.45, Y(53) + i * 0.15]),
      (t) => 3.2 * (1 - t) + 0.6,
      S,
    );
  }
  if (id === "bach_mieu_xa_vuong") {
    // Khung MỚI 72x72 (trùm CHƯƠNG Kim Đan bán kính 20, đang mượn Hàn Giao Ấu): to hơn trùm nhỏ Huyền Lân (64x64), bằng trùm chương Vạn Tướng (72x72).
    const S = thang(p.giap, 5, { toi: 0x0a100c, sang: 0xb0c0a8, cao: 0.6 }); // đá rêu
    const BUNG = thang(0xa8a890, 4, { toi: 0x4a4a38, sang: 0xe8e8d0 }); // bụng đá nhạt
    const G = thang(p.kiem, 4, { toi: 0x6a4a10, sang: 0xfff0c0 }); // thếp vàng
    const bob = nhip ? -1 : 0;
    const Y = (y) => y + bob - 4; // dời lên 4 px: hàng chân ~66 như Vạn Tướng (cùng khung 72x72)
    const P = Math.PI;
    v.bong(36, 64, 28, 3, 90);
    // --- khói hương từ bốn phía CHẢY VỀ thân (trăm miếu dâng hương về một pho tượng): dòng mảnh đậm dần khi tới gần
    const KHOI = [
      [
        [3, 6],
        [14, 20],
        [30, 40],
      ],
      [
        [4, 34],
        [12, 38],
        [24, 46],
      ],
      [
        [68, 6],
        [66, 22],
        [58, 34],
      ],
      [
        [30, 3],
        [34, 14],
        [40, 28],
      ],
    ];
    for (const [[x0, y0], [x1, y1], [x2, y2]] of KHOI)
      for (let t = 0; t <= 1; t += 0.02) {
        const q = 1 - t;
        const song = Math.sin(t * 9 + (nhip ? 1.4 : 0) + x0) * 1.6 * (1 - t);
        const x = q * q * x0 + 2 * q * t * x1 + t * t * x2 + song;
        const y = q * q * y0 + 2 * q * t * y1 + t * t * y2;
        v.hoa(x, Y(y), p.hon, Math.round(40 + 110 * t));
        v.hoa(x + 1, Y(y), p.hon, Math.round(20 + 60 * t));
      }
    // --- hai vòng cuộn: nửa SAU trước, nửa TRƯỚC sau
    ong(cung(36, Y(58), 24, 6.5, P, 2 * P), () => 6, S);
    ong(cung(36, Y(50), 18, 5.5, P, 2 * P), () => 5.4, S);
    ong(cung(36, Y(58), 24, 6.5, 0, P), () => 6, S);
    ong(cung(36, Y(50), 18, 5.5, 0, P * 0.9), () => 5.4, S);
    // --- cổ dựng cao uốn về phải (bezier bậc ba) có dải bụng đá nhạt
    const lac = nhip ? 1 : 0;
    const co = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const q = 1 - t;
      const B0 = [53, Y(50)];
      const B1 = [64, Y(38)];
      const B2 = [42 + lac, Y(28)];
      const B3 = [50 + lac, Y(17)];
      co.push([
        q ** 3 * B0[0] + 3 * q * q * t * B1[0] + 3 * q * t * t * B2[0] + t ** 3 * B3[0],
        q ** 3 * B0[1] + 3 * q * q * t * B1[1] + 3 * q * t * t * B2[1] + t ** 3 * B3[1],
      ]);
    }
    ong(co, (t) => 5.6 - t * 1.4, S, { bung: BUNG });
    // --- XÁC DA LỘT tuột khỏi đuôi, nằm TRƯỚC vòng cuộn bên trái (vẽ sau thân): ống nhạt bán trong suốt có vân vảy
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const x = 22 - t * 18;
      const y = Y(65) - Math.sin(t * P * 1.2) * 2.5 - t * 3;
      const r = 3.2 * (1 - t * 0.6);
      for (let k = -r; k <= r; k += 0.5) {
        const vay = (Math.round(x + k) + Math.round(y)) % 3 === 0;
        v.hoa(x, y + k, vay ? 0xa8a490 : 0xe8e4d0, Math.round((vay ? 200 : 160) * (1 - t * 0.4)));
      }
    }
    // --- VẾT NỨT trên đá: đường gấp khúc tối cố định trên vòng cuộn và cổ (chỉ vẽ lên điểm đã đặc)
    const NUT = [
      [
        [18, 55],
        [21, 58],
        [20, 61],
        [23, 63],
      ],
      [
        [40, 61],
        [43, 59],
        [46, 62],
      ],
      [
        [28, 49],
        [31, 51],
        [30, 54],
      ],
      [
        [56, 44],
        [59, 41],
        [58, 38],
      ],
      [
        [47, 52],
        [50, 55],
      ],
    ];
    for (const duong of NUT)
      for (let k = 0; k + 1 < duong.length; k++) {
        const [ax, ay] = duong[k];
        const [bx, by] = duong[k + 1];
        const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
        for (let j = 0; j <= n; j++) {
          const x = Math.round(ax + ((bx - ax) * j) / n);
          const y = Math.round(Y(ay + ((by - ay) * j) / n));
          if (v.s.alpha(x, y) === 255) v.px(x, y, S[0]);
        }
      }
    // --- THẾP VÀNG còn bám từng mảng (tượng thờ thếp vàng đã bong): đốm vàng theo băm điểm trên mặt sáng của đá
    for (let y = 10; y < 66; y++)
      for (let x = 8; x < 68; x++) {
        if (v.s.alpha(x, y) !== 255) continue;
        const c = v.mau(x, y);
        if (c !== S[3] && c !== S[4]) continue;
        const h = (((x >> 1) * 2654435761) ^ ((y >> 1) * 40503)) >>> 0;
        if (h % 100 < 12) v.px(x, y, h % 2 ? G[2] : G[3]);
      }
    // --- MŨ RẮN bành hai bên cổ, vuốt liền xuống cổ (góp ý B #2456: vòng vàng khép kín dưới cằm như huy chương):
    // vảy ngang theo hàng, viền vàng chỉ ở mép ngoài bên trái, không có hoa văn giữa
    v.da(
      [
        [47 + lac, Y(14)],
        [41 + lac, Y(18)],
        [38.5 + lac, Y(24)],
        [40 + lac, Y(30)],
        [46 + lac, Y(38)],
        [53 + lac, Y(38)],
        [57.5 + lac, Y(30)],
        [57 + lac, Y(24)],
        [54 + lac, Y(18)],
      ],
      (x, y) => {
        const u = (x - 48 - lac) / 9.5;
        if (Math.round(y - Y(0)) % 4 === 0 && Math.abs(u) < 0.75) return S[1];
        return bac(S, Math.max(0, Math.min(1, 0.56 - u * 0.42 - (y - Y(24)) * 0.012)), x, y);
      },
    );
    for (const [[x0, y0], [x1, y1]] of [
      [
        [46, 15],
        [41, 18.5],
      ],
      [
        [41, 18.5],
        [39, 24],
      ],
      [
        [39, 24],
        [40.5, 30],
      ],
    ])
      net(x0 + lac, Y(y0), x1 + lac, Y(y1), 1.4, y1 > 26 ? G[1] : G[2]);
    // --- đầu: hình nêm hướng phải, mắt hổ phách, gờ mày
    const hx = 51 + lac;
    const hy = Y(17);
    v.elip(hx, hy, 6.4, 4.6, (x, y, nx, ny) =>
      bac(S, Math.max(0, Math.min(1, sang(nx, ny) + 0.1)), x, y),
    );
    v.da(
      [
        [hx + 2, hy - 3.8],
        [hx + 12, hy - 0.6],
        [hx + 11, hy + 2.2],
        [hx + 2, hy + 4],
      ],
      (x, y) => bac(S, Math.max(0, Math.min(1, 0.65 - (y - hy) * 0.09)), x, y),
    );
    net(hx + 1, hy - 3.8, hx + 8, hy - 2.4, 1, G[2]); // gờ mày thếp vàng
    v.px(hx + 5, hy - 1, p.mat);
    v.px(hx + 6, hy - 1, p.mat);
    v.px(hx + 5, hy, 0x200800);
    net(hx + 7, hy + 1.8, hx + 11, hy + 1, 0.6, S[0]);
    // --- VƯƠNG MIỆN vàng ba ngọn trên đỉnh đầu
    v.chunhat(
      Math.round(hx - 4),
      Math.round(hy - 6),
      Math.round(hx + 3),
      Math.round(hy - 5),
      (x) => (x < hx ? G[3] : G[2]),
    );
    for (const dx of [-3, 0, 3])
      v.da(
        [
          [hx + dx - 1.5, hy - 5.5],
          [hx + dx, hy - (dx === 0 ? 11 : 9)],
          [hx + dx + 1.5, hy - 5.5],
        ],
        dx <= 0 ? G[3] : G[2],
      );
    v.px(hx, hy - 8, 0xe02020); // ngọc đỏ giữa vương miện
    // --- DẢI LỤA ĐỎ buộc ngang cổ, hai đuôi lụa bay về trái theo nhịp
    const [lx, ly] = co[20];
    for (let k = -5; k <= 5; k += 0.5) {
      v.px(lx + k, ly + k * 0.25, k < 0 ? 0xd03030 : 0xa02020);
      v.px(lx + k, ly + k * 0.25 + 1, 0x801818);
    }
    for (const [dai, cao] of [
      [14, nhip ? -3 : -1],
      [11, nhip ? 2 : 4],
    ])
      for (let t = 0; t <= 1; t += 0.05) {
        const x = lx - 5 - t * dai;
        const y = ly + t * cao + Math.sin(t * 6 + (nhip ? 1.5 : 0)) * 1.4;
        v.px(x, y, t < 0.5 ? 0xd03030 : 0xb02828);
        v.px(x, y + 1, 0x801818);
      }
  }
  if (id === "vien_lao_to") veDaiThanhVien(v, p, nhip);
  if (id === "thinh_phap_vien_vuong") veThinhPhapVienVuong(v, p, nhip);
  if (id === "u_hung_vuong") veUHungVuong(v, p, nhip);
  if (id === "bach_sat_ho_vuong") veBachSatHoVuong(v, p, nhip);
  v.vien(mix(p.giap, 0x02040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
