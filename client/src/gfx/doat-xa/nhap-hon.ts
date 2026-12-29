/**
 * Dấu người bị nhập hồn (NPC DX-4, trùm DX-5; #3411): bóng hồn chập chờn SAU lưng nhô cao hơn đầu, hai đốm mắt, và vài sợi khói quấn TRƯỚC chân.
 * Vẽ theo cỡ thân nên dùng chung cho người và trùm, không có tệp hình. Mặt và thân người không bị che. CHƯA nối vào game.
 */
import type { RawImage } from "../avatar/compose";
import type { Rgb } from "../avatar/dye";
import { newImage, noise2, put } from "./diem";

export const NHAP_HON_KEY = "fx_nhap_hon";
export const NHAP_HON_FRAMES = 8;
export const NHAP_HON_MS = 120;

const SMOKE = { ink: 0x1a1030, dark: 0x3a1f5c, body: 0x5f3490, lit: 0x9a5cc8 } as const;
const EYE: Rgb = 0xff6a7c;
const EYE_CORE: Rgb = 0xffe0d8;

export interface NhapHonArt {
  w: number;
  h: number;
  /** Điểm chân người trong khung. */
  ax: number;
  ay: number;
  /** Hai dải `NHAP_HON_FRAMES` khung xếp ngang: vẽ sau lưng và vẽ trước người. */
  back: RawImage;
  front: RawImage;
}

/** Cỡ khung cho thân `bodyW` x `bodyH` px (phần thấy được, không phải ô ảnh). */
export function nhapHonSize(bodyW: number, bodyH: number) {
  const w = Math.ceil((bodyW * 2.1) / 2) * 2;
  const h = Math.ceil(bodyH * 1.5) + 6;
  return { w, h, ax: w / 2, ay: h - 6 };
}

export function drawNhapHon(bodyW: number, bodyH: number): NhapHonArt {
  const { w, h, ax, ay } = nhapHonSize(bodyW, bodyH);
  const back = newImage(w * NHAP_HON_FRAMES, h);
  const front = newImage(w * NHAP_HON_FRAMES, h);
  const top = ay - bodyH * 1.4;
  const headY = ay - bodyH * 1.2;
  const px = Math.max(1, Math.round(bodyH / 48));
  for (let f = 0; f < NHAP_HON_FRAMES; f++) {
    const t = (f / NHAP_HON_FRAMES) * Math.PI * 2;
    const ox = f * w;
    const lean = Math.sin(t) * bodyW * 0.05;
    // nhiễu đi theo vòng tròn nên khung cuối nối liền khung đầu
    const nx = Math.cos(t) * 0.9;
    const ny = Math.sin(t) * 0.9;
    for (let y = 0; y < h; y++) {
      const v = (y - top) / (ay - top);
      if (v < 0 || v > 1) continue;
      // đầu tròn, thắt cổ, vai xoè rồi thu về chân
      const head = Math.sqrt(Math.max(0, 1 - ((y - headY) / (bodyH * 0.2)) ** 2)) * 0.3;
      const robe = v < 0.2 ? 0 : Math.sin(Math.min(1, (v - 0.2) / 0.8) ** 0.6 * Math.PI) * 0.72;
      const half = Math.max(head, robe) * bodyW;
      for (let x = 0; x < w; x++) {
        const dx = x + 0.5 - ax - lean * (1 - v);
        const n = noise2((x / bodyW) * 7 + nx, (y / bodyH) * 7 + ny, 11);
        const m = half * (0.72 + n * 0.5) - Math.abs(dx);
        if (m <= 0) continue;
        const rim = m / (bodyW * 0.055);
        const c = rim < 1 ? SMOKE.lit : rim < 2.4 ? SMOKE.body : rim < 4 ? SMOKE.dark : SMOKE.ink;
        put(back, ox + x, y, c, rim < 1 ? 150 : 205);
      }
    }
    // mắt: chớp ở một khung
    const ey = Math.round(headY + bodyH * 0.02);
    for (const side of [-1, 1]) {
      const ex = Math.round(ax + lean + side * bodyW * 0.12);
      for (let i = -px; i <= px; i++)
        for (let j = 0; j < (f === 5 ? 1 : 2 * px); j++)
          put(back, ox + ex + i, ey + j, i === 0 && f !== 5 ? EYE_CORE : EYE);
    }
    // khói quấn chân: hai sợi nửa vòng, chỉ phần ở phía trước người
    const steps = Math.max(90, Math.ceil(bodyW * 4)); // dày hơn 1 điểm mỗi px để sợi khói của trùm không đứt
    for (let s = 0; s < 2; s++)
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI;
        const flow = Math.sin(a * 3 - t + s * 2.4);
        if (flow < -0.15) continue;
        const r = bodyW * (0.62 - s * 0.12);
        const x = Math.round(ax + Math.cos(a) * r);
        const y = Math.round(ay - bodyH * (0.04 + s * 0.13) + Math.sin(a) * bodyW * 0.1 - 1);
        const thick = Math.max(1, Math.round((flow + 0.15) * 2.2 * px));
        for (let j = 0; j < thick; j++)
          put(front, ox + x, y - j, j === thick - 1 ? SMOKE.lit : SMOKE.body, 215);
      }
  }
  return { w, h, ax, ay, back, front };
}
