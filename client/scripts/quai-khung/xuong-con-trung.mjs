// Khung xương CÔN TRÙNG SÁU CHÂN (trùm Mê Hạt Hoang, mục 134): thân một khối nghiêng được, ba chân gần + ba chân xa bước theo thế kiềng ba chân. Chỉ tính tư thế và vẽ chân; thân từng loài ở tệp riêng.
import { tong } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { buocChan, DONG_TAC, khop } from "./dong-tac.mjs";
import { lopNho } from "./xuong-hat.mjs";

const PI2 = Math.PI * 2;
/** Sáu chân (sau, giữa, trước; gần rồi xa) cùng dời `x` và choãi `rong`. */
export const sauChan = (x, rong = 0) =>
  Array.from({ length: 6 }, (_, i) => ({ x: x + ((i % 3) - 1) * rong, y: 0, cham: true }));

/**
 * Khớp xương, toạ độ điểm ảnh. `sd`: `dat`, `tam` [x, y] tâm thân lúc nghỉ, `hong` ba gốc chân theo hệ thân, `ban` ba chỗ đặt bàn chân (x), `xa` lệch x của chân phía xa,
 * `dui` [l1, l2], `saiDi`, `saiChay`, `truDi`, `truChay`, `nhac`, `dong` bảng khung của bốn động tác không lặp.
 */
export function xuongTrung(id, k0, sd) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const t = k / n;
  let p = { x: 0, y: 0, nghieng: 0, tho: 0, lat: 0, mat: 1, t, chan: sauChan(0) };
  if (id === "tho") {
    p.tho = (1 - Math.cos(t * PI2)) / 2;
    p.y = -0.9 * p.tho;
    p.nghieng = 0.012 * Math.sin(t * PI2);
  } else if (id === "di" || id === "chay") {
    const chay = id === "chay";
    const [tru, sai] = chay ? [sd.truChay, sd.saiChay] : [sd.truDi, sd.saiDi];
    p.chan = p.chan.map((_, i) =>
      buocChan(
        t - (((i % 3) + (i > 2 ? 1 : 0)) % 2) * 0.5,
        tru,
        sai,
        chay ? sd.nhac * 1.3 : sd.nhac,
      ),
    );
    p.y = (chay ? 1.4 : 1) * -Math.cos(t * 2 * PI2);
    p.nghieng = (chay ? 0.03 : 0.018) * Math.sin(t * 2 * PI2);
  } else p = { ...p, ...sd.dong[id][k] };
  const tam = [sd.tam[0] + p.x, sd.tam[1] + p.y];
  const B = he(tam, p.nghieng);
  const chan = p.chan.map((f, i) => {
    const j = i % 3;
    const xa = i > 2;
    const [hx, hy] = sd.hong[j];
    const hong = B(hx + (xa ? 2 : 0), hy * (p.lat ? -1 : 1));
    if (p.lat) {
      // ngửa: chân co quắp chĩa lên trời
      const u = j - 1;
      const l = (sd.dui[0] + sd.dui[1]) * 0.36 * (p.co ?? 1); // `co` < 1: chân chết co rút lại
      const gap = [hong[0] + u * l * 0.7, hong[1] - l * 0.85 - (xa ? 1.5 : 0)];
      return {
        hong,
        gap,
        ban: [gap[0] - u * l * 0.55 + (xa ? 3 : 0), gap[1] - l * 0.5],
        cham: false,
      };
    }
    hong[1] = Math.min(hong[1], sd.dat - 10); // gục: gốc chân vẫn cao hơn mặt đất nên đầu gối không bật thẳng lên
    const ban = [sd.ban[j] + (xa ? sd.xa : 0) + f.x, sd.dat - 0.6 - (xa ? 1.4 : 0) - f.y];
    const ung = [1, -1].map((h) => khop(...hong, ...ban, sd.dui[0], sd.dui[1], h));
    return { hong, gap: ung[0][1] < ung[1][1] ? ung[0] : ung[1], ban, cham: f.cham };
  });
  return { p, t, tam, B, chan };
}

/** Một chân ba đoạn: đùi, ống, bàn có móc; gai nhỏ mé sau ống. `r` bán kính đùi. */
export function veChanTrung(v, c, r, R, toi, gaiM) {
  const giua = [c.gap[0] * 0.25 + c.ban[0] * 0.75, c.gap[1] * 0.25 + c.ban[1] * 0.75];
  lopNho(
    v,
    [
      [...c.hong, r * 1.2, ...c.gap, r],
      [...c.gap, r * 0.92, ...giua, r * 0.62],
      [...giua, r * 0.6, c.ban[0] + r * 0.9, c.ban[1] - 0.4, Math.max(0.6, r * 0.34)],
    ],
    (a, b, s) => tong(R, s * 0.86 - toi),
    { dam: toi > 0.15 ? 0 : 0.6, dinh: 0.35, day: r * 1.1 },
  );
  if (!gaiM) return;
  const [ux, uy] = [giua[0] - c.gap[0], giua[1] - c.gap[1]];
  const l = Math.hypot(ux, uy) || 1;
  for (let i = 1; i < 4; i++) {
    const [a, b] = [c.gap[0] + (ux * i) / 4, c.gap[1] + (uy * i) / 4];
    for (let j = 0; j < 4; j++)
      v.px(
        Math.floor(a + (uy / l) * (r * 0.6 + j)),
        Math.floor(b - (ux / l) * (r * 0.6 + j) + j * 0.3),
        gaiM[j > 2 ? 1 : 0],
      );
  }
}
