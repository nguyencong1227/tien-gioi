// Khung xương động tác cho quái nhiều khung (QUYET_DINH_M3 mục 97). Tệp này CHỈ tính tư thế (số), không vẽ: dùng chung cho mọi loài cùng kiểu cơ thể.
// Mỗi loài đưa số đo cơ thể riêng + sửa riêng từng động tác (`rieng`), rồi tự vẽ lên khung xương nhận được.
const PI = Math.PI;
const cos = (t) => Math.cos(t * 2 * PI);
const sin = (t) => Math.sin(t * 2 * PI);
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Bộ động tác chuẩn: tên -> số khung, ms mỗi khung, có lặp không. Thứ tự này cũng là thứ tự khung trong dải ảnh.
 * Động tác thứ bảy (`rieng`) do từng loài đặt tên: tru, vồ, đào...
 */
export const DONG_TAC = [
  { id: "tho", ten: "Đứng thở", khung: 4, ms: 220, lap: true },
  { id: "di", ten: "Đi", khung: 8, ms: 90, lap: true },
  { id: "chay", ten: "Chạy", khung: 6, ms: 70, lap: true },
  { id: "danh", ten: "Đánh", khung: 6, ms: 75, lap: false },
  { id: "trung", ten: "Trúng đòn", khung: 3, ms: 90, lap: false },
  { id: "chet", ten: "Chết", khung: 6, ms: 110, lap: false },
  { id: "rieng", ten: "Riêng", khung: 6, ms: 130, lap: false },
];
export const TONG_KHUNG = DONG_TAC.reduce((n, d) => n + d.khung, 0);

/** Khớp giữa của chi hai đoạn (IK): `huong` 1 / -1 chọn bên gập. Với không tới thì chi duỗi thẳng. */
export function khop(ax, ay, bx, by, l1, l2, huong) {
  const d = Math.max(1e-3, Math.hypot(bx - ax, by - ay));
  const D = Math.min(d, l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * huong;
  const ux = (bx - ax) / d;
  const uy = (by - ay) / d;
  return [ax + ux * a - uy * h, ay + uy * a + ux * h];
}

/**
 * Bàn chân trong chu kì bước: pha 0..1, `tru` = phần chu kì chân CHẠM đất. Lúc chạm đất bàn chân lùi ĐỀU một quãng `sai` (bằng đúng quãng thân tiến tới)
 * nên không trượt; lúc nhấc thì đưa vòng cung ra trước. Trả lệch x, độ cao, góc cổ chân.
 */
export function buocChan(pha, tru, sai, nhac) {
  const p = ((pha % 1) + 1) % 1;
  if (p < tru) {
    const t = p / tru;
    return { x: sai * (0.5 - t), y: 0, g: t > 0.8 ? (t - 0.8) * 2.4 : 0, cham: true };
  }
  const t = (p - tru) / (1 - tru);
  const e = t * t * (3 - 2 * t);
  return {
    x: sai * (e - 0.5),
    y: Math.sin(PI * t) * nhac,
    g: lerp(0.9, -0.25, e),
    cham: false,
  };
}

/** Tư thế nghỉ của thân bốn chân. Góc: radian, dương = ngẩng lên. Chân: [trước gần, sau gần, trước xa, sau xa]. */
const nghi = () => ({
  x: 0,
  y: 0,
  nghieng: 0,
  co: 0, // thân co (âm) / duỗi (dương) theo chiều dài
  gu: 0, // lưng gù lên
  tho: 0, // lồng ngực phồng
  co_: 0, // góc cổ
  dau: 0, // góc đầu so với cổ
  ham: 0, // hàm mở 0..1
  tai: 0, // tai cụp ra sau 0..1
  duoi: 0, // góc đuôi, dương = vểnh
  duoiCong: 0,
  mat: 1, // 1 mở, 0 nhắm
  chan: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, g: 0, cham: true })),
});
const chanCung = (xs, ys = [0, 0, 0, 0], gs = [0, 0, 0, 0]) =>
  xs.map((x, i) => ({ x, y: ys[i], g: gs[i], cham: ys[i] === 0 }));

/** Bảng khung của đòn cắn / vồ, trúng đòn, chết: số đo theo `d` (cỡ cơ thể so với sói 40 px). */
function bangKhung(id, k, d) {
  const B = {
    // lùi lấy đà -> dồn chân sau -> phóng, hàm há -> cắn sập -> chạm đất -> thu về
    danh: [
      {
        x: -1,
        y: 1.4,
        nghieng: -0.1,
        co: -0.8,
        co_: -0.3,
        dau: 0.1,
        ham: 0.15,
        tai: 0.6,
        duoi: 0.1,
        chan: chanCung([0, 0, 0, 0]),
      },
      {
        x: -0.3,
        y: 2.6,
        nghieng: 0.06,
        co: -1.6,
        gu: 1,
        co_: -0.42,
        dau: 0.25,
        ham: 0.4,
        tai: 1,
        duoi: 0.35,
        chan: chanCung([-0.6, 0.4, -0.6, 0.4]),
      },
      {
        x: 1,
        y: -1.6,
        nghieng: 0.2,
        co: 1,
        co_: -0.2,
        dau: 0.18,
        ham: 1,
        tai: 1,
        duoi: 0.5,
        chan: chanCung([4.4, -2.6, 3.2, -1.8], [5.4, 0, 3.6, 0], [-0.7, 0.7, -0.5, 0.6]),
      },
      {
        x: 0.4,
        y: 0.2,
        nghieng: -0.04,
        co: 1.2,
        co_: -0.5,
        dau: -0.18,
        ham: 0.1,
        tai: 1,
        duoi: 0.3,
        chan: chanCung([4.2, -3.4, 2.4, -2.2], [1.2, 0.6, 0, 0], [-0.3, 0.9, 0, 0.7]),
      },
      {
        x: 0.2,
        y: 1.6,
        nghieng: -0.12,
        co: -0.4,
        co_: -0.36,
        dau: -0.05,
        ham: 0.35,
        tai: 0.7,
        duoi: 0.1,
        chan: chanCung([1.8, 0.6, 0.8, 1.2]),
      },
      {
        x: 0.3,
        y: 0.5,
        nghieng: -0.02,
        co_: -0.1,
        ham: 0.1,
        tai: 0.3,
        chan: chanCung([0.4, 0, 0, 0]),
      },
    ],
    trung: [
      {
        x: -2.2,
        y: 0.8,
        nghieng: 0.14,
        co: -1,
        gu: 1.2,
        co_: 0.34,
        dau: 0.3,
        ham: 0.8,
        tai: 1,
        duoi: -0.7,
        mat: 0,
        chan: chanCung([1.4, -0.4, 0.6, -0.6], [1.6, 0, 0, 0]),
      },
      {
        x: -2.8,
        y: 1.6,
        nghieng: 0.04,
        co: -1.4,
        gu: 1.6,
        co_: -0.2,
        dau: -0.3,
        ham: 0.4,
        tai: 1,
        duoi: -0.9,
        mat: 0,
        chan: chanCung([-0.6, -1, -0.8, -1]),
      },
      {
        x: -1,
        y: 0.8,
        co: -0.4,
        gu: 0.6,
        co_: -0.12,
        ham: 0.15,
        tai: 0.7,
        duoi: -0.4,
        chan: chanCung([-0.2, -0.4, 0, -0.4]),
      },
    ],
    // loạng choạng -> gục chân trước -> khuỵu chân sau -> đổ -> đầu chạm đất -> nằm yên
    chet: [
      {
        x: -0.1,
        y: 0.6,
        nghieng: 0.16,
        gu: 0.8,
        co_: 0.4,
        dau: 0.3,
        ham: 0.9,
        tai: 1,
        duoi: 0.2,
        mat: 0,
        chan: chanCung([1, -0.6, 0, 0.4], [1.8, 0, 0, 0]),
      },
      {
        x: -1,
        y: 3,
        nghieng: -0.26,
        gu: 0.6,
        co_: -0.3,
        dau: -0.1,
        ham: 0.5,
        tai: 1,
        duoi: 0,
        mat: 0,
        chan: chanCung([-1.6, -0.6, -2.4, 0.2], [0, 0, 0, 0], [1.1, 0, 1.1, 0]),
      },
      {
        x: -1,
        y: 5.6,
        nghieng: -0.18,
        co_: -0.55,
        dau: 0,
        ham: 0.35,
        tai: 1,
        duoi: -0.3,
        mat: 0,
        chan: chanCung([1.4, 1.6, -2.4, -1], [0, 0, 0, 0], [-0.8, -0.5, 1.2, 0.6]),
      },
      {
        x: -2.4,
        y: 7.6,
        nghieng: -0.05,
        co: 0.4,
        co_: -0.72,
        dau: 0.12,
        ham: 0.4,
        tai: 0.8,
        duoi: -0.5,
        mat: 0,
        nam: 0.7,
        chan: chanCung([4, 5, 1.4, 3], [0.6, 0.4, 0, 0], [-1.2, -1.2, -1, -1]),
      },
      {
        x: -3,
        y: 8.4,
        nghieng: 0,
        co: 0.5,
        co_: -0.86,
        dau: 0.42,
        ham: 0.25,
        tai: 0.8,
        duoi: -0.62,
        mat: 0,
        nam: 1,
        chan: chanCung([4.4, 5.6, 2, 3.6], [0.4, 0.2, 0, 0], [-1.35, -1.35, -1.2, -1.2]),
      },
      {
        x: -3,
        y: 8.8,
        nghieng: 0,
        co: 0.6,
        co_: -0.92,
        dau: 0.56,
        ham: 0.12,
        tai: 0.7,
        duoi: -0.7,
        mat: 0,
        nam: 1,
        chan: chanCung([4.4, 5.6, 2, 3.6], [0, 0, 0, 0], [-1.4, -1.4, -1.3, -1.3]),
      },
    ],
  };
  const p = { ...nghi(), ...B[id][k] };
  for (const t of ["x", "y", "co", "gu"]) p[t] *= d;
  p.chan = p.chan.map((c) => ({ ...c, x: c.x * d, y: c.y * d }));
  return p;
}

/**
 * Tư thế bốn chân. `sd` = số đo loài: `{ co_the, saiDi, saiChay, nhac }` (cỡ so với sói, sải bước đi / chạy tính bằng px, độ nhấc chân).
 * Khung lặp khép kín: khung `khung` trùng khung 0.
 */
export function tuThe(id, k, sd) {
  const d = sd.co_the ?? 1;
  const p = nghi();
  // loài có cách đi / đòn đánh / kiểu chết của riêng mình thì thay hẳn động tác chung
  if (id !== "rieng" && sd[id]) return { ...p, ...sd[id](k, chanCung) };
  if (id === "tho") {
    const t = k / 4;
    p.tho = (1 - cos(t)) / 2;
    p.y = -0.35 * p.tho * d;
    p.co_ = 0.05 * sin(t);
    p.duoi = 0.16 * sin(t);
    p.duoiCong = 0.25 * cos(t);
    p.tai = k === 3 ? 0.35 : 0;
    return p;
  }
  if (id === "di") {
    const t = k / 8;
    // bước chéo bên: sau gần 0, trước gần 1/4, sau xa 1/2, trước xa 3/4
    const pha = [0.25, 0, 0.75, 0.5];
    p.chan = pha.map((f) => buocChan(t - f, 0.62, sd.saiDi, sd.nhac));
    p.y = -0.55 * cos(t * 2 + 0.1) * d;
    p.nghieng = 0.035 * sin(t * 2);
    p.co_ = -0.12 + 0.07 * sin(t * 2 + 0.2);
    p.dau = -0.05 * sin(t * 2 + 0.35);
    p.duoi = 0.12 * sin(t);
    p.duoiCong = 0.4 * sin(t + 0.2);
    return p;
  }
  if (id === "chay") {
    const t = k / 6;
    // phi: hai chân sau gần như cùng đạp, rồi hai chân trước đón; lưng gập lúc thu, duỗi lúc phóng
    const pha = [0.5, 0, 0.62, 0.12];
    p.chan = pha.map((f) => buocChan(t - f, 0.34, sd.saiChay, sd.nhac * 1.7));
    const duoi = cos(t - 0.42);
    p.co = 0.7 * duoi * d;
    p.gu = -1.3 * duoi * d;
    p.x = 0.5 * d; // đuôi duỗi ra sau: dồn thân lên trước cho cân khung
    p.y = (0.5 - 1.3 * cos(t - 0.42)) * d;
    p.nghieng = 0.13 * cos(t - 0.3);
    p.co_ = -0.34 - 0.1 * cos(t - 0.3);
    p.dau = 0.2 + 0.06 * sin(t);
    p.tai = 0.75;
    p.duoi = 0.12 + 0.18 * cos(t - 0.6);
    p.duoiCong = 0.3 * sin(t);
    p.ham = 0.25;
    return p;
  }
  if (id === "rieng") {
    if (!sd.rieng) throw new Error("tuThe: loài thiếu động tác riêng");
    return { ...p, ...sd.rieng(k, chanCung) };
  }
  const b = bangKhung(id, k, d);
  // loài thân tròn, thấp: bụng chạm đất sớm hơn (`haToiDa`), không cho lún xuống đất;
  // loài chân cao: thân phải hạ thêm `haThem` mới nằm chạm đất
  const y = b.y + (b.nam ?? 0) * (sd.haThem ?? 0);
  return { ...b, y: Math.min(y, sd.haToiDa ?? Infinity) };
}
