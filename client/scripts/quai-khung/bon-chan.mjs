// Dựng khung xương bốn chân (nhìn nghiêng, mặt sang PHẢI) từ tư thế + số đo loài, và lớp vẽ có viền TÁCH KHỐI.
// Hình của từng loài nằm ở tệp riêng (`lang.mjs`...): không loài nào dùng lại hình của loài khác, chỉ dùng chung xương.
import { tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { khop, tuThe } from "./dong-tac.mjs";

/**
 * Khớp xương của khung `k` động tác `id`. `sd`: `dat` (y mặt đất), `hong` / `vai` [x, y] lúc nghỉ, `dui` [l1, l2], `tay` [l1, l2], `co` [dài, góc nghỉ],
 * `ban` [cao cổ chân sau, cao cổ chân trước], `chan` = x bàn chân lúc nghỉ [trước gần, sau gần, trước xa, sau xa].
 */
export function xuong(id, k, sd) {
  const p = tuThe(id, k, sd);
  const mx = (sd.hong[0] + sd.vai[0]) / 2;
  const my = (sd.hong[1] + sd.vai[1]) / 2;
  const c = Math.cos(-p.nghieng);
  const s = Math.sin(-p.nghieng);
  const xoay = ([x, y]) => [
    mx + p.x + (x - mx) * c - (y - my) * s,
    my + p.y + (x - mx) * s + (y - my) * c,
  ];
  const hong = xoay([sd.hong[0] - p.co / 2, sd.hong[1]]);
  const vai = xoay([sd.vai[0] + p.co / 2, sd.vai[1]]);
  const lung = xoay([mx, my - p.gu]);
  const gocCo = sd.co[1] + p.co_ + p.nghieng;
  const dau = [vai[0] + Math.cos(gocCo) * sd.co[0], vai[1] - 2 - Math.sin(gocCo) * sd.co[0]];
  if (sd.dauSan) dau[1] = Math.min(dau[1], sd.dauSan); // loài cúi đầu: lúc gục đầu gối lên đất, không lún
  const chan = p.chan.map((f, i) => {
    const truoc = i % 2 === 0;
    const xa = i >= 2;
    const goc = truoc ? vai : hong;
    const g0 = [goc[0] + (xa ? 0.9 : 0), goc[1] + (truoc ? 2.4 : 1) - (p.nam ?? 0) * 1.2];
    // `nam`: chân đi theo thân, không bám mặt đất cũ
    const bx = sd.chan[i] + f.x + (p.nam ? p.x : f.cham ? 0 : p.x * 0.5);
    const by = sd.dat - f.y - (xa ? 0.7 : 0);
    const cao = sd.ban[truoc ? 1 : 0];
    const nga = truoc ? 0.06 : 0.36;
    const co = [bx - Math.sin(nga + f.g) * cao, by - Math.cos(nga + f.g) * cao];
    const [l1, l2] = truoc ? sd.tay : sd.dui;
    const gap = khop(g0[0], g0[1], co[0], co[1], l1, l2, truoc ? 1 : -1);
    gap[1] = Math.min(gap[1], sd.dat - 1.6); // khuỷu / gối không lún xuống đất khi gục, nằm
    return { goc: g0, gap, co, ban: [bx, by], g: f.g, cham: f.cham };
  });
  return { p, hong, vai, lung, dau, gocDau: p.dau + p.co_ * 0.45 + p.nghieng, chan };
}

/** Vẽ một lớp ở mặt riêng rồi đặt lên `v`; chỗ mép lớp ĐÈ lên khối đã có thì tối lại (viền trong) để chân, đầu tách khỏi thân. */
export function lop(v, ve, { toi = 0x0e1220, dam = 0.55 } = {}) {
  const t = new Tranh(v.w, v.h);
  ve(t);
  for (let y = 0; y < v.h; y++)
    for (let x = 0; x < v.w; x++) {
      if (!t.dac(x, y)) continue;
      const mep = !t.dac(x + 1, y) || !t.dac(x, y + 1) || !t.dac(x - 1, y);
      v.px(x, y, mep && dam > 0 && v.dac(x, y) ? tron(t.mau(x, y), toi, dam) : t.mau(x, y));
    }
}

/** Hệ toạ độ gắn vào một điểm, quay `goc` (dương = ngẩng): hình đầu vẽ một lần, quay theo mọi tư thế. */
export function he([ox, oy], goc) {
  const c = Math.cos(-goc);
  const s = Math.sin(-goc);
  return (x, y) => [ox + x * c - y * s, oy + x * s + y * c];
}
