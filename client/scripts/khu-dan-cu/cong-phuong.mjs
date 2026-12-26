// Cổng bài phường ba mái cho trấn (QUYET_DINH_M3 mục 114, Dev J nhờ tách thành mảnh riêng): chân mỗi bên đúng 1 ô nên lắp vào tường không phải nới.
// Nửa cỡ: 1 điểm = 2 px, một ô = 16 điểm. Trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY, lòng `rong` ô để trống.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { den, O } from "./nha-vung.mjs";

/** Màu Lạc Hà; nơi khác truyền bảng của mình cùng các khoá này. */
export const MAU_PHUONG = {
  NGOI: [0x1f3044, 0x2e4a62, 0x41677f, 0x5f8a9c, 0x92b6ba],
  BO: [0x263140, 0x44566a, 0x74889a, 0xa9b8bf],
  COT: [0x35201a, 0x573526, 0x7d4e33, 0xa57046, 0xcf9d68],
  DIEM: [0x7c2a24, 0xb84436, 0xe07858],
  DA: [0x4a4e55, 0x676d74, 0x8a9096, 0xaeb2ae, 0xd2d2c6],
  VANG: [0x5a3c16, 0x8a6222, 0xc2943a, 0xeaca6a, 0xfff2b8],
};
const VENH = 5;

/** Nửa bề ngang của mái ở độ cao `v` (0 = nóc, 1 = diềm): dốc lõm, xoè ở đuôi. */
const loe = (v, noc, nua) => noc + (nua - noc) * v ** 1.7;

/**
 * Một lớp mái: nóc ở `yNoc`, diềm ở `yMai`, tâm `cx`. Ngói ống chạy dọc, bờ dải theo hai mép dốc, góc hất lên.
 * `chau`: hồ lô giữa nóc.
 */
function mai(t, K, { cx, nua, noc, yNoc, yMai, chau = true, hat = 1 }) {
  const { NGOI, BO, VANG, DIEM } = K;
  const hat4 = (x) => VENH * (Math.abs(x + 0.5 - cx) / nua) ** 5;
  for (let y = yNoc - VENH; y <= yMai; y++)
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
      } else if (d > r - 2.2) c = BO[d > r - 1.1 ? (x < cx ? 3 : 1) : x < cx ? 2 : 0];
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
        c = NGOI[Math.max(0, Math.min(4, Math.round(m)))];
      }
      t.px(x, y, c);
    }
  // góc đao cuộn lên
  for (const h of [-1, 1]) {
    const x = cx + h * (nua - 0.5) - (h < 0 ? 1 : 0);
    const y = yMai - VENH;
    t.net([[x - h * 2, y + 1], [x + h, y - 1], [x + h * 2, y - 4]], BO[h < 0 ? 3 : 2]); // prettier-ignore
    t.px(x + h, y - 4, VANG[3]);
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
    t.khoi([[x, yNoc - 1, 2.2, x + h * 2.5, yNoc - 5, 1.2]], (_x, _y, s) => BO[Math.min(3, Math.floor(s * 4.2))], { day: 2 }); // prettier-ignore
    t.px(x + h * 1.5, yNoc - 6, BO[3]);
  }
  // hồ lô / hoả châu giữa nóc (nóc ngắn thì bỏ, khỏi dính vào đầu kìm)
  if (!chau) return;
  const cm = Math.round(cx - 0.5);
  t.khoi([[cm + 0.5, yNoc - 4, 2.3], [cm + 0.5, yNoc - 7, 1.5]], (_x, _y, s) => VANG[Math.min(4, 1 + Math.floor(s * 3.8))], { day: 2 }); // prettier-ignore
  t.px(cm, yNoc - 9, VANG[3]);
}

/** Cổng quay nam: mỗi chân hai cột gọn trong 1 ô, xà giữa cao, bảng mây nước (hình, không chữ), hai đèn. */
export function congPhuong(K = MAU_PHUONG, rong = 3) {
  const { COT, DA, DIEM, NGOI, VANG } = K;
  const lo = rong * O;
  const t = to(lo + 2 * O + 28, 102);
  const cx = t.w / 2;
  const day = t.h - 2;
  const [a, b] = [cx - lo / 2 - O, cx + lo / 2 + O - 1];
  // mép trái của bốn cột, mỗi cột rộng 5; chân đế rộng hơn cột 1 điểm mỗi bên
  const cot = [a + 1, a + 10, b - 14, b - 5];
  cot.forEach((x, i) => {
    const cao = i === 1 || i === 2 ? 66 : 48;
    hop(t, x, day - cao, x + 4, day - 6, (p) => COT[[3, 4, 3, 1, 0][p - x]]);
    hop(t, x, day - 11, x + 4, day - 9, (p, y) => VANG[y === day - 11 ? 3 : p < x + 3 ? 2 : 1]);
  });
  for (const x of [a, b - O + 1])
    hop(t, x, day - 7, x + O - 1, day, (p, y) => DA[y === day - 7 ? 4 : y === day ? 0 : p < x + 4 ? 3 : p < x + 12 ? 2 : 1]); // prettier-ignore
  const xa = (x0, x1, y) => hop(t, x0, y, x1, y + 5, (x, v) => (v === y ? COT[4] : v === y + 5 ? COT[0] : (x - Math.round(cx) + 402) % 8 < 4 && v > y + 1 && v < y + 4 ? DIEM[v < y + 3 ? 2 : 1] : COT[v < y + 2 ? 3 : 2])); // prettier-ignore
  xa(cot[0], cot[3] + 4, day - 44);
  xa(cot[1], cot[2] + 4, day - 62);
  const R = (x, nua, y, s) =>
    mai(t, K, { cx: x, nua, noc: nua * 0.55, yNoc: y - s, yMai: y, chau: nua > 20, hat: 5 });
  R(a + 7, 16, day - 44, 11);
  R(b - 6, 16, day - 44, 11);
  // bảng vẽ sau hai mái bên để góc đao không cắt vào hình
  hop(t, cx - 21, day - 57, cx + 20, day - 44, (x, y) => {
    if (y === day - 57 || y === day - 44 || Math.abs(x + 0.5 - cx) > 20)
      return VANG[y === day - 57 ? 4 : 2];
    const s = Math.sin((x - cx) * 0.55) * 1.8;
    return Math.abs(y - (day - 53) - s) < 0.8 || Math.abs(y - (day - 48) + s) < 0.8
      ? VANG[3]
      : NGOI[y < day - 51 ? 1 : 0];
  });
  R(cx, lo / 2 + 16, day - 62, 19);
  for (const h of [-1, 1]) den(t, Math.round(cx + h * (lo / 2 - 7)) - (h > 0 ? 1 : 0), day - 39);
  return vien(t, MUC);
}
