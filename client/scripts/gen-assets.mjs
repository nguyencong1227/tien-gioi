// Script sinh bộ asset pixel-art PNG + Phaser 3 JSON Atlas cho Tiên Giới (CC0 1.0).
// Chạy lại bằng: npm run assets -w client (hoặc node client/scripts/gen-assets.mjs)
import { BANG_VUNG, MA_DIA_HINH, netNen, TEN_KIEU_NEN, vanVung } from "./art/dia-hinh-vung.mjs";
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import zlib from "node:zlib";
import { decodePNG } from "./avatar/surface.mjs";
import { sigilRows } from "./book-marks.mjs";
import { NPC_CHO_DUYET } from "./npc-tu-lam/an-gia.mjs";
import { DONG_PHU_NGAY, NPC_DONG_PHU } from "./npc-tu-lam/dong-phu.mjs";
import { HAN_GIAO_NGAY, NPC_HAN_GIAO } from "./npc-tu-lam/han-giao.mjs";
import { NPC_SA_O, SA_O_NGAY } from "./npc-tu-lam/sa-o.mjs";
import { NPC_SU_GIA, SU_GIA_NGAY } from "./npc-tu-lam/su-gia.mjs";
import {
  VAT_PHAM_HAN_GIAO,
  veVatPhamHanGiao,
  VP_HAN_GIAO_NGAY,
} from "./vat-pham-tu-lam/han-giao.mjs";
import { ICON_LINH_DUOC, LINH_DUOC_NGAY, veLinhDuoc } from "./vat-pham-tu-lam/linh-duoc.mjs";
import { DO_RIENG, DO_RIENG_NGAY, veDoRieng } from "./vat-pham-tu-lam/do-rieng.mjs"; // prettier-ignore
import { NGUYEN_LIEU_TOC, NGUYEN_LIEU_TOC_NGAY, veNguyenLieuToc } from "./vat-pham-tu-lam/nguyen-lieu-toc.mjs"; // prettier-ignore
import { ICON_TRAN_BAN, TRAN_BAN_NGAY, veTranBan } from "./vat-pham-tu-lam/tran-ban.mjs";
import { ICON_TRUNG, TRUNG_NGAY, veTrungLinhThu } from "./vat-pham-tu-lam/trung-linh-thu.mjs";
import {
  lech,
  NPC_DONG_TAC_CHO_DUYET,
  NPC_DONG_TAC_DONG_PHU,
  NPC_DONG_TAC_HAN_GIAO,
  NPC_DONG_TAC_SA_O,
  NPC_DONG_TAC_SU_GIA,
  NPC_DT_NGAY,
  theNpcDongTac,
  THO_MS,
} from "./npc-tu-lam/dong-tac-npc.mjs";
import { NPC_UY_VAN } from "./npc-tu-lam/uy-van.mjs";
import { GIAO_NGAY, GIAO_TU_LAM, veGiao } from "./quai-tu-lam/giao.mjs";
import { HAT_NGAY, HAT_TU_LAM, veHat } from "./quai-tu-lam/hat.mjs";
import { HO_NGAY, HO_TU_LAM, veHo } from "./quai-tu-lam/ho.mjs";
import { HO_LY_NGAY, HO_LY_TU_LAM, veHoLy } from "./quai-tu-lam/ho-ly.mjs";
import { veXa, XA_NGAY, XA_TU_LAM } from "./quai-tu-lam/xa.mjs";
import { HUNG_NGAY, HUNG_TU_LAM, veHung } from "./quai-tu-lam/hung.mjs";
import { TRUM_NGAY, TRUM_TU_LAM, veTrum } from "./quai-tu-lam/trum.mjs";
import { VIEN_NGAY, VIEN_TU_LAM, veVien } from "./quai-tu-lam/vien.mjs";
import {
  HAN_GIAO_THUONG,
  HAN_GIAO_TRUM,
  khungTinh,
  ME_HAT_THUONG,
} from "./quai-khung/khung-tinh.mjs";
import { KHUNG_CON_TRO, veConTro } from "./giao-dien/ui.mjs";
import { veDaiHuyHieu } from "./giao-dien/ui.mjs";
import { syncAssetDocs } from "./sync-asset-docs.mjs";

const OUT_DIR = fileURLToPath(new URL("../public/assets", import.meta.url));
const ITEMS_DIR = path.join(OUT_DIR, "items");
fs.mkdirSync(ITEMS_DIR, { recursive: true });

// ---------------- Bộ mã hóa PNG thuần Node (không cần thư viện ngoài) ----------------

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

class Surface {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 4);
  }
  idx(x, y) {
    return (y * this.w + x) * 4;
  }
  set(x, y, hex, a = 255) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return;
    const i = this.idx(x, y);
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    if (a >= 255 || this.data[i + 3] === 0) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
      this.data[i + 3] = a;
    } else {
      const sa = a / 255;
      const da = this.data[i + 3] / 255;
      const oa = sa + da * (1 - sa);
      this.data[i] = Math.round((r * sa + this.data[i] * da * (1 - sa)) / oa);
      this.data[i + 1] = Math.round((g * sa + this.data[i + 1] * da * (1 - sa)) / oa);
      this.data[i + 2] = Math.round((b * sa + this.data[i + 2] * da * (1 - sa)) / oa);
      this.data[i + 3] = Math.round(oa * 255);
    }
  }
  rect(x, y, w, h, hex, a = 255) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, hex, a);
  }
  /** Xoá (alpha 0) một hình chữ nhật điểm ảnh: dùng để cắt phần nhô của lớp vẽ trước (vd búi tóc dưới đầu trọc). */
  erase(x, y, w, h) {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
        this.data[this.idx(xx, yy) + 3] = 0;
      }
    }
  }
  ellipse(cx, cy, rx, ry, hex, a = 255) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, hex, a);
      }
    }
  }
  circle(cx, cy, r, hex, a = 255) {
    this.ellipse(cx, cy, r, r, hex, a);
  }
  ring(cx, cy, r, thickness, hex, a = 255) {
    const rIn = Math.max(0, r - thickness);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r && d >= rIn) this.set(x, y, hex, a);
      }
    }
  }
  line(x0, y0, x1, y1, hex, thickness = 1, a = 255) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let s = 0; s <= steps; s++) {
      const x = x0 + ((x1 - x0) * s) / steps;
      const y = y0 + ((y1 - y0) * s) / steps;
      if (thickness <= 1) this.set(x, y, hex, a);
      else this.circle(x, y, thickness / 2, hex, a);
    }
  }
  tri(x0, y0, x1, y1, x2, y2, hex, a = 255) {
    const minX = Math.floor(Math.min(x0, x1, x2));
    const maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2));
    const maxY = Math.ceil(Math.max(y0, y1, y2));
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (area === 0) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w0 = ((x1 - x) * (y2 - y) - (x2 - x) * (y1 - y)) / area;
        const w1 = ((x2 - x) * (y0 - y) - (x0 - x) * (y2 - y)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 >= -0.01 && w1 >= -0.01 && w2 >= -0.01) this.set(x, y, hex, a);
      }
    }
  }
  blit(src, dx, dy) {
    for (let y = 0; y < src.h; y++) {
      for (let x = 0; x < src.w; x++) {
        const si = src.idx(x, y);
        const a = src.data[si + 3];
        if (!a) continue;
        const hex = (src.data[si] << 16) | (src.data[si + 1] << 8) | src.data[si + 2];
        this.set(dx + x, dy + y, hex, a);
      }
    }
  }
  /**
   * Biến đổi sang tư thế khác bằng lấy mẫu láng giềng gần nhất (giữ nét pixel-art, tất định, không tệp ngoài):
   * co / giãn (sx, sy) quanh điểm neo (ax, ay) rồi dịch (dx, dy). Neo ở chân để thân co lại mà bóng vẫn đứng yên.
   */
  warp({ sx = 1, sy = 1, dx = 0, dy = 0, ax = this.w / 2, ay = this.h * 0.84 }) {
    const out = new Surface(this.w, this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const sxp = Math.floor((x - dx - ax) / sx + ax + 0.5);
        const syp = Math.floor((y - dy - ay) / sy + ay + 0.5);
        if (sxp < 0 || syp < 0 || sxp >= this.w || syp >= this.h) continue;
        const si = this.idx(sxp, syp);
        const oi = out.idx(x, y);
        out.data[oi] = this.data[si];
        out.data[oi + 1] = this.data[si + 1];
        out.data[oi + 2] = this.data[si + 2];
        out.data[oi + 3] = this.data[si + 3];
      }
    }
    return out;
  }
  /**
   * Đổi màu thân (không đụng bóng đổ: điểm đen trong suốt một phần): pha trắng `white` (chớp bị đánh),
   * giảm bão hoà `gray`, làm tối `dark`, nhân độ trong suốt `alpha`.
   */
  recolor({ white = 0, gray = 0, dark = 0, alpha = 1 }) {
    for (let i = 0; i < this.data.length; i += 4) {
      const a = this.data[i + 3];
      if (!a) continue;
      const r = this.data[i];
      const g = this.data[i + 1];
      const b = this.data[i + 2];
      const isShadow = r === 0 && g === 0 && b === 0 && a < 255;
      if (isShadow) {
        this.data[i + 3] = Math.round(a * alpha);
        continue;
      }
      const lum = 0.3 * r + 0.59 * g + 0.11 * b;
      const mix = (c) => {
        let v = c + (lum - c) * gray;
        v *= 1 - dark;
        v += (255 - v) * white;
        return Math.max(0, Math.min(255, Math.round(v)));
      };
      this.data[i] = mix(r);
      this.data[i + 1] = mix(g);
      this.data[i + 2] = mix(b);
      this.data[i + 3] = Math.round(a * alpha);
    }
    return this;
  }
  toPNG() {
    const raw = Buffer.alloc((this.w * 4 + 1) * this.h);
    for (let y = 0; y < this.h; y++) {
      const rowStart = y * (this.w * 4 + 1);
      raw[rowStart] = 0; // filter None
      Buffer.from(this.data.buffer, y * this.w * 4, this.w * 4).copy(raw, rowStart + 1);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    const idat = zlib.deflateSync(raw, { level: 9 });
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", ihdr),
      chunk("IDAT", idat),
      chunk("IEND", Buffer.alloc(0)),
    ]);
  }
}

function rng(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// ---------------- 1. Sinh tileset.png (256x32, 8 ô 32x32) ----------------

function buildTileset() {
  const TILE = 32;
  const s = new Surface(TILE * 8, TILE);
  const palettes = [
    [0x93a86c, 0x7f9458, 0xa5ba7e], // 0 Grass
    [0x7d9254, 0x64793e, 0x97ad6d], // 1 TallGrass
    [0xc5ae82, 0xae9669, 0xd4bf96], // 2 Dirt
    [0x5d8d99, 0x4b7985, 0x7eb0bc], // 3 Water
    [0x889e63, 0x6f854b, 0x9cb276], // 4 Tree
    [0x85817a, 0x6d6962, 0x99958d], // 5 Rock
    [0xd2c5aa, 0xb8aa8e, 0xe2d7bf], // 6 Stone
    [0xdccf9f, 0xc7b988, 0xebe0b5], // 7 Sand
  ];

  for (let t = 0; t < 8; t++) {
    const ox = t * TILE;
    const [base, dark, light] = palettes[t];
    const r = rng(2026 + t * 97);
    s.rect(ox, 0, TILE, TILE, base);

    // Hạt bề mặt pixel-art
    for (let i = 0; i < 36; i++) {
      const px = ox + Math.floor(r() * TILE);
      const py = Math.floor(r() * TILE);
      s.rect(px, py, 2, 2, i % 3 === 0 ? light : dark);
    }

    if (t === 0) {
      // Grass: cụm cỏ nhỏ
      for (let i = 0; i < 5; i++) {
        const gx = ox + 4 + Math.floor(r() * 24);
        const gy = 5 + Math.floor(r() * 23);
        s.set(gx, gy, dark);
        s.set(gx - 1, gy - 1, dark);
        s.set(gx + 1, gy - 1, light);
      }
    } else if (t === 1) {
      // TallGrass: bụi cỏ linh thảo cao
      for (let i = 0; i < 9; i++) {
        const gx = ox + 3 + Math.floor(r() * 26);
        const gy = 8 + Math.floor(r() * 21);
        s.line(gx, gy, gx - 2, gy - 6, dark);
        s.line(gx, gy, gx + 2, gy - 5, 0x4f642f);
        s.set(gx, gy - 6, light);
      }
    } else if (t === 2) {
      // Dirt: sỏi nhỏ trên đường đất
      for (let i = 0; i < 8; i++) {
        const gx = ox + 3 + Math.floor(r() * 26);
        const gy = 3 + Math.floor(r() * 26);
        s.rect(gx, gy, 3, 2, 0x947d54);
        s.set(gx, gy, light);
      }
    } else if (t === 3) {
      // Water: gợn sóng
      for (let row = 0; row < 4; row++) {
        const wy = 5 + row * 7;
        const wx = ox + 3 + (row % 2) * 5;
        s.line(wx, wy, wx + 8, wy - 1, 0xbfe6ee);
        s.line(wx + 8, wy - 1, wx + 16, wy, 0x9acbd6);
      }
    } else if (t === 4) {
      // Tree: cổ thụ xanh thẫm có bóng đổ
      s.ellipse(ox + 16, 27, 10, 4, 0x000000, 75);
      s.rect(ox + 13, 18, 6, 10, 0x5c432c);
      s.rect(ox + 15, 19, 2, 8, 0x75573b);
      s.circle(ox + 16, 13, 11, 0x334927);
      s.circle(ox + 14, 11, 9, 0x456135);
      s.circle(ox + 12, 9, 5, 0x5d7f47);
      s.circle(ox + 19, 12, 5, 0x51703d);
    } else if (t === 5) {
      // Rock: tảng đá núi có cạnh sáng tối
      s.ellipse(ox + 16, 28, 12, 4, 0x000000, 75);
      s.tri(ox + 3, 28, ox + 11, 5, ox + 28, 28, 0x55514b);
      s.tri(ox + 9, 28, ox + 19, 4, ox + 29, 28, 0x6b665e);
      s.tri(ox + 11, 5, ox + 19, 4, ox + 16, 20, 0x9c968c);
      s.line(ox + 11, 6, ox + 15, 18, 0xbab4a9);
    } else if (t === 6) {
      // Stone: gạch đá lát Lạc Hà Trấn
      for (let gy = 0; gy < 32; gy += 16) {
        const shift = gy === 16 ? 8 : 0;
        s.line(ox, gy, ox + 31, gy, 0x8f826a);
        for (let gx = shift; gx < 32; gx += 16) {
          s.line(ox + gx, gy, ox + gx, gy + 15, 0x8f826a);
          s.line(ox + gx + 1, gy + 1, ox + Math.min(31, gx + 14), gy + 1, 0xe5dac3);
        }
      }
    } else if (t === 7) {
      // Sand: vân cát
      for (let i = 0; i < 4; i++) {
        const sy = 6 + i * 7;
        s.line(ox + 4, sy, ox + 26, sy - 1, 0xc3b37e);
      }
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, "tileset.png"), s.toPNG());
}

// ---------------- 2. Vẽ nhân vật tu sĩ 4 hướng (idle, walk 4 frame, slash 3 frame) ----------------

function drawCultivatorFrame(robe, trim, hair, dir, mode, step) {
  const s = new Surface(32, 40);
  const bob = mode === "walk" ? (step % 2 === 1 ? -1 : 0) : 0;
  const footSwing = mode === "walk" ? (step === 0 ? -2 : step === 2 ? 2 : 0) : 0;

  // Bóng dưới chân
  s.ellipse(16, 36, 10, 3.5, 0x000000, 65);

  // Kiếm đeo lưng (nếu nhìn lên hoặc đứng/đi bình thường)
  if (mode !== "slash") {
    s.line(22, 6 + bob, 28, 29 + bob, 0x8c9da8, 2);
    s.rect(20, 4 + bob, 4, 3, 0xd4af37);
  }

  // Giày vải
  s.rect(11 + footSwing, 33, 4, 3, 0x2b2623);
  s.rect(17 - footSwing, 33, 4, 3, 0x2b2623);

  // Thân đạo bào
  s.tri(16, 12 + bob, 5, 34 + bob, 27, 34 + bob, robe);
  s.tri(16, 14 + bob, 8, 34 + bob, 24, 34 + bob, robe);
  // Viền vạt áo và đai lưng
  if (dir === "up") {
    s.rect(14, 15 + bob, 4, 18, trim);
    s.rect(10, 22 + bob, 12, 3, trim);
  } else if (dir === "down") {
    s.line(12, 15 + bob, 16, 23 + bob, trim, 2);
    s.line(20, 15 + bob, 16, 23 + bob, trim, 2);
    s.rect(14, 22 + bob, 4, 12, trim);
    s.rect(10, 21 + bob, 12, 3, 0xc9a24a);
  } else {
    const sideShift = dir === "left" ? -2 : 2;
    s.rect(14 + sideShift, 15 + bob, 4, 18, trim);
    s.rect(10, 21 + bob, 12, 3, 0xc9a24a);
  }

  // Tay áo
  const armOffset = mode === "walk" ? -footSwing : 0;
  s.ellipse(8, 22 + bob + armOffset * 0.5, 4, 6, robe);
  s.ellipse(24, 22 + bob - armOffset * 0.5, 4, 6, robe);
  s.ellipse(8, 26 + bob + armOffset * 0.5, 3, 2, trim);
  s.ellipse(24, 26 + bob - armOffset * 0.5, 3, 2, trim);

  // Đầu & khuôn mặt
  s.circle(16, 11 + bob, 6.5, 0xf2d7b6);
  // Tóc & búi tóc đạo sĩ + trâm ngọc
  s.ellipse(16, 7 + bob, 7, 3.5, hair);
  s.circle(16, 3.5 + bob, 3.2, hair);
  s.rect(13, 3 + bob, 6, 2, 0xc9a24a);

  if (dir === "down") {
    s.rect(13, 11 + bob, 2, 2, 0x241c18);
    s.rect(17, 11 + bob, 2, 2, 0x241c18);
  } else if (dir === "left") {
    s.rect(11, 11 + bob, 2, 2, 0x241c18);
  } else if (dir === "right") {
    s.rect(19, 11 + bob, 2, 2, 0x241c18);
  } else {
    // Nhìn lên: tóc che sau gáy
    s.ellipse(16, 10 + bob, 6.5, 5, hair);
  }

  // Động tác vung kiếm (slash 0..2)
  if (mode === "slash") {
    const angles = [-0.65, 0.0, 0.65];
    const baseAngle =
      dir === "right" ? 0 : dir === "down" ? Math.PI / 2 : dir === "left" ? Math.PI : -Math.PI / 2;
    const a = baseAngle + angles[step % 3];
    const hx = 16 + Math.cos(a) * 6;
    const hy = 20 + bob + Math.sin(a) * 6;
    const tx = 16 + Math.cos(a) * 15;
    const ty = 20 + bob + Math.sin(a) * 15;
    s.line(hx, hy, tx, ty, 0xe8f6ff, 2.5);
    s.line(hx, hy, tx, ty, 0x7ec8e3, 1);
    s.circle(hx, hy, 2, 0xd4af37);
  }

  return s;
}

/**
 * Tư thế bị đánh / gục của tu sĩ (M5.2 #328 phần 2), suy từ khung ĐỨNG bằng biến đổi + màu (như yêu thú, atlas không phình):
 *   hurt-<hướng>: giật lùi ngược hướng nhìn + chớp trắng (1 khung mỗi hướng);
 *   die-0..3 (không hướng, từ khung nhìn xuống): ngã lùi chớp trắng -> khuỵu -> nằm -> nằm xám tối. Xác người chơi
 *   nằm ~5 giây rồi mờ (client), hồi sinh thì quay về đứng, nên không tan thành điểm sáng như quái.
 */
function drawCultivatorPose(robe, trim, hair, dir, pose) {
  const base = drawCultivatorFrame(
    robe,
    trim,
    hair,
    pose.startsWith("die") ? "down" : dir,
    "idle",
    0,
  );
  const recoil = dir === "right" ? -2 : dir === "left" ? 2 : 0;
  switch (pose) {
    case "hurt":
      return base.warp({ sx: 0.94, sy: 1.04, dx: recoil }).recolor({ white: 0.55 });
    case "die-0":
      return base.warp({ sx: 0.96, sy: 1.02, dx: -2 }).recolor({ white: 0.55 });
    case "die-1":
      return base.warp({ sx: 1.12, sy: 0.72, dx: -3 }).recolor({ gray: 0.25 });
    case "die-2":
      return base.warp({ sx: 1.28, sy: 0.42, dx: -3 }).recolor({ gray: 0.35, dark: 0.15 });
    case "die-3":
      return base.warp({ sx: 1.34, sy: 0.3, dx: -3 }).recolor({ gray: 0.45, dark: 0.25 });
    default:
      throw new Error(`Tư thế tu sĩ lạ: ${pose}`);
  }
}

// ---------------- 3. Vẽ 4 loại yêu thú (2 frame hoạt ảnh mỗi loại) ----------------

/**
 * Sói 48x44 dùng chung cho Hàn Lang và sáu sói Hóa Thần của Lang Hoang (D1 #1466): MỘT hình, loài nào khác loài nào ở BẢNG MÀU `p` (lông, bụng, đuôi,
 * chân, mắt), dạng BỜM (`p.mane`: spike gai băng / flame lửa / wind lưỡi gió / tuft chỏm lông / none), DẤU trên trán (`p.mark`: crescent trăng khuyết) và
 * hạt dưới chân (`p.ground`). `p.heavy` = sói già lớn (thân to, mõm xám, vết sẹo). Hình `han_lang` phải GIỮ NGUYÊN từng điểm ảnh so với bản trước
 * khi tách hàm (test `client/src/wolf-palettes.test.ts` canh bảng, `npm run assets` không đổi `atlas.json`).
 */
const WOLF_PALETTES = {
  han_lang: {
    tail: 0x7ea3bd,
    tailTip: 0xe6f6ff,
    legD: 0x6f93ad,
    legL: 0x86aac4,
    body: 0x9fc4dc,
    belly: 0xd6ecf7,
    fur: 0xbfd9ec,
    mane: "spike",
    maneA: 0xe6f6ff,
    maneB: 0xe6f6ff,
    head: 0x9fc4dc,
    muzzle: 0x86aac4,
    ear: 0x6f93ad,
    eyeGlow: 0x7fe8ff,
    eyeCore: 0xdff9ff,
    fang: 0xffffff,
    ground: "frost",
    groundColor: 0xffffff,
    mark: null,
    heavy: false,
  },
  // Dã Lang: sói đồng cỏ thường, lông nâu xám, chỉ có chỏm lông ngắn, mắt hổ phách
  da_lang: {
    tail: 0x8a7757,
    tailTip: 0xc8b48a,
    legD: 0x6e5e44,
    legL: 0x84714f,
    body: 0xa08c6a,
    belly: 0xe3d6b8,
    fur: 0xb8a37e,
    mane: "tuft",
    maneA: 0xc8b48a,
    maneB: 0xc8b48a,
    head: 0xa08c6a,
    muzzle: 0x84714f,
    ear: 0x6e5e44,
    eyeGlow: 0xffc94c,
    eyeCore: 0xfff1b0,
    fang: 0xffffff,
    ground: "dust",
    groundColor: 0xd8c9a4,
    mark: null,
    heavy: false,
  },
  // Xích Diễm Lang: lông đỏ cam, bờm bốc lửa, tàn lửa dưới chân
  xich_diem_lang: {
    tail: 0xb8452a,
    tailTip: 0xffb347,
    legD: 0x8c3320,
    legL: 0xa8452a,
    body: 0xd0583a,
    belly: 0xf5c08a,
    fur: 0xe2744a,
    mane: "flame",
    maneA: 0xff9a3c,
    maneB: 0xffd36b,
    head: 0xd0583a,
    muzzle: 0xa8452a,
    ear: 0x8c3320,
    eyeGlow: 0xffe066,
    eyeCore: 0xffffff,
    fang: 0xfff4d8,
    ground: "ember",
    groundColor: 0xff9a3c,
    mark: null,
    heavy: false,
  },
  // Hắc Phong Lang: lông xám xanh thẫm, bờm là những lưỡi gió dài rạp về sau, mắt lam nhạt
  hac_phong_lang: {
    tail: 0x4a5563,
    tailTip: 0xc5d0dd,
    legD: 0x464f5b,
    legL: 0x586373,
    body: 0x5f6b7a,
    belly: 0x9aa7b8,
    fur: 0x7a8798,
    mane: "wind",
    maneA: 0xdbe6f2,
    maneB: 0xf2f7fb,
    head: 0x5f6b7a,
    muzzle: 0x464f5b,
    ear: 0x3c4552,
    eyeGlow: 0xa8f0ff,
    eyeCore: 0xeafcff,
    fang: 0xffffff,
    ground: "wind",
    groundColor: 0xdbe6f2,
    mark: null,
    heavy: false,
  },
  // Huyết Nguyệt Lang: lông nâu đỏ sẫm, vệt trăng khuyết đỏ máu trên trán, mắt đỏ, gai bờm đầu đỏ
  huyet_nguyet_lang: {
    tail: 0x3a1f25,
    tailTip: 0xc03a3a,
    legD: 0x331b20,
    legL: 0x452329,
    body: 0x4a2a30,
    belly: 0x8a4a50,
    fur: 0x6a3a40,
    mane: "spike",
    maneA: 0x8a2a2a,
    maneB: 0xd24a4a,
    head: 0x4a2a30,
    muzzle: 0x331b20,
    ear: 0x2a1519,
    eyeGlow: 0xff4a4a,
    eyeCore: 0xffd0d0,
    fang: 0xfff0f0,
    ground: "blood",
    groundColor: 0x8a1f1f,
    mark: { kind: "crescent", color: 0xff4a4a },
    heavy: false,
  },
  // Ngân Nguyệt Lang: lông bạc ánh tím nhạt (khác hẳn Hàn Lang xanh băng), trăng khuyết tím lam trên trán, mắt tím nhạt
  ngan_nguyet_lang: {
    tail: 0xb8aed0,
    tailTip: 0xffffff,
    legD: 0xa89fc0,
    legL: 0xc2b8d8,
    body: 0xd6cde6,
    belly: 0xfaf6fc,
    fur: 0xe8e0f2,
    mane: "spike",
    maneA: 0xffffff,
    maneB: 0xffffff,
    head: 0xd6cde6,
    muzzle: 0xb8aed0,
    ear: 0x9a90b4,
    eyeGlow: 0xc8b0ff,
    eyeCore: 0xf4eeff,
    fang: 0xffffff,
    ground: "mote",
    groundColor: 0xffffff,
    mark: { kind: "crescent", color: 0x7a5ad0 },
    heavy: false,
  },
  // Thương Nguyệt Lang: sói già to, lông ngả xanh ngọc, mõm xám, vết sẹo ngang mắt, bờm thấp bạc màu
  thuong_nguyet_lang: {
    tail: 0x5f9a8a,
    tailTip: 0xd8efe6,
    legD: 0x4f8a7a,
    legL: 0x6aa090,
    body: 0x7fb8a8,
    belly: 0xcfe8de,
    fur: 0x9fd8c8,
    mane: "spike",
    maneA: 0xb8d8cc,
    maneB: 0xb8d8cc,
    head: 0x7fb8a8,
    muzzle: 0x8a9a96,
    ear: 0x4f8a7a,
    eyeGlow: 0xe8f4a0,
    eyeCore: 0xffffff,
    fang: 0xe8ece4,
    ground: "mote",
    groundColor: 0xe8f4ee,
    mark: { kind: "scar", color: 0x3a5a52 },
    heavy: true,
  },
};

function drawWolf(shift, p) {
  const s = new Surface(48, 44);
  s.ellipse(24, 38, 16, 4, 0x000000, 65);
  // Đuôi
  s.tri(4, 20 - shift, 13, 24, 10, 31, p.tail);
  s.tri(4, 20 - shift, 8, 14 - shift, 9, 22, p.tailTip);
  // Chân
  s.rect(13 + shift, 30, 4, 8, p.legD);
  s.rect(19 - shift, 30, 4, 8, p.legL);
  s.rect(28 + shift, 30, 4, 8, p.legD);
  s.rect(33 - shift, 30, 4, 8, p.legL);
  // Thân, bụng sáng (sói già: thân dày hơn)
  s.ellipse(23, 25, p.heavy ? 14 : 13, p.heavy ? 9 : 8, p.body);
  s.ellipse(24, 28, 9, 4, p.belly);
  s.ellipse(29, 21, 8, 7, p.fur);
  // Bờm
  if (p.mane === "spike") {
    for (let x = 12; x <= 30; x += 6)
      s.tri(x, 19 + shift * 0.5, x + 3, (p.heavy ? 13 : 10) + shift, x + 6, 19, p.maneA);
    if (p.maneB !== p.maneA)
      for (let x = 12; x <= 30; x += 6)
        s.tri(x + 1.5, 15 + shift, x + 3, 10 + shift, x + 4.5, 15 + shift, p.maneB); // chóp gai sáng màu
  } else if (p.mane === "flame") {
    // lưỡi lửa: ba cụm hai lớp, ngọn đung đưa ngược chiều chân
    for (let x = 11; x <= 29; x += 6) {
      s.tri(x, 19 + shift * 0.5, x + 3, 7 + shift, x + 6, 19, p.maneA);
      s.tri(x + 1.2, 18 + shift * 0.5, x + 3, 11 + shift, x + 4.8, 18, p.maneB);
    }
  } else if (p.mane === "wind") {
    // lưỡi gió: tam giác dài mảnh rạp về phía đuôi (đỉnh lệch trái)
    for (let x = 14; x <= 32; x += 6) {
      s.tri(x, 19 + shift * 0.5, x - 7, 11 + shift, x + 5, 19, p.maneA);
      s.line(x - 6, 12 + shift, x + 1, 18, p.maneB, 1);
    }
  } else if (p.mane === "tuft") {
    for (let x = 12; x <= 30; x += 6)
      s.tri(x, 19 + shift * 0.5, x + 3, 15 + shift, x + 6, 19, p.maneA);
  }
  // Đầu, mõm, tai
  s.ellipse(35, 17 + shift * 0.5, p.heavy ? 8 : 7, p.heavy ? 7 : 6, p.head);
  s.tri(37, 15, 46, 19, 37, 21, p.muzzle);
  s.tri(30, 12, 32, 4, 36, 12, p.ear);
  s.tri(35, 11, 38, 3, 40, 12, p.ear);
  // Dấu trên trán
  if (p.mark && p.mark.kind === "crescent") {
    s.circle(34.5, 11.5 + shift * 0.5, 2.7, p.mark.color);
    s.circle(35.6, 11, 2.3, p.head); // khoét lệch thành trăng khuyết
  } else if (p.mark && p.mark.kind === "scar") {
    s.line(33, 12 + shift * 0.5, 40, 18 + shift * 0.5, p.mark.color, 1);
  }
  // Mắt phát sáng + nanh
  s.circle(38, 15, 3, p.eyeGlow, 70);
  s.rect(37, 14, 3, 2, p.eyeCore);
  s.tri(41, 21, 43, 26, 39, 22, p.fang);
  // Hạt dưới chân theo loài (sương lạnh / bụi / tàn lửa / vệt gió / giọt máu / hạt sáng)
  if (p.ground === "frost") {
    s.circle(14, 38, 2.2, p.groundColor, 80);
    s.circle(30, 39, 2.6, p.groundColor, 70);
  } else if (p.ground === "dust") {
    s.circle(12, 39, 1.8, p.groundColor, 90);
    s.circle(21, 40, 1.4, p.groundColor, 80);
    s.circle(33, 39, 1.8, p.groundColor, 90);
  } else if (p.ground === "ember") {
    s.set(14, 36 - shift, p.groundColor);
    s.set(26, 35 + shift, 0xffd36b);
    s.circle(32, 38, 1.5, p.groundColor, 140);
    s.set(20, 37, 0xffd36b);
  } else if (p.ground === "wind") {
    s.line(6, 33, 14, 33, p.groundColor, 1, 150);
    s.line(2, 37, 10, 37, p.groundColor, 1, 110);
  } else if (p.ground === "blood") {
    s.circle(15, 39, 1.2, p.groundColor, 200);
    s.circle(27, 40, 1.6, p.groundColor, 190);
    s.set(33, 38, p.groundColor);
  } else if (p.ground === "mote") {
    s.circle(14, 39, 1.2, p.groundColor, 120);
    s.circle(30, 40, 1.6, p.groundColor, 100);
  }
  return s;
}

/**
 * Hai TRÙM SÓI của Lang Hoang (D1 #1466 lát B; B vẽ riêng, atlas Hóa Thần): CÙNG dáng sói của `drawWolf` (hệ toạ độ 48x44 nhân hệ số `k`) nhưng to hơn và có thêm điểm nhấn
 * của trùm: quầng sáng sau lưng, vuốt trắng, bờm hai lớp, mắt to, nanh dài, và trang sức riêng. Lang Vương (64x58, hệ hoả): sói đỏ cam, bờm lửa, sẹo ngang mắt, vòng cổ xương nanh.
 * Thiên Lang Vương (88x80, hệ phong): sói bạc trắng, bờm lưỡi gió, vầng trăng trên trán, vương miện vàng ba mũi giữa hai tai, ngọc lam.
 * `p.k`: hệ số phóng; `p.ox`, `p.oy`: dịch (chừa chỗ cho vương miện ở đỉnh). Khung `-0` / `-1` chỉ khác nhau `shift` (như mọi quái), tư thế suy từ khung `-0` (`drawMonsterPose`).
 */
const WOLF_LORDS = {
  lang_vuong: {
    w: 64,
    h: 58,
    k: 1.3,
    ox: 0,
    oy: 0,
    aura: 0xff6a2a,
    tail: 0xa8432a,
    tailTip: 0xffd36b,
    legD: 0x6a2a1c,
    legL: 0x8a3a24,
    body: 0xc9582f,
    outline: 0x4a1d12,
    belly: 0xf0b07a,
    fur: 0xe0773f,
    mane: "flame",
    maneA: 0xff9a2e,
    maneB: 0xffd36b,
    head: 0xc9582f,
    muzzle: 0x8a3a24,
    ear: 0x6a2a1c,
    eyeGlow: 0xffd36b,
    eyeCore: 0xfff6c8,
    fang: 0xfff2dc,
    claw: 0xfff2dc,
    ground: "ember",
    groundColor: 0xff8a3c,
    mark: { kind: "scar", color: 0x2a1410 },
    ornament: "bone-collar",
    ornamentColor: 0xf0e6d0,
  },
  thien_lang_vuong: {
    w: 88,
    h: 80,
    k: 1.7,
    ox: 3,
    oy: 5,
    aura: 0xbfe0ff,
    tail: 0xa9b9d6,
    tailTip: 0xffffff,
    legD: 0x6b7ea3,
    legL: 0x8798bb,
    body: 0xc3d1ea,
    belly: 0xf4f8ff,
    fur: 0xe3ecfa,
    mane: "wind",
    maneA: 0x8fb0e0,
    maneB: 0xf4f8ff,
    head: 0xe3ecfa,
    muzzle: 0x9fb0cf,
    ear: 0x4f6490,
    outline: 0x5d7199,
    eyeGlow: 0x8fe4ff,
    eyeCore: 0xffffff,
    fang: 0xffffff,
    claw: 0xffffff,
    ground: "wind",
    groundColor: 0xdff0ff,
    mark: { kind: "crescent", color: 0x6f8fd8 },
    ornament: "crown",
    ornamentColor: 0xf2d27a,
    gem: 0x8fe4ff,
  },
};

function drawWolfLord(shift, p) {
  const s = new Surface(p.w, p.h);
  const k = p.k;
  const X = (v) => p.ox + v * k;
  const Y = (v) => p.oy + v * k;
  const R = (v) => v * k;
  // Quầng sáng sau lưng + bóng dưới chân
  s.circle(X(24), Y(23), R(25), p.aura, 34);
  s.ellipse(X(24), Y(38), R(18), R(4.5), 0x000000, 80);
  // Đuôi: gốc dày, chóp sáng
  s.tri(X(4), Y(20 - shift), X(13), Y(24), X(10), Y(31), p.tail);
  s.tri(X(4), Y(20 - shift), X(8), Y(14 - shift), X(9), Y(22), p.tailTip);
  s.tri(X(1), Y(24 - shift), X(5), Y(18 - shift), X(7), Y(25), p.tailTip, 200);
  // Bốn chân + vuốt
  s.rect(X(13 + shift), Y(30), R(4.4), R(8), p.legD);
  s.rect(X(19 - shift), Y(30), R(4.4), R(8), p.legL);
  s.rect(X(28 + shift), Y(30), R(4.4), R(8), p.legD);
  s.rect(X(33 - shift), Y(30), R(4.4), R(8), p.legL);
  for (const fx of [13 + shift, 19 - shift, 28 + shift, 33 - shift])
    s.tri(X(fx - 0.4), Y(38.4), X(fx + 4.8), Y(38.4), X(fx + 2.2), Y(35.6), p.claw);
  // Viền tối quanh thân / đùi sau / vai / đầu (cho hình đọc rõ trên nền)
  s.ellipse(X(23), Y(25), R(15.6), R(9.6), p.outline);
  s.ellipse(X(13), Y(27), R(8.4), R(8.2), p.outline);
  s.ellipse(X(29), Y(21), R(9.4), R(8.4), p.outline);
  s.ellipse(X(35), Y(17 + shift * 0.5), R(9), R(8), p.outline);
  // Thân thon, đùi sau và vai nổi, bụng sáng
  s.ellipse(X(23), Y(25), R(14.5), R(8.6), p.body);
  s.ellipse(X(13), Y(27), R(7.4), R(7.2), p.body);
  s.ellipse(X(24), Y(28.5), R(9.5), R(4.2), p.belly);
  s.ellipse(X(29), Y(21), R(8.4), R(7.4), p.fur);
  // Bờm hai lớp
  if (p.mane === "flame") {
    for (let x = 10; x <= 30; x += 5) {
      s.tri(X(x), Y(19 + shift * 0.5), X(x + 3), Y(5 + shift), X(x + 6), Y(19), p.maneA);
      s.tri(X(x + 1.2), Y(18 + shift * 0.5), X(x + 3), Y(10 + shift), X(x + 4.8), Y(18), p.maneB);
    }
  } else if (p.mane === "wind") {
    for (let x = 12; x <= 34; x += 5) {
      s.tri(X(x), Y(19 + shift * 0.5), X(x - 9), Y(9 + shift), X(x + 5), Y(19), p.maneA);
      s.tri(X(x + 1), Y(18 + shift * 0.5), X(x - 6), Y(12 + shift), X(x + 4), Y(18), p.maneB, 220);
    }
  }
  // Đầu, mõm, tai
  s.ellipse(X(35), Y(17 + shift * 0.5), R(8), R(7), p.head);
  s.tri(X(37), Y(15), X(46.5), Y(19.5), X(37), Y(22), p.muzzle);
  s.tri(X(29.5), Y(12), X(31.5), Y(2.5), X(36), Y(12), p.ear);
  s.tri(X(35), Y(11), X(38.5), Y(1.5), X(40.5), Y(12), p.ear);
  // Dấu trên trán / sẹo
  if (p.mark.kind === "crescent") {
    s.circle(X(34.5), Y(11.5 + shift * 0.5), R(2.8), p.mark.color);
    s.circle(X(35.7), Y(11), R(2.4), p.head);
  } else if (p.mark.kind === "scar") {
    s.line(
      X(34.2),
      Y(10.6 + shift * 0.5),
      X(33),
      Y(19.5 + shift * 0.5),
      p.mark.color,
      Math.max(1, R(1)),
    );
  }
  // Mắt phát sáng + nanh dài
  s.circle(X(38), Y(15), R(3.4), p.eyeGlow, 80);
  s.rect(X(37), Y(14), R(3.2), R(2.2), p.eyeCore);
  s.tri(X(41), Y(21), X(43.6), Y(27.5), X(39), Y(22.4), p.fang);
  s.tri(X(44), Y(21), X(45.6), Y(25.5), X(42.6), Y(22), p.fang);
  // Trang sức riêng của trùm
  if (p.ornament === "crown") {
    // Vương miện vàng ba mũi nằm giữa hai tai, viên ngọc ở mũi giữa
    s.rect(X(31.4), Y(10.4), R(8.6), R(2), p.ornamentColor);
    s.tri(X(31.4), Y(10.6), X(32.6), Y(4), X(34.6), Y(10.6), p.ornamentColor);
    s.tri(X(34.4), Y(10.6), X(35.7), Y(2.6), X(37), Y(10.6), p.ornamentColor);
    s.tri(X(36.8), Y(10.6), X(38.6), Y(4.4), X(40), Y(10.6), p.ornamentColor);
    s.circle(X(35.7), Y(7.6), R(0.9), p.gem);
  } else if (p.ornament === "bone-collar") {
    // Vòng cổ xương nanh: hàng nanh trắng dưới cằm
    for (let x = 27; x <= 37; x += 2.5)
      s.tri(X(x), Y(22.6), X(x + 1.6), Y(22.6), X(x + 0.8), Y(26.2), p.ornamentColor);
    s.line(X(26.6), Y(22.6), X(38.6), Y(22.6), 0x6a2a1c, Math.max(1, R(0.8)));
  }
  // Hạt dưới chân theo loài
  if (p.ground === "ember") {
    s.set(X(14), Y(36 - shift), p.groundColor);
    s.set(X(26), Y(35 + shift), 0xffd36b);
    s.circle(X(32), Y(38), R(1.5), p.groundColor, 150);
    s.circle(X(10), Y(37.5), R(1.2), p.groundColor, 120);
  } else if (p.ground === "wind") {
    s.line(X(6), Y(33), X(14), Y(33), p.groundColor, Math.max(1, R(0.9)), 150);
    s.line(X(2), Y(37), X(10), Y(37), p.groundColor, Math.max(1, R(0.9)), 110);
    s.line(X(30), Y(40), X(38), Y(40), p.groundColor, Math.max(1, R(0.8)), 90);
  }
  return s;
}

/**
 * Quái và trùm HUYẾT SÁT của Uy Vân Kinh (D1 #1466 lát A1 / E chương 6; B vẽ riêng, atlas Hóa Thần): BA hình gốc tham số hoá (như `drawWolf`), mỗi loài một bảng màu / đạo cụ:
 *   `drawFiend`  người quái nhìn nghiêng phải (Luyện Huyết Đệ Tử, Cương Thi, Huyết Mị, Huyết Sát Chân Truyền): chân, áo, tay giơ vuốt, đầu (búi tóc / tóc dài / mũ cương thi + lá bùa / mũ trùm + mặt nạ sọ);
 *   `drawShade`  bóng lơ lửng không chân (Ngạ Quỷ lửa xanh bụng to, Huyết Ảnh áo choàng + tàn ảnh);
 *   `drawBloodLord` trùm: Huyết Ma Hộ Pháp (88x80 ma tướng giáp đỏ, sừng, chùy gai) và Huyết Hải Lão Ma (72x64 lão ma tím trên sóng máu, râu trắng, ba đầu lâu quay quanh).
 * Khung `-0` / `-1` chỉ khác `shift` (nhún nhẹ như mọi quái); tư thế suy từ khung `-0` (`drawMonsterPose`). Hệ toạ độ mỗi hàm nêu ở đầu hàm; `p.k` phóng cả hình.
 */
const FIENDS = {
  // Luyện Huyết Đệ Tử (r14): đệ tử áo đỏ sẫm, búi tóc đen, móng nhuộm đỏ máu, mắt đỏ
  luyen_huyet_de_tu: {
    w: 50,
    h: 48,
    k: 1,
    hop: false,
    robe: 0xa03030,
    robeD: 0x7a2020,
    trim: 0x2a1414,
    belt: 0xd8b040,
    skin: 0xe0b890,
    shoe: 0x241412,
    claw: 0xe02020,
    eye: 0xff5a4a,
    glow: 0xff2a1a,
    hair: "topknot",
    hairColor: 0x1c1412,
    aura: 0xc03030,
    prop: "drip",
  },
  // Cương Thi (r22): xác cứng da xám xanh, mũ cao đen + lá bùa vàng che mặt, hai tay duỗi thẳng, nhảy từng bước (hệ thổ, độc)
  cuong_thi: {
    w: 62,
    h: 60,
    k: 1.25,
    hop: true,
    oy: 4,
    robe: 0x3a5058,
    robeD: 0x2a3c44,
    trim: 0x1a242a,
    belt: 0x6a7a5a,
    skin: 0x8a9a78,
    shoe: 0x14181a,
    claw: 0xcfe0b0,
    eye: 0xe8d84a,
    glow: 0xa0c040,
    hair: "hat",
    hairColor: 0x1a1a22,
    aura: 0x6a7a5a,
    prop: "talisman",
  },
  // Huyết Mị (r13): quỷ nữ tóc đen dài tung sau lưng, váy đỏ tím, vuốt dài, mắt hồng (phế huyết trảo)
  huyet_mi: {
    w: 50,
    h: 48,
    k: 1,
    hop: false,
    robe: 0xb03a6a,
    robeD: 0x7a2448,
    trim: 0x2a1020,
    belt: 0xf0a0c0,
    skin: 0xf0d0c8,
    shoe: 0x2a1020,
    claw: 0xff4a8a,
    eye: 0xff90c0,
    glow: 0xff3a90,
    hair: "long",
    hairColor: 0x140c14,
    aura: 0xd04a8a,
    prop: "mist",
  },
  // Huyết Sát Chân Truyền (r14): mũ trùm đỏ thẫm, mặt nạ sọ trắng khắc vạch máu, áo choàng dài, vuốt to (đòn nặng + độc)
  huyet_sat_chan_truyen: {
    w: 54,
    h: 52,
    k: 1.1,
    hop: false,
    robe: 0xc03030,
    robeD: 0x5a1418,
    trim: 0x240c0c,
    belt: 0xe8e0d0,
    skin: 0xece4d4,
    shoe: 0x240c0c,
    claw: 0xff5a4a,
    eye: 0xff3a2a,
    glow: 0xff1a0a,
    hair: "hood",
    hairColor: 0x7a1c20,
    aura: 0xc03030,
    prop: "skull",
  },
};

function drawFiend(shift, p) {
  const s = new Surface(p.w, p.h);
  const k = p.k;
  const X = (v) => v * k;
  const hopY = p.hop ? (shift === 1 ? 0 : -2.5 * k) : 0;
  const Y = (v) => v * k + hopY + (p.oy ?? 0);
  const R = (v) => v * k;
  const feet = 42;
  s.circle(X(22), Y(26), R(17), p.aura, 28);
  s.ellipse(X(22), feet * k + 1 + (p.oy ?? 0), R(12), R(3.5), 0x000000, 70);
  // Chân (cương thi chụm hai chân nhảy, loài khác bước)
  const sw = p.hop ? 0 : shift;
  s.rect(X(15 + sw), Y(31), R(5), R(11), p.robeD);
  s.rect(X(24 - sw), Y(31), R(5), R(11), p.robe);
  s.rect(X(14 + sw), Y(40.5), R(7), R(2.5), p.shoe);
  s.rect(X(23 - sw), Y(40.5), R(7), R(2.5), p.shoe);
  // Tay sau
  s.rect(X(12), Y(22), R(4), R(10), p.robeD);
  // Thân áo + vạt dưới + đai + viền
  s.rect(X(13), Y(20), R(18), R(19), p.robe);
  s.tri(X(11), Y(41), X(33), Y(41), X(22), Y(30), p.robe);
  s.rect(X(13), Y(28.5), R(18), R(2.4), p.belt);
  s.rect(X(11), Y(39), R(22), R(2.2), p.trim);
  s.rect(X(21), Y(20), R(2), R(19), p.trim, 140);
  // Tay trước giơ ra phía phải, vuốt
  const ay = p.hop ? 22 : 24 + shift * 0.5;
  s.line(X(29), Y(23), X(40), Y(ay), p.robe, Math.max(2, R(4.2)));
  s.circle(X(40.5), Y(ay), R(2.6), p.skin);
  for (const dy of [-2.6, 0, 2.6])
    s.tri(X(41), Y(ay + dy - 1), X(47), Y(ay + dy * 1.4), X(41), Y(ay + dy + 1), p.claw);
  // Đầu
  const hy = 14;
  if (p.hair === "long") {
    s.tri(X(15), Y(9), X(10), Y(31 + shift), X(22), Y(14), p.hairColor);
    s.ellipse(X(20), Y(18), R(5), R(9), p.hairColor);
  }
  if (p.hair === "hood") {
    s.ellipse(X(23), Y(hy), R(9.2), R(9.4), p.hairColor);
    s.tri(X(15), Y(20), X(11), Y(34), X(26), Y(22), p.hairColor);
  }
  s.circle(X(24), Y(hy), R(6.4), p.skin);
  if (p.hair === "topknot") {
    s.ellipse(X(23), Y(9.5), R(6.6), R(4), p.hairColor);
    s.circle(X(21), Y(5.2), R(3), p.hairColor);
  } else if (p.hair === "hat") {
    s.rect(X(18), Y(0.5), R(12), R(9), p.hairColor);
    s.rect(X(16), Y(8.4), R(16), R(2), p.trim);
  } else if (p.hair === "long") {
    s.ellipse(X(24), Y(9.6), R(6.4), R(3.4), p.hairColor);
  } else if (p.hair === "hood") {
    // mặt nạ sọ: nửa dưới mặt trắng, hốc mắt tối, vạch máu
    s.rect(X(21), Y(16), R(7), R(5), p.skin);
    s.line(X(24), Y(11), X(24), Y(21), 0x9a1010, 1);
  }
  // Mắt phát sáng
  s.circle(X(28), Y(hy - 0.5), R(3), p.glow, 75);
  s.rect(X(27), Y(hy - 1.4), R(2.6), R(1.8), p.eye);
  // Miệng + nanh
  s.line(X(26), Y(18.2), X(30), Y(18.6), 0x2a0a0a, 1);
  s.tri(X(28), Y(18.6), X(29.4), Y(21), X(27), Y(19), 0xffffff);
  // Đạo cụ riêng
  if (p.prop === "talisman") {
    s.rect(X(25.4), Y(8.5), R(4.4), R(12), 0xe8c25a);
    s.rect(X(26.2), Y(9.5), R(2.8), R(10), 0xf4e4a0);
    s.line(X(27.6), Y(10), X(27.6), Y(19), 0xb02020, 1);
    s.line(X(26.4), Y(13), X(28.8), Y(13), 0xb02020, 1);
    s.line(X(26.4), Y(16), X(28.8), Y(16), 0xb02020, 1);
  } else if (p.prop === "drip") {
    s.circle(X(43), Y(ay + 5 + shift), R(1.1), 0xb01818);
    s.circle(X(41), Y(ay + 9), R(0.9), 0xb01818, 200);
  } else if (p.prop === "mist") {
    s.circle(X(9), Y(34), R(3), p.aura, 90);
    s.circle(X(13), Y(38 + shift), R(2.2), p.aura, 70);
  } else if (p.prop === "skull") {
    s.circle(X(22), Y(29.4), R(2), 0xf4eddc);
    s.set(X(21.4), Y(29), 0x240c0c);
    s.set(X(22.8), Y(29), 0x240c0c);
  }
  return s;
}

const SHADES = {
  // Ngạ Quỷ (r13): quỷ đói thân gầy da xám xanh, bụng phình, lửa xanh quanh đầu, hốc mắt rỗng, tay dài với về trước, nửa thân dưới tan thành khói
  nga_quy: {
    w: 44,
    h: 46,
    kind: "hungry",
    body: 0x5a7a72,
    belly: 0x86a698,
    outline: 0x14282a,
    fire: 0x3fb6a0,
    fire2: 0xb8fff0,
    eye: 0xb8fff0,
    aura: 0x3fb6a0,
  },
  // Huyết Ảnh (r13): bóng áo choàng đỏ sẫm không mặt, hai mắt đỏ, vài tàn ảnh mờ phía sau (phân quang)
  huyet_anh: {
    w: 44,
    h: 46,
    kind: "blood",
    body: 0x7a2a3a,
    belly: 0x4a1220,
    outline: 0x2a0a12,
    fire: 0xff3a4a,
    fire2: 0xffb0b8,
    eye: 0xff6a6a,
    aura: 0xc03040,
  },
};

function drawShade(shift, p) {
  const s = new Surface(p.w, p.h);
  s.circle(21, 22, 17, p.aura, 30);
  s.ellipse(20, 41, 11, 2.6, 0x000000, 45);
  if (p.kind === "blood") {
    // tàn ảnh
    s.ellipse(11, 26, 8, 12, p.body, 55);
    s.ellipse(6, 28 + shift, 5, 9, p.body, 35);
  }
  // Viền tối (đọc rõ trên nền cỏ / đá) rồi thân tan thành khói (ba tầng nhỏ dần về phía trái-dưới)
  s.ellipse(20, 30 + shift * 0.5, 11.2, 10.2, p.outline);
  if (p.kind === "hungry") s.circle(25, 14, 7.6, p.outline);
  s.ellipse(20, 30 + shift * 0.5, 10, 9, p.body);
  s.ellipse(16, 37 + shift, 7, 5, p.body, 210);
  s.ellipse(11, 41, 4.4, 2.6, p.body, 150);
  if (p.kind === "hungry") {
    s.ellipse(21, 29 + shift * 0.5, 8.6, 8, p.belly); // bụng phình
    for (const [rx, ry] of [
      [15, 27],
      [20, 24],
      [25, 28],
    ])
      s.line(rx, ry, rx + 1, ry + 6, p.body, 1); // sườn
  } else {
    s.tri(14, 22, 20, 44, 28, 22, p.belly, 190); // nếp áo choàng
  }
  // Tay dài với về trước
  s.line(27, 24, 37, 28 + shift, p.body, 2.2);
  for (const dy of [-1.6, 0, 1.6]) s.line(37, 28 + shift, 40, 28 + shift + dy * 2, p.body, 1);
  s.line(14, 25, 8, 31, p.body, 2);
  // Đầu
  if (p.kind === "hungry") {
    s.circle(25, 14, 6.4, p.body);
    s.ellipse(27, 14.4, 2.2, 2.8, 0x0a1a18); // hốc mắt rỗng
    s.circle(27.4, 14.2, 1.1, p.eye);
    s.ellipse(30, 19, 2.6, 3.2, 0x0a1a18); // miệng há
    // lửa xanh quanh đầu
    for (let i = 0; i < 5; i++) {
      const x = 17 + i * 3.6;
      s.tri(x, 9, x + 1.8, 1 + (i % 2 ? 0 : 3) + shift, x + 3.6, 9, p.fire);
      s.tri(x + 0.8, 8.6, x + 1.8, 4 + (i % 2 ? 0 : 3) + shift, x + 2.8, 8.6, p.fire2);
    }
  } else {
    // mũ trùm không mặt + hai mắt đỏ
    s.ellipse(25, 14, 7.6, 8.4, p.body);
    s.ellipse(26, 15, 5.2, 6, 0x14060c);
    s.circle(26, 14, 1.6, p.eye);
    s.circle(30, 14.6, 1.4, p.eye);
    s.tri(18, 8, 24, 3 + shift, 28, 8, p.body);
    s.circle(35, 34 + shift, 1.1, p.fire, 200); // giọt máu bay
    s.circle(37, 38, 0.9, p.fire2, 150);
  }
  return s;
}

const BLOOD_LORDS = {
  huyet_ma_ho_phap: { w: 88, h: 80, kind: "guardian" },
  huyet_hai_lao_ma: { w: 72, h: 64, kind: "sage" },
};

function drawBloodLord(shift, p) {
  const s = new Surface(p.w, p.h);
  if (p.kind === "guardian") {
    // Huyết Ma Hộ Pháp (88x80): ma tướng giáp đỏ sẫm, sừng cong, mắt vàng, chùy gai; quầng máu sau lưng
    s.circle(44, 40, 38, 0xc02030, 34);
    s.ellipse(44, 73, 32, 6.5, 0x000000, 80);
    // chân to + giáp ống
    s.rect(24 + shift, 52, 12, 20, 0x3a1218);
    s.rect(46 - shift, 53, 12, 19, 0x4a1a20);
    s.rect(22 + shift, 68, 16, 5, 0x1a0a0c);
    s.rect(44 - shift, 68, 16, 5, 0x1a0a0c);
    for (const lx of [24 + shift, 46 - shift]) s.tri(lx, 56, lx + 12, 56, lx + 6, 62, 0x8a2a30);
    // thân: giáp ngực, bụng, đai
    s.ellipse(40, 44, 22, 16, 0x7a1a24);
    s.ellipse(42, 40, 17, 11, 0xa02a34);
    s.rect(24, 52, 34, 4, 0xc8a040);
    s.line(40, 32, 40, 52, 0x3a0a10, 1.6);
    s.line(30, 38, 50, 38, 0x3a0a10, 1.6);
    // vai gai
    for (const [sx, sy] of [
      [22, 28],
      [58, 27],
    ]) {
      s.ellipse(sx, sy + shift * 0.5, 9, 7, 0x5a1620);
      s.tri(sx - 5, sy - 3, sx - 1, sy - 15 + shift, sx + 3, sy - 3, 0xd8c8b0);
      s.tri(sx + 1, sy - 4, sx + 5, sy - 13 + shift, sx + 8, sy - 3, 0xd8c8b0);
    }
    // tay sau + tay trước cầm chùy gai
    s.line(20, 33, 14, 50, 0x7a1a24, 7);
    s.circle(14, 51, 4, 0x3a1218);
    s.line(60, 33, 72, 44 + shift, 0x7a1a24, 7);
    s.circle(73, 45 + shift, 4, 0x3a1218);
    s.line(73, 46 + shift, 75, 24 + shift, 0x4a2a1a, 3);
    s.circle(75, 21 + shift, 7, 0x5a5a64);
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      s.tri(
        75 + Math.cos(ang) * 6 - 2,
        21 + shift + Math.sin(ang) * 6 - 2,
        75 + Math.cos(ang) * 11,
        21 + shift + Math.sin(ang) * 11,
        75 + Math.cos(ang) * 6 + 2,
        21 + shift + Math.sin(ang) * 6 + 2,
        0xc8c8d4,
      );
    }
    // đầu: sọ đỏ sẫm, hai sừng, mắt vàng, nanh
    s.ellipse(54, 22 + shift * 0.5, 12, 11, 0x8a2028);
    s.tri(44, 14, 41, 2 + shift, 52, 10, 0xe8dcc0);
    s.tri(58, 12, 66, 2 + shift, 64, 14, 0xe8dcc0);
    s.rect(47, 14 + shift * 0.5, 16, 2, 0x3a0a10);
    s.circle(59, 21 + shift * 0.5, 3.8, 0xffd040, 80);
    s.rect(57, 20 + shift * 0.5, 4, 2.4, 0xfff4b0);
    s.ellipse(60, 31 + shift * 0.5, 7, 4, 0x3a0a10);
    for (const tx of [55, 59, 63]) s.tri(tx, 29, tx + 2, 35 + shift, tx + 4, 29, 0xffffff);
    return s;
  }
  // Huyết Hải Lão Ma (72x64): lão ma tím trên sóng máu, râu trắng dài, ba đầu lâu quay quanh, quầng tím
  s.circle(36, 30, 30, 0x8a3aa8, 36);
  // sóng máu dưới chân
  s.ellipse(36, 56, 33, 6, 0x7a0a18, 230);
  for (let i = 0; i < 5; i++) {
    const wx = 8 + i * 11;
    s.tri(wx, 57, wx + 5.5, 50 + (i % 2 ? shift : -shift), wx + 11, 57, 0xc01828);
  }
  s.ellipse(36, 59, 30, 3.4, 0x4a0610);
  // áo choàng tím rộng (thân lơ lửng, không chân)
  s.tri(36, 22, 12, 54, 60, 54, 0x5a2478);
  s.tri(37, 26, 20, 54, 54, 54, 0x7a3a9a);
  s.rect(33, 22, 6, 30, 0xc8a040, 200);
  s.line(26, 36, 46, 36, 0xc8a040, 2);
  // tay áo + trượng
  s.ellipse(54, 36 + shift * 0.5, 7, 4.6, 0x5a2478);
  s.circle(60, 37 + shift * 0.5, 2.6, 0xe0c8a8);
  s.line(61, 38 + shift * 0.5, 64, 12 + shift, 0x4a2a1a, 2.4);
  s.circle(64, 9 + shift, 4.2, 0xc02030);
  s.circle(64, 9 + shift, 2, 0xffb0b8);
  s.ellipse(18, 38, 6, 4.2, 0x5a2478);
  // đầu lão: sọ hói, tóc mai trắng, râu dài, mắt đỏ
  s.ellipse(36, 14 + shift * 0.5, 8.4, 8.8, 0xc8a47c);
  s.tri(28, 12, 24, 26, 31, 20, 0xf4f4f4);
  s.tri(44, 12, 48, 26, 41, 20, 0xf4f4f4);
  s.tri(29, 20, 36, 46 + shift, 43, 20, 0xf4f4f4);
  s.tri(32, 22, 36, 40 + shift, 40, 22, 0xd8d8e0);
  s.circle(39, 13 + shift * 0.5, 2.6, 0xff3a4a, 80);
  s.rect(38, 12.4 + shift * 0.5, 2.4, 1.6, 0xffe0e0);
  s.circle(33, 13 + shift * 0.5, 1.6, 0xff3a4a, 140);
  s.line(30, 8, 42, 8, 0x2a1030, 1.4);
  // ba đầu lâu quay quanh (ba thân xác bỏ lại)
  for (const [ox, oy] of [
    [10, 18],
    [60, 26],
    [14, 46],
  ]) {
    s.circle(ox, oy + shift * 0.5, 7, 0xc02030, 55);
    s.circle(ox, oy + shift * 0.5, 4.6, 0xfaf6ee);
    s.rect(ox - 2.6, oy + 3.2, 5.2, 2.6, 0xfaf6ee);
    s.rect(ox - 2.8, oy - 1.2 + shift * 0.5, 2, 2.2, 0x2a1030);
    s.rect(ox + 0.8, oy - 1.2 + shift * 0.5, 2, 2.2, 0x2a1030);
  }
  return s;
}

/** Dải cong thon dần: nối các điểm `pts` bằng vòng tròn có bán kính nội suy theo `ws` (đường kính tại từng điểm). Dùng cho thân / đuôi / cổ rắn rồng. */
function ribbon(s, pts, ws, hex, a = 255) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      s.circle(
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        (ws[i - 1] + (ws[i] - ws[i - 1]) * t) / 2,
        hex,
        a,
      );
    }
  }
}

/**
 * Giao tộc của Triều Khư (#1663 lát 7-A1; B vẽ gói riêng `atlas:luyen_hu`): rắn rồng nước lạnh, đầu quay sang PHẢI như các quái khác. Ba dạng:
 * `whelp` Hàn Giao Ấu (r14, nhỏ, sắc xanh giao phủ sương), `stalker` Huyền Băng Giao (r16, dài, vảy xanh huyền, gai băng sáng, vệt sương trắng dưới thân),
 * `guard` Hàn Giao Hộ Vệ (r22, dày, giáp tấm mòn, sừng gãy, vết sẹo, rêu biển bám). Cỡ khung theo bán kính va chạm (hình không to hơn vòng đánh nhiều); khung chừa 6-8 px bên PHẢI để tư thế lao (`atk-1`, kéo giãn 1,18 lần) không cắt cụt đầu.
 */
const GIAO = {
  han_giao_au: {
    w: 54,
    h: 44,
    kind: "whelp",
    body: 0x4a9cc4,
    belly: 0xd4eef7,
    outline: 0x123248,
    frost: 0xeafaff,
    horn: 0xf2fbff,
    eye: 0xffd86a,
    aura: 0x9fe0ff,
  },
  huyen_bang_giao: {
    w: 66,
    h: 50,
    kind: "stalker",
    body: 0x2e4f94,
    belly: 0x7ea6e0,
    outline: 0x0c1838,
    frost: 0xc4eaff,
    horn: 0xdff4ff,
    eye: 0xeaffff,
    aura: 0x6fb4ff,
  },
  han_giao_ho_ve: {
    w: 72,
    h: 56,
    kind: "guard",
    body: 0x3b5f8c,
    belly: 0x9db6cc,
    outline: 0x0f1c2e,
    frost: 0xb4d0e6,
    horn: 0xcdd6dc,
    eye: 0xffc860,
    aura: 0x6f90b8,
  },
};

function drawGiao(shift, p) {
  const s = new Surface(p.w, p.h);
  const hs = shift * 0.6; // đầu nhún nhẹ hơn thân
  if (p.kind === "whelp") {
    // Hàn Giao Ấu (54x44): giao non, thân cuộn chữ S sát đất, hai chân ngắn, sừng mầm, hơi lạnh trước miệng
    s.ellipse(24, 40, 16, 3, 0x000000, 60);
    s.circle(24, 24, 19, p.aura, 24);
    // chân ngắn (vẽ trước thân)
    s.line(28, 34, 30, 40, p.outline, 4);
    s.line(14, 36, 12, 40, p.outline, 4);
    s.line(28, 34, 30, 40, p.body, 2.4);
    s.line(14, 36, 12, 40, p.body, 2.4);
    s.tri(28, 41, 32, 41, 31, 38, p.horn);
    s.tri(10, 42, 14, 42, 13, 39, p.horn);
    const spine = [
      [5, 22 + shift],
      [6, 30],
      [13, 35],
      [22, 33],
      [29, 28],
      [33, 21 + hs],
    ];
    const ws = [1.6, 4.4, 8, 9.4, 7.6, 6];
    ribbon(
      s,
      spine,
      ws.map((w) => w + 2.4),
      p.outline,
    );
    ribbon(s, spine, ws, p.body);
    ribbon(
      s,
      spine.map(([x, y]) => [x, y + 2]),
      ws.map((w) => w * 0.4),
      p.belly,
      230,
    );
    // mũi đuôi băng
    s.tri(2, 22 + shift, 5, 14 + shift, 8, 22 + shift, p.frost);
    // gai băng dọc lưng + vảy sáng
    for (let i = 1; i < spine.length - 1; i++) {
      const [x, y] = spine[i];
      const top = y - ws[i] / 2;
      s.tri(x - 2, top + 1, x, top - 4, x + 2, top + 1, p.frost);
      s.circle(x + 1, y - 1, 1, p.frost, 130);
    }
    // đầu: sọ + mõm + mắt + răng + sừng mầm
    s.ellipse(37, 15 + hs, 8.6, 6.8, p.outline);
    s.ellipse(37, 15 + hs, 7.4, 5.6, p.body);
    s.ellipse(42, 17 + hs, 4.2, 3, p.body);
    s.ellipse(40, 18.6 + hs, 6, 1.6, p.belly);
    s.tri(34, 11 + hs, 31, 4 + hs, 38, 9 + hs, p.horn);
    s.tri(38, 9 + hs, 38, 3 + hs, 42, 10 + hs, p.horn);
    s.circle(39, 13.4 + hs, 2.6, p.aura, 120);
    s.circle(39, 13.4 + hs, 1.5, p.eye);
    s.set(39, 13 + hs, 0xffffff);
    s.tri(41, 19 + hs, 42, 22 + hs, 43, 19 + hs, 0xffffff);
    // hơi lạnh trước miệng
    s.circle(45, 20 + hs, 1.5, p.frost, 150);
    s.circle(43, 23 + hs, 1.1, p.frost, 120);
    return s;
  }
  if (p.kind === "stalker") {
    // Huyền Băng Giao (66x50): giao lớn bò thấp, thân ba nhịp sóng, gai băng cao sáng trắng, sừng pha lê, vệt sương dưới thân
    s.ellipse(27, 44, 23, 3.4, 0x000000, 60);
    s.ellipse(24, 43, 22, 2.6, p.frost, 70); // vệt sương trắng nơi nó bò qua
    s.circle(28, 26, 22, p.aura, 22);
    const spine = [
      [4, 33 + shift],
      [9, 40],
      [17, 41],
      [25, 37 - shift],
      [32, 38],
      [38, 32],
      [41, 24],
      [44, 18 + hs],
    ];
    const ws = [1.6, 5.4, 9.6, 11.6, 10.4, 9, 8, 7];
    ribbon(
      s,
      spine,
      ws.map((w) => w + 2.6),
      p.outline,
    );
    ribbon(s, spine, ws, p.body);
    ribbon(
      s,
      spine.map(([x, y]) => [x, y + 2.4]),
      ws.map((w) => w * 0.36),
      p.belly,
      235,
    );
    // vảy lam sáng
    for (let i = 2; i < spine.length - 1; i++) {
      const [x, y] = spine[i];
      s.circle(x - 1, y - 1, 1.5, 0x4a76c4);
      s.circle(x + 2, y + 1, 1.1, 0x4a76c4, 200);
    }
    // tinh thể băng dọc lưng (cao dần về cổ) + mũi đuôi nhọn như cột băng
    s.tri(1, 33 + shift, 6, 22 + shift, 8, 33 + shift, p.frost);
    for (let i = 2; i < spine.length - 1; i++) {
      const [x, y] = spine[i];
      const top = y - ws[i] / 2;
      const h = 5 + (i % 2) * 3;
      s.tri(x - 3, top + 1, x - 0.5, top - h, x + 3, top + 1, p.frost);
      s.tri(x - 1, top + 1, x - 0.5, top - h + 3, x + 1.6, top + 1, 0xffffff, 190);
    }
    // đầu: nón dài, sừng pha lê cong ra sau, mắt trắng sáng, hàm có nanh băng
    s.ellipse(47, 14 + hs, 8.8, 6.6, p.outline);
    s.ellipse(47, 14 + hs, 7.6, 5.4, p.body);
    s.ellipse(51, 16 + hs, 4.8, 3.2, p.body);
    s.ellipse(49, 17.6 + hs, 6, 1.5, p.belly);
    s.tri(43, 10 + hs, 36, 2 + hs, 46, 8 + hs, p.horn);
    s.tri(47, 8 + hs, 43, 0 + hs + 1, 52, 9 + hs, p.horn);
    s.circle(48.6, 12.6 + hs, 3, p.aura, 130);
    s.circle(48.6, 12.6 + hs, 1.7, p.eye);
    s.tri(50, 18 + hs, 51, 22 + hs, 52.4, 18 + hs, 0xffffff);
    s.tri(46, 18 + hs, 47, 21 + hs, 48.2, 18 + hs, 0xffffff);
    // hơi băng trước miệng
    s.circle(54, 18 + hs, 1.2, p.frost, 140);
    return s;
  }
  // Hàn Giao Hộ Vệ (72x56): giao giáp dày, bốn chân trụ, tấm giáp mòn rêu dọc lưng, vai gai xương, một sừng gãy, sẹo ngang mặt
  s.ellipse(32, 52, 26, 3.8, 0x000000, 70);
  s.circle(32, 30, 28, p.aura, 22);
  // đuôi dày cụt gai xương
  const tail = [
    [11, 38],
    [6, 42],
    [4, 47 + shift],
  ];
  ribbon(s, tail, [11, 7, 3], p.outline);
  ribbon(s, tail, [9, 5, 1.6], p.body);
  s.tri(3, 49 + shift, 1, 54, 7, 51 + shift, p.horn);
  // bốn chân trụ
  for (const [lx, ly, d] of [
    [17, 44, -shift],
    [24, 46, shift],
    [40, 45, shift],
    [47, 44, -shift],
  ]) {
    s.rect(lx - 3, ly + d * 0.5, 7, 7, p.outline);
    s.rect(lx - 2, ly + d * 0.5, 5, 6, p.body);
    s.rect(lx - 3, ly + 5 + d * 0.5, 8, 2, p.horn);
  }
  // thân
  s.ellipse(29, 35, 23.5, 15, p.outline);
  s.ellipse(29, 35, 22, 13.6, p.body);
  s.ellipse(31, 40, 16, 6.4, p.belly, 200);
  // tấm giáp dọc lưng (viền sáng, rêu ở mép)
  for (let i = 0; i < 6; i++) {
    const x = 12 + i * 7;
    const y = 26 + Math.abs(i - 2.5) * 1.6;
    s.ellipse(x, y, 4.6, 3.2, p.outline);
    s.ellipse(x, y, 3.8, 2.6, p.frost);
    if (i % 2 === 0) s.circle(x - 2, y + 1.6, 1.1, 0x4f8a68, 220);
  }
  // vai gai xương
  for (const [sx, sy] of [
    [38, 24],
    [47, 27],
  ]) {
    s.tri(sx - 3, sy + 2, sx, sy - 8, sx + 3, sy + 2, p.horn);
    s.tri(sx - 1, sy + 2, sx + 0.5, sy - 4, sx + 2, sy + 2, 0xffffff, 160);
  }
  // cổ dày + đầu nặng
  const neck = [
    [40, 30],
    [46, 24 + hs],
    [50, 20 + hs],
  ];
  ribbon(s, neck, [13, 10.4, 9.6], p.outline);
  ribbon(s, neck, [11, 8.2, 7.4], p.body);
  s.ellipse(52, 18 + hs, 9.4, 8, p.outline);
  s.ellipse(52, 18 + hs, 8.2, 6.8, p.body);
  s.ellipse(57, 21 + hs, 5, 4, p.body);
  s.ellipse(55, 23.4 + hs, 7, 2.4, p.belly);
  // một sừng nguyên, một sừng gãy
  s.tri(46, 13 + hs, 42, 3 + hs, 51, 11 + hs, p.horn);
  s.tri(52, 11 + hs, 52, 6 + hs, 56, 11 + hs, p.horn);
  s.rect(52, 5 + hs, 4, 1.4, p.outline);
  // mắt vàng, sẹo ngang mặt, nanh
  s.circle(54, 15.6 + hs, 3, p.aura, 120);
  s.circle(54, 15.6 + hs, 1.8, p.eye);
  s.line(48, 12 + hs, 57, 19 + hs, p.frost, 1);
  s.tri(54, 24 + hs, 55.4, 27.6 + hs, 57, 24 + hs, 0xffffff);
  s.tri(58, 24 + hs, 59.2, 27 + hs, 60.6, 24 + hs, 0xffffff);
  // hơi lạnh trước miệng
  s.circle(61, 22 + hs, 1.4, p.frost, 140);
  return s;
}

/**
 * Hồn nước của Triều Khư (#1663 lát 7-A1; B vẽ gói riêng `atlas:luyen_hu`): ba loài hệ âm chết đuối trên bãi triều, đầu / mặt quay sang PHẢI. Ba dạng:
 * `wraith` Nịch Hồn (r13, bóng người trắng bệch tím, tóc rong biển, tay dài với về trước, nửa thân dưới tan thành sóng),
 * `lantern` Hải U Linh (r13, bóng áo choàng sương cầm đèn ma tím dụ thuyền, tàn sáng trôi theo gió),
 * `bloat` Thủy Thi (r22, xác úng nước trương phềnh xanh xám, lưng còng, rong biển phủ vai, nước chảy ra miệng).
 * Khung chừa lề phải cho tư thế lao `atk-1` (xem `drawGiao`).
 */
const HAI_LINH = {
  nich_hon: {
    w: 50,
    h: 46,
    kind: "wraith",
    body: 0xddd5ec,
    shade: 0x9a90b8,
    outline: 0x2a2440,
    hair: 0x2f5a58,
    water: 0x7fb8d8,
    aura: 0xb8a8d8,
  },
  hai_u_linh: {
    w: 50,
    h: 46,
    kind: "lantern",
    body: 0x4a3f78,
    shade: 0x6a5ca8,
    outline: 0x1a1438,
    hair: 0x0e0a20,
    water: 0x2a3a78,
    aura: 0xb8a8ff,
  },
  thuy_thi: {
    w: 68,
    h: 58,
    kind: "bloat",
    body: 0x6f8f86,
    shade: 0x9db5a8,
    outline: 0x1a2e2c,
    hair: 0x2f6a4a,
    water: 0x7fc0e0,
    aura: 0x5f8f86,
  },
};

function drawHaiLinh(shift, p) {
  const s = new Surface(p.w, p.h);
  const hs = shift * 0.6;
  if (p.kind === "wraith") {
    // Nịch Hồn (50x46): hồn người chết đuối, trắng bệch ánh tím, tóc rong biển dài, hốc mắt rỗng, tay dài với về trước, chân tan thành sóng
    s.ellipse(22, 42, 17, 3, p.water, 120); // sóng nước dưới chân
    s.ellipse(22, 42, 11, 1.6, 0xffffff, 90);
    s.circle(23, 22, 19, p.aura, 26);
    // thân thon dần xuống (không có chân)
    const torso = [
      [15, 41],
      [18, 34],
      [22, 27 + shift * 0.5],
    ];
    const tw = [3, 9, 11];
    ribbon(
      s,
      torso,
      tw.map((w) => w + 2.4),
      p.outline,
    );
    ribbon(s, torso, tw, p.body);
    s.ellipse(16, 39 + shift * 0.5, 5, 2.6, p.shade, 170); // vạt thân mờ vào sóng
    // tay sau buông xuống
    ribbon(
      s,
      [
        [19, 28],
        [14, 33],
        [11, 39],
      ],
      [3.4, 3, 2.2],
      p.shade,
    );
    // tay trước dài với về trước, năm ngón xoè
    const arm = [
      [25, 27],
      [32, 29 + shift],
      [38, 31 + shift * 0.5],
    ];
    ribbon(s, arm, [5, 3.8, 3], p.outline);
    ribbon(s, arm, [3.6, 2.6, 2], p.body);
    for (const dy of [-3, -1.2, 0.8, 2.6])
      s.line(38, 31 + shift * 0.5, 42, 31 + shift * 0.5 + dy, p.body, 1);
    // tóc rong biển xoã sau gáy
    for (const [pts, ws] of [
      [
        [
          [22, 11],
          [16, 14],
          [13, 22],
          [14, 30],
        ],
        [3.4, 3.2, 2.4, 1],
      ],
      [
        [
          [23, 9],
          [19, 8],
          [11, 12],
          [8, 21],
        ],
        [3, 2.8, 2.2, 1],
      ],
    ])
      ribbon(
        s,
        pts.map(([x, y], i) => [x, y + (i > 1 ? shift * 0.5 : 0)]),
        ws,
        p.hair,
      );
    // đầu + hốc mắt rỗng (tím nhạt bên trong) + miệng há
    s.circle(27, 15 + hs, 7.6, p.outline);
    s.circle(27, 15 + hs, 6.4, p.body);
    s.ellipse(29.6, 14 + hs, 1.8, 2.5, 0x1c1630);
    s.ellipse(33.4, 15 + hs, 1.4, 2.1, 0x1c1630);
    s.circle(29.8, 14.4 + hs, 0.8, 0x8a7ae0);
    s.circle(33.4, 15.2 + hs, 0.7, 0x8a7ae0);
    s.ellipse(31.4, 20.4 + hs, 2.2, 3, 0x1c1630);
    // nước nhỏ giọt từ tay
    s.circle(37, 36, 1.1, p.water, 200);
    s.circle(35, 40, 0.9, p.water, 170);
    return s;
  }
  if (p.kind === "lantern") {
    // Hải U Linh (50x46): bóng áo choàng sương không chân, mũ trùm rỗng, một tay giơ cao đèn ma tím; tàn sáng trôi theo gió
    s.ellipse(22, 42, 16, 2.6, p.water, 150);
    s.circle(24, 22, 21, p.aura, 28);
    // áo choàng rách (tam giác, mép dưới răng cưa) rồi lớp sáng hơn
    s.tri(21, 14, 8, 42, 34, 42, p.outline);
    s.tri(21, 16, 10, 41, 32, 41, p.body);
    s.tri(22, 20, 13, 40, 30, 40, p.shade, 200);
    for (let i = 0; i < 5; i++) {
      const x = 9 + i * 5;
      s.tri(x, 40, x + 2.6, 45 - (i % 2) * 2 + shift * 0.5, x + 5, 40, p.body, 220);
    }
    // mũ trùm + mặt tối + hai mắt trắng tím
    s.ellipse(22, 13 + hs, 8.4, 9, p.outline);
    s.ellipse(22, 13 + hs, 7.2, 7.8, p.body);
    s.tri(17, 8 + hs, 22, 1 + hs, 27, 8 + hs, p.body);
    s.ellipse(24.4, 14 + hs, 4.8, 5.6, p.hair);
    s.circle(23.4, 13.2 + hs, 1.1, 0xe8e0ff);
    s.circle(27, 13.6 + hs, 1.1, 0xe8e0ff);
    // tay giơ đèn: cán cong + đèn có quầng
    s.line(26, 24, 33, 21 + shift, p.outline, 3);
    s.line(26, 24, 33, 21 + shift, p.body, 1.8);
    s.line(34, 21 + shift, 36, 15 + shift, 0x8a7a60, 1.2); // móc treo
    s.circle(37, 28 + shift, 9, p.aura, 60); // quầng sáng
    s.ellipse(37, 28 + shift, 4.6, 5.8, 0x3a2f68);
    s.ellipse(37, 28 + shift, 3.6, 4.8, 0xd8ccff);
    s.circle(37, 28 + shift, 2, 0xffffff);
    s.rect(34.6, 21.4 + shift, 5, 1.6, 0x8a7a60);
    // tàn sáng
    s.circle(43, 22 + shift, 1.1, 0xd8ccff, 170);
    s.circle(42, 34, 1, 0xd8ccff, 150);
    s.circle(40, 38 - shift, 0.8, 0xd8ccff, 130);
    return s;
  }
  // Thủy Thi (68x58): xác chết đuối trương phềnh, xanh xám, lưng còng, bụng chướng, hai tay nặng buông về trước, rong biển phủ vai, nước chảy từ miệng
  s.ellipse(34, 54, 24, 3.4, 0x000000, 70);
  s.ellipse(34, 54, 22, 2.4, p.water, 110); // vũng nước dưới chân
  s.circle(34, 30, 26, p.aura, 22);
  // hai chân ngắn úng nước
  for (const [lx, d] of [
    [24, shift],
    [40, -shift],
  ]) {
    s.rect(lx - 5, 44 + d * 0.5, 11, 9, p.outline);
    s.rect(lx - 4, 44 + d * 0.5, 9, 8, p.body);
    s.rect(lx - 5, 51 + d * 0.5, 11, 2, p.shade);
  }
  // thân: lưng còng + bụng chướng
  s.ellipse(27, 29, 13, 11.6, p.outline);
  s.ellipse(27, 29, 11.8, 10.4, p.body);
  s.ellipse(34, 38, 17.4, 12.6, p.outline);
  s.ellipse(34, 38, 16, 11.2, p.body);
  s.ellipse(37, 41, 11, 7.6, p.shade, 220);
  for (const [bx, by] of [
    [29, 36],
    [40, 44],
    [33, 46],
  ])
    s.circle(bx, by, 1.8, p.body, 200); // vết trương
  // mảnh áo rách quanh hông
  s.rect(22, 46, 24, 5, 0x3a4a5a);
  s.tri(24, 51, 27, 56, 30, 51, 0x3a4a5a);
  s.tri(34, 51, 37, 55, 40, 51, 0x3a4a5a);
  // tay sau buông xuống, tay trước nặng nề thả về trước (năm ngón)
  ribbon(
    s,
    [
      [23, 31],
      [17, 40],
      [15, 48],
    ],
    [9, 8, 7],
    p.outline,
  );
  ribbon(
    s,
    [
      [23, 31],
      [17, 40],
      [15, 48],
    ],
    [7, 6, 5],
    p.body,
  );
  const arm = [
    [40, 31],
    [48, 38],
    [53, 45 + shift],
  ];
  ribbon(s, arm, [10, 8.4, 7], p.outline);
  ribbon(s, arm, [8, 6.4, 5], p.body);
  for (const dx of [-2.4, -0.8, 0.8, 2.4])
    s.line(53 + dx, 47 + shift, 54 + dx * 1.4, 52 + shift, p.shade, 1.6);
  // rong biển phủ vai + rủ xuống
  for (const [pts, ws] of [
    [
      [
        [26, 20],
        [22, 26],
        [21, 34],
      ],
      [4, 4, 1.6],
    ],
    [
      [
        [34, 22],
        [31, 30],
        [32, 38],
      ],
      [4, 3.6, 1.4],
    ],
    [
      [
        [42, 26],
        [45, 32],
        [44, 38],
      ],
      [3.4, 3, 1.2],
    ],
  ])
    ribbon(
      s,
      pts.map(([x, y], i) => [x, y + (i > 0 ? shift * 0.4 : 0)]),
      ws,
      p.hair,
    );
  // đầu trương: mắt đục, miệng há, nước chảy
  s.ellipse(44, 19 + hs, 9.6, 8.6, p.outline);
  s.ellipse(44, 19 + hs, 8.4, 7.4, p.body);
  s.ellipse(41, 13 + hs, 5, 2.4, p.hair); // tóc rong dính trán
  s.circle(47, 17 + hs, 2.8, 0xe8f0e0);
  s.circle(47.6, 17.2 + hs, 1.2, 0x2a3a38);
  s.circle(41, 19 + hs, 1.8, 0xe8f0e0, 200);
  s.ellipse(49, 24 + hs, 3.2, 2.8, 0x14201e);
  s.line(49, 26 + hs, 49, 34, p.water, 1.6, 170);
  s.circle(49, 36, 1.2, p.water, 150);
  s.circle(51, 41, 1, p.water, 130);
  return s;
}

/**
 * Ba TRÙM Giao của Triều Khư (#1663 lát 7-A2; B vẽ gói riêng `atlas:luyen_hu`): giao long cuộn thấp, cổ vươn lên đầu quay sang PHẢI. MỘT dáng chung (hệ toạ độ 108x90 nhân hệ số `k`, như `drawWolfLord`; khung rộng hơn 2-4 px để chừa lề lao),
 * mỗi trùm một bảng màu + chi tiết riêng: `emperor` Giao Hoàng (r36, trùm chương 7, xanh biển sâu, mão năm sừng, vảy cổ xám đá giữa ngực), `bloodking` Long Huyết Giao Vương (r32, đỏ thẫm long huyết,
 * gân máu, mắt đỏ, giọt máu rơi), `ancient` Trầm Uyên Lão Giao (r30, xám xanh vực sâu, râu trắng dài, sừng gãy, hà biển bám, sẹo ngang mắt). Khung chừa lề phải cho tư thế lao `atk-1` (xem `drawGiao`).
 */
const GIAO_LORDS = {
  giao_hoang: {
    w: 112,
    h: 94,
    k: 1,
    kind: "emperor",
    body: 0x1f4aa8,
    scale: 0x3f7ae8,
    belly: 0x8fb8f0,
    outline: 0x0a1a48,
    horn: 0xeaf6ff,
    fin: 0xbfe6ff,
    whisker: 0x6fc3e6,
    eye: 0xffe08a,
    aura: 0x2b5fd9,
  },
  long_huyet_giao_vuong: {
    w: 94,
    h: 82,
    k: 0.85,
    kind: "bloodking",
    body: 0x7a2a4e,
    scale: 0xc04a6a,
    belly: 0xe8a0b0,
    outline: 0x2a0a18,
    horn: 0xf2e8d8,
    fin: 0xff7a96,
    whisker: 0xff9ab0,
    eye: 0xff4a4a,
    aura: 0xc04a6a,
  },
  tram_uyen_lao_giao: {
    w: 86,
    h: 76,
    k: 0.78,
    kind: "ancient",
    body: 0x5f7f8f,
    scale: 0x7f9fb0,
    belly: 0xa8bcc4,
    outline: 0x14222a,
    horn: 0xc8d0d4,
    fin: 0x9fb8c4,
    whisker: 0xe8eef0,
    eye: 0xdfefff,
    aura: 0x5f7f8f,
  },
};

function drawGiaoLord(shift, p) {
  // Vẽ vào bề mặt thấp hơn 4 px rồi dán xuống dưới cùng: chừa 4 px phía trên cho mũi sừng (không chạm rìa khung)
  const pad = 4;
  const s = new Surface(p.w, p.h - pad);
  const k = p.k;
  const hs = shift * 0.6;
  // Toạ độ thiết kế (108x90) -> toạ độ khung: nhân `k`
  const P = ([x, y]) => [x * k, y * k];
  s.ellipse(48 * k, 84 * k, 40 * k, 5 * k, 0x000000, 80);
  s.circle(48 * k, 46 * k, 44 * k, p.aura, 22);
  // thân: ba nhịp sóng sát đất rồi cổ vươn lên bên phải; đuôi nhọn ở bên trái
  const spine = [
    [5, 66 + shift],
    [10, 74],
    [22, 76],
    [35, 71 - shift],
    [46, 63],
    [54, 69],
    [63, 71 + shift],
    [72, 62],
    [74, 50],
    [70, 37],
    [72, 26],
    [79, 20 + hs],
  ].map(P);
  const ws = [3, 10, 16, 20, 20, 19, 20, 18, 16, 14, 13, 12].map((w) => w * k);
  ribbon(
    s,
    spine,
    ws.map((w) => w + 2.6),
    p.outline,
  );
  ribbon(s, spine, ws, p.body);
  ribbon(
    s,
    spine.map(([x, y], i) => [x, y + ws[i] * 0.24]),
    ws.map((w) => w * 0.34),
    p.belly,
    235,
  );
  // vảy sáng rải theo thân
  for (let i = 2; i < spine.length - 2; i++) {
    const [x, y] = spine[i];
    s.circle(x - 2 * k, y - 3 * k, 1.8 * k, p.scale);
    s.circle(x + 3 * k, y + 1 * k, 1.3 * k, p.scale, 210);
  }
  if (p.kind === "bloodking") {
    // gân máu đỏ chạy dọc thân
    for (let i = 2; i < spine.length - 3; i++) {
      const [x, y] = spine[i];
      const [x2, y2] = spine[i + 1];
      s.line(x, y - 2 * k, x2, y2 - 2 * k, 0xff3a5a, 1, 200);
    }
  }
  if (p.kind === "ancient") {
    // hà biển / rêu bám dọc lưng, vài vảy bong
    for (const [x, y] of [
      [30, 62],
      [47, 55],
      [60, 60],
      [66, 52],
      [38, 66],
    ])
      s.circle(x * k, y * k, 2.1 * k, 0x5a7a5a, 230);
    s.circle(33 * k, 61 * k, 1.1 * k, 0xc8d8c0);
    s.circle(63 * k, 59 * k, 1.1 * k, 0xc8d8c0);
  }
  // vây lưng: tam giác cao dần về cổ
  for (let i = 2; i < spine.length - 1; i++) {
    const [x, y] = spine[i];
    const top = y - ws[i] / 2;
    const h = (6 + i * 0.9 + (i % 2) * 3) * k;
    s.tri(x - 3.6 * k, top + 1.5 * k, x - 0.5 * k, top - h, x + 3.6 * k, top + 1.5 * k, p.fin);
    s.tri(
      x - 1.4 * k,
      top + 1.5 * k,
      x - 0.5 * k,
      top - h * 0.55,
      x + 1.8 * k,
      top + 1.5 * k,
      0xffffff,
      150,
    );
  }
  // mũi đuôi: chùm vây
  s.tri(1 * k, 66 * k + shift, 5 * k, 52 * k + shift, 9 * k, 64 * k + shift, p.fin);
  s.tri(5 * k, 70 * k, 0 + 2 * k, 56 * k + shift, 12 * k, 68 * k, p.fin, 190);
  if (p.kind === "emperor") {
    // vảy cổ xám đá giữa ngực (móc truyện: vảy của tổ tiên rồng)
    s.ellipse(76 * k, 43 * k, 4.6 * k, 6 * k, 0x6a7076);
    s.ellipse(76 * k, 43 * k, 3.4 * k, 4.6 * k, 0x9aa0a8);
    s.circle(75 * k, 41 * k, 1.1 * k, 0xd0d6dc);
  }
  // đầu (to hơn thân một chút cho đọc được ở màn hình nhỏ): sọ + mõm + hàm, mắt, mũi, nanh
  const hz = p.kind === "emperor" ? 1.3 : 1.2;
  const [hx, hy] = P([78, 19]);
  const u = k * hz; // đơn vị của đầu
  s.ellipse(hx, hy + hs, 10.6 * u + 1.2, 8.2 * u + 1.2, p.outline);
  s.ellipse(hx, hy + hs, 10.6 * u, 8.2 * u, p.body);
  s.ellipse(hx + 6 * u, hy + 3 * u + hs, 5.8 * u + 1.1, 4.2 * u + 1.1, p.outline);
  s.ellipse(hx + 6 * u, hy + 3 * u + hs, 5.8 * u, 4.2 * u, p.body);
  s.ellipse(hx + 4 * u, hy + 6 * u + hs, 7.4 * u, 2 * u, p.belly);
  s.circle(hx + 2 * u, hy - 2.6 * u + hs, 4 * u, p.aura, 130);
  s.circle(hx + 2 * u, hy - 2.6 * u + hs, 2.4 * u, p.eye);
  s.set(hx + 2.6 * u, hy - 3.2 * u + hs, 0xffffff);
  if (p.kind === "ancient") {
    s.circle(hx + 2 * u, hy - 2.6 * u + hs, 1.3 * u, 0xb0c4cc); // mắt đục
    s.line(hx - 4 * u, hy - 7 * u + hs, hx + 7 * u, hy + 2 * u + hs, 0xe8eef0, 1); // sẹo ngang mắt
  }
  s.circle(hx + 9 * u, hy + 1.2 * u + hs, 0.9 * u, p.outline); // lỗ mũi
  for (const dx of [4.4, 7.6])
    s.tri(
      hx + dx * u,
      hy + 6.4 * u + hs,
      hx + (dx + 1.2) * u,
      hy + 10.4 * u + hs,
      hx + (dx + 2.4) * u,
      hy + 6.4 * u + hs,
      0xffffff,
    );
  // sừng: mão năm sừng toả ra sau (Giao Hoàng), ba sừng xương (Long Huyết), hai sừng một gãy (Trầm Uyên); [vị trí gốc, độ dài, độ ngả ra sau]
  const horns =
    p.kind === "emperor"
      ? [
          [-9, 11, 9],
          [-4.5, 15, 6],
          [0, 18, 3],
          [4.5, 14, 1],
          [8.5, 9, -1.5],
        ]
      : p.kind === "bloodking"
        ? [
            [-7, 13, 8],
            [-1, 17, 4],
            [5, 12, 0],
          ]
        : [
            [-6, 15, 7],
            [3, 6, 0],
          ];
  for (const [dx, len, back] of horns) {
    const bx = hx + dx * u;
    const by = hy - 6.8 * u + hs;
    s.tri(
      bx - 2.6 * u,
      by + 1.6 * u,
      bx - back * u,
      by - len * u,
      bx + 2.6 * u,
      by + 1.6 * u,
      p.horn,
    );
  }
  if (p.kind === "ancient") {
    // râu trắng dài rủ từ cằm xuống (không che mặt)
    for (const [dx, dy] of [
      [0, 0],
      [3, 3],
      [-3, 2],
    ])
      ribbon(
        s,
        [
          [hx + (3 + dx * 0.4) * u, hy + 7 * u + hs],
          [hx + (1 + dx) * u, hy + 13 * u + hs + dy],
          [hx + (-2 + dx) * u, hy + 20 * u + hs],
          [hx + (-4 + dx) * u, hy + 27 * u + hs + (dy % 2) * shift],
        ],
        [2.4, 2.1, 1.6, 0.9],
        p.whisker,
      );
  } else {
    // râu: hai dải mảnh bay ra sau (về phía trái) từ mõm
    for (const [i, dy] of [0, 5].entries())
      ribbon(
        s,
        [
          [hx + 9 * u, hy + 3 * u + hs],
          [hx + 2 * u, hy + (6 + dy) * u + hs],
          [hx - 9 * u, hy + (8 + dy * 1.4) * u + hs + (i % 2) * shift],
          [hx - 17 * u, hy + (13 + dy * 1.8) * u + hs],
        ],
        [1.5, 1.4, 1.1, 0.8],
        p.whisker,
      );
  }
  if (p.kind === "bloodking") {
    // giọt máu rơi từ hàm
    s.circle(hx + 9 * u, hy + 14 * u, 1.2 * k, 0xff3a5a, 200);
    s.circle(hx + 7 * u, hy + 20 * u, 1 * k, 0xff3a5a, 160);
  }
  const out = new Surface(p.w, p.h);
  out.blit(s, 0, pad);
  return out;
}

/**
 * Hạt tộc của U Hồn Điện (chương 8, #1663 lát 8-A; B vẽ gói riêng `atlas:hop_the`): bò cạp sa mạc, đầu / càng quay sang PHẢI, đuôi cong vươn lên rồi gập về trước. MỘT dáng chung (hệ toạ độ 88x68 trong khung 96x68 nhân
 * hệ số `k`, như `drawWolfLord` / `drawGiaoLord`), mỗi loài một bảng màu + đặc điểm riêng (`feature`): `sand` Sa Hạt (nhỏ, cát vàng), `armor` Thiết Giáp Hạt (giáp tấm sắt gỉ, càng to),
 * `mask` Mê Hạt Vệ (mặt nạ xương trắng như người gác mộ), `blood` Huyết Vĩ Hạt (đuôi đỏ sậm, khói xanh), `nine` Cửu Tiết Hạt (đuôi chín đốt, bụi cát cuộn), `venom` Thiên Độc Hạt (cát tím quanh miệng),
 * `king` Tử Sa Hạt Vương (trùm nhỏ, tím đen, tám chân bám cột đá), `lord` Hạt Hoàng Thủ Lăng (trùm chương 8, vàng đen, mão gai, quan tài đá phía sau). Khung chừa 4 px đỉnh và lề phải cho tư thế lao (xem `drawGiao`).
 */
const HAT_TOC = {
  sa_hat: {
    k: 0.72,
    feature: "sand",
    shell: 0xc9a05a,
    plate: 0xe0bd78,
    belly: 0xf0dca8,
    outline: 0x4a3418,
    claw: 0xd8b070,
    sting: 0x7a4a24,
    eye: 0x2a1a10,
    aura: 0xe0bd78,
  },
  thiet_giap_hat: {
    k: 1.0,
    feature: "armor",
    shell: 0x5a5f6a,
    plate: 0x8a8f9a,
    belly: 0xb4a07a,
    outline: 0x1a1c22,
    claw: 0x707682,
    sting: 0xa8483a,
    eye: 0xffb040,
    aura: 0x8a8f9a,
  },
  me_hat_ve: {
    k: 0.76,
    feature: "mask",
    shell: 0x8a6a4a,
    plate: 0xb08a62,
    belly: 0xd8c4a0,
    outline: 0x2e2012,
    claw: 0xa07a52,
    sting: 0x4a3a2a,
    eye: 0xd8e0ff,
    aura: 0xb08a62,
  },
  huyet_vi_hat: {
    k: 0.86,
    feature: "blood",
    shell: 0x7a5a3a,
    plate: 0xa07a50,
    belly: 0xd0b088,
    outline: 0x2a1a0e,
    claw: 0x946c46,
    sting: 0xb02a3a,
    eye: 0xff5a4a,
    aura: 0xa02a3a,
  },
  cuu_tiet_hat: {
    k: 1.1,
    feature: "nine",
    shell: 0x9a7a3a,
    plate: 0xc8a050,
    belly: 0xe8d098,
    outline: 0x3a2a10,
    claw: 0xb89046,
    sting: 0x6a3a1a,
    eye: 0xffe070,
    aura: 0xc8a050,
  },
  thien_doc_hat: {
    k: 0.92,
    feature: "venom",
    shell: 0x5a4a6a,
    plate: 0x8a74a4,
    belly: 0xc0b0d4,
    outline: 0x1e1428,
    claw: 0x76628c,
    sting: 0xb060e0,
    eye: 0xe0a0ff,
    aura: 0x9a6ad0,
  },
  tu_sa_hat_vuong: {
    k: 1.3,
    feature: "king",
    shell: 0x3a2a4a,
    plate: 0x6a4a8a,
    belly: 0x9a80b4,
    outline: 0x120a1a,
    claw: 0x4e3868,
    sting: 0xc060ff,
    eye: 0xd890ff,
    aura: 0x7a4aaa,
  },
  hat_hoang_thu_lang: {
    k: 1.55,
    feature: "lord",
    shell: 0x4a3418,
    plate: 0xc8a030,
    belly: 0xe8d088,
    outline: 0x140c04,
    claw: 0x6a4a1c,
    sting: 0xe0b020,
    eye: 0xffd24a,
    aura: 0xc8a030,
  },
};
/**
 * Khung (rộng x cao) của một loài Hạt tộc: hệ số `k` nhân khung thiết kế 96x68, làm tròn. Hình vẽ trong hệ toạ độ 88x68 (càng vươn tới x = 83), nên rộng thêm 8 đơn vị bên phải
 * để tư thế lao `atk-1` (kéo giãn 1,18 lần + lệch 6 % chiều rộng, `drawMonsterPose`) KHÔNG cắt cụt càng (test `atlas-hoa-than.test.ts` canh: mép phải sau khi lao <= w - 1).
 */
const hatFrame = (p) => [Math.round(96 * p.k), Math.round(68 * p.k)];

function drawHat(shift, p) {
  const k = p.k;
  const [W, H] = hatFrame(p);
  const pad = Math.max(3, Math.round(4 * k));
  const s = new Surface(W, H - pad);
  const hs = shift * 0.6;
  const X = (x) => x * k;
  const Y = (y) => y * k;
  const R = (r) => Math.max(0.6, r * k);
  const ob = (pts, ws, hex, a = 255) =>
    ribbon(
      s,
      pts.map(([x, y]) => [X(x), Y(y)]),
      ws.map((w) => Math.max(1, w * k)),
      hex,
      a,
    );
  const outline = (pts, ws) =>
    ob(
      pts,
      ws.map((w) => w + 2.4 / k),
      p.outline,
    );
  s.ellipse(X(40), Y(60), R(34), R(4.6), 0x000000, 80);
  s.circle(X(40), Y(36), R(34), p.aura, 22);
  if (p.feature === "lord") {
    // quan tài đá phía sau (mốc truyện: nằm cạnh quan tài đá, ba nghìn năm chưa rời chỗ)
    s.rect(X(2), Y(34), R(34), R(24), 0x4a4a52);
    s.rect(X(2), Y(34), R(34), R(5), 0x6a6a74);
    s.rect(X(6), Y(40), R(26), R(2), 0x2a2a32);
    s.rect(X(10), Y(46), R(18), R(2), 0x2a2a32);
  }
  if (p.feature === "king") {
    // tám chân bám tám cột đá: hai cột đá sau lưng
    for (const cx of [10, 66]) {
      s.rect(X(cx), Y(18), R(7), R(40), 0x504a5c);
      s.rect(X(cx), Y(18), R(7), R(4), 0x7a748a);
    }
  }
  // tám chân (bốn bên hiện rõ: vẽ bốn đôi, so le theo nhịp bước)
  const legs = p.feature === "king" || p.feature === "lord" ? 4 : 4;
  for (let i = 0; i < legs; i++) {
    const bx = 26 + i * 8.4;
    const dy = i % 2 ? shift : -shift;
    ob(
      [
        [bx, 44],
        [bx - 5, 52 + dy * 0.5],
        [bx - 9, 59],
      ],
      [4.2, 3.4, 2.4],
      p.outline,
    );
    ob(
      [
        [bx, 44],
        [bx - 5, 52 + dy * 0.5],
        [bx - 9, 59],
      ],
      [2.6, 2, 1.2],
      p.shell,
    );
  }
  // đuôi (metasoma): từ đuôi thân vươn lên rồi gập về trước, mỗi đốt một vòng; Cửu Tiết chín đốt
  const nSeg = p.feature === "nine" ? 9 : 6;
  const tail = [];
  for (let i = 0; i <= nSeg; i++) {
    const a = (i / nSeg) * Math.PI * 0.82; // góc quét: từ phía sau thân, lên cao, rồi gập về phía trước
    const cx = 20;
    const cy = 22;
    tail.push([
      cx - Math.cos(a) * 15 + 2,
      cy + 14 - Math.sin(a) * 26 + (i > nSeg - 3 ? shift * 0.5 : 0),
    ]);
  }
  const tw = tail.map((_, i) => 8.2 - (i / nSeg) * 3.6);
  outline(tail, tw);
  ob(tail, tw, p.shell);
  for (let i = 1; i < tail.length; i++) {
    const [x, y] = tail[i];
    s.circle(X(x - 1), Y(y - 1.6), R(1.2), p.plate, 230); // vảy / gờ đốt
  }
  // ngòi
  const [sx, sy] = tail[nSeg];
  s.circle(X(sx), Y(sy), R(5), p.outline);
  s.circle(X(sx), Y(sy), R(3.8), p.shell);
  s.tri(X(sx - 2.4), Y(sy + 2), X(sx + 1.2), Y(sy + 10), X(sx + 3.2), Y(sy + 1), p.sting);
  s.circle(X(sx + 1.2), Y(sy + 9), R(1.1), 0xffffff, 200);
  // thân (mesosoma): năm đốt bụng nối nhau + mai ngực
  for (let i = 0; i < 5; i++) {
    const cx = 18 + i * 6.4;
    s.ellipse(X(cx), Y(41 - (i > 2 ? 0 : 0.5)), R(5.2) + 1.2, R(8.2) + 1.2, p.outline);
  }
  for (let i = 0; i < 5; i++) {
    const cx = 18 + i * 6.4;
    s.ellipse(X(cx), Y(41), R(5.2), R(8.2), i % 2 ? p.plate : p.shell);
  }
  s.ellipse(X(36), Y(44), R(13), R(4.2), p.belly, 180);
  s.ellipse(X(50), Y(40), R(11) + 1.2, R(9.4) + 1.2, p.outline);
  s.ellipse(X(50), Y(40), R(11), R(9.4), p.shell);
  s.ellipse(X(52), Y(37), R(7.4), R(4.8), p.plate, 200);
  // đặc điểm riêng
  if (p.feature === "armor" || p.feature === "lord") {
    for (let i = 0; i < 5; i++) {
      const cx = 18 + i * 6.4;
      s.rect(X(cx - 3), Y(32), R(6), R(3), p.plate);
      s.set(X(cx), Y(33), 0xffffff);
    }
  }
  if (p.feature === "mask") {
    // mặt nạ xương trắng trên mai: hai hốc mắt + hàm
    s.ellipse(X(50), Y(37), R(5.4), R(4.8), 0xf0e8d8);
    s.ellipse(X(48.4), Y(36), R(1.4), R(1.8), p.outline);
    s.ellipse(X(52.2), Y(36), R(1.4), R(1.8), p.outline);
    s.rect(X(48), Y(40), R(5), R(1.2), p.outline);
  }
  if (p.feature === "blood") {
    s.ellipse(X(54), Y(37), R(2.6), R(1.8), 0xb02a3a, 200);
    for (const [dx, dy, r] of [
      [2, -6, 2.4],
      [6, -12, 3],
      [1, -17, 2],
    ])
      s.circle(X(sx + dx), Y(sy + dy + 4 + hs), R(r), 0x6ac090, 120);
  }
  if (p.feature === "venom") {
    for (const [dx, dy, r] of [
      [8, 1, 2.6],
      [12, 5, 2],
      [14, -2, 1.6],
    ])
      s.circle(X(58 + dx), Y(40 + dy), R(r), 0xb060e0, 150);
    s.circle(X(sx + 1.2), Y(sy + 13), R(1.2), 0xd890ff, 200);
  }
  if (p.feature === "nine") {
    s.ellipse(X(14), Y(58), R(20), R(2.6), p.plate, 90); // bụi cát cuộn dưới đuôi
    s.ellipse(X(30), Y(59), R(14), R(2), p.plate, 70);
  }
  if (p.feature === "king" || p.feature === "lord") {
    // mão gai trên mai
    const n = p.feature === "lord" ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const gx = 44 + i * (p.feature === "lord" ? 4.4 : 6);
      const gh = (p.feature === "lord" ? 11 : 9) - Math.abs(i - (n - 1) / 2) * 2.2;
      s.tri(X(gx - 2), Y(33), X(gx + 0.4 - i * 0.6), Y(33 - gh), X(gx + 2.4), Y(33), p.plate);
    }
  }
  // càng: cánh tay hai đốt + kìm mở (hai ngón)
  const arm = [
    [58, 42],
    [66, 40 + hs],
    [70, 36 + hs],
  ];
  ob(arm, [6, 5.4, 5], p.outline);
  ob(arm, [4, 3.6, 3.2], p.claw);
  const cxp = 70;
  const cyp = 36 + hs;
  s.ellipse(X(cxp + 2), Y(cyp - 1), R(5.2) + 1, R(4.6) + 1, p.outline);
  s.ellipse(X(cxp + 2), Y(cyp - 1), R(5.2), R(4.6), p.claw);
  s.tri(X(cxp + 4), Y(cyp - 5), X(cxp + 13), Y(cyp - 8), X(cxp + 8), Y(cyp - 1), p.outline);
  s.tri(X(cxp + 5), Y(cyp - 4), X(cxp + 11.4), Y(cyp - 6.6), X(cxp + 8), Y(cyp - 1.4), p.claw);
  s.tri(X(cxp + 4), Y(cyp + 3), X(cxp + 13), Y(cyp + 5), X(cxp + 8), Y(cyp - 1), p.outline);
  s.tri(X(cxp + 5), Y(cyp + 2.6), X(cxp + 11.4), Y(cyp + 4.2), X(cxp + 8), Y(cyp - 0.6), p.claw);
  // mắt
  s.circle(X(56), Y(35 + hs), R(2.6), p.aura, 120);
  s.circle(X(56), Y(35 + hs), R(1.5), p.eye);
  s.circle(X(52), Y(34.4 + hs), R(1.1), p.eye);
  const out = new Surface(W, H);
  out.blit(s, 0, pad);
  return out;
}

/**
 * Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1; B vẽ gói riêng `atlas:dai_thua`, #1701 / #1459): lính khôi lỗi và âm binh của liên quân Đoạn Thiên, dáng NGƯỜI đứng quay sang PHẢI.
 * Một hàm, nhiều dạng theo bảng `KHOI_BINH`: `ghost` (âm binh: thân dưới tan thành khói, mắt lửa) hoặc `golem` (khôi lỗi: chân đá / đồng, vết nứt, lõi sáng); `heavy` (giáp dày, vai to),
 * `colossus` (khôi lỗi thống lĩnh cao ba trượng, hai nắm đấm, lõi giữa ngực); mũ `helm`, vũ khí `weapon`, khiên `shield`, áo choàng `cape`. Cỡ khung theo bán kính va chạm (hình không to hơn
 * vòng đánh nhiều). Hình vẽ trong hệ toạ độ 68x84, càng vươn tới x ~ 56: khung chừa lề phải cho tư thế lao `atk-1` (kéo giãn 1,18 lần, lệch 6 % chiều rộng) không cắt cụt vũ khí.
 */
const KHOI_BINH = {
  am_binh: {
    k: 0.64,
    form: "ghost",
    helm: "kettle",
    weapon: "spear",
    body: 0x5f7f9a,
    plate: 0x93b4cc,
    dark: 0x2c3e50,
    outline: 0x131b26,
    glow: 0x7fe0ff,
    trim: 0x9a6a48,
    aura: 0x6fb8e8,
  },
  co_chien_khoi_binh: {
    k: 0.64,
    form: "golem",
    helm: "box",
    weapon: "sword",
    shield: true,
    body: 0x8a8f98,
    plate: 0xbcc2cc,
    dark: 0x4a4f58,
    outline: 0x1a1c22,
    glow: 0xffc24a,
    trim: 0xc89a4a,
    aura: 0xbcc2cc,
  },
  thiet_giap_am_binh: {
    k: 1.0,
    form: "ghost",
    heavy: true,
    helm: "closed",
    weapon: "greatsword",
    body: 0x4a5568,
    plate: 0x7d8da4,
    dark: 0x252c38,
    outline: 0x0f1319,
    glow: 0x6ad0ff,
    trim: 0x6a7a90,
    aura: 0x4f7aa8,
  },
  am_tuong: {
    k: 0.75,
    form: "ghost",
    helm: "plume",
    weapon: "tablet",
    cape: true,
    body: 0x7a5fa8,
    plate: 0xab94d4,
    dark: 0x3a2a58,
    outline: 0x170e25,
    glow: 0xdaa0ff,
    trim: 0xc8a050,
    aura: 0x8a6bc0,
  },
  co_chien_khoi_loi: {
    k: 1.1,
    form: "golem",
    colossus: true,
    helm: "rough",
    weapon: "none",
    body: 0x8f7d55,
    plate: 0xc7b078,
    dark: 0x4a3f2a,
    outline: 0x17120a,
    glow: 0xffe08a,
    trim: 0xe0b860,
    aura: 0xe0b860,
  },
  // ---- Ba trùm Kiếm Trạch dáng người / bóng người (#1703 lát 9-A2): cùng hàm, cỡ lớn (bán kính 30 / 30 / 34) ----
  co_chien_khoi_tuong: {
    k: 1.3,
    form: "golem",
    heavy: true,
    helm: "plume",
    weapon: "sword",
    shield: true,
    body: 0xa8b0bc,
    plate: 0xd0d6de,
    dark: 0x5a606c,
    outline: 0x1c1f26,
    glow: 0xff8a60,
    trim: 0xb04848, // lông mào đỏ đã bạc
    aura: 0xa8b0bc,
  },
  doan_thien_chien_hon: {
    k: 1.3,
    form: "ghost",
    heavy: true,
    helm: "plume",
    weapon: "banner",
    cape: true,
    body: 0x5560a8,
    plate: 0x8f98d8,
    dark: 0x242a52,
    outline: 0x0f1228,
    glow: 0xb4b8ff,
    trim: 0xa8665a, // lá cờ rách
    aura: 0x5560a8,
  },
  van_kiem_oan_hon: {
    k: 1.5,
    form: "ghost",
    colossus: true,
    swords: true,
    helm: "rough",
    weapon: "none",
    body: 0x7fa0c8,
    plate: 0xc4dcf4,
    dark: 0x30445e,
    outline: 0x0f1826,
    glow: 0xe8f8ff,
    trim: 0xe0e8f0, // kiếm gãy cắm kín thân
    aura: 0xaac8e8,
  },
};
/** Khung (rộng x cao) của một loài `KHOI_BINH`: hệ số `k` nhân khung thiết kế 68x84, làm tròn. */
const khoiFrame = (p) => [Math.round(68 * p.k), Math.round(84 * p.k)];

function drawKhoiBinh(shift, p) {
  const k = p.k;
  const [W, H] = khoiFrame(p);
  const pad = Math.max(3, Math.round(4 * k));
  const s = new Surface(W, H - pad);
  const hs = shift * 0.5;
  const hv = p.colossus ? 1.34 : p.heavy ? 1.16 : 1;
  const X = (x) => x * k;
  const Y = (y) => y * k;
  const R = (r) => Math.max(0.6, r * k);
  const ob = (pts, ws, hex, a = 255) =>
    ribbon(
      s,
      pts.map(([x, y]) => [X(x), Y(y)]),
      ws.map((w) => Math.max(1, w * k)),
      hex,
      a,
    );
  const limb = (pts, ws, hex) => {
    ob(
      pts,
      ws.map((w) => w + 2.2 / k),
      p.outline,
    );
    ob(pts, ws, hex);
  };
  const box = (x, y, w, h, hex) => {
    s.rect(X(x) - 1, Y(y) - 1, R(w) + 2, R(h) + 2, p.outline);
    s.rect(X(x), Y(y), R(w), R(h), hex);
  };
  const ball = (cx, cy, r, hex) => {
    s.circle(X(cx), Y(cy), R(r) + 1, p.outline);
    s.circle(X(cx), Y(cy), R(r), hex);
  };
  const ghost = p.form === "ghost";
  const tw = 20 * hv; // bề ngang ngực
  const tx = 28 - tw / 2;
  // bóng đổ + hào quang (âm binh toả khí lạnh quanh người)
  s.ellipse(X(30), Y(74), R(20 * hv), R(3.8), 0x000000, 80);
  if (ghost) s.circle(X(30), Y(44), R(30), p.aura, 22);
  // áo choàng (phía sau lưng, bay theo nhịp bước)
  if (p.cape) {
    s.tri(X(tx + 2), Y(35), X(8), Y(70 + shift * 2), X(28), Y(62), p.dark, 200);
    s.tri(X(tx + 2), Y(35), X(12), Y(58), X(26), Y(46), p.body, 170);
  }
  // cánh tay sau (xa người xem), vẽ trước thân
  limb(
    [
      [tx, 38 + hs],
      [tx - 4, 47],
      [tx - 3, 56 - shift],
    ],
    [5.2 * hv, 4.6 * hv, 4.2 * hv],
    p.dark,
  );
  // thân dưới: chân (khôi lỗi) hoặc vạt khói (âm binh)
  if (ghost) {
    for (let i = 0; i < 4; i++) {
      const bx = 19 + i * 6.2 * hv;
      const sway = (i % 2 ? shift : -shift) * 1.3;
      s.tri(
        X(bx),
        Y(54),
        X(bx + 7 * hv),
        Y(54),
        X(bx + 3.5 * hv + sway),
        Y(73 - (i % 2) * 5),
        p.body,
        175 - i * 14,
      );
    }
    s.rect(X(tx + 1), Y(52), R(tw - 2), R(6), p.dark);
  } else {
    const lw = 7.4 * hv;
    limb(
      [
        [25, 56],
        [24 + shift, 65],
        [23 + shift, 71],
      ],
      [lw, lw * 0.92, lw * 0.92],
      p.dark,
    );
    limb(
      [
        [34, 56],
        [35 - shift, 65],
        [36 - shift, 71],
      ],
      [lw, lw * 0.92, lw * 0.92],
      p.body,
    );
    box(18 + shift, 70, 11 * hv, 4, p.dark);
    box(32 - shift, 70, 11 * hv, 4, p.plate);
  }
  // thân trên: ngực, mảng giáp, đai, vai
  box(tx, 32 + hs, tw, 26, p.body);
  box(tx + 3, 35 + hs, tw - 6, 9, p.plate);
  s.rect(X(tx + 1), Y(52 + hs), R(tw - 2), R(2.6), p.trim);
  s.rect(X(tx + 2), Y(46 + hs), R(tw - 4), R(1.4), p.dark);
  if (p.form === "golem") {
    // vết nứt đá và đinh tán
    s.line(X(tx + 5), Y(46 + hs), X(tx + 9), Y(56 + hs), p.outline, Math.max(1, k * 1.2));
    s.line(X(tx + tw - 5), Y(36 + hs), X(tx + tw - 9), Y(45 + hs), p.outline, Math.max(1, k * 1.2));
  }
  if (p.colossus) {
    ball(28, 46 + hs, 5.4, p.glow);
    s.circle(X(28), Y(46 + hs), R(9), p.glow, 55);
    s.circle(X(27), Y(45 + hs), R(2), 0xffffff, 200);
  } else {
    s.circle(X(28), Y(40 + hs), R(2.2), p.glow, ghost ? 200 : 255); // đốm sáng giữa ngực
  }
  const pr = p.colossus ? 6.8 : 6 * hv; // vai (khôi lỗi thống lĩnh: vai không phình theo cỡ ngực)
  ball(tx - 1, 36 + hs, pr, p.plate);
  ball(tx + tw + 1, 36 + hs, pr, p.plate);
  if (p.heavy) {
    // vai giáp có gai + khe khói rò ở khớp
    s.tri(X(tx - 4), Y(32 + hs), X(tx - 1), Y(24 + hs), X(tx + 3), Y(31 + hs), p.outline);
    s.tri(
      X(tx + tw + 4),
      Y(32 + hs),
      X(tx + tw + 1),
      Y(24 + hs),
      X(tx + tw - 3),
      Y(31 + hs),
      p.outline,
    );
    s.circle(X(tx + 5), Y(58), R(3), p.aura, 90);
    s.circle(X(tx + tw - 4), Y(58), R(3), p.aura, 90);
  }
  // đầu
  const hx = 28;
  const hy = 24 + hs;
  if (p.helm === "kettle") {
    ball(hx, hy + 1, 7.4, p.plate);
    s.ellipse(X(hx), Y(hy - 3), R(8.6), R(5.4), p.outline);
    s.ellipse(X(hx), Y(hy - 3), R(7.6), R(4.6), p.body);
    s.rect(X(hx - 9), Y(hy), R(18), R(2.4), p.dark);
  } else if (p.helm === "box") {
    box(hx - 8, hy - 8, 16, 16, p.plate);
    s.rect(X(hx - 6), Y(hy - 1), R(12), R(3), p.outline); // khe nhìn
    s.rect(X(hx - 1), Y(hy - 8), R(2), R(16), p.dark); // sống mũ
  } else if (p.helm === "closed") {
    box(hx - 9, hy - 9, 18, 19, p.body);
    s.rect(X(hx - 7), Y(hy - 1), R(14), R(3), p.outline);
    s.rect(X(hx - 1), Y(hy - 14), R(2.4), R(7), p.trim); // mào
    s.rect(X(hx - 9), Y(hy + 6), R(18), R(3), p.dark);
  } else if (p.helm === "plume") {
    ball(hx, hy + 1, 7.4, p.plate);
    s.ellipse(X(hx), Y(hy - 3), R(8.6), R(5.4), p.outline);
    s.ellipse(X(hx), Y(hy - 3), R(7.6), R(4.6), p.body);
    // chùm lông mào phất về sau lưng (hai mảnh chồng lên nhau, rập rờn theo nhịp bước)
    s.tri(X(hx), Y(hy - 8), X(hx - 16), Y(hy - 14 - shift), X(hx - 7), Y(hy - 2), p.outline);
    s.tri(X(hx - 1), Y(hy - 7), X(hx - 14), Y(hy - 13 - shift), X(hx - 7), Y(hy - 3), p.trim);
    s.tri(X(hx - 2), Y(hy - 6), X(hx - 12), Y(hy - 7 + shift), X(hx - 6), Y(hy - 1), p.plate);
  } else {
    // khôi lỗi thống lĩnh: đầu đá thô, vai trùm lên
    box(hx - 7, hy - 6, 14, 13, p.body);
    s.rect(X(hx - 6), Y(hy - 6), R(12), R(2.4), p.plate);
  }
  // mắt
  const ex = p.helm === "closed" || p.helm === "box" ? hx + 3 : hx + 2.5;
  s.circle(X(ex), Y(hy), R(2.8), p.glow, 110);
  s.circle(X(ex), Y(hy), R(1.5), p.glow);
  s.circle(X(ex - 5), Y(hy + 0.4), R(2.2), p.glow, 90);
  s.circle(X(ex - 5), Y(hy + 0.4), R(1.2), p.glow);
  // cánh tay trước + vũ khí
  const ax = tx + tw;
  const hand = [50, 48 + hs];
  limb([[ax, 38 + hs], [ax + 6, 44], hand], [5.4 * hv, 4.8 * hv, 4.4 * hv], p.body);
  if (p.weapon === "spear") {
    limb(
      [
        [47, 72],
        [50, 42],
        [53, 12],
      ],
      [2.4, 2.4, 2.4],
      p.trim,
    );
    s.tri(X(52), Y(3), X(48.4), Y(15), X(56), Y(14), p.outline);
    s.tri(X(52.2), Y(6), X(50), Y(14), X(54.6), Y(13.4), p.plate);
  } else if (p.weapon === "sword") {
    limb(
      [
        [50, 48 + hs],
        [53, 31],
        [55, 15],
      ],
      [3.6, 3.2, 2],
      p.plate,
    );
    box(45, 47 + hs, 10, 2.6, p.trim);
  } else if (p.weapon === "greatsword") {
    limb(
      [
        [49, 58],
        [52, 34],
        [55, 8],
      ],
      [5.6, 5.2, 3],
      p.plate,
    );
    s.line(X(50), Y(56), X(54), Y(12), 0xffffff, Math.max(1, k), 150);
    box(43, 56, 13, 3.4, p.trim);
  } else if (p.weapon === "banner") {
    // cán cờ cắm xuống đất + lá cờ rách phất về phía sau (theo nhịp bước)
    limb(
      [
        [51, 72],
        [52, 40],
        [52, 8],
      ],
      [2.6, 2.6, 2.6],
      p.plate,
    );
    s.tri(X(52), Y(9), X(33), Y(12 + shift * 2), X(52), Y(28), p.outline);
    s.tri(X(51), Y(10.4), X(35.4), Y(13 + shift * 2), X(51), Y(26.4), p.trim);
    s.tri(X(40), Y(14 + shift), X(36), Y(25), X(47), Y(24), p.dark); // vết rách
  } else if (p.weapon === "tablet") {
    box(46, 20, 10, 14, p.trim);
    s.rect(X(48.4), Y(23), R(5), R(1.6), p.glow);
    s.rect(X(48.4), Y(27), R(5), R(1.6), p.glow);
    s.rect(X(48.4), Y(31), R(3), R(1.6), p.glow);
  } else if (p.colossus) {
    ball(48, 59 + hs, 8, p.plate);
    s.rect(X(44), Y(56 + hs), R(8), R(2), p.dark);
  }
  if (p.swords) {
    // kiếm gãy cắm kín thân (bóng người cao ba trượng): mũi nhọn chĩa ra mọi hướng, so le theo nhịp bước
    const stub = (x, y, deg, len) => {
      const a = (deg * Math.PI) / 180;
      const tx = x + Math.cos(a) * len;
      const ty = y + Math.sin(a) * len;
      const nx = -Math.sin(a) * 2.2;
      const ny = Math.cos(a) * 2.2;
      s.tri(X(x + nx - 1), Y(y + ny), X(x - nx - 1), Y(y - ny), X(tx), Y(ty), p.outline);
      s.tri(
        X(x + nx * 0.6),
        Y(y + ny * 0.6),
        X(x - nx * 0.6),
        Y(y - ny * 0.6),
        X(tx - Math.cos(a) * 1.2),
        Y(ty - Math.sin(a) * 1.2),
        p.trim,
      );
    };
    for (const [x, y, deg, len] of [
      [18, 40, -150, 13],
      [26, 33, -110, 14],
      [34, 36, -50, 13],
      [38, 44, -20, 12],
      [16, 52, 170, 12],
      [24, 58, 120, 11],
      [36, 56, 20, 11],
      [30, 28, -90, 11],
    ])
      stub(x, y + hs * 0.6, deg + shift * 3, len);
  }
  if (p.shield) {
    box(40, 40 + hs, 11, 18, p.plate);
    ball(45.5, 49 + hs, 3, p.trim);
    s.rect(X(40), Y(40 + hs), R(11), R(2.2), p.dark);
  }
  if (ghost) {
    // khói rò ở vai và tay
    s.circle(X(tx - 3), Y(34 + hs), R(3), p.aura, 80);
    s.circle(X(hand[0] + 2), Y(hand[1] - 2), R(3), p.aura, 80);
  }
  const out = new Surface(W, H);
  out.blit(s, 0, pad);
  return out;
}

/**
 * Kiếm Linh (r13; #1703 lát 9-A1): thanh kiếm cắm trên mộ kiếm khách, chủ chết mà kiếm không chịu nằm nên tự rút khỏi đất, lơ lửng mũi chúc xuống, MỘT CHIẾC GĂNG TAY GIÁP RỖNG nắm chuôi
 * ("ra chiêu y người cầm năm xưa"), vải quấn rách tung bay hai bên tấm chắn tay, hai đốm sáng như mắt trên lưỡi. Bắn đạn (kiếm khí) nên đứng xa, KHÔNG có thân người. Cỡ khung 52x78 x `k`
 * (hẹp: hình thon, khung rộng thì tỉ lệ điểm ảnh đục xuống dưới ngưỡng 25 % của test); lề phải chừa cho tư thế lao.
 */
const KIEM_LINH = {
  kiem_linh: {
    k: 0.62,
    blade: 0xd8e4f0,
    edge: 0xffffff,
    fuller: 0x8fa6bf,
    hilt: 0x5a6678,
    wrap: 0xb8c4d4,
    glove: 0x8a96a8,
    glovePlate: 0xb4bfce,
    outline: 0x1d2531,
    glow: 0xa8e0ff,
    aura: 0xbfe0ff,
  },
};
const kiemLinhFrame = (p) => [Math.round(52 * p.k), Math.round(78 * p.k)];

function drawKiemLinh(shift, p) {
  const k = p.k;
  const [W, H] = kiemLinhFrame(p);
  const pad = Math.max(3, Math.round(4 * k));
  const s = new Surface(W, H - pad);
  const hs = shift * 0.8; // lơ lửng nhấp nhô
  const X = (x) => x * k;
  const Y = (y) => y * k;
  const R = (r) => Math.max(0.6, r * k);
  const ob = (pts, ws, hex, a = 255) =>
    ribbon(
      s,
      pts.map(([x, y]) => [X(x), Y(y)]),
      ws.map((w) => Math.max(1, w * k)),
      hex,
      a,
    );
  const box = (x, y, w, h, hex) => {
    s.rect(X(x) - 1, Y(y) - 1, R(w) + 2, R(h) + 2, p.outline);
    s.rect(X(x), Y(y), R(w), R(h), hex);
  };
  s.ellipse(X(26), Y(70), R(10 - hs * 0.4), R(2.8), 0x000000, 70); // bóng: nhỏ lại khi kiếm nhấc cao
  s.circle(X(26), Y(40 + hs), R(24), p.aura, 24);
  // vải quấn rách tung bay hai bên tấm chắn tay (đặc, phía sau lưỡi)
  s.tri(X(14), Y(36 + hs), X(5 + shift), Y(50 + hs), X(18), Y(47 + hs), p.wrap);
  s.tri(X(38), Y(36 + hs), X(44 - shift), Y(52 + hs), X(34), Y(47 + hs), p.wrap);
  // lưỡi: mũi chúc xuống, nghiêng nhẹ về phải, bản rộng
  const blade = [
    [28, 64 + hs],
    [27, 48 + hs],
    [26, 34 + hs],
  ];
  ob(blade, [4.4, 13.4, 14.6], p.outline);
  ob(blade, [2.2, 11, 12.2], p.blade);
  ob(
    [
      [27.8, 61 + hs],
      [26.9, 48 + hs],
      [26, 36 + hs],
    ],
    [1, 2, 2.2],
    p.fuller,
  );
  s.line(X(21.4), Y(37 + hs), X(23.8), Y(58 + hs), p.edge, Math.max(1, k * 1.2), 210);
  // tấm chắn tay
  box(11, 31 + hs, 30, 6.4, p.hilt);
  s.tri(X(10), Y(31 + hs), X(14), Y(31 + hs), X(10), Y(39 + hs), p.hilt);
  s.tri(X(42), Y(31 + hs), X(38), Y(31 + hs), X(42), Y(39 + hs), p.hilt);
  // chuôi + găng tay giáp rỗng nắm chuôi, cổ tay giáp phía trên
  box(23, 20 + hs, 6, 12, p.hilt);
  for (let i = 0; i < 3; i++) s.rect(X(23.4), Y(22 + hs + i * 3), R(5.2), R(1.2), p.wrap);
  box(18, 13 + hs, 16, 12, p.glove);
  s.rect(X(19), Y(14 + hs), R(14), R(2.2), p.glovePlate);
  for (let i = 0; i < 3; i++) s.rect(X(19), Y(17.6 + hs + i * 2.6), R(14), R(1), p.outline); // bốn ngón co lại: các vạch NGANG
  s.tri(X(33), Y(14 + hs), X(38), Y(19 + hs), X(33), Y(22 + hs), p.glovePlate); // ngón cái ép lên
  // cổ tay giáp loe ra như miệng găng
  s.tri(X(22), Y(4 + hs), X(16), Y(13 + hs), X(22), Y(13 + hs), p.outline);
  s.tri(X(30), Y(4 + hs), X(36), Y(13 + hs), X(30), Y(13 + hs), p.outline);
  s.tri(X(22.6), Y(5.6 + hs), X(17.8), Y(12.6 + hs), X(22.6), Y(12.6 + hs), p.glove);
  s.tri(X(29.4), Y(5.6 + hs), X(34.2), Y(12.6 + hs), X(29.4), Y(12.6 + hs), p.glove);
  box(22, 3 + hs, 8, 10, p.glovePlate);
  // hai đốm sáng như mắt trên lưỡi + vài đốm khí
  s.circle(X(24), Y(44 + hs), R(2.8), p.glow, 110);
  s.circle(X(24), Y(44 + hs), R(1.5), p.glow);
  s.circle(X(29.4), Y(44.6 + hs), R(2.4), p.glow, 100);
  s.circle(X(29.4), Y(44.6 + hs), R(1.3), p.glow);
  s.circle(X(42), Y(26 - shift), R(1.4), p.aura, 170);
  s.circle(X(10), Y(58 + shift), R(1.2), p.aura, 150);
  const out = new Surface(W, H);
  out.blit(s, 0, pad);
  return out;
}

/**
 * Ngũ Tổ Tàn Trận (r40, trùm chương 9; #1703 lát 9-A2): trận nhãn còn sót của đại trận Ngũ Tổ, NĂM PHO TƯỢNG ĐỒNG năm sắc áo tổ sư đứng thành hàng cong trên bệ đá, cử động CÙNG MỘT NHỊP như một người
 * (cả năm tay cùng giơ lên, cùng hạ xuống), sau lưng một vầng trận đồng khắc ngôi sao năm cánh. Gần như đứng yên (tốc độ 60). Khung 150x110, hình trong 130x104 (chừa lề phải cho tư thế lao).
 */
const NGU_TO = {
  ngu_to_tan_tran: {
    k: 1.0,
    disc: 0xc8a050,
    discDark: 0x7a5a28,
    outline: 0x2a1c0c,
    glow: 0xffe08a,
    pedestal: 0x6a6258,
    pedestalHi: 0x8e8678,
    // áo năm sắc: đồng vàng, đồng xanh rỉ, đồng đỏ, thép lam, bạc trắng
    robes: [0xc8a050, 0x5f9a82, 0xb25a44, 0x6f8fb8, 0xd8d2c0],
    skin: 0xb48a50,
  },
};
const nguToFrame = (p) => [Math.round(150 * p.k), Math.round(110 * p.k)];

function drawNguTo(shift, p) {
  const k = p.k;
  const [W, H] = nguToFrame(p);
  const pad = Math.max(3, Math.round(4 * k));
  const s = new Surface(W, H - pad);
  const X = (x) => x * k;
  const Y = (y) => y * k;
  const R = (r) => Math.max(0.6, r * k);
  const lift = shift * 2; // cả năm tượng cùng một nhịp
  s.ellipse(X(68), Y(98), R(60), R(5.4), 0x000000, 80);
  // vầng trận đồng sau lưng: đĩa, vành, ngôi sao năm cánh
  s.circle(X(68), Y(50), R(46), p.glow, 18);
  s.circle(X(68), Y(50), R(40), p.outline);
  s.circle(X(68), Y(50), R(38.6), p.disc);
  s.circle(X(68), Y(50), R(33), p.discDark);
  s.circle(X(68), Y(50), R(31.6), p.disc);
  for (let i = 0; i < 5; i++) {
    const a1 = (-90 + i * 144) * (Math.PI / 180);
    const a2 = (-90 + (i + 1) * 144) * (Math.PI / 180);
    s.line(
      X(68 + Math.cos(a1) * 29),
      Y(50 + Math.sin(a1) * 29),
      X(68 + Math.cos(a2) * 29),
      Y(50 + Math.sin(a2) * 29),
      p.discDark,
      Math.max(1, k * 1.8),
    );
  }
  s.circle(X(68), Y(50), R(5), p.glow, 150);
  // năm pho tượng trên hàng cong (giữa cao hơn hai bên)
  for (let i = 0; i < 5; i++) {
    const cx = 22 + i * 23;
    const base = 92 - (i === 2 ? 0 : i === 1 || i === 3 ? 3 : 7);
    const robe = p.robes[i];
    s.rect(X(cx - 9) - 1, Y(base - 7) - 1, R(18) + 2, R(9) + 2, p.outline);
    s.rect(X(cx - 9), Y(base - 7), R(18), R(9), p.pedestal);
    s.rect(X(cx - 9), Y(base - 7), R(18), R(2), p.pedestalHi);
    s.tri(
      X(cx - 8) - 1,
      Y(base - 7) + 1,
      X(cx + 8) + 1,
      Y(base - 7) + 1,
      X(cx),
      Y(base - 38),
      p.outline,
    );
    s.tri(X(cx - 7), Y(base - 7), X(cx + 7), Y(base - 7), X(cx), Y(base - 36), robe);
    s.rect(X(cx - 2), Y(base - 28), R(4), R(18), p.outline, 90);
    s.circle(X(cx), Y(base - 43), R(6) + 1, p.outline);
    s.circle(X(cx), Y(base - 43), R(6), p.skin);
    s.rect(X(cx - 6), Y(base - 50), R(12), R(4), robe);
    s.circle(X(cx - 2), Y(base - 43), R(1.2), p.glow);
    s.circle(X(cx + 2), Y(base - 43), R(1.2), p.glow);
    const hy = base - 30 - lift;
    s.line(X(cx - 6), Y(base - 28), X(cx - 12), Y(hy), p.outline, Math.max(1.6, k * 3.4));
    s.line(X(cx - 6), Y(base - 28), X(cx - 12), Y(hy), robe, Math.max(1, k * 2));
    s.line(X(cx + 6), Y(base - 28), X(cx + 12), Y(hy), p.outline, Math.max(1.6, k * 3.4));
    s.line(X(cx + 6), Y(base - 28), X(cx + 12), Y(hy), robe, Math.max(1, k * 2));
    s.circle(X(cx - 12), Y(hy), R(1.8), p.glow, 200);
    s.circle(X(cx + 12), Y(hy), R(1.8), p.glow, 200);
  }
  const out = new Surface(W, H);
  out.blit(s, 0, pad);
  return out;
}

// ---- Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1, hình RIÊNG của B ở #1701 / #1459): gói `atlas:do_kiep` (`buildMonsterPacks`) ----
/**
 * Bốn TÀN ẢNH (bóng của quái các bản đồ trước còn đứng dưới cửa trời): KHÔNG vẽ lại từ đầu mà dựng từ khung quái nguồn (`drawMonsterFrame(src)`, cùng bước đi) nhuộm xám băng:
 * mỗi điểm ảnh giữ độ sáng, đổi sắc sang `tint` (tối -> sắc đậm, sáng -> gần trắng xanh), còn `keep` phần màu gốc để vẫn nhận ra loài nguồn (Ngạ Quỷ, Hàn Giao Ấu, Hắc Phong Lang,
 * Huyết Vĩ Hạt). Thân hơi mờ (alpha 0,9 vẫn đục theo ngưỡng test), phía SAU có `trail` bản mờ lệch về trái (quái vẽ quay phải) làm vệt tàn ảnh; `smoke` thêm khói bốc từ chân, `frost`
 * thêm điểm sương băng. Khung = khung nguồn cộng `TAN_ANH_MARGIN` bên trái cho vệt (đừng nới thêm: diện tích đục phải >= 25 % khung, test `atlas-hoa-than`); cỡ nguồn: 44x46 / 54x44 / 48x44 / 83x58 (khung `atlas:*` của chính chúng).
 */
const TAN_ANH = {
  tan_anh_am_binh: { src: "nga_quy", tint: 0x8fa3b5, keep: 0.1, trail: 1, smoke: 0xb8c6d4 },
  tan_anh_giao: { src: "han_giao_au", tint: 0x86aecb, keep: 0.12, trail: 1, frost: 0xeaf6ff },
  tan_anh_lang: { src: "hac_phong_lang", tint: 0x6c7280, keep: 0.1, trail: 2 },
  tan_anh_hat: { src: "huyet_vi_hat", tint: 0x8a72b0, keep: 0.06, trail: 1, smoke: 0xb09ad0 },
};
const TAN_ANH_MARGIN = 4;
const TAN_ANH_PAD_Y = 0;

/** Nhuộm một khung sang sắc `tint` theo độ sáng (xem `TAN_ANH`); `alpha` nhân độ đục của từng điểm ảnh. */
function ghostTint(src, tint, keep, alpha) {
  const out = new Surface(src.w, src.h);
  const tr = (tint >> 16) & 255;
  const tg = (tint >> 8) & 255;
  const tb = tint & 255;
  const lerp = (a, b, k) => a + (b - a) * k;
  for (let i = 0; i < src.data.length; i += 4) {
    const a = src.data[i + 3];
    if (!a) continue;
    const r = src.data[i];
    const g = src.data[i + 1];
    const b = src.data[i + 2];
    if (r === 0 && g === 0 && b === 0 && a < 255) {
      // bóng đổ dưới chân: giữ nguyên, nhạt đi
      out.data[i + 3] = Math.round(a * alpha * 0.6);
      continue;
    }
    const k = Math.min(1, (0.3 * r + 0.59 * g + 0.11 * b) / 255);
    const mix = (t, c) => {
      const dark = t * 0.32;
      const light = t + (255 - t) * 0.62;
      return Math.round(lerp(dark, light, k) * (1 - keep) + c * keep);
    };
    out.data[i] = Math.max(0, Math.min(255, mix(tr, r)));
    out.data[i + 1] = Math.max(0, Math.min(255, mix(tg, g)));
    out.data[i + 2] = Math.max(0, Math.min(255, mix(tb, b)));
    out.data[i + 3] = Math.round(a * alpha);
  }
  return out;
}

function drawTanAnh(step, p) {
  const src = drawMonsterFrame(p.src, step);
  const M = TAN_ANH_MARGIN;
  const main = ghostTint(src, p.tint, p.keep, 0.9);
  // bề rộng khung: đủ chừa lề phải để tư thế lao `atk-1` (kéo giãn 1,18 lần quanh tâm, lệch 6 % bề rộng, như `drawMonsterPose`) không cắt cụt mép phải của thân (khung nguồn tự chừa theo thiết kế riêng, nên đo lại)
  let xMax = 0;
  for (let y = 0; y < main.h; y++)
    for (let x = 0; x < main.w; x++) if (main.data[main.idx(x, y) + 3] > 200 && x > xMax) xMax = x;
  let W = src.w + M;
  const lunges = (w) => w / 2 + (xMax + M - w / 2) * 1.18 + Math.round(w * 0.06) <= w - 1;
  while (!lunges(W)) W++;
  const out = new Surface(W, src.h + 2 * TAN_ANH_PAD_Y);
  // vệt tàn ảnh: các bản mờ dần lệch về SAU (trái), xa nhất mờ nhất
  for (let i = p.trail; i >= 1; i--) {
    const ghost = ghostTint(src, p.tint, 0, 0.3 / i);
    out.blit(ghost, M - Math.round((M * i) / p.trail), TAN_ANH_PAD_Y);
    // vài vệt gió mảnh trong lề trái (4 cột đầu của khung), mỗi bản mờ một cụm hàng: nhìn thành vệt tàn ảnh kéo dài ra sau thân
    for (let j = 0; j < 3; j++) {
      const y = TAN_ANH_PAD_Y + src.h * (0.34 + 0.13 * j) + (i % 2) * 2;
      out.line(0, y, M - 1, y, p.tint, 1, Math.round(55 / i)); // nhẹ tay: `line` đặt mỗi điểm ảnh nhiều lần nên độ đục cộng dồn, phải còn dưới ngưỡng đục (200)
    }
  }
  out.blit(main, M, TAN_ANH_PAD_Y);
  const r = rng(step * 977 + p.src.length * 31);
  if (p.smoke !== undefined) {
    // khói bốc từ chân: vài đốm mờ trôi lên và ra sau, vị trí tất định theo bước đi
    for (let i = 0; i < 5; i++) {
      const x = M + src.w * (0.25 + 0.5 * r()) - i * 1.5;
      const y = src.h * (0.62 + 0.34 * r()) + TAN_ANH_PAD_Y - (step % 2) * 1.5;
      out.circle(x, y, 1.6 + r() * 1.8, p.smoke, 70 - i * 8);
    }
  }
  if (p.frost !== undefined) {
    // điểm sương băng lấp lánh quanh thân
    for (let i = 0; i < 6; i++) {
      const x = M + src.w * (0.1 + 0.8 * r());
      const y = TAN_ANH_PAD_Y + src.h * (0.1 + 0.8 * r());
      out.set(x, y, p.frost, 190 - ((i + step) % 3) * 40);
    }
  }
  return out;
}

/**
 * Hào Quang Linh (44x42, r13, hệ kim, bắn đạn): linh thể do hào quang quanh cửa trời kết lại, vàng nhạt như sương nắng. Lõi cầu sáng đặc (đủ diện tích đục), tám tia xoay nửa nấc giữa hai khung,
 * vầng sáng mờ hai lớp và hai vòng sáng lệch nhau (nhìn lâu thì mắt hoa), đốm sáng bay quanh. Tia dài dùng độ đục dưới ngưỡng "đục" nên tư thế lao kéo giãn 1,18 lần không bị cắt ở rìa.
 */
function drawHaoQuang(step) {
  const s = new Surface(44, 42);
  const odd = step % 2 === 1;
  const cx = 22;
  const cy = 20.5 + (odd ? -0.7 : 0.7);
  s.ellipse(22, 39, 8, 2, 0xf2e6b0, 46);
  // vầng sáng ngoài (mờ)
  s.circle(cx, cy, 19, 0xf2e6b0, 30);
  s.circle(cx, cy, 16, 0xf6edc6, 52);
  // tám tia: tia chẵn dài, tia lẻ ngắn; xoay nửa nấc ở khung lẻ
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + (odd ? Math.PI / 8 : 0);
    const len = i % 2 === 0 ? 19.5 : 16;
    const wide = i % 2 === 0 ? 0.2 : 0.26;
    s.tri(
      cx + Math.cos(a - wide) * 9,
      cy + Math.sin(a - wide) * 9,
      cx + Math.cos(a + wide) * 9,
      cy + Math.sin(a + wide) * 9,
      cx + Math.cos(a) * len,
      cy + Math.sin(a) * len,
      0xfaf2c8,
      190,
    );
  }
  // lõi cầu sáng: vàng nhạt -> trắng ở giữa
  s.circle(cx, cy, 12, 0xf2e6b0);
  s.circle(cx, cy, 9.6, 0xf8f0cc);
  s.circle(cx, cy, 6.2, 0xfffbe6);
  s.circle(cx - 1.4, cy - 1.4, 2.6, 0xffffff);
  // hai vòng sáng lệch nhau: nhìn lâu thì mắt hoa
  s.ring(cx + (odd ? 1 : -1), cy, 12, 1, 0xe2cf86, 200);
  s.ring(cx, cy + (odd ? -1 : 1), 8.4, 0.8, 0xfff6c8, 180);
  // hai "mắt" mờ trong lõi (linh thể nhìn lại người chơi)
  s.rect(cx - 4.4, cy - 1, 2, 3, 0xcdb860, 210);
  s.rect(cx + 2.4, cy - 1, 2, 3, 0xcdb860, 210);
  // đốm sáng bay quanh
  const sp = odd
    ? [
        [6, 10],
        [37, 14],
        [9, 31],
        [35, 29],
      ]
    : [
        [7, 13],
        [36, 11],
        [8, 29],
        [37, 31],
      ];
  for (const [x, y] of sp) s.circle(x, y, 1.3, 0xfff6c8, 190); // dưới ngưỡng đục: không bị tính là mép khi lao
  return s;
}

/**
 * Xích Ảnh Thủ (88x80, r22, hệ âm, dày chậm; vẽ trên khung thiết kế 66x80 rồi đặt giữa khung 88 để chừa lề cho tư thế lao `atk-1` kéo giãn 1,18 lần): dây xích của phong ấn kết thành hình người to khỏe canh lối lên cửa trời. Khung xương sắt xám xanh phủ lưới mắt xích, cổ quấn vòng xích,
 * mắt rỗng sáng xanh băng; tay phải (phía trước) cầm sợi xích dài buông xuống, đầu xích đung đưa theo bước đi; tay trái đeo còng gãy với đoạn xích ngắn.
 */
function drawXichAnh(step) {
  const s = new Surface(66, 80);
  const odd = step % 2 === 1;
  const sway = odd ? -1.2 : 1.2;
  const IRON = 0x3a424f;
  const IRON_L = 0x5b6575;
  const LINK = 0x9aa7b8;
  const LINK_D = 0x6a7686;
  // quầng lạnh sau lưng + bóng
  s.circle(32, 40, 31, 0x86aecb, 26);
  s.ellipse(32, 75, 20, 4, 0x000000, 70);
  // chân: hai trụ xích dày
  s.rect(20, 52, 11, 22, IRON);
  s.rect(35, 52, 11, 22, IRON);
  s.rect(18, 70, 15, 5, IRON_L);
  s.rect(33, 70, 15, 5, IRON_L);
  // thân: hình thang vai rộng
  s.tri(12, 24, 54, 24, 46, 56, IRON);
  s.tri(12, 24, 46, 56, 20, 56, IRON);
  s.rect(15, 24, 36, 6, IRON_L);
  // đầu: mũ sắt tròn, mặt rỗng, hai mắt sáng
  s.circle(33, 15 + sway * 0.3, 9.5, IRON);
  s.circle(33, 15 + sway * 0.3, 7.6, IRON_L);
  s.rect(26, 15 + sway * 0.3, 14, 5, 0x1d222a);
  s.rect(28, 16 + sway * 0.3, 3, 2, 0xbfe8ff);
  s.rect(35, 16 + sway * 0.3, 3, 2, 0xbfe8ff);
  // vai: hai hàng vòng xích như giáp vai (xích quấn chồng lên nhau)
  for (const x of [15, 20, 25, 41, 46, 51]) s.ring(x, 26, 3.2, 1.2, LINK, 255);
  // vòng xích quanh cổ
  for (const x of [24, 29, 34, 39]) s.ring(x + 1, 25, 2.6, 1, LINK, 255);
  // lưới mắt xích phủ thân và chân (hàng so le, mắt đứng / mắt ngang xen kẽ)
  const link = (x, y, horiz) => {
    if (horiz) s.ellipse(x, y, 2.6, 1.6, LINK_D);
    else s.ellipse(x, y, 1.6, 2.6, LINK_D);
    if (horiz) s.ellipse(x, y, 1.6, 0.7, IRON);
    else s.ellipse(x, y, 0.7, 1.6, IRON);
  };
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 7; col++) {
      const x = 17 + col * 5 + (row % 2) * 2.5;
      const y = 31 + row * 4.6;
      const left = 12 + ((y - 24) / 32) * 8;
      const right = 54 - ((y - 24) / 32) * 8;
      if (x > left + 2 && x < right - 2) link(x, y, (row + col) % 2 === 0);
    }
  for (let row = 0; row < 4; row++)
    for (const x0 of [25.5, 40.5]) link(x0, 56 + row * 4.4, row % 2 === 0);
  // lõi băng nơi phong ấn khoá chặt: sáng xanh nhạt giữa ngực, quanh có vòng xích siết
  s.circle(31, 39, 5.4, 0x86aecb, 90);
  s.circle(31, 39, 3.2, 0xbfe8ff, 230);
  s.circle(30.4, 38.4, 1.2, 0xffffff);
  s.ring(31, 39, 6.2, 1.2, LINK, 255);
  // tay trái (phía sau): buông thẳng, còng gãy ở cổ tay và đoạn xích ngắn
  s.rect(7, 27, 8, 26, IRON);
  for (let k = 0; k < 4; k++) link(11, 30 + k * 5.4, k % 2 === 0);
  s.ring(11, 55, 4.6, 1.8, LINK, 255);
  s.rect(10, 58, 2, 5, LINK_D);
  s.circle(11, 64 + sway * 0.4, 1.8, LINK);
  // tay phải (phía trước): giơ ngang vai, cầm sợi xích dài buông xuống, đầu xích đung đưa
  s.tri(48, 26, 60, 34, 52, 42, IRON);
  s.rect(52, 30, 10, 6, IRON_L);
  s.circle(61, 34, 3.2, LINK);
  const px = [61, 63, 63, 61.5 + sway * 0.6, 59 + sway * 1.2, 57 + sway * 1.8];
  const py = [38, 44, 50, 56, 62, 67];
  for (let k = 0; k < px.length; k++) {
    s.ring(px[k], py[k], 2.5, 1.1, LINK, 255);
    if (k > 0) s.line(px[k - 1], py[k - 1], px[k], py[k], LINK_D, 1);
  }
  // quả nặng gai ở đầu roi xích
  const bx = px[5];
  const by = py[5] + 5;
  s.circle(bx, by, 4, IRON);
  s.circle(bx - 1, by - 1, 2.2, IRON_L);
  s.tri(bx - 3, by - 3, bx - 6, by - 6, bx - 1, by - 4, LINK);
  s.tri(bx + 3, by - 3, bx + 6, by - 6, bx + 1, by - 4, LINK);
  s.tri(bx - 3, by + 3, bx - 6, by + 6, bx - 1, by + 4, LINK);
  s.tri(bx + 3, by + 3, bx + 6, by + 6, bx + 1, by + 4, LINK);
  const out = new Surface(88, 80);
  out.blit(s, 11, 0);
  return out;
}

// ---- Ba trùm Thiên Môn Hạ (#1703 lát 10-A2, hình RIÊNG của B ở #1701 / #1459): vào gói `atlas:do_kiep` (`buildMonsterPacks`), vẽ gốc, khung theo bán kính 30 / 34 / 36 ----
/**
 * Tàn Bằng Lão Tổ (108x84, r30, hệ phong + băng, xanh băng 0xb8d4ec): chim lớn một cánh gãy bay nghiêng. Thân trắng xanh băng, cổ dài, mỏ quặp vàng nhạt, mắt rỗng sáng băng, đuôi quạt;
 * cánh lành dựng cao nhiều lớp lông (vỗ theo bước đi), cánh gãy buông xuống gãy ở khuỷu, đầu xương lởm chởm và lông rách; thân dưới mờ dần (tàn hồn), điểm sương quanh người.
 */
function drawTanBang(step) {
  const s = new Surface(108, 84);
  const odd = step % 2 === 1;
  const flap = odd ? -3 : 3;
  const ICE = 0xb8d4ec;
  const ICE_D = 0x7a9cc4;
  const ICE_M = 0x9ab8d8;
  const ICE_L = 0xdcecf8;
  const WHITE = 0xf2f8ff;
  const lerp = (a, b, k) => a + (b - a) * k;
  s.ellipse(46, 80, 24, 3.4, 0x000000, 46);
  // cánh lành (xa): xương cánh từ vai lên cổ tay, sáu lông cánh dài toả ra sau theo cung lồi, đầu lông vỗ lên xuống theo bước
  const SH = [46, 44];
  const WR = [31, 13];
  const tips = [
    [5, 7 - flap],
    [7, 17 - flap * 0.6],
    [12, 26],
    [19, 34],
    [28, 40],
    [38, 44],
  ];
  for (const [i, [tx, ty]] of tips.entries()) {
    const k0 = i / 6;
    const k1 = Math.min(1, (i + 2.6) / 6); // lông chồng lên nhau: cánh rộng như một cánh chim thật, không như chiếc lược
    const x0 = lerp(WR[0], SH[0], k0);
    const y0 = lerp(WR[1], SH[1], k0);
    const x1 = lerp(WR[0], SH[0], k1);
    const y1 = lerp(WR[1], SH[1], k1);
    s.tri(x0, y0, x1, y1, tx, ty, i % 2 ? ICE_M : ICE_D);
    s.tri(x0, y0, (x0 + x1) / 2 + 2, (y0 + y1) / 2 + 1, tx + 1, ty + 1, ICE_L, 200);
    s.line(lerp(x0, x1, 0.5), lerp(y0, y1, 0.5), tx, ty, WHITE, 0.8);
  }
  s.line(SH[0], SH[1], WR[0], WR[1], ICE_L, 3.4);
  s.line(SH[0], SH[1], WR[0], WR[1], ICE_M, 1.6);
  s.circle(WR[0], WR[1], 3, ICE_L);
  // đuôi: ba lông dài xoè ra sau và xuống
  for (const [x1, y1, c] of [
    [4, 64, ICE_D],
    [3, 72, ICE_M],
    [10, 78, ICE_D],
  ])
    s.tri(26, 56, x1, y1, x1 + 8, y1 - 5, c, 215);
  // thân dài nghiêng lên về phía cổ: chuỗi elip nhỏ dần
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    const cx = lerp(24, 64, k);
    const cy = lerp(58, 42, k);
    s.ellipse(cx, cy, lerp(12, 8.4, k), lerp(10, 8, k), ICE);
  }
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    s.ellipse(lerp(28, 62, k), lerp(62, 47, k), lerp(9, 6.4, k), 4.6, ICE_L);
  }
  s.ellipse(44, 49, 9, 4, ICE_M);
  // cổ dài cong lên + đầu + mỏ quặp + mắt rỗng sáng + mào lông
  for (const [x, y, r] of [
    [66, 40, 6.4],
    [70, 33, 5.6],
    [73, 27, 5.2],
  ])
    s.circle(x, y, r, ICE);
  s.circle(75, 22, 7, ICE);
  s.circle(76, 21, 4.8, ICE_L);
  s.tri(80, 18, 92, 24, 80, 29, 0xe8d8a0);
  s.tri(84, 24, 91, 30, 80, 29, 0xb89a50);
  s.circle(76, 20, 2.4, 0x20303c);
  s.circle(76, 20, 1.4, 0xbfe8ff);
  s.tri(68, 18, 62, 8, 73, 14, ICE_D);
  s.tri(73, 14, 72, 3, 78, 13, ICE_M);
  // chân co dưới bụng
  s.rect(42, 62, 3, 8, ICE_D);
  s.rect(50, 58, 3, 8, ICE_D);
  s.tri(39, 71, 47, 71, 43, 67, 0xb89a50);
  s.tri(47, 67, 55, 67, 51, 63, 0xb89a50);
  // cánh gãy (gần): xương cánh rủ từ vai xuống khuỷu rồi GÃY, đầu xương nhọn lởm chởm, lông rách buông, vết nứt băng
  const sway = odd ? 1.4 : -1.4;
  s.line(52, 44, 61, 58, ICE_D, 5);
  s.line(52, 44, 61, 58, ICE_M, 3);
  s.circle(61, 59, 3.4, ICE_L);
  s.line(61, 59, 66 + sway, 70, ICE_D, 3.6);
  s.line(61, 59, 66 + sway, 70, ICE_L, 1.4);
  s.tri(63 + sway, 68, 70 + sway, 68, 67 + sway, 77, 0xf4f8fc);
  s.tri(64 + sway, 70, 67 + sway, 66, 71 + sway, 72, 0xffffff);
  for (const [x1, y1] of [
    [44, 60],
    [50, 66],
    [56, 70],
  ])
    s.tri(61, 59, x1 + sway, y1 + 11, x1 + 7 + sway, y1 + 7, ICE_M, 190);
  s.line(54, 48, 58, 54, 0xffffff, 1);
  s.line(58, 54, 56, 59, 0xffffff, 1);
  // thân dưới mờ dần (tàn hồn) + điểm sương
  for (let y = 70; y < 84; y++)
    for (let x = 0; x < s.w; x++) {
      const i = s.idx(x, y);
      s.data[i + 3] = Math.round(s.data[i + 3] * Math.max(0.3, 1 - (y - 69) / 18));
    }
  const r = rng(step * 131 + 17);
  for (let i = 0; i < 9; i++) s.set(8 + r() * 78, 6 + r() * 62, 0xeaf6ff, 190 - (i % 3) * 40);
  return s;
}

/**
 * Hổ Hoàng Tàn Hồn (126x88, r34, hệ hoả, cam lửa ma 0xe8a04a): hồn hổ khổng lồ nhìn sang phải, thân than đen vằn lửa cam, bờm lửa ma dọc sống lưng bập bùng theo bước đi,
 * mắt rỗng sáng, nanh trắng, đuôi kết thành cầu lửa; bốn chân bốc lửa, thân sau mờ dần thành tàn lửa.
 */
function drawHoHoang(step) {
  const s = new Surface(126, 88);
  const odd = step % 2 === 1;
  const fl = odd ? -2 : 2;
  const CHAR = 0x2c2630;
  const CHAR_L = 0x40384a;
  const ORANGE = 0xe8a04a;
  const ORANGE_L = 0xf6c870;
  s.ellipse(52, 82, 32, 4.6, 0x000000, 60);
  // đuôi: cung chấm tròn đi lên rồi kết cầu lửa
  for (let i = 0; i <= 8; i++) {
    const a = ((200 - 120 * (i / 8)) * Math.PI) / 180;
    const x = 20 + 14 * Math.cos(a) * 0.6 - 4;
    const y = 52 - 24 * Math.sin(a) * 0.9 - 6 * (i / 8);
    s.circle(x, y, 3.8 - i * 0.18, i % 2 ? CHAR_L : CHAR);
  }
  s.circle(10, 24 + fl * 0.5, 7, ORANGE, 210);
  s.circle(10, 24 + fl * 0.5, 4.6, ORANGE_L);
  s.tri(5, 22, 10, 8 - fl, 15, 22, ORANGE_L, 230);
  // chân (sau xa, trước xa nhạt hơn) + móng lửa
  for (const [x, dark] of [
    [24, 0],
    [34, 1],
    [66, 1],
    [76, 0],
  ]) {
    s.rect(x, 56, 9, 22, dark ? CHAR : CHAR_L);
    s.rect(x - 1, 74, 11, 5, CHAR);
    s.tri(x, 78, x + 5, 70 - fl, x + 10, 78, ORANGE, 220);
    s.tri(x + 2, 78, x + 5, 73 - fl, x + 8, 78, ORANGE_L, 230);
  }
  // thân: than đen, bụng sáng hơn, vằn lửa cam chéo
  s.ellipse(50, 52, 35, 16, CHAR);
  s.ellipse(52, 60, 27, 8, CHAR_L);
  for (let i = -3; i <= 3; i++) {
    // vằn hổ cong: từ sống lưng xuống bụng, gãy nhẹ ở giữa thân
    s.line(48 + i * 9, 38, 45 + i * 9, 50, ORANGE, 2.4);
    s.line(45 + i * 9, 50, 47 + i * 9, 62, ORANGE, 2);
    s.line(49 + i * 9, 40, 46 + i * 9, 49, ORANGE_L, 0.8);
  }
  // bờm lửa dọc sống lưng và gáy
  for (let i = 0; i < 9; i++) {
    const x = 26 + i * 6.2;
    const h = 8 + (i % 3) * 3 + (i % 2 ? fl : -fl);
    s.tri(x - 3.4, 36, x + 3.4, 36, x + (i % 2 ? 2 : -2), 36 - h, ORANGE, 235);
    s.tri(x - 1.8, 36, x + 1.8, 36, x, 36 - h * 0.6, ORANGE_L, 235);
  }
  // đầu hổ: mặt tròn rộng, hai tai tròn, lông má xù, mõm sáng hơn, mũi, ria, nanh lớn, mắt rỗng sáng, vằn lửa trên trán
  s.tri(66, 48, 57, 56, 70, 58, CHAR_L);
  s.tri(68, 40, 58, 44, 68, 50, CHAR);
  s.ellipse(80, 42, 16, 14, CHAR);
  s.circle(70, 30, 5.6, CHAR);
  s.circle(70, 30, 3.2, ORANGE);
  s.circle(86, 28, 5.6, CHAR);
  s.circle(86, 28, 3.2, ORANGE);
  s.ellipse(92, 48, 10, 7.6, CHAR_L);
  s.rect(98, 44, 5, 3, 0x1a1620);
  s.line(95, 52, 108, 49, 0xdcd0c0, 0.8);
  s.line(95, 54, 108, 55, 0xdcd0c0, 0.8);
  s.tri(90, 52, 93, 61, 96, 52, 0xffffff);
  s.tri(97, 52, 100, 60, 103, 52, 0xffffff);
  s.ellipse(83, 38, 4.6, 3, 0x1a1620);
  s.ellipse(83.6, 38, 2.8, 1.7, 0xffe08a);
  for (const [x1, y1, x2, y2] of [
    [75, 33, 79, 28],
    [80, 32, 83, 27],
    [72, 46, 79, 54],
  ])
    s.line(x1, y1, x2, y2, ORANGE, 1.6);
  // thân sau mờ dần thành tàn lửa
  for (let y = 0; y < 88; y++)
    for (let x = 0; x < 34; x++) {
      const i = s.idx(x, y);
      if (y > 30) s.data[i + 3] = Math.round(s.data[i + 3] * (0.45 + 0.55 * (x / 34)));
    }
  const r = rng(step * 211 + 5);
  for (let i = 0; i < 8; i++)
    s.circle(4 + r() * 38, 40 + r() * 36, 1 + r() * 1.4, ORANGE_L, 190 - i * 14);
  return s;
}

/**
 * Tàn hồn Yêu Hoàng (120x108, r36, hệ hoả, vàng hào quang 0xf0d078, trùm chương 10): bóng khổng lồ đội mão sừng đứng giữa vầng hào quang vàng chưa tắt, gần như đứng yên (chỉ nhấp nhẹ).
 * Thân đen tím vai rộng, áo choàng rách tan thành khói ở chân, mắt rỗng vàng, xích phong ấn vàng quấn tay và ngực, hào quang nhiều lớp mờ + mười hai tia xoay nửa nấc giữa hai khung.
 */
function drawYeuHoang(step) {
  const s = new Surface(120, 108);
  const odd = step % 2 === 1;
  const bob = odd ? -1 : 0;
  const cx = 60;
  const GOLD = 0xf0d078;
  const GOLD_L = 0xfff0b0;
  const DARK = 0x1a1424;
  const DARK_L = 0x2c2236;
  // hào quang: ba lớp mờ + mười hai tia (độ đục dưới ngưỡng đục để lao `atk-1` không bị tính là cắt mép)
  s.circle(cx, 50, 52, GOLD, 22);
  s.circle(cx, 50, 44, GOLD, 34);
  s.circle(cx, 50, 34, GOLD_L, 46);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + (odd ? Math.PI / 12 : 0);
    const len = i % 2 === 0 ? 54 : 46;
    const wide = 0.07;
    s.tri(
      cx + Math.cos(a - wide) * 30,
      50 + Math.sin(a - wide) * 30,
      cx + Math.cos(a + wide) * 30,
      50 + Math.sin(a + wide) * 30,
      cx + Math.cos(a) * len,
      50 + Math.sin(a) * len,
      GOLD,
      150,
    );
  }
  s.ellipse(cx, 100, 30, 5, 0x000000, 70);
  // áo choàng rách: từ eo nhỏ xoè rộng xuống chân, mép dưới răng cưa rồi tan thành khói
  s.tri(cx - 14, 62, cx + 14, 62, cx + 38, 100 + bob, DARK);
  s.tri(cx - 14, 62, cx - 38, 100 + bob, cx + 38, 100 + bob, DARK);
  for (let i = 0; i < 9; i++) {
    const x = cx - 36 + i * 8;
    s.tri(x, 98 + bob, x + 8, 98 + bob, x + 4, 106 - (i % 2) * 3, DARK_L);
  }
  s.tri(cx - 9, 62, cx + 9, 62, cx + 16, 98 + bob, DARK_L);
  // thân: ngực vạm vỡ thon dần xuống eo, vai gai
  s.tri(cx - 30, 44 + bob, cx + 30, 44 + bob, cx + 12, 66, DARK);
  s.tri(cx - 30, 44 + bob, cx - 12, 66, cx + 12, 66, DARK);
  s.ellipse(cx, 46 + bob, 32, 12, DARK);
  s.ellipse(cx, 44 + bob, 29, 9, DARK_L);
  for (const sg of [-1, 1]) {
    s.tri(cx + sg * 24, 40 + bob, cx + sg * 40, 28 + bob, cx + sg * 32, 48 + bob, DARK);
    s.tri(cx + sg * 36, 31 + bob, cx + sg * 41, 24 + bob, cx + sg * 39, 33 + bob, GOLD);
  }
  // hai tay thuôn buông chéo ra ngoài, xích vàng quấn quanh
  for (const sg of [-1, 1]) {
    s.tri(cx + sg * 28, 48 + bob, cx + sg * 42, 90, cx + sg * 30, 92, DARK);
    s.tri(cx + sg * 28, 48 + bob, cx + sg * 20, 56, cx + sg * 30, 92, DARK_L);
    for (let k = 0; k < 4; k++)
      s.ring(cx + sg * (31 + k * 2.6), 58 + bob + k * 8.4, 3.4, 1.2, GOLD, 255);
    s.circle(cx + sg * 37, 90, 3.6, DARK_L);
  }
  for (let k = 0; k < 5; k++) s.ring(cx - 12 + k * 6, 54 + bob + (k % 2) * 2, 3, 1.1, GOLD, 255);
  s.circle(cx, 64 + bob, 5, GOLD, 120);
  s.circle(cx, 64 + bob, 2.8, GOLD_L);
  // đầu + hai sừng cong + mão lửa + mắt rỗng sáng
  s.circle(cx, 28 + bob, 11.5, DARK);
  s.circle(cx, 29 + bob, 9, DARK_L);
  s.tri(cx - 9, 26 + bob, cx - 26, 6 + bob, cx - 14, 14 + bob, DARK);
  s.tri(cx - 24, 9 + bob, cx - 30, 2 + bob, cx - 20, 6 + bob, GOLD);
  s.tri(cx + 9, 26 + bob, cx + 26, 6 + bob, cx + 14, 14 + bob, DARK);
  s.tri(cx + 24, 9 + bob, cx + 30, 2 + bob, cx + 20, 6 + bob, GOLD);
  for (const dx of [-7, -2, 3, 8])
    s.tri(
      cx + dx - 2.4,
      18 + bob,
      cx + dx + 2.4,
      18 + bob,
      cx + dx * 1.1,
      8 + bob - (dx % 2 ? 0 : 3),
      GOLD,
      235,
    );
  s.circle(cx - 4.4, 29 + bob, 3.6, GOLD, 120);
  s.circle(cx + 4.4, 29 + bob, 3.6, GOLD, 120);
  s.ellipse(cx - 4.4, 29 + bob, 2.4, 1.4, GOLD_L);
  s.ellipse(cx + 4.4, 29 + bob, 2.4, 1.4, GOLD_L);
  // chân áo tan thành khói: mờ dần ba hàng cuối
  for (let y = 92; y < 108; y++)
    for (let x = 0; x < 120; x++) {
      const i = s.idx(x, y);
      s.data[i + 3] = Math.round(s.data[i + 3] * Math.max(0.35, 1 - (y - 91) / 20));
    }
  return s;
}

// ---------------- Quái TỰ LÀM bản mới (QUYET_DINH_M3 mục 78 / 79, #1823) ----------------
// Bản vẽ lại ĐẸP HƠN của quái đang dùng, CÙNG cỡ khung, cùng hướng nhìn (ngang, quay phải), cùng đường chân và hai khung đi như `drawMonsterFrame`,
// để khi người dùng tick ở trang duyệt thì thay thẳng mà không sửa logic. CHƯA dùng trong atlas: hình thật giữ nguyên tới khi có tick (`DUYET_DO_HOA.json`).
// Xem thử: `node client/scripts/gen-assets.mjs --xem-thu-tu-lam <thư mục>` (ảnh trước / sau phóng 8 lần; không ghi gì vào `public/`).

/** Viền tối 1 px quanh thân (bỏ qua bóng đổ: điểm đen bán trong suốt): tách hình khỏi nền cỏ / đất, nét pixel-art rõ ở cỡ nhỏ. */
function outlineBody(s, hex) {
  const solid = (x, y) => {
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) return false;
    const i = s.idx(x, y);
    return s.data[i + 3] === 255;
  };
  const edge = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++)
      if (
        !solid(x, y) &&
        (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))
      )
        edge.push(x, y);
  for (let i = 0; i < edge.length; i += 2) s.set(edge[i], edge[i + 1], hex, 255);
}

/** Một chân thú nhìn ngang: đùi to, ống thon, bàn chân nhô về trước; `lift` nhấc chân (px) ở nhịp đi; `lean` đưa bàn chân lệch khỏi háng (px, dương = về trước) cho chân chếch. */
function drawBeastLeg(s, x, top, foot, wTop, wBot, lift, col, pawCol, lean = 0) {
  const y1 = foot - lift;
  const xb = x + lean;
  s.tri(x - wTop / 2, top, x + wTop / 2, top, xb + wBot / 2, y1, col);
  s.tri(x - wTop / 2, top, xb - wBot / 2, y1, xb + wBot / 2, y1, col);
  s.rect(Math.round(xb - wBot / 2), y1 - 1, wBot + 1, 2, pawCol);
}

/**
 * Sói TỰ LÀM 48x44 (cùng khung, đường chân, hai nhịp với `drawWolf`), tham số hoá bằng CHÍNH bảng `WOLF_PALETTES` của bản đang dùng: loài nào khác loài nào ở bảng màu,
 * dạng bờm (`spike` gai băng / `tuft` chỏm lông / `flame` lửa / `wind` lưỡi gió), dấu trán và hạt dưới chân. Dáng theo Hôi Lang tự làm (Q-02): lưng sẫm bụng sáng, hông + ngực nổi khối,
 * bốn chân chếch lệch pha, viền tối. Mới đăng ký Hàn Lang (Q-07); sáu sói Lang Hoang dùng lại hàm này khi tới lượt.
 */
function drawWolfTuLam(step, p) {
  const a = step % 2 === 1;
  const bob = a ? 1 : 0;
  const OUT = shadeHex(p.ear, 0.3);
  const BACK = shadeHex(p.body, 0.72);
  const MID = p.body;
  const LIGHT = p.fur;
  const BELLY = p.belly;
  const s = new Surface(48, 44);
  s.ellipse(24, 38, 16, 4, 0x000000, 65);
  // hạt dưới chân theo loài (bán trong: vẽ TRƯỚC thân để không pha lên viền)
  if (p.ground === "frost") {
    s.ellipse(22, 37.6, 15, 1.6, p.groundColor, 70);
    s.circle(13, 37, 2.6, p.groundColor, 100);
    s.circle(31, 38, 2.8, p.groundColor, 90);
    s.set(8, 34 + bob, p.groundColor, 230);
    s.set(40, 35 - bob, p.groundColor, 230);
    s.set(24, 40, p.groundColor, 220);
  } else if (p.ground === "dust") {
    s.circle(12, 38, 2, p.groundColor, 100);
    s.circle(33, 38.4, 2, p.groundColor, 100);
  } else if (p.ground === "ember" || p.ground === "blood" || p.ground === "mote") {
    s.circle(14, 38, 1.4, p.groundColor, 170);
    s.circle(30, 39, 1.6, p.groundColor, 150);
    s.set(22, 40 - bob, p.groundColor, 230);
  } else if (p.ground === "wind") {
    s.line(4, 33, 12, 33, p.groundColor, 1, 150);
    s.line(1, 37, 9, 37, p.groundColor, 1, 110);
  }
  // đuôi bông cụp chếch xuống, chóp sáng
  const ty = a ? 1 : -1;
  s.ellipse(8.4, 24 + ty, 5.4, 3.2, p.tail);
  s.ellipse(7, 23 + ty, 4, 1.7, MID);
  s.ellipse(4.2, 25.6 + ty, 2.4, 1.8, p.tailTip);
  // hai chân bên kia (tối)
  drawBeastLeg(s, 15, 28, 36, 4.6, 2.2, a ? 0 : 2, p.legD, p.legD, a ? -2 : 2.4);
  drawBeastLeg(s, 31, 28, 36, 4.6, 2.2, a ? 2 : 0, p.legD, p.legD, a ? 2.6 : -2);
  // thân: khối giữa, lưng sẫm, bụng sáng; hông sau tròn
  s.ellipse(22, 25 + bob, p.heavy ? 13 : 12, p.heavy ? 7.4 : 6.6, MID);
  s.ellipse(21, 21.8 + bob, 10.6, 3, BACK);
  s.ellipse(22.6, 29.4 + bob, 8.4, 2.2, BELLY);
  s.ellipse(13.6, 25 + bob, 5.4, 5.8, MID);
  s.ellipse(13, 22.6 + bob, 4.2, 2.6, BACK);
  // ngực + bờm cổ sáng
  s.ellipse(30.6, 24 + bob, 6, 6.8, LIGHT);
  s.ellipse(31.6, 27.6 + bob, 4, 3, BELLY);
  // bờm dọc sống lưng theo loài (cao dần về phía gáy)
  const spine = [
    [16, 0],
    [20.5, 1],
    [25, 2],
    [29.5, 3],
  ];
  for (const [x, i] of spine) {
    const y0 = 20.6 + bob;
    if (p.mane === "spike") {
      const hgt = (p.heavy ? 8 : 6) + i;
      s.tri(x - 2, y0, x + 2, y0, x - 1.2, y0 - hgt, p.maneA);
      if (p.maneB !== p.maneA)
        s.tri(x - 1.4, y0 - hgt + 3, x + 0.4, y0 - hgt + 3, x - 1.2, y0 - hgt, p.maneB);
    } else if (p.mane === "tuft") {
      s.tri(x - 2, y0, x + 2, y0, x - 1.2, y0 - 2 - (i > 0 ? 1 : 0), p.maneA);
    } else if (p.mane === "flame") {
      s.tri(x - 2.6, y0, x + 2.6, y0, x - 0.6 + ty, y0 - 7 - i, p.maneA);
      s.tri(x - 1.2, y0, x + 1.4, y0, x - 0.4 + ty, y0 - 4 - i, p.maneB);
    } else if (p.mane === "wind") {
      s.tri(x - 1, y0, x + 3, y0, x - 7, y0 - 7 - i, p.maneA);
      s.line(x - 5.6, y0 - 6 - i, x + 1, y0 - 1, p.maneB, 1);
    }
  }
  // hai chân bên này (sáng), bàn chân sáng
  drawBeastLeg(s, 17, 29, 36, 5.2, 2.4, a ? 2 : 0, MID, BELLY, a ? 2.4 : -2.4);
  drawBeastLeg(s, 33, 29, 36, 5.2, 2.4, a ? 0 : 2, LIGHT, BELLY, a ? -2 : 2.6);
  // đầu: tai nhọn (tai xa tối), sọ, trán sẫm, má sáng, mõm dài, mũi tối
  const hy = 17 + (a ? 0 : 1);
  s.tri(31.6, hy - 3, 32.6, hy - 10, 36, hy - 4, p.ear);
  s.tri(35.4, hy - 3.6, 38, hy - 10.6, 40, hy - 3, MID);
  s.tri(36.6, hy - 4.2, 38, hy - 8, 39, hy - 4, shadeHex(BELLY, 0.86));
  s.ellipse(37, hy, p.heavy ? 6.6 : 6, p.heavy ? 5.6 : 5, p.head);
  s.ellipse(36.4, hy - 2.6, 4.6, 1.8, BACK);
  s.ellipse(37.6, hy + 2.4, 4, 2, LIGHT);
  s.tri(39.4, hy - 2, 45, hy + 1.6, 39.4, hy + 3.6, LIGHT);
  s.tri(39.8, hy + 1.6, 44.4, hy + 2.2, 39.8, hy + 4, BELLY);
  s.rect(44, hy, 2, 2, OUT);
  // dấu trên trán
  if (p.mark && p.mark.kind === "crescent") {
    s.circle(34.6, hy - 2.6, 2, p.mark.color);
    s.circle(35.6, hy - 3, 1.7, BACK);
  } else if (p.mark && p.mark.kind === "scar") {
    s.line(34, hy - 4, 39, hy + 1, p.mark.color, 1);
  }
  // mắt phát sáng dưới mày tối (đốm lõi sáng), nanh
  s.rect(38, hy - 2, 4, 1, OUT);
  s.rect(39, hy - 1, 2, 2, p.eyeGlow);
  s.set(40, hy - 1, p.eyeCore);
  s.rect(42, hy + 4, 1, 2, p.fang);
  outlineBody(s, OUT);
  return s;
}

/**
 * Hạt tộc TỰ LÀM CHỜ DUYỆT (Q-31..36, #2378; vẽ ở `quai-tu-lam/hat.mjs`): CHỈ ra trang duyệt (`--tu-lam`, `--xem-thu-tu-lam`), KHÔNG vào gói
 * `atlas:hop_the` (gói vẫn dựng từ `drawHat`) cho tới khi người dùng tick T; khi đó nối vào `drawMonsterFrameGame` (kèm ca canh ở `hat-toc-tu-lam.test.ts`).
 */
function drawHatTuLam(id, step) {
  const r = veHat(id, step);
  const s = new Surface(r.w, r.h);
  s.data.set(r.data);
  return s;
}

/**
 * Giao tộc TỰ LÀM CHỜ DUYỆT (Q-29 Huyền Băng Giao, Q-30 Hàn Giao Hộ Vệ, #2378; vẽ ở `quai-tu-lam/giao.mjs`): CHỈ ra trang duyệt (`--tu-lam`,
 * `--xem-thu-tu-lam`), KHÔNG vào gói `atlas:luyen_hu` (gói vẫn dựng từ `drawGiao`) cho tới khi người dùng tick T.
 */
function drawGiaoTuLam(id, step) {
  const r = veGiao(id, step);
  const s = new Surface(r.w, r.h);
  s.data.set(r.data);
  return s;
}

/**
 * Trùm TỰ LÀM CHỜ DUYỆT (thân trên bản đồ, T-17..29, #2378; vẽ ở `quai-tu-lam/trum.mjs`): CHỈ ra trang duyệt (`--tu-lam`, `--xem-thu-tu-lam`),
 * KHÔNG vào gói trùm (`atlas:dai_thua`, `atlas:do_kiep`...) cho tới khi người dùng tick T.
 */
function drawTrumTuLam(id, step) {
  const r = veTrum(id, step);
  const s = new Surface(r.w, r.h);
  s.data.set(r.data);
  return s;
}

/**
 * Quái yêu tộc TỰ LÀM CHỜ DUYỆT (#2556): Viên tộc Q-75..81 (`quai-tu-lam/vien.mjs`), Hổ tộc Q-68..74 (`ho.mjs`), Hùng tộc Q-61..67 (`hung.mjs`), Hồ tộc Q-49..54 (`ho-ly.mjs`), Xà tộc Q-55..60 (`xa.mjs`). CHỈ ra trang duyệt (`--tu-lam`,
 * `--xem-thu-tu-lam`); game vẫn mượn khung khác qua `art` cho tới khi người dùng tick T.
 */
const YEU_TOC_TU_LAM = [
  { ten: "vien", bang: VIEN_TU_LAM, ve: veVien, ngay: VIEN_NGAY },
  { ten: "ho", bang: HO_TU_LAM, ve: veHo, ngay: HO_NGAY },
  { ten: "hung", bang: HUNG_TU_LAM, ve: veHung, ngay: HUNG_NGAY },
  { ten: "ho-ly", bang: HO_LY_TU_LAM, ve: veHoLy, ngay: HO_LY_NGAY },
  { ten: "xa", bang: XA_TU_LAM, ve: veXa, ngay: XA_NGAY },
];
/**
 * Hình THẬT game hiện cho quái mượn `like` (khung vẽ + tên ghi ở ô "hiện tại"). `han_giao_au` có tranh riêng 54x44 ở gói `atlas:luyen_hu`, nhưng quái mượn lấy khung ở atlas CHÍNH
 * (`aliasMonsterFrames`), nơi `han_giao_au` chỉ là bí danh của Thanh Xà 64x64: nên Xà tộc trong game là hình Thanh Xà đổi màu.
 */
const HINH_MUON = {
  lang: { khung: "lang", ten: "Hôi Lang" },
  ho: { khung: "ho", ten: "Hắc Hổ" },
  han_giao_au: { khung: "thanh_xa", ten: "Thanh Xà" },
};
function drawYeuTocTuLam(ve, id, step) {
  const r = ve(id, step);
  const s = new Surface(r.w, r.h);
  s.data.set(r.data);
  return s;
}

/** Hình ĐANG hiện trong game của quái mượn hình (`art: { like, tint }`): khung `HINH_MUON[like]` nhân màu `tint` (như `Sprite.setTint`). */
function drawMuonHinh(like, tint, step) {
  const s = drawMonsterFrameGame(HINH_MUON[like].khung, step);
  const t = [(tint >> 16) & 255, (tint >> 8) & 255, tint & 255];
  for (let i = 0; i < s.data.length; i += 4)
    for (let c = 0; c < 3; c++) s.data[i + c] = Math.round((s.data[i + c] * t[c]) / 255);
  return s;
}

function drawMonsterFrameTuLam(id, step) {
  // Nhịp đi hai khung: cặp chân chéo đổi nhau, thân nhún 1 px, đuôi và đầu lệch pha
  const a = step % 2 === 1;
  const bob = a ? 1 : 0;
  // Hàn Lang (48x44): sói băng lam nhạt, gai băng dọc sống lưng, mắt lam sáng, sương lạnh dưới chân
  if (id === "han_lang") return drawWolfTuLam(step, WOLF_PALETTES.han_lang);
  // Sáu sói Lang Hoang (Q-13..18): CÙNG dáng Hàn Lang tự làm, mỗi loài đọc đúng bảng màu / dạng bờm / dấu trán / hạt dưới chân của mình ở `WOLF_PALETTES`
  if (id === "da_lang") return drawWolfTuLam(step, WOLF_PALETTES.da_lang);
  if (id === "hac_phong_lang") return drawWolfTuLam(step, WOLF_PALETTES.hac_phong_lang);
  if (id === "huyet_nguyet_lang") return drawWolfTuLam(step, WOLF_PALETTES.huyet_nguyet_lang);
  if (id === "xich_diem_lang") return drawWolfTuLam(step, WOLF_PALETTES.xich_diem_lang);
  // B góp ý ở #1850: sẹo Thương Nguyệt Lang mờ, mắt tím nhạt của Ngân Nguyệt Lang chìm vào đầu sáng (nhìn như nhắm mắt). Đè màu RIÊNG cho bản tự làm (KHÔNG sửa `WOLF_PALETTES`:
  // bảng đó là của hình đang dùng trong game): sẹo sẫm hơn hẳn, mắt tím đậm
  if (id === "thuong_nguyet_lang")
    return drawWolfTuLam(step, {
      ...WOLF_PALETTES.thuong_nguyet_lang,
      mark: { kind: "scar", color: 0x1c322c },
    });
  if (id === "ngan_nguyet_lang")
    return drawWolfTuLam(step, { ...WOLF_PALETTES.ngan_nguyet_lang, eyeGlow: 0x6a3fd8 });
  if (id === "tho") {
    // Linh Thố (32x32): thỏ trắng ngà nhìn sang phải, tai dài lòng hồng, mắt hồng ngọc, đuôi bông, đốm linh quang ngọc trên trán. Nhịp 0 ngồi thu mình, nhịp 1 bật nhảy
    // (cả thân nhấc 2 px, chân sau duỗi ra sau, chân trước vươn tới) như bản đang dùng nhấc thân ở nhịp lẻ.
    const OUT = 0x3a3038;
    const FUR = 0xf3ede0;
    const SHADE = 0xd3c8ba;
    const WHITE = 0xffffff;
    const PINK = 0xebb3b8;
    const s = new Surface(32, 32);
    s.ellipse(16, 27, a ? 7 : 9, a ? 2 : 3, 0x000000, 60);
    const dy = a ? -2 : 0;
    // cục đuôi bông tròn trắng nhô hẳn ra sau mông (nét nhận biết "thố" ở cỡ nhỏ)
    s.circle(8.4, 21 + dy, 3.2, WHITE);
    s.set(7, 23 + dy, SHADE);
    s.set(8, 23 + dy, SHADE);
    // chân sau: ngồi thì bàn chân dài áp đất, nhảy thì duỗi ra sau
    if (a) {
      s.ellipse(11, 24.6 + dy, 3.2, 1.3, SHADE);
      s.ellipse(13.4, 22.6 + dy, 3.2, 2.6, FUR);
    } else {
      s.ellipse(13.6, 25.4, 3.6, 1.3, SHADE);
    }
    // mông tròn + thân, lưng có bóng, bụng trắng
    s.ellipse(14, 20.2 + dy, 4.6, 5.4, FUR);
    s.ellipse(17, 20 + dy, 5.6, 5.8, FUR);
    s.ellipse(14.6, 15.8 + dy, 3.6, 1.3, SHADE);
    s.ellipse(17, 23.6 + dy, 4, 1.8, WHITE);
    // bóng ở khe giữa mông và cục đuôi: đuôi đọc ra là một cục riêng
    s.rect(10, 19 + dy, 1, 4, SHADE);
    s.set(11, 23 + dy, SHADE);
    // chân trước
    if (a) {
      s.ellipse(22.6, 23.6 + dy, 2.6, 1.2, FUR);
      s.set(25, 24 + dy, SHADE);
    } else {
      s.rect(20, 23, 2, 4, FUR);
      s.rect(22, 24, 1, 3, SHADE);
    }
    // tai dài hơi ngả sau (tai xa tối hơn), lòng tai hồng
    s.ellipse(19.4, 9 + dy, 1.7, 4.6, SHADE);
    s.ellipse(19.4, 9.4 + dy, 0.7, 3.2, PINK);
    s.ellipse(23, 8.6 + dy, 1.8, 4.6, FUR);
    s.ellipse(23, 9 + dy, 0.8, 3.4, PINK);
    // đầu, má trắng, mũi hồng, mắt hồng ngọc có đốm sáng, đốm linh quang trên trán
    s.circle(22.4, 15.6 + dy, 4.8, FUR);
    s.ellipse(23.6, 17.6 + dy, 3, 1.8, WHITE);
    s.set(27, 16 + dy, 0xe58fa0);
    s.rect(24, 14 + dy, 2, 2, 0xd93848);
    s.set(24, 14 + dy, WHITE);
    s.set(21, 12 + dy, 0x8fe0c8);
    s.set(22, 11 + dy, 0xc8f5e6);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "suong_ho") {
    // Sương Hồ (40x40): hồ ly sương thân thon màu băng nhạt, hai đuôi bông chóp sáng, tai lớn lòng hồng, mắt lục lam, đốm sương trên trán, làn sương quanh chân
    const OUT = 0x24323c;
    const DARK = 0x7f9cab;
    const MID = 0xb4cfd9;
    const LIGHT = 0xd6e8ee;
    const BELLY = 0xf2fafc;
    const s = new Surface(40, 40);
    s.ellipse(20, 34, 12, 3, 0x000000, 60);
    // làn sương mờ sau chân (vẽ trước thân để không pha màu lên viền)
    s.ellipse(20, 33.6, 14, 1.8, 0xeaf6fa, 85);
    s.circle(11, 33, 3, 0xffffff, 70);
    s.circle(30, 33.4, 2.6, 0xffffff, 60);
    // hai đuôi bông xoè lệch pha, chóp sáng
    const ty = a ? 1 : -1;
    // quầng sương băng quanh hai đuôi (hai lớp, nhạt dần ra ngoài; cũng vẽ trước thân)
    s.circle(9.6, 19.6 + ty * 0.5, 8.6, 0xf4fcff, 130);
    s.circle(8, 13 + ty, 3.4, 0xffffff, 150);
    s.circle(13.4, 11.6 + ty, 1.8, 0xffffff, 150);
    // mấy điểm sáng rời (tinh thể sương): gần đục nhưng KHÔNG 255 để `outlineBody` không viền chúng
    s.set(16, 9 - ty, 0xffffff, 235);
    s.set(4, 9 + ty, 0xffffff, 235);
    s.set(11, 8 + ty, 0xffffff, 235);
    s.set(18, 13 - ty, 0xffffff, 220);
    s.set(11, 30 + ty, 0xffffff, 220);
    s.ellipse(8.6, 25.4 - ty * 0.5, 5, 2.6, DARK);
    s.circle(4.8, 26 - ty * 0.5, 2, BELLY);
    s.ellipse(8.6, 18.4 + ty, 5, 2.8, MID);
    s.ellipse(8, 17.6 + ty, 3.6, 1.2, LIGHT);
    s.circle(4.6, 15.6 + ty, 2.6, BELLY);
    s.circle(5.6, 17.4 + ty, 2, LIGHT);
    // hai chân bên kia (tối hơn)
    drawBeastLeg(s, 14.4, 25, 33, 3, 1.6, a ? 0 : 2, DARK, DARK, a ? -2 : 2.4);
    drawBeastLeg(s, 26.4, 25, 33, 3, 1.6, a ? 2 : 0, DARK, DARK, a ? 2.6 : -2);
    // thân thon: lưng sẫm mảnh, bụng trắng băng, hông sau tròn
    s.ellipse(19, 22.4 + bob, 9, 4.6, MID);
    s.ellipse(16.4, 19.6 + bob, 5.6, 2.6, MID);
    s.ellipse(17.6, 18.4 + bob, 6.6, 1.5, DARK);
    s.ellipse(19.6, 25.4 + bob, 6.4, 1.6, BELLY);
    s.ellipse(12.4, 22.4 + bob, 4, 4.4, MID);
    // bờm ngực xù sáng
    s.ellipse(26, 21.4 + bob, 4.4, 5, LIGHT);
    s.ellipse(27, 24 + bob, 3, 2.4, BELLY);
    // hai chân bên này (sáng hơn), bàn chân trắng
    drawBeastLeg(s, 15.6, 26, 33, 3.4, 1.6, a ? 2 : 0, MID, BELLY, a ? 2.4 : -2.4);
    drawBeastLeg(s, 28, 26, 33, 3.4, 1.6, a ? 0 : 2, LIGHT, BELLY, a ? -2 : 2.6);
    // đầu nhỏ, má xù trắng, mõm nhọn dài, mũi sẫm
    const hy = 15 + (a ? 0 : 1);
    s.ellipse(30.4, hy, 5.2, 4.4, MID);
    s.ellipse(30, hy + 2.4, 4.2, 2, BELLY);
    s.tri(33.6, hy - 0.8, 37.4, hy + 1.6, 33.6, hy + 3, LIGHT);
    s.set(37, hy + 1, OUT);
    // hai tai lớn nhọn (tai xa tối hơn), lòng tai hồng
    s.tri(26.4, hy - 2, 27, hy - 9.6, 30.4, hy - 3, DARK);
    s.tri(30, hy - 3, 32.6, hy - 10, 34.2, hy - 2.4, MID);
    s.tri(31, hy - 3.6, 32.4, hy - 7.6, 33.2, hy - 3.4, 0xeab3c0);
    // mắt lục lam có đốm sáng, đốm sương trên trán
    s.rect(32, hy - 1, 2, 2, 0x4fe0c0);
    s.set(32, hy - 1, 0xffffff);
    s.set(30, hy - 2, 0x9fe8f5);
    s.set(29, hy - 1, 0x9fe8f5);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "phong_nha") {
    // Phong Nha (44x44): chim săn lông thép bạc xám nhìn sang phải, ba lông cánh dựng như lưỡi dao có sống sáng, mào gáy nhọn, mỏ quặp + vuốt vàng kim, mắt vàng dưới mày tối, vệt gió sau cánh
    const OUT = 0x1d2029;
    const DARK = 0x6a707c;
    const MID = 0x9aa0ab;
    const LIGHT = 0xc9ccd6;
    const WHITE = 0xeef0f4;
    const GOLD = 0xe8c25a;
    const GOLD_D = 0xb08a2a;
    const s = new Surface(44, 44);
    s.ellipse(22, 38, 14, 4, 0x000000, 65);
    const wy = a ? -1 : 1;
    const sh = a ? -1 : 1;
    // vệt gió mờ sau cánh (vẽ trước thân để không pha màu lên viền)
    s.line(1, 13 + wy, 7, 13 + wy, WHITE, 1, 130);
    s.line(2, 19 - wy, 6, 19 - wy, WHITE, 1, 110);
    s.line(1, 25 + wy, 5, 25 + wy, WHITE, 1, 90);
    // cánh bên kia (tối) + đuôi hai lưỡi
    s.tri(12, 23 + bob, 9, 8 + wy, 21, 19 + bob, DARK);
    s.tri(5, 31 - wy, 15, 25 + bob, 15, 33 + bob, DARK);
    s.tri(8, 35, 16, 29 + bob, 17, 34 + bob, MID);
    s.line(6, 31 - wy, 14, 27 + bob, LIGHT, 1);
    // chân: ống vàng, bàn vuốt xoè (chân bên kia sẫm hơn, lệch pha)
    s.rect(18 + sh, 31, 2, 5, GOLD_D);
    s.rect(16 + sh, 36, 6, 1, GOLD_D);
    s.rect(24 - sh, 31, 2, a ? 4 : 5, GOLD);
    s.rect(22 - sh, a ? 35 : 36, 7, 1, GOLD);
    // thân: lưng sẫm, ngực sáng có vảy lông
    s.ellipse(22, 24 + bob, 10, 7.4, MID);
    s.ellipse(17, 20.6 + bob, 6, 3, DARK);
    s.ellipse(25.4, 25.6 + bob, 6.4, 5.6, LIGHT);
    s.ellipse(26.4, 26.8 + bob, 4, 3.4, WHITE);
    for (const [x, y] of [
      [23, 25],
      [26, 24],
      [28, 27],
      [24, 28],
      [27, 29],
    ]) {
      s.set(x, y + bob, MID);
      s.set(x + 1, y + 1 + bob, MID);
    }
    // cánh bên này: ba lông lưỡi dao xoè như quạt, mép trước có sống sáng, khe tối giữa các lông
    s.tri(12, 25 + bob, 8, 7 + wy, 19, 20 + bob, MID);
    s.tri(15, 23 + bob, 14, 4 + wy, 23, 19 + bob, LIGHT);
    s.tri(19, 21 + bob, 21, 6 + wy, 26, 19 + bob, WHITE);
    s.line(12, 24 + bob, 8.4, 9 + wy, WHITE, 1);
    s.line(15.4, 22 + bob, 14.4, 6 + wy, WHITE, 1);
    s.line(18, 21 + bob, 14.6, 8 + wy, DARK, 1);
    s.line(22, 20 + bob, 20.6, 9 + wy, MID, 1);
    // cổ + đầu, mào gáy nhọn, đỉnh đầu sẫm
    const hy = 16 + (a ? 0 : 1);
    s.ellipse(28.6, hy + 4, 4.4, 5, LIGHT);
    s.tri(27, hy - 3, 24.6, hy - 8, 30, hy - 4, DARK);
    s.tri(28.6, hy - 4, 28, hy - 9.4, 31.4, hy - 4.6, MID);
    s.circle(31.4, hy, 5.2, LIGHT);
    s.ellipse(30.4, hy - 3, 4, 1.8, MID);
    s.ellipse(32, hy + 3, 3, 1.4, WHITE);
    // mỏ quặp vàng kim, đầu mỏ sẫm
    s.tri(35, hy - 2.4, 41, hy + 1.6, 35, hy + 3, GOLD);
    s.tri(38.6, hy + 1, 41, hy + 1.6, 39.4, hy + 5, GOLD_D);
    s.set(37, hy - 1, GOLD_D);
    // mắt vàng dưới mày tối
    s.rect(31, hy - 2, 4, 1, OUT);
    s.rect(32, hy - 1, 2, 2, 0xffe066);
    s.set(33, hy, OUT);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "cot_tuong") {
    // Cốt Tượng (56x52): voi xương khổng lồ nhìn sang phải: lồng sườn hở thấy khoang tối, cột sống có gai đốt, xương chậu + bả vai nổi khối, bốn chân cột có khớp gối, sọ voi có hốc mắt than hồng,
    // hốc mũi, vòi xương từng đốt, hai ngà cong; tuyết phủ lưng và đỉnh sọ, đất khô bám bàn chân
    const OUT = 0x2a2118;
    const GAP = 0x4a3a2a;
    const BONE_DD = 0x9a8a6a;
    const BONE_D = 0xcdbfa0;
    const BONE = 0xe8dfc8;
    const BONE_L = 0xf7f0de;
    const TUSK = 0xfff4d8;
    const DIRT = 0x8a6a42;
    const SNOW = 0xffffff;
    const s = new Surface(56, 52);
    s.ellipse(28, 47, 22, 5, 0x000000, 70);
    const ty = a ? 1 : -1;
    /** Chân cột: ống xương, mép trái sẫm, khớp gối sáng, bàn chân bám đất khô. */
    const leg = (x, top, lift, c, cD) => {
      const y1 = 45 - lift;
      s.rect(x, top, 7, y1 - top + 1, c);
      s.rect(x, top, 2, y1 - top + 1, cD);
      s.rect(x - 1, top + 4, 9, 2, c);
      s.rect(x - 1, y1 - 1, 9, 2, DIRT);
      s.set(x + 2, y1, cD);
      s.set(x + 5, y1, cD);
    };
    // đuôi xương
    s.line(8, 25 + bob, 4, 34 + ty, BONE_D, 2);
    s.circle(4, 35 + ty, 1.8, BONE);
    // hai chân bên kia (sẫm)
    leg(13 + (a ? 1 : -1), 35, a ? 0 : 1, BONE_DD, 0x7a6c50);
    leg(34 + (a ? -1 : 1), 35, a ? 1 : 0, BONE_DD, 0x7a6c50);
    // lồng sườn: khoang tối, sống lưng, xương sườn cong có mép sáng, xương ức
    s.ellipse(25, 28 + bob, 17, 9, GAP);
    s.ellipse(25, 21.4 + bob, 17, 3.2, BONE);
    s.ellipse(24, 20.6 + bob, 13, 1.2, BONE_L);
    for (let x = 15; x <= 31; x += 5) {
      s.line(x, 22 + bob, x + 1.6, 35 + bob, BONE, 2.2);
      s.line(x - 0.6, 23 + bob, x + 0.8, 34 + bob, BONE_L, 1);
    }
    s.line(12, 36 + bob, 37, 36 + bob, BONE_D, 2);
    // gai đốt sống
    for (let x = 10; x <= 34; x += 5) s.tri(x, 19 + bob, x + 2, 15 + bob, x + 4, 19 + bob, BONE_L);
    // xương chậu + bả vai nổi khối
    s.ellipse(11.6, 27 + bob, 5.2, 7, BONE);
    s.ellipse(11, 30 + bob, 3.4, 3, BONE_D);
    s.ellipse(35, 27.4 + bob, 5.4, 7.6, BONE);
    s.ellipse(35.6, 31 + bob, 3.6, 3, BONE_D);
    // tuyết phủ lưng
    s.ellipse(22, 17.6 + bob, 8, 1.5, SNOW);
    s.ellipse(32, 17.4 + bob, 3, 1.2, SNOW);
    // hai chân bên này (sáng)
    leg(19 + (a ? -1 : 1), 36, a ? 1 : 0, BONE, BONE_D);
    leg(39 + (a ? 1 : -1), 36, a ? 0 : 1, BONE, BONE_D);
    // sọ voi: tấm xương tai phía sau, vòm sọ sáng, má sẫm, tuyết trên đỉnh
    const hy = 22 + (a ? 0 : 1);
    s.ellipse(36.4, hy - 2, 3.6, 5.6, BONE_D);
    s.ellipse(43, hy, 8.6, 8, BONE);
    s.ellipse(41.6, hy - 4.4, 5, 2.4, BONE_L);
    s.ellipse(45.4, hy + 3.6, 4, 3.6, BONE_D);
    s.ellipse(42, hy - 7.4, 4, 1.3, SNOW);
    // ngà bên kia (sẫm), vòi xương từng đốt, ngà bên này cong vểnh
    s.tri(44, hy + 7, 52, hy + 14, 46, hy + 10, BONE_D);
    for (let i = 0; i < 5; i++)
      s.circle(
        50 + i * 0.3,
        hy + 6.6 + i * 2.6 + (i > 2 ? ty * 0.5 : 0),
        1.7,
        i % 2 ? BONE_D : BONE,
      );
    s.tri(41, hy + 5.6, 53, hy + 10, 42, hy + 8.6, TUSK);
    s.tri(49, hy + 8.4, 53.4, hy + 7, 53, hy + 10, TUSK);
    // hốc mắt than hồng, hốc mũi
    s.circle(45, hy - 1, 3, 0x3a2a1c);
    s.rect(44, hy - 2, 2, 2, 0xff5a3a);
    s.set(45, hy - 2, 0xffb080);
    s.ellipse(49.4, hy + 2, 1.5, 2.2, 0x3a2a1c);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "doc_tuoc") {
    // Độc Tước (36x36): sẻ độc nhỏ nhìn sang phải: lông lục thẫm lưng sẫm, bụng vàng nhạt, cánh xếp có vạch sáng + hai lông cánh vểnh, mào gáy, mỏ cam, mắt đỏ dưới mày tối,
    // túi độc tím phập phồng ở cổ họng (quầng tím mờ), giọt độc xanh trước mỏ
    const OUT = 0x16241a;
    const DARK = 0x3f6e34;
    const MID = 0x5f9a4a;
    const LIGHT = 0x86bf66;
    const BELLY = 0xd7e89a;
    const BELLY_D = 0xb4c877;
    const ORANGE = 0xe8a33a;
    const ORANGE_D = 0xb8772a;
    const SAC = 0x9a5fc8;
    const s = new Surface(36, 36);
    s.ellipse(18, 31, 11, 3, 0x000000, 60);
    const wy = a ? -1 : 1;
    const sh = a ? -1 : 1;
    const hy = 12 + (a ? 0 : 1);
    // quầng tím của túi độc + giọt độc (bán trong: vẽ trước thân để không pha lên viền)
    s.circle(26.6, hy + 6.4, a ? 5 : 4.2, 0xbf8aff, 80);
    s.circle(32.4, hy + 9 + (a ? 1 : 0), 1.1, 0x8fe35a, 220);
    // đuôi hai lớp
    s.tri(3, 24 - wy, 12, 19 + bob, 12, 26 + bob, DARK);
    s.tri(5, 27, 12, 22 + bob, 13, 27 + bob, MID);
    // chân mảnh màu cam, bàn chân xoè (chân bên kia sẫm, lệch pha)
    s.rect(15 + sh, 25, 1, 4, ORANGE_D);
    s.rect(13 + sh, 29, 4, 1, ORANGE_D);
    s.rect(20 - sh, 25, 1, a ? 3 : 4, ORANGE);
    s.rect(19 - sh, a ? 28 : 29, 4, 1, ORANGE);
    // thân tròn: lưng sẫm, bụng vàng nhạt có bóng dưới
    s.ellipse(17.6, 19.4 + bob, 9, 6.6, MID);
    s.ellipse(20, 21.8 + bob, 6.4, 4.2, BELLY);
    s.ellipse(19, 24.2 + bob, 4.4, 1.3, BELLY_D);
    // cánh xếp bên sườn + hai lông cánh vểnh, vạch sáng trên cánh
    s.tri(8, 19 + bob, 5, 10 + wy, 15, 16 + bob, DARK);
    s.tri(11, 18 + bob, 11, 8 + wy, 18, 15 + bob, 0x4f8640);
    s.ellipse(12.6, 19 + bob, 5, 3.2, DARK);
    s.line(9, 18 + bob, 6, 12 + wy, LIGHT, 1);
    s.line(9, 20 + bob, 16, 18.4 + bob, LIGHT, 1);
    // đầu: mào gáy, đỉnh đầu sẫm, má sáng
    s.tri(21, hy - 3, 20, hy - 8, 24, hy - 4, DARK);
    s.circle(25.4, hy, 4.8, MID);
    s.ellipse(24.4, hy - 3, 3.4, 1.6, DARK);
    s.ellipse(26, hy + 2, 3, 1.6, LIGHT);
    // mỏ cam ngắn nhọn
    s.tri(29, hy - 1.6, 33.4, hy + 0.6, 29, hy + 2.6, ORANGE);
    s.set(31, hy + 1, ORANGE_D);
    // túi độc tím phập phồng ở cổ họng, đốm sáng
    s.circle(26.6, hy + 6.4, a ? 3 : 2.5, SAC);
    s.set(26, hy + 5, 0xd0a8ff);
    s.set(27, hy + 5, 0xd0a8ff);
    // mắt đỏ dưới mày tối
    s.rect(25, hy - 3, 4, 1, OUT);
    s.rect(26, hy - 2, 2, 2, 0xff4d5a);
    s.set(27, hy - 1, OUT);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "mang") {
    // Xích Mãng (trùm 64x64): mãng xà đỏ cuộn ba tầng (tầng dưới sẫm, lên cao sáng dần), vảy vàng kim dọc thân, cổ vươn lên có yếm bụng ngà chia đốt, mang bành rắn hổ có vòng vàng,
    // hai sừng vàng kim, mắt hoàng kim con ngươi dọc dưới mày tối, lưỡi chẻ; nhịp 1 tầng giữa + đầu nhún 1 px, chóp đuôi vẫy
    const OUT = 0x2a0a0c;
    const DD = 0x6e1418;
    const D = 0x8f1d21;
    const M = 0xb3262a;
    const L = 0xc93236;
    const HL = 0xe65a50;
    const GOLD = 0xe8c25a;
    const GOLD_L = 0xffe9a0;
    const BELLY = 0xf0d9a0;
    const s = new Surface(64, 64);
    s.ellipse(32, 54, 24, 7, 0x000000, 80);
    const k = a ? 1 : 0;
    const ty = a ? 1 : -1;
    // chóp đuôi thò ra bên trái
    s.line(11, 49, 5, 45 + ty, D, 3);
    s.line(5, 45 + ty, 6, 40 + ty, M, 2);
    // tầng dưới: sẫm, mặt trên sáng hơn, gầm tối, hàng vảy vàng
    s.ellipse(30, 46, 20, 7, D);
    s.ellipse(29, 43, 16, 2.4, M);
    s.ellipse(31, 50, 15, 2, DD);
    for (let x = 14; x <= 46; x += 5) {
      s.circle(x, 46.4, 1.4, GOLD);
      s.set(x, 45, GOLD_L);
    }
    // tầng giữa
    s.ellipse(32, 37 + k, 16, 6.2, M);
    s.ellipse(32, 40.6 + k, 13, 1.8, D);
    s.ellipse(31, 34.2 + k, 12, 1.8, L);
    for (let x = 20; x <= 44; x += 6) {
      s.circle(x, 37.6 + k, 1.3, GOLD);
      s.set(x, 36 + k, GOLD_L);
    }
    // tầng trên
    s.ellipse(30, 28, 12, 5.4, L);
    s.ellipse(30, 31, 9.6, 1.6, M);
    s.ellipse(29, 25.4, 8, 1.5, HL);
    for (let x = 22; x <= 34; x += 6) s.circle(x, 28.4, 1.1, GOLD);
    // cổ vươn lên, yếm bụng ngà chia đốt phía trước
    s.line(34, 27, 36, 18 + k, M, 7);
    s.line(37.6, 27, 39.4, 19 + k, BELLY, 3);
    for (let y = 20; y <= 26; y += 2) s.rect(36, y + k, 5, 1, 0xc9a86a);
    // mang bành: vành sẫm, lòng sáng hơn, hai vòng vàng
    s.ellipse(35.6, 15 + k, 10.6, 7.6, D);
    s.ellipse(36, 15.4 + k, 8.2, 5.6, M);
    s.ring(29.6, 16 + k, 1.7, 1, GOLD, 255);
    s.ring(36, 20 + k, 1.5, 1, GOLD, 255);
    // sừng vàng kim (vẽ trước sọ để gốc sừng nằm sau đầu)
    s.tri(34, 10 + k, 31.4, 2.6 + k, 37.4, 9 + k, GOLD);
    s.tri(39.4, 9 + k, 40, 2 + k, 43.4, 9.6 + k, GOLD);
    s.line(33.4, 9 + k, 31.8, 4 + k, GOLD_L, 1);
    s.line(40, 8 + k, 40.2, 3.4 + k, GOLD_L, 1);
    // đầu: sọ, mõm, hàm dưới ngà
    s.ellipse(40, 13 + k, 6, 4.6, L);
    s.ellipse(39, 10.6 + k, 4, 1.4, HL);
    s.ellipse(44.6, 14.4 + k, 3.6, 2.6, L);
    s.ellipse(43.6, 16.6 + k, 3.6, 1.1, BELLY);
    s.set(47, 14 + k, DD);
    // mắt hoàng kim con ngươi dọc dưới mày tối
    s.rect(41, 11 + k, 5, 1, OUT);
    s.rect(42, 12 + k, 3, 2, 0xffe066);
    s.rect(43, 12 + k, 1, 2, OUT);
    outlineBody(s, OUT);
    // lưỡi chẻ: vẽ SAU viền, bán trong (200: ba nét chồng nhau ở chỗ chẻ vẫn chưa thành 255 nên không bị tính là thân) và bắt đầu ngoài viền mõm
    s.line(50, 16 + k, 55, 15.4 + k, 0xff4d6d, 1.4, 200);
    s.line(55, 15.4 + k, 58, 13.4 + k, 0xff4d6d, 1, 200);
    s.line(55, 15.4 + k, 58, 17.4 + k, 0xff4d6d, 1, 200);
    return s;
  }
  if (id === "hac_giao") {
    // Hắc Giao (trùm 80x72): giao long đen biếc cuộn ba tầng (dưới sẫm, lên cao sáng dần), vảy ánh lam, vây lưng răng cưa sau gáy + vai, cổ vươn có yếm bụng xám lam chia đốt,
    // đầu dài mõm nhọn, hai sừng ngà chẻ nhánh, bờm lam sau gáy, mắt lam phát sáng dưới mày tối, nanh trắng, một chân trước có vuốt bấu lên thân; râu dài bán trong vẽ SAU viền;
    // nhịp 1 tầng giữa + đầu nhún 1 px, chóp đuôi vẫy
    const OUT = 0x0a1018;
    const DD = 0x111c28;
    const D = 0x16222f;
    const M = 0x1d3550;
    const L = 0x24465f;
    const HL = 0x2e5a7a;
    const SC = 0x3e7a9a;
    const SC_L = 0x4a90b0;
    const CYAN = 0x6fc3e6;
    const HORN = 0xd9e3ea;
    const HORN_D = 0xa9b8c4;
    const BELLY = 0x8fb4c4;
    const s = new Surface(80, 72);
    s.ellipse(40, 64, 30, 8, 0x000000, 80);
    const k = a ? 1 : 0;
    const ty = a ? 1 : -1;
    // chóp đuôi thò ra bên trái, có vây đuôi
    s.line(13, 56, 7, 50 + ty, D, 3);
    s.line(7, 50 + ty, 8, 45 + ty, M, 2);
    s.tri(8, 46 + ty, 4, 40 + ty, 11, 41 + ty, SC);
    // vây lưng răng cưa nhô sau vai tầng giữa (vẽ trước để gốc vây nằm sau thân)
    s.tri(19, 43 + k, 14, 34 + k, 25, 38 + k, SC);
    s.tri(24, 38 + k, 21, 30 + k, 31, 35 + k, SC);
    // tầng dưới: sẫm, mặt trên sáng hơn, gầm tối, hàng vảy lam
    s.ellipse(36, 53, 26, 9, D);
    s.ellipse(35, 48.6, 21, 2.8, M);
    s.ellipse(37, 58.4, 20, 2.4, DD);
    for (let x = 16; x <= 56; x += 6) {
      s.circle(x, 54, 1.8, SC);
      s.set(x, 52, SC_L);
    }
    // tầng giữa
    s.ellipse(40, 42 + k, 21, 8, M);
    s.ellipse(40, 47 + k, 17, 2, D);
    s.ellipse(39, 37.6 + k, 16, 2.2, L);
    for (let x = 24; x <= 54; x += 6) {
      s.circle(x, 42.6 + k, 1.6, SC);
      s.set(x, 41 + k, SC_L);
    }
    // vây gáy (sau cổ)
    s.tri(38, 27, 34, 18 + k, 44, 22 + k, SC);
    s.tri(42, 21 + k, 40, 13 + k, 47, 17 + k, SC);
    // tầng trên
    s.ellipse(37, 31, 15, 7, L);
    s.ellipse(37, 35, 12, 1.8, M);
    s.ellipse(36, 27.4, 10, 1.8, HL);
    for (let x = 28; x <= 40; x += 6) s.circle(x, 31.4, 1.4, SC);
    // cổ vươn lên, yếm bụng xám lam chia đốt phía trước
    s.line(44, 30, 49, 20 + k, M, 9);
    s.line(49, 31, 53, 23 + k, BELLY, 3);
    for (let y = 24; y <= 30; y += 2) s.rect(47, y + k, 7, 1, 0x5f8496);
    // chân trước bấu lên tầng giữa: bàn chân + ba vuốt ngà
    s.ellipse(57, 37 + k, 4.4, 3, L);
    s.ellipse(56.4, 35.6 + k, 2.6, 1, HL);
    s.ellipse(57, 39.4 + k, 4, 0.8, D);
    for (let i = 0; i < 3; i++) s.rect(54 + i * 3, 40 + k, 1, 3, HORN);
    // bờm lam sau gáy
    s.tri(45, 13 + k, 38, 11 + k, 45, 18 + k, SC_L);
    s.tri(45, 17 + k, 39, 19 + k, 46, 22 + k, SC);
    // hai sừng ngà chẻ nhánh (vẽ trước sọ để gốc sừng nằm sau đầu)
    s.tri(47, 12 + k, 42, 3 + k, 51, 11 + k, HORN);
    s.tri(44.6, 8 + k, 39.6, 7 + k, 45.6, 10 + k, HORN);
    s.tri(53, 11 + k, 53.4, 3 + k, 58, 11 + k, HORN);
    s.tri(55, 7 + k, 59.6, 4.6 + k, 56.4, 9 + k, HORN);
    s.line(46.4, 11 + k, 43, 5 + k, HORN_D, 1);
    s.line(54, 10 + k, 54, 5 + k, HORN_D, 1);
    // đầu: sọ, mõm dài, hàm dưới
    s.ellipse(52, 17 + k, 9, 6.5, L);
    s.ellipse(51, 13.2 + k, 6, 1.6, HL);
    s.ellipse(61, 19 + k, 7, 3.8, L);
    s.ellipse(61, 17 + k, 5, 1.1, HL);
    s.ellipse(59.6, 22.6 + k, 6, 1.5, M);
    s.set(66, 18 + k, OUT);
    // mắt lam phát sáng dưới mày tối
    s.circle(56, 16 + k, 3.4, CYAN, 90);
    s.rect(54, 14 + k, 5, 1, OUT);
    s.rect(55, 15 + k, 3, 2, 0xcff4ff);
    s.set(57, 15 + k, OUT);
    // nanh trắng
    s.tri(62.4, 22 + k, 64, 26.4 + k, 60.6, 22.6 + k, 0xffffff);
    outlineBody(s, OUT);
    // râu dài: vẽ SAU viền, bán trong và bắt đầu ngoài viền mõm (râu đục sẽ bị coi là thân và viền thành hai vệt đen dày)
    s.line(70, 18 + k, 74, 15 + k, CYAN, 1.4, 200);
    s.line(74, 15 + k, 77, 11 + k, CYAN, 1, 200);
    s.line(70, 21 + k, 74, 24 + k, CYAN, 1.4, 200);
    s.line(74, 24 + k, 77, 28 + k, CYAN, 1, 200);
    return s;
  }
  if (id === "thien_han_vuong") {
    // Thiên Hàn Vương (trùm 88x80): sư tử băng khổng lồ nhìn sang phải; thân lam thẫm lưng sáng gầm tối, hông + vai nổi khối, bốn chân cột (cặp xa sẫm hơn) có vuốt băng,
    // hai hàng gai tinh thể dọc sống lưng, bờm tinh thể toả tia quanh đầu, mão băng ba mũi (mũi giữa cao nhất), mày tối cau, mắt lam phát sáng, mũi + mõm sáng, hai nanh, chòm râu băng dưới cằm,
    // đuôi có túm băng; quầng hàn khí + sương dưới chân bán trong (vẽ TRƯỚC thân để không pha lên viền); nhịp 1 cặp chân chéo nhấc 2 px, đầu + bờm nhún 1 px, đuôi vẫy
    const OUT = 0x0e1c2c;
    const DD = 0x1b3c5e;
    const D = 0x24507a;
    const M = 0x2d5f8c;
    const L = 0x4a86b8;
    const HL = 0x6aa0cc;
    const ICE_D = 0x6fb4d8;
    const ICE = 0x8fd0ee;
    const ICE_L = 0xcfeeff;
    const WHITE = 0xffffff;
    const s = new Surface(88, 80);
    s.ellipse(44, 72, 34, 8, 0x000000, 85);
    s.circle(44, 38, 36, 0x6fc3e6, 38);
    const k = a ? 1 : 0;
    const ty = a ? 2 : 0;
    // sương lạnh dưới chân
    s.circle(13, 68, 3.4, WHITE, 80);
    s.circle(42, 70, 4, WHITE, 70);
    s.circle(75, 68, 3.4, WHITE, 80);
    // đuôi cong xuống, túm băng ở chóp
    s.line(13, 40, 7, 46 + ty * 0.5, M, 4);
    s.line(7, 46 + ty * 0.5, 6, 55 + ty, L, 3);
    s.tri(3, 53 + ty, 10, 53 + ty, 6, 65 + ty, ICE_L);
    s.line(6, 55 + ty, 6, 62 + ty, WHITE, 1);
    // cặp chân xa (sẫm)
    drawBeastLeg(s, 29, 48, 67, 10, 7, a ? 0 : 2, D, ICE, 1);
    drawBeastLeg(s, 59, 48, 67, 10, 7, a ? 2 : 0, D, ICE, 1);
    // thân đồ sộ: lưng sáng, gầm tối, bụng nhạt
    s.ellipse(40, 43, 28, 13, M);
    s.ellipse(38, 35, 21, 3.2, L);
    s.ellipse(41, 49, 17, 4.6, L);
    s.ellipse(41, 53.6, 15, 2, D);
    // hông sau nổi khối
    s.circle(20, 44, 10, M);
    s.ellipse(18, 38.6, 6.4, 2.4, L);
    // cặp chân gần
    drawBeastLeg(s, 18, 47, 68, 13, 8, a ? 2 : 0, M, ICE_L, 2);
    drawBeastLeg(s, 50, 50, 68, 12, 8, a ? 0 : 2, M, ICE_L, 2);
    s.ellipse(17, 49, 5, 2, L);
    s.line(15, 56, 17, 63 - (a ? 2 : 0), D, 1);
    s.line(47, 57, 49, 63 - (a ? 0 : 2), D, 1);
    // hai hàng gai tinh thể dọc sống lưng: hàng sau sẫm, hàng trước sáng có mặt cắt trắng
    for (let x = 12; x <= 40; x += 7) s.tri(x, 34, x + 4, 21 + (a ? 1 : 0), x + 8, 34, ICE);
    for (let x = 16; x <= 44; x += 7) {
      s.tri(x, 32, x + 3, 23 - (a ? 1 : 0), x + 6, 32, ICE_L);
      s.line(x + 3, 25 - (a ? 1 : 0), x + 2, 31, WHITE, 1);
    }
    // bờm tinh thể: khối tròn + tia băng toả quanh, lòng bờm sẫm hơn để mặt nổi lên
    s.ellipse(58, 31 + k, 17, 15, ICE);
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI * 0.95 + (i * Math.PI * 1.05) / 8;
      const bx = 58 + Math.cos(ang) * 15;
      const by = 31 + k + Math.sin(ang) * 14;
      s.tri(bx - 3, by, bx + 3, by, bx + Math.cos(ang) * 9, by + Math.sin(ang) * 9, ICE_L);
    }
    // tia bờm phía dưới (ngực + sau gáy)
    s.tri(44, 38 + k, 39, 46 + k, 49, 43 + k, ICE_L);
    s.tri(50, 43 + k, 49, 53 + k, 57, 46 + k, ICE_L);
    s.ellipse(59, 33 + k, 13, 11, ICE_D);
    // chòm râu băng dưới cằm
    s.tri(60, 43 + k, 64, 54 + k, 69, 43 + k, ICE_L);
    s.line(64, 45 + k, 64, 51 + k, WHITE, 1);
    // mão băng ba mũi (vẽ trước mặt để gốc mão nằm sau trán)
    s.tri(53, 20 + k, 56.6, 7 + k, 60, 19 + k, ICE_L);
    s.tri(59, 19 + k, 64, 3 + k, 69, 19 + k, WHITE);
    s.tri(68, 20 + k, 72, 8 + k, 75, 21 + k, ICE_L);
    s.line(64, 6 + k, 62, 18 + k, ICE, 1);
    s.line(56.6, 10 + k, 55.4, 18 + k, ICE, 1);
    s.line(72, 11 + k, 71, 19 + k, ICE, 1);
    // mặt: sọ, trán sáng, mõm, mũi, miệng, hai nanh
    s.ellipse(63, 33 + k, 10, 8, L);
    s.ellipse(62, 27.4 + k, 6.4, 2, HL);
    s.ellipse(70, 37 + k, 7, 5, HL);
    s.ellipse(70, 34.4 + k, 4.4, 1.4, ICE);
    s.circle(75, 35 + k, 1.6, 0x20303a);
    s.line(65, 41 + k, 76, 41 + k, 0x10203a, 1.5);
    s.tri(66, 41 + k, 68, 47 + k, 70, 41 + k, WHITE);
    s.tri(72, 41 + k, 74, 47 + k, 76, 41 + k, WHITE);
    // mắt lam phát sáng dưới mày tối cau
    s.circle(65, 29 + k, 4.4, 0x9ff0ff, 80);
    s.line(61, 26 + k, 69, 28 + k, DD, 2);
    s.rect(63, 29 + k, 4, 2, 0xeaffff);
    s.set(66, 29 + k, OUT);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "yeu_vuong") {
    // Linh Hư Yêu Vương (trùm bí cảnh 72x72): yêu thú tím đồ sộ nhìn sang phải; lưng sáng gầm tối, vằn sẫm trên sườn, hông nổi khối, bốn chân cột (cặp xa sẫm) có vuốt ngà,
    // hàng gai lưng, đuôi dày chóp gai ngà, đầu to hai sừng ngà dài, mày tối cau trên mắt hoàng kim, hàm rộng hai nanh; quầng ma khí + đốm ma khí bán trong vẽ TRƯỚC thân;
    // nhịp 1 cặp chân chéo nhấc 2 px, đầu nhún 1 px, đuôi vẫy
    const OUT = 0x1a0c28;
    const DD = 0x2a1240;
    const D = 0x3d1b5c;
    const M = 0x5b2a8c;
    const L = 0x7a3fb0;
    const HL = 0x9a5fd0;
    const HORN = 0xe8d9f5;
    const HORN_D = 0xb9a3d0;
    const GOLD = 0xffd24c;
    const s = new Surface(72, 72);
    s.ellipse(36, 64, 28, 7, 0x000000, 80);
    s.circle(36, 34, 30, 0x7a3fb0, 40);
    const k = a ? 1 : 0;
    const ty = a ? 2 : 0;
    // đốm ma khí bốc quanh chân
    s.circle(9, 57, 3, HL, 90);
    s.circle(63, 55, 3, HL, 80);
    s.circle(36, 66, 2.6, HL, 70);
    // đuôi dày vểnh lên, chóp gai ngà
    s.line(15, 39, 8, 36 + ty * 0.5, D, 4);
    s.line(8, 36 + ty * 0.5, 6, 29 + ty, M, 3);
    s.tri(3, 30 + ty, 9, 30 + ty, 5.6, 21 + ty, HORN);
    // cặp chân xa (sẫm)
    drawBeastLeg(s, 28, 42, 60, 9, 6, a ? 0 : 2, D, HORN_D, 1);
    drawBeastLeg(s, 50, 42, 60, 9, 6, a ? 2 : 0, D, HORN_D, 1);
    // hàng gai lưng (vẽ trước thân để gốc gai nằm sau lưng)
    for (let x = 12; x <= 36; x += 8) {
      s.tri(x, 31, x + 4, 19 + (a ? 1 : 0), x + 8, 31, D);
      s.line(x + 4, 21 + (a ? 1 : 0), x + 5.6, 29, L, 1);
    }
    // thân đồ sộ: lưng sáng, bụng nhạt, gầm tối
    s.ellipse(34, 38, 21, 11, M);
    s.ellipse(32, 30.6, 15, 2.6, L);
    s.ellipse(36, 43, 13, 3.8, L);
    s.ellipse(36, 47, 11, 1.6, D);
    // vằn sẫm trên sườn
    for (let x = 25; x <= 39; x += 7) s.line(x, 31, x - 2, 39, D, 1.6);
    // hông sau nổi khối
    s.circle(19, 39, 9, M);
    s.ellipse(17, 33.6, 6, 2.2, L);
    // cặp chân gần, vuốt ngà
    drawBeastLeg(s, 17, 42, 61, 12, 7, a ? 2 : 0, M, HORN, 2);
    drawBeastLeg(s, 42, 44, 61, 11, 7, a ? 0 : 2, M, HORN, 2);
    s.ellipse(16, 44, 5, 2, L);
    // hai sừng ngà dài (vẽ trước sọ để gốc sừng nằm sau đầu)
    s.tri(40, 20 + k, 37, 3 + k, 47, 17 + k, HORN);
    s.tri(53, 17 + k, 59, 3 + k, 60, 19 + k, HORN);
    s.line(41, 18 + k, 38.4, 7 + k, HORN_D, 1);
    s.line(55, 16 + k, 58, 7 + k, HORN_D, 1);
    // bờm cổ sẫm dưới hàm
    s.tri(41, 33 + k, 44, 43 + k, 51, 35 + k, D);
    // đầu to: sọ, trán sáng, hàm rộng, miệng, hai nanh
    s.ellipse(50, 25 + k, 12, 10, M);
    s.ellipse(48, 18.4 + k, 7, 2, L);
    s.ellipse(57, 29 + k, 7, 5, L);
    s.ellipse(57, 26 + k, 4.6, 1.4, HL);
    s.circle(62.4, 27 + k, 1.2, OUT);
    s.line(48, 32 + k, 62, 32 + k, 0x20102e, 1.6);
    s.tri(50, 32 + k, 52, 37 + k, 54, 32 + k, 0xffffff);
    s.tri(56, 32 + k, 58, 37 + k, 60, 32 + k, 0xffffff);
    // mắt hoàng kim dưới mày tối cau
    s.line(48, 20 + k, 57, 22.6 + k, DD, 2);
    s.rect(51, 23 + k, 4, 2, GOLD);
    s.set(53, 23 + k, OUT);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "ran_con") {
    // Rắn Con (quái con của Xích Mãng, 32x32; CHƯA có hình riêng trong game: đang vẽ bằng ảnh dự phòng): rắn đỏ non cùng bảng màu với mẹ nhưng KHÔNG sừng, không mang bành;
    // cuộn hai vòng thấp, cổ vươn, bụng ngà, vài vảy vàng, mắt hoàng kim, lưỡi chẻ bán trong vẽ sau viền; nhịp 1 vòng trên + đầu nhún 1 px, chóp đuôi vẫy
    const OUT = 0x2a0a0c;
    const D = 0x8f1d21;
    const M = 0xb3262a;
    const L = 0xc93236;
    const HL = 0xe65a50;
    const GOLD = 0xe8c25a;
    const BELLY = 0xf0d9a0;
    const s = new Surface(32, 32);
    s.ellipse(16, 27, 9, 3, 0x000000, 70);
    const k = a ? 1 : 0;
    const ty = a ? 1 : -1;
    s.line(7, 24, 4, 20 + ty, D, 2);
    s.ellipse(14, 23, 9, 3.6, D);
    s.ellipse(13.6, 21.6, 6.6, 1.2, M);
    for (const x of [8, 13, 18]) s.set(x, 23, GOLD);
    s.ellipse(15, 18.4 + k, 6, 2.8, M);
    s.ellipse(14.6, 17.4 + k, 4, 0.9, L);
    s.set(13, 19 + k, GOLD);
    s.set(17, 19 + k, GOLD);
    s.line(18.4, 17 + k, 20.4, 10.4 + k, M, 3.4);
    s.line(20.6, 16 + k, 21.8, 11.4 + k, BELLY, 1);
    s.ellipse(22, 8.6 + k, 4, 3, L);
    s.ellipse(25.2, 9.4 + k, 2.6, 1.9, L);
    s.set(21, 7 + k, HL);
    s.set(22, 7 + k, HL);
    s.rect(23, 7 + k, 3, 1, OUT);
    s.rect(23, 8 + k, 2, 1, 0xffe066);
    outlineBody(s, OUT);
    s.line(29.4, 10 + k, 30.4, 9 + k, 0xff4d6d, 1, 200);
    s.line(29.4, 10 + k, 30.4, 11 + k, 0xff4d6d, 1, 200);
    return s;
  }
  if (id === "phan_than_yeu_vuong") {
    // Phân Thân Yêu Vương (quái con của Linh Hư Yêu Vương, 36x36; CHƯA có hình riêng trong game): bản thu nhỏ NHẠT màu của trùm (tím nhạt theo `MONSTERS.color`), hai sừng ngà, gai lưng,
    // mắt hoàng kim rỗng không con ngươi, một nanh; KHÔNG có chân: thân dưới tan thành ba vệt ma khí nhọn + đốm ma khí bán trong (phân thân, không phải thú thật);
    // nhịp 1 đầu nhún 1 px, vệt ma khí đổi độ dài
    const OUT = 0x24123a;
    const D = 0x5a3a8c;
    const M = 0x7c52b4;
    const L = 0x9b6fd0;
    const HL = 0xbd97e6;
    const HORN = 0xe8d9f5;
    const s = new Surface(36, 36);
    s.ellipse(18, 31, 10, 3, 0x000000, 60);
    s.circle(18, 18, 14, L, 40);
    const k = a ? 1 : 0;
    const ty = a ? 2 : 0;
    s.circle(9, 29, 2.6, HL, 110);
    s.circle(18, 32, 2.4, HL, 90);
    s.circle(27, 28, 2.4, HL, 110);
    // gai lưng (vẽ trước thân)
    s.tri(8, 18, 10.4, 12, 13, 18, D);
    s.tri(13, 17, 15.6, 11, 18, 17, D);
    // thân dưới tan thành ba vệt ma khí nhọn
    s.tri(7, 21, 4, 28 + ty, 12.6, 25, D);
    s.tri(12.6, 24, 15.6, 31 - ty, 19.6, 24, D);
    s.tri(19.6, 23, 24.6, 29 + ty * 0.5, 25, 21, D);
    // thân
    s.ellipse(15.6, 21, 9, 5.6, M);
    s.ellipse(14.6, 17.8, 6, 1.4, L);
    // sừng ngà (vẽ trước sọ)
    s.tri(20, 12 + k, 19, 3 + k, 23.4, 10.6 + k, HORN);
    s.tri(26, 10.4 + k, 29, 3 + k, 29.8, 11.6 + k, HORN);
    // đầu, mõm, mày, mắt rỗng, nanh
    s.ellipse(24, 15 + k, 6.4, 5.4, M);
    s.ellipse(23, 11.8 + k, 3.6, 1.1, L);
    s.ellipse(28.4, 17 + k, 3.6, 2.6, L);
    s.line(24, 12.6 + k, 28.4, 13.6 + k, OUT, 1);
    s.rect(26, 14 + k, 2, 2, 0xffd24c);
    s.tri(27, 19 + k, 28, 22.6 + k, 29.4, 19 + k, 0xffffff);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "thach_quy") {
    // Thạch Quy (48x48): rùa đá chậm và dày, mai vòm chia mảng có rêu phủ, vành mai sáng, yếm vàng đất, chân trụ ngắn, đầu thò ra phía phải có mảng đá trên trán, mắt vàng đục
    const OUT = 0x1e2620;
    const DARK = 0x44523a;
    const MID = 0x5f7050;
    const LIGHT = 0x7d8f68;
    const RIM = 0xa3b08c;
    const MOSS = 0x8fc257;
    const MOSS_L = 0xb9e07a;
    const SKIN = 0x8a9a78;
    const SKIN_D = 0x66755a;
    const SKIN_L = 0xaab894;
    const BELLY = 0xcfc998;
    const s = new Surface(48, 48);
    s.ellipse(24, 41, 18, 5, 0x000000, 70);
    // đuôi ngắn nhọn, khẽ vẫy
    const ty = a ? 1 : 0;
    s.tri(4, 31 + ty, 10, 28, 10, 33, SKIN_D);
    // hai chân bên kia (tối hơn)
    drawBeastLeg(s, 17 + (a ? 2 : -1), 31, 39, 6, 5, a ? 0 : 1, SKIN_D, SKIN_D);
    drawBeastLeg(s, 33 + (a ? -1 : 2), 31, 39, 6, 5, a ? 1 : 0, SKIN_D, SKIN_D);
    // cổ + yếm
    const hy = 29 + (a ? 1 : 0);
    s.ellipse(35.6, hy + 2, 5, 3, SKIN_D);
    s.ellipse(22.4, 33.4, 13, 2.6, BELLY);
    // mai vòm: khối tối, mặt mai, mảng sáng phía trên
    s.ellipse(22, 25 + bob, 15, 10, DARK);
    s.ellipse(22, 24 + bob, 13.4, 8.6, MID);
    s.ellipse(19.6, 20 + bob, 9, 3.4, LIGHT);
    // đường chia mảng mai: ba mảng lớn + hàng mảng viền
    s.line(9, 28.4 + bob, 35, 28.4 + bob, DARK, 1);
    s.line(15.6, 17 + bob, 14.6, 28 + bob, DARK, 1);
    s.line(22, 15.4 + bob, 22, 28 + bob, DARK, 1);
    s.line(28.4, 17 + bob, 29.4, 28 + bob, DARK, 1);
    for (const x of [12, 18, 25, 31]) s.rect(x, 29 + bob, 1, 3, DARK);
    // vành mai sáng
    s.ellipse(22, 33 + bob, 15.4, 1.6, RIM);
    s.rect(8, 33 + bob, 28, 1, LIGHT);
    // rêu phủ trên mai, rủ xuống theo khe
    s.ellipse(17, 17 + bob, 4.6, 1.8, MOSS);
    s.ellipse(16, 16.4 + bob, 2.4, 0.9, MOSS_L);
    s.ellipse(27.4, 18.6 + bob, 3.4, 1.5, MOSS);
    s.set(28, 18 + bob, MOSS_L);
    s.rect(14, 19 + bob, 1, 3, MOSS);
    s.rect(19, 19 + bob, 1, 2, MOSS);
    s.rect(29, 20 + bob, 1, 3, MOSS);
    s.circle(11.6, 25 + bob, 1.5, MOSS);
    s.set(33, 24 + bob, MOSS);
    // hai chân bên này (sáng hơn), bàn chân có móng sáng
    drawBeastLeg(s, 13 + (a ? -1 : 2), 33, 39, 6.4, 5, a ? 1 : 0, SKIN, SKIN_L);
    drawBeastLeg(s, 30 + (a ? 2 : -1), 33, 39, 6.4, 5, a ? 0 : 1, SKIN, SKIN_L);
    // đầu: sọ, hàm dưới sáng, mỏ tù, mảng đá trên trán
    s.ellipse(39.8, hy - 0.6, 5, 4.6, SKIN);
    s.ellipse(40.4, hy + 2, 4, 1.8, SKIN_L);
    s.tri(43.4, hy - 1.6, 45.4, hy + 1, 43.4, hy + 2.6, SKIN_L);
    s.ellipse(38.4, hy - 3.8, 3.4, 1.3, LIGHT);
    s.set(37, hy - 5, MOSS);
    s.set(38, hy - 5, MOSS);
    // mắt vàng đục dưới mày tối, khe miệng
    s.rect(40, hy - 2, 3, 1, OUT);
    s.rect(41, hy - 1, 2, 2, 0xe8d36a);
    s.set(42, hy, OUT);
    s.rect(41, hy + 2, 4, 1, SKIN_D);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "doc_thiem") {
    // Độc Thiềm (40x40): cóc độc tím ngồi chồm hỗm nhìn sang phải, lưng sẫm đầy mụn độc xanh phát sáng, mắt lồi vàng con ngươi ngang, miệng rộng, bìu cổ xanh nhạt
    // phồng lên ở nhịp 1 (thân nhổm 1 px, bàn chân xê dịch), hơi độc mờ trước miệng
    const OUT = 0x1c1430;
    const DARK = 0x4a3b6e;
    const MID = 0x6b5a90;
    const LIGHT = 0x8d7cb4;
    const BELLY = 0xc4e09a;
    const BELLY_D = 0x93b56c;
    const WART = 0x8fe35a;
    const WART_L = 0xd6ff9a;
    const EYE = 0xffd24c;
    const s = new Surface(40, 40);
    s.ellipse(20, 34, 14, 4, 0x000000, 65);
    const dy = a ? -1 : 0;
    const sh = a ? -1 : 1;
    // hơi độc mờ trước miệng (vẽ trước thân để không pha màu lên viền)
    s.circle(36, 29 + dy, 1.6, WART, 90);
    s.circle(37.4, 26 - dy, 1, WART, 80);
    // chân sau bên kia
    s.ellipse(15, 31, 4, 2.4, DARK);
    // thân phình: khối giữa, lưng sẫm, bụng xanh nhạt
    s.ellipse(18, 25 + dy, 11, 8, MID);
    s.ellipse(16, 20.4 + dy, 8.6, 3, DARK);
    s.ellipse(20.4, 30 + dy, 8, 2.8, BELLY);
    s.ellipse(19, 31.4 + dy, 6, 1.2, BELLY_D);
    // chân sau gập: đùi to có mảng sáng, bàn chân dài áp đất
    s.ellipse(11, 28 + dy, 5.4, 4.6, MID);
    s.ellipse(10.4, 25.6 + dy, 3.4, 1.5, LIGHT);
    s.ellipse(12, 31.6 + dy, 3.6, 1, DARK);
    s.rect(6 + sh, 33, 9, 2, DARK);
    s.set(14 + sh, 33, LIGHT);
    s.set(12 + sh, 33, LIGHT);
    // chân trước chống đất
    s.rect(23, 28 + dy, 3, 5 - dy, MID);
    s.rect(23, 28 + dy, 1, 5 - dy, DARK);
    s.rect(22 - sh, 33, 6, 2, DARK);
    s.set(27 - sh, 33, LIGHT);
    s.set(25 - sh, 33, LIGHT);
    // đầu rộng, bìu cổ phồng theo nhịp, khe miệng rộng
    s.ellipse(29, 22 + dy, 7, 5.4, MID);
    s.ellipse(27.6, 19 + dy, 4.6, 1.6, DARK);
    s.ellipse(30, 26.6 + dy, a ? 6.4 : 5.4, a ? 3.6 : 2.4, BELLY);
    s.ellipse(29.4, 28 + dy, a ? 4.4 : 3.6, 1, BELLY_D);
    s.rect(25, 24 + dy, 11, 1, 0x2a1f40);
    s.set(35, 21 + dy, OUT);
    // hai mắt lồi trên đỉnh đầu (mắt xa nhỏ và tối), con ngươi ngang
    s.circle(26, 17 + dy, 2.4, DARK);
    s.circle(26.4, 16.8 + dy, 1.3, EYE);
    s.circle(31.4, 16.6 + dy, 3.3, LIGHT);
    s.circle(31.6, 16.6 + dy, 2.3, EYE);
    s.rect(30, 16 + dy, 4, 1, OUT);
    s.set(30, 15 + dy, 0xfff3b0);
    // mụn độc xanh phát sáng trên lưng và đùi
    for (const [x, y] of [
      [12, 21],
      [17, 18.6],
      [22, 20.6],
      [16, 24],
      [8, 27],
    ]) {
      s.circle(x, y + dy, 1.5, WART);
      s.set(Math.round(x), Math.round(y + dy - 0.6), WART_L);
    }
    s.set(21, 25 + dy, WART);
    s.set(25, 20 + dy, WART);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "lang") {
    // Hôi Lang (40x40): sói xám lam, lưng sẫm bụng sáng, bờm cổ dựng, đuôi bông, mắt vàng
    const OUT = 0x20232a;
    const DARK = 0x4a505b;
    const MID = 0x79808d;
    const LIGHT = 0xa5acb8;
    const BELLY = 0xd3d8df;
    const s = new Surface(40, 40);
    s.ellipse(20, 33, 12, 3, 0x000000, 70);
    // đuôi bông cụp chếch xuống, chóp sáng
    const ty = a ? 1 : -1;
    s.ellipse(7, 22 + ty, 4.6, 2.8, DARK);
    s.ellipse(6, 21.4 + ty, 3.6, 1.6, MID);
    s.ellipse(3.6, 23 + ty, 2, 1.5, BELLY);
    // hai chân bên kia (tối hơn)
    drawBeastLeg(s, 13 + (a ? 2 : -1), 24, 32, 4, 2, a ? 0 : 1, DARK, DARK);
    drawBeastLeg(s, 26 + (a ? -1 : 2), 24, 32, 4, 2, a ? 1 : 0, DARK, DARK);
    // thân: khối giữa, lưng sẫm, bụng sáng
    s.ellipse(19, 22 + bob, 10, 5.6, MID);
    s.ellipse(18, 19.2 + bob, 9, 2.6, DARK);
    s.ellipse(19.5, 25.6 + bob, 7, 1.8, BELLY);
    // hông sau tròn
    s.ellipse(12, 22 + bob, 4.6, 5, MID);
    s.ellipse(11.4, 20 + bob, 3.6, 2.2, DARK);
    // ngực + bờm cổ sáng, lông dựng trên gáy
    s.ellipse(26, 21 + bob, 5, 5.8, LIGHT);
    s.ellipse(27, 24 + bob, 3.4, 2.6, BELLY);
    for (const [x, hgt] of [
      [17, 2],
      [20, 3],
      [23, 3],
      [26, 4],
    ])
      s.tri(x - 1.6, 17.6 + bob, x + 1.6, 17.6 + bob, x - 1.2, 17.6 + bob - hgt, DARK);
    // hai chân bên này (sáng hơn), bàn chân sáng
    drawBeastLeg(s, 15 + (a ? -1 : 2), 25, 32, 4.6, 2, a ? 1 : 0, MID, BELLY);
    drawBeastLeg(s, 28 + (a ? 2 : -1), 25, 32, 4.6, 2, a ? 0 : 1, LIGHT, BELLY);
    // đầu: sọ, má sáng, mõm dài, mũi đen
    const hy = 15 + (a ? 0 : 1);
    s.ellipse(31, hy, 5.2, 4.4, MID);
    s.ellipse(30.4, hy - 2, 4, 1.8, DARK);
    s.ellipse(31.6, hy + 2, 3.4, 1.8, LIGHT);
    s.tri(33, hy - 1.6, 37, hy + 1.4, 33, hy + 3, LIGHT);
    s.tri(33.4, hy + 1.4, 36.6, hy + 1.8, 33.4, hy + 3.4, BELLY);
    s.rect(36, hy, 2, 2, OUT);
    // hai tai nhọn, lòng tai hồng xám
    s.tri(26.6, hy - 2.4, 27.4, hy - 8.6, 30.4, hy - 3.4, DARK);
    s.tri(30, hy - 3, 32.2, hy - 9, 34, hy - 2.6, MID);
    s.tri(31, hy - 3.6, 32.2, hy - 7, 33, hy - 3.4, 0xb98f92);
    // mắt vàng dưới mày tối, nanh trắng
    s.rect(32, hy - 2, 3, 1, OUT);
    s.rect(33, hy - 1, 2, 1, 0xffc93c);
    s.set(35, hy + 4, 0xffffff);
    outlineBody(s, OUT);
    return s;
  }
  if (id === "ho") {
    // Hắc Hổ (48x48): hổ đen vạm vỡ, vằn vàng kim thuôn nhọn, vai u, đuôi dài cong có khoang, mắt hoàng kim
    const OUT = 0x08070a;
    const DARK = 0x1a161d;
    const MID = 0x2f2932;
    const LIGHT = 0x463d49;
    const BELLY = 0x62565f;
    const GOLD = 0xdca23a;
    const GOLD_L = 0xffd872;
    const MUZZLE = 0x9a8d95;
    const s = new Surface(48, 48);
    s.ellipse(24, 40, 16, 4, 0x000000, 80);
    // đuôi dài cong lên, khoang vàng, chóp vểnh
    const ty = a ? 1 : -1;
    s.line(9, 26 + bob, 5, 21 + ty, MID, 3);
    s.line(5, 21 + ty, 6, 15 + ty, MID, 2.6);
    s.line(6, 15 + ty, 9, 12 + ty, DARK, 2.4);
    s.rect(4, 21 + ty, 3, 1, GOLD);
    s.rect(5, 17 + ty, 3, 1, GOLD);
    s.rect(7, 13 + ty, 2, 1, GOLD);
    // hai chân bên kia (tối)
    drawBeastLeg(s, 15 + (a ? 2 : -1), 29, 38, 6, 3, a ? 0 : 1, DARK, DARK);
    drawBeastLeg(s, 31 + (a ? -1 : 2), 29, 38, 6, 3, a ? 1 : 0, DARK, DARK);
    // thân dài, lưng sẫm, bụng sáng hơn
    s.ellipse(23, 25.4 + bob, 13, 6.4, MID);
    s.ellipse(22, 22.4 + bob, 12, 3.2, DARK);
    s.ellipse(23, 30 + bob, 9, 2, BELLY);
    // hông sau + vai u cơ bắp
    s.ellipse(13.4, 25.4 + bob, 6, 6.2, MID);
    s.ellipse(12.6, 23 + bob, 4.6, 3, DARK);
    s.ellipse(30.4, 24.4 + bob, 7, 6.8, LIGHT);
    s.ellipse(30, 21.4 + bob, 6, 3, MID);
    // vằn vàng kim: nêm thuôn từ sống lưng xuống sườn, nghiêng theo dáng
    for (const [x, len, lean] of [
      [10, 7, -1.4],
      [14.4, 9, -1],
      [19, 10, -0.4],
      [23.4, 10, 0.4],
      [27.6, 9, 1],
    ]) {
      s.tri(x - 1.3, 19.6 + bob, x + 1.3, 19.6 + bob, x + lean, 19.6 + bob + len, GOLD);
      s.set(Math.round(x), 20 + bob, GOLD_L);
    }
    // hai chân bên này (sáng), khoang vàng ở đùi, bàn chân to + vuốt
    drawBeastLeg(s, 17 + (a ? -1 : 2), 30, 38, 6.4, 3.6, a ? 1 : 0, MID, MUZZLE);
    drawBeastLeg(s, 33 + (a ? 2 : -1), 30, 38, 6, 3.6, a ? 0 : 1, LIGHT, MUZZLE);
    s.rect(15 + (a ? -1 : 2), 33, 4, 1, GOLD);
    s.rect(31 + (a ? 2 : -1), 33, 4, 1, GOLD);
    // đầu to: sọ, trán sẫm, má bạnh sáng, mõm trắng xám, mũi hồng sẫm
    const hy = 19 + (a ? 0 : 1);
    // tai nhọn dựng (vẽ trước để sọ đè lên chân tai), lòng tai sáng
    s.tri(30, hy - 4, 32, hy - 9, 35, hy - 5, DARK);
    s.tri(36.4, hy - 5.6, 40, hy - 9.6, 42, hy - 4.6, MID);
    s.tri(38.8, hy - 6, 40, hy - 8.2, 41, hy - 5.6, BELLY);
    // khe tối sau gáy / dưới hàm: đầu tách khỏi khối vai
    for (let t = 1.75; t <= 3.7; t += 0.06) {
      s.set(37 + Math.cos(t) * 8.2, hy + Math.sin(t) * 8.2, OUT);
      s.set(37 + Math.cos(t) * 7.6, hy + Math.sin(t) * 7.6, OUT);
    }
    s.circle(37, hy, 7, MID);
    for (let t = 1.9; t <= 3.5; t += 0.06)
      s.set(37 + Math.cos(t) * 6.5, hy + Math.sin(t) * 6.5, BELLY);
    s.ellipse(36.6, hy - 4, 5.4, 2.4, DARK);
    s.ellipse(34.6, hy + 3, 3.6, 3.4, LIGHT);
    s.ellipse(41.4, hy + 2.8, 3.8, 3, BELLY);
    s.ellipse(42, hy + 4, 3, 1.4, BELLY);
    s.rect(41, hy + 5, 4, 1, MUZZLE);
    s.rect(44, hy + 1, 2, 2, 0x8a3a3e);
    // vằn trán + vằn má vàng kim
    s.rect(35, hy - 6, 1, 3, GOLD);
    s.rect(37, hy - 7, 1, 3, GOLD);
    s.rect(31, hy + 1, 3, 1, GOLD);
    s.rect(31, hy + 3, 4, 1, GOLD);
    // mắt hoàng kim xếch dưới mày tối, khoé sáng; hàm dưới tối + hai nanh trắng
    s.rect(38, hy - 3, 5, 1, OUT);
    s.rect(39, hy - 2, 3, 2, 0xffd23c);
    s.set(41, hy - 2, 0xfff3b0);
    s.set(39, hy - 1, OUT);
    s.rect(39, hy + 6, 5, 1, DARK);
    s.tri(40, hy + 5, 41.6, hy + 5, 40.6, hy + 8, 0xffffff);
    s.set(43, hy + 6, 0xffffff);
    // ánh sáng trên vai và hông: khối cơ nổi
    s.ellipse(31, 22.6 + bob, 3.4, 1.4, BELLY, 150);
    s.ellipse(14, 23.6 + bob, 2.6, 1.2, LIGHT, 200);
    outlineBody(s, OUT);
    return s;
  }
  throw new Error(`drawMonsterFrameTuLam: chưa có bản tự làm cho '${id}'`);
}

/** Các quái có bản tự làm ĐÃ DUYỆT và ĐANG DÙNG trong game (QUYET_DINH_M3 mục 81; `drawMonsterFrameGame`): id trong game -> mã ở trang duyệt. */
const QUAI_TU_LAM = {
  tho: "Q-01",
  lang: "Q-02",
  ho: "Q-03",
  suong_ho: "Q-04",
  thach_quy: "Q-05",
  doc_thiem: "Q-06",
  han_lang: "Q-07",
  phong_nha: "Q-08",
  cot_tuong: "Q-09",
  doc_tuoc: "Q-10",
  da_lang: "Q-13",
  hac_phong_lang: "Q-14",
  huyet_nguyet_lang: "Q-15",
  xich_diem_lang: "Q-16",
  thuong_nguyet_lang: "Q-17",
  ngan_nguyet_lang: "Q-18",
  // trùm (mã T-xx ở trang duyệt)
  mang: "T-01",
  hac_giao: "T-02",
  thien_han_vuong: "T-03",
  yeu_vuong: "T-04",
};

/**
 * Quái CON do trùm triệu hồi (`SUMMON_ONLY_KINDS`): game CHƯA có hình riêng (không có khung `mon-<id>` trong atlas, client vẽ ảnh dự phòng), nên KHÔNG nằm trong `QUAI_TU_LAM`
 * (bảng đó so với hình đang dùng). Bản tự làm chỉ là phương án T ở trang duyệt; `me` = trùm mẹ (để đặt cạnh nhau so cỡ + bảng màu).
 */
const QUAI_CON_TU_LAM = {
  ran_con: {
    ma: "Q-11",
    me: "mang",
    chu_thich:
      "rắn đỏ non 32x32 cùng bảng màu Xích Mãng, KHÔNG sừng / mang bành: cuộn hai vòng thấp, cổ vươn, bụng ngà, vảy vàng, mắt hoàng kim, lưỡi chẻ; viền tối; hai nhịp. Game hiện chưa có hình riêng",
  },
  phan_than_yeu_vuong: {
    ma: "Q-12",
    me: "yeu_vuong",
    chu_thich:
      "phân thân 36x36 của Linh Hư Yêu Vương: tím nhạt, hai sừng ngà, gai lưng, mắt hoàng kim rỗng, một nanh; không chân, thân dưới tan thành vệt ma khí; viền tối; hai nhịp. Game hiện chưa có hình riêng",
  },
};
for (const v of Object.values(QUAI_CON_TU_LAM))
  if (v.chu_thich.length > 200) throw new Error(`chu_thich quá 200 ký tự: ${v.ma}`);

/** Tờ xem quái con: trái = trùm mẹ tự làm (để so cỡ + màu), rồi hai nhịp của quái con, trên nền cỏ và nền đá. Phóng `k` lần. */
function quaiConSheet(id, k = 8) {
  const v = QUAI_CON_TU_LAM[id];
  const me = drawMonsterFrameTuLam(v.me, 0);
  const f = [drawMonsterFrameTuLam(id, 0), drawMonsterFrameTuLam(id, 1)];
  const pad = 2;
  const cw = me.w + f[0].w * 2 + pad * 4;
  const sheet = new Surface(cw * 2, me.h + pad * 2);
  [0x6f9a55, 0xa58a66].forEach((bg, c) => {
    const x0 = c * cw;
    sheet.rect(x0, 0, cw, sheet.h, bg);
    sheet.rect(x0, 0, 1, sheet.h, 0x1d1a16);
    sheet.blit(me, x0 + pad, pad);
    f.forEach((fr, i) => sheet.blit(fr, x0 + pad * 2 + me.w + i * (fr.w + pad), pad + me.h - fr.h));
  });
  return scaleUp(sheet, k);
}

/** Phóng to nguyên điểm ảnh (láng giềng gần nhất) để xem bằng mắt. */
function scaleUp(src, k) {
  const out = new Surface(src.w * k, src.h * k);
  for (let y = 0; y < out.h; y++)
    for (let x = 0; x < out.w; x++) {
      const si = src.idx(Math.floor(x / k), Math.floor(y / k));
      const oi = out.idx(x, y);
      for (let c = 0; c < 4; c++) out.data[oi + c] = src.data[si + c];
    }
  return out;
}

/** Làm tối (`k` < 1) hoặc sáng (`k` > 1, pha về trắng) một màu: dựng tông sáng / tối của áo, tóc từ MỘT màu gốc để mọi bộ áo dùng chung hàm vẽ. */
function shadeHex(hex, k) {
  const f = (c) => Math.max(0, Math.min(255, Math.round(k <= 1 ? c * k : c + (255 - c) * (k - 1))));
  return (f((hex >> 16) & 255) << 16) | (f((hex >> 8) & 255) << 8) | f(hex & 255);
}

/** Tứ giác lồi (hai tam giác): vạt áo, tay áo. */
function quad(s, x0, y0, x1, y1, x2, y2, x3, y3, hex) {
  s.tri(x0, y0, x1, y1, x2, y2, hex);
  s.tri(x0, y0, x2, y2, x3, y3, hex);
}

/**
 * Tu sĩ người chơi TỰ LÀM bản mới (2D-1 lát a, #1826): cùng khung 32x40, cùng tham số, cùng hướng / chế độ / số khung với `drawCultivatorFrame` (đứng, đi 4 khung,
 * chém 3 khung, bốn hướng) nên thay được mà không sửa logic. Khác bản cũ: dáng áo có vai và vạt (không còn hình nón), ba tông sáng tối, viền tối, mặt có mắt +
 * má hồng, tóc mai + búi + trâm, tay áo rộng có cổ tay, đai lưng có tua, kiếm trong vỏ đeo chéo lưng, mỗi hướng vẽ riêng (lưng thấy tóc dài + kiếm, nghiêng thấy
 * mũi và một tay). CHƯA dùng trong atlas: hình thật giữ tới khi người dùng tick.
 */
function drawCultivatorFrameTuLam(robe, trim, hair, dir, mode, step, nu = false) {
  const s = new Surface(32, 40);
  const OUT = 0x241c18;
  const SKIN = 0xf2d7b6;
  const SKIN_D = 0xd9b08c;
  const GOLD = 0xc9a24a;
  const robeD = shadeHex(robe, 0.88);
  const robeDD = shadeHex(robe, 0.74);
  const trimD = shadeHex(trim, 0.75);
  const hairL = shadeHex(hair, 1.28);
  const walk = mode === "walk";
  const bob = walk ? (step % 2 === 1 ? -1 : 0) : 0;
  const swing = walk ? (step === 0 ? -2 : step === 2 ? 2 : 0) : 0;
  const side = dir === "left" || dir === "right";
  const sg = dir === "left" ? -1 : 1;
  const y = (v) => v + bob;

  s.ellipse(16, 36, 9, 3, 0x000000, 65);

  // KHÔNG vẽ kiếm đeo lưng trên thân: game tự vẽ thanh kiếm theo vũ khí đang trang bị (`weaponVisual` ở `WorldScene.applyPlayerEquip`, chéo trái-trên -> phải-dưới);
  // vẽ sẵn thêm một vỏ kiếm sẽ thành hai thanh chéo nhau. Kiếm chỉ xuất hiện ở khung chém.

  // Giày vải: mũi sáng hơn thân
  const shoe = (x) => {
    s.rect(x, 33, 4, 3, 0x2b2623);
    s.rect(x, 33, 4, 1, 0x4a413b);
  };
  if (side) {
    // bước rõ: hai bàn chân tách xa nhau ở nhịp bước, chân sau tối hơn
    shoe(Math.round(14 - sg * 1 + swing * 1.5 * sg));
    shoe(Math.round(14 + sg * 1 - swing * 1.5 * sg));
  } else {
    shoe(11 + swing);
    shoe(17 - swing);
  }

  if (side) {
    // Thân nghiêng: hẹp hơn, vạt sau tối, nẹp áo chạy dọc mép trước
    const cx = 16;
    quad(s, cx - 6, y(17), cx + 6, y(17), cx + 7, y(33), cx - 7, y(33), robe);
    quad(s, cx - sg * 6, y(17), cx - sg * 3, y(17), cx - sg * 3, y(33), cx - sg * 7, y(33), robeD);
    s.line(cx + sg * 4.4, y(18), cx + sg * 6, y(32), trim, 1.6);
    s.rect(cx - 7, y(32), 15, 1, trimD);
    s.rect(cx - 5, y(23), 11, 2, GOLD);
    s.rect(cx + sg * 3, y(25), 1, 4, GOLD);
    // Tay áo phía người xem: đung đưa theo bước, bàn tay ló ra
    const ax = cx - sg * 0.5 - sg * swing * 0.8;
    s.ellipse(ax, y(22.5), 3.6, 5.6, robeDD);
    s.ellipse(ax + sg * 0.6, y(22.3), 2.6, 4.8, robeD);
    s.ellipse(ax + sg * 1, y(21.4), 1.4, 3, robe);
    s.ellipse(ax, y(27.2), 3, 1.5, trim);
    s.circle(ax, y(29), 1.5, SKIN);
  } else {
    // Thân chính diện / lưng: vai ngang, vạt xoè nhẹ, nửa phải trong bóng
    quad(s, 10, y(17), 22, y(17), 25, y(34), 7, y(34), robe);
    quad(s, 20, y(17), 22, y(17), 25, y(34), 21.4, y(34), robeD);
    s.rect(7, y(33), 19, 1, trimD);
    if (dir === "down") {
      // Cổ áo chữ V + nẹp giữa + đai lưng có nút và tua
      s.tri(13, y(17), 19, y(17), 16, y(21), SKIN_D);
      s.line(12.4, y(17), 16, y(22), trim, 1.6);
      s.line(19.6, y(17), 16, y(22), trim, 1.6);
      s.rect(15, y(24), 2, 9, trim);
      s.rect(10, y(23), 13, 2, GOLD);
      s.rect(15, y(22), 2, 4, shadeHex(GOLD, 1.3));
      s.rect(13, y(25), 1, 4, GOLD);
    } else {
      // Lưng: sống áo + đai
      s.rect(15, y(19), 2, 14, robeD);
      s.rect(10, y(23), 13, 2, GOLD);
    }
    // Hai tay áo rộng, cổ tay viền màu, bàn tay ló ra; tay bên bóng tối hơn
    const armL = y(22.5) + (walk ? -swing * 0.5 : 0);
    const armR = y(22.5) + (walk ? swing * 0.5 : 0);
    s.ellipse(8.4, armL, 3.2, 5.6, robe);
    s.ellipse(7.4, armL, 1.4, 4.4, robeD);
    s.ellipse(8.4, armL + 4.6, 2.8, 1.4, trim);
    s.circle(8.4, armL + 6.2, 1.4, SKIN);
    s.ellipse(23.6, armR, 3.2, 5.6, robeD);
    s.ellipse(24.6, armR, 1.4, 4.4, robeDD);
    s.ellipse(23.6, armR + 4.6, 2.8, 1.4, trimD);
    s.circle(23.6, armR + 6.2, 1.4, SKIN_D);
  }

  // Đầu: mặt, bóng cằm, tai
  const hx = 16 + (side ? sg * 0.5 : 0);
  s.circle(hx, y(11), 6.4, SKIN);
  s.ellipse(hx, y(15.6), 4.4, 1.6, SKIN_D);
  if (dir === "down") {
    s.rect(9, y(11), 1, 3, SKIN_D);
    s.rect(22, y(11), 1, 3, SKIN_D);
  }
  // Tóc: mái + tóc mai, búi + trâm; sau lưng thì tóc dài phủ gáy
  if (dir === "up") {
    s.ellipse(16, y(10.4), 6.8, 6, hair);
    quad(s, 12, y(13), 20, y(13), 18.6, y(22), 13.4, y(22), hair);
    s.line(15, y(8), 15, y(20), hairL, 1);
    s.line(18, y(10), 17.6, y(18), hairL, 1);
  } else if (side) {
    s.ellipse(hx - sg * 2.6, y(10), 4.6, 5.6, hair);
    s.ellipse(hx, y(6.6), 6.6, 3.2, hair);
    s.tri(hx + sg * 2, y(7), hx + sg * 6, y(7.4), hx + sg * 4.6, y(10.4), hair);
    quad(
      s,
      hx - sg * 6.4,
      y(11),
      hx - sg * 4,
      y(11),
      hx - sg * 4.4,
      y(16.4),
      hx - sg * 6,
      y(16.4),
      hair,
    );
    s.line(hx - sg * 4, y(7), hx - sg * 5, y(13), hairL, 1);
  } else {
    s.ellipse(16, y(6.8), 6.8, 3.6, hair);
    s.tri(10, y(7), 16, y(7), 11.4, y(11), hair);
    s.tri(16, y(7), 22, y(7), 20.6, y(11), hair);
    s.rect(9, y(8), 2, 5, hair);
    s.rect(21, y(8), 2, 5, hair);
    s.line(13, y(5.4), 18, y(5), hairL, 1);
  }
  s.circle(hx - (side ? sg * 1 : 0), y(3.8), 2.8, hair);
  s.set(Math.round(hx - (side ? sg * 1 : 0)) - 1, y(3), hairL);
  s.rect(Math.round(hx - (side ? sg * 1 : 0)) - 3, y(5), 7, 1, GOLD);
  // Mặt: mắt có đốm sáng, má hồng, miệng
  const eye = (ex) => {
    s.rect(ex, y(11), 2, 2, 0x241c18);
    s.set(ex, y(11), 0xffffff);
  };
  if (dir === "down") {
    eye(13);
    eye(18);
    s.set(12, y(14), 0xe9a394, 200);
    s.set(20, y(14), 0xe9a394, 200);
    s.rect(15, y(15), 2, 1, 0xb9725f);
  } else if (side) {
    eye(Math.round(hx + sg * 3) - (sg > 0 ? 1 : 0));
    s.set(Math.round(hx + sg * 6.6), y(12), SKIN);
    s.set(Math.round(hx + sg * 3), y(14), 0xe9a394, 200);
  }

  // Dáng NỮ (`nu`, NV-02): cùng thân và khung với nam, thêm tóc dài buông, hoa cài búi, mi mắt, môi hồng, dải lụa thắt eo. Vẽ SAU phần chung nên bản nam không đổi điểm nào.
  if (nu) {
    const PINK = 0xe58fa7;
    const PINK_D = 0xc4627f;
    const bx = Math.round(hx - (side ? sg * 1 : 0));
    if (dir === "down") {
      // hai lọn tóc dài buông trước vai, mi mắt, môi
      quad(s, 8.6, y(8), 10.6, y(8), 11, y(21), 9, y(21), hair);
      quad(s, 21.4, y(8), 23.4, y(8), 23, y(21), 21, y(21), hair);
      s.set(9, y(13), hairL);
      s.set(22, y(13), hairL);
      s.set(12, y(11), 0x241c18);
      s.set(20, y(11), 0x241c18);
      s.rect(15, y(15), 2, 1, PINK_D);
      // dải lụa thắt eo thay tua vàng: nơ + hai đuôi
      s.rect(13, y(25), 1, 4, robe);
      s.rect(14, y(22), 4, 2, PINK);
      s.rect(14, y(24), 1, 5, PINK);
      s.rect(17, y(24), 1, 4, PINK_D);
    } else if (dir === "up") {
      // tóc dài tới eo, buộc dải lụa
      quad(s, 12, y(13), 20, y(13), 19.6, y(27), 12.4, y(27), hair);
      s.line(15, y(14), 14.6, y(26), hairL, 1);
      s.line(18, y(15), 17.8, y(25), hairL, 1);
      s.rect(13, y(17), 6, 1, PINK);
      s.rect(15, y(18), 1, 3, PINK_D);
    } else {
      // nghiêng: tóc dài sau lưng tới eo, mi mắt, môi
      quad(
        s,
        hx - sg * 6.6,
        y(11),
        hx - sg * 3.6,
        y(11),
        hx - sg * 4.6,
        y(26),
        hx - sg * 7,
        y(26),
        hair,
      );
      s.line(hx - sg * 5, y(13), hx - sg * 5.6, y(24), hairL, 1);
      s.rect(Math.round(hx - sg * 6.6) - (sg > 0 ? 0 : 2), y(18), 3, 1, PINK);
      s.set(Math.round(hx + sg * 5), y(14.6), PINK_D);
    }
    // hoa cài bên búi tóc (cả bốn hướng)
    const fx = dir === "up" ? bx - 3 : bx + (side ? -sg * 2 : 3);
    s.circle(fx, y(4.6), 1.6, PINK);
    s.set(fx, y(5), 0xffe9a8);
  }

  // Vung kiếm: lưỡi sáng + vệt kiếm khí mờ quét từ nhịp trước
  if (mode === "slash") {
    const angles = [-0.65, 0.0, 0.65];
    const base =
      dir === "right" ? 0 : dir === "down" ? Math.PI / 2 : dir === "left" ? Math.PI : -Math.PI / 2;
    const a = base + angles[step % 3];
    for (let t = 0.1; t <= 0.9; t += 0.06) {
      const b = a - t * 0.9;
      s.set(
        16 + Math.cos(b) * 13.6,
        y(20) + Math.sin(b) * 13.6,
        0xbfe9ff,
        Math.round(170 * (1 - t)),
      );
      s.set(
        16 + Math.cos(b) * 12.4,
        y(20) + Math.sin(b) * 12.4,
        0xbfe9ff,
        Math.round(110 * (1 - t)),
      );
    }
    const gx = 16 + Math.cos(a) * 6;
    const gy = y(20) + Math.sin(a) * 6;
    const tx = 16 + Math.cos(a) * 14.4;
    const ty = y(20) + Math.sin(a) * 14.4;
    s.line(gx, gy, tx, ty, 0xe8f6ff, 2.4);
    s.line(gx, gy, tx, ty, 0x9ad8f0, 1);
    s.circle(gx, gy, 1.8, GOLD);
    s.circle(16 + Math.cos(a) * 4, y(20) + Math.sin(a) * 4, 1.5, SKIN);
  }

  outlineBody(s, OUT);
  return s;
}

/** Tờ so sánh nhân vật: hai khối (đứng bốn hướng + đi xuống 4 khung; đi phải 4 khung + chém phải 3 khung + chém xuống), mỗi khối hàng trên là bản đang dùng, hàng dưới là bản tự làm. */
function nhanVatSheet(p, k = 6, nu = false) {
  const blocks = [
    [
      ["down", "idle", 0],
      ["up", "idle", 0],
      ["left", "idle", 0],
      ["right", "idle", 0],
      ["down", "walk", 0],
      ["down", "walk", 1],
      ["down", "walk", 2],
      ["down", "walk", 3],
    ],
    [
      ["right", "walk", 0],
      ["right", "walk", 1],
      ["right", "walk", 2],
      ["right", "walk", 3],
      ["right", "slash", 0],
      ["right", "slash", 1],
      ["right", "slash", 2],
      ["up", "walk", 1],
    ],
  ];
  const w = 32;
  const h = 40;
  const pad = 2;
  const sheet = new Surface((w + pad) * 8 + pad, (h + pad) * 4 + pad);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  blocks.forEach((cols, b) =>
    [drawCultivatorFrame, drawCultivatorFrameTuLam].forEach((fn, r) =>
      cols.forEach(([dir, mode, step], c) => {
        // hàng trên luôn là thân chibi đang dùng (nữ hiện dùng thân khác cỡ, xem ghi chú ở PR); hàng dưới là bản tự làm (nam / nữ theo `nu`)
        const x = pad + c * (w + pad);
        const yy = pad + (b * 2 + r) * (h + pad);
        sheet.rect(x, yy, w, h, c % 2 === 0 ? 0x6f9a55 : 0xb5ab95);
        sheet.blit(fn(p.robe, p.trim, p.hair, dir, mode, step, nu), x, yy);
      }),
    ),
  );
  return scaleUp(sheet, k);
}

/**
 * Mười hai pháp bào (id, màu `ItemDef.color`): thân `me` / `other` bị NHÂN màu này trong game (`sprite.setTint(robeDef.color)`) khi áo không có bộ khung vẽ riêng.
 * Bảng chép từ `shared/src/items.ts` (script .mjs không nhập được TypeScript); `client/src/nhan-vat-tu-lam.test.ts` canh khớp từng dòng.
 */
const ROBE_TINTS = [
  ["tho_nhung_bao", 0xe9e1cf],
  ["hac_ho_bao", 0x3e3328],
  ["xich_lan_bao", 0xa32a22],
  ["suong_ho_bao", 0xd9e7ec],
  ["quy_giap_bao", 0x49573f],
  ["giao_lan_bao", 0x1d3550],
  ["han_lang_bao", 0x7fa6cc],
  ["bao_huyet_nguyet", 0xa85a4a],
  ["bao_lan_giao", 0x2f5f95],
  ["bao_sa_giap", 0x9a7a4a],
  ["bao_khoi_giap", 0x8a919c],
  ["bao_hao_quang", 0x7f8a9c],
];

/** Nhuộm như `setTint` của Phaser: nhân từng kênh màu của MỌI điểm ảnh với màu áo (giữ độ trong suốt). */
function tintSurface(src, hex) {
  const out = new Surface(src.w, src.h);
  const k = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  for (let i = 0; i < src.data.length; i += 4) {
    for (let c = 0; c < 3; c++) out.data[i + c] = Math.round((src.data[i + c] * k[c]) / 255);
    out.data[i + 3] = src.data[i + 3];
  }
  return out;
}

/** Tờ thử NHUỘM: 12 màu áo thật nhân lên thân `me` đứng nhìn xuống; hàng 1-2 bản đang dùng, hàng 3-4 bản tự làm (6 áo mỗi hàng, cùng thứ tự `ROBE_TINTS`). */
function nhuomSheet(p, k = 6) {
  const w = 32;
  const h = 40;
  const pad = 2;
  const sheet = new Surface((w + pad) * 6 + pad, (h + pad) * 4 + pad);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  [drawCultivatorFrame, drawCultivatorFrameTuLam].forEach((fn, r) => {
    const base = fn(p.robe, p.trim, p.hair, "down", "idle", 0);
    ROBE_TINTS.forEach(([, hex], i) => {
      const x = pad + (i % 6) * (w + pad);
      const yy = pad + (r * 2 + Math.floor(i / 6)) * (h + pad);
      sheet.rect(x, yy, w, h, 0x6f9a55);
      sheet.blit(tintSurface(base, hex), x, yy);
    });
  });
  return scaleUp(sheet, k);
}

/** Nhân vật mẫu chờ chốt phong cách (#1826): bộ áo mặc định của người chơi (`me`). */
const NHAN_VAT_MAU = { key: "me", ma: "NV-01", robe: 0xf0ece1, trim: 0x2b6e8f, hair: 0x1f1a17 };

/** NPC có bản tự làm ĐÃ DUYỆT, ĐANG DÙNG trong game từ mục 81 (#1826 lát c): id trong game -> mã ở trang duyệt + bảng màu (cùng nghĩa với `cfg` của `drawNpcSprite`). */
const NPC_TU_LAM = {
  // Trưởng trấn Lạc Hà: lão nhân áo nâu viền vàng, tóc bạc búi, mày bạc, râu dài, chống trượng gỗ đầu ngọc
  truong_tran: {
    ma: "NPC-01",
    robe: 0x7a5c3e,
    trim: 0xe6c365,
    hair: 0xd8d2c5,
    chu_thich:
      "lão trưởng trấn 36x42: áo khoác nâu nẹp vàng lộ áo trong, gấu áo lượn, đai có vòng ngọc bội, tóc búi + mày + râu bạc dài, chống trượng gỗ đầu ngọc; viền tối, ba tông (cùng phong cách NV-01)",
  },
  // Lão dược sư Hà lão (LÃO ÔNG: lời thoại xưng "lão phu"): áo lục viền lục nhạt, mũ thầy thuốc, râu bạc ngắn tỉa tròn, tay trái cầm nhánh linh thảo, tay phải xách hồ lô đan dược, túi thuốc đeo chéo
  duoc_su: {
    ma: "NPC-02",
    robe: 0x3f7850,
    trim: 0xb8e0a0,
    hair: 0xd8d2c5,
    prop: "gourd",
    head: "cap",
    beard: "short",
    chu_thich:
      "lão dược sư (lão ÔNG) 36x42: áo lục viền lục nhạt, mũ thầy thuốc, mày + râu bạc ngắn, dây túi thuốc đeo chéo, tay trái cầm nhánh linh thảo, tay phải xách hồ lô đan dược nút đỏ; cùng phong cách NPC-01",
  },
  // Thợ rèn Thiết Ngưu: tráng niên vạm vỡ da rám lửa lò, tóc đen búi buộc khăn trán, không râu, áo đỏ gạch xắn tay, tạp dề da sẫm, tay phải cầm búa sắt
  tho_ren: {
    ma: "NPC-03",
    robe: 0x8c3b2a,
    trim: 0x473933,
    hair: 0x241c18,
    skin: 0xdcb088,
    prop: "hammer",
    head: "band",
    beard: "none",
    apron: 0x4a3526,
    chu_thich:
      "thợ rèn tráng niên 36x42: da rám, tóc đen búi buộc khăn trán, không râu, áo đỏ gạch xắn tay, tạp dề da sẫm có yếm, tay phải cầm búa sắt đầu thép; cùng phong cách NPC-01",
  },
  // Lão đan sư Mộc Diên: áo vàng đất viền ngà, tóc bạc búi đội kim quan nhỏ, râu bạc chẻ đôi, tay trái phe phẩy quạt lá, lò đan ba chân đang cháy đặt bên phải
  lao_dan: {
    ma: "NPC-14",
    robe: 0xb07a3a,
    trim: 0xf2e0b0,
    hair: 0xe8e4da,
    prop: "cauldron",
    head: "crown",
    beard: "fork",
    chu_thich:
      "lão đan sư 36x42: áo vàng đất viền ngà, tóc bạc búi đội kim quan nhỏ, râu bạc chẻ đôi, tay trái cầm quạt lá, lò đan ba chân đai vàng đang cháy đặt bên phải; cùng phong cách NPC-01",
  },
  // Lão phù sư Tô Linh Ấn: áo tím viền tím nhạt, mũ cao sẫm đính ngọc, ria rủ + chòm râu dê, tay phải giơ dải phù vàng nét chu sa, tay trái cầm bút lông
  lao_phu: {
    ma: "NPC-15",
    robe: 0x7a5aa0,
    trim: 0xe9dcf5,
    hair: 0xe8e4da,
    prop: "talisman",
    head: "tallhat",
    beard: "goatee",
    chu_thich:
      "lão phù sư 36x42: áo tím viền tím nhạt, mũ cao sẫm đính ngọc, ria rủ + chòm râu dê bạc, tay phải giơ dải phù vàng có nét chu sa đỏ, tay trái cầm bút lông; cùng phong cách NPC-01",
  },
  // Lái buôn Mạc Thông (Thanh Lộ): áo tím viền vàng, mũ quả dưa đính khuy vàng, ria mép, khung gùi gỗ sau lưng chất cuộn vải đỏ + hòm hàng, tay phải cầm xâu tiền
  lai_buon: {
    ma: "NPC-05",
    robe: 0x6b4f8a,
    trim: 0xe6c365,
    hair: 0x241c18,
    prop: "pack",
    head: "skullcap",
    beard: "mustache",
    chu_thich:
      "lái buôn 36x42: áo tím viền vàng, mũ quả dưa khuy vàng, ria mép, khung gùi gỗ sau lưng chất cuộn vải đỏ + hòm hàng + bầu nước, tay phải cầm xâu tiền; cùng phong cách NPC-01",
  },
  // Trạm úy Lôi Báo (Thanh Lộ): đội trưởng thợ săn giữ ải, da rám, mũ da nẹp thép, râu quai nón ngắn, áo ô-liu có giáp da ngực + cầu vai, tay phải chống giáo tua đỏ
  tran_uy: {
    ma: "NPC-06",
    robe: 0x4a6b3a,
    trim: 0xc9d36a,
    hair: 0x241c18,
    skin: 0xe0b890,
    prop: "spear",
    head: "leathercap",
    beard: "short",
    armor: 0x6e5a3a,
    chu_thich:
      "trạm úy 36x42: da rám, mũ da nẹp thép, râu ngắn, áo ô-liu có giáp da ngực đinh tán + cầu vai, tay phải chống giáo dài đầu thép tua đỏ; cùng phong cách NPC-01",
  },
  // Thủ môn bí cảnh Huyền Cơ: lão nhân kín tiếng giữ cửa bí cảnh, áo lam trùm mũ áo, râu bạc dài, ngọc phù lam trước ngực, tay phải chống gậy treo đèn lồng
  thu_mon: {
    ma: "NPC-13",
    robe: 0x3a6f8f,
    trim: 0xb8e0f0,
    hair: 0xd8d2c5,
    prop: "lantern",
    head: "hood",
    chu_thich:
      "thủ môn bí cảnh 36x42: lão nhân áo lam trùm mũ áo nhọn, râu bạc dài, ngọc phù lam trước ngực, tay phải chống gậy cong treo đèn lồng vàng có quầng sáng và tua đỏ; cùng phong cách NPC-01",
  },
  // Trạm trưởng Vọng Sương Tống Vân Hạc: lão nho sinh giữ trạm bên đầm sương, áo lam xám, khăn nho sinh sẫm có dải lam buông, râu bạc ngắn, gậy treo đèn lồng
  tram_truong: {
    ma: "NPC-07",
    robe: 0x4a6b78,
    trim: 0xd9e7ec,
    hair: 0xd8d2c5,
    prop: "lantern",
    head: "scholar",
    beard: "short",
    chu_thich:
      "trạm trưởng Vọng Sương 36x42: lão nho sinh áo lam xám, khăn nho sinh sẫm có đai và dải lam buông bên trái, râu bạc ngắn, ngọc phù, tay phải chống gậy treo đèn lồng; cùng phong cách NPC-01",
  },
  // Lái buôn Vọng Sương Phó Quang: lái buôn đầm lầy tóc hoa râm, nón lá rộng vành che sương, râu ngắn, áo tím xám viền vàng, khung gùi sau lưng, xâu tiền
  lai_buon_suong: {
    ma: "NPC-08",
    robe: 0x7a5f8c,
    trim: 0xe8c25a,
    hair: 0x8a8f99,
    prop: "pack",
    head: "strawhat",
    beard: "short",
    chu_thich:
      "lái buôn Vọng Sương 36x42: nón lá rộng vành, tóc râu hoa râm ngắn, áo tím xám viền vàng, khung gùi gỗ sau lưng chất cuộn vải + hòm hàng, tay phải cầm xâu tiền; cùng phong cách NPC-01",
  },
  // Thợ rèn Vọng Sương Hồ Thiết: thợ rèn đứng tuổi da sạm, khăn đỏ trùm đầu thắt nút, râu nâu ngắn, áo đỏ đất xắn tay, tạp dề da đen, búa sắt
  tho_ren_suong: {
    ma: "NPC-09",
    robe: 0x9a4a30,
    trim: 0xc9d36a,
    hair: 0x4a3f38,
    skin: 0xd9aa80,
    prop: "hammer",
    head: "bandana",
    beard: "short",
    apron: 0x3a3028,
    chu_thich:
      "thợ rèn Vọng Sương 36x42: da sạm, khăn đỏ trùm đầu thắt nút bên trái, râu nâu ngắn, áo đỏ đất xắn tay, tạp dề da đen, tay phải cầm búa sắt; cùng phong cách NPC-01",
  },
  // Trạm trưởng Hàn Vân Thôi Tuyết Phong: lão trạm trưởng trên núi tuyết, áo lam băng, mũ lông xanh thẫm viền lông trắng có chỏm, râu bạc ngắn, gậy treo đèn lồng
  tram_truong_han: {
    ma: "NPC-10",
    robe: 0x3f5f8a,
    trim: 0xe6f6ff,
    hair: 0xe6ecf2,
    prop: "lantern",
    head: "furcap",
    cap: 0x2a4468,
    fur: 0xf2f6fa,
    beard: "short",
    chu_thich:
      "trạm trưởng Hàn Vân 36x42: áo lam băng, mũ lông xanh thẫm viền lông trắng có chỏm, râu bạc ngắn, ngọc phù, tay phải chống gậy treo đèn lồng; cùng phong cách NPC-01",
  },
  // Lái buôn Hàn Vân Kỳ Thiên Lộc: lái buôn núi tuyết tóc xám, mặt nhẵn, mũ da che tai viền lông, áo lam xám viền vàng, khung gùi sau lưng, xâu tiền
  lai_buon_han: {
    ma: "NPC-11",
    robe: 0x5d6f9a,
    trim: 0xf0d27a,
    hair: 0x4a4f5c,
    prop: "pack",
    head: "earflap",
    cap: 0x7a5a3a,
    fur: 0xe8e0d0,
    beard: "clean",
    chu_thich:
      "lái buôn Hàn Vân 36x42: mũ da nâu che tai viền lông ngà, mặt nhẵn, áo lam xám viền vàng, khung gùi gỗ sau lưng chất cuộn vải + hòm hàng, tay phải cầm xâu tiền; cùng phong cách NPC-01",
  },
  // Thợ rèn Hàn Vân Lô Băng Thiết: thợ rèn xứ lạnh, khăn choàng lam trùm đầu phủ vai, râu xám ngắn, áo mận xắn tay, tạp dề xám thép, búa sắt
  tho_ren_han: {
    ma: "NPC-12",
    robe: 0x6a3f4a,
    trim: 0x9fd0ea,
    hair: 0xa4adb8,
    prop: "hammer",
    head: "shawl",
    shawl: 0x6a8ab0,
    beard: "short",
    apron: 0x3a4a5a,
    chu_thich:
      "thợ rèn Hàn Vân 36x42: khăn choàng lam trùm đầu phủ hai vai, râu xám ngắn, áo màu mận xắn tay, tạp dề xám thép, tay phải cầm búa sắt; cùng phong cách NPC-01",
  },
  // Bảng cáo thị (VẬT, không phải người: `vat` -> `drawCaoThiTuLam`): bảng gỗ hai cột dưới mái ngói, ba tờ cáo thị có dòng chữ giả (nét mực ngang, KHÔNG phải chữ thật) + ấn đỏ, tua đỏ treo đầu mái
  cao_thi: {
    ma: "NPC-04",
    vat: true,
    chu_thich:
      "bảng cáo thị 36x42: hai cột gỗ có mặt sáng / tối + đá kê chân, khung gỗ ba tông, mái ngói có hàng ngói + nẹp vàng + đầu mái cong, ba tờ giấy có nét mực + ấn đỏ (một tờ cũ ngả vàng), tua đỏ; viền tối",
  },
  // --- Năm NPC Tuyết Đao Quan (NPC-16..20, #2378): người dùng duyệt 25/12/2026 ---
  // Thợ rèn Tuyết Đao Đồng Lão Thiết (Lang Hoang): LÃO thợ (râu bạc dài), da rám lửa lò, mũ lông trắng chống tuyết, tấm da sói xám choàng vai
  // (da Lang Hoang là thứ lão nhận rèn), tạp dề da sẫm; búa rèn dựng bên phải + tay trái cầm kìm kẹp thanh sắt nung đỏ (nét nhận dạng của bản đang dùng)
  tho_ren_tuyet_dao: {
    ma: "NPC-16",
    robe: 0x6a4a3a,
    trim: 0xdfe6f0,
    hair: 0xe4e6ea,
    skin: 0xd8a880,
    prop: "hammerTongs",
    head: "furcap",
    cap: 0x5a3e30,
    fur: 0xf4f6f8,
    pelt: 0x5c6270,
    apron: 0x3a2e28,
    chu_thich:
      "lão thợ rèn Tuyết Đao 36x42: mũ lông trắng, râu bạc dài, da sói sẫm choàng vai, áo nâu + tạp dề da; búa rèn bên phải, tay trái cầm kìm kẹp sắt nung đỏ; cùng phong cách NPC-01",
  },
  // Quan úy Tuyết Đao Ngô Cự: võ quan giữ ải mười năm, mũ sắt chỏm lông xanh có che gáy, giáp lá thép, ria tỉa; giáo dài (nét của bản đang dùng)
  quan_uy_tuyet_dao: {
    ma: "NPC-17",
    robe: 0x4a5a7a,
    trim: 0xdfe6f0,
    hair: 0x3a3a42,
    prop: "spear",
    head: "helm",
    plume: 0x3a6ab0,
    armor: 0x6a7480,
    beard: "mustache",
    chu_thich:
      "quan úy Tuyết Đao 36x42: mũ sắt chỏm lông xanh có che gáy, giáp lá thép, áo lam xám, ria tỉa; giáo dài bên phải; cùng phong cách NPC-01",
  },
  // Lái buôn qua ải Chu Bách Lượng: mũ nỉ rộng vành chóp bằng cài lông chim đỏ, chòm râu dê, áo vàng đất; gùi hàng (nét của bản đang dùng)
  lai_buon_tuyet_dao: {
    ma: "NPC-18",
    robe: 0x8a6a3a,
    trim: 0xf0d27a,
    hair: 0x4a3f38,
    prop: "pack",
    head: "merchant",
    beard: "goatee",
    chu_thich:
      "lái buôn qua ải 36x42: mũ nỉ rộng vành chóp bằng cài lông chim đỏ, chòm râu dê, áo vàng đất viền vàng; gùi hàng có cuộn vải + hòm + bầu nước; cùng phong cách NPC-01",
  },
  // Tán tu Đỗ Thập Tam Nương (NỮ, con nhà thợ săn): búi tóc cao cài trâm, tóc mai dài, áo lục; cây cung CAO HƠN NGƯỜI chống đất bên phải, bầu rượu đeo hông trái
  do_thap_tam_nuong: {
    ma: "NPC-19",
    robe: 0x5a7a4a,
    trim: 0xe6c365,
    hair: 0x2b2623,
    skin: 0xf0d2b4,
    prop: "bow",
    head: "bun",
    beard: "clean",
    nu: true,
    chu_thich:
      "tán tu nữ 36x42: búi tóc cao cài trâm đỏ, tóc mai dài, mặt nữ, áo lục viền vàng; cây cung gỗ cao hơn người chống đất bên phải, bầu rượu đeo hông trái; cùng phong cách NPC-01",
  },
  // Người xem cờ Đoan Mộc Thu: cao nhân ẩn mình, khăn nho sinh, ria mảnh, áo lam ngọc; hai tay ôm bàn cờ vây nhỏ có quân đen trắng (nét của bản đang dùng)
  doan_moc_thu: {
    ma: "NPC-20",
    robe: 0x3f7a7a,
    trim: 0xdfe6f0,
    hair: 0x2b2623,
    prop: "board",
    head: "scholar",
    beard: "mustache",
    chu_thich:
      "người xem cờ 36x42: khăn nho sinh, ria mảnh, áo lam ngọc viền trắng; hai tay ôm bàn cờ vây nhỏ trước ngực (lưới + quân đen trắng); cùng phong cách NPC-01",
  },
  // --- NPC-21..28 (Lang Hoang, Uy Vân Kinh, Bến Vong Xuyên): người dùng duyệt 25/12/2026; cấu hình + nét riêng ở `npc-tu-lam/uy-van.mjs` ---
  ...NPC_UY_VAN,
};

/**
 * NPC tự làm CHƯA CÓ trong `NPCS` (hai NPC ngoại trang ở `docs/NGOAI_TRANG_DE_XUAT.md`, #2001): không có hình cũ để so nên bảng riêng.
 * Mã `NT-nn` để không giành số của dãy `NPC-nn` (cấp theo thứ tự `NPCS`). Người dùng đã duyệt 25/12/2026: khung `npc-<id>` ĐÃ vào atlas,
 * còn dữ liệu NPC (`NPCS`, `COSMETIC_NPCS`) đi ở PR `shared/` của #2003.
 */
const NPC_NGOAI_TRANG = {
  // Tống Cẩm Nhi, người bán phục sức: hai búi tóc bên cài hoa, áo nâu vàng; hai tay ôm chồng vải gấp ba màu, dải lụa buông
  tong_cam_nhi: {
    ma: "NT-01",
    ten: "Tống Cẩm Nhi — Người bán phục sức (NPC mới)",
    robe: 0xb07a4a,
    trim: 0xf4e2b8,
    hair: 0x3a2620,
    skin: 0xf4d8ba,
    prop: "cloth",
    head: "twinbuns",
    beard: "clean",
    nu: true,
    chu_thich:
      "người bán phục sức 36x42: hai búi tóc bên cài hoa đỏ, mặt nữ, áo nâu vàng viền ngà; hai tay ôm chồng vải gấp đỏ / ngọc / lam, dải lụa đỏ buông; cùng phong cách NPC-01",
  },
  // Cầm Tú, thợ tóc: tóc vấn hai vòng cao, áo lam xám; tay phải giơ gương đồng tròn, tay trái cầm lược gỗ
  cam_tu_guong: {
    ma: "NT-02",
    ten: "Cầm Tú — Thợ tóc (NPC mới)",
    robe: 0x6b8e9c,
    trim: 0xe8eef2,
    hair: 0x26222c,
    skin: 0xf2d6ba,
    prop: "mirror",
    head: "loops",
    beard: "clean",
    nu: true,
    chu_thich:
      "thợ tóc 36x42: tóc vấn hai vòng cao cài trâm ngọc, mặt nữ, áo lam xám viền trắng; tay phải giơ gương đồng tròn có đốm sáng, tay trái cầm lược gỗ; cùng phong cách NPC-01",
  },
};

/**
 * NPC TỰ LÀM bản mới (2D-1 lát c, #1826): cùng khung 36x42, cùng đường chân và bóng với `drawNpcSprite` (thay được mà không sửa logic), cùng phong cách với
 * `drawCultivatorFrameTuLam` (vai ngang + vạt xoè, ba tông, viền tối, mắt có đốm sáng). MẪU đầu: `truong_tran`. CHƯA dùng trong atlas: hình thật giữ tới khi người dùng tick.
 */
/** Bảng cáo thị TỰ LÀM 36x42 (NPC-04; cùng khung + đường chân với bảng đang dùng: hai chân cột chạm y = 37). */
function drawCaoThiTuLam() {
  const OUT = 0x241c18;
  const W_D = 0x5c3d24;
  const W_M = 0x7a5232;
  const W_L = 0x9c6d44;
  const W_HL = 0xb98a5c;
  const ROOF = 0x3d2e28;
  const ROOF_L = 0x5a4640;
  const GOLD = 0xc9a24a;
  const PAPER = 0xf3ecda;
  const PAPER_D = 0xd8cdb4;
  const OLD = 0xe6d9b0;
  const INK = 0x4a4038;
  const SEAL = 0xa31d1d;
  const s = new Surface(36, 42);
  s.ellipse(18, 38, 13, 2.4, 0x000000, 60);
  // hai cột gỗ: mặt trái sáng, mặt phải tối; đá kê chân
  for (const x of [8, 25]) {
    s.rect(x, 13, 3, 24, W_M);
    s.rect(x, 13, 1, 24, W_L);
    s.rect(x + 2, 13, 1, 24, W_D);
    s.rect(x - 1, 36, 5, 2, 0x8a8478);
    s.rect(x - 1, 36, 2, 1, 0xb4ada0);
  }
  // khung bảng + mặt bảng ghép ván
  s.rect(5, 12, 26, 18, W_D);
  s.rect(7, 14, 22, 14, W_L);
  s.rect(7, 14, 22, 1, W_HL);
  s.rect(7, 27, 22, 1, W_M);
  for (const x of [14, 21]) s.rect(x, 15, 1, 12, W_M);
  // mái ngói: thân mái sẫm, ba hàng ngói so le, nẹp vàng dưới mái, hai đầu mái cong lên
  s.tri(18, 3, 4, 12, 32, 12, ROOF);
  s.rect(4, 11, 29, 2, ROOF);
  for (let r = 0; r < 3; r++)
    for (let x = 9 - r * 2 + (r % 2); x <= 27 + r * 2; x += 3)
      // chỉ chấm ngói TRÊN thân mái (chấm ra ngoài tam giác sẽ thành răng cưa ở mép mái)
      if (s.data[s.idx(x, 6 + r * 2) + 3] === 255) s.set(x, 6 + r * 2, ROOF_L);
  s.rect(17, 3, 3, 1, ROOF_L);
  s.rect(4, 12, 29, 1, GOLD);
  s.set(3, 11, ROOF);
  s.set(3, 10, ROOF);
  s.set(33, 11, ROOF);
  s.set(33, 10, ROOF);
  // ba tờ cáo thị: tờ lớn mới, tờ nhỏ, tờ cũ ngả vàng; nét mực ngang (không phải chữ) + ấn đỏ
  s.rect(9, 15, 8, 11, PAPER);
  s.rect(9, 25, 8, 1, PAPER_D);
  for (const [y, w] of [
    [17, 6],
    [19, 5],
    [21, 6],
  ])
    s.rect(10, y, w, 1, INK);
  s.rect(13, 23, 3, 2, SEAL);
  s.rect(19, 15, 7, 6, PAPER);
  s.rect(20, 17, 5, 1, INK);
  s.rect(20, 19, 3, 1, INK);
  s.rect(20, 22, 8, 5, OLD);
  s.rect(21, 23, 5, 1, INK);
  s.rect(25, 25, 2, 1, SEAL);
  s.set(20, 22, PAPER_D);
  // tua đỏ treo đầu mái phải
  s.rect(31, 13, 1, 3, GOLD);
  s.rect(30, 16, 3, 4, 0xc8323a);
  s.rect(31, 20, 1, 2, 0xc8323a);
  outlineBody(s, OUT);
  return s;
}

/** Đồ nghề mà nhánh vẽ tay phải còn vẽ cả vật ở phía kia (lò, bàn cờ, chồng vải): bỏ tay phải thì vẫn phải vào nhánh. */
const HAI_TAY = new Set(["cauldron", "cloth", "board", "hammer", "hammerTongs", "pack", "bow"]);

function drawNpcSpriteTuLam(id, P = {}) {
  const cfg =
    NPC_TU_LAM[id] ??
    NPC_NGOAI_TRANG[id] ??
    NPC_CHO_DUYET[id] ??
    NPC_HAN_GIAO[id] ??
    NPC_DONG_PHU[id] ??
    NPC_SU_GIA[id] ??
    NPC_SA_O[id];
  if (!cfg) throw new Error(`drawNpcSpriteTuLam: chưa có bản tự làm cho '${id}'`);
  if (cfg.vat) return drawCaoThiTuLam();
  const mat = new Surface(...(P.co ?? [36, 42]));
  // `P` (tuỳ chọn, `npc-tu-lam/dong-tac-npc.mjs`): tư thế của một khung hoạt ảnh; thiếu thì ra đúng hình một khung
  const [gx, gy] = P.goc ?? [0, 0];
  let s = lech(mat, gx, gy);
  /** Từ đây vẽ phần `ten`: dịch theo tư thế. */
  const phan = (ten) => {
    const [dx, dy] = P[ten] ?? [0, 0];
    s = lech(mat, gx + dx, gy + dy);
  };
  const bo = (ten) => P.bo?.includes(ten) ?? false;
  const OUT = 0x241c18;
  const SKIN = cfg.skin ?? 0xedcfae;
  const SKIN_D = cfg.skin ? shadeHex(cfg.skin, 0.84) : 0xcfa684;
  const GOLD = 0xc9a24a;
  const { robe, trim, hair } = cfg;
  const robeL = shadeHex(robe, 1.22);
  const robeD = shadeHex(robe, 0.84);
  const robeDD = shadeHex(robe, 0.68);
  const trimD = shadeHex(trim, 0.72);
  const hairD = shadeHex(hair, 0.8);
  const WOOD = 0x5c3d24;
  const prop = cfg.prop ?? "staff";
  /** Nét riêng của NPC (`npc-tu-lam/*.mjs`): màu + phép vẽ chung đưa kèm. */
  const K = { SKIN, SKIN_D, robe, robeD, robeDD, trim, trimD, WOOD, quad };

  s.ellipse(18, 38, 11, 4, 0x000000, 75);

  if (prop === "lantern") {
    // quầng sáng mờ của đèn lồng (vẽ trước mọi thứ, nằm sau người và gậy)
    const q = P.quang ?? 1;
    phan("den");
    s.ellipse(27.4, 13.6, 6.4 * q, 6.4 * q, 0xffe9a0, 46);
    s.ellipse(27.4, 13.6, 4.2 * q, 4.2 * q, 0xffe9a0, 60);
    phan("than");
  }
  if (prop === "pack") {
    // Khung gùi gỗ SAU lưng (vẽ trước thân): hai cọc gỗ, cuộn vải đỏ sọc vàng vắt ngang sau đầu, hòm hàng bên trái, bầu nước treo bên phải
    // (B góp ý ở #1842: dáng quá rộng ở cỡ thật -> khung thu vào 2 px mỗi bên, hòm và bầu nép sát thân)
    s.rect(8, 10, 2, 24, WOOD);
    s.rect(26, 10, 2, 24, WOOD);
    s.rect(8, 10, 1, 24, shadeHex(WOOD, 1.35));
    s.rect(7, 12, 22, 4, 0xb8503a);
    s.rect(7, 12, 22, 1, 0xd9735a);
    for (const x of [8, 10, 25, 27]) s.rect(x, 12, 1, 4, 0xe6c365);
    s.rect(5, 18, 5, 7, 0x9c6d44);
    s.rect(5, 18, 5, 1, 0xc49a66);
    s.rect(5, 21, 5, 1, 0x5c3d24);
    s.set(7, 21, 0xe6c365);
    s.rect(29, 17, 1, 3, 0x5c3d24);
    s.circle(29.4, 21.6, 2, 0xd8a63a);
    s.set(29, 21, 0xf2cf6a);
  }

  cfg.ve?.sau?.(s, K, P);
  P.sau?.(s, K);

  // Giày vải
  for (const x of [13, 19]) {
    s.rect(x, 35, 4, 3, 0x2b2623);
    s.rect(x, 35, 4, 1, 0x4a413b);
  }

  // Áo khoác ngoài: vai ngang, vạt xoè, nửa phải trong bóng; áo trong sáng hơn lộ ở giữa, nẹp vàng chạy dọc hai mép
  // (nit của A: thân dưới không còn hộp vuông: eo thắt nhẹ ở đai, vạt xoè ra, gấu áo LƯỢN cong lên hai bên)
  quad(s, 11, 19, 25, 19, 24, 26, 12, 26, robe);
  quad(s, 12, 26, 24, 26, 28, 34, 8, 34, robe);
  s.ellipse(18, 34, 10, 2.6, robe);
  quad(s, 23, 19, 25, 19, 24, 26, 22.6, 26, robeD);
  quad(s, 22.6, 26, 24, 26, 28, 34, 24, 35, robeD);
  quad(s, 15, 19, 21, 19, 22, 36, 14, 36, robeL);
  s.line(15, 19.4, 14, 36, trim, 1.2);
  s.line(21, 19.4, 22, 36, trimD, 1.2);
  // viền gấu theo đường cong của gấu áo
  for (let x = 8; x <= 28; x++) {
    const t = (x - 18) / 10;
    s.set(x, Math.round(36.4 - t * t * 2.6), robeDD);
  }
  // nếp vạt
  phan("nep");
  s.line(11, 28, 10, 34, robeD, 1);
  s.line(25.4, 27, 26.4, 34, robeDD, 1);
  phan("than");
  // Cổ áo + đai lưng có khoá ngọc và dây ngọc bội
  s.tri(15, 19, 21, 19, 18, 22.6, SKIN_D);
  s.rect(11, 26, 15, 2, GOLD);
  s.rect(11, 27, 15, 1, shadeHex(GOLD, 0.78));
  // khoá đai vàng nhỏ; ngọc bội (nit của A: không còn là một cục): dây mảnh + VÒNG ngọc rỗng giữa + tua đỏ
  s.rect(17, 26, 2, 2, shadeHex(GOLD, 1.35));
  phan("vat");
  if (bo("vat")) {
    // tư thế tự vẽ đồ cầm tay
  } else if (prop === "staff") {
    s.rect(21, 28, 1, 2, trimD);
    s.rect(20, 30, 3, 3, 0x8fd6b4);
    s.set(21, 31, robe);
    s.set(20, 30, 0xdff7ea);
    s.rect(21, 33, 1, 2, 0xa8322c);

    // Trượng gỗ đầu ngọc (bên phải người xem, sau bàn tay): thân có vân sáng, đầu trượng uốn ôm viên ngọc vàng
    s.line(30, 10, 30, 36, WOOD, 2);
    s.line(29.4, 12, 29.4, 36, shadeHex(WOOD, 1.35), 0.8);
    s.circle(30, 7, 3.4, WOOD);
    s.circle(30, 7, 2.4, 0xffe08a);
    s.circle(30.6, 7.6, 1.4, 0xe9b84a);
    s.set(29, 6, 0xffffff);
    s.rect(29, 13, 3, 1, trim);
  } else if (prop === "lantern") {
    // Gậy gỗ đầu uốn cong (đèn lồng treo ở đầu gậy vẽ SAU cùng, xem cuối hàm để không bị mũ áo / tay áo che)
    s.rect(31, 8, 2, 29, WOOD);
    s.rect(31, 12, 1, 24, shadeHex(WOOD, 1.35));
    s.rect(28, 7, 5, 1, WOOD);
    // ngọc phù lam treo trước ngực (dấu của người giữ cửa bí cảnh)
    s.rect(17, 29, 3, 3, 0x7fe0f0);
    s.set(18, 30, 0xe6fbff);
    s.rect(18, 28, 1, 1, trimD);
  } else if (prop === "spear") {
    // Giáo dài dựng bên phải: cán gỗ sẫm, đầu giáo thép có sống sáng, tua đỏ buộc dưới lưỡi
    s.line(30, 8, 30, 36, 0x6e5a3a, 2);
    s.line(29.4, 12, 29.4, 35, 0x94794e, 0.8);
    s.tri(30.5, 2, 28, 9, 33, 9, 0xc8d4dc);
    s.rect(30, 3, 1, 6, 0xf0f6fa);
    s.rect(29, 10, 3, 2, 0xc03030);
    s.set(29, 12, 0xc03030);
    s.set(31, 12, 0x8a2020);
  } else if (prop === "hammer" || prop === "hammerTongs") {
    // Búa rèn dựng đứng bên phải: cán gỗ có đai sắt, đầu búa thép khối có mặt sáng và cạnh tối
    s.line(30, 15, 30, 33, WOOD, 2);
    s.line(29.4, 17, 29.4, 32, shadeHex(WOOD, 1.35), 0.8);
    s.rect(27, 10, 7, 5, 0x6e737b);
    s.rect(27, 10, 7, 1, 0xb4bac2);
    s.rect(28, 11, 4, 1, 0x9aa0a8);
    s.rect(32, 11, 2, 4, 0x4c5058);
    s.rect(29, 15, 3, 1, 0x3a3d44);
  } else if (prop === "gourd") {
    // Dây túi thuốc đeo chéo vai + túi da nhỏ bên hông trái (nắp sáng, khuy vàng)
    s.line(22.4, 19.6, 13.4, 27, 0x5a3f26, 1.4);
    s.rect(12, 28, 4, 4, 0x6b4a2c);
    s.rect(12, 28, 4, 1, 0x8a6540);
    s.set(13, 30, GOLD);
    // Hồ lô đan dược xách ở tay phải: dây treo, hai bầu vàng nâu có bóng và đốm sáng, thắt dây đỏ, nút đỏ
    s.rect(30, 24, 1, 2, 0xa31d1d);
    s.circle(30, 27.4, 2.2, 0xd8a63a);
    s.circle(30, 31.6, 3.3, 0xc9922c);
    s.circle(30.8, 32.2, 2, 0xa87420);
    s.rect(28, 29, 5, 1, 0xa31d1d);
    s.set(29, 27, 0xffe9a8);
    s.set(28, 31, 0xf2cf6a);
    s.set(29, 30, 0xf2cf6a);
  }

  phan("than");
  if (cfg.armor !== undefined) {
    // Giáp da ngực: tấm da ôm ngực có mép sáng và ba đinh tán, đai da chéo vai
    const armorL = shadeHex(cfg.armor, 1.3);
    quad(s, 14, 20, 22, 20, 22.4, 26, 13.6, 26, cfg.armor);
    s.rect(14, 20, 8, 1, armorL);
    s.rect(21, 21, 1, 5, shadeHex(cfg.armor, 0.75));
    for (const x of [15, 18, 20]) s.set(x, 23, 0xd8dee4);
    s.line(14, 19.6, 21.6, 25.4, shadeHex(cfg.armor, 0.6), 1);
  }
  if (cfg.apron !== undefined) {
    // Tạp dề da: yếm che ngực + thân tạp dề phủ áo trong, hai dây vắt vai, mép dưới sờn sáng, vệt xém than
    const apronL = shadeHex(cfg.apron, 1.25);
    quad(s, 15, 21, 21, 21, 21, 26, 15, 26, cfg.apron);
    quad(s, 13.6, 28, 22.4, 28, 23, 35, 13, 35, cfg.apron);
    s.line(15, 21, 14, 19.4, apronL, 1);
    s.line(21, 21, 22, 19.4, apronL, 1);
    s.rect(15, 21, 6, 1, apronL);
    s.rect(13, 35, 10, 1, apronL);
    s.rect(21, 29, 2, 6, shadeHex(cfg.apron, 0.78));
    s.set(16, 31, 0x241c18);
    s.set(19, 33, 0x241c18);
  }

  // Tay áo rộng: tay trái buông, tay phải nắm trượng
  phan("tayT");
  if (!bo("tayT")) {
    s.ellipse(10.2, 24.6, 3.2, 5.6, robe);
    s.ellipse(9.2, 24.6, 1.4, 4.4, robeD);
  }
  // `giauTay`: tay trái đang giơ / chống ở chỗ khác (nét riêng tự vẽ), không vẽ bàn tay buông
  if (!cfg.giauTay && !bo("tayT")) {
    s.ellipse(10.2, 29.4, 2.8, 1.4, trim);
    s.circle(10.2, 31, 1.4, SKIN);
  }
  phan("tayP");
  if (!bo("tayP")) {
    s.ellipse(26.2, 23.4, 3.2, 5, robeD);
    s.ellipse(27.2, 23.6, 1.4, 4, robeDD);
  }
  if (bo("tayP") && !HAI_TAY.has(prop)) {
    // tư thế tự vẽ tay phải
  } else if (prop === "staff") {
    s.ellipse(27.6, 27.4, 2.6, 1.4, trimD);
    s.circle(29.6, 27.6, 1.7, SKIN);
    s.set(30, 28, SKIN_D);
  } else if (prop === "lantern") {
    // tay phải nắm gậy đèn
    s.ellipse(28.6, 27.4, 2.6, 1.4, trimD);
    s.circle(31.4, 27.6, 1.7, SKIN);
    s.set(32, 28, SKIN_D);
  } else if (prop === "pack") {
    // tay phải buông cầm xâu tiền đồng; hai dây gùi vắt qua vai
    if (!bo("tayP")) {
      s.ellipse(25.8, 28.2, 2.6, 1.4, trimD);
      s.circle(25.8, 29.8, 1.4, SKIN_D);
      s.rect(26, 31, 1, 5, 0x8a6a3a);
      for (const y of [31, 33, 35]) s.rect(25, y, 3, 1, 0xe6c365);
    }
    phan("than");
    s.line(13, 19.4, 12.4, 25, 0x5c3d24, 1);
    s.line(23, 19.4, 23.6, 25, 0x5c3d24, 1);
  } else if (prop === "spear") {
    // tay phải nắm cán giáo; cầu vai da hai bên có mép sáng
    s.ellipse(27.6, 27.4, 2.6, 1.4, trimD);
    s.circle(29.8, 27.6, 1.7, SKIN);
    s.set(30, 28, SKIN_D);
    phan("than");
    if (cfg.armor !== undefined) {
      s.ellipse(10.6, 20.4, 3, 2, cfg.armor);
      s.rect(9, 19, 4, 1, shadeHex(cfg.armor, 1.3));
      s.ellipse(25.4, 20.4, 3, 2, shadeHex(cfg.armor, 0.8));
      s.rect(24, 19, 3, 1, cfg.armor);
    }
  } else if (prop === "hammer" || prop === "hammerTongs") {
    // tay áo xắn: cẳng tay trần rám nắng, tay phải nắm cán búa
    phan("tayT");
    s.ellipse(10.2, 28.8, 1.9, 2.6, SKIN);
    s.set(9, 29, SKIN_D);
    phan("tayP");
    if (!bo("tayP")) {
      s.ellipse(28.2, 26.2, 2.4, 1.7, SKIN);
      s.circle(30, 26.4, 1.8, SKIN);
      s.set(31, 27, SKIN_D);
    }
    phan("tayT");
    if (prop === "hammerTongs") {
      // tay trái chìa kìm rèn ra trước: hai càng sắt chéo xuống trái, mỏ kìm kẹp thanh sắt nung (đầu vàng rực -> cam -> đỏ sẫm phía kìm) + hai tia lửa
      s.line(10, 30.4, 6.6, 26.6, 0x3a3d44, 1);
      s.line(10.6, 31.6, 7.4, 27.8, 0x5a5f68, 1);
      s.set(6, 26, 0x2a2d33);
      s.set(7, 28, 0x2a2d33);
      s.rect(3, 26, 2, 2, 0xffe08a);
      s.rect(5, 26, 1, 2, 0xff8a2a);
      s.rect(6, 27, 1, 1, 0xc8323a);
      s.set(3, 26, 0xfff6d0);
      s.set(4, 24, 0xffd65a);
      s.set(2, 23, 0xff8a2a);
      s.circle(10.2, 30.8, 1.5, SKIN);
    }
  } else if (prop === "cauldron") {
    // tay phải buông; lò đan ba chân đặt dưới đất bên phải: thân gang có mặt sáng, vành miệng, hai quai, đai vàng, lửa hai lớp bốc lên
    s.ellipse(25.8, 28.2, 2.6, 1.4, trimD);
    s.circle(25.6, 29.8, 1.4, SKIN_D);
    phan("than");
    const [cao, nghieng] = P.lua ?? [1, 0];
    s.tri(27.4, 27, 32.6, 27, 30 + nghieng, 27 - 6.6 * cao, 0xff8a2a);
    s.tri(28.6, 27, 31.4, 27, 30 + nghieng * 0.6, 27 - 4 * cao, 0xffd65a);
    s.set(32, 22, 0xffd65a);
    s.rect(27, 34, 2, 3, 0x2f2a26);
    s.rect(31, 34, 2, 3, 0x2f2a26);
    s.ellipse(29.8, 31, 3.4, 3.4, 0x4a423c);
    s.ellipse(29, 30, 1.8, 1.6, 0x6e655c);
    s.rect(26, 27, 8, 2, 0x2f2a26);
    s.rect(26, 27, 8, 1, 0x5a524a);
    s.rect(27, 32, 6, 1, GOLD);
    // tay trái cầm quạt lá phe phẩy lò: cán gỗ, mặt quạt ngà có gân
    phan("tayT");
    if (!bo("tayT")) {
      s.line(9.6, 31.4, 7.8, 27.6, WOOD, 1);
      s.ellipse(6.6, 24.4, 3, 3.6, 0xd9c79a);
      s.line(7.6, 27.4, 5, 21.8, 0xa8925e, 0.8);
      s.line(7.6, 27.4, 7.4, 21, 0xa8925e, 0.8);
      s.line(7.6, 27.4, 9, 22.4, 0xa8925e, 0.8);
    }
  } else if (prop === "talisman") {
    // tay phải giơ dải phù vàng (đầu đỏ, nét chu sa gấp khúc); tay trái cầm bút lông chấm chu sa
    s.rect(27, 10, 6, 14, 0xb8923f);
    s.rect(28, 11, 4, 12, 0xf0dfa0);
    s.rect(28, 11, 4, 2, 0xb8372b);
    // nét phù TRỪU TƯỢNG (đường gấp khúc + chấm), cố ý không giống chữ nào
    for (let k = 0; k < 6; k++) s.set(29 + (k % 2), 15 + k, 0xb8372b);
    s.set(28, 22, 0xb8372b);
    s.set(31, 22, 0xb8372b);
    s.ellipse(28.2, 25.4, 2.4, 1.5, trimD);
    s.circle(30, 25.2, 1.7, SKIN);
    phan("tayT");
    if (!bo("tayT")) {
      s.line(9.8, 31.2, 7.4, 22, WOOD, 1.2);
      s.tri(6, 22, 8.6, 21.6, 6.4, 17.6, 0x2b2623);
      s.set(6, 18, 0xb8372b);
      s.set(7, 19, 0xb8372b);
    }
  } else if (prop === "bow") {
    // Cung gỗ CAO HƠN NGƯỜI chống đất bên phải: thân cung cong phình sang phải (mặt sáng / tối), dây cung thẳng, chuôi quấn đỏ ở tầm tay;
    // tay phải nắm thân cung; bầu rượu nhỏ đeo hông trái (dây đỏ, nút gỗ)
    for (let y = 2; y <= 38; y++) {
      const x = 29.4 + 3 * Math.sin((Math.PI * (y - 2)) / 36);
      s.rect(Math.round(x), y, 2, 1, 0x7a5230);
      s.set(Math.round(x), y, 0xa8794a);
    }
    s.line(29.6, 2.6, 29.6, 37.4, 0xe8e0c8, 0.6);
    s.rect(31, 25, 2, 4, 0xa31d1d);
    s.ellipse(28.4, 27.4, 2.4, 1.4, trimD);
    s.circle(30.6, 27, 1.7, SKIN);
    s.set(31, 28, SKIN_D);
    phan("tayT");
    if (!bo("tayT")) {
      s.rect(9, 27, 1, 2, 0xa31d1d);
      s.circle(9.4, 30.4, 1.6, 0xc9922c);
      s.circle(9.4, 33, 2.2, 0xb07a24);
      s.set(9, 29, 0x5c3d24);
      s.set(8, 32, 0xf2cf6a);
    }
  } else if (prop === "cloth") {
    // Hai tay ôm chồng vải gấp trước bụng: ba xấp ngọc / đỏ / lam, mỗi xấp có mặt sáng, thân và nếp gấp sẫm; dải lụa đỏ thêu vàng buông trước vạt
    const xap = [
      [13, 22, 11, 0x4fa88a],
      [12, 25, 13, 0xc2443c],
      [11, 28, 15, 0x4a6fb0],
    ];
    for (const [x, y, w, c] of xap) {
      s.rect(x, y, w, 3, c);
      s.rect(x, y, w, 1, shadeHex(c, 1.35));
      s.rect(x + w - 3, y + 1, 3, 2, shadeHex(c, 0.72));
      s.rect(x, y + 2, w - 3, 1, shadeHex(c, 0.84));
    }
    s.rect(15, 28, 3, 7, 0xc2443c);
    s.rect(15, 28, 1, 7, 0xe06a5a);
    s.rect(15, 33, 3, 1, 0xe6c365);
    s.circle(10.8, 28, 1.6, SKIN);
    if (!bo("tayP")) {
      s.circle(25.6, 28, 1.6, SKIN);
      s.set(26, 29, SKIN_D);
    }
  } else if (prop === "mirror") {
    // tay phải giơ gương đồng tròn: vành đồng có mặt sáng / tối, mặt gương xanh nhạt có vệt phản chiếu chéo, cán + tua đỏ
    s.rect(29, 22, 2, 5, 0x8a5f24);
    s.circle(29, 17.4, 4.5, 0xb8842e);
    s.ellipse(28.2, 16.2, 3.2, 3, 0xe6c365);
    s.circle(29, 17.4, 3.2, 0x9fc4cc);
    s.line(27.6, 18.8, 30.6, 15.4, 0xeaf8fa, 1);
    s.set(31, 19, 0x6f98a4);
    s.set(30, 20, 0x6f98a4);
    s.ellipse(27.4, 26.4, 2.4, 1.4, trimD);
    s.circle(29.4, 25.6, 1.7, SKIN);
    s.set(30, 26, SKIN_D);
    s.rect(29, 28, 1, 3, 0xc2443c);
    // tay trái cầm lược gỗ: sống lược sáng, răng lược thưa
    if (!bo("tayT")) {
      s.rect(7, 25, 2, 9, 0xd09a58);
      s.rect(8, 25, 1, 9, 0xa8743c);
      for (let y = 25; y <= 33; y += 2) s.rect(3, y, 4, 1, 0xe0b070);
      s.circle(9.6, 30, 1.6, SKIN);
      s.set(10, 31, SKIN_D);
    }
  } else if (prop === "board") {
    // Hai tay ôm bàn cờ vây nhỏ trước bụng: mặt gỗ vàng có lưới, viền sẫm, vài quân đen / trắng; hai bàn tay ở hai mép
    s.rect(11, 25, 14, 8, 0x8a6236);
    s.rect(12, 25, 12, 7, 0xd6ac68);
    for (let x = 13; x <= 23; x += 2) s.rect(x, 26, 1, 5, 0xa8814a);
    for (let y = 26; y <= 30; y += 2) s.rect(12, y, 12, 1, 0xa8814a);
    for (const [x, y] of [
      [15, 27],
      [19, 29],
      [21, 26],
    ])
      s.set(x, y, 0x1d1a16);
    for (const [x, y] of [
      [17, 27],
      [15, 30],
      [21, 29],
    ])
      s.set(x, y, 0xf3ecda);
    s.circle(11, 29, 1.5, SKIN);
    if (!bo("tayP")) {
      s.circle(25, 29, 1.5, SKIN);
      s.set(25, 30, SKIN_D);
    }
  } else if (prop === "gourd") {
    // tay phải nắm dây hồ lô; tay trái cầm nhánh linh thảo ba lá
    s.ellipse(28, 24.6, 2.4, 1.4, trimD);
    s.circle(30, 24.4, 1.6, SKIN);
    phan("tayT");
    s.line(9.6, 31.6, 7.6, 25, 0x3d7a3a, 1);
    s.ellipse(6.4, 25.4, 1.6, 1, 0x7fd06a);
    s.ellipse(9, 23.8, 1.6, 1, 0x7fd06a);
    s.ellipse(7.4, 22.4, 1.2, 1.6, 0xa8e68a);
    s.set(7, 28, 0x7fd06a);
  }

  phan("than");
  cfg.ve?.than?.(s, K, P);
  P.truoc?.(s, K);

  if (cfg.pelt !== undefined) {
    // tấm da sói choàng vai: dải lông xám phủ hai vai và ngực trên, mép dưới tua lông răng cưa, nửa phải trong bóng, vệt lông sáng trên vai trái
    const peltD = shadeHex(cfg.pelt, 0.74);
    const peltL = shadeHex(cfg.pelt, 1.28);
    s.ellipse(18, 19.6, 9.4, 3.4, cfg.pelt);
    s.ellipse(22.6, 20, 4.6, 2.8, peltD);
    for (let x = 9; x <= 27; x += 2)
      s.tri(x, 21.4, x + 2, 21.4, x + 1, 23.6, x < 19 ? cfg.pelt : peltD);
    s.line(10.4, 18.6, 15, 17.6, peltL, 1);
    s.set(12, 20, peltL);
    s.set(14, 21, peltL);
  }

  // Đầu: mặt, bóng cằm, tai
  phan("dau");
  s.circle(18, 13, 6.4, SKIN);
  s.rect(11, 13, 1, 3, SKIN_D);
  s.rect(24, 13, 1, 3, SKIN_D);
  // Tóc bạc: mái rẽ giữa, tóc mai dài, búi cao cài trâm gỗ + vòng vàng
  s.ellipse(18, 8.8, 6.8, 3.6, hair);
  s.tri(12, 9, 18, 9, 13.4, 12.6, hair);
  s.tri(18, 9, 24, 9, 22.6, 12.6, hair);
  s.rect(11, 10, 2, 6, hair);
  s.rect(23, 10, 2, 6, hairD);
  s.line(18, 6.6, 18, 9.6, hairD, 1);
  s.circle(18, 5.4, 2.8, hair);
  s.set(19, 6, hairD);
  if (cfg.ve?.dau) cfg.ve.dau(s, K, P);
  else if (cfg.head === "cap") {
    // mũ thầy thuốc: mũ vải vuông sẫm màu áo che búi tóc, đai mũ màu viền, một viên ngọc nhỏ giữa trán
    s.erase(14, 0, 9, 4);
    s.rect(13, 3, 10, 6, robeDD);
    s.rect(14, 2, 8, 1, robeDD);
    s.rect(13, 3, 10, 1, robeD);
    s.rect(20, 4, 3, 4, shadeHex(robe, 0.52));
    s.rect(12, 8, 12, 1, trim);
    s.rect(21, 8, 3, 1, trimD);
    s.set(18, 8, 0xffe08a);
  } else if (cfg.head === "furcap") {
    // mũ lông chống tuyết: thân mũ tròn, vành lông xù dày ngang trán có hai búi lông hai bên, chỏm lông trên đỉnh
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 6.8, 7.2, 4, cfg.cap);
    s.ellipse(16.6, 5.4, 3.8, 1.4, shadeHex(cfg.cap, 1.3));
    s.rect(11, 9, 14, 2, cfg.fur);
    s.rect(19, 10, 6, 1, shadeHex(cfg.fur, 0.86));
    s.circle(10.6, 10, 1.5, cfg.fur);
    s.circle(25.4, 10, 1.5, shadeHex(cfg.fur, 0.86));
    s.circle(18, 3.6, 1.6, cfg.fur);
  } else if (cfg.head === "earflap") {
    // mũ da che tai: thân mũ tròn, dải lông ngang trán, hai tai mũ dài buông tới vai có chóp lông
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 7, 7.2, 4.2, cfg.cap);
    s.ellipse(16.6, 5.6, 3.8, 1.4, shadeHex(cfg.cap, 1.3));
    s.rect(11, 9, 14, 2, cfg.fur);
    s.rect(9, 10, 3, 9, cfg.cap);
    s.rect(24, 10, 3, 9, shadeHex(cfg.cap, 0.78));
    s.rect(9, 18, 3, 2, cfg.fur);
    s.rect(24, 18, 3, 2, shadeHex(cfg.fur, 0.86));
  } else if (cfg.head === "shawl") {
    // khăn choàng trùm đầu phủ vai: vòm khăn che tóc, mép khăn sẫm quanh mặt, hai vạt xoè rộng phủ hai vai (vạt phải trong bóng)
    const shD = shadeHex(cfg.shawl, 0.78);
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 8, 7.8, 5, cfg.shawl);
    s.ellipse(16.2, 6, 4, 1.6, shadeHex(cfg.shawl, 1.3));
    s.tri(11.4, 9, 6.6, 21, 13.4, 19, cfg.shawl);
    s.tri(24.6, 9, 29.4, 21, 22.6, 19, shD);
    s.rect(13, 11, 10, 1, shD);
    s.line(9, 20, 12, 18.6, shadeHex(cfg.shawl, 1.3), 1);
  } else if (cfg.head === "scholar") {
    // khăn nho sinh: mũ vải mềm sẫm che búi tóc (đỉnh lệch, có nếp sáng), đai lam ngang trán, hai dải lam buông bên trái
    s.erase(14, 0, 9, 4);
    s.rect(14, 3, 8, 6, 0x2b2623);
    s.rect(15, 2, 5, 1, 0x2b2623);
    s.rect(15, 3, 4, 1, 0x4a4340);
    s.rect(12, 8, 12, 1, 0x6a8ab0);
    s.rect(21, 8, 3, 1, 0x4a6a8c);
    s.tri(12, 8, 7, 10.4, 11, 12, 0x6a8ab0);
    s.rect(9, 12, 1, 3, 0x4a6a8c);
  } else if (cfg.head === "strawhat") {
    // nón lá rộng vành: chóp nhọn, nửa phải trong bóng, vành sẫm, vài nan nón
    s.erase(12, 0, 13, 6);
    s.tri(18, 2.2, 6, 10.4, 30, 10.4, 0xd9c079);
    s.tri(18, 2.2, 19, 10.4, 30, 10.4, 0xbfa35c);
    s.line(18, 3, 12, 10, 0xbfa35c, 0.8);
    s.line(18, 3, 24, 10, 0xa58a48, 0.8);
    s.rect(6, 10, 25, 1, 0x8a7440);
    s.set(18, 2, 0xf0dc9a);
  } else if (cfg.head === "bandana") {
    // khăn đỏ trùm đầu của thợ rèn: vòm khăn che tóc, mép khăn sẫm ngang trán, nút thắt + đuôi khăn bên trái
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 7.4, 7, 4.2, 0xb0452f);
    s.ellipse(16.4, 5.8, 3.6, 1.4, 0xcf6a4a);
    s.rect(12, 10, 12, 1, 0x8a3222);
    s.tri(12, 8.6, 8, 7.6, 9.6, 12.4, 0xb0452f);
    s.set(11, 9, 0x8a3222);
  } else if (cfg.head === "hood") {
    // mũ áo trùm đầu: chóp nhọn, vòm mũ che tóc và búi, hai vạt mũ buông xuống vai (vạt phải trong bóng), mép mũ viền sáng quanh mặt
    s.erase(14, 0, 9, 4);
    s.tri(15.4, 5, 20.6, 5, 18, 2.2, robeD);
    s.ellipse(18, 8, 7.6, 4.8, robeD);
    s.ellipse(16.4, 6.4, 4.2, 1.8, robe);
    s.rect(10, 9, 2, 10, robeD);
    s.rect(24, 9, 2, 10, robeDD);
    s.rect(12, 10, 1, 7, trim);
    s.rect(23, 10, 1, 7, trimD);
    s.rect(13, 11, 10, 1, trim);
  } else if (cfg.head === "skullcap") {
    // mũ quả dưa của lái buôn: chỏm tròn sẫm màu áo ôm đỉnh đầu, đai mũ màu viền, khuy vàng trên đỉnh
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 7, 6.6, 3.6, robeDD);
    s.ellipse(17, 6, 4, 1.6, robeD);
    s.rect(12, 9, 12, 1, trim);
    s.rect(21, 9, 3, 1, trimD);
    s.rect(17, 2, 2, 2, GOLD);
    s.set(17, 2, 0xffe9a8);
  } else if (cfg.head === "leathercap") {
    // mũ da của thợ săn giữ ải: chỏm da nâu ôm đầu, nẹp thép ngang trán có đinh sáng, hai tai mũ che thái dương
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 7, 6.8, 4, 0x5a4630);
    s.ellipse(16.6, 5.6, 4, 1.6, 0x7a6244);
    s.rect(12, 9, 12, 1, 0x9aa0a8);
    s.set(18, 9, 0xe8eef2);
    s.set(14, 9, 0xe8eef2);
    s.set(22, 9, 0x6e737b);
    s.rect(11, 10, 2, 4, 0x5a4630);
    s.rect(23, 10, 2, 4, 0x46351f);
  } else if (cfg.head === "crown") {
    // kim quan nhỏ ôm búi tóc: vành vàng, ba cánh sen, một hạt hồng ngọc; trâm ngọc cài ngang
    s.line(13.6, 5.6, 22.6, 4.8, 0x8fd6b4, 1);
    s.rect(15, 6, 7, 2, GOLD);
    s.rect(15, 7, 7, 1, shadeHex(GOLD, 0.78));
    s.set(15, 5, GOLD);
    s.rect(18, 4, 1, 2, shadeHex(GOLD, 1.35));
    s.set(21, 5, GOLD);
    s.set(18, 6, 0xd94a3a);
  } else if (cfg.head === "tallhat") {
    // mũ cao sẫm của phù sư che búi tóc: thân mũ có mặt sáng, đai mũ màu viền, viên ngọc lục giữa trán, hai dải mũ buông sau tai
    s.erase(14, 0, 9, 4);
    s.rect(14, 2, 9, 7, 0x2b2623);
    s.rect(14, 2, 9, 1, 0x4a4340);
    s.rect(15, 3, 1, 5, 0x4a4340);
    s.rect(12, 8, 12, 1, trim);
    s.rect(21, 8, 3, 1, trimD);
    s.set(18, 6, 0x8fd6b4);
    s.set(18, 5, 0xdff7ea);
    s.rect(10, 9, 1, 5, 0x2b2623);
    s.rect(25, 9, 1, 5, 0x2b2623);
  } else if (cfg.head === "helm") {
    // mũ sắt võ quan: chỏm thép tròn có mặt sáng, vành mũ sẫm ngang trán, hai tấm che gáy / má buông tới hàm, núm vàng + chùm lông xanh hất về sau
    const thep = 0x6e7884;
    s.erase(13, 0, 11, 5);
    s.ellipse(18, 7, 7.2, 4.4, thep);
    s.ellipse(16.4, 5.4, 3.6, 1.5, 0xaab4c0);
    s.rect(11, 9, 14, 2, 0x4a525c);
    s.rect(11, 9, 14, 1, 0x8a94a0);
    s.rect(10, 10, 2, 6, 0x5a626c);
    s.rect(24, 10, 2, 6, 0x464c56);
    // mũ ôm sát: không lộ mái tóc dưới vành (trán là da)
    s.rect(14, 11, 8, 2, SKIN);
    s.rect(17, 2, 2, 1, 0xc9a24a);
    s.tri(18, 2.4, 10, 4.8, 13, 2, cfg.plume);
    s.tri(17, 3, 9, 6.6, 11, 3.4, shadeHex(cfg.plume, 0.8));
  } else if (cfg.head === "merchant") {
    // mũ nỉ rộng vành chóp bằng của lái buôn: vành ngang rộng quá vai, chóp trụ thấp, đai mũ màu viền, lông chim đỏ cài nghiêng bên phải
    const ni = 0x5a4632;
    s.erase(13, 0, 11, 5);
    s.rect(14, 2, 9, 6, ni);
    s.rect(14, 2, 9, 1, shadeHex(ni, 1.3));
    s.rect(15, 3, 1, 4, shadeHex(ni, 1.2));
    s.rect(14, 6, 9, 1, trimD);
    s.ellipse(18, 8.4, 11, 1.8, ni);
    s.rect(8, 8, 21, 1, shadeHex(ni, 1.25));
    s.line(22, 6, 26.4, 2.2, 0xc8323a, 1);
    s.line(23, 6, 27, 2.8, 0xe8604a, 0.6);
  } else if (cfg.head === "bun") {
    // tóc nữ: búi cao tròn có vệt bóng, trâm vàng cài ngang đầu hạt đỏ, tóc mai dài buông trước vai hai bên
    s.circle(18, 5, 3, hair);
    s.set(17, 3, shadeHex(hair, 1.6));
    s.set(16, 4, shadeHex(hair, 1.4));
    s.line(13, 5.4, 23.4, 4.2, 0xc9a24a, 1);
    s.circle(23.6, 4.2, 1.1, 0xc8323a);
    s.rect(11, 10, 2, 11, hair);
    s.rect(23, 10, 2, 11, hairD);
    s.set(12, 21, hairD);
    s.set(23, 21, hairD);
  } else if (cfg.head === "twinbuns") {
    // hai búi tóc tròn hai bên đỉnh đầu, mỗi búi buộc dải vàng; hoa đỏ nhụy vàng cài bên trái, tóc mai ngắn
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 7.6, 6.6, 3.4, hair);
    s.circle(12, 5.4, 3, hair);
    s.circle(24, 5.4, 3, hairD);
    s.set(11, 4, shadeHex(hair, 1.6));
    s.set(23, 4, shadeHex(hair, 1.4));
    s.line(13.4, 7.6, 14.6, 5.4, 0xe6c365, 1);
    s.line(22.6, 7.6, 21.4, 5.4, 0xc9a24a, 1);
    s.circle(10.4, 8.4, 1.8, 0xe0524a);
    s.set(10, 8, 0xffe08a);
    s.rect(11, 10, 2, 8, hair);
    s.rect(23, 10, 2, 8, hairD);
  } else if (cfg.head === "loops") {
    // tóc vấn hai vòng cao rỗng giữa, chân vòng buộc dải ngọc, trâm ngọc rủ bên phải; tóc mai dài trước vai
    s.erase(14, 0, 9, 4);
    s.ellipse(18, 7.6, 6.6, 3.4, hair);
    for (const [cx, c] of [
      [13, hair],
      [23, hairD],
    ]) {
      s.ellipse(cx, 5.6, 4, 3.6, c);
      s.line(cx - 3, 5, cx - 1, 3, shadeHex(c, 1.5), 1);
      s.erase(cx - 1, 4, 3, 4);
    }
    s.rect(15, 7, 6, 1, 0x8fd6b4);
    s.set(18, 7, 0xdff7ea);
    s.rect(25, 8, 1, 4, 0x8fd6b4);
    s.set(25, 12, 0xe6c365);
    s.rect(11, 10, 2, 10, hair);
    s.rect(23, 10, 2, 10, hairD);
  } else if (cfg.head === "band") {
    // khăn buộc trán thấm mồ hôi: dải vải ngà ngang trán, nút thắt + hai đuôi khăn bên trái, tóc đen có vệt bóng
    s.rect(12, 9, 12, 2, 0xe6ddc8);
    s.rect(20, 10, 4, 1, 0xbfb49c);
    s.tri(12, 9.4, 9, 10.6, 11, 13, 0xe6ddc8);
    s.set(11, 10, 0xbfb49c);
    s.set(17, 4, shadeHex(hair, 1.3));
    s.rect(14, 7, 3, 1, shadeHex(hair, 1.3));
  } else {
    s.rect(15, 7, 7, 1, GOLD);
    s.line(13.6, 4.6, 22.6, 5.6, WOOD, 1);
  }
  // Mặt lão nhân: mày bạc rậm xệ, mắt có đốm sáng, nếp má, ria + râu dài chẻ ba chấm ngực
  if (prop === "pack" || cfg.head === "helm") {
    // lái buôn (B góp ý ở #1842); võ quan đội mũ sắt cũng vậy (vành mũ sẫm sát mày): mày + tóc mai sẫm liền với mắt đọc thành "kính đen" ở cỡ thật -> mày mảnh màu da sẫm, bỏ tóc mai, mắt hẹp 1 x 2 có lòng trắng bên cạnh
    s.rect(15, 12, 2, 1, shadeHex(SKIN, 0.66));
    s.rect(20, 12, 2, 1, shadeHex(SKIN, 0.66));
    for (const ex of [15, 20]) {
      s.rect(ex, 13, 2, 2, 0xffffff);
      s.rect(ex + 1, 13, 1, 2, 0x241c18);
    }
  } else if (cfg.nu) {
    // mặt nữ: mày mảnh, mắt có đuôi mi, má hồng nhẹ, KHÔNG nếp má
    s.rect(15, 12, 2, 1, hairD);
    s.rect(20, 12, 2, 1, hairD);
    for (const ex of [15, 20]) {
      s.rect(ex, 13, 2, 2, 0x241c18);
      s.set(ex, 13, 0xffffff);
    }
    s.set(14, 13, 0x241c18);
    s.set(22, 13, 0x241c18);
    s.set(14, 16, 0xe8a8a0);
    s.set(22, 16, 0xe8a8a0);
  } else {
    s.rect(14, 12, 3, 1, hair);
    s.rect(19, 12, 3, 1, hair);
    s.set(13, 13, hair);
    s.set(22, 13, hair);
    for (const ex of [15, 20]) {
      s.rect(ex, 13, 2, 2, 0x241c18);
      s.set(ex, 13, 0xffffff);
    }
  }
  if (P.nham)
    for (const ex of [15, 20]) {
      // người mày mảnh: mí nằm cao hơn một hàng để không dính vào ria
      const mi = prop === "pack" || cfg.head === "helm" ? 13 : 14;
      s.rect(ex, 13, 2, 2, SKIN);
      s.rect(ex, mi, 2, 1, 0x241c18);
    }
  if (!cfg.nu || cfg.gia) {
    s.set(14, 16, SKIN_D);
    s.set(22, 16, SKIN_D);
  }
  if (cfg.beard !== "none" && cfg.beard !== "clean") s.rect(15, 16, 6, 1, hair);
  if (cfg.beard === "none") {
    // không râu: cằm vuông có bóng, vệt nhọ than trên má
    s.rect(15, 18, 6, 1, SKIN_D);
    s.set(22, 15, 0x6a5a4c);
    s.set(23, 15, 0x6a5a4c);
  } else if (cfg.beard === "clean") {
    // mặt nhẵn: chỉ có bóng cằm
    s.rect(16, 19, 4, 1, SKIN_D);
  } else if (cfg.beard === "mustache") {
    // chỉ có ria mép tỉa nhọn vểnh hai đầu, cằm nhẵn
    s.set(14, 15, hair);
    s.set(21, 15, hair);
    s.rect(16, 19, 4, 1, SKIN_D);
  } else if (cfg.beard === "fork") {
    // râu chẻ đôi: hai chòm dài rẽ sang hai bên, lộ nẹp áo ở giữa
    s.rect(14, 17, 8, 2, hair);
    s.tri(14, 18, 18, 18, 15.4, 25, hair);
    s.tri(18, 18, 22, 18, 20.6, 25, hair);
    s.line(21, 19, 20.6, 23, hairD, 1);
    s.set(15, 22, hairD);
  } else if (cfg.beard === "goatee") {
    // ria dài rủ hai bên mép + chòm râu dê hẹp
    s.rect(14, 17, 1, 3, hair);
    s.rect(21, 17, 1, 3, hairD);
    s.rect(17, 18, 2, 6, hair);
    s.set(18, 22, hairD);
    s.set(18, 23, hairD);
    s.set(17, 24, hair);
  } else if (cfg.beard === "short") {
    // râu ngắn tỉa tròn ôm cằm (không chấm ngực như trưởng trấn), ria vểnh hai bên
    s.ellipse(18, 18.6, 4, 2.6, hair);
    s.rect(20, 18, 2, 2, hairD);
    s.set(18, 20, hairD);
    s.set(13, 16, hair);
    s.set(22, 16, hair);
  } else {
    s.tri(14, 17, 22, 17, 18, 26, hair);
    s.rect(14, 17, 2, 3, hair);
    s.rect(21, 17, 2, 3, hairD);
    s.line(18, 18, 18, 24, hairD, 1);
    s.line(20, 18, 19, 23, hairD, 0.8);
  }
  s.rect(17, 17, 2, 1, cfg.nu ? 0xd06a6a : 0xb9725f);
  phan("den");
  if (prop === "lantern") {
    // Đèn lồng treo ở đầu gậy, giữa đầu và gậy (vẽ sau mũ áo và tay áo): dây treo, nắp + đáy sẫm, thân vàng có lõi sáng, tua đỏ
    s.rect(28, 8, 1, 1, 0x3d2e28);
    s.rect(26, 9, 5, 1, 0x3d2e28);
    s.rect(26, 10, 5, 6, 0xe8a838);
    s.rect(27, 11, 3, 4, 0xffe9a0);
    s.rect(28, 12, 1, 2, 0xffffff);
    s.rect(26, 16, 5, 1, 0x3d2e28);
    s.rect(28, 17, 1, 3, 0xc03030);
    s.rect(27, 17, 1, 2, 0xc03030);
  }
  phan("than");
  cfg.ve?.cuoi?.(s, K, P);
  P.cuoi?.(s, K);

  outlineBody(mat, OUT);
  return mat;
}

/** Hình `npc-<id>` ĐANG DÙNG trong game: bản tự làm đã duyệt nếu có, không thì nét cũ. */
const hinhNpcDangDung = (id) => (NPC_TU_LAM[id] ? drawNpcSpriteTuLam(id) : drawNpcSprite(id));

/** Tờ so sánh TRƯỚC / SAU của một NPC (đứng yên, một khung): trái là hình đang dùng, phải là bản tự làm, mỗi bản trên nền cỏ và nền đất lát của trấn. Phóng `k` lần. */
function npcTuLamSheet(id, k = 8) {
  const cu = drawNpcSprite(id);
  const moi = drawNpcSpriteTuLam(id);
  const { w, h } = cu;
  const pad = 2;
  const sheet = new Surface((w + pad) * 4 + pad, h + pad * 2);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  [cu, cu, moi, moi].forEach((f, c) => {
    const x = pad + c * (w + pad);
    sheet.rect(x, pad, w, h, c % 2 === 0 ? 0x6f9a55 : 0xa58a66);
    sheet.blit(f, x, pad);
  });
  return scaleUp(sheet, k);
}

// ---- CÂY TỰ LÀM (#1827, 2D-3a; mẫu đầu tiên để chốt phong cách) ----
// Cây nhỏ nguyên khối 32 x 32 neo ở GỐC (giữa đáy khung), CÙNG khung `TREE_FRAME` của `client/scripts/art/dung-tileset-world.py` / `VISUAL_TREE_FRAME` của client: tán chạm hai mép trái / phải,
// rễ chạm đáy, hai góc trên trong suốt. Khác cây đang dùng (một khối tán tròn phẳng + rễ, không thấy thân): có THÂN, tán chia cụm lá ba tông (sáng trên trái, tối dưới phải), viền tối.
// Mỗi bản đồ một bảng màu lấy từ CHÍNH cây đang dùng của bản đồ đó; Hàn Vân là tùng phủ tuyết ba tầng. CHƯA thay hình thật: chỉ ghi ảnh xem thử (`--xem-thu-tu-lam`).
const CAY_TU_LAM = {
  lac_ha: {
    kind: "broad",
    leafL: 0x7fb066,
    leafM: 0x5e8f58,
    leafD: 0x3e6e4d,
    wood: 0xa88a66,
    woodD: 0x73563f,
    dot: 0xf2b8c6,
    stoneL: 0xd9ccb0,
    stoneM: 0xb9a98a,
    stoneD: 0x9d8c70,
    bushL: 0x86a068,
    bg: 0x93a86c,
  },
  hac_phong: {
    kind: "broad",
    leafL: 0x64803f,
    leafM: 0x455e30,
    leafD: 0x2e4224,
    wood: 0x766d65,
    woodD: 0x4d4740,
    dot: null,
    stoneL: 0x8a837a,
    stoneM: 0x6b655e,
    stoneD: 0x524d47,
    bushL: 0x6a7c52,
    bg: 0x6f7558,
  },
  am_suong: {
    kind: "moss",
    leafL: 0x6a8c76,
    leafM: 0x51705f,
    leafD: 0x3a5a4d,
    wood: 0x6a5e49,
    woodD: 0x443b2f,
    dot: null,
    stoneL: 0x7c8a82,
    stoneM: 0x5c6a62,
    stoneD: 0x46524b,
    bushL: 0x6b8776,
    bg: 0x6c8272,
  },
  han_van: {
    kind: "pine",
    leafL: 0xeef6fb,
    leafM: 0x7f97a8,
    leafD: 0x5d7486,
    wood: 0x77838f,
    woodD: 0x4d565f,
    dot: null,
    stoneL: 0xc4d0da,
    stoneM: 0x8d9aa7,
    stoneD: 0x6e7b88,
    bushL: 0xeef6fb,
    bg: 0xdde6ec,
  },
  // ---- chương 5-10 (#1827 lát 2): bảng màu lấy từ cây / đá / bụi đang dùng của từng bản đồ; lá làm sẫm / đổi sắc để tách khỏi NỀN THẬT (ca "lệch độ sáng >= 30") ----
  // Lang Hoang: thảo nguyên khô, tuyết thưa: lá úa vàng ô-liu, tán lốm đốm tuyết
  lang_hoang: {
    kind: "broad",
    leafL: 0x8c8450,
    leafM: 0x6f6a3e,
    leafD: 0x4c4a2c,
    wood: 0x8a7358,
    woodD: 0x574836,
    dot: 0xf2f0e6,
    stoneL: 0xa5a29a,
    stoneM: 0x7f7c76,
    stoneD: 0x615e59,
    bushL: 0x9f9260,
    bg: 0xb4a66f,
  },
  // Uy Vân Kinh: đá đỏ, cờ huyết, ban đêm: lá đỏ huyết sẫm
  uy_van: {
    kind: "broad",
    leafL: 0x9a4038,
    leafM: 0x70302b,
    leafD: 0x4a211f,
    wood: 0x5f5346,
    woodD: 0x2f2921,
    dot: null,
    stoneL: 0xa8564b,
    stoneM: 0x6f3b36,
    stoneD: 0x4f2623,
    bushL: 0xb4574c,
    bg: 0x8e8068,
  },
  // Triều Khư: bãi ngập, đá rêu, sương mặn: tán lục xám sẫm, tảo rủ dưới tán
  trieu_khu: {
    kind: "moss",
    leafL: 0x587a6e,
    leafM: 0x3f5a52,
    leafD: 0x2a3e39,
    wood: 0x776c56,
    woodD: 0x4c4436,
    dot: null,
    stoneL: 0x7f9080,
    stoneM: 0x4d5d52,
    stoneD: 0x35432f,
    bushL: 0x66817a,
    bg: 0x7d968a,
  },
  // U Hồn Điện: sa mạc cát vàng: cây gai tán DẸT như cái ô, lá khô nâu ô-liu
  u_hon_dien: {
    kind: "flat",
    leafL: 0x9c8646,
    leafM: 0x7d6a36,
    leafD: 0x5a4b26,
    wood: 0x92703f,
    woodD: 0x5b4428,
    dot: null,
    stoneL: 0xbb9d6c,
    stoneM: 0x7a6247,
    stoneD: 0x59432d,
    bushL: 0xa8934e,
    bg: 0xd4b97c,
  },
  // Kiếm Trạch: "kiếm cắm thành rừng": ô cây là một THANH KIẾM LỚN cắm xuống đất tro (lá = ba tông thép của lưỡi kiếm, gỗ = chuôi + ụ tro)
  kiem_trach: {
    kind: "sword",
    leafL: 0xb9bdc6,
    leafM: 0x7d818a,
    leafD: 0x4a4d55,
    wood: 0x635d58,
    woodD: 0x3e3a36,
    dot: 0xa8894a,
    stoneL: 0x8d9096,
    stoneM: 0x54565b,
    stoneD: 0x3a3c41,
    bushL: 0x5d6067,
    bg: 0x8a8b8e,
  },
  // Thiên Môn Hạ: băng trắng, hào quang: tùng băng lam tím phủ tuyết, điểm hào quang vàng nhạt
  thien_mon_ha: {
    kind: "pine",
    leafL: 0xfdfcf7,
    leafM: 0x7a86a6,
    leafD: 0x56607e,
    wood: 0x6a7380,
    woodD: 0x434a54,
    dot: 0xf2d98a,
    stoneL: 0xc8d0dc,
    stoneM: 0x8e98a7,
    stoneD: 0x6c7686,
    bushL: 0xfdfcf7,
    bg: 0xf1efe7,
  },
};
const CAY_OUT = 0x141b1b;
/** Nhóm bản đồ của tờ mẫu (mỗi PR một nhóm): bốn bản đồ đầu, rồi sáu bản đồ chương 5-10. */
const CANH_NHOM = [
  ["lac_ha", "hac_phong", "am_suong", "han_van"],
  ["lang_hoang", "uy_van", "trieu_khu", "u_hon_dien", "kiem_trach", "thien_mon_ha"],
];
/** Mã trang duyệt của cảnh tự làm (A chốt 05/12: I tự khai trong manifest tự làm, đặt theo cặp NHÓM + BẢN ĐỒ để người dùng tick từng bản đồ): `CAY-0n` cây nhỏ, `DA-0n` tảng đá, `BUI-0n` bụi cỏ. */
const CANH_TU_LAM = [
  {
    n: 1,
    id: "lac_ha",
    ten: "Lạc Hà Trấn",
    cay: "thân nối liền tán, tán tròn xanh tươi điểm hoa đào",
    da: "đá ngà phủ rêu",
    bui: "bụi lá điểm hoa",
  },
  {
    n: 2,
    id: "hac_phong",
    ten: "Hắc Phong Cốc",
    cay: "thân nối liền tán, tán tròn lá úa sẫm",
    da: "đá xám nâu phủ rêu úa",
    bui: "bụi lá úa",
  },
  {
    n: 3,
    id: "am_suong",
    ten: "Âm Sương Trạch",
    cay: "thân nối liền tán, tán tròn lục xám, rêu rủ dưới tán",
    da: "đá xám lục phủ rêu",
    bui: "bụi lá đầm lầy",
  },
  {
    n: 4,
    id: "han_van",
    ten: "Hàn Vân Lĩnh",
    cay: "thân nối liền tán, tùng ba tầng phủ tuyết",
    da: "đá băng phủ tuyết",
    bui: "bụi đọng tuyết",
  },
  {
    n: 5,
    id: "lang_hoang",
    ten: "Lang Hoang",
    cay: "thân nối liền tán, tán tròn lá úa vàng lốm đốm tuyết",
    da: "đá xám phủ rêu úa",
    bui: "bụi lá úa vàng",
  },
  {
    n: 6,
    id: "uy_van",
    ten: "Uy Vân Kinh",
    cay: "thân nối liền tán, tán tròn lá đỏ huyết sẫm",
    da: "đá đỏ gạch",
    bui: "bụi lá đỏ sẫm",
  },
  {
    n: 7,
    id: "trieu_khu",
    ten: "Triều Khư",
    cay: "thân nối liền tán, tán tròn lục xám sẫm, tảo rủ dưới tán",
    da: "đá rêu lục xám",
    bui: "bụi tảo lục xám",
  },
  {
    n: 8,
    id: "u_hon_dien",
    ten: "U Hồn Điện",
    cay: "cây gai sa mạc thân trần, tán DẸT như cái ô, lá khô",
    da: "sa thạch vàng nâu",
    bui: "bụi gai khô",
  },
  {
    n: 9,
    id: "kiem_trach",
    ten: "Kiếm Trạch",
    cay: "ô cây là THANH KIẾM LỚN cắm xuống đất tro (rừng kiếm), lưỡi thép nửa sáng nửa tối",
    da: "phiến thép xám phủ tro",
    bui: "bụi thép xám",
  },
  {
    n: 10,
    id: "thien_mon_ha",
    ten: "Thiên Môn Hạ",
    cay: "thân nối liền tán, tùng băng lam tím phủ tuyết điểm hào quang vàng",
    da: "phiến băng sắt phủ tuyết",
    bui: "bụi băng đọng tuyết",
  },
];

function drawTreeTuLam(mapId) {
  const p = CAY_TU_LAM[mapId];
  const s = new Surface(32, 32);
  if (p.kind === "sword") {
    // THANH KIẾM LỚN cắm xuống đất tro (Kiếm Trạch): ụ tro chạm đáy khung (điểm neo), lưỡi kiếm thuôn dần xuống mũi, nửa trái sáng nửa phải tối, rãnh máu ở giữa,
    // vài vết mẻ; chắn tay ngang có đinh đồng, chuôi quấn dây, đốc kiếm trên cùng
    s.ellipse(16, 30.4, 7, 1.8, p.woodD);
    s.ellipse(15, 29.6, 4.6, 1.2, p.wood);
    quad(s, 11, 11, 16, 11, 16, 30, 14.4, 27, p.leafL);
    quad(s, 16, 11, 21.4, 11, 18, 27, 16, 30, p.leafD);
    s.line(16, 12, 16, 25, p.leafM, 1);
    s.set(12, 16, p.leafD);
    s.set(13, 21, p.leafD);
    s.set(19, 17, p.leafM);
    s.set(18, 22, p.leafM);
    s.set(12, 12, 0xffffff);
    s.set(13, 13, 0xffffff);
    s.set(13, 14, 0xffffff);
    // chắn tay + chuôi + đốc
    s.rect(6, 8, 21, 3, p.wood);
    s.rect(17, 8, 10, 3, p.woodD);
    s.rect(6, 10, 21, 1, p.woodD);
    s.set(16, 9, p.dot);
    s.set(8, 9, p.dot);
    s.set(24, 9, p.dot);
    s.rect(15, 4, 3, 4, p.woodD);
    s.set(15, 5, p.wood);
    s.set(15, 7, p.wood);
    s.rect(14, 2, 5, 2, p.wood);
    s.set(16, 2, p.dot);
    outlineBody(s, CAY_OUT);
    return s;
  }
  // thân + rễ xoè chạm đáy khung (điểm neo); mặt phải của thân tối
  s.rect(14, 20, 5, 10, p.wood);
  s.rect(17, 20, 2, 10, p.woodD);
  s.tri(10, 31.6, 14, 25, 16, 31.6, p.wood);
  s.tri(17, 31.6, 19, 25, 23, 31.6, p.woodD);
  s.rect(13, 30, 7, 2, p.wood);
  s.rect(17, 30, 3, 2, p.woodD);
  s.set(15, 24, p.woodD);
  s.set(15, 27, p.woodD);
  if (p.kind === "pine") {
    // tùng ba tầng: mỗi tầng một tam giác lá kim, mép dưới tối, vai trái phủ tuyết
    const tiers = [
      [16, 12, 15.4, 25],
      [16, 6, 13, 19],
      [16, 2, 9.6, 12],
    ];
    for (const [cx, top, half, bot] of tiers) {
      s.tri(cx, top, cx - half, bot, cx + half, bot, p.leafM);
      s.tri(cx + 1, top + 4, cx - half + 3, bot, cx + half, bot, p.leafD);
      s.tri(cx, top, cx - half + 1, bot - 2, cx + 1, top + (bot - top) * 0.55, p.leafL);
      s.rect(Math.round(cx - half) + 1, bot - 1, 4, 1, p.leafL);
    }
    s.set(16, 2, p.leafL);
    // hào quang rơi trên lá (Thiên Môn Hạ)
    if (p.dot)
      for (const [x, y] of [
        [19, 10],
        [12, 17],
        [22, 18],
        [9, 23],
        [20, 24],
      ])
        s.set(x, y, p.dot);
  } else if (p.kind === "flat") {
    // cây gai sa mạc: thân trần cao, hai cành chĩa ra đỡ tán DẸT rộng như cái ô (tán chỉ cao ~9 px), một chùm lá thấp bên phải
    s.rect(14, 13, 5, 8, p.wood);
    s.rect(17, 13, 2, 8, p.woodD);
    s.line(15, 15, 8, 10, p.wood, 2);
    s.line(18, 15, 25, 10, p.woodD, 2);
    s.ellipse(16, 8, 14, 5, p.leafD);
    s.ellipse(15.4, 7, 12.4, 3.6, p.leafM);
    s.ellipse(12, 5.4, 7.4, 1.8, p.leafL);
    s.ellipse(25, 13.4, 4.6, 2.2, p.leafD);
    s.ellipse(24.6, 12.8, 3.2, 1.2, p.leafM);
    for (const [x, y] of [
      [8, 8],
      [9, 9],
      [18, 8],
      [19, 9],
      [23, 7],
    ])
      s.set(x, y, p.leafD);
    for (const [x, y] of [
      [20, 6],
      [6, 9],
      [24, 12],
    ])
      s.set(x, y, p.leafL);
  } else {
    // tán: nền tối -> cụm giữa -> cụm sáng phía trên trái
    s.circle(16, 13.4, 10.6, p.leafD);
    s.circle(8, 15, 7, p.leafD);
    s.circle(24, 15, 7, p.leafD);
    s.circle(15, 11.6, 9.2, p.leafM);
    s.circle(7.6, 13.4, 5.4, p.leafM);
    s.circle(23.6, 13, 5.4, p.leafM);
    s.circle(12.6, 8.4, 5.6, p.leafL);
    s.circle(6.6, 11.4, 2.8, p.leafL);
    s.circle(21.6, 9.6, 3.2, p.leafL);
    // gân cụm lá: vài cung tối tách các cụm, vài đốm sáng ở cụm tối
    for (const [x, y] of [
      [10, 14],
      [11, 15],
      [12, 15],
      [18, 12],
      [19, 13],
      [20, 13],
      [15, 18],
      [16, 19],
      [17, 19],
      [25, 16],
      [26, 17],
      [5, 16],
      [6, 17],
    ])
      s.set(x, y, p.leafD);
    for (const [x, y] of [
      [17, 16],
      [22, 17],
      [12, 19],
      [27, 13],
    ])
      s.set(x, y, p.leafL);
    if (p.dot)
      for (const [x, y] of [
        [9, 7],
        [15, 5],
        [20, 9],
        [6, 13],
        [13, 12],
        [24, 14],
        [18, 17],
        [10, 18],
      ]) {
        s.set(x, y, p.dot);
        s.set(x + 1, y, p.dot);
      }
    if (p.kind === "moss") {
      // rêu rủ dưới tán (đầm lầy): các dải rêu dài ngắn so le
      for (const [x, len] of [
        [4, 4],
        [8, 6],
        [11, 3],
        [21, 5],
        [25, 7],
        [28, 3],
      ])
        s.rect(x, 20, 1, len, p.leafD);
      s.rect(9, 21, 1, 3, p.leafM);
      s.rect(24, 21, 1, 4, p.leafM);
    }
  }
  outlineBody(s, CAY_OUT);
  return s;
}

/**
 * Tảng đá TỰ LÀM 16 x 16 (ô `GID_ROCK`, vẽ phóng đôi trong game; cùng khuôn ô với đá đang dùng: kín ô, chặn đường): tảng lớn + mỏm nhỏ bên trái, ba tông đá (sáng trên trái,
 * tối dưới phải), một khe nứt, đỉnh phủ rêu màu lá của vùng (Hàn Vân: phủ tuyết), viền tối.
 */
function drawRockTuLam(mapId) {
  const p = CAY_TU_LAM[mapId];
  const s = new Surface(16, 16);
  s.ellipse(8.6, 9.4, 5.8, 4.8, p.stoneM);
  s.ellipse(4.6, 10.4, 3, 3.4, p.stoneM);
  s.ellipse(9.6, 12, 4.6, 2, p.stoneD);
  s.ellipse(4.4, 12.6, 2.4, 1.2, p.stoneD);
  s.ellipse(7.4, 7.4, 3.6, 2.2, p.stoneL);
  s.set(3, 9, p.stoneL);
  s.set(4, 9, p.stoneL);
  // khe nứt
  s.line(10, 7, 11, 11, p.stoneD, 1);
  s.set(12, 9, p.stoneD);
  // rêu / tuyết phủ đỉnh, rủ một vệt xuống vai
  const cap = p.kind === "pine" ? p.leafL : p.leafM;
  s.ellipse(8.4, 5.2, 4, 1.4, cap);
  s.set(5, 6, cap);
  s.set(12, 6, cap);
  s.set(6, 7, cap);
  if (p.kind !== "pine") {
    s.set(7, 4, p.leafL);
    s.set(8, 4, p.leafL);
  }
  outlineBody(s, CAY_OUT);
  return s;
}

/**
 * Bụi cỏ TỰ LÀM 16 x 16 (ô `GID_TALL_GRASS`, lớp decor dưới chân nhân vật, KHÔNG chặn đường; cùng khuôn với bụi đang dùng: 2 hàng trên cùng trống): bốn cụm lá lô nhô ba tông (sáng trên trái),
 * sáng hơn tán cây một nấc như bụi đang dùng; Lạc Hà điểm hoa, Hàn Vân đốm sáng là tuyết đọng trên ngọn; viền bằng màu lá sẫm (không đen).
 */
function drawBushTuLam(mapId) {
  const p = CAY_TU_LAM[mapId];
  const s = new Surface(16, 16);
  // bốn cụm lá lô nhô (không phải một ụ đặc): cụm sau cao, hai cụm bên thấp, cụm trước nhỏ
  const clumps = [
    [2.6, 10.8, 2.5],
    [7.8, 8.4, 2.8],
    [13, 10.4, 2.5],
    [7.8, 12.6, 2.4],
  ];
  for (const [x, y, r] of clumps) s.circle(x, y, r, p.leafD);
  for (const [x, y, r] of clumps) s.circle(x - 0.2, y - 0.6, r - 1, p.leafM);
  for (const [x, y, r] of clumps) {
    s.set(x - r * 0.4, y - r * 0.6, p.bushL);
    s.set(x - r * 0.4 + 1, y - r * 0.6, p.bushL);
    s.set(x - r * 0.4, y - r * 0.6 + 1, p.bushL);
  }
  // ngọn lá nhọn trên đỉnh từng cụm
  s.set(8, 5, p.leafM);
  s.set(2, 8, p.leafM);
  s.set(14, 7, p.leafM);
  // gốc bụi liền nhau sát đất (khe chỉ ở phía trên)
  s.rect(2, 13, 12, 2, p.leafD);
  if (p.dot) {
    s.set(9, 7, p.dot);
    s.set(13, 10, p.dot);
    s.set(3, 11, p.dot);
    s.set(8, 13, p.dot);
  }
  // viền bằng màu lá sẫm (không viền đen: bụi nằm dưới chân nhân vật, viền đen sẽ nặng như vật chặn đường)
  outlineBody(s, shadeHex(p.leafD, 0.62));
  return s;
}

/** Cây ĐANG DÙNG của một bản đồ: khung `TREE_FRAME` (217, 1, 32 x 32) cắt từ `client/public/packs/map-<id>/tileset_world.png`. */
function currentTree(mapId) {
  return currentCrop(mapId, 217, 1, 32, 32);
}
/** Ô 16 x 16 ĐANG DÙNG ở (cột, hàng) của ảnh tileset đã đùn mép (lề 1, khe 2): đá = (18, 27), bụi cỏ = (19, 27) (`SLOT_ROCK` / `SLOT_BUSH` của dung-tileset-world.py). */
function currentTile(mapId, col, row) {
  return currentCrop(mapId, 1 + col * 18, 1 + row * 18, 16, 16);
}
function currentCrop(mapId, x0, y0, w, h) {
  const file = fileURLToPath(
    new URL(`../public/packs/map-${mapId}/tileset_world.png`, import.meta.url),
  );
  const img = decodePNG(fs.readFileSync(file)); // nhận cả ảnh bảng màu (bản đồ vẽ riêng, mục 96)
  const out = new Surface(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const si = ((y0 + y) * img.w + x0 + x) * 4;
      const di = out.idx(x, y);
      for (let c = 0; c < 4; c++) out.data[di + c] = img.data[si + c];
    }
  return out;
}

/** Tờ mẫu đá + bụi cỏ: mỗi bản đồ một cột trên nền của bản đồ đó; hàng 1 = đang dùng (đá, bụi), hàng 2 = tự làm. Phóng `k` lần (trong game ô 16 px vẽ phóng đôi). */
function daBuiSheet(ids, k = 10) {
  const CW = 44;
  const CH = 22;
  const sheet = new Surface(ids.length * CW, CH * 2);
  ids.forEach((id, c) => {
    lawn(sheet, id, c * CW, CW);
    sheet.blit(currentTile(id, 18, 27), c * CW + 4, 3);
    sheet.blit(currentTile(id, 19, 27), c * CW + 24, 3);
    sheet.blit(drawRockTuLam(id), c * CW + 4, CH + 3);
    sheet.blit(drawBushTuLam(id), c * CW + 24, CH + 3);
  });
  return scaleUp(sheet, k);
}

/** Lát NỀN THẬT của bản đồ (ô cỏ trơn (2, 11) của ảnh tileset bản đồ đó, 16 px) lên cột [x0, x0 + w) của tờ mẫu, kèm vạch ngăn cột: để soi độ tách nền thật (A dặn: Hắc Phong nền tối dễ nuốt tán). */
function lawn(sheet, mapId, x0, w) {
  const g = currentTile(mapId, 2, 11);
  for (let y = 0; y < sheet.h; y += 16)
    for (let x = x0; x < x0 + w; x += 16) {
      for (let j = 0; j < 16 && y + j < sheet.h; j++)
        for (let i = 0; i < 16 && x + i < x0 + w; i++) {
          const si = g.idx(i, j);
          const di = sheet.idx(x + i, y + j);
          for (let c = 0; c < 4; c++) sheet.data[di + c] = g.data[si + c];
        }
    }
  sheet.rect(x0, 0, 1, sheet.h, 0x1d1a16);
}

/**
 * Tờ mẫu cây: mỗi bản đồ một cột trên nền cỏ / tuyết của bản đồ đó; hàng 1 = cây đang dùng, hàng 2 = cây tự làm, hàng 3 = ba cây tự làm đứng sát nhau so le (rừng dày: xem tán có
 * thành "dải" không). Phóng `k` lần.
 */
function caySheet(ids, k = 6) {
  const CW = 72;
  const CH = 40;
  const sheet = new Surface(ids.length * CW, CH * 2 + 56);
  ids.forEach((id, c) => {
    lawn(sheet, id, c * CW, CW);
    sheet.blit(currentTree(id), c * CW + 20, 4);
    const t = drawTreeTuLam(id);
    sheet.blit(t, c * CW + 20, CH + 4);
    // rừng dày: hàng sau hai cây, hàng trước một cây (xếp lớp theo y như trong game)
    sheet.blit(t, c * CW + 6, CH * 2 + 4);
    sheet.blit(t, c * CW + 34, CH * 2 + 4);
    sheet.blit(t, c * CW + 20, CH * 2 + 20);
  });
  return scaleUp(sheet, k);
}

// ---------------------------------------------------------------------------------------------------------------------------------------------
// Icon vật phẩm TỰ LÀM (#1828, 2D-4): MẪU phong cách, bốn icon 24x24 (một viên đan + bộ trang bị I: kiếm, phù, áo). Cùng cỡ, cùng bóng đổ dưới chân với `drawItemIcon`;
// khác ở: khối có ba tông (sáng từ trên-trái), viền tối 1 px tách khỏi nền ô túi lẫn nền cỏ, chi tiết đúng lời mô tả vật phẩm. ĐÃ thay hình thật từ 14/12/2026 (người dùng duyệt cả bộ, QUYET_DINH_M3 mục 81): `buildAtlas` gọi `drawItemIconTuLam`; `drawItemIcon` còn lại làm khối gốc + hình "hiện tại" ở trang duyệt.
const VAT_PHAM_TU_LAM = {
  hoi_huyet_dan: {
    ma: "VP-001",
    chu_thich:
      "viên đan đỏ 24x24: khối cầu bốn tông sáng từ trên-trái, vân mây xoáy khắc nổi, đốm sáng, vành hắt sáng dưới; viền tối",
  },
  lang_nha_kiem: {
    ma: "VP-079",
    chu_thich:
      "kiếm gỗ khảm nanh sói 24x24: lưỡi hai mặt sáng / tối theo sống kiếm, mũi nhọn, chắn kiếm là hai nanh ngà, chuôi quấn dây, đầu chuôi nanh; viền tối",
  },
  lang_nha_phu: {
    ma: "VP-080",
    chu_thich:
      "bùa nanh sói 24x24: thẻ đá rộng dải đỏ, hai nanh ngà cong trên mặt thẻ, giữa là linh văn lam (nét trừu tượng, không chữ), dây + tua đỏ; viền tối",
  },
  tho_nhung_bao: {
    ma: "VP-081",
    chu_thich:
      "áo lông Linh Thố 24x24: thân + hai tay áo xoè ba tông, nếp gấp, cổ chữ Y và đai lục, viền lông trắng ở cổ tay và gấu; viền tối",
  },
  hac_ho_kiem: {
    ma: "VP-083",
    chu_thich:
      "kiếm Hắc Hổ 24x24: lưỡi thép đen bản rộng mép viền hổ phách, chắn sắt thẳng bịt hổ phách, chuôi bọc da hổ vàng vằn đen; viền tối",
  },
  ho_hon_phu: {
    ma: "VP-085",
    chu_thich:
      "bùa hổ hồn 24x24: thẻ gỗ nâu rộng dải đỏ, hai tai hổ nhọn ở góc trên, ba vết vuốt vàng xiên (nét trừu tượng, không chữ), dây + tua đỏ; viền tối",
  },
  hac_ho_bao: {
    ma: "VP-082",
    chu_thich:
      "áo da hổ 24x24: thân nâu đen ba tông, cầu vai dày, vằn hổ phách trên tay áo và vạt, cổ + đai hổ phách, gấu nẹp da; viền tối",
  },
  xich_mang_kiem: {
    ma: "VP-091",
    chu_thich:
      "kiếm Xích Mãng 24x24: lưỡi đỏ than hồng hai mặt, vảy sẫm so le, mũi rực, chắn vàng hai mấu lõi ngọc đỏ, chuôi đỏ quấn chỉ vàng; viền tối",
  },
  mang_dam_phu: {
    ma: "VP-089",
    chu_thich:
      "bùa vảy mãng 24x24: thẻ đỏ rộng dải vàng cam, ba hàng vảy gối nhau (sóng gấp khúc, nét trừu tượng, không chữ), hạt sáng giữa, tua vàng cam; viền tối",
  },
  xich_lan_bao: {
    ma: "VP-090",
    chu_thich:
      "áo kết vảy mãng 24x24: thân đỏ ba tông, vảy sáng so le phủ vạt và tay áo, cổ + đai vàng, gấu vảy vàng / đỏ xen kẽ; viền tối",
  },
  suong_vu_kiem: {
    ma: "VP-102",
    chu_thich:
      "kiếm sương 24x24: lưỡi hẹp trắng sương / lam xám, ba hạt sương trên mặt sáng, chắn khuyên bạc tròn; viền tối",
  },
  ho_tam_phu: {
    ma: "VP-095",
    chu_thich:
      "bùa sương hồ 24x24: thẻ lam sương rộng dải lam đậm, tinh thể hình thoi rỗng (nét trừu tượng, không chữ), dưới chân là chóp đuôi hồ ly trắng nhọn; viền tối",
  },
  suong_ho_bao: {
    ma: "VP-099",
    chu_thich:
      "áo lông Sương Hồ 24x24: thân lam sương ba tông, cổ lông trắng xù quanh vai, cổ tay lông, vạt loang sương; viền tối",
  },
  huyen_quy_kiem: {
    ma: "VP-092",
    chu_thich:
      "kiếm mai rùa 24x24: lưỡi bản rất rộng lục rêu có ô mai sẫm, chắn dày ba đinh vàng lục, chuôi sẫm; viền tối",
  },
  quy_tuc_phu: {
    ma: "VP-098",
    chu_thich:
      "bùa rùa già 24x24: thẻ lục rêu rộng dải nâu, con rùa nhìn từ trên (mai lục giác có ô mai giữa sáng, đầu nhú, đuôi nhọn, bốn chân), dây + tua nâu; viền tối",
  },
  quy_giap_bao: {
    ma: "VP-097",
    chu_thich:
      "áo ghép mai rùa 24x24: thân lục sẫm, hai cầu vai mai to, ba tấm mai ghép ở vạt có mép sáng / tối, đai vàng lục; viền tối",
  },
  hac_giao_kiem: {
    ma: "VP-111",
    chu_thich:
      "kiếm Hắc Giao 24x24: lưỡi lam thẫm sống lưng răng cưa ba vây, mép dưới ánh lam, chắn hai sừng lam, đầu chuôi hạt châu; viền tối",
  },
  giao_long_phu: {
    ma: "VP-105",
    chu_thich:
      "bùa giao long 24x24: thẻ lam thẫm rộng, giao gấp khúc dọc có hai sừng ngắn nằm trong thẻ (không chữ), hạt treo là giọt huyết đỏ, tua lam; viền tối",
  },
  giao_lan_bao: {
    ma: "VP-106",
    chu_thich:
      "áo kết vảy giao 24x24: thân lam thẫm, vảy lam xếp dải chéo, gấu lượn sóng lam, nút đai hạt châu; viền tối",
  },
  han_vu_kiem: {
    ma: "VP-110",
    chu_thich:
      "kiếm băng 24x24: lưỡi băng trắng lam, hai nhũ băng rủ dưới lưỡi, chắn cánh băng có hạt châu trắng; viền tối",
  },
  phong_nha_phu: {
    ma: "VP-113",
    chu_thich:
      "bùa lông vũ 24x24: thẻ thép rộng dải đỏ, ba chữ V ngược vàng xếp tầng (nét trừu tượng, không chữ), hai lông vũ trắng treo choãi dưới chân; viền tối",
  },
  han_lang_bao: {
    ma: "VP-108",
    chu_thich:
      "áo lông Hàn Lang 24x24: thân lam băng, khăn lông sói xám trắng phủ hai vai, hàng khuy xương ngà dọc vạt, gấu lông; viền tối",
  },
  ho_bo_ngoa: {
    ma: "VP-084",
    chu_thich:
      "hài da hổ 24x24: thân vàng da hổ ba tông có vằn đen trên ống và bàn, miệng hài viền lông nâu, đế da; viền tối",
  },
  mang_hanh_ngoa: {
    ma: "VP-087",
    chu_thich:
      "hài vảy mãng 24x24: thân lục ba tông phủ vảy sáng so le, mũi nhọn dài như đầu rắn, miệng hài nẹp vàng; viền tối",
  },
  suong_van_ngoa: {
    ma: "VP-101",
    chu_thich:
      "hài lông sương 24x24: thân lam sương ba tông (đậm hơn lông và mây cho rõ trên ô sáng), miệng hài lông trắng xù, dải mây trắng lượn sóng dưới đế; viền tối",
  },
  giao_anh_ngoa: {
    ma: "VP-107",
    chu_thich:
      "hài vảy giao 24x24: thân lam thẫm ba tông, vảy lam thưa, hai vây giao nhọn sau gót, miệng hài lam; viền tối",
  },
  tuyet_hanh_ngoa: {
    ma: "VP-114",
    chu_thich:
      "hài tuyết 24x24: thân lam băng ba tông, miệng hài lông dày hai tầng, dây buộc lam sẫm trên ống, đế dày có ba đinh băng; viền tối",
  },
  tho_nguyet_boi: {
    ma: "VP-086",
    chu_thich:
      "ngọc bội trăng khuyết 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối, bụng trăng tối một nấc) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  mang_tinh_boi: {
    ma: "VP-088",
    chu_thich:
      "bài ngọc khắc rắn uốn 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  suong_linh_boi: {
    ma: "VP-100",
    chu_thich:
      "ngọc thoi khắc hoa tuyết 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  giao_chau_boi: {
    ma: "VP-104",
    chu_thich:
      "ngọc giọt châu 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  han_tinh_boi: {
    ma: "VP-109",
    chu_thich:
      "ngọc sao băng sáu cánh 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  ho_than_an: {
    ma: "VP-096",
    chu_thich:
      "pháp bảo tấm khiên 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối, nửa phải tối một nấc) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  hap_linh_chau: {
    ma: "VP-094",
    chu_thich:
      "pháp bảo viên châu xoáy trên đế 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  xich_diem_an: {
    ma: "VP-103",
    chu_thich:
      "pháp bảo ấn vuông khắc lửa 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  han_bang_an: {
    ma: "VP-093",
    chu_thich:
      "pháp bảo ấn vuông khắc hoa tuyết 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  dinh_tam_chung: {
    ma: "VP-115",
    chu_thich:
      "pháp bảo quả chuông 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  phong_hanh_boi: {
    ma: "VP-112",
    chu_thich:
      "pháp bảo mặt dây khắc vệt gió 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  hoi_linh_dan: {
    ma: "VP-002",
    chu_thich:
      "giọt linh dịch lam 24x24: thân giọt bốn tông đầu nhọn phía trên, vệt sáng chéo, đốm sáng; khác dáng viên cầu đỏ của Hồi Huyết Đan; viền tối",
  },
  tu_khi_dan: {
    ma: "VP-003",
    chu_thich:
      "hồ lô vàng 24x24: hai bầu bốn tông, nút gỗ, dây đỏ thắt eo; khác dáng viên cầu và giọt; viền tối",
  },
  dai_hoi_huyet_dan: {
    ma: "VP-004",
    chu_thich:
      "viên đan đỏ bậc 2 24x24: cùng viên cầu có cung vân đan của bậc 1, bao trong MỘT vòng vàng; viền tối",
  },
  dai_hoi_linh_dan: {
    ma: "VP-005",
    chu_thich:
      "giọt linh dịch lam bậc 2 24x24: cùng giọt lam của bậc 1, bao trong MỘT vòng vàng; viền tối",
  },
  thuong_hoi_huyet_dan: {
    ma: "VP-006",
    chu_thich:
      "viên đan đỏ bậc 3 24x24: viên cầu đỏ trong vòng vàng NẠM bốn hạt sáng ở bốn góc; viền tối",
  },
  thuong_hoi_linh_dan: {
    ma: "VP-007",
    chu_thich:
      "giọt linh dịch lam bậc 3 24x24: giọt lam trong vòng vàng NẠM bốn hạt sáng ở bốn góc; viền tối",
  },
  dot_pha_dan: {
    ma: "VP-008",
    chu_thich:
      "đan hộ đạo bậc 1 24x24: viên đan cam bốn tông, vành lửa ba lưỡi thấp ôm nửa trên, MỘT mũi tên lên vàng; viền tối",
  },
  kinh_chi_dan: {
    ma: "VP-009",
    chu_thich:
      "đan hộ đạo bậc 2 24x24: viên đan đỏ gạch bốn tông, vành lửa ba lưỡi thấp ôm nửa trên, HAI mũi tên lên vàng; viền tối",
  },
  duong_anh_dan: {
    ma: "VP-010",
    chu_thich:
      "đan hộ đạo bậc 3 24x24: viên đan tím bốn tông, vành lửa ba lưỡi thấp ôm nửa trên, BA mũi tên lên vàng; viền tối",
  },
  phu_hoa_dan: {
    ma: "VP-011",
    chu_thich:
      "lá phù giấy hệ hoả bậc 1, biểu tượng CẦU LỬA có vệt đuôi (vẽ riêng theo tên) 24x24: giữ khung giấy + dải màu hệ + chấm bậc; thêm khối sáng / tối + viền tối",
  },
  phu_hoa_cuonghuyet: {
    ma: "VP-012",
    chu_thich:
      "lá phù giấy hệ hoả bậc 1, biểu tượng GIỌT HUYẾT bốc lửa (vẽ riêng theo tên) 24x24: giữ khung giấy + dải màu hệ + chấm bậc; thêm khối sáng / tối + viền tối",
  },
  phu_kim_phicham: {
    ma: "VP-013",
    chu_thich:
      "lá phù giấy hệ kim bậc 2, biểu tượng BA MŨI KIM bay xiên (vẽ riêng theo tên) 24x24: giữ khung giấy + dải màu hệ + chấm bậc; thêm khối sáng / tối + viền tối",
  },
  phu_kim_toagia: {
    ma: "VP-014",
    chu_thich:
      "lá phù giấy hệ kim bậc 2, biểu tượng TẤM GIÁP nứt vỡ (vẽ riêng theo tên) 24x24: giữ khung giấy + dải màu hệ + chấm bậc; thêm khối sáng / tối + viền tối",
  },
  phu_hoa_lieutiem: {
    ma: "VP-015",
    chu_thich:
      "lá phù giấy hệ hoả bậc 2 24x24: GIỮ hình hệ + số chấm bậc của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px",
  },
  phu_loi_loino: {
    ma: "VP-016",
    chu_thich:
      "lá phù giấy hệ lôi bậc 3 24x24: GIỮ hình hệ + số chấm bậc của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px",
  },
  phu_hoa_tammoi: {
    ma: "VP-017",
    chu_thich:
      "lá phù giấy hệ hoả bậc 4 24x24: GIỮ hình hệ + số chấm bậc của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px",
  },
  phu_moc_kimlan: {
    ma: "VP-018",
    chu_thich:
      "lá phù giấy hệ mộc bậc 4 24x24: GIỮ hình hệ + số chấm bậc của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px",
  },
  phu_tho_tocphong: {
    ma: "VP-019",
    chu_thich:
      "lá phù giấy hệ phong bậc 2 24x24: GIỮ hình hệ + số chấm bậc của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px",
  },
  // nguyên liệu (VP-116..128, 160..163, 167, 168): mười sáu món đã có dáng riêng thì GIỮ dáng + thêm khối; ba món sơ sài (lông thỏ, nanh sói, da hổ) vẽ mới
  long_tho: {
    ma: "VP-116",
    chu_thich:
      "chùm lông thỏ trắng kem 24x24: ba tông (bụng chùm tối), ba ngọn lông vểnh, nét lông ngắn; viền tối",
  },
  nanh_soi: {
    ma: "VP-117",
    chu_thich:
      "nanh sói ngà cong 24x24: thân nanh ba khúc thu nhọn, mặt trong tối, sống sáng, gốc nanh nâu còn chân răng; viền tối",
  },
  da_ho: {
    ma: "VP-118",
    chu_thich:
      "tấm da hổ căng 24x24: dáng tấm da có đầu hai tai, bốn chân, đuôi; nền vàng da hổ hai tông, vằn đen ngắn từ hai mép vào, hai bên so le; viền tối",
  },
  vay_mang: {
    ma: "VP-119",
    chu_thich:
      "vảy mãng đỏ hình thoi viền vàng 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  suong_mao: {
    ma: "VP-120",
    chu_thich:
      "nhúm lông sương lam nhạt 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  quy_giap: {
    ma: "VP-121",
    chu_thich:
      "mai rùa đá lục giác phủ rêu 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  doc_nang: {
    ma: "VP-122",
    chu_thich:
      "túi độc tím thắt miệng, giọt độc lục 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  giao_lan: {
    ma: "VP-123",
    chu_thich:
      "vảy giao đen biếc hình thoi có gân sáng 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  han_lang_mao: {
    ma: "VP-124",
    chu_thich:
      "chùm lông sói băng kết sương 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  phong_nha_vu: {
    ma: "VP-125",
    chu_thich:
      "lông vũ thép xám có cuống vàng 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  tuong_cot: {
    ma: "VP-126",
    chu_thich:
      "khúc xương voi ngà nằm chéo 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  doc_tuoc_nang: {
    ma: "VP-127",
    chu_thich:
      "túi độc tím bọc lục, nút vàng 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  thien_han_chau: {
    ma: "VP-128",
    chu_thich:
      "viên châu băng lam có bốn tia 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  bi_lang_hoang: {
    ma: "VP-160",
    chu_thich:
      "tấm da sói thảo nguyên căng bốn chân 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  nanh_nguyet: {
    ma: "VP-161",
    chu_thich:
      "nanh sói bạc cong như trăng non 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  cot_lang_vuong: {
    ma: "VP-162",
    chu_thich:
      "khúc xương sống sói có vân lục phát sáng 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  hon_tinh_thien_lang: {
    ma: "VP-163",
    chu_thich:
      "tinh thể hồn sói xanh trắng hình thoi 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  manh_ao_liet_duong: {
    ma: "VP-167",
    chu_thich:
      "mảnh áo đỏ cháy sém thêu nửa mặt trời 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  manh_so_tran: {
    ma: "VP-168",
    chu_thich:
      "mảnh giấy sổ dính máu có dấu đỏ 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt",
  },
  // bộ Thiên Lang (Hóa Thần; B vẽ hình riêng 29/11): áo + kiếm GIỮ dáng, phù vẽ lại trên khung thẻ rộng chung của các phù trang bị
  bao_huyet_nguyet: {
    ma: "VP-157",
    chu_thich:
      "áo choàng đỏ cổ lông sói, trăng khuyết vàng trước ngực 24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px",
  },
  kiem_nanh_nguyet: {
    ma: "VP-158",
    chu_thich:
      "đao cong nanh trăng bạc 24x24: lưỡi mảnh cong như vành trăng non (sống ngoài sáng, bụng trong tối), chắn tay vàng vắt ngang gốc lưỡi, chuôi sẫm quấn vàng, núm vàng; viền tối",
  },
  phu_hon_thien_lang: {
    ma: "VP-159",
    chu_thich:
      "bùa hồn sói 24x24: thẻ rộng lục ngọc dải đỏ (khung chung các phù trang bị), MẶT SÓI trắng tai hạ hai bên, mắt xếch, mõm dài nhọn, dưới chân treo mảnh hồn tinh hình thoi; viền tối",
  },
};

/**
 * KINH QUYỂN tự làm (#1828): id quyển -> mã trang duyệt. Mọi quyển chung MỘT khung sách (như bản đang dùng: bìa màu theo hệ + dấu riêng từng quyển ở `BOOKS`),
 * nên bản tự làm cũng làm MỘT lần ở `sachTuLam`: giữ bìa + dấu của hình đang dùng, thêm khối + viền, và đóng gáy kiểu SÁCH KHÂU CHỈ (đường chỉ dọc + bốn mũi chỉ ngang trên gáy).
 * Thêm quyển: thêm một dòng ở đây + một dòng ở `KINH_QUYEN` của `client/src/vat-pham-tu-lam.test.ts`.
 */
const KINH_QUYEN_TU_LAM = {
  kinh_hoa_van_kiem: "VP-020", // Hỏa Vân Kiếm Pháp
  kinh_bon_thach_quyen: "VP-021", // Bôn Thạch Quyền
  kinh_ung_trao: "VP-022", // Ưng Trảo Công
  kinh_trong_nhac_tram: "VP-023", // Trọng Nhạc Kiếm Pháp
  kinh_huyen_bang_chi: "VP-024", // Huyền Băng Chỉ
  kinh_kim_chung_trao: "VP-025", // Kim Chung Tráo
  kinh_bich_thuy_hoi_xuan: "VP-026", // Bích Thủy Hồi Xuân Thuật
  kinh_phieu_phong_bo: "VP-027", // Phiêu Phong Bộ
  kinh_thanh_tung_phi_cham: "VP-028", // Thanh Tùng Châm Quyết
  kinh_lac_tuyet_phan_phi: "VP-029", // Lạc Tuyết Kiếm Quyết
  kinh_cuu_cung_khon_sat: "VP-030", // Cửu Cung Trận Quyết
  kinh_me_tung_bo: "VP-031", // Mê Tung Bộ
  kinh_han_quang_tien: "VP-032", // Hàn Quang Tiễn Quyết
  kinh_bach_kim_trao: "VP-033", // Bạch Kim Trảo
  kinh_van_thach_tran: "VP-034", // Vân Thạch Trận Pháp
  kinh_bang_hoa_loan: "VP-035", // Băng Hoa Loạn Quyết
  kinh_liet_hoa_kiem: "VP-036", // Liệt Hỏa Kiếm Quyết
  kinh_van_hanh_bo: "VP-037", // Vân Hành Bộ
  kinh_thanh_van_kiem_khi: "VP-038", // Thanh Vân Kiếm Quyết
  kinh_ban_thach_ho_the: "VP-039", // Bàn Thạch Hộ Thể Công
  kinh_thu_thuy_kiem_anh: "VP-040", // Thu Thủy Kiếm Quyết
  kinh_liet_dia_nhat_quyen: "VP-041", // Liệt Địa Quyền
  kinh_phan_nhac_tram: "VP-042", // Phân Nhạc Kiếm Quyết
  kinh_van_kiem_quy_tong: "VP-043", // Thanh Vân Vạn Kiếm Quyết
  kinh_kim_thoa_xuyen_tam: "VP-044", // Phi Thoa Thuật
  kinh_thuc_giap_phi_tan: "VP-045", // Thực Giáp Tán
  kinh_thiet_sa_chuong: "VP-046", // Thiết Sa Chưởng
  kinh_chuong_vu_phong_lam: "VP-047", // Ngũ Chướng Huyền Công
  kinh_hu_thuy_chuong: "VP-048", // Hủ Thủy Chưởng
  kinh_trien_xa_thu: "VP-049", // Triền Xà Thủ
  kinh_hac_sa_doc_chuong: "VP-050", // Hắc Sa Độc Chưởng
  // đợt 2 (VP-051..078)
  kinh_thi_doc_am_chuong: "VP-051", // Thi Độc Âm Chưởng
  kinh_thiem_to_cong: "VP-052", // Thiềm Tô Công
  kinh_doan_truong_chi_phap: "VP-053", // Đoạn Trường Chỉ Pháp
  kinh_kho_moc_phung_xuan_quyet: "VP-054", // Khô Mộc Phùng Xuân Quyết
  kinh_man_da_hoa_kinh: "VP-055", // Mạn Đà Hoa Kinh
  kinh_me_hon_huong_quyet: "VP-056", // Mê Hồn Hương Quyết
  kinh_liet_diem_chuong: "VP-057", // Liệt Diễm Chưởng
  kinh_xich_tuoc_phu: "VP-058", // Xích Tước Phù Lục
  kinh_phuong_minh_cau_hoang: "VP-059", // Phượng Cầu Hoàng Quyết
  kinh_han_bang_nhat_chuong: "VP-060", // Hàn Băng Chưởng
  kinh_minh_anh_phuc_chuong: "VP-061", // Minh Ảnh Chưởng
  kinh_loi_dinh_nhat_miet: "VP-062", // Điện Mâu Quyết
  kinh_hoi_phong_lien_chuong: "VP-063", // Hồi Phong Chưởng
  kinh_thien_la_loi_cam: "VP-064", // Thiên La Lôi Trận
  kinh_chuong_tam_loi_bao: "VP-065", // Chưởng Tâm Lôi
  kinh_bach_thu_khieu_phong: "VP-066", // Vạn Thú Triều Phong
  kinh_minh_vu_lac_hon: "VP-067", // Minh Vũ Kiếm Quyết
  kinh_huyet_anh_xuyen_tam: "VP-068", // Huyết Ảnh Chỉ
  kinh_su_tu_hong: "VP-069", // Sư Tử Hống
  kinh_cam_long_khau: "VP-070", // Cầm Long Thủ
  kinh_hoa_huyet_phe_nguyen: "VP-071", // Hóa Huyết Đại Pháp
  kinh_long_tuong_ho_the: "VP-072", // Long Tượng Bá Thể
  kinh_doc_dang_phuc: "VP-073", // Độc Đằng Phục Kinh
  kinh_phi_kiem_tam_lien: "VP-074", // Tam Liên Kiếm Quyết
  kinh_liet_diem_tran: "VP-075", // Liệt Diễm Trận Đồ
  kinh_loi_lien_chau: "VP-076", // Liên Châu Lôi Kinh
  kinh_hon_phien_tuong: "VP-077", // Hồn Phiên Trận Kinh
  kinh_pha_son_nhat_kich: "VP-078", // Phá Sơn Quyền Kinh
  // đợt 3 (VP-129..156, 164..166, 169..171)
  kinh_thai_hoa_bo_nguyen: "VP-129", // Thái Hoa Quyết
  kinh_huyet_co_bi_kinh: "VP-130", // Huyết Cổ Bí Kinh
  kinh_toa_long_cam_na: "VP-131", // Tỏa Long Thủ
  kinh_huyet_ti_phuoc_than: "VP-132", // Huyết Phược Chú
  kinh_no_dao_bai_khong: "VP-133", // Vĩnh Triều Chưởng
  kinh_huyet_trao_pha_mach: "VP-134", // Huyết Trảo Công
  kinh_bach_cot_hong_nhan: "VP-135", // Hồng Phấn Khô Lâu
  kinh_niep_hon_doat_phat: "VP-136", // Nhiếp Hồn Đại Pháp
  kinh_loi_hoa_pha_ta_chuong: "VP-137", // Lôi Hỏa Phá Tà Chưởng
  kinh_chan_hon_loi_phap: "VP-138", // Chấn Hồn Lôi Pháp
  kinh_thuc_hon_nhat_chi: "VP-139", // U Hồn Chỉ
  kinh_tich_da_phan_anh: "VP-140", // Tịch Dạ Kiếm Quyết
  kinh_thuc_phat_am_trao: "VP-141", // Thực Phách Trảo
  kinh_kho_mach_dan_luu: "VP-142", // Khô Mạch Chỉ
  kinh_giao_can_cung: "VP-143", // Giao Cân Cung
  kinh_han_suong_toa: "VP-144", // Hàn Sương Tỏa
  kinh_bang_phach_than_cham: "VP-145", // Băng Phách Thần Châm
  kinh_loi_am_an: "VP-146", // Lôi Âm Ấn
  kinh_tu_dien_thoa: "VP-147", // Tử Điện Thoa
  kinh_xich_viem: "VP-148", // Xích Viêm Ấn
  kinh_chu_canh_dao_hong: "VP-149", // Long Phượng Hồng Chúc
  kinh_hoa_duoc_no: "VP-150", // Hỏa Dược Đồng
  kinh_quy_hoa_phe_hon: "VP-151", // Quỷ Hỏa Chú
  kinh_ma_trao_phe_huyet: "VP-152", // Huyết Diễm Ma Trảo
  kinh_phat_hoa_hang_ma: "VP-153", // Hàng Ma Chưởng
  kinh_huyet_mang_pha_giap: "VP-154", // Huyết Mang Kinh
  kinh_quy_anh_me_tung: "VP-155", // Quỷ Ảnh Bộ
  kinh_am_phong_quyen_hon: "VP-156", // Quỷ Phong Quyết
  kinh_xich_luyen_doan_hon: "VP-164", // Xích Luyện Ma Đao
  kinh_tam_kiem_vo_hinh: "VP-165", // Tâm Kiếm Quyết
  kinh_thai_son_ap_dinh: "VP-166", // Thái Sơn Áp Đỉnh
  kinh_huyet_ma_thon_thien: "VP-169", // Thôn Huyết Ma Chưởng
  kinh_am_hoa_thieu_cot: "VP-170", // Phần Thi Quyết
  kinh_huyet_lao_khon_thien: "VP-171", // Huyết Lao Ma Công
};
const KINH_QUYEN_INK = 0x241a12;
for (const [id, ma] of Object.entries(KINH_QUYEN_TU_LAM))
  VAT_PHAM_TU_LAM[id] = {
    ma,
    chu_thich:
      "kinh quyển 24x24: GIỮ bìa màu hệ + dấu riêng của hình đang dùng, thêm khối (mép trên-trái sáng, dưới-phải tối), gáy khâu chỉ (đường chỉ dọc + bốn mũi chỉ), ruột giấy ló dưới đáy; viền tối 1 px",
  };

/**
 * NGUYÊN LIỆU + VẬT PHẨM CỐT TRUYỆN đợt 2 (#1828; Hóa Thần trở lên): id -> [mã trang duyệt, màu viền, tên hiện ở trang duyệt].
 * Các món này CHƯA có mã ở `docs/art/huong-moi/duyet.json` (dừng ở VP-171): A đồng ý (06/12) để Dev I tự cấp VP-172.. và khai `doi_tuong` + `nhom` + `hien_tai` trong manifest.
 * Mọi món đã có dáng riêng (B vẽ): GIỮ dáng + thêm khối + viền, bỏ quầng bán trong suốt (`khoiTuHinhDangDung`). Thêm món: thêm dòng ở đây + `CASES` của test + danh sách khoá `quai-tu-lam.test.ts`.
 */
const NGUYEN_LIEU_2_TU_LAM = {
  manh_bia_vuc_sau: ["VP-172", 0x22262a, "Mảnh bia vực sâu"],
  manh_bia_chan_cua: ["VP-173", 0x382f1a, "Mảnh bia chắn cửa"],
  manh_tan_bia_kiem_trach: ["VP-174", 0x2b2d30, "Mảnh tàn bia Đoạn Thiên"],
  manh_xich_phong_an: ["VP-175", 0x262a2f, "Mảnh xích phong ấn"],
  la_kho_hinh_cua: ["VP-176", 0x38311a, "Lá khô vẽ hình cánh cửa"],
  an_phong_tiep: ["VP-177", 0x262a2f, "Ấn Phong Tiếp"],
  an_mo_ra: ["VP-178", 0x3e331a, "Ấn Mở Ra"],
  an_dung_nhin: ["VP-179", 0x2b2b2f, "Ấn Đứng Nhìn"],
  huyet_anh_tinh: ["VP-180", 0x311014, "Huyết Ảnh Tinh"],
  tuy_phi_cuong: ["VP-181", 0x222622, "Tủy Phi Cương"],
  gan_giao_han: ["VP-182", 0x28353c, "Gân Giao Hàn"],
  lan_giao_long: ["VP-183", 0x0d1a29, "Lân Giao Long"],
  giac_giao_long: ["VP-184", 0x394043, "Sừng Giao Long"],
  cot_long_huyet: ["VP-185", 0x311419, "Cốt Long Huyết"],
  xac_tram_ho: ["VP-186", 0x1f2825, "Xác Trầm Hồ"],
  nang_doc_hat: ["VP-187", 0x2b2f14, "Nang Độc Hạt"],
  gai_doc_hat_vuong: ["VP-188", 0x192214, "Gai Độc Hạt Vương"],
  duoi_cuu_tiet: ["VP-189", 0x1d2f1d, "Đuôi Cửu Tiết"],
  tuy_tu_sa: ["VP-190", 0x2b193a, "Tủy Tử Sa"],
  kim_vi_cat: ["VP-191", 0x3e3314, "Kim Đuôi Cát"],
  tan_kiem_y: ["VP-192", 0x393c3f, "Tàn Kiếm Ý"],
  co_khoi_tan_giap: ["VP-193", 0x26282b, "Cổ Khôi Tàn Giáp"],
  co_khoi_hach: ["VP-194", 0x2b3a40, "Cổ Khôi Hạch"],
  hon_nguyen_kim_tuy: ["VP-195", 0x3c3314, "Hỗn Nguyên Kim Tủy"],
  am_binh_lenh: ["VP-196", 0x1a282b, "Âm Binh Lệnh"],
  tan_anh_phach: ["VP-197", 0x2f3236, "Tàn Ảnh Phách"],
  khoen_xich_phong_an: ["VP-198", 0x23262b, "Khoen Xích Phong Ấn"],
  manh_hao_quang: ["VP-199", 0x434031, "Mảnh Hào Quang"],
  con_bang_tan_vu: ["VP-200", 0x333b42, "Côn Bằng Tàn Vũ"],
  bach_ho_sat_cot: ["VP-201", 0x43423e, "Bạch Hổ Sát Cốt"],
};
/**
 * TRANG BỊ bộ V (hài + ngọc bội) tới bộ IX (#1828; Hóa Thần -> Độ Kiếp): id -> [mã trang duyệt, màu viền, tên]. Mã mới VP-202.. xếp theo bậc tăng dần rồi theo ô (kiếm, bào, phù, hài, ngọc bội).
 * Mọi món đã có dáng riêng (B vẽ): GIỮ dáng + thêm khối + viền như bảng trên; hai món có nét đọc ra CHỮ CÁI ở 24 px được khắc lại (xem `drawItemIconTuLam`).
 */
const TRANG_BI_2_TU_LAM = {
  huyet_anh_ngoa: ["VP-202", 0x2f1014, "Huyết Ảnh Ngoa"],
  huyet_tinh_boi: ["VP-203", 0x351418, "Huyết Tinh Bội"],
  kiem_giac_giao: ["VP-204", 0x394043, "Kiếm Sừng Giao"],
  bao_lan_giao: ["VP-205", 0x0d1a29, "Bào Lân Giao"],
  phu_cot_long: ["VP-206", 0x33221d, "Phù Cốt Long"],
  trieu_hanh_ngoa: ["VP-207", 0x16262c, "Triều Hành Ngoa"],
  vong_xuyen_boi: ["VP-208", 0x10222b, "Vong Xuyên Bội"],
  kiem_hat_vi: ["VP-209", 0x192214, "Kiếm Hạt Vĩ"],
  bao_sa_giap: ["VP-210", 0x2b2214, "Bào Sa Giáp"],
  kim_sa_phu: ["VP-211", 0x3a3114, "Kim Sa Phù"],
  sa_hanh_ngoa: ["VP-212", 0x312614, "Sa Hành Ngoa"],
  tu_sa_boi: ["VP-213", 0x261431, "Tử Sa Bội"],
  kiem_tan_y: ["VP-214", 0x393c3f, "Kiếm Tàn Ý"],
  bao_khoi_giap: ["VP-215", 0x26282b, "Bào Khôi Giáp"],
  phu_khoi_hach: ["VP-216", 0x2b3a40, "Phù Khôi Hạch"],
  hanh_quan_ngoa: ["VP-217", 0x26282c, "Hành Quân Ngoa"],
  tuong_lenh_boi: ["VP-218", 0x2b3a41, "Tướng Lệnh Bội"],
  kiem_pha_an: ["VP-219", 0x43423e, "Kiếm Phá Ấn"],
  bao_hao_quang: ["VP-220", 0x23262b, "Bào Hào Quang"],
  phu_phong_an: ["VP-221", 0x434031, "Phù Phong Ấn"],
  thien_giai_ngoa: ["VP-222", 0x38352c, "Thiên Giai Ngoa"],
  thien_mon_boi: ["VP-223", 0x333b42, "Thiên Môn Bội"],
};
/** Mọi mã MỚI giữ dáng (chưa có thẻ ở `duyet.json`): nguyên liệu đợt 2 rồi trang bị đợt 2, đúng thứ tự mã. */
const MA_MOI_GIU_DANG = [
  ...Object.entries(NGUYEN_LIEU_2_TU_LAM),
  ...Object.entries(TRANG_BI_2_TU_LAM),
];
for (const [id, [ma, , ten]] of MA_MOI_GIU_DANG) {
  VAT_PHAM_TU_LAM[id] = {
    ma,
    ten,
    chu_thich:
      id === "am_binh_lenh"
        ? "24x24: GIỮ dáng thẻ đồng gỉ xanh của hình đang dùng, thêm khối + viền tối 1 px; ba nét khắc (đọc ra chữ) thay bằng ngọn giáo dựng: mũi tam giác + cán thẳng"
        : id === "tan_anh_phach"
          ? "24x24: GIỮ hạt phách của hình đang dùng, thêm khối + viền tối 1 px; hai tàn ảnh bán trong suốt vẽ lại thành hai đĩa ĐẶC tối dần lệch lên trái"
          : id === "manh_tan_bia_kiem_trach"
            ? "24x24: GIỮ dáng phiến bia của hình đang dùng, thêm khối + viền tối 1 px; thêm vết kiếm chém chéo cắt qua các dòng khắc"
            : "24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt sau hình",
  };
}

/**
 * KINH QUYỂN đợt 4 (#1828; Luyện Hư -> Độ Kiếp): id quyển -> [mã trang duyệt, tên sách]. Mã MỚI VP-224.. (chưa có thẻ ở `duyet.json`) nên có tên để manifest khai `doi_tuong` + `hien_tai`;
 * nạp SAU trang bị đợt 2 để thứ tự `VAT_PHAM_TU_LAM` = thứ tự mã. Cùng khung `sachTuLam` với 93 quyển của bảng `KINH_QUYEN_TU_LAM`.
 */
const KINH_QUYEN_2_TU_LAM = {
  kinh_thai_am_han_vuc: ["VP-224", "Thái Âm Hàn Kinh"],
  kinh_cuu_minh_truy_hon: ["VP-225", "Cửu Minh Chân Kinh"],
  kinh_quy_xa_ho_the: ["VP-226", "Quy Xà Chân Kinh"],
  kinh_am_nguyet_phuoc_hon: ["VP-227", "Ám Nguyệt Quyết"],
  kinh_doc_hoa_khai_no: ["VP-228", "Hạt Độc Phổ"],
  kinh_bao_cat_phong_toa: ["VP-229", "Sa Phong Quyết"],
  kinh_giap_cat_ho_the: ["VP-230", "Cát Giáp Quyết"],
  kinh_van_kiem_quy_phong: ["VP-231", "Quy Phong Kiếm Phổ"],
  kinh_khoi_loi_ho_phap: ["VP-232", "Khôi Giáp Quyết"],
  kinh_am_binh_khoa_tran: ["VP-233", "Âm Khóa Trận Đồ"],
  kinh_xich_phong_an_toa: ["VP-234", "Xích Ấn Chú Thư"],
  kinh_hao_quang_chieu_the: ["VP-235", "Quang Chiếu Quyết"],
  kinh_loi_kiep_giang_the: ["VP-236", "Kiếp Lôi Chân Kinh"],
  // đợt 5 (19/12; sách của chiêu thêm SAU đợt 4: Luyện Khí hệ Phong / Băng #2039, Trúc Cơ hệ Băng): cùng khung, mã nối tiếp
  kinh_am_han_quyet: ["VP-237", "Âm Hàn Quyết"],
  kinh_ngu_phong_quyet: ["VP-238", "Ngự Phong Quyết"],
  kinh_phong_nguyet_quyet: ["VP-239", "Phong Nguyệt Quyết"],
  kinh_bang_co_ngoc_cot: ["VP-240", "Băng Cơ Ngọc Cốt"],
  kinh_han_phach_chu: ["VP-241", "Hàn Phách Chú"],
  kinh_cau_hon_toa: ["VP-242", "Câu Hồn Tỏa"],
  // đợt 6 (20/12; sách chiêu Phong / Băng cao cảnh reqRealm 5-6 #2039, rơi hiếm từ quái): cùng khung tự làm (người dùng duyệt 21/12, mục 86), mã nối tiếp
  kinh_thanh_minh_phong_kinh: ["VP-258", "Thanh Minh Phong Kinh"],
  kinh_cuu_u_han_ma_kinh: ["VP-259", "Cửu U Hàn Ma Kinh"],
  kinh_cuu_thien_cuong_phong: ["VP-260", "Cửu Thiên Cương Phong"],
  // đợt 7 (21/12; sách chiêu lấp ô hệ mỏng reqRealm 5-6 #2039, rơi hiếm từ quái): cùng khung tự làm (người dùng duyệt 21/12, mục 86), mã nối tiếp
  kinh_kho_hon_an_than: ["VP-261", "Khô Hồn Chưởng"],
  kinh_cuu_tieu_than_loi: ["VP-262", "Cửu Tiêu Ngự Lôi Quyết"],
  kinh_phan_thien_liet_diem: ["VP-263", "Phần Thiên Chân Hỏa"],
  kinh_huyet_son_bat_dong: ["VP-264", "Huyết Sơn Ma Thân"],
  // đợt 8 (21/12; sách chiêu lấp bốn ô hệ mỏng còn ZERO reqRealm 5-6 #2039, rơi hiếm từ quái): cùng khung tự làm chờ tick, mã nối tiếp
  kinh_thi_hong_chan_hon: ["VP-265", "Thi Hống Công"],
  kinh_tu_truc_phi_diep: ["VP-266", "Tử Trúc Kiếm Kinh"],
  kinh_kho_vinh_nhat_niem: ["VP-267", "Khô Vinh Vạn Mộc Kinh"],
  kinh_thien_loi_cuu_giang: ["VP-268", "Thiên Lôi Chính Pháp"],
  // đợt 9 (24/12; hai chiêu vô sắc none r5/r6 lấp ô ZERO #2039, rơi hiếm từ quái): cùng khung tự làm chờ tick, mã nối tiếp
  kinh_van_hon_chu: ["VP-269", "Vạn Hồn Chú"],
  kinh_khai_thien_quyen: ["VP-270", "Khai Thiên Quyền"],
  // đợt 10 (24/12; ba chiêu vô sắc none GỐC r7/r8/r9 lấp ô ZERO #2039, rơi hiếm từ quái): cùng khung tự làm chờ tick, mã nối tiếp
  kinh_huyen_hon_tru_mo: ["VP-271", "Huyền Hồn Kinh"],
  kinh_vong_xuyen_hu_mo: ["VP-272", "Hư Mộ Kinh"],
  kinh_minh_khong_miet_hon: ["VP-273", "Minh Không Quyết"],
  // đợt 11 (02/01; sáu sách chiêu Phong / Băng Trúc Cơ -> Nguyên Anh thêm sau đợt 10, game còn bìa trơn): cùng khung tự làm CHỜ tick
  kinh_phong_lam_phuc: ["VP-308", "Phong Lâm Quyết"],
  kinh_han_tiem_phuc: ["VP-309", "Hàn Tiêm Kinh"],
  kinh_bang_tien_vu: ["VP-310", "Băng Tiễn Quyết"],
  kinh_cuong_phong_vu: ["VP-311", "Cuồng Phong Quyết"],
  kinh_han_thi_chuong: ["VP-312", "Hàn Thi Chưởng"],
  kinh_phong_huyen_hao: ["VP-313", "Phong Huyền Kinh"],
};
for (const [id, [ma, ten]] of Object.entries(KINH_QUYEN_2_TU_LAM))
  VAT_PHAM_TU_LAM[id] = {
    ma,
    ten,
    chu_thich:
      "kinh quyển 24x24: GIỮ bìa màu hệ + dấu riêng của hình đang dùng, thêm khối (mép trên-trái sáng, dưới-phải tối), gáy khâu chỉ (đường chỉ dọc + bốn mũi chỉ), ruột giấy ló dưới đáy; viền tối 1 px",
  };

/**
 * ĐAN DƯỢC + PHÙ đợt 3 (#1828, 19/12; món D / E thêm sau lần duyệt 14/12: bảy đan dược, năm phù tăng sát thương hệ (#2027 đợt 2), ba phù đợt 3): id -> [mã trang duyệt, màu viền, tên].
 * Mã MỚI VP-243.. nạp SAU kinh quyển đợt 5 để thứ tự `VAT_PHAM_TU_LAM` = thứ tự mã. Mọi món đã có dáng riêng: GIỮ dáng + thêm khối + viền (`khoiTuHinhDangDung`), như `MA_MOI_GIU_DANG`.
 */
const DAN_PHU_3_TU_LAM = {
  hoan_hon_dan: ["VP-243", 0x33141a, "Hoàn Hồn Đan"],
  tai_tao_dan: ["VP-244", 0x36121c, "Tái Tạo Đan"],
  tu_linh_dan: ["VP-245", 0x14243a, "Tụ Linh Đan"],
  nap_linh_dan: ["VP-246", 0x121f36, "Nạp Linh Đan"],
  trang_dam_dan: ["VP-247", 0x3a2410, "Tráng Đảm Đan"],
  bao_huyet_dan: ["VP-248", 0x3a1a10, "Bạo Huyết Đan"],
  loi_am_dan: ["VP-249", 0x3a2c0c, "Lôi Âm Đan"],
  phu_thuy_thanhuyen: ["VP-250", 0x12283a, "Thanh Tuyền Phù"],
  phu_bang_huyenbang: ["VP-251", 0x1c2c3a, "Huyền Băng Phù"],
  phu_tho_nhambich: ["VP-252", 0x33281a, "Nham Bích Phù"],
  phu_phong_thanhphong: ["VP-253", 0x183024, "Thanh Phong Phù"],
  phu_am_uhon: ["VP-254", 0x24183a, "U Hồn Phù"],
  phu_thuy_thanhlien: ["VP-255", 0x10243a, "Thanh Liên Phù"],
  phu_bang_tuyetvuc: ["VP-256", 0x20303c, "Tuyết Vực Phù"],
  phu_am_doansinh: ["VP-257", 0x1c1230, "Đoạn Sinh Phù"],
};
for (const [id, [ma, , ten]] of Object.entries(DAN_PHU_3_TU_LAM))
  VAT_PHAM_TU_LAM[id] = {
    ma,
    ten,
    chu_thich:
      "24x24: GIỮ dáng riêng của hình đang dùng, thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối 1 px; bỏ quầng bán trong suốt sau hình",
  };

/**
 * Mã CHƯA được người dùng tick ở trang duyệt (`DUYET_DO_HOA.json`): bản tự làm CHỈ vào trang duyệt (`docs/art/tu-lam/<mã>/T.png`),
 * `buildAtlas` vẫn dùng hình nền `drawItemIcon` cho các id này (`docs/THIET_KE_DO_HOA_TU_LAM.md` mục 2). Người dùng tick xong thì XOÁ id khỏi đây ở MỘT PR riêng (atlas + `items/` đổi theo).
 * Hiện chờ tick: VP-308..313 (sáu kinh quyển đợt 11). VP-265..273 (9 kinh quyển đợt 8 + đợt 9 + đợt 10) được người dùng duyệt 25/12 (mục 102.2, #2840) và đã vào game. VP-001..236 duyệt 14/12 (mục 81), VP-237..264 duyệt 21/12 (mục 86, #2366; tiền lệ #2006) đều đã vào game. Đợt icon mới chưa tick thì thêm id vào đây (test `vat-pham-tu-lam.test.ts` canh bảng khớp danh sách CHỜ tick).
 */
const VAT_PHAM_CHO_TICK = new Set([
  "kinh_phong_lam_phuc",
  "kinh_han_tiem_phuc",
  "kinh_bang_tien_vu",
  "kinh_cuong_phong_vu",
  "kinh_han_thi_chuong",
  "kinh_phong_huyen_hao",
]);

/** Sách khâu chỉ: thân lấy từ hình đang dùng (bìa + dấu), thêm đường chỉ dọc sát gáy, bốn mũi chỉ ngắn nhú về phía gáy, và một hàng ruột giấy ló dưới đáy bìa. */
function sachTuLam(id) {
  const s = khoiTuHinhDangDung(id);
  const chi = 0xe8dcb8;
  for (let y = 5; y <= 19; y++) s.set(7, y, y % 2 ? chi : 0xb8a888);
  // mũi chỉ chỉ nhú 1 px về phía gáy, KHÔNG chạm mép ngoài (vắt ra tận mép thì đọc ra gáy lò xo của sổ tay)
  for (const y of [6, 10, 14, 18]) s.set(6, y, chi);
  for (let x = 8; x <= 18; x++) s.set(x, 20, x % 3 ? 0xd8ceb0 : 0xa89c7c);
  if (id === "kinh_bang_co_ngoc_cot") {
    // Băng Cơ Ngọc Cốt: dấu của hình đang dùng (hai nhánh chạy xuống rồi nhập thân) ở 24 px đọc ra CHỮ W / Y (B soi ở #2299). Bản tự làm xoá dấu đó
    // (cột 8..15, hàng 10..16), khắc một VIÊN NGỌC cắt giác đối xứng: hình thoi, vạch ngang giữa, ba đường giác; không chữ.
    const bia = 0x8ec8e6;
    const net = 0xe2f4ff;
    s.rect(8, 10, 8, 7, bia);
    ["...X...", "..XXX..", ".X.X.X.", "XXXXXXX", ".X.X.X.", "..XXX..", "...X..."].forEach(
      (row, r) => {
        for (let c = 0; c < 7; c++) if (row[c] === "X") s.set(9 + c, 10 + r, net);
      },
    );
  }
  return s;
}

/** Lưỡi kiếm chéo dưới-trái -> trên-phải (cùng hướng với icon đang dùng): mặt trên-trái `hi`, mặt dưới-phải `lo`, sống kiếm `spine`; `wide` nới bản lưỡi về phía trên-trái (px). */
function luoiKiemTuLam(s, hi, lo, spine, wide = 0) {
  quad(s, 8 - wide, 12.6 - wide, 17.4, 3.4, 20.6, 3.4, 10, 14.4, hi);
  quad(s, 10, 14.4, 20.6, 3.4, 20, 6.4, 11, 15.4, lo);
  s.line(10, 14, 19.6, 4.4, spine, 1);
}

/** Thẻ bùa RỘNG 13x13 vát góc ba tông (mép trái + trên sáng, mép phải + dưới tối), ĐẦU THẺ có dải ngang màu dây (cùng họ với lá phù giấy), treo dây có nút, dưới chân một hạt + chùm tua xoè: khung chung của các phù trang bị; hình trên thẻ (vùng x 8..16, y 9..16) do từng món tự vẽ. (Bản đầu là thẻ dọc hẹp 8x14: ở 24 px đọc ra đèn lồng / lọ đan / cuộn thư.) `tua = false` thì món tự vẽ thứ treo dưới chân. */
function theBuaTuLam(s, stone, cord, cordHi, tua = true) {
  s.line(12, 2, 12, 3, cord, 1);
  s.rect(11, 3, 3, 2, cord);
  s.set(11, 3, cordHi);
  s.rect(7, 5, 11, 13, stone);
  s.rect(6, 6, 13, 11, stone);
  s.rect(6, 6, 1, 10, shadeHex(stone, 1.35));
  s.rect(7, 5, 11, 1, shadeHex(stone, 1.35));
  s.rect(18, 7, 1, 10, shadeHex(stone, 0.68));
  s.rect(7, 17, 11, 1, shadeHex(stone, 0.68));
  s.rect(7, 6, 11, 2, cord);
  s.rect(7, 6, 11, 1, cordHi);
  if (!tua) return;
  s.rect(11, 18, 3, 1, cord);
  s.rect(10, 19, 5, 2, cord);
  s.set(10, 21, cord);
  s.set(12, 21, cord);
  s.set(14, 21, cord);
  s.set(11, 19, cordHi);
  s.set(13, 20, cordHi);
}

/** Thân áo + hai tay áo xoè ba tông (nửa phải tối), nếp gấp, cổ chữ Y + đai màu `trim`, nút đai `buckle`: khung chung của các pháp bào; hoa văn và gấu do từng món tự vẽ. */
function aoThanTuLam(s, robe, trim, buckle) {
  const lo = shadeHex(robe, 0.72);
  const lo2 = shadeHex(robe, 0.52);
  quad(s, 8, 4.6, 2.4, 12, 5.4, 15.6, 9.4, 10, robe);
  quad(s, 16, 4.6, 21.6, 12, 18.6, 15.6, 14.6, 10, lo);
  quad(s, 8, 4.6, 16, 4.6, 18, 19.4, 6, 19.4, robe);
  quad(s, 13, 5, 16, 4.6, 18, 19.4, 14, 19.4, lo);
  s.line(9, 14.6, 8.4, 19, lo, 1);
  s.line(15.4, 14.6, 16.2, 19, lo2, 1);
  s.set(8, 10, lo2);
  s.set(15, 10, lo2);
  s.line(8, 5, 4, 10.4, shadeHex(robe, 1.45), 1);
  s.line(9.6, 4.6, 12, 11, trim, 1.4);
  s.line(14.4, 4.6, 12, 11, trim, 1.4);
  s.rect(7, 12, 10, 2, trim);
  s.rect(7, 13, 10, 1, shadeHex(trim, 0.7));
  s.rect(11, 12, 2, 2, buckle);
}

/** Chắn kiếm thẳng + chuôi quấn dây + đầu chuôi tròn (khung chung của kiếm bộ Kim Đan trở lên; điểm nhấn riêng do từng món vẽ đè). */
function chuoiKiemTuLam(s, guard, guardHi, grip, wrap, pommel) {
  s.line(6.6, 12.4, 11.6, 17.4, guard, 2.2);
  s.set(9, 15, guardHi);
  s.line(7.4, 16.6, 4.6, 19.4, grip, 2.2);
  s.set(7, 17, wrap);
  s.set(5, 19, wrap);
  s.circle(3.6, 20.4, 1.3, pommel);
}

/** Hài nhìn nghiêng, mũi hướng phải (cùng dáng với icon đang dùng): ống + bàn ba tông (mặt sau ống và nửa dưới bàn tối), mũi tròn có đốm sáng, đế `sole`; miệng hài và hoa văn do từng món tự vẽ. */
function haiTuLam(s, main, sole) {
  const lo = shadeHex(main, 0.72);
  s.rect(8, 5, 6, 11, main);
  s.rect(12, 5, 2, 10, lo);
  s.rect(8, 5, 1, 10, shadeHex(main, 1.35));
  s.rect(8, 14, 10, 5, main);
  s.ellipse(18, 16.5, 2.6, 2.4, main);
  s.rect(8, 17, 12, 2, lo);
  s.set(17, 15, shadeHex(main, 1.5));
  s.set(18, 15, shadeHex(main, 1.5));
  s.rect(7, 19, 14, 1, sole);
}

/** Ngọc bội + pháp bảo đã có HÌNH RIÊNG từng món (B vẽ, #590 / M7.4): bản tự làm GIỮ dáng đó, chỉ thêm khối (mép trên-trái sáng, mép dưới-phải tối) + viền tối + bóng như mọi icon tự làm. */
const NGOC_PHAP_BAO_TU_LAM = {
  tho_nguyet_boi: 0x3a3626,
  mang_tinh_boi: 0x16240f,
  suong_linh_boi: 0x1c2e38,
  giao_chau_boi: 0x0c141c,
  han_tinh_boi: 0x1c3048,
  ho_than_an: 0x1a2634,
  hap_linh_chau: 0x1e1838,
  xich_diem_an: 0x3a0c0c,
  han_bang_an: 0x1c3048,
  dinh_tam_chung: 0x33260c,
  phong_hanh_boi: 0x16302a,
  // phù tiêu hao (#817): lá bùa giấy đã có hình hệ + chấm bậc đếm được: giữ nguyên, thêm khối + viền
  phu_hoa_dan: 0x3a2c12,
  phu_hoa_cuonghuyet: 0x3a2c12,
  phu_kim_phicham: 0x3a2c12,
  phu_kim_toagia: 0x3a2c12,
  phu_hoa_lieutiem: 0x3a2c12,
  phu_loi_loino: 0x3a2c12,
  phu_hoa_tammoi: 0x3a2c12,
  phu_moc_kimlan: 0x3a2c12,
  phu_tho_tocphong: 0x3a2c12,
  // bộ Thiên Lang: áo đã có dáng riêng (kiếm vẽ riêng ở nhánh `kiem_nanh_nguyet`)
  bao_huyet_nguyet: 0x2a0f0c,
  // nguyên liệu đã có dáng riêng (B vẽ từng món): giữ dáng, thêm khối + viền
  vay_mang: 0x3a0c0c,
  suong_mao: 0x1c2e38,
  quy_giap: 0x1a2116,
  doc_nang: 0x1e1030,
  giao_lan: 0x0c141c,
  han_lang_mao: 0x1c2a44,
  phong_nha_vu: 0x23262c,
  tuong_cot: 0x3a3226,
  doc_tuoc_nang: 0x16240f,
  thien_han_chau: 0x0e2248,
  bi_lang_hoang: 0x2a2018,
  nanh_nguyet: 0x23262c,
  cot_lang_vuong: 0x2a2a1c,
  hon_tinh_thien_lang: 0x12302c,
  manh_ao_liet_duong: 0x3a0c0c,
  manh_so_tran: 0x3a2c12,
};
// nguyên liệu + vật phẩm cốt truyện đợt 2: cũng giữ dáng (màu viền lấy từ bảng `NGUYEN_LIEU_2_TU_LAM`)
for (const [id, [, ink]] of MA_MOI_GIU_DANG) NGOC_PHAP_BAO_TU_LAM[id] = ink;
for (const [id, [, ink]] of Object.entries(DAN_PHU_3_TU_LAM)) NGOC_PHAP_BAO_TU_LAM[id] = ink;

/**
 * MẶT TỐI thêm cho món SÁNG MÀU bị nhạt trên ô túi thật (vòng tròn sáng sau icon; B soi ảnh thật ở #1868): điểm BÊN TRONG thân (không phải mép) rơi vào vùng này
 * tối đi một nấc, cho món có khối và tách khỏi nền sáng. Trăng khuyết: bụng trăng (nửa dưới); khiên: nửa phải (sáng từ trên-trái).
 */
const MAT_TOI_TU_LAM = {
  tho_nguyet_boi: (x, y) => y >= 12,
  ho_than_an: (x, y) => x >= 12 || y >= 15,
};

/**
 * Dựng thân đặc từ icon đang dùng: bỏ bóng đổ và mọi điểm bán trong suốt (quầng, vòng linh khí), bỏ hai hàng / cột sát mép (chừa chỗ cho viền),
 * rồi tạo khối: điểm thân có láng giềng TRÊN hoặc TRÁI trống thì sáng lên, có láng giềng DƯỚI hoặc PHẢI trống thì tối đi (sáng từ trên-trái).
 */
function khoiTuHinhDangDung(id) {
  const cu = drawItemIcon(id);
  const toi = MAT_TOI_TU_LAM[id];
  const s = new Surface(24, 24);
  const body = (x, y) => x >= 2 && y >= 2 && x <= 21 && y <= 21 && cu.data[cu.idx(x, y) + 3] >= 200;
  for (let y = 2; y <= 21; y++)
    for (let x = 2; x <= 21; x++) {
      if (!body(x, y)) continue;
      const i = cu.idx(x, y);
      const hex = (cu.data[i] << 16) | (cu.data[i + 1] << 8) | cu.data[i + 2];
      const lit = !body(x, y - 1) || !body(x - 1, y);
      const dark = !body(x, y + 1) || !body(x + 1, y);
      s.set(
        x,
        y,
        dark
          ? shadeHex(hex, 0.62)
          : lit
            ? shadeHex(hex, 1.4)
            : toi?.(x, y)
              ? shadeHex(hex, 0.78)
              : hex,
      );
    }
  return s;
}

/** Khối cầu bốn tông sáng từ trên-trái (cùng công thức với viên Hồi Huyết Đan mẫu VP-001): lượng tử hoá, không chuyển màu mịn. `tones` = [tối nhất, tối, chính, sáng]. */
function cauTuLam(s, cx, cy, r, tones) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = (x - cx) / r;
      const dy = (y - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      const l = -dx * 0.5 - dy * 0.62 + Math.sqrt(1 - d2) * 0.6;
      s.set(x, y, tones[l > 0.82 ? 3 : l > 0.5 ? 2 : l > 0.12 ? 1 : 0]);
    }
}

/** Dấu BẬC của đan hồi phục (đếm được bằng hình, không chỉ màu): bậc 2 (Đại) = vòng vàng bao quanh; bậc 3 (Thượng) = vòng vàng nạm bốn hạt sáng ở bốn góc chéo. */
function vongBacDanTuLam(s, tier) {
  if (tier < 2) return;
  s.ring(11.5, 12, 9.6, 1.1, 0xd9a520);
  for (const [x, y] of [
    [5, 5],
    [6, 4],
    [4, 6],
  ])
    s.set(x, y, 0xffe08a);
  if (tier < 3) return;
  for (const [x, y] of [
    [5, 5],
    [17, 5],
    [5, 18],
    [17, 18],
  ])
    s.rect(x, y, 2, 2, 0xfff3b0);
}

/**
 * Bốn lá phù tiêu hao VỐN trùng hình từng đôi ở bản đang dùng (cùng hệ, cùng bậc): A quyết (06/12) vẽ KHÁC nhau theo TÊN, giữ màu hệ ở dải đầu + khung giấy + chấm bậc.
 * Xoá hình hệ chung ở giữa lá bùa rồi vẽ biểu tượng riêng (không chữ): Hỏa Đạn = cầu lửa có vệt đuôi; Cuồng Huyết = giọt huyết bốc lửa (đậm hơn Hỏa Đạn);
 * Phi Châm = ba mũi kim bay xiên; Toái Giáp = tấm giáp nứt vỡ (tối hơn Phi Châm).
 */
/**
 * PHÙ TĂNG SÁT THƯƠNG HỆ đợt 2 / 3 (#2027): tám lá chung MỘT hình nền (lá phù ngọn lửa mặc định) nên trong túi không phân biệt được.
 * Bản tự làm: dải đầu phù + tua nhuộm theo HỆ, dấu giữa lá vẽ theo TÊN phù; lá bậc cao (đợt 3) thêm một vạch kim dưới dải đầu. id -> [màu dải, màu tua, bậc cao].
 */
const PHU_HE_3_TU_LAM = {
  phu_thuy_thanhuyen: [0x2f6fc0, 0x1f4b8f, false],
  phu_bang_huyenbang: [0x6ab4dc, 0x3f7fa8, false],
  phu_tho_nhambich: [0x8a6a3a, 0x5e4622, false],
  phu_phong_thanhphong: [0x3a9a70, 0x226a4a, false],
  phu_am_uhon: [0x5a3496, 0x3a1f66, false],
  phu_thuy_thanhlien: [0x2f6fc0, 0x1f4b8f, true],
  phu_bang_tuyetvuc: [0x6ab4dc, 0x3f7fa8, true],
  phu_am_doansinh: [0x5a3496, 0x3a1f66, true],
};
function vePhuHe3TuLam(s, id) {
  const paper = 0xf0dfa0;
  const [band, tua, cao] = PHU_HE_3_TU_LAM[id];
  // dải đầu phù (hàng 2..4) theo hệ: hàng trên sáng, hàng dưới tối; xoá ngọn lửa mặc định giữa lá
  s.rect(5, 2, 14, 1, shadeHex(band, 1.3));
  s.rect(5, 3, 14, 1, band);
  s.rect(5, 4, 14, 1, shadeHex(band, 0.72));
  s.rect(6, 6, 12, 15, paper);
  if (cao) s.rect(6, 6, 12, 1, 0xd9a82a);
  for (const x of [7, 8, 15, 16])
    for (const y of [22, 23]) if (s.data[s.idx(x, y) + 3] >= 200) s.set(x, y, tua);
  if (id === "phu_thuy_thanhuyen") {
    // Thanh Tuyền: giọt nước trong + hai gợn sóng dưới đáy
    s.tri(12, 7.6, 9, 13, 15, 13, 0x2f7fd0);
    s.circle(12, 13.6, 3.4, 0x2f7fd0);
    s.circle(12.6, 14.2, 1.8, 0x1f5aa8);
    s.set(10, 12, 0xd6ecff);
    s.set(10, 13, 0xd6ecff);
    s.set(11, 11, 0xffffff);
    for (const x of [7, 8, 11, 12, 15, 16]) s.set(x, 19, 0x5aa0e0);
    for (const x of [9, 10, 13, 14]) s.set(x, 20, 0x5aa0e0);
  } else if (id === "phu_thuy_thanhlien") {
    // Thanh Liên: sen xanh nở trên mặt nước, vẽ theo lưới điểm (cột 6..17, hàng 8..18): cánh giữa nhọn cao (X, gân sáng L), hai cánh trong (d), hai cánh ngoài xoè (o), nhuỵ vàng (Y)
    const sen = [
      "......X.....",
      ".....XLX....",
      ".d...XLX...d",
      ".dd..XXX..dd",
      "o.dd.XXX.dd.",
      "oo.ddXXXdd.o",
      ".ooddXYXddoo",
      "..oodYYYdoo.",
      "...oodddoo..",
      "....ooooo...",
      ".....ooo....",
    ];
    const mauSen = { X: 0x4a9cec, L: 0xd6ecff, d: 0x2a68b8, o: 0x1f4f98, Y: 0xffe27a };
    sen.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) if (row[c] !== ".") s.set(6 + c, 8 + r, mauSen[row[c]]);
    });
    s.set(17, 12, 0x1f4f98);
    s.set(17, 13, 0x1f4f98);
    for (const x of [6, 7, 8, 15, 16, 17]) s.set(x, 20, 0x5aa0e0);
  } else if (id === "phu_bang_huyenbang") {
    // Huyền Băng: khối băng lục lăng dựng đứng, mặt trái sáng, mặt phải tối, một vệt phản quang
    s.tri(12, 8, 8, 11, 16, 11, 0x8ecbe8);
    s.rect(8, 11, 9, 5, 0x8ecbe8);
    s.tri(12, 19.4, 8, 16, 16, 16, 0x8ecbe8);
    s.rect(12, 11, 5, 5, 0x5a9cc4);
    s.tri(12, 19.4, 12, 16, 16, 16, 0x5a9cc4);
    s.tri(12, 8, 12, 11, 16, 11, 0xbfe6f8);
    s.line(9.6, 12, 9.6, 15, 0xffffff, 1);
    s.set(10, 10, 0xffffff);
  } else if (id === "phu_bang_tuyetvuc") {
    // Tuyết Vực: hoa tuyết sáu cánh, tâm trắng, đầu cánh có chấm băng
    s.line(12, 8.4, 12, 19, 0x4a98cc, 1);
    s.line(7.6, 11, 16.4, 16.4, 0x4a98cc, 1);
    s.line(16.4, 11, 7.6, 16.4, 0x4a98cc, 1);
    for (const [x, y] of [
      [12, 8],
      [12, 19],
      [7, 11],
      [16, 11],
      [7, 16],
      [16, 16],
    ])
      s.set(x, y, 0x2a6a9c);
    for (const [x, y] of [
      [11, 10],
      [13, 10],
      [11, 17],
      [13, 17],
    ])
      s.set(x, y, 0x8ecbe8);
    s.rect(11, 13, 3, 2, 0xffffff);
  } else if (id === "phu_tho_nhambich") {
    // Nham Bích: vách đá xếp ba hàng khối so le, mép trên sáng, khe tối
    s.rect(7, 9, 11, 10, 0x4a3618);
    for (const [x, y, w] of [
      [7, 9, 5],
      [13, 9, 5],
      [7, 13, 3],
      [11, 13, 4],
      [16, 13, 2],
      [7, 16, 6],
      [14, 16, 4],
    ]) {
      s.rect(x, y, w, 3, 0xa8854a);
      s.rect(x, y, w, 1, 0xd0b070);
      if (y < 16) s.rect(x, y + 2, w, 1, 0x86683a);
    }
  } else if (id === "phu_phong_thanhphong") {
    // Thanh Phong: hai luồng gió cuộn (móc câu) xếp chồng, đầu cuộn sáng
    for (const [oy, c] of [
      [0, 0x3aa878],
      [6, 0x2a8a60],
    ]) {
      for (const x of [7, 8, 9, 10, 11, 12, 13, 14]) s.set(x, 12 + oy, c);
      s.set(15, 11 + oy, c);
      s.set(16, 10 + oy, c);
      s.set(16, 9 + oy, c);
      s.set(15, 8 + oy, c);
      s.set(14, 8 + oy, c);
      s.set(13, 9 + oy, c);
      s.set(14, 10 + oy, 0xc8f2dc);
    }
    for (const x of [9, 10, 11, 12]) s.set(x, 15, 0x7ad0a8);
  } else if (id === "phu_am_uhon") {
    // U Hồn: bóng hồn tím đầu tròn, đuôi khói vắt sang phải-dưới, hai hốc mắt sáng
    s.circle(11.4, 11.4, 3.6, 0x6a3aa8);
    s.tri(8, 12, 15, 12, 15.6, 19.4, 0x6a3aa8);
    s.tri(9, 13, 12, 13, 9.6, 17, 0x6a3aa8);
    s.set(16, 19, 0x9a70d0);
    s.set(10, 11, 0xf0e6ff);
    s.set(13, 11, 0xf0e6ff);
    s.set(9, 9, 0x9a70d0);
    s.set(10, 9, 0x9a70d0);
  } else {
    // Đoạn Sinh: lưỡi liềm tím đen, một vệt chém đỏ cắt ngang
    s.circle(11.6, 13, 5.2, 0x3a1c5a);
    s.circle(13.8, 11.6, 4.4, paper);
    s.set(8, 10, 0x8a5ac0);
    s.set(7, 12, 0x8a5ac0);
    s.set(7, 13, 0x8a5ac0);
    s.line(9, 19, 17, 10.4, 0xa01838, 1);
    s.set(17, 10, 0xff6a78);
  }
}

function veBieuTuongPhuTuLam(s, id) {
  const paper = 0xf0dfa0;
  if (PHU_HE_3_TU_LAM[id]) return vePhuHe3TuLam(s, id);
  if (id === "tai_tao_dan" || id === "nap_linh_dan") {
    // đan hồi bậc trên của cặp (Tái Tạo > Hoàn Hồn, Nạp Linh > Tụ Linh): thêm ĐAI KIM ngang thân viên đan để hai viên cùng màu không trùng hình
    for (let x = 3; x <= 20; x++)
      for (const [y, c] of [
        [12, 0xffe27a],
        [13, 0xb8780a],
      ])
        if (
          s.data[s.idx(x, y) + 3] >= 200 &&
          s.data[s.idx(x - 1, y) + 3] >= 200 &&
          s.data[s.idx(x + 1, y) + 3] >= 200
        )
          s.set(x, y, c);
    return;
  }
  if (id === "loi_am_dan") {
    // Lôi Âm Đan: tia sét ĐẶC (hai tam giác so le, đầu trên rộng, mũi dưới nhọn) trắng vàng trên thân viên đan; không vẽ nét gấp khúc mảnh (đọc ra chữ Z)
    s.tri(14.6, 6.6, 9.6, 12.4, 13, 12.4, 0xfffbe0);
    s.tri(11, 11, 14.6, 11, 9.8, 17.6, 0xfffbe0);
    s.set(10, 17, 0xffffff);
    return;
  }
  if (id === "phu_hoa_dan") {
    s.rect(6, 5, 12, 13, paper);
    // ba vệt đuôi chéo từ dưới-trái lên cầu lửa ở trên-phải
    s.line(7, 16, 12, 11, 0xd9532a, 1.6);
    s.line(7, 12, 10, 9, 0xe8962a, 1);
    s.line(11, 16, 14, 13, 0xe8962a, 1);
    s.circle(13.6, 8.6, 2.8, 0xe8742a);
    s.circle(13.6, 8.6, 1.4, 0xffe27a);
    s.set(15, 7, 0xffffff);
  } else if (id === "phu_hoa_cuonghuyet") {
    s.rect(6, 5, 12, 13, paper);
    // giọt huyết đỏ sẫm, hai lưỡi lửa cam bốc hai bên vai giọt
    s.tri(12, 5.6, 8.8, 12, 15.2, 12, 0xa01818);
    s.circle(12, 12.4, 3.4, 0xa01818);
    s.circle(12.6, 13, 2, 0x7a1010);
    s.set(10, 11, 0xff9a8a);
    s.set(10, 12, 0xff9a8a);
    for (const [x, y] of [
      [8, 9],
      [7, 8],
      [7, 7],
      [8, 6],
      [16, 9],
      [17, 8],
      [17, 7],
      [16, 6],
    ])
      s.set(x, y, 0xe8742a);
  } else if (id === "phu_kim_phicham") {
    s.rect(6, 5, 12, 13, paper);
    // ba mũi kim song song bay xiên lên phải: thân thép, mũi nhọn sẫm, đuôi sáng
    for (const k of [0, 1, 2]) {
      const x = 7 + k * 3;
      s.line(x, 15.4, x + 4, 6.6, 0x7a8094, 1);
      s.set(x + 4, 6, 0x3a4050);
      s.set(x + 4, 7, 0x3a4050);
      s.set(x, 16, 0xc8cede);
    }
  } else if (id === "phu_kim_toagia") {
    s.rect(6, 5, 12, 13, paper);
    // tấm giáp thép sẫm vai vuông đáy vát, vết nứt gấp khúc xẻ đôi, một mảnh vỡ văng ra góc dưới-phải
    s.rect(7, 6, 9, 7, 0x565c6e);
    s.tri(7, 13, 16, 13, 11.5, 16.6, 0x565c6e);
    s.rect(7, 6, 9, 1, 0x8a90a4);
    s.set(8, 8, 0xc8cede);
    s.set(14, 8, 0xc8cede);
    for (const [x, y] of [
      [12, 6],
      [11, 7],
      [11, 8],
      [12, 9],
      [13, 10],
      [12, 11],
      [11, 12],
      [11, 13],
      [12, 14],
      [12, 15],
    ])
      s.set(x, y, paper);
    s.rect(16, 14, 2, 2, 0x565c6e);
    s.set(16, 14, 0x8a90a4);
  }
}

/** Icon vật phẩm tự làm (id lạ thì trả về bản đang dùng để tờ so sánh không vỡ). */
function drawItemIconTuLam(id) {
  if (!VAT_PHAM_TU_LAM[id]) return drawItemIcon(id);
  let s = new Surface(24, 24);
  let ink;
  if (NGOC_PHAP_BAO_TU_LAM[id]) {
    ink = NGOC_PHAP_BAO_TU_LAM[id];
    s = khoiTuHinhDangDung(id);
    veBieuTuongPhuTuLam(s, id);
    if (id === "phu_cot_long") {
      // Bùa khắc trên đốt long huyết: hình đang dùng khắc một nét dọc + hai nét xiên, ở 24 px đọc ra CHỮ CÁI (R / K). Bản tự làm xoá nét đó,
      // khắc một ĐƯỜNG RỒNG LƯỢN (mỗi hàng một điểm, uốn trái-phải sáu hàng một nhịp), đầu rồng sáng ở trên: nét trừu tượng, không chữ.
      for (let y = 7; y <= 18; y++)
        for (let x = 9; x <= 15; x++) {
          const i = s.idx(x, y);
          const hex = (s.data[i] << 16) | (s.data[i + 1] << 8) | s.data[i + 2];
          if (s.data[i + 3] === 255 && (hex === 0xdc848b || hex === 0xf2d6c8 || hex === 0xd27780))
            s.set(x, y, 0xb04a5a);
        }
      for (let y = 7; y <= 18; y++) s.set(11 + [0, 1, 2, 1, 0, -1][(y - 7) % 6], y, 0xf2d6c8);
      s.set(11, 7, 0xffffff);
    }
    if (id === "huyet_anh_ngoa") {
      // Hài thêu chỉ đỏ: hình đang dùng có một nét ngang ở cổ hài + một nét dọc bên dưới, đọc ra CHỮ T. Bản tự làm giữ nét ngang (nẹp cổ hài), thay nét dọc bằng
      // MŨI CHỈ gấp khúc; thêm lại "vệt bóng chạy theo sau" bằng ba vệt ĐẶC sau gót (bản đang dùng vẽ vệt bán trong suốt, bị bỏ cùng quầng mờ).
      for (let y = 9; y <= 13; y++) s.set(11, y, 0xa83a48);
      for (let y = 9; y <= 13; y++) s.set(y % 2 ? 10 : 12, y, 0xff6a78);
      s.rect(3, 9, 3, 1, 0x68242d);
      s.rect(2, 13, 4, 1, 0x68242d);
      s.rect(3, 17, 2, 1, 0x68242d);
    }
    if (id === "tan_anh_phach") {
      // Tàn Ảnh Phách: hình đang dùng có hai TÀN ẢNH bán trong suốt lệch lên trái (bị bỏ cùng quầng mờ nên bản đầu chỉ còn một hạt tròn, mất ý "ảnh dư": B soi ở #1884).
      // Vẽ lại hai tàn ảnh bằng hai đĩa ĐẶC tối dần về phía xa (cùng tâm + bán kính với hình đang dùng), nằm SAU hạt phách.
      const g = new Surface(24, 24);
      // đĩa gần có vành tối (màu viền) ở chỗ đè lên đĩa xa, hạt phách có sẵn vành xám của hình đang dùng: đọc ra ba hình tròn chồng nhau, không phải một viên thuốc dài
      g.circle(7.4, 8.4, 4.6, 0x5f6a7e);
      g.circle(9.4, 10.4, 6.2, 0x2f3236);
      g.circle(9.4, 10.4, 5.4, 0x8590a4);
      g.blit(s, 0, 0);
      s = g;
    }
    if (id === "manh_tan_bia_kiem_trach") {
      // Mảnh tàn bia Đoạn Thiên: cùng họ "phiến bia xám có vạch ngang" với Mảnh bia vực sâu (B soi ở #1884) -> thêm VẾT KIẾM CHÉM chéo cắt qua bốn dòng khắc
      // (vệt sáng từ trên-phải xuống dưới-trái, mép dưới vệt tối): bia của bãi kiếm, đọc khác hẳn bia rêu.
      for (let i = 0; i <= 7; i++) {
        s.set(16 - i, 10 + i, 0xe4ecf4);
        s.set(16 - i, 11 + i, 0x4a525c);
      }
    }
    if (id === "am_binh_lenh") {
      // Thẻ lệnh âm binh: hình đang dùng khắc ba nét (hai ngang một dọc) cho chữ "lệnh" đã mòn, ở 24 px đọc ra một CHỮ HÁN (quy tắc: không chữ Hán trên hình).
      // Bản tự làm xoá ba nét đó, khắc NGỌN GIÁO dựng (mũi tam giác + cán thẳng): binh khí của đạo quân chết trận.
      s.rect(10, 10, 5, 8, 0x7aaab0);
      // mũi giáo TAM GIÁC ba hàng (1 - 3 - 5 điểm, đáy phẳng) + cán 6 hàng: đọc ra mũi giáo / mũi tên chĩa lên.
      // (Hai bản thử trước: mũi hình thoi nhỏ đọc ra cây thập tự, mũi hình thoi to có tâm tối đọc ra bông hoa.)
      for (let r = 0; r <= 2; r++) for (let x = 12 - r; x <= 12 + r; x++) s.set(x, 9 + r, 0x3a5a56);
      for (let y = 12; y <= 17; y++) s.set(12, y, 0x3a5a56);
    }
  } else if (id === "kiem_nanh_nguyet") {
    ink = 0x1a2230;
    // đao cong nanh trăng: LƯỠI MẢNH (2-3 px) cong như vành trăng non từ chắn tay (dưới-trái) lên mũi (trên-phải), sống ngoài sáng, bụng trong tối;
    // CHẮN TAY vàng vắt ngang gốc lưỡi, chuôi sẫm quấn vàng, núm chuôi vàng. (Bản đầu giữ dáng hình đang dùng + viền: lưỡi dày phình giữa, B soi đọc ra lông vũ / con cá.)
    const cong = (u) => [
      (1 - u) * (1 - u) * 7.6 + 2 * u * (1 - u) * 9 + u * u * 19.6,
      (1 - u) * (1 - u) * 16.4 + 2 * u * (1 - u) * 7.5 + u * u * 4.4,
    ];
    for (let k = 0; k < 24; k++) {
      const [x0, y0] = cong(k / 24);
      const [x1, y1] = cong((k + 1) / 24);
      s.line(x0 + 0.5, y0 + 0.6, x1 + 0.5, y1 + 0.6, 0x8a96aa, k < 16 ? 2.2 : 1.2);
    }
    for (let k = 0; k < 24; k++) {
      const [x0, y0] = cong(k / 24);
      const [x1, y1] = cong((k + 1) / 24);
      s.line(x0, y0, x1, y1, k < 20 ? 0xdfe6f2 : 0xffffff, k < 14 ? 1.8 : 1);
    }
    s.line(4.6, 14.4, 9.6, 18.6, 0xe8c25a, 1.8);
    s.set(5, 14, 0xfff3b0);
    s.line(6.2, 18, 3.8, 20.4, 0x3a4658, 2.2);
    s.set(5, 19, 0xe8c25a);
    s.rect(2, 20, 2, 2, 0xe8c25a);
    s.set(2, 20, 0xfff3b0);
  } else if (id === "phu_hon_thien_lang") {
    ink = 0x12302c;
    const face = 0xeaf6f2;
    const eye = 0x1f4a44;
    // bùa cài mảnh hồn tinh Thiên Lang: thẻ lục ngọc dải đỏ; MẶT SÓI trắng nhìn thẳng (hai tai nhọn dựng, má rộng, mõm thu nhỏ), mắt xếch + mũi sẫm;
    // dưới chân KHÔNG tua dây mà treo MẢNH HỒN TINH hình thoi xanh trắng
    theBuaTuLam(s, 0x7fb8aa, 0xb3261e, 0xe0584a, false);
    // (bản đầu tai dựng sát nhau + mõm ngắn: B soi đọc ra mèo / cáo) tai HẠ ra hai bên, lông má chĩa ngang, MÕM DÀI thu nhọn 5 - 3 - 1, mũi ở chót mõm
    s.rect(9, 11, 7, 3, face);
    s.rect(10, 14, 5, 1, face);
    s.rect(11, 15, 3, 1, face);
    for (const d of [-1, 1]) {
      s.set(12 + d * 4, 9, face);
      s.rect(12 + d * 4 - (d < 0 ? 0 : 1), 10, 2, 1, face);
      s.set(12 + d * 4, 13, face);
      s.set(12 + d * 2, 12, eye);
      s.set(12 + d, 13, eye);
    }
    s.set(12, 16, eye);
    s.set(15, 13, 0xc4dcd6);
    s.set(14, 14, 0xc4dcd6);
    s.set(13, 15, 0xc4dcd6);
    s.rect(11, 18, 3, 1, 0xb3261e);
    s.set(12, 19, 0x9fd8c8);
    s.rect(11, 20, 3, 1, 0x9fd8c8);
    s.set(12, 20, 0xffffff);
    s.set(12, 21, 0x5fa898);
  } else if (KINH_QUYEN_TU_LAM[id] || KINH_QUYEN_2_TU_LAM[id]) {
    ink = KINH_QUYEN_INK;
    s = sachTuLam(id);
  } else if (id === "long_tho") {
    ink = 0x3a3226;
    // chùm lông thỏ: ba lớp bông chồng nhau (bụng chùm tối, đỉnh trắng), ba NGỌN LÔNG vểnh lên, vài nét lông ngắn
    s.ellipse(12, 13.4, 7, 5, 0xcfc4ac);
    s.ellipse(11.4, 12.4, 6.6, 4.6, 0xf4efe2);
    s.ellipse(10, 10.8, 4.2, 3, 0xffffff);
    s.tri(7, 9, 9.4, 4.6, 11, 9, 0xffffff);
    s.tri(11.6, 9, 14.6, 4.4, 15.4, 10, 0xf4efe2);
    s.tri(15.6, 11, 19.6, 7.6, 18.4, 13, 0xf4efe2);
    for (const [x, y] of [
      [8, 14],
      [11, 15],
      [14, 13],
      [15, 16],
      [13, 10],
    ]) {
      s.set(x, y, 0xcfc4ac);
      s.set(x + 1, y + 1, 0xcfc4ac);
    }
    // đáy chùm tối nhất + vệt kem nhạt chuyển tông ở vai chùm
    for (let x = 9; x <= 15; x++) s.set(x, 18, 0xb0a488);
    for (const [x, y] of [
      [14, 9],
      [15, 10],
      [16, 12],
      [17, 13],
    ])
      s.set(x, y, 0xe4dcc8);
  } else if (id === "nanh_soi") {
    ink = 0x2a2018;
    const fang = 0xf6f0e2;
    const lo = 0xcfc4ac;
    // nanh cong ba khúc thu nhọn dần (gốc trên-trái, mũi dưới-phải), mặt trong (phải) tối, sống ngoài sáng; gốc nanh nâu còn chân răng
    quad(s, 5.6, 6, 11.6, 4.6, 13, 10, 7.4, 11, fang);
    quad(s, 7.4, 11, 13, 10, 15.6, 14.6, 11.4, 15.6, fang);
    s.tri(11.4, 15.6, 15.6, 14.6, 18.4, 20, fang);
    s.line(11.6, 6, 13, 10, lo, 1);
    s.line(13, 10, 15.4, 14.4, lo, 1);
    s.line(15.4, 14.4, 17.6, 19, lo, 1);
    s.line(6.4, 7, 8, 11, 0xffffff, 1);
    s.line(8, 11, 11.6, 15, 0xffffff, 1);
    quad(s, 4.6, 4, 11.4, 2.6, 12, 5, 5.4, 6.6, 0x8a6a4a);
    s.line(5, 4.4, 11, 3, 0xb08a60, 1);
    s.set(11, 4, 0x5e4630);
  } else if (id === "da_ho") {
    ink = 0x1f1810;
    const hide = 0xd8a63a;
    const lo = 0xa87a26;
    const stripe = 0x241e20;
    // tấm da hổ căng phơi: thân rộng + đầu nhú có hai tai + bốn chân choãi + đuôi; nửa phải tối; vằn đen NGẮN từ hai mép vào, hai bên SO LE nhau
    // (bản thử đầu vằn hai bên thẳng hàng chừa sống lưng: đọc ra một chữ / bộ xương)
    s.rect(7, 5, 10, 14, hide);
    s.rect(10, 3, 4, 2, hide);
    s.set(9, 3, hide);
    s.set(14, 3, lo);
    s.rect(4, 6, 3, 3, hide);
    s.rect(17, 6, 3, 3, lo);
    s.rect(4, 15, 3, 4, hide);
    s.rect(17, 15, 3, 4, lo);
    s.rect(11, 19, 2, 2, hide);
    s.rect(14, 5, 3, 14, lo);
    s.rect(7, 5, 1, 14, 0xf0c460);
    s.rect(10, 3, 4, 1, 0xf0c460);
    s.rect(4, 6, 3, 1, 0xf0c460);
    for (const y of [7, 10, 13, 16]) {
      s.rect(7, y, 3, 1, stripe);
      s.set(7, y + 1, stripe);
      s.rect(14, y + 1, 3, 1, stripe);
      s.set(16, y + 2, stripe);
    }
    s.set(5, 8, stripe);
    s.set(18, 7, stripe);
    s.set(5, 17, stripe);
    s.set(18, 16, stripe);
    s.set(12, 20, stripe);
    // mép dưới thân + chân sau tối nhất
    s.rect(8, 18, 9, 1, 0x86601c);
    s.rect(17, 18, 3, 1, 0x86601c);
  } else if (id === "hoi_huyet_dan") {
    ink = 0x3a0f0d;
    // khối cầu: tông theo hướng sáng trên-trái, tính từng điểm rồi lượng tử hoá thành bốn tông (không chuyển màu mịn: giữ nét pixel)
    const cx = 11.5;
    const cy = 11.5;
    const r = 8;
    const tones = [0x7a1a17, 0xb02a25, 0xd9433b, 0xf0736a];
    for (let y = 2; y <= 21; y++)
      for (let x = 2; x <= 21; x++) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const l = -dx * 0.5 - dy * 0.62 + nz * 0.6;
        s.set(x, y, tones[l > 0.82 ? 3 : l > 0.5 ? 2 : l > 0.12 ? 1 : 0]);
      }
    // vành hắt sáng dưới-phải (ánh sáng dội từ nền): một cung mảnh sát mép
    for (const [x, y] of [
      [15, 18],
      [16, 17],
      [17, 16],
      [18, 15],
    ])
      s.set(x, y, 0xc24a3a);
    // vân đan: một cung khắc nổi LỆCH về dưới-phải, từ đáy vòng lên sườn phải (nét sáng + bóng nét ngay dưới; cung cân giữa đọc thành miệng cười); KHÔNG thêm chấm phía trên (cung + chấm đọc thành mặt cười) và không khép thành hình giống chữ số
    const arc = [
      [10, 16],
      [11, 16],
      [12, 16],
      [13, 16],
      [14, 15],
      [15, 14],
      [16, 13],
      [16, 12],
      [16, 11],
      [16, 10],
    ];
    for (const [x, y] of arc) s.set(x, y + 1, 0x7a1a17);
    for (const [x, y] of arc) s.set(x, y, 0xffb3a6);
    // đốm sáng
    s.rect(7, 6, 2, 2, 0xffffff);
    s.set(9, 6, 0xffd9d2);
    s.set(7, 8, 0xffd9d2);
  } else if (id === "lang_nha_kiem") {
    ink = 0x2a2018;
    const wood = 0xd8c9a8;
    const fang = 0xf6f0e2;
    // lưỡi kiếm chéo dưới-trái -> trên-phải: nửa trên-trái sáng, nửa dưới-phải tối, sống kiếm sẫm ở giữa
    quad(s, 8, 12.6, 17.4, 3.4, 20.6, 3.4, 10, 14.4, shadeHex(wood, 1.5));
    quad(s, 10, 14.4, 20.6, 3.4, 20, 6.4, 11, 15.4, shadeHex(wood, 0.8));
    s.line(10, 14, 19.6, 4.4, shadeHex(wood, 0.5), 1);
    s.set(20, 4, 0xffffff);
    s.set(21, 3, 0xffffff);
    // ba mảnh nanh khảm dọc lưỡi (đốm ngà)
    for (const [x, y] of [
      [12, 11],
      [14, 9],
      [16, 7],
    ])
      s.set(x, y, fang);
    // chắn kiếm: hai nanh ngà chĩa ra hai bên, lõi đồng ở giữa
    s.tri(5, 10.4, 8.4, 12.4, 7.2, 13.6, fang);
    s.tri(13.6, 19, 11.6, 15.6, 10.4, 16.8, fang);
    s.set(5, 10, shadeHex(fang, 0.8));
    s.set(13, 19, shadeHex(fang, 0.8));
    s.line(7.6, 13.4, 10.6, 16.4, 0xb8862e, 2);
    s.set(9, 15, 0xf0d070);
    // chuôi quấn dây + đầu chuôi nanh
    s.line(7.4, 16.6, 4.6, 19.4, 0x7a5a3a, 2.2);
    s.set(7, 17, 0x3e2c1c);
    s.set(5, 19, 0x3e2c1c);
    s.set(6, 17, 0xa07a50);
    s.circle(3.6, 20.4, 1.3, fang);
  } else if (id === "lang_nha_phu") {
    ink = 0x26211c;
    const stone = 0x9c9585;
    const rune = 0x9fd0ea;
    const fang = 0xf6f0e2;
    // thẻ đá dải đỏ; HAI NANH SÓI ngà to trên mặt thẻ (mũi chĩa xuống, hơi choãi ra), giữa là linh văn lam (trục dọc + hai chấm: nét trừu tượng, không chữ)
    theBuaTuLam(s, stone, 0xb3261e, 0xe0584a);
    for (const d of [-1, 1]) {
      // nanh cong: gốc dày 2 px ở trên, thu về mũi nhọn 1 px lệch ra ngoài
      s.rect(12 + d * 3 - (d < 0 ? 1 : 0), 9, 2, 3, fang);
      s.rect(12 + d * 4, 12, 1, 3, fang);
      s.set(12 + d * 3, 12, fang);
      s.set(12 + d * 4, 15, shadeHex(fang, 0.78));
      s.set(12 + d * 5, 16, shadeHex(fang, 0.78));
    }
    s.line(12, 9.6, 12, 16, rune, 1);
    s.set(11, 14, rune);
    s.set(13, 14, rune);
    s.set(12, 11, 0xffffff);
  } else if (id === "hac_ho_kiem") {
    ink = 0x15110e;
    const amber = 0xe8a838;
    // lưỡi thép đen bản rộng, mép trên viền hổ phách (sát khí), mũi sáng
    luoiKiemTuLam(s, 0x8a7c6c, 0x453b32, 0x2b221b, 0.8);
    s.line(7.4, 11.6, 16.6, 3.6, amber, 1);
    s.set(20, 4, 0xffe9b0);
    s.set(21, 3, 0xffe9b0);
    // chắn kiếm: thanh sắt thẳng, hai đầu bịt hổ phách
    s.line(6.6, 12.4, 11.6, 17.4, 0x7a6c5c, 2.2);
    s.set(9, 15, 0xb0a290);
    s.rect(5, 11, 2, 2, amber);
    s.rect(12, 17, 2, 2, amber);
    // chuôi bọc da Hắc Hổ: nền vàng da hổ, ba vằn đen; đầu chuôi sắt có đinh hổ phách
    s.line(7.4, 16.6, 4.6, 19.4, 0xc99636, 2.2);
    s.set(7, 17, 0x1c1612);
    s.set(6, 18, 0x1c1612);
    s.set(5, 19, 0x1c1612);
    s.set(6, 17, 0xf0c060);
    s.circle(3.6, 20.4, 1.3, 0x3a3028);
    s.set(3, 20, amber);
  } else if (id === "xich_mang_kiem") {
    ink = 0x3a0c0c;
    const gold = 0xffd34d;
    // lưỡi đỏ than hồng: mặt sáng cam đỏ, mặt tối đỏ sẫm, vảy mãng sẫm so le dọc mặt tối, mũi rực
    luoiKiemTuLam(s, 0xff8a5a, 0xc0342a, 0x781818);
    for (const [x, y] of [
      [12, 13],
      [14, 11],
      [16, 9],
      [18, 7],
    ])
      s.set(x, y, 0x5a1010);
    for (const [x, y] of [
      [11, 11],
      [13, 9],
      [15, 7],
      [17, 5],
    ])
      s.set(x, y, 0xffc9a0);
    s.set(20, 4, 0xfff3b0);
    s.set(21, 3, 0xfff3b0);
    // chắn kiếm vàng cong về phía lưỡi (hai mấu), lõi ngọc đỏ
    s.line(6.6, 12.4, 11.6, 17.4, 0xd9a520, 2.2);
    s.set(7, 11, gold);
    s.set(13, 17, gold);
    s.set(9, 15, 0xe04838);
    // chuôi đỏ sẫm quấn chỉ vàng, đầu chuôi vàng
    s.line(7.4, 16.6, 4.6, 19.4, 0x781818, 2.2);
    s.set(7, 17, gold);
    s.set(5, 19, gold);
    s.circle(3.6, 20.4, 1.3, 0xd9a520);
    s.set(3, 20, gold);
  } else if (id === "ho_hon_phu") {
    ink = 0x1f1810;
    const stone = 0x6b5a44;
    const rune = 0xffd34d;
    // thẻ gỗ nâu dải đỏ có HAI TAI HỔ nhọn ở hai góc trên (dáng đầu hổ), tua đỏ
    theBuaTuLam(s, stone, 0xb3261e, 0xe0584a);
    s.tri(6, 6.4, 6, 2.4, 10, 5.4, stone);
    s.tri(18.4, 6.4, 18.4, 2.4, 14.4, 5.4, stone);
    s.set(6, 4, shadeHex(stone, 1.35));
    s.set(18, 4, shadeHex(stone, 0.68));
    // ba vết vuốt vàng xiên (hổ hồn bị phong ấn): nét trừu tượng, không chữ; quầng sáng mờ
    s.rect(8, 9, 9, 8, rune, 50);
    // (mỗi vết lệch trái 1 px sau bốn hàng, ba vết luôn cách nhau hai cột: không dính thành nét ngang)
    for (const [x0, y0, y1] of [
      [10, 10, 15],
      [13, 9, 16],
      [16, 10, 15],
    ]) {
      for (let y = y0; y <= y1; y++) s.set(x0 - Math.floor((y - 9) / 4), y, rune);
      s.set(x0, y0, 0xfff3b0);
    }
  } else if (id === "mang_dam_phu") {
    ink = 0x3a0c0c;
    const stone = 0xc0392b;
    const rune = 0xffb23f;
    // thẻ đỏ luyện từ vảy mãng, dải + tua vàng cam; mặt thẻ là BA HÀNG VẢY gối nhau (làn sóng gấp khúc, hàng giữa lệch pha: nét trừu tượng, không chữ), giữa có hạt sáng
    theBuaTuLam(s, stone, 0xd9861e, 0xffd34d);
    for (const [y, pha] of [
      [9, 0],
      [12, 1],
      [15, 0],
    ])
      for (let x = 8; x <= 16; x++) s.set(x, y + ((x + pha) % 2 ? 1 : 0), rune);
    s.set(12, 12, 0xffffff);
  } else if (id === "hac_ho_bao") {
    ink = 0x120e0b;
    const robe = 0x4a3d32;
    const trim = 0xe8a838;
    // áo da hổ dày: thân nâu đen, cầu vai dày, vằn hổ phách trên tay áo và vạt, gấu nẹp da
    aoThanTuLam(s, robe, trim, 0xfff3b0);
    s.rect(6, 4, 3, 2, 0x7a6450);
    s.rect(15, 4, 3, 2, 0x5a4a3c);
    for (const [x0, y0, x1, y1] of [
      [3.6, 11.6, 5.6, 13],
      [5.4, 9.4, 7.2, 10.8],
      [20.4, 11.6, 18.4, 13],
      [18.6, 9.4, 16.8, 10.8],
      [7, 16, 9, 17],
      [17, 16, 15, 17],
    ])
      s.line(x0, y0, x1, y1, trim, 1);
    s.rect(11, 14, 2, 5, shadeHex(trim, 0.8));
    s.rect(6, 19, 13, 1, shadeHex(trim, 0.62));
    s.rect(6, 20, 13, 1, shadeHex(robe, 0.6));
  } else if (id === "xich_lan_bao") {
    ink = 0x3a0c0c;
    const robe = 0xa32a22;
    const trim = 0xffd34d;
    // áo kết vảy mãng: thân đỏ, vảy sáng so le phủ vạt và tay áo, cổ + đai vàng, gấu vảy tròn vàng / đỏ xen kẽ
    aoThanTuLam(s, robe, trim, 0xfff3b0);
    for (let y = 15; y <= 18; y++)
      for (let x = 7; x <= 17; x++)
        if ((x + y * 2) % 4 === 0 && (x < 11 || x > 12)) s.set(x, y, x > 12 ? 0xc0443a : 0xe0685a);
    for (const [x, y] of [
      [4, 11],
      [6, 12],
      [5, 13],
      [7, 9],
      [19, 11],
      [17, 12],
      [18, 13],
      [16, 9],
    ])
      s.set(x, y, x > 12 ? 0xc0443a : 0xe0685a);
    s.rect(11, 14, 2, 5, shadeHex(trim, 0.8));
    for (let x = 6; x <= 18; x++) s.set(x, x % 2 ? 20 : 19, x % 2 ? trim : 0xe0685a);
    for (let x = 7; x <= 17; x += 2) s.set(x, 19, shadeHex(robe, 0.72));
  } else if (id === "suong_vu_kiem") {
    ink = 0x1c2e38;
    // kiếm mỏng như làn sương: lưỡi hẹp trắng sương / lam xám, ba hạt sương đọng trên mặt sáng, chắn là khuyên bạc tròn
    luoiKiemTuLam(s, 0xeaf6fa, 0x5d8fa5, 0x2c4a5a, -0.9);
    for (const [x, y] of [
      [12, 10],
      [15, 7],
      [18, 4],
    ])
      s.set(x, y, 0xffffff);
    s.set(20, 4, 0xffffff);
    s.set(21, 3, 0xffffff);
    s.line(7.4, 16.6, 4.6, 19.4, 0x2c4a5a, 2.2);
    s.set(7, 17, 0xcfe3ea);
    s.set(5, 19, 0xcfe3ea);
    s.line(7, 13, 11, 17, 0xcfe3ea, 1);
    s.circle(9, 15, 2.1, 0xb4cfd9);
    s.set(9, 15, 0x2c4a5a);
    s.set(8, 14, 0xffffff);
    s.circle(3.6, 20.4, 1.3, 0xeaf6fa);
  } else if (id === "huyen_quy_kiem") {
    ink = 0x1a2116;
    // kiếm nặng rèn từ mai rùa: lưỡi bản RẤT rộng lục rêu, ô mai rùa sẫm dọc mặt sáng, chắn dày như mép mai có đinh vàng lục
    luoiKiemTuLam(s, 0x8a9a72, 0x56674a, 0x2f3a28, 1.8);
    for (const [x, y] of [
      [9, 11],
      [11, 9],
      [13, 7],
      [15, 5],
      [10, 12],
      [12, 10],
      [14, 8],
    ])
      s.set(x, y, (x + y) % 2 ? 0x56674a : 0xa9b88c);
    s.set(20, 4, 0xe6f0b0);
    chuoiKiemTuLam(s, 0x6f7f5e, 0xc9d36a, 0x2f3a28, 0x8fb85a, 0xc9d36a);
    s.rect(6, 12, 2, 2, 0xc9d36a);
    s.rect(11, 17, 2, 2, 0xc9d36a);
  } else if (id === "hac_giao_kiem") {
    ink = 0x0c141c;
    const cyan = 0x6fc3e6;
    // kiếm vảy Hắc Giao: lưỡi lam thẫm, sống lưng RĂNG CƯA (ba vây giao), mép dưới ánh lam, chắn hai sừng chĩa về mũi
    luoiKiemTuLam(s, 0x3f7ea8, 0x24465f, 0x16222f);
    for (const [x, y] of [
      [10, 9],
      [13, 6],
      [16, 3],
    ]) {
      s.rect(x - 1, y - 1, 2, 2, 0x3f7ea8);
      s.set(x - 1, y - 1, cyan);
    }
    for (const [x, y] of [
      [13, 13],
      [15, 11],
      [17, 9],
      [19, 7],
    ])
      s.set(x, y, cyan);
    s.set(20, 4, 0xbfe8f4);
    s.set(21, 3, 0xbfe8f4);
    chuoiKiemTuLam(s, 0x2e5a7a, cyan, 0x16222f, cyan, 0xbfe8f4);
    s.set(6, 10, cyan);
    s.set(6, 11, cyan);
    s.set(14, 18, cyan);
    s.set(13, 18, cyan);
  } else if (id === "han_vu_kiem") {
    ink = 0x1c3048;
    // kiếm tôi bằng Thiên Hàn châu: lưỡi băng trắng lam, hai nhũ băng rủ dưới lưỡi, chắn có HẠT CHÂU trắng giữa hai cánh băng
    luoiKiemTuLam(s, 0xf2fbff, 0x6fa9cf, 0x2c4a6a);
    s.tri(12.4, 13.4, 14.4, 11.4, 14.2, 15.6, 0xcfeeff);
    s.tri(15.4, 10.4, 17.4, 8.4, 17.2, 12.6, 0xcfeeff);
    s.set(14, 15, 0xffffff);
    s.set(17, 12, 0xffffff);
    s.set(20, 4, 0xffffff);
    s.set(21, 3, 0xffffff);
    chuoiKiemTuLam(s, 0x8fc0e0, 0xffffff, 0x2c4a6a, 0xbfe4f6, 0xbfe4f6);
    s.set(5, 11, 0xdff4ff);
    s.set(6, 11, 0xdff4ff);
    s.set(12, 18, 0xdff4ff);
    s.set(13, 18, 0xdff4ff);
    s.circle(9, 15, 1.5, 0xffffff);
    s.set(9, 16, 0xbfe4f6);
  } else if (id === "ho_tam_phu") {
    ink = 0x1c2e38;
    const rune = 0xeaf6fa;
    // bùa kết từ sương: thẻ lam sương dải lam đậm, tinh thể HÌNH THOI rỗng (nét trừu tượng), dưới chân KHÔNG tua dây mà là CHÓP ĐUÔI HỒ LY trắng xù (rộng trên, nhọn dưới)
    theBuaTuLam(s, 0x8fb4c4, 0x4f8aa8, 0xbfe0ee, false);
    for (let i = 0; i <= 3; i++) {
      s.set(12 - i, 9 + i, rune);
      s.set(12 + i, 9 + i, rune);
      s.set(12 - i, 16 - i, rune);
      s.set(12 + i, 16 - i, rune);
    }
    s.set(12, 12, 0xffffff);
    s.set(12, 13, 0xffffff);
    s.rect(10, 18, 5, 2, 0xffffff);
    s.rect(11, 20, 3, 1, 0xffffff);
    s.set(12, 21, 0xffffff);
    s.set(14, 19, 0xd6e6ee);
    s.set(13, 20, 0xd6e6ee);
  } else if (id === "quy_tuc_phu") {
    ink = 0x1a2116;
    const rune = 0xc9d36a;
    // bùa hơi thở rùa già: thẻ lục rêu dải nâu, BA Ô MAI RÙA 3x3 xếp tam giác (nét trừu tượng; một lục giác rỗng đọc thành số 0), đốm rêu, tua nâu
    theBuaTuLam(s, 0x6e8060, 0x7a5a3a, 0xa07a50);
    // CON RÙA nhìn từ trên: mai lục giác vàng rêu có MỘT ô mai giữa sáng viền khe tối, ĐẦU nhú lên trên, ĐUÔI nhọn dưới, bốn chân chĩa chéo.
    // (Bản trước là vòm bầu dục chia bốn bằng khe chữ thập + bốn chấm chân: B soi đọc ra cỏ bốn lá.)
    const skin = 0x8fb85a;
    s.rect(11, 8, 3, 2, skin);
    s.set(12, 8, 0xc4e08a);
    s.set(12, 16, skin);
    for (const [x, y] of [
      [8, 10],
      [16, 10],
      [8, 15],
      [16, 15],
    ])
      s.set(x, y, skin);
    s.rect(10, 10, 5, 6, rune);
    s.rect(9, 11, 7, 4, rune);
    s.rect(10, 11, 5, 4, 0x4b5840);
    s.rect(11, 12, 3, 2, 0xf0f6c0);
    s.set(9, 11, 0xe6ee9a);
    s.set(10, 10, 0xe6ee9a);
  } else if (id === "giao_long_phu") {
    ink = 0x0c141c;
    const rune = 0x6fc3e6;
    // bùa luyện tinh huyết giao long: thẻ lam thẫm dải lam đen; thân giao gấp khúc dọc, HAI SỪNG ngắn mọc ngay trên đầu giao NẰM TRONG thẻ (bản đầu sừng chĩa ra ngoài hai góc: đọc thành người giơ hai tay); hạt treo dưới chân là GIỌT HUYẾT đỏ, tua lam
    theBuaTuLam(s, 0x2e5a7a, 0x16384f, 0x6fc3e6);
    s.rect(11, 18, 3, 1, 0xd9433b);
    s.set(11, 18, 0xff9a8a);
    for (let y = 11; y <= 16; y++) s.set(12 + [0, 1, 0, -1][(y - 11) % 4], y, rune);
    s.rect(11, 10, 3, 1, rune);
    s.set(12, 10, 0xdff6ff);
    s.set(10, 9, rune);
    s.set(14, 9, rune);
    s.set(10, 8, 0xbfe8f4);
    s.set(14, 8, 0xbfe8f4);
  } else if (id === "phong_nha_phu") {
    ink = 0x23262c;
    const rune = 0xe8c25a;
    // bùa cài lông Phong Nha: thẻ thép dải đỏ, ba CHỮ V NGƯỢC vàng xếp tầng (cánh gió, nét trừu tượng); dưới chân KHÔNG tua dây mà treo HAI LÔNG VŨ trắng xám choãi ra hai bên (bản đầu cài lông hai bên thẻ: đọc ra đèn lồng / khiên)
    theBuaTuLam(s, 0x9aa0ab, 0xb3261e, 0xe0584a, false);
    for (const y of [9, 12, 15]) for (let i = -2; i <= 2; i++) s.set(12 + i, y + Math.abs(i), rune);
    s.rect(11, 18, 3, 1, 0xb3261e);
    for (const d of [-1, 1]) {
      // mỗi lông ba nấc bậc thang 2 px, nấc sau lệch ra ngoài 1 px; đầu lông xám
      for (let k = 0; k < 3; k++)
        s.rect(12 + d * (2 + k) - (d < 0 ? 1 : 0), 19 + k, 2, 1, 0xe6e9ee);
      s.set(12 + d * 5, 21, 0x8a909c);
    }
  } else if (id === "suong_ho_bao") {
    ink = 0x1c2e38;
    const robe = 0x7fa6b8;
    // áo dệt lông Sương Hồ: thân lam sương, CỔ LÔNG hồ ly trắng xù quanh vai, cổ tay lông, gấu loang sương (chấm trắng thưa)
    aoThanTuLam(s, robe, 0x2f5f78, 0xeaf6fa);
    s.rect(11, 14, 2, 5, 0x2f5f78);
    for (const [x, y] of [
      [7, 4],
      [8, 5],
      [9, 4],
      [10, 5],
      [11, 6],
      [13, 6],
      [14, 5],
      [15, 4],
      [16, 5],
      [17, 4],
      [9, 6],
      [15, 6],
    ])
      s.set(x, y, (x + y) % 3 ? 0xffffff : 0xd6e6ee);
    for (const [x, y] of [
      [3, 13],
      [4, 14],
      [5, 15],
      [20, 13],
      [19, 14],
      [18, 15],
    ])
      s.set(x, y, 0xffffff);
    for (const [x, y] of [
      [7, 18],
      [9, 19],
      [15, 18],
      [17, 19],
      [8, 16],
      [16, 16],
    ])
      s.set(x, y, 0xdff0f6);
    s.rect(6, 20, 13, 1, shadeHex(robe, 0.6));
  } else if (id === "quy_giap_bao") {
    ink = 0x141a10;
    const robe = 0x49573f;
    const plate = 0x7f9068;
    // áo ghép mai Thạch Quy: thân lục sẫm, hai CẦU VAI mai rùa to, ba TẤM MAI ghép ở vạt (mép trên sáng, mép dưới tối), đai vàng lục
    aoThanTuLam(s, robe, 0xc9d36a, 0xf0f6c0);
    for (const [x, y, w, h] of [
      [5, 4, 4, 3],
      [15, 4, 4, 3],
      [7, 15, 3, 3],
      [14, 15, 3, 3],
      [10, 17, 4, 2],
    ]) {
      s.rect(x, y, w, h, x > 12 ? shadeHex(plate, 0.78) : plate);
      s.rect(x, y, w, 1, shadeHex(plate, 1.4));
      s.rect(x, y + h - 1, w, 1, 0x2f3a28);
    }
    s.rect(6, 20, 13, 1, 0x2f3a28);
  } else if (id === "giao_lan_bao") {
    ink = 0x080e16;
    const robe = 0x27486a;
    const cyan = 0x6fc3e6;
    // áo kết vảy giao: thân lam thẫm, vảy lam sáng xếp DẢI CHÉO, gấu LƯỢN SÓNG lam, nút đai hạt châu
    aoThanTuLam(s, robe, cyan, 0xeafaff);
    s.rect(11, 14, 2, 5, shadeHex(cyan, 0.7));
    for (let y = 15; y <= 18; y++)
      for (let x = 7; x <= 17; x++)
        if ((x + y) % 3 === 0 && (x < 11 || x > 12)) s.set(x, y, x > 12 ? 0x3f7ea8 : 0x5aa6cc);
    for (const [x, y] of [
      [4, 12],
      [6, 10],
      [5, 14],
      [19, 12],
      [17, 10],
      [18, 14],
    ])
      s.set(x, y, x > 12 ? 0x3f7ea8 : 0x5aa6cc);
    for (let x = 6; x <= 18; x++) s.set(x, x % 4 < 2 ? 20 : 19, cyan);
  } else if (id === "han_lang_bao") {
    ink = 0x1c2a44;
    const robe = 0x7fa6c8;
    const bone = 0xf6f0e2;
    // áo lông Hàn Lang + xương voi: thân lam băng, KHĂN LÔNG sói xám trắng phủ kín hai vai, hàng KHUY XƯƠNG ngà dọc vạt, gấu lông
    aoThanTuLam(s, robe, 0x1f4f8f, bone);
    s.rect(11, 14, 2, 5, 0x1f4f8f);
    for (let x = 5; x <= 18; x++)
      for (let y = 4; y <= 6; y++)
        if (!(y === 6 && (x < 6 || x > 17)) && !(x >= 11 && x <= 12 && y > 4))
          s.set(x, y, (x * 3 + y) % 4 === 0 ? 0xb8c4d2 : x > 12 ? 0xe2e8f0 : 0xffffff);
    s.set(4, 5, 0xffffff);
    s.set(19, 5, 0xe2e8f0);
    for (const y of [15, 17]) {
      s.set(11, y, bone);
      s.set(12, y, bone);
    }
    for (let x = 6; x <= 18; x++) s.set(x, x % 2 ? 20 : 19, x % 3 ? 0xffffff : 0xb8c4d2);
  } else if (id === "ho_bo_ngoa") {
    ink = 0x1f1810;
    // hài da hổ: thân vàng da hổ có ba VẰN ĐEN trên ống + một vằn trên bàn, miệng hài viền lông nâu sẫm, đế da
    haiTuLam(s, 0xc99636, 0x4a3a20);
    for (const y of [7, 10, 13]) s.line(9, y, 12, y + 1, 0x241e20, 1);
    s.line(14, 15, 16, 17, 0x241e20, 1);
    s.rect(7, 3, 8, 2, 0x6e5a2a);
    s.rect(7, 3, 8, 1, 0x9a8048);
  } else if (id === "mang_hanh_ngoa") {
    ink = 0x16240f;
    // hài vảy mãng: thân lục, VẢY sáng so le, MŨI NHỌN như đầu rắn (dài hơn hài thường), miệng hài nẹp vàng
    haiTuLam(s, 0x4f7a3c, 0x2f4a24);
    s.tri(18, 14.4, 21.4, 17.6, 18, 18.6, 0x4f7a3c);
    s.set(21, 18, 0x3a5a2c);
    for (let y = 6; y <= 17; y++)
      for (let x = 9; x <= 18; x++)
        if ((x + y * 2) % 4 === 0 && (y < 15 ? x <= 12 : true)) s.set(x, y, 0x86b46a);
    s.rect(7, 3, 8, 2, 0xd9a520);
    s.rect(7, 3, 8, 1, 0xffd34d);
  } else if (id === "suong_van_ngoa") {
    ink = 0x1c2e38;
    // hài lông sương đạp mây: thân lam sương (đậm hơn bản đầu 0xa9c6d8: bản đầu nhạt gần bằng lông + mây trắng nên chìm trên ô túi sáng), miệng hài LÔNG trắng xù, dưới đế là DẢI MÂY trắng dày lượn sóng thay cho đế da
    haiTuLam(s, 0x7fa6c6, 0xeaf6fa);
    for (let x = 6; x <= 15; x++) s.set(x, x % 2 ? 3 : 2, 0xffffff);
    s.rect(7, 3, 8, 2, 0xffffff);
    s.set(9, 4, 0xd6e6ee);
    s.set(12, 4, 0xd6e6ee);
    s.rect(7, 19, 14, 2, 0xffffff);
    for (const x of [8, 12, 16, 20]) s.set(x, 21, 0xffffff);
    for (const x of [10, 14, 18]) s.set(x, 20, 0xa9c6d8);
    s.set(6, 20, 0xffffff);
    s.line(10, 9, 12, 11, 0xeaf6fa, 1);
  } else if (id === "giao_anh_ngoa") {
    ink = 0x0c141c;
    const cyan = 0x6fc3e6;
    // hài vảy giao: thân lam thẫm, vảy lam sáng thưa, VÂY GIAO sau gót (hai mũi nhọn chĩa ra sau), miệng + đế lam
    haiTuLam(s, 0x2e5a7a, 0x16384f);
    s.tri(8, 8, 4.6, 6.4, 8, 11, cyan);
    s.tri(8, 13, 5, 12, 8, 16, cyan);
    s.set(6, 8, 0xdff6ff);
    for (const [x, y] of [
      [10, 7],
      [11, 10],
      [10, 13],
      [12, 16],
      [15, 16],
      [17, 17],
    ])
      s.set(x, y, cyan);
    s.rect(7, 3, 8, 2, cyan);
    s.rect(7, 4, 8, 1, 0x3f8ab0);
  } else if (id === "tuyet_hanh_ngoa") {
    ink = 0x1c2a44;
    // hài tuyết: thân lam băng, miệng hài LÔNG dày hai tầng, DÂY BUỘC chéo lam sẫm trên ống, đế dày lam sẫm có ba ĐINH băng
    haiTuLam(s, 0xa4c4d8, 0x2f5f9a);
    s.rect(6, 2, 10, 3, 0xffffff);
    s.rect(6, 4, 10, 1, 0xc8d6e2);
    s.set(6, 2, 0xc8d6e2);
    s.set(15, 2, 0xc8d6e2);
    for (const y of [7, 10, 13]) {
      s.set(10, y, 0x2f5f9a);
      s.set(11, y + 1, 0x2f5f9a);
      s.set(11, y, 0x2f5f9a);
      s.set(10, y + 1, 0x2f5f9a);
      s.set(9, y, 0x2f5f9a);
    }
    s.rect(7, 18, 14, 1, 0x2f5f9a);
    for (const x of [9, 14, 19]) s.set(x, 20, 0xeaf6ff);
  } else if (id === "dai_hoi_huyet_dan" || id === "thuong_hoi_huyet_dan") {
    ink = 0x3a0f0d;
    // Hồi Huyết Đan bậc cao: CÙNG viên cầu đỏ có cung vân đan của bậc 1 (VP-001), nhỏ hơn một chút để lọt trong vòng vàng của bậc
    cauTuLam(s, 11.5, 12, 6.6, [0x7a1a17, 0xb02a25, 0xd9433b, 0xf0736a]);
    for (const [x, y] of [
      [10, 15],
      [11, 16],
      [12, 16],
      [13, 15],
      [14, 14],
      [15, 13],
      [15, 12],
    ]) {
      s.set(x, y + 1, 0x7a1a17);
      s.set(x, y, 0xffb3a6);
    }
    s.rect(8, 7, 2, 2, 0xffffff);
    vongBacDanTuLam(s, id.startsWith("dai_") ? 2 : 3);
  } else if (id.endsWith("hoi_linh_dan")) {
    ink = 0x0e2248;
    // Hồi Linh Đan: GIỌT linh dịch lam (đầu nhọn phía trên), khác DÁNG với viên cầu đỏ của Hồi Huyết Đan; vệt sáng chéo trong thân
    const tier = id.startsWith("dai_") ? 2 : id.startsWith("thuong_") ? 3 : 1;
    const r = tier > 1 ? 5.6 : 6.6;
    const cy = tier > 1 ? 13.6 : 13.4;
    const tip = tier > 1 ? 4.6 : 2.6;
    const tones = [0x163a70, 0x1f4b8f, 0x3b7bd9, 0x7fb0f0];
    s.tri(11.5 - r * 0.86, cy - r * 0.5, 11.5 + r * 0.86, cy - r * 0.5, 11.5, tip, tones[2]);
    s.tri(11.5, cy - r * 0.4, 11.5 + r * 0.86, cy - r * 0.5, 11.5, tip, tones[1]);
    s.line(11.2, tip + 1.4, 9, cy - r * 0.7, tones[3], 1);
    cauTuLam(s, 11.5, cy, r, tones);
    s.rect(8, Math.round(cy - 3), 2, 2, 0xffffff);
    // vệt sáng chéo trong thân (KHÔNG vẽ cung cân giữa: đọc thành miệng cười)
    s.set(14, Math.round(cy) + 1, 0xbfe0ff);
    s.set(13, Math.round(cy) + 2, 0xbfe0ff);
    s.set(12, Math.round(cy) + 3, 0xbfe0ff);
    vongBacDanTuLam(s, tier);
  } else if (id === "tu_khi_dan") {
    ink = 0x3a2c08;
    // Tụ Khí Đan: HỒ LÔ vàng nhỏ (hai bầu, nút gỗ, dây đỏ thắt eo), khác dáng cả viên cầu lẫn giọt; làn khí trắng thoát ở miệng
    const tones = [0xa68319, 0xcfa52a, 0xe8c547, 0xfff3b0];
    cauTuLam(s, 11.5, 7.6, 3.6, tones);
    cauTuLam(s, 11.5, 14.6, 5.8, tones);
    s.rect(10, 10, 4, 2, 0xb3261e);
    s.set(10, 10, 0xe0584a);
    s.set(14, 11, 0xb3261e);
    s.set(15, 12, 0xb3261e);
    s.rect(11, 2, 2, 2, 0x7a5a3a);
    s.set(11, 2, 0xa07a50);
    s.set(8, 12, 0xffffff);
    s.set(9, 6, 0xffffff);
  } else if (id === "dot_pha_dan" || id === "kinh_chi_dan" || id === "duong_anh_dan") {
    // Đan hộ đạo: viên đan còn LỬA LUYỆN ôm quanh nửa trên; số mũi tên lên vàng = bậc (1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan) như hình đang dùng, nay có khối bốn tông
    const tier = id === "dot_pha_dan" ? 1 : id === "kinh_chi_dan" ? 2 : 3;
    const main = [0xe0953f, 0xc8503f, 0xa655a0][tier - 1];
    const dark = [0x9a5a1c, 0x7e2a20, 0x5e2a5a][tier - 1];
    ink = shadeHex(dark, 0.35);
    // VÀNH LỬA ba lưỡi THẤP ôm nửa trên viên đan (lưỡi giữa cao 3-4 px, hai lưỡi bên ngả ra ngoài), vẽ TRƯỚC viên đan để gốc lửa khuất sau thân.
    // (Bản đầu là MỘT ngọn lửa cao 6 px dựng giữa đỉnh: B soi đọc ra đèn dầu / bom có ngòi.)
    s.tri(9.6, 9.6, 14, 9.6, 12, 4.4, 0xff8a2a);
    s.tri(5.6, 12.4, 9.6, 9, 6.6, 6.4, 0xff8a2a);
    s.tri(17.6, 12.4, 13.8, 9, 16.8, 6.4, 0xff8a2a);
    s.tri(10.8, 9.6, 13.2, 9.6, 12, 6.4, 0xffe27a);
    s.set(7, 9, 0xffe27a);
    s.set(16, 9, 0xffe27a);
    cauTuLam(s, 11.5, 14.6, 6.4, [shadeHex(dark, 0.72), dark, main, shadeHex(main, 1.4)]);
    s.rect(7, 12, 2, 1, 0xffffff);
    const top = 13.6 - (tier - 1) * 1.5;
    for (let k = 0; k < tier; k++) {
      const y = Math.round(top + k * 3);
      for (const [dx, dy] of [
        [-3, 2],
        [-2, 1],
        [-1, 0],
        [0, -1],
        [1, 0],
        [2, 1],
        [3, 2],
      ]) {
        // mũi tên dày 2 px (nét trên sáng, nét dưới vàng đậm) để đếm được ở cỡ thật
        s.set(12 + dx, y + dy + 1, 0xe8b830);
        s.set(12 + dx, y + dy, 0xfff3b0);
      }
    }
  } else {
    // tho_nhung_bao
    ink = 0x3a3226;
    const robe = 0xe9e1cf;
    const trim = 0x4ba368;
    const fur = 0xffffff;
    const lo = shadeHex(robe, 0.78);
    const lo2 = shadeHex(robe, 0.62);
    // hai tay áo xoè (tay phải ở phía tối)
    quad(s, 8, 4.6, 2.4, 12, 5.4, 15.6, 9.4, 10, robe);
    quad(s, 16, 4.6, 21.6, 12, 18.6, 15.6, 14.6, 10, lo);
    // thân áo loe dần xuống gấu
    quad(s, 8, 4.6, 16, 4.6, 18, 19.4, 6, 19.4, robe);
    quad(s, 13, 5, 16, 4.6, 18, 19.4, 14, 19.4, lo);
    // nếp gấp dọc vạt + bóng dưới nách
    s.line(9, 14.6, 8.4, 19, lo, 1);
    s.line(15.4, 14.6, 16.2, 19, lo2, 1);
    s.set(8, 10, lo2);
    s.set(15, 10, lo2);
    // mép sáng vai trái
    s.line(8, 5, 4, 10.4, shadeHex(robe, 1.5), 1);
    // cổ chữ Y + đai lưng lục, nút đai vàng
    s.line(9.6, 4.6, 12, 11, trim, 1.4);
    s.line(14.4, 4.6, 12, 11, trim, 1.4);
    s.rect(7, 12, 10, 2, trim);
    s.rect(7, 13, 10, 1, shadeHex(trim, 0.7));
    s.rect(11, 12, 2, 2, 0xe8c25a);
    s.rect(11, 14, 2, 4, shadeHex(trim, 0.85));
    // viền lông trắng: cổ tay + gấu (cụm tròn so le)
    for (const [x, y] of [
      [3, 13],
      [4, 14],
      [5, 15],
      [20, 13],
      [19, 14],
      [18, 15],
    ])
      s.set(x, y, fur);
    for (let x = 6; x <= 18; x++) s.set(x, x % 2 ? 20 : 19, fur);
    for (let x = 6; x <= 18; x += 2) s.set(x, 20, 0xd8d2c2);
  }
  outlineBody(s, ink);
  // bóng đổ như bản đang dùng (vẽ SAU viền để không bị tính là thân); không đè lên thân
  const sh = new Surface(24, 24);
  sh.ellipse(12, 21, 7, 2, 0x000000, 65);
  sh.blit(s, 0, 0);
  return sh;
}

/**
 * Tờ TRƯỚC / SAU của icon vật phẩm tự làm: mỗi icon một cột; hàng 1-2 = đang dùng / tự làm trên nền ô túi tối, hàng 3-4 = đang dùng / tự làm trên nền cỏ (đồ rơi dưới đất).
 * Phóng `k` lần. Không chữ trên ảnh.
 */
function vatPhamSheet(ids, k = 8) {
  const C = 28;
  const sheet = new Surface(ids.length * C + 2, 4 * C + 2);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  ids.forEach((id, c) =>
    [0, 1, 2, 3].forEach((r) => {
      sheet.rect(2 + c * C, 2 + r * C, C - 2, C - 2, r < 2 ? 0x2c2620 : 0x6f9a55);
      sheet.blit(r % 2 ? drawItemIconTuLam(id) : drawItemIcon(id), 3 + c * C, 3 + r * C);
    }),
  );
  return scaleUp(sheet, k);
}

// ---- ĐỊA HÌNH TỰ LÀM (#1827, 2D-3b; MẪU để chốt phong cách: ô cỏ + bốn loại địa hình ghép góc của Lạc Hà: đường đất, cát, đá lát, nước) ----
// Địa hình đang dùng là khối 47 ô Wang blob của gói (mỗi loại đất một khối 11 x 7 ô 16 px, chọn ô bằng `resolveAutotile(mặt nạ 8 hàng xóm)` của `shared/src/autotile.ts`).
// Bản tự làm KHÔNG vẽ tay 47 ô: một hàm sinh ô từ CHÍNH mặt nạ hàng xóm (mép đất lùi vào `R_MEP` px, góc lồi / lõm bo tròn, mép gợn nhẹ nhưng bằng 0 ở biên ô để hai ô kề nhau
// khớp mép), nên thay được đúng từng ô của khối mà không đổi dữ liệu bản đồ hay logic ghép góc. CHƯA thay hình thật: chỉ ghi ảnh xem thử.
const DIA_HINH_TU_LAM = {
  ...Object.fromEntries(Object.entries(BANG_VUNG).map(([id, b]) => [id, { bo: 12, ...b }])), // 14 bản đồ còn lại: `art/dia-hinh-vung.mjs` (DH-02..15)
  lac_ha: {
    grass: { base: 0x9cb77e, dark: 0x86a068, light: 0xb2ca92 },
    dat: { base: 0xbfa078, dark: 0xa88a66, light: 0xd2b990 },
    cat: { base: 0xdccfa6, dark: 0xc7b88c, light: 0xebe0bd },
    dalat: { base: 0xb9a98a, dark: 0x9d8c70, light: 0xd9ccb0, hl: 0xe9dfc7 },
    nuoc: { base: 0x8bbccd, dark: 0x6fa3b8, light: 0xd9edf2 },
  },
};
const R_MEP = 3;
/** Bốn loại địa hình ghép góc của một bản đồ và gốc khối 11 x 7 ô của từng loại trong ảnh tileset đang dùng (cột, hàng): `dung-tileset-world.py`. */
const LOAI_DIA_HINH = { dat: [0, 7], cat: [0, 0], dalat: [11, 7], nuoc: [0, 21] };

/**
 * Màu một điểm ảnh BÊN TRONG vùng địa hình (`d` = khoảng cách tới mép, đã > `R_MEP`): mỗi loại một kiểu vân.
 * `dat` vân gợn ngang lượn sóng + sỏi; `cat` lấm tấm hạt + gợn thưa; `dalat` gạch đá xếp so le có mạch vữa; `nuoc` viền bọt sáng sát bờ + gợn sóng sáng + đốm sâu.
 */
function vanDiaHinh(kind, t, x, y, d) {
  const rim = d <= R_MEP + 1.1;
  const rieng = rim ? null : vanVung(kind, t, x, y, bam);
  if (rieng !== null) return rieng;
  if (kind === "nuoc") {
    if (rim) return t.light;
    if (y % 8 === 3 && (x + Math.floor(y / 8) * 7) % 13 < 3) return t.light;
    if (y % 8 === 7 && (x + 5) % 11 < 4) return t.dark;
    return t.base;
  }
  if (kind === "dalat") {
    if (rim) return t.dark;
    const by = y >> 2;
    const off = (by % 2) * 4;
    if (y % 4 === 3 || (x + off) % 8 === 7) return t.dark;
    const r = bam((x + off) >> 3, by, 21);
    if (y % 4 === 0 && r < 0.25) return t.hl;
    return r < 0.4 ? t.light : t.base;
  }
  if (kind === "cat") {
    if (rim) return t.dark;
    if (y % 6 === 3 && (x + y) % 7 < 3) return t.dark;
    const r = bam(x, y, 11);
    return r < 0.08 ? t.dark : r < 0.13 ? t.light : t.base;
  }
  if (rim) return t.dark;
  if (
    (y + Math.round(Math.sin((x + (y >> 2) * 3) / 2.2))) % 4 === 1 &&
    bam(x >> 2, y >> 2, 5) < 0.75
  )
    return t.dark;
  return bam(x, y, 11) < 0.05 ? t.light : t.base;
}

/** Băm tất định (x, y, hạt) -> [0, 1): thay cho ngẫu nhiên, để ô sinh ra giống hệt nhau mỗi lần chạy. */
function bam(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Ô cỏ nền 16 x 16 (lặp liền mạch: hoạ tiết nằm gọn trong ô): nền + vài ngọn cỏ chữ V sẫm + đốm sáng. */
function drawGrassTuLam(mapId) {
  const g = DIA_HINH_TU_LAM[mapId].grass;
  const s = new Surface(16, 16);
  s.rect(0, 0, 16, 16, g.base);
  if (g.kieu) {
    for (const [x, y, tong] of netNen(g.kieu)) s.set(x, y, g[tong]);
    return s;
  }
  // hai KHÓM CỎ xoè như bản đang dùng (A dặn giữ cụm cỏ để nền không phẳng): mỗi khóm năm ngọn toả từ một gốc (ngọn giữa cao nhất, gốc dày 3 px), hai đốm sáng giữa các ngọn;
  // cộng một ngọn chữ V nhỏ. Tất cả nằm gọn trong ô (không chạm mép) để lặp liền mạch.
  for (const [x, y] of [
    [4, 6],
    [11, 13],
  ]) {
    for (const [dx, dy] of [
      [0, 0],
      [0, -1],
      [0, -2],
      [0, -3],
      [-1, 0],
      [-1, -1],
      [-2, -2],
      [-3, -3],
      [1, 0],
      [1, -1],
      [2, -2],
      [3, -3],
    ])
      s.set(x + dx, y + dy, g.dark);
    s.set(x - 1, y - 2, g.light);
    s.set(x + 1, y - 2, g.light);
  }
  s.set(12, 4, g.dark);
  s.set(11, 3, g.dark);
  s.set(13, 3, g.dark);
  return s;
}

/** Chuẩn hoá mặt nạ 8 hàng xóm như `canonicalMask` của `shared/src/autotile.ts` (bit: 0 TL, 1 T, 2 TR, 3 L, 4 R, 5 BL, 6 B, 7 BR): góc chỉ tính khi hai cạnh kề đều là đất. */
function matNaChuan(mask) {
  const has = (i) => (mask >> i) & 1;
  let c = mask & 0b01011010;
  if (has(0) && has(1) && has(3)) c |= 1;
  if (has(2) && has(1) && has(4)) c |= 4;
  if (has(5) && has(6) && has(3)) c |= 32;
  if (has(7) && has(6) && has(4)) c |= 128;
  return c;
}

/**
 * Một ô địa hình 16 x 16 sinh từ mặt nạ hàng xóm: `d` = khoảng cách từ điểm ảnh tới vùng KHÔNG phải đất gần nhất (cạnh thiếu: khoảng cách vuông góc + gợn; góc lõm: khoảng cách tới
 * đỉnh ô; góc lồi: bo tròn bán kính `BO`); `d > R_MEP` là đất (một điểm sát mép sẫm hơn), ngoài ra là cỏ (ô cỏ nền; sát mép có bóng cỏ sẫm + ngọn cỏ chĩa vào). Đất có vân gợn ngang lượn sóng + sỏi sáng.
 */
function drawTerrainTileTuLam(mapId, mask, kind = "dat") {
  const pal = DIA_HINH_TU_LAM[mapId];
  const t = pal[kind];
  // (chuẩn hoá ở đây chỉ để rõ ý: các nhánh góc lõm bên dưới vốn chỉ đọc bit góc khi hai cạnh kề đều có đất, nên bỏ dòng này hình không đổi; ca "mặt nạ CHƯA chuẩn" canh tính chất đó)
  const c = matNaChuan(mask);
  const has = (i) => (c >> i) & 1;
  const [TL, T, TR, L, R, BL, B, BR] = [0, 1, 2, 3, 4, 5, 6, 7].map(has);
  const s = drawGrassTuLam(mapId);
  // bán kính bo góc lồi: Lạc Hà (đã duyệt) 4; 14 bản đồ còn lại 12 = gần trọn ô, để bờ hồ và khúc đường xiên lượn mềm thay vì gãy bậc
  const BO = pal.bo ?? 4;
  // gợn mép: lệch tối đa ~1 px, nhân cửa sổ sin để bằng 0 ở hai đầu cạnh (khớp với ô kề)
  const gon = (along, seed) =>
    (bam(Math.floor(along / 3), seed, 7) - 0.5) * 3.6 * Math.sin((Math.PI * (along + 0.5)) / 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let d = 99;
      if (!T) d = Math.min(d, py + gon(x, 1));
      if (!B) d = Math.min(d, 16 - py + gon(x, 2));
      if (!L) d = Math.min(d, px + gon(y, 3));
      if (!R) d = Math.min(d, 16 - px + gon(y, 4));
      // góc lồi (hai cạnh kề đều thiếu): bo tròn
      const bo = (ax, ay, doi) => {
        // cạnh đối cũng thiếu (dải hẹp, ô lẻ) thì bo tối đa nửa ô để hai góc không cắt nhau
        const k = R_MEP + (doi ? Math.min(BO, 8 - R_MEP) : BO);
        if (ax < k && ay < k) d = Math.min(d, k - Math.hypot(k - ax, k - ay));
      };
      if (!T && !L) bo(px, py, !B || !R);
      if (!T && !R) bo(16 - px, py, !B || !L);
      if (!B && !L) bo(px, 16 - py, !T || !R);
      if (!B && !R) bo(16 - px, 16 - py, !T || !L);
      // góc lõm (hai cạnh có đất, ô chéo không): cỏ lấn vào một phần tư hình tròn
      if (T && L && !TL) d = Math.min(d, Math.hypot(px, py));
      if (T && R && !TR) d = Math.min(d, Math.hypot(16 - px, py));
      if (B && L && !BL) d = Math.min(d, Math.hypot(px, 16 - py));
      if (B && R && !BR) d = Math.min(d, Math.hypot(16 - px, 16 - py));
      if (d <= R_MEP) {
        // cỏ: sát mép đất có bóng cỏ sẫm + vài ngọn cỏ chĩa vào (mép không còn là một nét thẳng)
        if (d > R_MEP - 1.1 || (d > R_MEP - 2.4 && bam(x, y, 3) < 0.3)) s.set(x, y, pal.grass.dark);
        continue;
      }
      s.set(x, y, vanDiaHinh(kind, t, x, y, d));
    }
  return s;
}

let WANG_LUT = null;
/** Bảng `WANG_BLOB_LUT` (mặt nạ chuẩn -> [cột, hàng] trong khối 11 x 7) đọc THẲNG từ `shared/src/autotile.ts` (không chép lại bảng): chỉ dùng để cắt ô ĐANG DÙNG cho hàng "trước". */
function wangLut() {
  if (WANG_LUT) return WANG_LUT;
  const src = fs.readFileSync(
    fileURLToPath(new URL("../../shared/src/autotile.ts", import.meta.url)),
    "utf-8",
  );
  const a = src.indexOf("= [", src.indexOf("export const WANG_BLOB_LUT"));
  const b = src.indexOf("] as const", a);
  WANG_LUT = [...src.slice(a, b).matchAll(/\[(\d+),\s*(\d+)\]/g)].map((m) => [+m[1], +m[2]]);
  if (WANG_LUT.length !== 256) throw new Error(`WANG_BLOB_LUT: ${WANG_LUT.length} mục (cần 256)`);
  return WANG_LUT;
}

/** Cảnh thử: `d` = đường đất, `c` = cát, `s` = đá lát (sân trấn), `n` = nước, `.` = cỏ. Có đường ngang / dọc, ngã rẽ, sân, ao, bãi cát, ô nước lẻ, và chỗ các loại CHẠM nhau (đường đất gặp sân đá lát, nước gặp cát: A dặn kiểm). Mỗi loại ghép góc RIÊNG với chính nó (như bản đồ thật), nên giữa hai loại kề nhau luôn có một dải cỏ hẹp, ở bản đang dùng cũng vậy. */
const CANH_THU_DIA_HINH = [
  "..............",
  ".dddddd..nnn..",
  "......d.nnnnn.",
  "..ss..d..nnncc",
  ".ssssddddd.ccc",
  ".ssss.d...cc..",
  "..ss..d.......",
  "......d....n..",
  "..............",
];
const CHU_DIA_HINH = { d: "dat", c: "cat", s: "dalat", n: "nuoc" };

/** Cảnh thử 1x (14 x 9 ô = 224 x 144 px) ghép bằng ô ĐANG DÙNG (`tuLam` = false: cắt từ ảnh tileset của gói theo đúng mặt nạ) hoặc ô TỰ LÀM. */
/** Tờ mẫu địa hình: trái = ô đang dùng (cắt từ ảnh tileset của gói theo đúng mặt nạ), phải = ô tự làm; cùng một cảnh thử. Phóng `k` lần. */
function diaHinhCanh(mapId, tuLam) {
  const rows = CANH_THU_DIA_HINH;
  const H = rows.length;
  const W = rows[0].length;
  const chAt = (x, y) => (y >= 0 && y < H && x >= 0 && x < W ? rows[y][x] : ".");
  const out = new Surface(W * 16, H * 16);
  const lut = wangLut();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = chAt(x, y);
      const kind = CHU_DIA_HINH[ch];
      let mask = 0;
      [
        [-1, -1],
        [0, -1],
        [1, -1],
        [-1, 0],
        [1, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
      ].forEach(([dx, dy], i) => {
        if (chAt(x + dx, y + dy) === ch) mask |= 1 << i;
      });
      let tile;
      if (!kind)
        tile = tuLam ? drawGrassTuLam(mapId) : currentTile(mapId, 2, 11); // ô cỏ trơn của gói ở (2, 11)
      else if (tuLam) tile = drawTerrainTileTuLam(mapId, mask, kind);
      else {
        const [lc, lr] = lut[matNaChuan(mask)];
        const [bc, br] = LOAI_DIA_HINH[kind];
        tile = currentTile(mapId, bc + lc, br + lr);
      }
      out.blit(tile, x * 16, y * 16);
    }
  return out;
}
/**
 * Tờ VÁ địa hình tự làm của một bản đồ: cùng bố cục 22 x 28 ô (16 px, CHƯA đùn mép) với tờ gốc của `dung-tileset-world.py`; chỉ các ô được thay mới có hình
 * (ô cỏ trơn (2, 11) + 47 ô ghép góc của mỗi loại đất / cát / đá lát / nước), chỗ khác trong suốt. Script Python dán tờ này lên tờ gốc trước khi đùn mép
 * (`with_dia_hinh`), nên gid, bảng tra Wang và mã client không đổi. Người dùng duyệt DH-01 ở QUYET_DINH_M3 mục 81.
 */
function diaHinhTo(mapId) {
  const out = new Surface(22 * 16, 28 * 16);
  out.blit(drawGrassTuLam(mapId), 2 * 16, 11 * 16);
  const lut = wangLut();
  for (const [kind, [bc, br]] of Object.entries(LOAI_DIA_HINH)) {
    const done = new Set();
    for (let mask = 0; mask < 256; mask++) {
      const c = matNaChuan(mask);
      const [lc, lr] = lut[c];
      const key = lc + lr * 11;
      if (done.has(key)) continue;
      done.add(key);
      out.blit(drawTerrainTileTuLam(mapId, c, kind), (bc + lc) * 16, (br + lr) * 16);
    }
  }
  return out;
}

function diaHinhSheet(mapId, k = 4) {
  const cu = diaHinhCanh(mapId, false);
  const moi = diaHinhCanh(mapId, true);
  const gap = 4;
  const sheet = new Surface(cu.w * 2 + gap, cu.h);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  sheet.blit(cu, 0, 0);
  sheet.blit(moi, cu.w + gap, 0);
  return scaleUp(sheet, k);
}

/**
 * Tờ so sánh TRƯỚC / SAU của một quái: hàng trên là hình đang dùng, hàng dưới là bản tự làm; mỗi hàng hai khung đi, trên nền cỏ và nền đất (hai nền hay gặp nhất)
 * để thấy độ tách nền. Phóng `k` lần. Không chữ trên ảnh (tên cột ghi ở PR / trang duyệt).
 */
function tuLamSheet(id, k = 8) {
  const olds = [drawMonsterFrame(id, 0), drawMonsterFrame(id, 1)];
  const news = [drawMonsterFrameTuLam(id, 0), drawMonsterFrameTuLam(id, 1)];
  const { w, h } = olds[0];
  const pad = 2;
  const sheet = new Surface((w + pad) * 4 + pad, (h + pad) * 2 + pad);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  [olds, news].forEach((row, r) =>
    [0, 1, 2, 3].forEach((c) => {
      const x = pad + c * (w + pad);
      const y = pad + r * (h + pad);
      sheet.rect(x, y, w, h, c < 2 ? 0x6f9a55 : 0xa58a66);
      sheet.blit(row[c % 2], x, y);
    }),
  );
  return scaleUp(sheet, k);
}

/**
 * Tờ CỠ THẬT (B xin ở #1842): mọi NPC + quái tự làm đứng cạnh nhau trên nền ô cỏ rồi ô đá trấn (màu nền + hạt như `buildTileset`), hàng trên = đang dùng, hàng dưới = tự làm;
 * khối trên phóng 1 lần (đúng điểm ảnh người chơi thấy), khối dưới phóng 2 lần (điện thoại). Để soi viền 1 px và chi tiết nhỏ có thành nhiễu không.
 */
function coThatSheet() {
  // ô 56: vừa khung lớn nhất (Cốt Tượng 56 x 52); khung rộng hơn ô sẽ đè sang cột bên
  const CELL = 56;
  const TILE = 32;
  const cols = [
    ...Object.keys(NPC_TU_LAM).map((id) => [drawNpcSprite(id), drawNpcSpriteTuLam(id)]),
    // trùm (khung rộng hơn ô) không vào tờ này: sẽ đè sang cột bên
    ...Object.keys(QUAI_TU_LAM)
      .filter((id) => drawMonsterFrame(id, 0).w <= CELL)
      .map((id) => [drawMonsterFrame(id, 0), drawMonsterFrameTuLam(id, 0)]),
  ];
  const one = new Surface(cols.length * CELL, CELL * 4);
  // nền: 0 = cỏ, 6 = đá lát trấn (cùng bảng màu và cùng hạt 2 px với ô thật)
  [
    [0, [0x93a86c, 0x7f9458, 0xa5ba7e]],
    [6, [0xd2c5aa, 0xb8aa8e, 0xe2d7bf]],
  ].forEach(([tid, [base, dark, light]], band) => {
    const tile = new Surface(TILE, TILE);
    tile.rect(0, 0, TILE, TILE, base);
    const r = rng(2026 + tid * 97);
    for (let i = 0; i < 36; i++) {
      const px = Math.floor(r() * TILE);
      const py = Math.floor(r() * TILE);
      tile.rect(px, py, 2, 2, i % 3 === 0 ? light : dark);
    }
    for (let y = 0; y < CELL * 2; y += TILE)
      for (let x = 0; x < one.w; x += TILE) one.blit(tile, x, band * CELL * 2 + y);
    cols.forEach((pair, c) =>
      pair.forEach((f, row) =>
        // căn giữa theo chiều ngang, chân sát đáy ô
        one.blit(
          f,
          c * CELL + Math.floor((CELL - f.w) / 2),
          band * CELL * 2 + row * CELL + (CELL - f.h),
        ),
      ),
    );
  });
  const two = scaleUp(one, 2);
  const sheet = new Surface(two.w, one.h + two.h);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  sheet.blit(one, 0, 0);
  sheet.blit(two, 0, one.h);
  return sheet;
}

function drawMonsterFrame(id, step) {
  const shift = step % 2 === 1 ? -1 : 1;
  if (id === "tho") {
    // Linh Thố (32x32)
    const s = new Surface(32, 32);
    s.ellipse(16, 26, 9, 3, 0x000000, 60);
    // Đuôi bông
    s.circle(8, 20 + shift, 3.5, 0xffffff);
    // Thân thỏ trắng ngà
    s.ellipse(16, 20 + shift, 8, 6.5, 0xf5f0e4);
    s.ellipse(17, 21 + shift, 6, 4.5, 0xffffff);
    // Đầu & đôi tai dài
    s.circle(21, 15 + shift, 5, 0xf5f0e4);
    s.ellipse(18, 7 + shift, 2.2, 6, 0xf5f0e4);
    s.ellipse(18, 7 + shift, 1.1, 4, 0xebb3b8);
    s.ellipse(22, 7 + shift, 2.2, 6, 0xf5f0e4);
    s.ellipse(22, 7 + shift, 1.1, 4, 0xebb3b8);
    // Mắt đỏ ngọc
    s.rect(23, 14 + shift, 2, 2, 0xd93848);
    return s;
  }
  if (id === "lang") {
    // Hôi Lang (40x40)
    const s = new Surface(40, 40);
    s.ellipse(20, 33, 13, 4, 0x000000, 65);
    // Đuôi sói
    s.tri(4, 18 - shift, 11, 21, 9, 26, 0x686e78);
    // Chân
    s.rect(12 + shift, 27, 3, 6, 0x595e66);
    s.rect(17 - shift, 27, 3, 6, 0x686e78);
    s.rect(24 + shift, 27, 3, 6, 0x595e66);
    s.rect(28 - shift, 27, 3, 6, 0x686e78);
    // Thân & bờm
    s.ellipse(20, 22, 11, 7, 0x848994);
    s.ellipse(24, 19, 7, 6, 0x9aa0ab);
    // Đầu + mõm + tai nhọn
    s.ellipse(29, 15 + shift * 0.5, 6, 5, 0x848994);
    s.tri(31, 13, 38, 16, 31, 18, 0x686e78);
    s.tri(25, 11, 27, 5, 30, 11, 0x595e66);
    s.tri(29, 11, 32, 5, 34, 11, 0x595e66);
    // Mắt vàng dữ tợn + nanh trắng
    s.rect(31, 13, 2, 2, 0xffd24c);
    s.set(35, 18, 0xffffff);
    return s;
  }
  if (id === "ho") {
    // Hắc Hổ (48x48)
    const s = new Surface(48, 48);
    s.ellipse(24, 40, 16, 5, 0x000000, 75);
    // Đuôi hổ uốn cong
    s.line(6, 18 + shift, 13, 27, 0x242026, 3);
    // Chân khỏe
    s.rect(14 + shift, 31, 4, 8, 0x1f1b21);
    s.rect(20 - shift, 31, 4, 8, 0x2e2930);
    s.rect(29 + shift, 31, 4, 8, 0x1f1b21);
    s.rect(34 - shift, 31, 4, 8, 0x2e2930);
    // Thân hổ đen vằn vàng kim
    s.ellipse(24, 26, 14, 9, 0x2e2930);
    for (let i = -2; i <= 2; i++) {
      s.line(22 + i * 4, 18, 23 + i * 4, 30, 0xd8a63a, 1.8);
    }
    // Đầu hổ + tai + mắt hoàng kim
    s.circle(35, 19 + shift * 0.5, 7.5, 0x2e2930);
    s.circle(31, 12, 3, 0x1f1b21);
    s.circle(38, 12, 3, 0x1f1b21);
    s.rect(37, 17, 3, 2, 0xffd74a);
    s.tri(39, 23, 41, 27, 38, 24, 0xffffff);
    return s;
  }
  if (id === "suong_ho") {
    // Sương Hồ (40x40): hồ ly sương xanh nhạt, hai đuôi bông, mắt lục lam
    const s = new Surface(40, 40);
    s.ellipse(20, 34, 13, 4, 0x000000, 60);
    // Hai đuôi bông sau lưng, đầu đuôi phát sáng
    s.ellipse(8, 22 - shift, 7, 3.6, 0xcfe3ea);
    s.ellipse(9, 27 + shift * 0.5, 6, 3, 0xb4cfd9);
    s.circle(3, 19 - shift, 3, 0xeaf6fa);
    s.circle(4, 26 + shift * 0.5, 2.4, 0xeaf6fa);
    s.circle(3, 19 - shift, 4.5, 0xbfeaf2, 70);
    // Chân thanh
    s.rect(13 + shift, 28, 3, 6, 0x8fa8b4);
    s.rect(18 - shift, 28, 3, 6, 0xa6bfca);
    s.rect(24 + shift, 28, 3, 6, 0x8fa8b4);
    s.rect(28 - shift, 28, 3, 6, 0xa6bfca);
    // Thân và bụng sáng
    s.ellipse(20, 24, 10, 6, 0xbfd7e0);
    s.ellipse(21, 26, 7, 3, 0xe6f1f5);
    // Đầu, mõm nhọn, hai tai
    s.ellipse(29, 18 + shift * 0.5, 6, 5, 0xbfd7e0);
    s.tri(33, 17, 39, 20, 33, 22, 0xcfe3ea);
    s.tri(25, 14, 27, 5, 31, 13, 0x8fa8b4);
    s.tri(29, 13, 33, 5, 35, 14, 0x8fa8b4);
    s.tri(27, 12, 28, 8, 30, 12, 0xeab3c0);
    // Mắt lục lam, mũi
    s.rect(32, 17, 2, 2, 0x4fe0c0);
    s.set(38, 20, 0x20303a);
    // Làn sương quanh chân
    s.circle(14, 33, 2.2, 0xffffff, 80);
    s.circle(26, 34, 2.6, 0xffffff, 70);
    return s;
  }
  if (id === "thach_quy") {
    // Thạch Quy (48x48): rùa đá mai phủ rêu, chậm và dày
    const s = new Surface(48, 48);
    s.ellipse(24, 41, 18, 5, 0x000000, 70);
    // Chân ngắn to
    s.rect(11 + shift, 34, 6, 7, 0x7d8c6c);
    s.rect(19 - shift, 35, 6, 6, 0x6f7f5e);
    s.rect(28 + shift, 34, 6, 7, 0x7d8c6c);
    // Đuôi ngắn
    s.tri(6, 30, 11, 28, 11, 33, 0x6f7f5e);
    // Mai đá vòm + các mảng mai
    s.ellipse(22, 27, 16, 13, 0x5c6b4e);
    s.ellipse(22, 25, 14, 11, 0x6f7f5e);
    s.line(14, 22, 30, 22, 0x4b5840, 1.4);
    s.line(22, 14, 22, 33, 0x4b5840, 1.4);
    s.line(15, 30, 29, 18, 0x4b5840, 1);
    s.line(15, 18, 29, 30, 0x4b5840, 1);
    // Rêu xanh trên mai
    s.ellipse(17, 19, 4, 2.2, 0x7fa24f);
    s.ellipse(28, 21, 3, 2, 0x8fb85a);
    s.circle(21, 30, 2, 0x7fa24f);
    // Đầu thò ra phía phải, mắt vàng đục
    s.ellipse(38, 30 + shift * 0.5, 6, 4.5, 0x8a9a78);
    s.rect(40, 28 + shift * 0.5, 2, 2, 0xe8d36a);
    s.line(37, 33 + shift * 0.5, 43, 33 + shift * 0.5, 0x4b5840, 1);
    return s;
  }
  if (id === "doc_thiem") {
    // Độc Thiềm (40x40): cóc độc tím, mắt lồi, mụn độc
    const s = new Surface(40, 40);
    s.ellipse(20, 34, 14, 4, 0x000000, 65);
    // Chân sau gập
    s.ellipse(10, 31, 5, 4, 0x56467a);
    s.rect(7 + shift, 33, 7, 2, 0x56467a);
    s.ellipse(26, 32, 4, 3, 0x6b5a90);
    s.rect(24 - shift, 34, 6, 2, 0x56467a);
    // Thân phình
    s.ellipse(19, 26, 13, 9, 0x6b5a90);
    s.ellipse(20, 30, 9, 4, 0xb9d98a);
    // Mụn độc
    for (const [x, y] of [
      [13, 22],
      [19, 20],
      [25, 23],
      [16, 27],
      [23, 27],
    ])
      s.circle(x, y, 1.6, 0x8fe35a);
    // Đầu rộng + miệng + hai mắt lồi vàng
    s.ellipse(30, 22 + shift * 0.5, 7, 5.5, 0x6b5a90);
    s.line(26, 25 + shift * 0.5, 36, 25 + shift * 0.5, 0x2a1f40, 1.2);
    s.circle(28, 17 + shift * 0.5, 3, 0xffd24c);
    s.circle(34, 17 + shift * 0.5, 3, 0xffd24c);
    s.rect(28, 16 + shift * 0.5, 1, 3, 0x20182e);
    s.rect(34, 16 + shift * 0.5, 1, 3, 0x20182e);
    // Giọt độc nhỏ
    s.circle(36, 28 + shift, 1.3, 0x8fe35a, 220);
    return s;
  }
  if (id === "hac_giao") {
    // Hắc Giao (Boss 80x72): giao long đen biếc cuộn, sừng, râu, vây lưng
    const s = new Surface(80, 72);
    s.ellipse(40, 64, 30, 8, 0x000000, 80);
    // Thân cuộn ba tầng
    s.ellipse(36, 54, 26, 9, 0x16222f);
    s.ellipse(40, 43 + shift, 21, 8, 0x1d3550);
    s.ellipse(37, 32 - shift, 15, 7, 0x24465f);
    // Vảy ánh lam
    for (let x = 18; x <= 56; x += 6) {
      s.circle(x, 54, 2, 0x2e5a7a);
      s.circle(x + 2, 43 + shift, 1.8, 0x3e7a9a);
    }
    s.circle(30, 32 - shift, 1.6, 0x4a90b0);
    s.circle(40, 33 - shift, 1.6, 0x4a90b0);
    // Vây lưng răng cưa
    for (let x = 12; x <= 52; x += 8)
      s.tri(x, 46 + shift, x + 4, 38 + shift, x + 8, 46 + shift, 0x3e7a9a);
    // Cổ và đầu giao: hàm, hai sừng, râu dài
    s.ellipse(48, 20 + shift, 13, 8, 0x1d3550);
    s.ellipse(54, 17 + shift, 9, 6.5, 0x24465f);
    s.tri(58, 17 + shift, 70, 20 + shift, 58, 24 + shift, 0x1d3550);
    s.tri(46, 12 + shift, 42, 2 + shift, 51, 11 + shift, 0xd9e3ea);
    s.tri(53, 11 + shift, 52, 1 + shift, 58, 10 + shift, 0xd9e3ea);
    s.line(66, 22 + shift, 76, 28 + shift, 0x6fc3e6, 1.4);
    s.line(66, 19 + shift, 76, 12 + shift, 0x6fc3e6, 1.4);
    // Mắt lam phát sáng + răng nanh
    s.circle(57, 15 + shift, 4, 0x6fc3e6, 80);
    s.rect(56, 14 + shift, 3, 2, 0xcff4ff);
    s.tri(62, 22 + shift, 64, 27 + shift, 60, 23 + shift, 0xffffff);
    return s;
  }
  if (id === "yeu_vuong") {
    // Linh Hư Yêu Vương (Boss bí cảnh 72x72): yêu thú tím sừng gai, mắt hoàng kim, quầng ma khí
    const s = new Surface(72, 72);
    s.ellipse(36, 64, 28, 7, 0x000000, 80);
    s.circle(36, 34, 30, 0x7a3fb0, 40);
    // Thân to, chân vuốt
    s.rect(18 + shift, 50, 7, 12, 0x3d1b5c);
    s.rect(46 - shift, 50, 7, 12, 0x3d1b5c);
    s.ellipse(36, 42, 22, 15, 0x5b2a8c);
    s.ellipse(37, 46, 15, 8, 0x7a3fb0);
    // Gai lưng
    for (let x = 18; x <= 52; x += 8) s.tri(x, 32, x + 4, 22 + shift, x + 8, 32, 0x3d1b5c);
    // Đầu + hai sừng cong + mắt hoàng kim + răng
    s.ellipse(50, 24 + shift, 12, 10, 0x5b2a8c);
    s.tri(42, 18 + shift, 36, 4 + shift, 48, 16 + shift, 0xe8d9f5);
    s.tri(54, 15 + shift, 56, 3 + shift, 61, 16 + shift, 0xe8d9f5);
    s.rect(52, 21 + shift, 4, 3, 0xffd24c);
    s.rect(45, 22 + shift, 3, 2, 0xffd24c);
    s.line(46, 30 + shift, 58, 30 + shift, 0x20102e, 1.6);
    s.tri(48, 30 + shift, 50, 35 + shift, 52, 30 + shift, 0xffffff);
    s.tri(54, 30 + shift, 56, 35 + shift, 58, 30 + shift, 0xffffff);
    return s;
  }
  // ---- Quái Nguyên Anh của Hàn Vân Lĩnh (M7.5b #506): tranh vẽ TRƯỚC khi loài vào `shared/` (id chưa có trong MONSTERS thì vô hại) ----
  if (id === "han_lang") return drawWolf(shift, WOLF_PALETTES.han_lang);
  // Sói Hóa Thần của Lang Hoang (D1 #1466 lát A1): CÙNG hình Hàn Lang (48x44), mỗi loài một bảng màu + dạng bờm + dấu riêng
  if (Object.prototype.hasOwnProperty.call(WOLF_PALETTES, id))
    return drawWolf(shift, WOLF_PALETTES[id]);
  // Quái + trùm Huyết Sát của Uy Vân Kinh (D1 #1466 chương 6): tranh RIÊNG ở atlas Hóa Thần (`buildMonsterPacks`); atlas chính chỉ có bí danh (hình mượn khi chưa có gói)
  if (Object.prototype.hasOwnProperty.call(FIENDS, id)) return drawFiend(shift, FIENDS[id]);
  if (Object.prototype.hasOwnProperty.call(SHADES, id)) return drawShade(shift, SHADES[id]);
  if (Object.prototype.hasOwnProperty.call(BLOOD_LORDS, id))
    return drawBloodLord(shift, BLOOD_LORDS[id]);
  // Hai trùm sói của Lang Hoang (D1 #1466 lát B): tranh RIÊNG, to hơn và có trang sức (atlas Hóa Thần, `buildMonsterPacks`); atlas chính chỉ có bí danh
  if (Object.prototype.hasOwnProperty.call(WOLF_LORDS, id))
    return drawWolfLord(shift, WOLF_LORDS[id]);
  // Giao tộc của Triều Khư (#1663 lát 7-A1): tranh RIÊNG ở atlas Luyện Hư (`atlas:luyen_hu`, `buildMonsterPacks`); atlas chính chỉ có bí danh
  if (Object.prototype.hasOwnProperty.call(GIAO, id)) return drawGiao(shift, GIAO[id]);
  if (Object.prototype.hasOwnProperty.call(HAI_LINH, id)) return drawHaiLinh(shift, HAI_LINH[id]);
  if (Object.prototype.hasOwnProperty.call(GIAO_LORDS, id))
    return drawGiaoLord(shift, GIAO_LORDS[id]);
  if (Object.prototype.hasOwnProperty.call(HAT_TOC, id)) return drawHat(shift, HAT_TOC[id]);
  // Quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): tranh RIÊNG ở atlas Đại Thừa (`atlas:dai_thua`, `buildMonsterPacks`); atlas chính chỉ có bí danh
  if (Object.prototype.hasOwnProperty.call(KHOI_BINH, id))
    return drawKhoiBinh(shift, KHOI_BINH[id]);
  if (Object.prototype.hasOwnProperty.call(KIEM_LINH, id))
    return drawKiemLinh(shift, KIEM_LINH[id]);
  if (Object.prototype.hasOwnProperty.call(NGU_TO, id)) return drawNguTo(shift, NGU_TO[id]);
  // Quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): tranh RIÊNG ở atlas Độ Kiếp (`atlas:do_kiep`, `buildMonsterPacks`); atlas chính chỉ có bí danh
  if (Object.prototype.hasOwnProperty.call(TAN_ANH, id)) return drawTanAnh(step, TAN_ANH[id]);
  if (id === "hao_quang_linh") return drawHaoQuang(step);
  if (id === "xich_anh_thu") return drawXichAnh(step);
  if (id === "tan_bang_lao_to") return drawTanBang(step);
  if (id === "ho_hoang_tan_hon") return drawHoHoang(step);
  if (id === "tan_hon_yeu_hoang") return drawYeuHoang(step);
  if (id === "phong_nha") {
    // Phong Nha (44x44): chim săn nanh thép, lông bạc xám, cánh dựng như lưỡi dao, mỏ và vuốt vàng kim (hệ kim, bắn đạn)
    const s = new Surface(44, 44);
    s.ellipse(22, 38, 14, 4, 0x000000, 65);
    // Chân vuốt vàng
    s.rect(18 + shift, 31, 2, 7, 0xe8c25a);
    s.rect(24 - shift, 31, 2, 7, 0xe8c25a);
    s.tri(15, 38, 21, 38, 18, 35, 0xe8c25a);
    s.tri(22, 38, 28, 38, 25, 35, 0xe8c25a);
    // Đuôi lưỡi
    s.tri(6, 31 - shift, 15, 26, 14, 34, 0x7b808c);
    s.tri(9, 36, 16, 30, 17, 35, 0x9aa0ab);
    // Thân và ngực sáng
    s.ellipse(22, 25, 11, 9, 0xc9ccd6);
    s.ellipse(25, 28, 7, 6, 0xeef0f4);
    // Cánh dựng (hai lớp lưỡi thép)
    s.tri(10, 24, 7, 6 - shift, 21, 19, 0x9aa0ab);
    s.tri(15, 22, 14, 3 - shift, 25, 18, 0xb4b9c4);
    s.tri(20, 20, 22, 4 - shift, 29, 18, 0xc9ccd6);
    s.line(10, 22, 8, 8 - shift, 0xeef0f4, 1);
    s.line(15, 20, 14, 5 - shift, 0xeef0f4, 1);
    // Đầu, mỏ quặp vàng, mắt
    s.circle(31, 17 + shift * 0.5, 6, 0xc9ccd6);
    s.tri(34, 14, 43, 19, 34, 21, 0xe8c25a);
    s.tri(39, 19, 42, 25, 37, 21, 0xb08a2a);
    s.circle(31, 14, 2.6, 0xffe066, 80);
    s.rect(30, 14, 2, 2, 0x20202a);
    s.tri(27, 12, 28, 6, 31, 11, 0x7b808c);
    return s;
  }
  if (id === "cot_tuong") {
    // Cốt Tượng (56x52): voi xương khổng lồ, chậm và đồ sộ; thân ngà xương, hốc mắt than hồng, hai ngà cong, đất khô bám chân (hệ thổ, đập đất)
    const s = new Surface(56, 52);
    s.ellipse(28, 47, 22, 5, 0x000000, 70);
    // Bốn chân to như cột
    s.rect(11 + shift, 36, 8, 11, 0x9a8a6a);
    s.rect(21 - shift, 37, 8, 10, 0xb8aa88);
    s.rect(32 + shift, 36, 8, 11, 0x9a8a6a);
    s.rect(41 - shift, 37, 7, 10, 0xb8aa88);
    s.rect(10, 45, 10, 2, 0x8a6a42);
    s.rect(31, 45, 10, 2, 0x8a6a42);
    // Thân xương: khung sườn + cột sống
    s.ellipse(26, 28, 19, 12, 0xe8dfc8);
    s.ellipse(26, 31, 14, 7, 0xcdbfa0);
    for (let x = 14; x <= 38; x += 6) s.line(x, 21, x + 1, 36, 0x5a4630, 1.5);
    s.line(10, 19 + shift * 0.5, 40, 19 + shift * 0.5, 0x8a6a42, 2);
    for (let x = 12; x <= 38; x += 6) s.tri(x, 19, x + 3, 13 + shift, x + 6, 19, 0xf4ecd8);
    // Đuôi xương
    s.line(7, 26, 3, 36 + shift, 0xcdbfa0, 2);
    s.circle(3, 37 + shift, 2, 0xe8dfc8);
    // Đầu sọ voi, vòi xương, hai ngà
    s.ellipse(42, 22 + shift * 0.5, 10, 9, 0xe8dfc8);
    s.ellipse(46, 25, 4, 7, 0xcdbfa0);
    s.line(50, 28, 52, 38, 0xcdbfa0, 3);
    s.tri(40, 28, 54, 33 + shift * 0.5, 41, 31, 0xfff4d8);
    s.tri(43, 29, 55, 40, 45, 32, 0xfff4d8);
    s.ellipse(41, 16 + shift, 5, 4, 0xcdbfa0);
    // Hốc mắt than hồng
    s.circle(44, 20 + shift * 0.5, 3.2, 0x3a2a1c);
    s.rect(43, 19 + shift * 0.5, 2, 2, 0xff5a3a);
    // Đất khô bám + tuyết phủ lưng và đầu (Hàn Vân Lĩnh: "xương voi phủ tuyết")
    s.circle(16, 44, 2, 0x8a6a42);
    s.circle(36, 45, 2.4, 0x8a6a42);
    s.ellipse(22, 17 + shift * 0.5, 9, 2.2, 0xffffff, 235);
    s.ellipse(33, 16 + shift * 0.5, 4, 1.8, 0xf2f9ff, 235);
    s.ellipse(41, 12 + shift, 4, 1.8, 0xffffff, 235);
    s.circle(14, 30, 1.6, 0xffffff, 200);
    s.circle(29, 33, 1.4, 0xffffff, 200);
    return s;
  }
  if (id === "doc_tuoc") {
    // Độc Tước (36x36): sẻ độc nhỏ, lông lục thẫm, bụng vàng nhạt, túi độc tím phát sáng ở cổ họng, mỏ cam (hệ mộc, bắn đạn độc)
    const s = new Surface(36, 36);
    s.ellipse(18, 31, 11, 3, 0x000000, 60);
    // Chân mảnh
    s.rect(15 + shift, 26, 1, 5, 0xe8a33a);
    s.rect(20 - shift, 26, 1, 5, 0xe8a33a);
    // Đuôi
    s.tri(4, 24 - shift, 12, 19, 12, 27, 0x3f6e34);
    s.tri(6, 27, 12, 22, 13, 28, 0x5f9a4a);
    // Thân và bụng
    s.ellipse(18, 20, 10, 8, 0x5f9a4a);
    s.ellipse(20, 23, 7, 5, 0xd7e89a);
    // Cánh
    s.tri(9, 20, 6, 10 - shift, 20, 16, 0x3f6e34);
    s.tri(13, 18, 13, 8 - shift, 22, 15, 0x4f8640);
    // Đầu, mỏ cam, mắt đỏ
    s.circle(26, 14 + shift * 0.5, 5, 0x5f9a4a);
    s.tri(29, 12, 36, 15, 29, 18, 0xe8a33a);
    s.circle(26, 12, 2, 0xff4d5a, 70);
    s.rect(25, 12, 2, 2, 0x20182e);
    // Túi độc tím ở cổ họng + giọt độc
    s.circle(27, 20, 2.6, 0x9a5fc8);
    s.circle(27, 20, 4.2, 0xbf8aff, 60);
    s.circle(33, 21 + shift, 1.1, 0x8fe35a, 220);
    return s;
  }
  if (id === "thien_han_vuong") {
    // Thiên Hàn Vương (Boss 88x80): sư tử băng khổng lồ, bờm tinh thể, mão băng, mắt lam phát sáng, quầng hàn khí (hệ thủy, trùm đội 3-4 người)
    const s = new Surface(88, 80);
    s.ellipse(44, 72, 34, 8, 0x000000, 85);
    s.circle(44, 38, 36, 0x6fc3e6, 38);
    // Đuôi có túm băng
    s.line(8, 40, 3, 56 + shift, 0x4a86b8, 3);
    s.tri(2, 52 + shift, 9, 52 + shift, 5, 64 + shift, 0xcfeeff);
    // Bốn chân vuốt
    s.rect(18 + shift, 56, 9, 14, 0x24507a);
    s.rect(32 - shift, 57, 9, 13, 0x2d5f8c);
    s.rect(50 + shift, 56, 9, 14, 0x24507a);
    s.rect(63 - shift, 57, 8, 13, 0x2d5f8c);
    s.tri(17, 70, 28, 70, 22, 66, 0xe6f6ff);
    s.tri(62, 70, 73, 70, 67, 66, 0xe6f6ff);
    // Thân đồ sộ + bụng sáng
    s.ellipse(40, 46, 29, 17, 0x2d5f8c);
    s.ellipse(42, 52, 20, 9, 0x4a86b8);
    // Bờm tinh thể: hai hàng gai băng quanh cổ và lưng
    for (let x = 14; x <= 52; x += 7)
      s.tri(x, 33 + shift * 0.5, x + 4, 20 + shift, x + 8, 33, 0x8fd0ee);
    for (let x = 18; x <= 56; x += 7) s.tri(x, 30, x + 3, 22 - shift, x + 6, 30, 0xcfeeff);
    s.ellipse(58, 30 + shift * 0.5, 17, 15, 0x8fd0ee);
    for (let a = 0; a < 9; a++) {
      const ang = -Math.PI * 0.95 + (a * Math.PI * 1.05) / 8;
      const bx = 58 + Math.cos(ang) * 15;
      const by = 30 + Math.sin(ang) * 14;
      s.tri(
        bx - 3,
        by,
        bx + 3,
        by,
        bx + Math.cos(ang) * 9,
        by + Math.sin(ang) * 9 + shift * 0.5,
        0xcfeeff,
      );
    }
    // Mặt: mõm, mão băng ba mũi, mắt lam, răng nanh
    s.ellipse(63, 33 + shift * 0.5, 10, 8, 0x4a86b8);
    s.ellipse(70, 37 + shift * 0.5, 7, 5, 0x6aa0cc);
    s.tri(54, 18 + shift, 57, 4 + shift, 60, 17 + shift, 0xffffff);
    s.tri(60, 17 + shift, 64, 1 + shift, 68, 17 + shift, 0xe6f6ff);
    s.tri(68, 18 + shift, 72, 5 + shift, 74, 19 + shift, 0xffffff);
    s.circle(64, 28 + shift * 0.5, 5, 0x9ff0ff, 80);
    s.rect(63, 27 + shift * 0.5, 4, 3, 0xeaffff);
    s.circle(73, 34 + shift * 0.5, 1.4, 0x20303a);
    s.line(64, 41 + shift * 0.5, 76, 41 + shift * 0.5, 0x10203a, 1.5);
    s.tri(66, 41 + shift * 0.5, 68, 47 + shift * 0.5, 70, 41 + shift * 0.5, 0xffffff);
    s.tri(72, 41 + shift * 0.5, 74, 47 + shift * 0.5, 76, 41 + shift * 0.5, 0xffffff);
    // Hàn khí quanh chân
    s.circle(24, 70, 3, 0xffffff, 80);
    s.circle(52, 72, 3.4, 0xffffff, 70);
    return s;
  }
  if (id === "thanh_xa") {
    // Thanh Xà (trùm CẦM ĐƯỜNG nhỏ ở Lạc Hà, CD5 #1065; 64x64): rắn XANH uốn chữ S, bụng vàng nhạt, KHÔNG sừng. Khác Xích Mãng (đỏ cuộn tháp, có sừng) để người chơi không lẫn
    // hai trùm cùng họ rắn; màu thân khớp `MONSTERS.thanh_xa.color` (0x3a8c4a) và hạt hiệu ứng `MONSTER_FX_TINT.thanh_xa` (0x4fd06a).
    const s = new Surface(64, 64);
    s.ellipse(32, 56, 24, 6, 0x000000, 70);
    // Thân: các đốt tròn dọc một đường lượn sóng từ đuôi (trái dưới) lên cổ (phải), to dần về phía đầu; vảy xen kẽ hai sắc xanh
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const x = 7 + t * 40;
      const y = 47 - t * 14 + Math.sin(t * Math.PI * 3) * 7 + shift * 0.4 * Math.sin(t * Math.PI);
      const r = 3.2 + t * 3.4;
      s.circle(x, y + 1.2, r, 0x1f5c2e);
      s.circle(x, y, r - 0.6, i % 2 === 0 ? 0x3a8c4a : 0x4fa35e);
      if (i % 3 === 1) s.circle(x, y + r * 0.4, 1.1, 0xe8e0a0);
    }
    // Đầu hình thoi nhọn + mõm, mắt hổ phách có đồng tử dọc, lưỡi chẻ đỏ
    s.ellipse(52, 30 + shift, 9, 6.5, 0x3a8c4a);
    s.ellipse(59, 32 + shift, 5.5, 3.6, 0x57b567);
    s.tri(46, 26 + shift, 50, 20 + shift, 54, 26 + shift, 0x2f7a3f);
    s.circle(55, 28 + shift, 2.2, 0xffd24a);
    s.rect(55, 26.5 + shift, 1, 3, 0x1a1a1a);
    s.line(62, 33 + shift, 64, 34 + shift, 0xe0455a, 1.2);
    s.line(62, 33 + shift, 64, 32 + shift, 0xe0455a, 1);
    // Vảy ngực vàng nhạt dưới cằm
    s.ellipse(54, 36 + shift, 5, 1.6, 0xe8e0a0);
    return s;
  }
  if (id !== "mang") throw new Error(`Chưa có tranh quái: ${id}`);
  // Xích Mãng (Boss 64x64)
  const s = new Surface(64, 64);
  s.ellipse(32, 54, 24, 7, 0x000000, 80);
  // Thân mãng xà cuộn 3 tầng đỏ thẫm + vảy vàng
  s.ellipse(30, 46, 20, 8, 0x8f1d21);
  s.ellipse(32, 37 + shift, 16, 7, 0xb3262a);
  s.ellipse(30, 27 - shift, 12, 6, 0xc93236);
  for (let x = 18; x <= 44; x += 6) {
    s.circle(x, 46, 2, 0xe8c25a);
    s.circle(x + 2, 37 + shift, 1.8, 0xe8c25a);
  }
  // Cổ & đầu rắn hổ mang bành + sừng linh thú
  s.ellipse(35, 16 + shift, 11, 8, 0x8f1d21);
  s.circle(37, 14 + shift, 7, 0xb3262a);
  s.tri(33, 8 + shift, 30, 2 + shift, 36, 8 + shift, 0xe8c25a);
  s.tri(39, 8 + shift, 38, 2 + shift, 42, 8 + shift, 0xe8c25a);
  // Mắt hoàng kim + lưỡi chẻ
  s.rect(40, 12 + shift, 3, 2, 0xffe066);
  s.line(44, 16 + shift, 52, 15 + shift, 0xff4d6d, 1.5);
  s.line(52, 15 + shift, 55, 13 + shift, 0xff4d6d, 1);
  s.line(52, 15 + shift, 55, 17 + shift, 0xff4d6d, 1);
  return s;
}

/**
 * Tư thế chiến đấu của yêu thú, suy từ khung `move` (biến thể bằng biến đổi + màu, KHÔNG vẽ lại từng khung để atlas không phình;
 * thiết kế M5 mục 8). Quái vẽ quay sang PHẢI (client lật khi nhìn trái).
 *   atk-0 dồn lực (co lại, lùi), atk-1 vồ (giãn ra, lao tới, vệt vuốt);
 *   hurt chớp trắng + giật lùi (1 khung);
 *   die-0..3: giật lùi chớp trắng -> đổ bẹp xám -> nằm tối -> tan thành điểm sáng.
 */
/**
 * Khung quái DÙNG TRONG GAME (atlas chính + gói quái): bản TỰ LÀM cho các quái / trùm đã được người dùng duyệt (QUYET_DINH_M3 mục 81, 14/12/2026:
 * `DUYET_DO_HOA.json` Q-01..10, Q-13..18, T-01..04 = T), bản cũ cho quái chưa có bản tự làm. Tư thế đánh / trúng đòn / ngã (`drawMonsterPose`) dựng từ CHÍNH khung này.
 */
function drawMonsterFrameGame(id, step) {
  return QUAI_TU_LAM[id] ? drawMonsterFrameTuLam(id, step) : drawMonsterFrame(id, step);
}

function drawMonsterPose(id, pose) {
  const base = drawMonsterFrameGame(id, 0);
  const w = base.w;
  const h = base.h;
  switch (pose) {
    case "atk-0":
      return base.warp({ sx: 0.92, sy: 1.08, dx: -1 });
    case "atk-1": {
      const s = base.warp({ sx: 1.18, sy: 0.92, dx: Math.round(w * 0.06) });
      // Vệt vuốt phía trước
      const x0 = w - 9;
      const y0 = Math.round(h * 0.28);
      for (let i = 0; i < 3; i++)
        s.line(x0 + i * 2, y0 + i * 3, x0 + 5 + i * 2, y0 + 9 + i * 3, 0xffffff, 1.2, 210);
      return s;
    }
    case "hurt":
      return base.warp({ sx: 0.94, sy: 1.04, dx: -2 }).recolor({ white: 0.6 });
    case "die-0":
      return base.warp({ sx: 0.94, sy: 1.04, dx: -3 }).recolor({ white: 0.6 });
    case "die-1":
      return base.warp({ sx: 1.1, sy: 0.7, dx: -3 }).recolor({ gray: 0.5 });
    case "die-2":
      return base
        .warp({ sx: 1.2, sy: 0.35, dx: -3 })
        .recolor({ gray: 0.6, dark: 0.45, alpha: 0.8 });
    case "die-3": {
      // Tan thành điểm sáng: thân mờ gần hết + vài đốm hồn bay lên (vị trí tất định theo id)
      const s = base
        .warp({ sx: 1.2, sy: 0.2, dx: -3 })
        .recolor({ gray: 0.7, dark: 0.5, alpha: 0.25 });
      const r = rng(id.length * 7919 + id.charCodeAt(0));
      for (let i = 0; i < 6; i++) {
        const px = w * 0.2 + r() * w * 0.6;
        const py = h * 0.78 - r() * h * 0.4;
        s.circle(px, py, 1 + r() * 1.2, i % 2 ? 0xffffff : 0xbfe8ff, 220 - i * 20);
      }
      return s;
    }
    default:
      throw new Error(`Tư thế yêu thú lạ: ${pose}`);
  }
}
const MONSTER_POSES = ["atk-0", "atk-1", "hurt", "die-0", "die-1", "die-2", "die-3"];

// ---------------- 4. Vẽ vật phẩm (24x24) & Hiệu ứng ----------------

/** Bảng màu trang bị: kiếm [thân, lưỡi, chuôi, độ dày], pháp bào [vải, viền], hộ phù [thân, linh văn]. */
const SWORDS = {
  lang_nha_kiem: [0xdce6ef, 0xffffff, 0x7a6548, 3.2],
  hac_ho_kiem: [0x564b40, 0xe8a838, 0x2b221b, 3.2],
  xich_mang_kiem: [0xe04838, 0xffd34d, 0x781818, 3.2],
  suong_vu_kiem: [0x5d8fa5, 0xeaf6fa, 0x2c4a5a, 2.4], // mỏng như sương; thân đậm hơn màu nền ô túi (def.color 0xa9cfdc) để không chìm
  huyen_quy_kiem: [0x56674a, 0xc9d36a, 0x2f3a28, 4.4], // dày nặng
  hac_giao_kiem: [0x24465f, 0x6fc3e6, 0x16222f, 3.4],
  han_vu_kiem: [0x6fa9cf, 0xf2fbff, 0x2c4a6a, 2.6], // Nguyên Anh (M7.5c): lưỡi băng mảnh, mép trắng
  kiem_nanh_nguyet: [0xc4cfe0, 0xffffff, 0x3a4658, 2.8], // Hóa Thần (D1 lát A2): bảng màu dự phòng; hình RIÊNG đao cong nanh trăng ở nhánh `kiem_nanh_nguyet` (B 29/11)
  kiem_giac_giao: [0xcfe6f2, 0xffffff, 0x2f5f95, 3.0], // Luyện Hư (#1663 lát 7-B1): bảng màu dự phòng; hình RIÊNG kiếm sừng giao pha lê ở nhánh `kiem_giac_giao` (B 30/11)
  kiem_hat_vi: [0x4a5a3a, 0xb8e070, 0x1f2a1f, 3.0], // Hợp Thể (#1663 lát 8-B1): bảng màu dự phòng; hình RIÊNG ở nhánh `kiem_hat_vi` (B 30/11)
  kiem_pha_an: [0xf0ece0, 0xffffff, 0x4a5568, 2.8], // Độ Kiếp (#1703 lát 10-B, ẢNH TẠM bằng bảng màu): lưỡi trắng ngà như xương hổ, mép sáng
  kiem_tan_y: [0xcfd8e4, 0xffffff, 0x3a4658, 2.6], // Đại Thừa (#1703 lát 9-B1, bảng màu dự phòng; hình RIÊNG ở nhánh `kiem_tan_y` (B 1/12)): lưỡi mỏng thép xám, mép trắng
};
const ROBES = {
  tho_nhung_bao: [0xe9e1cf, 0x4ba368],
  hac_ho_bao: [0x3a3028, 0xe8a838],
  xich_lan_bao: [0xa32a22, 0xffd34d],
  suong_ho_bao: [0x7fa6b8, 0x2f5f78], // vải đậm hơn màu nền ô túi (def.color 0xd9e7ec)
  quy_giap_bao: [0x49573f, 0xc9d36a],
  giao_lan_bao: [0x1d3550, 0x6fc3e6],
  han_lang_bao: [0x7fa6c8, 0x1f4f8f], // Nguyên Anh (M7.5c): vải xanh băng đậm hơn nền ô túi
  bao_huyet_nguyet: [0xa85a4a, 0xe8c25a], // Hóa Thần (D1 lát A2): bảng màu dự phòng; hình RIÊNG áo choàng cổ lông sói + trăng khuyết ở nhánh `bao_huyet_nguyet` (B 29/11)
  bao_lan_giao: [0x2f5f95, 0x8fc0d8], // Luyện Hư (#1663 lát 7-B1): bảng màu dự phòng; hình RIÊNG áo ghép vảy giao ở nhánh `bao_lan_giao` (B 30/11)
  bao_sa_giap: [0x9a7a4a, 0xe8d08a], // Hợp Thể (#1663 lát 8-B1): bảng màu dự phòng; hình RIÊNG ở nhánh `bao_sa_giap` (B 30/11)
  bao_hao_quang: [0x7f8a9c, 0xf2e6b0], // Độ Kiếp (#1703 lát 10-B, ẢNH TẠM): áo khoen xích xám xanh, viền vàng nhạt hào quang
  bao_khoi_giap: [0x8a919c, 0xd8dee6], // Đại Thừa (#1703 lát 9-B1, bảng màu dự phòng; hình RIÊNG ở nhánh `bao_khoi_giap` (B 1/12)): áo ghép giáp khôi lỗi xám thép, viền sáng
};
const TALISMANS = {
  lang_nha_phu: [0x9c9585, 0x9fd0ea],
  ho_hon_phu: [0x6b5a44, 0xffd34d],
  mang_dam_phu: [0xc0392b, 0xffb23f],
  ho_tam_phu: [0x8fb4c4, 0xeaf6fa],
  quy_tuc_phu: [0x6e8060, 0xc9d36a],
  giao_long_phu: [0x2e5a7a, 0x6fc3e6],
  phong_nha_phu: [0x9aa0ab, 0xe8c25a], // Nguyên Anh (M7.5c): phù thép, linh văn vàng kim
  phu_hon_thien_lang: [0x7fb8aa, 0xeaf6f2], // Hóa Thần (D1 lát A2): bảng màu dự phòng; hình RIÊNG phù mặt sói ở nhánh `phu_hon_thien_lang` (B 29/11)
  phu_cot_long: [0xb87a6a, 0xf2d6c8], // Luyện Hư (#1663 lát 7-B1): bảng màu dự phòng; hình RIÊNG phù đốt long huyết ở nhánh `phu_cot_long` (B 30/11)
  kim_sa_phu: [0xd0b04a, 0x5a2a7a], // Hợp Thể (#1663 lát 8-B1): bảng màu dự phòng; hình RIÊNG ở nhánh `kim_sa_phu` (B 30/11)
  phu_phong_an: [0xf2e6b0, 0x5a4a2a], // Độ Kiếp (#1703 lát 10-B, bảng màu dự phòng; hình RIÊNG ở nhánh `phu_phong_an` (B 1/12)): phù mảnh hào quang vàng nhạt, nét khắc nâu sẫm
  phu_khoi_hach: [0x9ad0e8, 0x2a4a6a], // Đại Thừa (#1703 lát 9-B1, bảng màu dự phòng; hình RIÊNG ở nhánh `phu_khoi_hach` (B 1/12)): phù lõi khôi lỗi trong suốt xanh băng, tia sét sẫm
};

// Đồ ba ô RIÊNG của chủ (M7.4, shared/src/owner-gear.ts): hài, ngọc bội, pháp bảo: [màu chính, màu phụ]. Hình tạm vẽ bằng code, đổi màu theo bậc.
const BOOTS = {
  ho_bo_ngoa: [0xc99636, 0x6e5a2a],
  mang_hanh_ngoa: [0x4f7a3c, 0x2f4a24],
  suong_van_ngoa: [0xa9c6d8, 0xeaf6fa],
  giao_anh_ngoa: [0x2e5a7a, 0x6fc3e6],
  tuyet_hanh_ngoa: [0xa4c4d8, 0x2f5f9a], // Nguyên Anh (M7.5c): hài tuyết, miệng và đế xanh sẫm
  huyet_anh_ngoa: [0xa83a48, 0x3e1820], // Hóa Thần (D1 lát D2): bảng màu dự phòng; hình RIÊNG hài tàn ảnh ở nhánh `huyet_anh_ngoa` (B 29/11)
  trieu_hanh_ngoa: [0x4f8aa0, 0xd8f0f8], // Luyện Hư (#1663 lát 7-B1): bảng màu dự phòng; hình RIÊNG hài mũi sóng có vây ở nhánh `trieu_hanh_ngoa` (B 30/11)
  sa_hanh_ngoa: [0xb08a4a, 0xf0e0a8], // Hợp Thể (#1663 lát 8-B1): bảng màu dự phòng; hình RIÊNG ở nhánh `sa_hanh_ngoa` (B 30/11)
  thien_giai_ngoa: [0xc8c0a0, 0xf6f0d8], // Độ Kiếp (#1703 lát 10-B, bảng màu dự phòng; hình RIÊNG ở nhánh `thien_giai_ngoa` (B 1/12)): hài khoen xích + hào quang vàng xám, miệng sáng
  hanh_quan_ngoa: [0x8a919c, 0xe0e6ee], // Đại Thừa (#1703 lát 9-B1, bảng màu dự phòng; hình RIÊNG ở nhánh `hanh_quan_ngoa` (B 1/12)): hài mảnh giáp khôi lỗi xám thép, miệng sáng
};
const JADES = {
  tho_nguyet_boi: [0xe6e0cc, 0xb8b09a],
  mang_tinh_boi: [0x6fa05a, 0x3c5e2c],
  suong_linh_boi: [0xa4c4d8, 0xe6f1f5],
  giao_chau_boi: [0x3a6e92, 0x7fd0f0],
  han_tinh_boi: [0xbfe4f6, 0x3a86b8], // Nguyên Anh (M7.5c): sao băng sáu cánh
  huyet_tinh_boi: [0xc04a58, 0xffc0c8], // Hóa Thần (D1 lát D2, ẢNH TẠM): tinh thể thoi đỏ, vân sáng
  vong_xuyen_boi: [0x3a7a9a, 0xbfe8f4], // Luyện Hư (#1663 lát 7-B1): bảng màu dự phòng; hình RIÊNG ngọc lục giác ba nét sóng ở nhánh `vong_xuyen_boi` (B 30/11)
  tu_sa_boi: [0x8a4ab0, 0xe0c0f0], // Hợp Thể (#1663 lát 8-B1): bảng màu dự phòng; hình RIÊNG ở nhánh `tu_sa_boi` (B 30/11)
  thien_mon_boi: [0xb8d4ec, 0xf4faff], // Độ Kiếp (#1703 lát 10-B, bảng màu dự phòng; hình RIÊNG ở nhánh `thien_mon_boi` (B 1/12)): ngọc lông bằng gãy trong suốt xanh băng, sợi sáng giữa
  tuong_lenh_boi: [0x9ad0e8, 0xe8f6ff], // Đại Thừa (#1703 lát 9-B1, bảng màu dự phòng; hình RIÊNG ở nhánh `tuong_lenh_boi` (B 1/12)): ngọc lõi khôi lỗi xanh băng, vân sáng
};
const TREASURE_ICONS = {
  ho_than_an: [0x6a8caf, 0xd8e6f2],
  hap_linh_chau: [0x7a6ac8, 0xd6ccff],
  xich_diem_an: [0xc8503a, 0xffb08a],
  han_bang_an: [0x7ab8e0, 0xe6f6ff],
  dinh_tam_chung: [0xc9a24a, 0xfff0b0],
  phong_hanh_boi: [0x9ad0b8, 0xe6fff4],
};

// Kinh quyển của 12 chiêu (M7.4, shared/src/books.ts: id `kinh_<chiêu>`): [màu bìa theo hệ, màu phụ]. Hình tạm vẽ bằng code.
const BOOKS = {
  kinh_hoa_van_kiem: [0xd9433b, 0xffd0a0],
  kinh_bon_thach_quyen: [0xa8803a, 0xf0d9a0],
  kinh_ung_trao: [0xc8ccd4, 0x8a93a0],
  kinh_trong_nhac_tram: [0x8f6a2e, 0xe6c98a],
  kinh_huyen_bang_chi: [0x9fd0ea, 0xe6f6ff],
  kinh_kim_chung_trao: [0xb8bcc8, 0xf2e6a0],
  kinh_bich_thuy_hoi_xuan: [0x3b7bd9, 0xbfe0ff],
  kinh_phieu_phong_bo: [0x9ad0b8, 0xe6fff4],
  kinh_thanh_tung_phi_cham: [0x5e9a4a, 0xd0f0b8],
  kinh_lac_tuyet_phan_phi: [0x7ab8e0, 0xffffff],
  kinh_cuu_cung_khon_sat: [0x8a6a2a, 0xffd34d],
  kinh_me_tung_bo: [0x6fbfa0, 0xe6fff4],
  // Đợt 2 (Nguyên Anh, #654): màu bìa theo hệ như đợt 1, nhưng MỖI quyển có dấu riêng giữa bìa (phần tử thứ ba) để không trùng pixel với quyển cùng hệ.
  // Hình có TRƯỚC vật phẩm trong `shared/` (id chưa có trong ITEMS thì vô hại; Dev D thêm chiêu + quyển sau, atlas.test.ts đòi icon cho mọi vật phẩm).
  kinh_han_quang_tien: [0x9fd0ea, 0xe6f6ff, "tien"],
  kinh_bach_kim_trao: [0xc8ccd4, 0x5a626e, "trao"],
  kinh_van_thach_tran: [0xa8803a, 0xf0d9a0, "tran"],
  kinh_bang_hoa_loan: [0xa8dcf0, 0xffffff, "hoa"],
  kinh_liet_hoa_kiem: [0xd9433b, 0xffd0a0, "kiem"],
  kinh_van_hanh_bo: [0x9ad0b8, 0xe6fff4, "bo"],
  // Kim + Thổ (CT6 lát 1, A): màu bìa theo hệ; chiêu kiếm có dấu "kiem" như đợt 2
  kinh_thanh_van_kiem_khi: [0xb8bcc8, 0xf2e6a0, "kiem"],
  kinh_ban_thach_ho_the: [0x8f6a2e, 0xe6c98a],
  kinh_thu_thuy_kiem_anh: [0xa8c4d8, 0xe6f6ff, "kiem"],
  kinh_liet_dia_nhat_quyen: [0xa8803a, 0xf0d9a0],
  kinh_phan_nhac_tram: [0x8a6a2a, 0xffd34d, "kiem"],
  kinh_van_kiem_quy_tong: [0xc8ccd4, 0x5a626e, "kiem"],
  // Chiêu dạng mới (CT9 lát 1, A): bìa theo hệ; Lôi vàng nhạt, Âm tím sẫm
  kinh_doc_dang_phuc: [0x4f8a4e, 0xc4e6b0],
  kinh_phi_kiem_tam_lien: [0xb8bcc8, 0xa8e0b8, "kiem"], // phi kiếm: viền ngọc bích (trước đây GIỐNG HỆT Thanh Vân Kiếm Khí, #1303)
  kinh_liet_diem_tran: [0xd9433b, 0xffd0a0, "tran"],
  kinh_loi_lien_chau: [0xe0c850, 0xfff6b0],
  kinh_hon_phien_tuong: [0x5a3a7a, 0xc9a8e6, "tran"],
  kinh_pha_son_nhat_kich: [0x8f6a2e, 0xe6c98a, undefined, 1], // salt 1: ấn mặc định chỉ lệch 9 điểm so với Trọng Nhạc Trảm (ngưỡng 10, #1303)
  // Mộc + Thủy (CT7 #1052): màu bìa theo hệ, dấu tròn (không mark để tránh chữ). Dev E thêm chiêu + quyển, atlas.test.ts đòi icon cho mọi vật phẩm.
  kinh_hu_thuy_chuong: [0x3b7bd9, 0xbfe0ff],
  kinh_trien_xa_thu: [0x5e9a4a, 0xd0f0b8],
  kinh_hac_sa_doc_chuong: [0x4f8a4e, 0xc4e6b0],
  kinh_thi_doc_am_chuong: [0x2f6ab8, 0xa8d4f0],
  kinh_thiem_to_cong: [0x6fae5a, 0xd8ecc0],
  kinh_doan_truong_chi_phap: [0x3f7a44, 0xb4dca0],
  kinh_kho_moc_phung_xuan_quyet: [0x7ab866, 0xe0f0cc],
  // Mộc (CT17 lát 2, G): bìa xanh theo hệ, không dấu
  kinh_me_hon_huong_quyet: [0x5a8f52, 0xd4ecc4],
  kinh_man_da_hoa_kinh: [0x84b86c, 0xe2f0d2],
  // Hỏa / Băng / Âm / Lôi / Phong (CT8 lát 1, A): bìa theo hệ, không dấu để tránh chữ
  kinh_liet_diem_chuong: [0xd9433b, 0xffd0a0],
  kinh_xich_tuoc_phu: [0xc8352c, 0xffe0a8],
  kinh_han_bang_nhat_chuong: [0x6fb8e8, 0xe6f6ff],
  kinh_minh_anh_phuc_chuong: [0x4a2f6a, 0xc9a8e6],
  kinh_loi_dinh_nhat_miet: [0xe0c850, 0xfff6b0],
  kinh_hoi_phong_lien_chuong: [0x6fc0a8, 0xe6fff6],
  // Nguyên Anh, Địa phẩm (CT8 lát 2, A): Lôi x2, Phong, Âm, Hỏa; cùng quy ước màu theo hệ, không dấu
  kinh_thien_la_loi_cam: [0xe0c850, 0xfff6b0, "tran"],
  kinh_chuong_tam_loi_bao: [0xd8b83c, 0xfffbc0],
  kinh_bach_thu_khieu_phong: [0x5fb89a, 0xe6fff6],
  kinh_minh_vu_lac_hon: [0x3f2a5e, 0xc9a8e6],
  kinh_phuong_minh_cau_hoang: [0xd9433b, 0xffe0a8],
  // Hóa Thần (D1 #1466 lát C): sách của sói Lang Hoang; hình tạm theo bảng màu (hỏa đỏ cam, kim bạc, thổ vàng đất)
  kinh_xich_luyen_doan_hon: [0xc8452f, 0xffd9a8],
  kinh_tam_kiem_vo_hinh: [0xaab4c4, 0xf4f8ff],
  kinh_thai_son_ap_dinh: [0xa8803a, 0xf0d9a0],
  // Hóa Thần (D1 #1466 lát F): sách của quái Uy Vân Kinh; hỏa đỏ sẫm (hút máu), hỏa đen tro (lửa thi), thủy đỏ máu (lồng máu)
  kinh_huyet_ma_thon_thien: [0xa02a2a, 0xffc8b8],
  kinh_am_hoa_thieu_cot: [0x4a3a3a, 0xe8a070],
  kinh_huyet_lao_khon_thien: [0x7a2a4a, 0xf0b8d0],
  // Luyện Hư (#1663 lát 7-B2): sách của quái Triều Khư; băng lam nhạt (vùng băng), âm tím sẫm (đạn xuyên), thủy lục xám (giáp), âm đen xanh (trăng đen)
  kinh_thai_am_han_vuc: [0x5f9fd0, 0xe6f4ff, "han_vuc"], // dấu vẽ tay (B 30/11): tinh thể băng lớn + hai mảnh nhỏ (vùng băng)
  kinh_cuu_minh_truy_hon: [0x5a3a7a, 0xd0b0f0, "xuyen"], // dấu vẽ tay: đạn hồn sao chổi xuyên qua một vòng
  kinh_quy_xa_ho_the: [0x3f7f8f, 0xc8eef0, "ho_the"], // dấu vẽ tay: mai rùa vòm + rắn bò quanh đáy
  kinh_am_nguyet_phuoc_hon: [0x2a2a4a, 0xa8b8f0, "nguyet"], // dấu vẽ tay: trăng khuyết ôm một đốm hồn
  // Hợp Thể (#1663 lát 8-B2): sách của quái U Hồn Điện; mộc lục thẫm (độc hoa), thổ vàng cát (bão cát), thổ nâu cát (giáp)
  kinh_doc_hoa_khai_no: [0x4a6a3a, 0xc8a0e8, "doc_hoa"], // dấu vẽ tay (B 30/11): hoa năm cánh tím quanh nhụy sáng, giọt độc xanh lục nhỏ xuống
  kinh_bao_cat_phong_toa: [0xb08a4a, 0xf0e0a8, "bao_cat"], // dấu vẽ tay: vòng xoáy cát (ba cung xoắn thu nhỏ vào tâm) cùng vài hạt cát bay ra
  kinh_giap_cat_ho_the: [0x8a6a3a, 0xe0c88a, "giap_cat"], // dấu vẽ tay: khiên nhọn đáy có hai đợt sóng đụn cát chạy ngang, vài hạt cát quanh
  // Đại Thừa + Độ Kiếp (#1703 lát 11-A): sách của quái Kiếm Trạch (kim bạc, thổ xám đá, âm tím tối) và Thiên Môn Hạ (hỏa đỏ xích, kim trắng sáng, lôi xanh tím); bìa theo hệ, CHƯA có dấu vẽ tay (B vẽ khi rảnh)
  kinh_van_kiem_quy_phong: [0x7a8aa0, 0xe8f0ff],
  kinh_khoi_loi_ho_phap: [0x6a6a5a, 0xc8c0a8],
  kinh_am_binh_khoa_tran: [0x3a2a5a, 0xa890d8],
  kinh_xich_phong_an_toa: [0x8a2a2a, 0xf0a890],
  kinh_hao_quang_chieu_the: [0xb8b098, 0xfffbe8],
  kinh_loi_kiep_giang_the: [0x3a4a8a, 0xc8d8ff],
  // Vô sắc (CT8 lát 3, A): bìa xám trắng, không dấu
  kinh_huyet_anh_xuyen_tam: [0x8a8f98, 0xe8ecf2],
  kinh_su_tu_hong: [0x9a9288, 0xf0e8d8],
  kinh_cam_long_khau: [0x7d8590, 0xdde4ec],
  kinh_hoa_huyet_phe_nguyen: [0x8c7f88, 0xeadde6],
  kinh_long_tuong_ho_the: [0xa89c78, 0xf4ecd0],
  // Kim / Thổ (CT17 lát 1, G): bìa theo hệ (kim 0xc8ccd4, thổ 0xa8803a)
  kinh_kim_thoa_xuyen_tam: [0xc8ccd4, 0xf2e6a0],
  kinh_thuc_giap_phi_tan: [0xc8ccd4, 0x8a93a0],
  kinh_thiet_sa_chuong: [0xa8803a, 0xe6c98a],
  kinh_chuong_vu_phong_lam: [0xa8803a, 0xd8cc9a],
  // Lôi (CT15 đợt 2, #1185, D): bìa theo hệ Lôi (vàng); dấu ấn sinh tự động từ id (#1303)
  kinh_loi_hoa_pha_ta_chuong: [0xe0b040, 0xfff0b0],
  kinh_chan_hon_loi_phap: [0xc8b83c, 0xe6dcff],
  // Vô sắc (CT17 lát 3, G): bìa xám theo hệ none, không dấu (ba tone riêng để không trùng pixel)
  kinh_huyet_trao_pha_mach: [0x9a7070, 0xf0d0d0],
  kinh_bach_cot_hong_nhan: [0x888888, 0xf0e8e8],
  kinh_niep_hon_doat_phat: [0x706878, 0xe0d8e8],
  // Âm (CT16 đợt 2, #1186, E; lô 1 vẽ TRƯỚC dữ liệu): bìa tím đen theo hệ Âm, mỗi quyển một sắc riêng (mực, đêm, kinh mạch độc, vuốt cào); dấu ấn sinh tự động từ id (#1303),
  // riêng "Tịch Dạ Kiếm Quyết" (kiếm đêm tách bóng) có dấu kiếm
  kinh_thuc_hon_nhat_chi: [0x2e2440, 0xb8a0d8],
  kinh_tich_da_phan_anh: [0x3a3456, 0xa8b0e0, "kiem"],
  kinh_kho_mach_dan_luu: [0x322a3a, 0x7fbf9a],
  // "Thực Phách Âm Trảo" (cg2, thay hai quyển cg4 / cg5 đã bỏ theo quy tắc mục 8 `docs/PHAN_CONG_CHIEU_THUC.md`): ba vệt vuốt cào, bìa tím rượu, vệt trảo hồng tro
  kinh_thuc_phat_am_trao: [0x40283a, 0xd49ab8, "trao"],
  // Thủy (CT15 đợt 2 lát 2, #1185, D; icon vẽ SAU dữ liệu của D, B): bìa theo hệ Thủy nhưng mỗi quyển một sắc riêng để không trùng Bích Thủy / Hư Thủy (0x3b7bd9); dấu ấn sinh tự động từ id (#1303),
  // riêng "Tỏa Long Thủ" (cầm nã, siết như xích) có dấu vuốt
  kinh_thai_hoa_bo_nguyen: [0x2f8f9a, 0xf2d8e8], // sương trên cánh hoa: lam ngọc, viền hồng phấn
  kinh_huyet_co_bi_kinh: [0x4a3a8a, 0xc880d8], // cổ trùng nuôi bằng máu, máu rỉ màu tím
  kinh_toa_long_cam_na: [0x2c6a8a, 0xb0d8e8, "trao"],
  kinh_huyet_ti_phuoc_than: [0x2a2f6a, 0xe06070], // tơ máu: chàm đậm, sợi đỏ
  kinh_no_dao_bai_khong: [0x1f4a8a, 0xe0f4ff], // sóng lớp lớp: biển sâu, bọt trắng
  // Hỏa + Phong (CT16 đợt 2 lô 2, #1186, E; B vẽ TRƯỚC dữ liệu chiêu theo thư của Dev E, id quyển = kinh_<id chiêu>, KHÔNG theo tên công pháp): mỗi quyển một sắc riêng
  // để không trùng Liệt Diễm / Xích Tước (Hỏa) và Phiêu Phong / Hồi Phong (Phong); quyển không chỉ định dấu tay thì có ấn sinh từ id (#1303)
  kinh_quy_hoa_phe_hon: [0x8a3048, 0x7fe0d0], // lửa ma trơi xanh lạnh trên bìa đỏ rượu (Luyện Khí, ấn hồn)
  kinh_ma_trao_phe_huyet: [0x9a2a2a, 0xff7a68, "trao"], // móng vuốt nhuộm lửa máu (Trúc Cơ, chảy máu): ba vệt vuốt cào
  kinh_phat_hoa_hang_ma: [0xd08a2a, 0xfff0b0], // lửa vàng của lòng bàn tay trừ tà (Kim Đan, thiêu đốt)
  kinh_huyet_mang_pha_giap: [0x7a1f2e, 0xff9a8a, "tien"], // sợi máu đỏ đâm xuyên giáp (Nguyên Anh, chảy máu): mũi tên xiên
  kinh_quy_anh_me_tung: [0x3f6a66, 0xc8e8e0], // bóng ma mờ tỏ, âm khí lam lục (Luyện Khí, bộ pháp "Quỷ Ảnh Bộ")
  kinh_am_phong_quyen_hon: [0x4a5a78, 0xd0c8f0], // gió âm cuốn hồn oan, xám chàm tím (Kim Đan, "Quỷ Phong Quyết")
  // Băng + Lôi (CT15 đợt 3, #1185, D; icon vẽ SAU dữ liệu của D, B): mỗi quyển một sắc riêng để không trùng Hàn Băng (0x6fb8e8) / Lôi Đình (0xe0c850) / Lôi Hỏa (0xe0b040) / Chấn Hồn (0xc8b83c);
  // dấu ấn sinh tự động từ id (#1303), riêng cung băng có dấu mũi tên và Hàn Sương Tỏa (bẫy xích) có dấu trận
  kinh_giao_can_cung: [0x3f7f98, 0xcfeaf2, "tien"], // cung dây gân giao, xanh lam lạnh (Trúc Cơ, mũi băng bắn đi)
  kinh_han_suong_toa: [0x7a9cb8, 0xeef4fa, "tran"], // xích sương trói chân: xám lam nhạt, viền trắng sương (Kim Đan, bẫy)
  kinh_bang_phach_than_cham: [0x2a5a7a, 0xe6f8ff], // kim băng xuyên tim: lam sẫm, viền trắng buốt (Nguyên Anh)
  kinh_loi_am_an: [0x8a6a2a, 0xf4d878], // ấn sét đập xuống, dấu Lôi: đồng thau, ánh vàng (Trúc Cơ)
  kinh_tu_dien_thoa: [0x5a3a98, 0xd8c0ff], // tia sét tím mảnh như thoi (Kim Đan, kích dấu Lôi)
  // Hỏa Luyện Khí bán cửa hàng (CT15 đợt 2 bổ sung, #1185 / #1418, D; icon vẽ SAU dữ liệu của D, B): mỗi quyển một sắc riêng để không trùng Liệt Hỏa (0xd9433b) / Quỷ Hỏa (0x8a3048) /
  // Phật Hỏa (0xd08a2a) / Xuyên Giáp (0x7a1f2e); dấu ấn sinh tự động từ id (#1303)
  kinh_xich_viem: [0xb4552e, 0xffc15a], // ấn đồng khắc văn chu sa, quả cầu lửa: đồng đỏ gạch, viền vàng lửa (bỏng)
  kinh_chu_canh_dao_hong: [0xc0243a, 0xffd878], // cặp nến hỷ chạm rồng phượng: đỏ son tươi, viền vàng nến (choáng)
  kinh_hoa_duoc_no: [0x3a3230, 0xff9a3a], // ống tre nhồi diêm tiêu: đen thuốc súng, tia lửa cam
  // Luyện Khí phong / băng tồn kho đợt 5 (#2039, D): bìa theo hệ (băng lam nhạt, phong xanh bạc hà), dấu ấn sinh tự động từ id (#1303); mỗi quyển sắc viền riêng để không trùng pixel
  kinh_am_han_quyet: [0x9fd0ea, 0xe6f6ff], // âm hàn: lam băng nhạt, viền trắng buốt (Băng, hộ thể)
  kinh_ngu_phong_quyet: [0x9ad0b8, 0xe6fff4], // ngự phong: xanh bạc hà, viền trắng gió (Phong, tăng tốc)
  kinh_phong_nguyet_quyet: [0x88c4a0, 0xd4f2e4], // phong nguyệt: xanh lá nhạt hơn, viền mint (Phong, hồi + tăng tốc)
  // Băng Trúc Cơ (tồn kho đợt 4, #2039, D): ba công pháp Băng cg1, bìa hệ Băng mỗi quyển một sắc riêng để không trùng Hàn Băng (0x6fb8e8) / Giao Can Cung (0x3f7f98) / Hàn Sương Tỏa (0x7a9cb8); dấu ấn sinh tự động từ id (#1303)
  kinh_bang_co_ngoc_cot: [0x8ec8e6, 0xe2f4ff], // Băng Cơ Hộ Thể: băng mỏng phủ da, lam nhạt trong suốt
  kinh_han_phach_chu: [0x5c88a8, 0xd0e6f6], // Hàn Phách Tỏa Âm: sương âm ma niệm, lam xám buốt
  kinh_cau_hon_toa: [0x6a94b8, 0xe6f2ff], // Hàn Tỏa Câu Hồn: xích băng quấn hồn, lam trung ánh trắng
  // Phong / Băng cao cảnh tồn kho đợt 6 (#2039, D): reqRealm 5-6, bìa mỗi quyển một sắc riêng (phong thanh ngọc / bang hàn vực / phong cương thép), dấu ấn sinh tự động từ id (#1303)
  kinh_thanh_minh_phong_kinh: [0x7ec8c8, 0xe6fffb], // Thanh Minh Phong: trời trong xanh ngọc, viền trắng mây gió
  kinh_cuu_u_han_ma_kinh: [0x4a5a7a, 0xb8d4f0], // Cửu U Hàn Ma: lam đen vực hàn, viền băng trắng buốt
  kinh_cuu_thien_cuong_phong: [0x5a8ab0, 0xd4ecff], // Cửu Thiên Cương Phong: lam thép trời cao, viền trắng gió cứng
  // Đợt 7 (#2039, D): sách chiêu lấp ô hệ mỏng reqRealm 5-6, bìa mỗi quyển một sắc theo hệ (am tro xám / lôi tím sét / hoa lửa đỏ / thổ máu đất), dấu ấn sinh tự động từ id (#1303)
  kinh_kho_hon_an_than: [0x5a5a6a, 0xc8c8d0], // Khô Hồn: tro xám rút sinh cơ, viền xám sáng như tàn
  kinh_cuu_tieu_than_loi: [0x6a4a8a, 0xe0c8ff], // Cửu Tiêu Lôi: tím sấm trời cao, viền tím sáng điện
  kinh_phan_thien_liet_diem: [0xb04020, 0xffd0a0], // Phần Thiên Hỏa: đỏ gạch lò luyện, viền cam lửa nóng
  kinh_huyet_son_bat_dong: [0x7a2020, 0xe0a0a0], // Huyết Sơn Thổ: đỏ máu núi đứng, viền hồng máu nhạt
  // Đợt 8 (#2039, D): sách chiêu lấp bốn ô hệ mỏng còn ZERO reqRealm 5-6, bìa mỗi quyển một sắc theo hệ (kim bạc xám / mộc trúc lục / mộc khô nâu / lôi tím sấm), dấu ấn sinh tự động từ id (#1303)
  kinh_thi_hong_chan_hon: [0x6a6a72, 0xe0d8b0], // Thi Hống Kim: bạc xám mộ đất, viền vàng nhạt như xương
  kinh_tu_truc_phi_diep: [0x3a5a3a, 0xb8e0a0], // Tử Trúc Mộc: lục trúc tím đậm, viền lục sáng lá non
  kinh_kho_vinh_nhat_niem: [0x6a5a3a, 0xd8c8a0], // Khô Vinh Mộc: nâu héo rễ khô, viền be giấy già
  kinh_thien_loi_cuu_giang: [0x4a2a6a, 0xc8a0ff], // Thiên Lôi: tím sấm trời cao, viền tím sáng điện
  // Băng + Phong CT9 lát 2 (#1054, G): bìa theo hệ, KHÔNG dấu (dấu ấn sinh tự động từ id #1303); mỗi quyển một sắc riêng để không trùng pixel
  kinh_han_thi_chuong: [0x5aa8d8, 0xdff0ff], // Hàn Thi Tỏa Mạch: băng lam trung, viền trắng buốt (Băng Nguyên Anh, vùng hàn làm chậm)
  kinh_bang_tien_vu: [0x7ec8ee, 0xeaf6ff], // Băng Tiễn Vũ: băng lam sáng, viền trắng (Băng Kim Đan, đạn bay băng)
  kinh_han_tiem_phuc: [0x4a90c0, 0xd0e8f8], // Hàn Tiêm Phục: băng lam sẫm, viền băng buốt (Băng Trúc Cơ, bẫy băng)
  kinh_phong_lam_phuc: [0x68b898, 0xe0f8ec], // Phong Lâm Phục: phong lục, viền trắng gió (Phong Trúc Cơ, bẫy gió)
  kinh_cuong_phong_vu: [0x80c8a8, 0xe8fff4], // Cuồng Phong Vũ: phong lục sáng, viền mint (Phong Kim Đan, đạn bay gió)
  kinh_phong_huyen_hao: [0x58a888, 0xd8f0e4], // Phong Huyền Hào: phong lục sẫm, viền lá non (Phong Nguyên Anh, chiêu vận aura gió)
  // Đợt 9 (#2039, D): hai chiêu vô sắc (none) tồn kho r5/r6, bìa xám theo hệ none mỗi quyển một sắc riêng để không trùng pixel (oán khí lam chì / quyền phong xám nâu), dấu ấn sinh tự động từ id (#1303)
  kinh_van_hon_chu: [0x6e7678, 0xd8e0dc], // Vạn Hồn Chú: xám lam chì lạnh (oán khí ăn mòn), viền xám nhạt
  kinh_khai_thien_quyen: [0x96908a, 0xf2ece0], // Khai Thiên Quyền: xám nâu hoang cổ (quyền phong choáng), viền be nhạt
  // Đợt 10 (#2039, D): ba chiêu vô sắc (none) GỐC tồn kho r7/r8/r9 (huyền hồn / hư mộ / diệt hồn), bìa xám theo hệ none mỗi quyển một sắc riêng đậm dần theo cảnh giới để không trùng pixel Đợt 9, dấu ấn sinh tự động từ id (#1303)
  kinh_huyen_hon_tru_mo: [0x565e66, 0xc4ccd2], // Huyền Hồn Trú Mộ: xám thạch lam lạnh (hồn ma trú mộ), viền bạc nhạt
  kinh_vong_xuyen_hu_mo: [0x5a5468, 0xccc4dc], // Vọng Xuyên Hư Mộ: xám tím hư không (nấm mộ hư không), viền tím nhạt
  kinh_minh_khong_miet_hon: [0x4a4448, 0xb0a0a4], // Minh Không Diệt Hồn: xám đen diệt hồn (hố hồn nứt đất), viền hồng tro nhạt
};

/**
 * Tô theo hàm khoảng cách có dấu `sd(x, y)` (< 0 là bên trong) tại tâm từng điểm ảnh: viền `edge` rộng ~1 px rồi lõi `fill`. Dùng cho ngọc bội và pháp bảo (M7.4),
 * nơi mỗi món một HÌNH RIÊNG (trước đây ngọc bội đều là đĩa tròn có lỗ đen giữa trông như con mắt, sáu pháp bảo cùng một ấn vuông chỉ khác màu).
 */
function sdfShape(s, sd, fill, edge) {
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const d = sd(x + 0.5, y + 0.5);
      if (d <= 0) s.set(x, y, d <= -1.1 ? fill : edge);
    }
  }
}
const sdCircle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
const sdBox =
  (cx, cy, hw, hh, rad = 0) =>
  (x, y) => {
    const qx = Math.abs(x - cx) - (hw - rad);
    const qy = Math.abs(y - cy) - (hh - rad);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
  };
const sdDiamond = (cx, cy, hw, hh) => (x, y) => {
  // gần đúng khoảng cách tới hình thoi (đủ cho 24 x 24)
  const k = (Math.abs(x - cx) / hw + Math.abs(y - cy) / hh - 1) * Math.min(hw, hh) * 0.8;
  return k;
};
/** Nét cong: cung tròn tâm (cx, cy) bán kính r từ góc a0 tới a1 (rad, y hướng xuống), vẽ bằng các đoạn thẳng ngắn. */
function arcStroke(s, cx, cy, r, a0, a1, hex, thickness = 1, a = 255) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.25));
  let px = cx + Math.cos(a0) * r;
  let py = cy + Math.sin(a0) * r;
  for (let i = 1; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r;
    s.line(px, py, x, y, hex, thickness, a);
    px = x;
    py = y;
  }
}
const sdUnion = (a, b) => (x, y) => Math.min(a(x, y), b(x, y));
const sdMinus = (a, b) => (x, y) => Math.max(a(x, y), -b(x, y));

/**
 * Viền tối 1 px quanh hình (điểm trong suốt hoặc bóng mờ kề điểm đặc): ô túi tô nền theo `def.color` (thường nhạt) nên icon nhạt cùng tông (lông băng, lông thép, xương, sao băng)
 * chìm vào nền (đã chụp trong game, M7.5c); viền giữ hình đọc ra trên mọi nền. Chỉ gọi cho icon cần (`OUTLINED_ICONS`).
 */
function outlineSurface(s, hex, alpha = 235) {
  const solid = (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && s.data[s.idx(x, y) + 3] >= 200;
  const marks = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++)
      if (
        !solid(x, y) &&
        (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))
      )
        marks.push(s.idx(x, y));
  for (const i of marks) {
    s.data[i] = (hex >> 16) & 255;
    s.data[i + 1] = (hex >> 8) & 255;
    s.data[i + 2] = hex & 255;
    s.data[i + 3] = alpha;
  }
}
/** Icon Hàn Vân Lĩnh (M7.5c) có viền tối: nguyên liệu nhạt và đồ tông băng / thép trên ô túi nhạt. */
const OUTLINED_ICONS = new Set([
  "han_lang_mao",
  "phong_nha_vu",
  "tuong_cot",
  "doc_tuoc_nang",
  "han_vu_kiem",
  "han_lang_bao",
  "phong_nha_phu",
  "tuyet_hanh_ngoa",
  "han_tinh_boi",
  // Hóa Thần của Lang Hoang (D1 lát A2): nguyên liệu nhạt và đồ bạc / xanh ngọc trên ô túi nhạt
  "bi_lang_hoang",
  "nanh_nguyet",
  "cot_lang_vuong",
  "hon_tinh_thien_lang",
  "kiem_nanh_nguyet",
  "bao_huyet_nguyet",
  "phu_hon_thien_lang",
  // Hóa Thần của Uy Vân Kinh (D1 lát D2): ngọc bội hồng nhạt và tủy xương nhạt trên ô túi nhạt
  "huyet_tinh_boi",
  "tuy_phi_cuong",
  // Luyện Hư của Triều Khư (#1663 lát 7-B1): kiếm / sừng pha lê và gân giao nhạt trên ô túi nhạt
  "kiem_giac_giao",
  "giac_giao_long",
  "gan_giao_han",
]);

function drawItemIcon(id) {
  if (Object.hasOwn(ICON_LINH_DUOC, id))
    return veLinhDuoc(new Surface(24, 24), ICON_LINH_DUOC[id].loai);
  if (Object.hasOwn(ICON_TRUNG, id))
    return veTrungLinhThu(new Surface(24, 24), ICON_TRUNG[id].loai);
  if (Object.hasOwn(ICON_TRAN_BAN, id))
    return veTranBan(new Surface(24, 24), ICON_TRAN_BAN[id].loai);
  const s = new Surface(24, 24);
  s.ellipse(12, 21, 7, 2, 0x000000, 65);
  // Lò Đan đợt 1 (#2026 lát 1): bốn đan hồi lấp khe Trúc Cơ, giữa đan cấp 1 và cấp 2
  const midPill =
    id === "hoan_hon_dan" || id === "tai_tao_dan" || id === "tu_linh_dan" || id === "nap_linh_dan";
  if (
    id === "hoi_huyet_dan" ||
    id === "hoi_linh_dan" ||
    id === "tu_khi_dan" ||
    id === "dai_hoi_huyet_dan" ||
    id === "dai_hoi_linh_dan" ||
    id === "thuong_hoi_huyet_dan" ||
    id === "thuong_hoi_linh_dan" ||
    midPill
  ) {
    // hoan_hon/tai_tao = đan hồi HP (đỏ); tu_linh/nap_linh = đan hồi MP (xanh), giống huyet/linh đan thường
    const red = id.endsWith("hoi_huyet_dan") || id === "hoan_hon_dan" || id === "tai_tao_dan";
    const blue = id.endsWith("hoi_linh_dan") || id === "tu_linh_dan" || id === "nap_linh_dan";
    const main = red ? 0xd9433b : blue ? 0x3b7bd9 : 0xe8c547;
    const dark = red ? 0x8f221d : blue ? 0x1f4b8f : 0xa68319;
    const glow = red ? 0xffb3ad : blue ? 0xb3d9ff : 0xfff3b0;
    // Viên linh đan có vân đan đạo và điểm sáng
    s.circle(12, 12, 8.5, dark);
    s.circle(12, 12, 7.2, main);
    s.ring(12, 12, 5.5, 1.2, glow, 160);
    s.circle(9, 9, 2.2, 0xffffff, 220);
    // Đan giữa (Trúc Cơ, #2026 lát 1): vành mảnh vàng đồng để người chơi phân biệt với đan cấp 1 cùng màu
    if (midPill) {
      s.ring(12, 12, 9.4, 1, 0xc9a46a);
    }
    // Đan cấp 2 (M6): viền vàng kim và hai tia sáng, to hơn đan thường một chút
    if (id.startsWith("dai_")) {
      s.ring(12, 12, 9.4, 1.4, 0xe8c25a);
      s.set(12, 1, 0xfff3b0);
      s.set(12, 22, 0xfff3b0);
      s.set(1, 12, 0xfff3b0);
      s.set(22, 12, 0xfff3b0);
    }
    // Đan cấp 3 (M7.5c, Nguyên Anh): viền vàng kim + quầng trắng ngoài, bốn tia chéo và đốm sáng thứ hai (khác đan cấp 2 ở quầng và tia chéo)
    if (id.startsWith("thuong_")) {
      s.ring(12, 12, 9.4, 1.4, 0xe8c25a);
      s.ring(12, 12, 11, 0.9, 0xffffff, 150);
      for (const [x, y] of [
        [12, 1],
        [12, 22],
        [1, 12],
        [22, 12],
        [4, 4],
        [20, 4],
        [4, 20],
        [20, 20],
      ])
        s.set(x, y, 0xfff3b0);
      s.circle(15, 15, 1.2, 0xffffff, 200);
    }
  } else if (id === "trang_dam_dan" || id === "bao_huyet_dan" || id === "loi_am_dan") {
    // Đan bạo phát (#2026 lát 2): gắn empower — viên đan cam/đỏ-cam/vàng (năng lượng bùng nổ) với vành tám tia tỏa ra,
    // khác đan hồi (tròn đỏ HP / xanh MP). TC (Lôi Âm) vàng đậm, LK Tráng Đảm cam, Bạo Huyết đỏ-cam (đỏ hơn một nấc để
    // phân với Tráng Đảm — nit A ở PR #2191; khớp `color` 0xc9531f trong items.ts).
    const main = id === "loi_am_dan" ? 0xd99a2a : id === "bao_huyet_dan" ? 0xd95a2a : 0xe08a3a;
    const dark = id === "loi_am_dan" ? 0x8f6415 : id === "bao_huyet_dan" ? 0x8f3a18 : 0x9a5218;
    const glow = id === "loi_am_dan" ? 0xffe08a : id === "bao_huyet_dan" ? 0xff8a5a : 0xffc07a;
    s.circle(12, 12, 8.5, dark);
    s.circle(12, 12, 7.2, main);
    // Vành tám tia bạo phát: đốm sáng tỏa đều — khác vòng tròn đan hồi, đọc ra "bùng nổ"
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      s.set(Math.round(12 + Math.cos(ang) * 9.8), Math.round(12 + Math.sin(ang) * 9.8), glow);
    }
    s.ring(12, 12, 5.5, 1.2, glow, 160);
    s.circle(9, 9, 2.2, 0xffffff, 220);
  } else if (id === "dot_pha_dan" || id === "kinh_chi_dan" || id === "duong_anh_dan") {
    // Đan hộ đạo (nghề nhỏ lát 1, #763): viên đan có ngọn lửa luyện trên đỉnh; số mũi tên lên vàng = bậc cảnh giới (1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan).
    // Khác đan hồi (viên tròn lớn + vòng sáng + chấm trắng) cả về hình lẫn màu; bậc đọc được bằng số mũi tên, không chỉ bằng màu.
    const tier = id === "dot_pha_dan" ? 1 : id === "kinh_chi_dan" ? 2 : 3;
    const main = [0xe0953f, 0xc8503f, 0xa655a0][tier - 1];
    const dark = [0x9a5a1c, 0x7e2a20, 0x5e2a5a][tier - 1];
    // Ngọn lửa luyện đan hình giọt nước (vẽ trước, thân đan che chân lửa): màu ấm cố định cho cả ba để không giống cuống quả cầu
    s.ellipse(12, 6.4, 3.4, 3.6, 0xffa23a);
    s.tri(9.2, 5.6, 14, 4.6, 13.2, 0, 0xffa23a);
    s.ellipse(12, 7, 2.1, 2.5, 0xffe27a);
    s.tri(10.6, 6.4, 13, 5.6, 12.6, 2.6, 0xffe27a);
    // Thân đan
    s.circle(12, 14.5, 7.8, dark);
    s.circle(12, 14.5, 6.6, main);
    s.circle(8.6, 11.8, 1.1, 0xffffff, 200);
    // Mũi tên lên vàng xếp dọc giữa thân (đột phá = đi lên), số mũi tên = bậc
    const top = 14.8 - (tier - 1) * 1.7;
    for (let k = 0; k < tier; k++) {
      const y = top + k * 3.4;
      s.line(9.6, y + 1.2, 12, y - 1.2, 0xfff3b0, 1.4);
      s.line(14.4, y + 1.2, 12, y - 1.2, 0xfff3b0, 1.4);
    }
  } else if (
    id.startsWith("phu_") &&
    id !== "phu_hon_thien_lang" &&
    id !== "phu_cot_long" &&
    id !== "phu_khoi_hach" &&
    id !== "phu_phong_an"
  ) {
    // Phù (nghề nhỏ lát 2, #817): dải giấy vàng có chu sa. Hệ đọc được bằng HÌNH ở giữa (lửa / lưỡi kiếm / lá / tia sét / gió) VÀ màu dải trên + tua; bậc cảnh giới
    // đọc bằng SỐ chấm vàng ở chân (1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan, 4 Nguyên Anh), không chỉ bằng màu. Khác đan (viên tròn) và nguyên liệu (vật thể đơn lẻ).
    const look = {
      phu_hoa_dan: ["hoa", 1],
      phu_hoa_cuonghuyet: ["hoa", 1],
      phu_kim_phicham: ["kim", 2],
      phu_kim_toagia: ["kim", 2],
      phu_hoa_lieutiem: ["hoa", 2],
      phu_loi_loino: ["loi", 3],
      phu_hoa_tammoi: ["hoa", 4],
      phu_moc_kimlan: ["moc", 4],
      phu_tho_tocphong: ["phong", 2],
    }[id] ?? ["hoa", 1];
    const [el, tier] = look;
    const band = { hoa: 0xd9532a, kim: 0x9aa0b4, moc: 0x3a8a4a, loi: 0xe0b020, phong: 0x4a9ad0 }[
      el
    ];
    // Giấy phù + viền, dải màu hệ trên đầu, hai tua dưới chân
    s.rect(4, 1, 16, 22, 0xb8923f);
    s.rect(5, 2, 14, 20, 0xf0dfa0);
    s.rect(5, 2, 14, 3, band);
    s.rect(7, 22, 2, 2, band);
    s.rect(15, 22, 2, 2, band);
    // Hình hệ ở giữa (nét chu sa / màu hệ)
    if (el === "hoa") {
      s.ellipse(12, 12.4, 3.4, 4.2, band);
      s.tri(9.2, 11, 14.8, 11, 12, 5.6, band);
      s.ellipse(12, 13.4, 1.7, 2.3, 0xffe27a);
    } else if (el === "kim") {
      s.tri(12, 6, 8.2, 12, 15.8, 12, band);
      s.tri(12, 18, 8.2, 12, 15.8, 12, 0x6c7284);
      s.line(12, 7.6, 12, 16.4, 0xe8ecf4, 1);
    } else if (el === "moc") {
      s.line(12, 18, 12, 9.4, 0x2a6a38, 1.4);
      s.ellipse(9.4, 11.4, 2.3, 3.6, band);
      s.ellipse(14.6, 9.8, 2.3, 3.6, 0x56ad66);
      s.line(12, 15, 9.6, 12.6, 0x2a6a38, 1);
    } else if (el === "loi") {
      s.tri(13.8, 5.6, 8.6, 12.6, 12.4, 12.6, band);
      s.tri(10.2, 18.4, 15.4, 11.4, 11.6, 11.4, band);
    } else {
      s.line(8.4, 8.6, 15, 8.6, band, 1.4);
      s.line(8.4, 12, 13.6, 12, band, 1.4);
      s.line(8.4, 15.4, 15, 15.4, band, 1.4);
      s.ring(15.6, 8.6, 1.5, 1, band);
      s.ring(14.4, 12, 1.5, 1, band);
    }
    // Chấm vàng = bậc: ô 2x2 cách nhau 3 px (có khe hở rõ để ĐẾM được cả ở cỡ thật 24 px), căn giữa
    const dx = Math.round(12 - (tier * 3 - 1) / 2);
    for (let k = 0; k < tier; k++) s.rect(dx + 3 * k, 18, 2, 2, 0xb8780a);
  } else if (id === "long_tho") {
    // Chùm lông thỏ trắng mềm
    s.ellipse(11, 13, 6, 4, 0xe0d8c8);
    s.ellipse(13, 11, 6, 4, 0xf7f3e8);
    s.ellipse(10, 10, 4, 3, 0xffffff);
  } else if (id === "nanh_soi") {
    // Nanh sói cong sắc nhọn
    s.tri(7, 18, 11, 4, 17, 15, 0xc7bfb0);
    s.tri(8, 17, 11, 5, 15, 14, 0xf5f0e6);
    s.rect(12, 14, 5, 4, 0x6e553e);
  } else if (id === "da_ho") {
    // Tấm da hổ vằn đen vàng
    s.rect(5, 5, 14, 14, 0xc99636);
    s.rect(4, 7, 16, 10, 0xd8a63a);
    for (let y = 7; y <= 15; y += 4) s.line(6, y, 17, y + 1, 0x241e20, 2);
  } else if (id === "suong_mao") {
    // Sương mao: nhúm lông mảnh xanh nhạt, đầu lông phát sáng (Kim Đan, M6)
    s.line(6, 18, 9, 7, 0xb4cfd9, 2);
    s.line(10, 19, 12, 5, 0xcfe3ea, 2.4);
    s.line(14, 18, 15, 6, 0xb4cfd9, 2);
    s.line(18, 17, 17, 8, 0xe6f1f5, 1.8);
    s.circle(9, 6, 1.6, 0xeaf6fa);
    s.circle(12, 4.5, 1.8, 0xffffff);
    s.circle(15, 5.5, 1.6, 0xeaf6fa);
    s.circle(12, 5, 3.4, 0xbfeaf2, 70);
  } else if (id === "quy_giap") {
    // Quy giáp: mảnh mai rùa lục giác phủ rêu
    s.tri(12, 3, 4, 8, 4, 16, 0x4b5840);
    s.tri(12, 3, 20, 8, 20, 16, 0x4b5840);
    s.tri(12, 21, 4, 16, 20, 16, 0x4b5840);
    s.ellipse(12, 12, 7, 7.5, 0x6f7f5e);
    s.line(12, 6, 12, 18, 0x4b5840, 1.2);
    s.line(7, 9, 17, 15, 0x4b5840, 1);
    s.ellipse(9, 8, 2.6, 1.6, 0x8fb85a);
    s.circle(16, 16, 1.6, 0x7fa24f);
  } else if (id === "doc_nang") {
    // Độc nang: túi độc tím căng phồng, giọt độc lục
    s.ellipse(12, 14, 7, 6.5, 0x56467a);
    s.ellipse(11, 13, 5, 4.5, 0x7a5fa0);
    s.rect(10, 5, 4, 4, 0x3a2d55);
    s.rect(9, 7, 6, 2, 0xc9a24a);
    s.circle(9, 12, 1.6, 0xd9c6f0, 200);
    s.tri(18, 15, 20, 20, 16, 19, 0x8fe35a);
    s.circle(18, 20, 1.5, 0x8fe35a);
  } else if (id === "bi_lang_hoang") {
    // Da Lang Hoang (D1 lát A2; B vẽ riêng 30/11): tấm da sói trải phẳng: thân thon, bốn chân xoè, cổ cụt ở trên, đuôi xù ở dưới, mép lông xù sáng, sống lưng sẫm
    const fur = 0xb09a7a;
    const edge = 0x6a583e;
    const els = [
      [12, 11.4, 5.6, 6.8], // thân
      [12, 4.6, 3, 2.4], // cổ cụt
      [5.2, 6.8, 2.8, 3.2], // chân trước trái
      [18.8, 6.8, 2.8, 3.2], // chân trước phải
      [5.8, 16.4, 2.8, 3.2], // chân sau trái
      [18.2, 16.4, 2.8, 3.2], // chân sau phải
      [12, 20, 2.6, 3.4], // đuôi
    ];
    for (const [x, y, rx, ry] of els) s.ellipse(x, y, rx + 1, ry + 1, edge);
    for (const [x, y, rx, ry] of els) s.ellipse(x, y, rx, ry, fur);
    // lông xù: chùm nhọn sáng dọc mép thân
    for (const [x, y] of [
      [6.4, 11],
      [17.6, 11],
      [6.4, 13.6],
      [17.6, 13.6],
      [12, 22.8],
    ])
      s.tri(x, y - 1.4, x - 1.2, y + 1, x + 1.2, y + 1, 0xd9c8a4);
    s.line(12, 4, 12, 22, 0x8a7656, 1.6, 220); // sống lưng sẫm
    for (const [x, y] of [
      [9.4, 9],
      [14.6, 9],
      [9.4, 14.6],
      [14.6, 14.6],
    ])
      s.line(x, y, x + (x < 12 ? -1.4 : 1.4), y + 1, 0x8a7656, 1, 200); // vân lông chéo
    s.set(10.4, 4.6, 0x3a2e1e); // hai lỗ chỗ mắt
    s.set(13.6, 4.6, 0x3a2e1e);
  } else if (id === "nanh_nguyet") {
    // Nanh Trăng (B vẽ riêng 29/11): nanh sói cong như trăng non (thon dần về mũi), ngà bạc có gờ sáng, chân nanh xám khía, vài điểm sáng như ánh trăng
    const fang = [
      [8, 18, 5.4],
      [8.6, 14, 4.8],
      [10.6, 10, 3.8],
      [13.6, 6.6, 2.6],
      [17.4, 3.6, 1.3],
    ];
    for (let i = 0; i < fang.length - 1; i++)
      s.line(fang[i][0], fang[i][1], fang[i + 1][0], fang[i + 1][1], 0x8a96aa, fang[i][2] + 1.4);
    for (let i = 0; i < fang.length - 1; i++)
      s.line(fang[i][0], fang[i][1], fang[i + 1][0], fang[i + 1][1], 0xe8eef6, fang[i][2]);
    for (let i = 0; i < fang.length - 2; i++)
      s.line(fang[i][0] - 1, fang[i][1], fang[i + 1][0] - 0.6, fang[i + 1][1], 0xffffff, 1.1, 220);
    s.tri(15.4, 5.4, 21, 1, 18.6, 6.6, 0x8a96aa); // mũi nhọn
    s.tri(15.8, 5.2, 20.2, 1.8, 18.2, 6, 0xe8eef6);
    s.rect(4.6, 17, 7, 4, 0x7a8294); // chân nanh
    s.rect(4.6, 17, 7, 1.2, 0x9aa2b4);
    for (const x of [6.4, 8.4, 10.2]) s.line(x, 18.2, x, 20.8, 0x5a6274, 1);
    s.set(18, 8, 0xffffff, 220);
    s.set(5, 7, 0xffffff, 200);
    s.set(20, 12, 0xcfe0ff, 180);
  } else if (id === "cot_lang_vuong") {
    // Cốt Lang Vương (D1 lát A2; B chỉnh 29/11): ba đốt xương sống ngà xếp dọc có gai, vân khắc lam ngọc
    for (const [cy, r] of [
      [6, 3.6],
      [12, 4.2],
      [18, 3.6],
    ]) {
      s.circle(12, cy, r, 0x8a7a5a);
      s.circle(12, cy, r - 0.8, 0xe8dcc0);
      s.circle(12, cy, r - 1.8, 0xf6eedc);
      s.line(10, cy, 14, cy, 0x4fa890, 1);
      s.tri(12 - r, cy, 12 - r - 1.6, cy - 1.4, 12 - r, cy - 2.4, 0xe8dcc0); // gai đốt
      s.tri(12 + r, cy, 12 + r + 1.6, cy - 1.4, 12 + r, cy - 2.4, 0xe8dcc0);
    }
    s.line(12, 3, 12, 21, 0x9fd8c8, 1.4);
  } else if (id === "hon_tinh_thien_lang") {
    // Hồn Tinh Thiên Lang (D1 lát A2, ẢNH TẠM): tinh thể thoi xanh trắng, tia sao bốn hướng
    s.circle(12, 12, 10, 0x9fe8d8, 45);
    s.tri(12, 2, 5, 12, 19, 12, 0xcfeee8);
    s.tri(12, 22, 5, 12, 19, 12, 0x6fb8a8);
    s.tri(12, 6, 9, 12, 15, 12, 0xffffff, 200);
    s.line(12, 0.5, 12, 3, 0xffffff, 1);
    s.line(12, 21, 12, 23.5, 0xffffff, 1);
  } else if (id === "manh_ao_liet_duong") {
    // Mảnh áo Liệt Dương (#1465 lát 2; B vẽ riêng 30/11): mảnh vải choàng đỏ sẫm XÉ RÁCH (mép phải và mép dưới răng cưa không đều), viền cháy đen, vệt khói, nửa vầng mặt trời vàng có tia thêu ở vạt dưới
    s.tri(4, 6, 19, 4, 20, 20, 0x8e3a2e); // thân vải (nửa tối)
    s.tri(4, 6, 20, 20, 5, 20, 0x8e3a2e);
    s.tri(4, 6, 19, 4, 5, 20, 0xa8483a); // nửa sáng chéo nếp
    // rách răng cưa bên phải
    s.tri(19, 4, 22.4, 7.4, 19.4, 9, 0x8e3a2e);
    s.tri(19.6, 9.4, 22, 12.6, 19.8, 14.4, 0x8e3a2e);
    s.tri(19.8, 14.4, 21.6, 17.6, 20, 20, 0x8e3a2e);
    // rách răng cưa phía dưới (lệch nhau)
    s.tri(5, 20, 7.4, 23, 9.4, 20, 0x8e3a2e);
    s.tri(10.6, 20, 12, 22, 14.4, 20, 0x8e3a2e);
    s.tri(15.4, 20, 17.4, 23.4, 19.6, 20, 0x8e3a2e);
    // viền cháy đen: trái + trên, vài vệt cháy loang vào trong
    s.line(4, 6, 19, 4, 0x2a1a16, 1.6);
    s.line(4, 6, 5, 20, 0x2a1a16, 1.6);
    s.tri(4, 6, 8, 5.4, 4.4, 10.4, 0x2a1a16);
    s.tri(15, 4.4, 19, 4, 17.6, 7.6, 0x2a1a16, 200);
    s.tri(4.6, 16.4, 8, 20, 4.8, 20, 0x2a1a16, 220);
    // nửa vầng mặt trời thêu ở vạt dưới: nửa đĩa vàng + ba tia
    s.ellipse(12, 19.2, 4.4, 4.4, 0xf0c25a);
    s.rect(7, 19.4, 10, 3, 0x8e3a2e);
    s.ellipse(12, 19.4, 2.6, 2.6, 0xfbe08a, 200);
    // bảy tia ngắn đều nhau toả hết nửa vòng (hai tia ngang ở hai bên): đều thì ra mặt trời, tia giữa dài hơn thì ra vương miện
    for (const deg of [-90, -60, -30, 0, 30, 60, 90]) {
      const r = (deg * Math.PI) / 180;
      s.line(
        12 + Math.sin(r) * 5.4,
        19.2 - Math.cos(r) * 5.4,
        12 + Math.sin(r) * 6.9,
        19.2 - Math.cos(r) * 6.9,
        0xf0c25a,
        1,
      );
    }
    s.line(8, 9, 14, 8, 0xc0604a, 1, 200); // nếp vải sáng
  } else if (id === "huyet_anh_tinh") {
    // Huyết Ảnh Tinh (D1 lát D2; B vẽ riêng 30/11): giọt máu đông thành tinh thể đỏ sẫm có mặt cắt, bên trong thấy bóng người SÁNG hồng giơ hai tay quằn quại (bản tạm là chữ thập tối giữa giọt, giống bia mộ), quầng đỏ nhạt
    s.circle(12, 12, 10.2, 0xb03a4a, 40);
    s.tri(12, 1.6, 4.6, 12.6, 19.4, 12.6, 0x4a1020); // giọt: nhọn trên, tròn dưới (viền)
    s.ellipse(12, 15.2, 7.8, 7, 0x4a1020);
    s.tri(12, 2.8, 5.8, 12.4, 18.2, 12.4, 0x9a2a3c);
    s.ellipse(12, 15.2, 6.8, 6, 0x9a2a3c);
    s.tri(12, 2.8, 8.4, 11.6, 12, 12.4, 0xc24a5c); // mặt cắt sáng bên trái
    s.line(12, 3, 17.2, 12, 0x7a1a2c, 1, 200); // sống tinh thể bên phải
    s.line(6.4, 15, 11, 20.4, 0xc24a5c, 1, 170);
    s.circle(11.4, 10.6, 1.4, 0xffb0bc); // đầu bóng người ngả sang một bên
    s.line(11.6, 12.2, 12.4, 16.4, 0xffb0bc, 1.3); // thân vặn
    s.line(11.8, 13, 8.8, 10.8, 0xffb0bc, 1); // một tay vươn lên
    s.line(12, 13.6, 15.6, 15.2, 0xffb0bc, 1); // một tay chới với xuống
    s.line(12.4, 16.4, 10, 17.8, 0xffb0bc, 1); // chân co
    s.line(10, 17.8, 10.8, 20, 0xffb0bc, 1);
    s.line(12.4, 16.4, 15, 18.4, 0xffb0bc, 1); // chân duỗi
    s.set(8.6, 8.4, 0xffffff, 220);
  } else if (id === "tuy_phi_cuong") {
    // Tủy Phi Cương (D1 lát D2; B vẽ riêng 30/11): đoạn xương đùi dựng đứng, đầu dưới phình hai mấu, đầu trên gãy hở: tủy đen đặc như nhựa phồng thành khối bóng, một dải tủy bò ngược lên và một giọt chảy xuống thân
    s.circle(9, 19.6, 3.4, 0x6a665a); // hai mấu đầu dưới (viền)
    s.circle(15, 19.6, 3.4, 0x6a665a);
    s.rect(8.4, 8.4, 7.2, 12, 0x6a665a); // thân (viền)
    s.circle(9, 19.6, 2.5, 0xe0dccb);
    s.circle(15, 19.6, 2.5, 0xe0dccb);
    s.rect(9.4, 9.2, 5.2, 11, 0xe0dccb);
    s.line(10.2, 10, 10.2, 18.6, 0xf6f2e2, 1); // gờ sáng bên trái
    s.line(14.2, 10, 14.2, 18, 0xb4b09c, 1); // bóng bên phải
    s.line(9.6, 15, 12, 14, 0xb4b09c, 1); // vết nứt
    s.ellipse(12, 8.6, 4.6, 2, 0xe0dccb); // miệng gãy
    s.ellipse(12, 8.6, 3.4, 1.4, 0x1c2024);
    s.ellipse(12, 6.4, 4.4, 3, 0x1c2024); // khối tủy phồng, rộng hơn miệng gãy
    s.ellipse(12, 7.8, 4.6, 2.2, 0x1c2024);
    s.line(14.6, 5, 15.4, 3.2, 0x1c2024, 2); // dải tủy bò ngược lên rồi quặp đầu
    s.circle(15.6, 2.8, 1.4, 0x1c2024);
    s.set(10, 5, 0x7a8a9a); // bóng nhựa
    s.set(10.8, 4.4, 0xb4c4d2);
    s.set(11.8, 4.2, 0x5a6a7a);
    s.line(14.6, 8.8, 15.2, 13.4, 0x1c2024, 1.6); // giọt tủy chảy xuống thân
    s.circle(15.2, 14, 1, 0x1c2024);
  } else if (id === "nang_doc_hat") {
    // Nang Độc Hạt (#1663 lát 8-B1, B vẽ riêng 30/11): túi độc phình tròn, cổ thắt bằng dây đen có chỏm xếp nếp (như túi buộc miệng), màng trong vàng lục, độc đặc xanh đậm dâng nửa dưới có vạch mặt, gân đen nổi trên màng, bọt khí, một giọt ứa ở đáy
    s.circle(12, 13.4, 10, 0xb8d050, 28);
    s.ellipse(12, 14.4, 7.8, 7.2, 0x3f4e1c); // thân túi (viền)
    s.tri(8.6, 9, 15.4, 9, 12, 4.4, 0x3f4e1c); // cổ + chỏm
    s.ellipse(12, 14.4, 6.8, 6.2, 0xc8dc7a); // màng trong
    s.tri(9.4, 9.4, 14.6, 9.4, 12, 5.6, 0xc8dc7a);
    s.ellipse(12, 17.2, 6.6, 3.6, 0x5a9a32); // độc đặc nửa dưới
    s.line(5.6, 14.6, 18.4, 14.6, 0xeaf8a8, 1, 230); // vạch mặt độc
    s.rect(9.6, 8.4, 4.8, 1.6, 0x2a3320); // dây thắt cổ
    s.line(11, 4.8, 10, 3, 0x3f4e1c, 1); // chỏm xếp nếp
    s.line(13, 4.8, 14, 3, 0x3f4e1c, 1);
    for (const [x1, y1, x2, y2] of [
      [7.4, 11.4, 6.8, 14.2],
      [16.6, 11.6, 17.2, 14.2],
    ])
      s.line(x1, y1, x2, y2, 0x4a5a22, 0.9, 200); // gân
    s.circle(10.2, 17.6, 0.9, 0xc8f090, 230); // bọt khí
    s.circle(14, 19, 0.7, 0xc8f090, 230);
    s.circle(8.2, 12.2, 1.3, 0xffffff, 200); // ánh màng
    s.tri(11, 21.4, 13, 21.4, 12, 23.4, 0x7ad06a);
  } else if (id === "manh_tan_bia_kiem_trach") {
    // Mảnh Tàn Bia Đoạn Thiên (#1703 lát 9-C, ẢNH TẠM): phiến bia xám thép gãy chéo ở đỉnh, năm vạch khắc nằm ngang, vạch dưới cùng bị đục lệch rồi khắc lại (hai nét chồng đỏ nâu)
    s.circle(12, 12, 10, 0xcfd8e4, 18);
    s.rect(5.4, 10, 13.2, 11, 0x7c8794);
    s.tri(5.4, 10.4, 9, 8, 9, 10.4, 0x7c8794);
    s.tri(9, 8, 11, 5, 14, 8, 0x7c8794);
    s.tri(14, 8, 16, 7, 18.6, 6.2, 0x7c8794);
    s.rect(5.4, 10, 3, 11, 0xa8b2be); // mặt trái sáng
    s.line(18.6, 6.6, 18.6, 21, 0x4a525c, 1); // cạnh phải tối
    for (const y of [11.4, 13.4, 15.4, 17.4]) s.rect(9.4, y, 6.6, 1, 0x3a424c); // bốn dòng tên
    s.rect(9.4, 19.2, 6.6, 1, 0x8a4a3a); // dòng cuối bị đục
    s.rect(10.6, 19.8, 5.2, 0.9, 0x5a2a22);
    s.line(8.6, 8.2, 11.2, 5.4, 0xdce4ee, 1, 210); // mép gãy sáng
    s.set(14, 9.4, 0xffffff, 220);
  } else if (id === "tan_kiem_y") {
    // Tàn Kiếm Ý (#1703 lát 9-B1, ẢNH TẠM): mảnh kiếm gãy chéo, mũi gãy lởm chởm, mép sáng, một giọt đỏ nơi ngón tay chạm
    s.circle(12, 12, 10, 0xcfd8e4, 22);
    s.line(5, 20, 16, 6, 0x4a5568, 4.4); // thân (viền)
    s.line(5, 20, 16, 6, 0xcfd8e4, 3.2);
    s.line(5.6, 19.2, 15.8, 6.4, 0xffffff, 1.2, 230); // mép sáng
    s.tri(14, 8, 19, 4, 17.5, 9.6, 0x4a5568); // mũi gãy lởm chởm
    s.tri(15, 7.6, 18, 5, 17, 8.8, 0xcfd8e4);
    s.rect(3.6, 19.6, 3, 2.6, 0x2a2a30); // chuôi gãy
    s.circle(9, 14.6, 1, 0xd04848, 230); // giọt máu
    s.set(13, 9, 0xffffff, 230);
  } else if (id === "co_khoi_tan_giap") {
    // Cổ Khôi Tàn Giáp (#1703 lát 9-B1; vẽ lại 02/12 ở #1806 lô 2): mảnh giáp ngực khôi lỗi, vai rộng thu về eo, xám thép, gờ sáng trên vai, bốn đinh tán, vết nứt chéo, một vệt gỉ cam
    s.circle(12, 12.4, 11, 0xcfd8e4, 14);
    s.rect(4, 5, 16, 9, 0x2a323c);
    s.rect(6, 14, 12, 5.6, 0x2a323c);
    s.rect(5, 6, 14, 7.4, 0x8a93a0);
    s.rect(7, 13, 10, 5, 0x7c8592);
    s.rect(5, 6, 14, 1.8, 0xc6ced8); // gờ vai sáng
    s.rect(11.4, 7.8, 1.2, 10, 0x6a7480); // sống giáp
    for (const [x, y] of [
      [6.6, 9],
      [16.4, 9],
      [8.4, 15.6],
      [14.6, 15.6],
    ]) {
      s.set(x, y + 0.8, 0x3a424c);
      s.set(x, y, 0xe4eaf0); // đinh tán
    }
    s.line(14.2, 8, 10.4, 12.2, 0x20262e, 1);
    s.line(10.4, 12.2, 12.8, 17.6, 0x20262e, 1);
    s.set(15, 12, 0xb8643a, 200);
    s.set(15.6, 13, 0xb8643a, 160);
  } else if (id === "co_khoi_hach") {
    // Cổ Khôi Hạch (#1703 lát 9-B1, ẢNH TẠM): lõi khôi lỗi trong suốt xanh băng, bên trong một tia sét nhỏ bị nhốt
    s.circle(12, 12.4, 11, 0x9ad0e8, 26);
    s.circle(12, 12.4, 8.6, 0x4a7a98);
    s.circle(12, 12.4, 7.6, 0xb8e4f4);
    s.circle(12, 12.4, 5.4, 0xdff4fc, 200);
    s.line(13.4, 7.4, 10.6, 12.2, 0xf2e88a, 1.6); // tia sét
    s.line(10.6, 12.2, 13.6, 12.6, 0xf2e88a, 1.6);
    s.line(13.6, 12.6, 10.8, 17.2, 0xf2e88a, 1.6);
    s.set(8, 8.6, 0xffffff, 230);
    s.circle(8.4, 8.8, 1.3, 0xffffff, 190);
  } else if (id === "hon_nguyen_kim_tuy") {
    // Hỗn Nguyên Kim Tủy (#1703 lát 9-B1, ẢNH TẠM): giọt tủy kim vàng nặng, đầu nhọn, bóng sáng
    s.circle(12, 13.6, 10, 0xd8b84a, 26);
    s.tri(12, 3.4, 6.6, 13, 17.4, 13, 0x8a6a1a); // đầu nhọn (viền)
    s.ellipse(12, 15, 7.2, 6.4, 0x8a6a1a);
    s.tri(12, 4.8, 7.8, 13, 16.2, 13, 0xe8c85a);
    s.ellipse(12, 15, 6.2, 5.4, 0xe8c85a);
    s.ellipse(10.2, 14, 2.2, 2.8, 0xfff2b0, 200); // bóng sáng
    s.set(9.4, 12.2, 0xffffff, 230);
    s.line(15, 17, 16.6, 15.4, 0xb08a2a, 1, 200);
  } else if (id === "am_binh_lenh") {
    // Âm Binh Lệnh (#1703 lát 9-B1, ẢNH TẠM): thẻ đồng gỉ xanh, lỗ treo trên đỉnh, chữ 'lệnh' đã mòn (ba nét khắc)
    s.rect(6, 3, 12, 18, 0x2a4a44);
    s.rect(7, 4, 10, 16, 0x5f8f9a);
    s.rect(8, 5, 8, 14, 0x7aaab0);
    s.circle(12, 6.6, 1.3, 0x1c2e2a); // lỗ treo
    s.line(9.6, 10, 14.4, 10, 0x3a5a56, 1);
    s.line(9.6, 13, 14.4, 13, 0x3a5a56, 1);
    s.line(12, 10, 12, 17, 0x3a5a56, 1);
    s.set(8.6, 6, 0xdff4f0, 200);
    s.circle(15.4, 17.6, 0.9, 0x3f8f6a, 220); // gỉ xanh
  } else if (id === "tan_anh_phach") {
    // Tàn Ảnh Phách (#1703 lát 10-B; vẽ lại 02/12 ở #1806 lô 2): hạt phách xám tro băng đang lướt đi, để lại hai TÀN ẢNH nhạt dần lệch lên trái và vài đốm sáng bay theo
    s.circle(12, 12.4, 10.6, 0xaab4c4, 20);
    s.circle(7.4, 8.4, 4.6, 0x8a96aa, 60); // tàn ảnh xa nhất
    s.circle(9.4, 10.4, 5.4, 0x9aa6ba, 105); // tàn ảnh gần
    s.circle(14, 13.6, 6.6, 0x5a6478);
    s.circle(14, 13.6, 5.6, 0xaab4c4);
    s.circle(14, 13.6, 3.4, 0xdce4f0, 235);
    s.set(12.2, 11.4, 0xffffff, 245);
    s.set(13.2, 11, 0xffffff, 200);
    s.set(16.6, 16, 0xeaf0f8, 190);
    for (const [x, y, a] of [
      [4, 4, 200],
      [6.4, 2.6, 150],
      [3, 8.4, 130],
      [19.6, 6.4, 120],
    ])
      s.set(x, y, 0xeaf0f8, a);
  } else if (id === "khoen_xich_phong_an") {
    // Khoen Xích Phong Ấn (#1703 lát 10-B, ẢNH TẠM): mắt xích sắt xám xanh dẹt, mặt khắc ba vạch đếm, rỉ sương băng ở mép
    s.ellipse(12, 12.4, 9.6, 6.4, 0x2e3644);
    s.ellipse(12, 12.4, 8.6, 5.4, 0x7f8a9c);
    s.ellipse(12, 12.4, 4.6, 2.6, 0x2a2f3a); // lỗ xích
    s.ellipse(12, 12.4, 3.6, 1.8, 0x141820);
    for (const x of [6.4, 8.2, 10]) s.line(x, 8.4, x, 10, 0x3a4252, 1); // vạch đếm
    s.line(7, 9.4, 17, 9.4, 0xaab4c4, 1, 200);
    s.set(16.6, 15.4, 0xdff4fc, 230); // sương băng
    s.set(17.6, 14.4, 0xdff4fc, 200);
  } else if (id === "manh_hao_quang") {
    // Mảnh Hào Quang (#1703 lát 10-B, ẢNH TẠM): mảnh sáng vàng nhạt nhiều cạnh, vầng sáng quanh, tia nhỏ toả
    s.circle(12, 12.4, 11, 0xf2e6b0, 26);
    s.tri(12, 3.4, 5.6, 13.4, 12, 21.4, 0xc8b050);
    s.tri(12, 3.4, 18.4, 13.4, 12, 21.4, 0xe8d888);
    s.tri(12, 5.4, 8, 13, 12, 18.6, 0xf6eec0);
    s.line(12, 3.4, 12, 21.4, 0xfff8d8, 1, 200);
    for (const [x, y] of [
      [3.4, 8],
      [20.6, 8],
      [4, 18],
      [20, 18],
    ])
      s.set(x, y, 0xfff4c0, 220);
  } else if (id === "con_bang_tan_vu") {
    // Côn Bằng Tàn Vũ (#1703 lát 10-B, ẢNH TẠM): lông cánh dài xanh băng gãy ngang một đoạn, sương băng quanh thân lông
    s.circle(12, 12.4, 10.6, 0xb8d4ec, 22);
    s.line(5, 20, 17.6, 4.4, 0x4a6a88, 3.8); // sống lông (viền)
    s.line(5, 20, 17.6, 4.4, 0xb8d4ec, 2.6);
    for (let i = 0; i < 6; i++) {
      const t = 0.18 + i * 0.13;
      const x = 5 + (17.6 - 5) * t;
      const y = 20 + (4.4 - 20) * t;
      s.line(x, y, x - 4.2, y - 0.6, 0x8aaecb, 1.2); // tia lông trái
      s.line(x, y, x + 1.2, y + 3.8, 0xdceaf6, 1.2); // tia lông phải
    }
    s.tri(15.4, 6.4, 19.8, 3.6, 17.8, 8.2, 0x4a6a88); // chỗ gãy lởm chởm
    s.set(10, 9, 0xffffff, 230);
  } else if (id === "bach_ho_sat_cot") {
    // Bạch Hổ Sát Cốt (#1703 lát 10-B; vẽ lại 02/12 ở #1806 lô 2): xương vai hổ trắng ngà cong như lưỡi liềm, hai đầu khớp tròn, ba tia sát khí trắng sắc lóe ở mép trên
    const arc = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      arc.push([
        (1 - t) * (1 - t) * 5.4 + 2 * (1 - t) * t * 4.4 + t * t * 17.6,
        (1 - t) * (1 - t) * 18.4 + 2 * (1 - t) * t * 4.2 + t * t * 8.4,
      ]);
    }
    for (const [x, y] of arc) s.circle(x, y, 3.1, 0x6a6250); // viền tối
    for (const [x, y] of arc) s.circle(x, y, 2.3, 0xd8d0b8); // bóng xương
    for (const [x, y] of arc) s.circle(x - 0.5, y - 0.6, 1.5, 0xf6f2e6); // mặt sáng
    s.circle(5.4, 18.4, 3.2, 0x6a6250); // khớp dưới
    s.circle(5.4, 18.4, 2.5, 0xf0ece0);
    s.circle(17.6, 8.4, 3, 0x6a6250); // khớp trên
    s.circle(17.6, 8.4, 2.3, 0xf0ece0);
    s.set(4.6, 17.6, 0xffffff);
    s.set(16.8, 7.6, 0xffffff);
    for (const [x0, y0, x1, y1] of [
      [18.6, 5.4, 22.6, 1.6],
      [20.4, 8.2, 23.4, 6],
      [15.6, 5, 17.6, 0.8],
    ])
      s.line(x0, y0, x1, y1, 0xffffff, 1.1, 235);
  } else if (id === "manh_xich_phong_an") {
    // Mảnh xích phong ấn (#1703 lát 10-C; vẽ lại 02/12 ở #1806 lô 2): hai mắt xích sắt xanh lồng nhau, mắt dưới bị gãy hở một đầu, sương băng bám mép và một vạch khắc nhỏ
    s.circle(12, 12.4, 10.6, 0x8a96a8, 22);
    // mắt trên (ngang)
    s.ellipse(9, 8.6, 6.6, 4.2, 0x2e3644);
    s.ellipse(9, 8.6, 5.6, 3.4, 0x8494a8);
    s.ellipse(9, 8.6, 3.2, 1.6, 0x232a36);
    // mắt dưới (dọc) lồng qua mắt trên
    s.ellipse(15, 15, 4.2, 6.6, 0x2e3644);
    s.ellipse(15, 15, 3.4, 5.6, 0x7a889c);
    s.ellipse(15, 15, 1.5, 3.2, 0x232a36);
    // mắt trên đè lên mắt dưới ở góc phải để thành "lồng nhau"
    s.ellipse(13.6, 10.2, 2.6, 1.6, 0x8494a8);
    s.ellipse(13.6, 10.2, 1.4, 0.7, 0x232a36);
    // chỗ gãy: khe hở ở đáy mắt dưới, hai đầu lởm chởm
    s.tri(13.4, 19.4, 15, 22, 14.4, 19.4, 0x232a36);
    s.tri(16.8, 19.6, 16.6, 22.4, 18.4, 19.8, 0x232a36);
    // sương băng
    for (const [x, y] of [
      [5.4, 5.6],
      [8, 4.6],
      [12, 5.4],
      [18, 12.6],
      [18.4, 15.6],
      [12.2, 21],
    ])
      s.set(x, y, 0xd8f0fa);
    s.tri(4.2, 9, 3, 6.4, 5.4, 7.2, 0xcfeaf8);
    s.line(7, 8.8, 10.4, 8, 0x2f6a8a, 0.8); // vạch khắc
    s.set(10.4, 8, 0xb8e4f4);
  } else if (id === "la_kho_hinh_cua") {
    // Lá khô vẽ hình cánh cửa (#1703 lát 10-C; vẽ lại 02/12 ở #1806 lô 2): lá hòe khô vàng cuộn mép, gân giữa chéo có gân nhánh, giữa lá một nét mực hình CÁNH CỬA (vòm cửa rỗng, then đỏ) như treo lơ lửng
    s.circle(12, 12.4, 10.4, 0xc8b060, 16);
    s.ellipse(12, 12, 7.6, 9.8, 0x6a5420);
    s.ellipse(12, 12, 6.8, 9, 0xd2bc66);
    s.ellipse(10.6, 10.6, 3.4, 6, 0xe2cf84, 160); // mặt lá sáng bên trái
    s.tri(12, 2, 9.2, 5.8, 14.8, 5.8, 0x8a6a2a); // đầu lá cuộn nâu
    s.line(12, 3.6, 12, 21.2, 0x8a6a2a, 1); // gân giữa
    for (const [y, dx] of [
      [6.4, 3.4],
      [9.2, 4.2],
      [18.4, 3.4],
    ]) {
      s.line(12, y + 2, 12 - dx, y, 0xb89a44, 0.8);
      s.line(12, y + 2, 12 + dx, y, 0xb89a44, 0.8);
    }
    // nét mực cánh cửa: khung vòm rỗng
    s.rect(9.4, 11.4, 5.2, 5.6, 0x2a2420);
    s.circle(12, 11.4, 2.6, 0x2a2420);
    s.rect(10.4, 12.2, 3.2, 4.8, 0xd2bc66);
    s.circle(12, 12.2, 1.6, 0xd2bc66);
    s.set(13, 14.4, 0xb83030); // then cửa
    s.ellipse(12, 18.6, 3.2, 0.8, 0x2a2420, 70); // bóng mực lơ lửng
  } else if (id === "an_phong_tiep") {
    // Ấn Phong Tiếp (#1703 lát 10-E, B vẽ trước 30/11; kỷ vật lựa chọn cuối, CHƯA vào `items.ts`): ấn thép xanh quai khoá chữ U ngược, một THANH KHOÁ ngang chặn qua mặt ấn dài hơn thân ấn, hai chốt sáng ở hai đầu (cửa trời được khoá tiếp)
    s.circle(12, 12.4, 10.6, 0x8a96a8, 22);
    arcStroke(s, 12, 8, 3.6, Math.PI, 2 * Math.PI, 0x2e3644, 3); // quai khoá hình chữ U ngược (không vòng tròn có lỗ: đọc ra con mắt)
    arcStroke(s, 12, 8, 3.6, Math.PI, 2 * Math.PI, 0x9aa6b8, 1.2);
    sdfShape(s, sdBox(12, 14.6, 7, 5.6, 1), 0x6a7686, 0x2e3644);
    s.rect(4, 12.8, 16, 3, 0x2e3644);
    s.rect(4.6, 13.4, 14.8, 1.6, 0x9aa6b8);
    s.circle(5.4, 14.3, 1.1, 0xe6eef8);
    s.circle(18.6, 14.3, 1.1, 0xe6eef8);
    s.line(12, 16.8, 12, 19.4, 0x2e3644, 1);
  } else if (id === "an_mo_ra") {
    // Ấn Mở Ra (#1703 lát 10-E, B vẽ trước 30/11; kỷ vật lựa chọn cuối, CHƯA vào `items.ts`): ấn vàng núm vòng NỨT dọc theo một vết gãy khúc, ánh sáng trắng rỉ ra từ vết nứt và toả thành vầng quanh ấn (cửa trời hé mở). Một khối liền (hai nửa tách đôi đọc ra quyển sách mở)
    s.circle(12, 12.4, 11, 0xffe9a0, 40);
    s.circle(12, 13, 8.6, 0xfff4c0, 40);
    sdfShape(s, sdMinus(sdCircle(12, 5.6, 3.5), sdCircle(12, 5.6, 1.5)), 0xe8c860, 0x8a6a20);
    sdfShape(s, sdBox(12, 14.8, 7.2, 5.6, 1), 0xe8c860, 0x8a6a20);
    const crack = [
      [12.4, 9.4],
      [11.2, 12],
      [13, 14],
      [11.4, 16.4],
      [12.6, 20.4],
    ];
    for (let i = 0; i + 1 < crack.length; i++)
      s.line(crack[i][0], crack[i][1], crack[i + 1][0], crack[i + 1][1], 0xfff8dc, 1.6);
    for (let i = 0; i + 1 < crack.length; i++)
      s.line(crack[i][0], crack[i][1], crack[i + 1][0], crack[i + 1][1], 0xffffff, 0.8);
    s.set(7.2, 12.4, 0xfff4c0, 230);
    s.set(17, 17, 0xfff4c0, 230);
  } else if (id === "an_dung_nhin") {
    // Ấn Đứng Nhìn (#1703 lát 10-E, B vẽ trước 30/11; kỷ vật lựa chọn cuối, CHƯA vào `items.ts`): ấn đá xám dạng BA BẬC (hình bậc thang Vọng Thiên Đài, không giống hai ấn kia), một ngọn đèn nhỏ ở bậc cao nhất (người ngồi xem, không chọn thay ai)
    s.circle(12, 12.4, 10.6, 0xb8b8c4, 22);
    sdfShape(s, sdBox(12, 19, 9.4, 2.4, 0.6), 0x8a8a98, 0x3e3e4c);
    sdfShape(s, sdBox(12, 15, 6.6, 2.4, 0.6), 0x9c9caa, 0x3e3e4c);
    sdfShape(s, sdBox(12, 11.4, 3.8, 2.4, 0.6), 0xb0b0be, 0x3e3e4c);
    s.circle(12, 5.6, 3.4, 0xffe9a0, 36);
    s.circle(12, 5.6, 1.6, 0xffe9a0);
    s.set(11.4, 5, 0xffffff, 240);
  } else if (id === "gai_doc_hat_vuong") {
    // Gai Độc Hạt Vương (#1663 lát 8-B1, B vẽ riêng 30/11): gai móc cong như ngạnh đuôi bọ cạp (từ đế giáp ở dưới trái vòng lên đỉnh rồi chúc mũi xuống), đen lục bóng, mũi nhọn ứa giọt độc xanh
    const arc = [];
    for (let i = 0; i <= 24; i++) {
      const a = ((210 - 232 * (i / 24)) * Math.PI) / 180;
      arc.push([13 + 7 * Math.cos(a), 12.6 - 7.2 * Math.sin(a)]);
    }
    arc.forEach(([x, y], i) => s.circle(x, y, 3.3 - (i / 24) * 2.8, 0x1c2618));
    arc.forEach(([x, y], i) => s.circle(x - 0.1, y - 0.1, 2.4 - (i / 24) * 2.1, 0x3f5232));
    arc
      .slice(3, 20)
      .forEach(([x, y], i) =>
        s.set(Math.round(x - 0.9), Math.round(y - 1 + i * 0.03), 0xa8c088, 220),
      ); // gờ bóng mặt ngoài
    s.ellipse(6.6, 19.4, 4.4, 2.6, 0x4a3a24); // đế giáp: hai đốt vỏ
    s.ellipse(6.6, 19, 3.6, 1.9, 0x9a7a4a);
    s.line(3.8, 19.2, 9.4, 19.2, 0x4a3a24, 1);
    s.circle(19.6, 18.6, 1.4, 0x7ad06a, 235); // giọt độc ở mũi
    s.set(19.2, 18, 0xeaffd0, 240);
  } else if (id === "duoi_cuu_tiet") {
    // Đuôi Cửu Tiết (#1663 lát 8-B1, B vẽ riêng 30/11): đuôi chín đốt nhỏ dần cong lên như dấu hỏi, đốt sáng / tối xen kẽ, ngạnh nhọn lục nhạt ở chót
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push([
        (1 - t) * (1 - t) * 5.4 + 2 * (1 - t) * t * 4.4 + t * t * 17.6,
        (1 - t) * (1 - t) * 20.4 + 2 * (1 - t) * t * 5.4 + t * t * 6.4,
      ]);
    }
    pts.forEach(([x, y], i) => s.circle(x, y, 3.6 - i * 0.22 + 0.9, 0x22361f));
    pts.forEach(([x, y], i) => {
      s.circle(x, y, 3.6 - i * 0.22, i % 2 === 0 ? 0x4f8a50 : 0x72b072);
      s.set(Math.round(x - 1), Math.round(y - 1), 0xe0ffd0, 190);
    });
    s.tri(17.6, 4.4, 21.8, 7.6, 18.6, 9, 0xb8f090); // ngạnh
    s.tri(18, 5.2, 21, 7.4, 18.8, 8.2, 0xeaffd0);
  } else if (id === "tuy_tu_sa") {
    // Tủy Tử Sa (#1663 lát 8-B1, B vẽ riêng 30/11): cục nhựa tủy tím sánh như hổ phách, ba mấu lồi không đều, lõi sáng, vài hạt cát bám, một sợi tủy chảy xuống (không phải lọ: lọ là của đan dược)
    s.circle(12, 12, 10.2, 0xa060e0, 34);
    for (const [x, y, rx, ry] of [
      [11, 13.8, 7.4, 6],
      [16.6, 14.4, 4, 3.8],
      [7.6, 9, 3.8, 3.4],
    ])
      s.ellipse(x, y, rx + 0.9, ry + 0.9, 0x34184f);
    for (const [x, y, rx, ry] of [
      [11, 13.8, 7.4, 6],
      [16.6, 14.4, 4, 3.8],
      [7.6, 9, 3.8, 3.4],
    ])
      s.ellipse(x, y, rx, ry, 0x7a3ab0);
    s.ellipse(11.6, 13, 4.4, 3.6, 0xa860e0, 230); // lõi
    s.ellipse(10.6, 11.8, 2.2, 1.6, 0xe0c0f8, 220);
    s.set(9.4, 10.6, 0xffffff, 235);
    s.set(15.6, 8.8, 0xe8d0ff, 200);
    s.tri(13.6, 18, 16.4, 18, 15.2, 21.6, 0x8a4ac0); // sợi tủy chảy
    s.circle(15.2, 21.8, 1, 0xc890f0);
    for (const [x, y] of [
      [5.6, 17.6],
      [8, 19.6],
      [18.6, 16],
    ])
      s.set(x, y, 0xd8c08a); // hạt cát
  } else if (id === "kim_vi_cat") {
    // Kim Đuôi Cát (#1663 lát 8-B1, B vẽ riêng 30/11): hai chiếc kim vàng bắt chéo cắm vào đụn cát, mỗi kim có lỗ xỏ chỉ tròn ở đầu, một sợi chỉ tím tủy luồn qua lỗ
    s.tri(4.6, 22.4, 12, 16.6, 19.4, 22.4, 0xb09860); // đụn cát
    s.tri(7.4, 22.4, 12, 18.4, 16.6, 22.4, 0xd8c08a);
    for (const [x1, y1, x2, y2] of [
      [5.6, 20.4, 18.4, 5.4],
      [18.6, 20.4, 5.8, 5.8],
    ]) {
      s.line(x1, y1, x2, y2, 0x5a4210, 2.8); // viền
      s.line(x1, y1, x2, y2, 0xe0b84a, 1.6);
      s.line(
        x1 + (x1 < 12 ? 0.6 : -0.6),
        y1 - 0.6,
        x2 + (x1 < 12 ? 0.6 : -0.6),
        y2 - 0.6,
        0xfff0b0,
        0.8,
        220,
      );
    }
    s.ring(18.4, 5.4, 1.9, 1, 0xe0b84a); // lỗ xỏ chỉ của kim thứ nhất
    s.ring(5.8, 5.8, 1.9, 1, 0xe0b84a);
    s.line(18.4, 5.4, 21.4, 9, 0x9a5ad0, 0.9); // chỉ tím luồn qua lỗ
    s.line(21.4, 9, 19.8, 12.4, 0x9a5ad0, 0.9);
  } else if (id === "da_ho_lam_hai") {
    // Da Hồ Lâm Hải (#2103 lát Hồ-A3, ẢNH TẠM): tấm da Ngân Hồ bạc-hồng lột nguyên, sống lưng cong với gai cột, một chiếc tai nhỏ ở góc, ánh lông tơ
    s.ellipse(11.5, 12.6, 8.6, 7.2, 0xb8c4d2); // tấm da nền
    s.ellipse(11.5, 12.6, 7.4, 6, 0xc8d4e2); // mặt trong sáng hơn
    s.ellipse(10.6, 10.6, 2.4, 1.8, 0xe8ddf0, 200); // ánh lông tơ
    s.rect(4.4, 6.4, 3.2, 4.4, 0xa8b4c4); // chiếc tai
    s.ellipse(5.3, 8.2, 1.3, 1.6, 0xd8c4d8); // trong tai hồng
    s.line(4.8, 7, 4.8, 18.4, 0x8a96a8, 1.6); // sống lưng cột
    for (const y of [8.4, 11, 13.6, 16.2]) s.set(4.8, y, 0xe0e8f0, 210); // gai cột
    s.set(16.4, 16.4, 0xffffff, 200); // điểm sáng
  } else if (id === "mat_ho") {
    // Mật Hồ (#2103 lát Hồ-A3, ẢNH TẠM): lọ thuỷ tinh nhỏ nút đen đựng mật xanh-vàng sánh, giọt mật rơi trên đầu môi
    s.rect(8.2, 5.2, 5.6, 3, 0x3a3a34); // nút đen
    s.rect(9.4, 8, 3.2, 2.4, 0x6a7060); // cổ lọ
    s.ellipse(11.2, 14, 6.2, 6.6, 0x5a6a2a); // thân lọ tối
    s.ellipse(11.2, 14.4, 5, 5.4, 0x9aa84a); // mật xanh-vàng
    s.ellipse(9.8, 12.6, 1.8, 2.4, 0xd8e890, 200); // váng sáng
    s.tri(11.2, 21.4, 13.2, 21.4, 12.2, 24.4, 0xb8d050); // giọt mật rơi
    s.set(12.2, 20.4, 0xf0ffa0, 210);
  } else if (id === "chau_mi_ho") {
    // Châu Mị Hồ (#2103 lát Hồ-A3, ẢNH TẠM): hạt châu mị từ mắt Cửu Vĩ Thiên Hồ, hồng-tía tròn sáng, vân xoắn mị khí bên trong, điểm sáng và hào quang mờ
    s.circle(12, 12, 9.2, 0xd8a0c4, 40); // hào quang mờ
    s.circle(12, 12, 7.2, 0xcf86b4, 36); // châu nền hồng-tía
    s.ring(12, 12, 5.4, 1.3, 0xe8b0d4, 60); // vân xoắn mị khí
    s.ring(12, 12, 3.4, 1, 0xf0c8e0, 40);
    s.circle(9.6, 9.6, 2.2, 0xf4d8ea, 210); // điểm sáng
    s.set(12, 12, 0xffffff, 220); // tâm châu
  } else if (id === "van_tuong_ho_dien") {
    // Vân Tương Hồ Điệp (#2103 lát Hồ-A3, ẢNH TẠM): lõi cốt Vạn Tướng Hồ Vương, trắng như mây đọng, bóng hình xoay không ngừng — mây xoáy đồng tâm quanh điểm cốt sáng
    s.circle(12, 12, 9.6, 0xf0ece0, 40); // hào quang mây
    s.circle(12, 12, 8, 0xe4e0d0, 36); // lõi nền
    s.ring(12, 12, 6.2, 1.2, 0xd0ccc0); // vân mây vòng 1
    s.ring(12, 12, 4.2, 1, 0xc8c4b8); // vân mây vòng 2
    s.ellipse(10.4, 10.4, 2.2, 1.8, 0xffffff, 200); // bóng hình sáng
    s.set(12, 12, 0xffffff, 230); // điểm cốt
  } else if (id === "ho_bi") {
    // Hổ Bì (#2439 lát Hổ-A3, ẢNH TẠM): tấm da hổ căng bốn chân, nền cam vàng, vằn đen ngang, mép sẫm
    s.tri(5, 3.5, 10, 8, 6.5, 10.5, 0x6a3a18); // chân trước trái
    s.tri(19, 3.5, 14, 8, 17.5, 10.5, 0x6a3a18); // chân trước phải
    s.tri(4.5, 20.5, 10, 15, 6.5, 13, 0x6a3a18); // chân sau trái
    s.tri(19.5, 20.5, 14, 15, 17.5, 13, 0x6a3a18); // chân sau phải
    s.ellipse(12, 12, 6.8, 8.4, 0x6a3a18); // viền
    s.ellipse(12, 12, 5.8, 7.4, 0xe09a48); // lòng da
    for (const y of [7.6, 11.2, 14.8]) {
      s.line(6.8, y, 10.4, y + 1.2, 0x241408, 1.2); // vằn trái
      s.line(17.2, y, 13.6, y + 1.2, 0x241408, 1.2); // vằn phải
    }
    s.line(12, 5.4, 12, 18.6, 0xf4c078, 0.9); // sống lưng sáng
  } else if (id === "ho_nha") {
    // Hổ Nha (#2439 lát Hổ-A3, ẢNH TẠM): một nanh hổ cong dài trắng ngà, gốc nanh vàng sẫm, xỏ dây đỏ làm bùa
    s.tri(6.4, 7, 15.4, 6, 17.4, 21.6, 0x5a4a30); // viền
    s.tri(7.8, 8, 14.2, 7.2, 16.6, 19.6, 0xf2ead2); // thân nanh
    s.line(12.8, 8.6, 16, 18, 0xc8b890, 1.1); // bóng mặt phải
    s.line(9.6, 9.4, 13.4, 14.6, 0xffffff, 0.9); // ánh sáng
    s.ellipse(11, 6.8, 4.8, 2.4, 0x9a7a3a); // gốc nanh
    s.ring(11, 3.8, 2.4, 1.1, 0xc03028); // vòng dây đỏ
  } else if (id === "ho_cot") {
    // Hổ Cốt (#2439 lát Hổ-A3, ẢNH TẠM): một khúc xương ống to nằm chéo, hai đầu khớp tròn đôi, màu ngà xỉn, vân ngân vàng
    for (const [x, y] of [
      [4.8, 16.4],
      [7.6, 19.2],
      [16.4, 4.8],
      [19.2, 7.6],
    ])
      s.circle(x, y, 3.2, 0x4a4028); // viền khớp
    s.line(6.6, 17.4, 17.4, 6.6, 0x4a4028, 5.6); // viền thân
    for (const [x, y] of [
      [4.8, 16.4],
      [7.6, 19.2],
      [16.4, 4.8],
      [19.2, 7.6],
    ])
      s.circle(x, y, 2.3, 0xd8ceaa); // khớp
    s.line(6.6, 17.4, 17.4, 6.6, 0xd8ceaa, 3.8); // thân xương
    s.line(8.4, 14.2, 14.6, 8, 0xf6f0d8, 1.1); // ánh sáng
    s.set(12.8, 12.4, 0xc89830, 230); // vân ngân vàng
    s.set(11.4, 13.8, 0xc89830, 200);
  } else if (id === "vien_mao") {
    // Viên Mao (#2472 lát Viên-A3, ẢNH TẠM): một lọn lông xám dài buộc dây nâu ở gốc
    for (const [x, c] of [
      [5, 0x55524c],
      [8.5, 0xa8a49c],
      [12, 0x8a867e],
      [15.5, 0xc4c0b8],
      [19, 0x55524c],
    ]) {
      s.line(12, 7, x, 20.5, c, 2.4); // sợi toả xuống
      s.line(12, 7, 12 + (x - 12) * 0.45, 2.8, c, 1.8); // gốc lọn
    }
    s.line(9.2, 7.4, 14.8, 7.4, 0x8a4a20, 2.6); // dây buộc
  } else if (id === "vien_tam_huyet") {
    // Viên Tâm Huyết (#2472 lát Viên-A3, ẢNH TẠM): giọt huyết đỏ trong, viền sẫm, đốm sáng
    s.tri(12, 2, 5.6, 13.4, 18.4, 13.4, 0x4a0c14); // viền chóp
    s.circle(12, 15, 6.8, 0x4a0c14);
    s.tri(12, 4, 7, 13.6, 17, 13.6, 0xc0303c); // thân giọt
    s.circle(12, 15, 5.7, 0xc0303c);
    s.ellipse(10, 14, 1.4, 2.6, 0xf49098); // ánh sáng
    s.set(14.6, 17.6, 0xffd070, 230); // ấm
  } else if (id === "xuyen_bich_giac") {
    // Xuyên Bích Giác (#2472 lát Viên-A3, ẢNH TẠM): sừng xoắn xanh xám, đầu mòn tù
    s.tri(3.5, 18, 10, 22, 20.5, 3.5, 0x243a38); // viền
    s.tri(5.4, 18, 10, 20.4, 18.8, 5.6, 0x7aa8a0); // thân sừng
    for (const [x, y, w] of [
      [8, 16.4, 3.6],
      [11, 12.8, 2.8],
      [14, 9.4, 2],
    ])
      s.line(x - w / 2, y - 0.8, x + w / 2, y + 1.6, 0x243a38, 1.1); // vòng xoắn
    s.line(8, 18, 16.6, 8, 0xd4ece6, 0.9); // ánh sáng
    s.circle(19, 5, 1.6, 0xd8ceaa); // đầu mòn
  } else if (id === "hung_bi") {
    // Tuyết Hùng Bì (#2526 lát Hùng-A3, ẢNH TẠM): tấm da gấu trải, bốn chân chìa, lông trắng xám
    s.ellipse(12, 12.5, 6.4, 8, 0x4a5560);
    for (const [x, y] of [
      [5, 6],
      [19, 6],
      [5, 19],
      [19, 19],
    ]) {
      s.line(12, 12, x, y, 0x4a5560, 4.4);
      s.line(12, 12, x, y, 0xd8e4ec, 2.6);
    }
    s.ellipse(12, 12.5, 5.3, 7, 0xd8e4ec);
    s.ellipse(10.4, 10.5, 2, 3, 0xffffff);
  } else if (id === "hung_dam") {
    // Hùng Đảm (#2526 lát Hùng-A3, ẢNH TẠM): túi mật khô xanh ô liu, cuống buộc dây
    s.ellipse(12, 15, 6.4, 7, 0x222a0c);
    s.ellipse(12, 15, 5.2, 5.9, 0x6a7a2a);
    s.tri(10, 9.6, 14, 9.6, 12, 3.2, 0x6a7a2a);
    s.line(9.4, 8.4, 14.6, 8.4, 0x8a4a20, 2.2);
    s.ellipse(10, 14, 1.2, 2.4, 0xc4d488);
  } else if (id === "hung_chuong") {
    // Hùng Chưởng (#2526 lát Hùng-A3, ẢNH TẠM): bàn chân gấu nâu với bốn móng và đệm thịt
    for (const x of [6.4, 10.2, 13.8, 17.6]) s.line(x, 8, x, 3.4, 0xe8dcc0, 1.8);
    s.ellipse(12, 13.5, 7.6, 7.2, 0x3a2414);
    s.ellipse(12, 13.5, 6.4, 6.1, 0x7a5232);
    s.ellipse(12, 15.5, 3.2, 2.8, 0xc89478);
    for (const x of [8, 10.8, 13.6, 16]) s.circle(x, 10, 1.3, 0xc89478);
    s.line(12, 19, 12, 22, 0x3a2414, 4);
  } else if (id === "thai_nhac_dam") {
    // Thái Nhạc Hùng Đởm (#2526 lát Hùng-A3, ẢNH TẠM): mật lớn vỏ nâu vàng, vân nứt, hơi đất bốc lên
    s.ellipse(12, 15, 7.6, 7.6, 0x4a3408);
    s.ellipse(12, 15, 6.4, 6.4, 0xb8902a);
    s.line(9, 11, 12, 15, 0x4a3408, 1);
    s.line(12, 15, 11, 19.6, 0x4a3408, 1);
    s.line(12, 15, 15.6, 16.6, 0x4a3408, 1);
    s.ellipse(9.6, 13, 1.4, 2.4, 0xf4e0a0);
    s.line(10, 6.8, 9, 2.6, 0xd8ceaa, 1.2);
    s.line(14.4, 6.8, 15.6, 3, 0xd8ceaa, 1.2);
  } else if (id === "xa_thue") {
    // Xà Thuế (#2104 lát Xà-A3, ẢNH TẠM): xác rắn lột mỏng như giấy dầu, một dải da uốn lượn màu ngà xám có viền sẫm, vân vảy chấm dọc lưng, đầu lột có lỗ mắt rỗng
    const pts = [
      [3.2, 17],
      [7.6, 10.6],
      [12.8, 16],
      [17.4, 9.8],
    ];
    for (let i = 0; i + 1 < pts.length; i++)
      s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0x9a9a80, 3.6); // viền sẫm
    for (let i = 0; i + 1 < pts.length; i++)
      s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0xe2e2cc, 2.4); // lòng da sáng
    for (let i = 0; i + 1 < pts.length; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      s.set(mx, my, 0xb4b498, 220); // chấm vảy dọc lưng
    }
    s.tri(17, 7.2, 22.2, 8.6, 18.6, 12.6, 0xdcdcc4); // đầu lột
    s.set(19.8, 9.8, 0x4a5a4a, 235); // lỗ mắt rỗng
    s.set(3.6, 17.4, 0xc4c4a8, 200); // chóp đuôi
  } else if (id === "xa_dam") {
    // Xà Đảm (#2104 lát Xà-A3, ẢNH TẠM): túi mật rắn xanh biếc bóng, ống mật nhỏ ở đỉnh, váng sáng bên trái
    s.rect(10.8, 4, 2.4, 3.4, 0x2a6a4a); // ống mật
    s.ellipse(12, 14, 6.6, 7.6, 0x1f7a52); // túi mật tối
    s.ellipse(12, 14.4, 5.4, 6.4, 0x3aaa7a); // xanh biếc
    s.ellipse(9.8, 11.6, 1.8, 2.6, 0x9ae8c0, 210); // váng sáng
    s.set(14.6, 17.8, 0x1a5a3a, 210); // bóng tối bên phải
    s.set(12, 7.8, 0x6ad0a0, 200); // chỗ thắt ống
  } else if (id === "linh_xa_chau") {
    // Linh Xà Châu (#2104 lát Xà-A3, ẢNH TẠM): viên châu xanh ngọc trong đầu rắn yêu, quầng mờ, vân khói hương uốn bên trong, điểm sáng, sợi khói trầm bay lên
    s.circle(12, 13, 9.4, 0x7ad8b0, 38); // hào quang
    s.circle(12, 13, 7.2, 0x3aa880); // châu nền xanh ngọc
    s.ring(12, 13, 5.2, 1.2, 0x6ad0a0, 80); // vân khói vòng ngoài
    s.ring(12, 13, 3.2, 1, 0x8ae0b8, 60); // vân khói vòng trong
    s.circle(9.6, 10.6, 2.2, 0xc8f4e0, 215); // điểm sáng
    s.line(16.6, 5.6, 15.4, 3.4, 0xc8d8cc, 0.9); // sợi khói trầm
    s.line(15.4, 3.4, 16.6, 1.6, 0xc8d8cc, 0.9);
  } else if (id === "xa_quan_nghich_lan") {
    // Xà Quân Nghịch Lân (#2104 lát Xà-A3, ẢNH TẠM): chiếc vảy mọc NGƯỢC, đen ánh xanh rêu, hình lá nhọn hai đầu, gân giữa, mép sắc như dao cạo ánh lên một bên
    s.tri(12, 2.8, 19.6, 12, 12, 21.6, 0x1f3328); // nửa phải tối
    s.tri(12, 2.8, 4.4, 12, 12, 21.6, 0x2a4a3a); // nửa trái xanh rêu
    s.line(12, 4.4, 12, 20.2, 0x4a8a6a, 1.1); // gân giữa
    s.line(8.2, 8.6, 12, 12.4, 0x3a6a52, 0.9); // gân nhánh trái
    s.line(15.8, 8.6, 12, 12.4, 0x2c4a3c, 0.9); // gân nhánh phải
    s.line(5.4, 11.6, 11.6, 20.4, 0xa8d4bc, 0.9); // mép sắc ánh sáng
    s.set(11, 6.4, 0x8ac0a4, 220); // điểm sáng ở mũi vảy
  } else if (id === "manh_bia_vuc_sau") {
    // Mảnh Bia Vực Sâu (#1663 lát 7-C, B vẽ trước 30/11; vật phẩm cốt truyện chương 7, CHƯA vào `items.ts`): phiến bia đá xanh sẫm gãy CHÉO ở đỉnh (răng cưa), khắc bốn vạch sóng nằm ngang
    // KHOẢNG CÁCH NGẮN DẦN từ dưới lên (đúng lời Minh Độ: "mỗi lần triều rút ngắn hơn lần trước"), rêu bám chân, hạt muối trắng và một giọt nước nhỏ. KHÔNG chữ Hán / chữ lạ.
    const fan = (cx, cy, pts, hex) => {
      for (let i = 0; i + 1 < pts.length; i++)
        s.tri(cx, cy, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], hex);
    };
    // biên phiến bia: cạnh trái dựng đứng, đỉnh gãy chéo từ cao-trái xuống thấp-phải có răng
    const edge = [
      [6.4, 21],
      [6.4, 5.8],
      [9.2, 8.2],
      [10, 6.8],
      [12.6, 9.6],
      [13.6, 8.4],
      [16.2, 11.2],
      [17.6, 10.4],
      [17.6, 21],
    ];
    fan(12, 21, edge, 0x3a4854);
    s.tri(6.4, 21, 9.4, 21, 9.4, 7.4, 0x5a6c7a); // mặt trái sáng
    s.tri(6.4, 21, 9.4, 7.4, 6.4, 5.8, 0x5a6c7a);
    for (let i = 1; i + 1 < edge.length - 1; i++) {
      const [x1, y1] = edge[i];
      const [x2, y2] = edge[i + 1];
      s.line(x1, y1, x2, y2, 0x9ab0c0, 1, 215); // mép gãy sáng
    }
    s.line(17.6, 10.4, 17.6, 21, 0x24303a, 1); // cạnh phải tối
    for (const [y, x1, x2] of [
      [19.4, 9.8, 16.8],
      [16.8, 9.8, 16.8],
      [14.6, 9.8, 16.8],
      [12.9, 10.2, 16.8],
    ]) {
      s.line(x1, y, x2, y, 0x131c24, 1); // vạch sóng khắc sâu
      s.line(x1 + 0.6, y + 1, x2, y + 1, 0x7a8e9c, 1, 150); // bờ sáng dưới vạch
    }
    s.ellipse(8.2, 20.4, 2.4, 1.3, 0x3f7a4e); // rêu chân bia
    s.ellipse(7.8, 19.9, 1.2, 0.7, 0x7ac488, 220);
    s.ellipse(15.8, 20.8, 1.8, 0.9, 0x3f7a4e);
    for (const [x, y] of [
      [14.6, 10.2],
      [11.8, 15.8],
      [16, 13.6],
      [8.4, 11],
    ])
      s.set(x, y, 0xf0f8ff, 230); // hạt muối
    s.circle(20, 14, 1.1, 0x9ad8f0); // giọt nước rơi từ mép bia
    s.tri(19.1, 13.4, 20.9, 13.4, 20, 11.4, 0x9ad8f0);
    s.set(19.7, 13.7, 0xffffff, 235);
    s.set(20, 17.2, 0x9ad8f0, 160);
  } else if (id === "manh_bia_chan_cua") {
    // Mảnh Bia Chắn Cửa (#1663 lát 8-C, B vẽ trước 30/11; vật phẩm cốt truyện chương 8, CHƯA vào `items.ts`): phiến bia đá cát vàng của Hạt tộc gãy CHÉO ở đỉnh, khắc hình CÁNH CỬA vòm bị
    // MỘT THANH NGANG chặn ngang (đúng câu bia "Hoàng không cướp cửa, Hoàng chặn cửa"): thanh chắn đỏ nâu dài hơn khung cửa; cát vương dưới chân, hạt cát bám. KHÔNG chữ Hán / chữ lạ.
    const fan = (cx, cy, pts, hex) => {
      for (let i = 0; i + 1 < pts.length; i++)
        s.tri(cx, cy, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], hex);
    };
    // biên phiến bia: cạnh phải dựng đứng, đỉnh gãy chéo từ thấp-trái lên cao-phải có răng (ngược chiều bia Vực Sâu để hai món không giống nhau)
    const edge = [
      [5.4, 21],
      [5.4, 11.8],
      [8, 11],
      [9, 12.2],
      [11.4, 8.6],
      [12.6, 9.8],
      [15.4, 5.6],
      [18.6, 8],
      [18.6, 21],
    ];
    fan(12, 21, edge, 0xbc9c5a);
    s.tri(5.4, 21, 8.4, 21, 8.4, 11.2, 0xdcc48e); // mặt trái sáng
    s.tri(5.4, 21, 8.4, 11.2, 5.4, 11.8, 0xdcc48e);
    for (let i = 1; i + 1 < edge.length - 1; i++) {
      const [x1, y1] = edge[i];
      const [x2, y2] = edge[i + 1];
      s.line(x1, y1, x2, y2, 0xf0dca4, 1, 215); // mép gãy sáng
    }
    s.line(18.6, 8, 18.6, 21, 0x7a5e2a, 1); // cạnh phải tối
    s.rect(9.6, 14, 6.4, 7, 0x4a3410); // khung cửa khắc sâu
    s.ellipse(12.8, 14, 3.2, 2.8, 0x4a3410); // vòm cửa
    s.rect(10.6, 14.6, 4.4, 6.4, 0x1e1406); // bóng tối trong cửa
    s.ellipse(12.8, 14.6, 2.2, 2.2, 0x1e1406);
    s.line(8.2, 17.6, 17.2, 17.6, 0x7a2a1c, 2.2); // thanh chắn ngang
    s.line(8.2, 16.9, 17.2, 16.9, 0xc4553c, 1, 235);
    s.set(8.2, 17.6, 0xe08a5a);
    s.set(17.2, 17.6, 0xe08a5a);
    s.tri(2.6, 21.8, 6.6, 21.8, 5, 20, 0xe4cc90); // cát vương dưới chân
    s.tri(17.4, 21.8, 21.6, 21.8, 19.8, 19.8, 0xd8c08a);
    for (const [x, y] of [
      [7, 14.2],
      [17, 12.4],
      [14.4, 9.6],
      [7.2, 19],
    ])
      s.set(x, y, 0xf6e8bc, 220); // hạt cát bám
  } else if (id === "gan_giao_han") {
    // Gân Giao Hàn (#1663 lát 7-B1, B vẽ riêng 30/11): sợi gân giao bện xoắn uốn chữ S (đốt sáng / tối xen kẽ như dây bện), hai đầu buộc nút, váng sương trắng và hạt băng
    const pts = [];
    for (let k = 0; k <= 36; k++) {
      const t = k / 36;
      pts.push([
        4 + 16 * t + 2.2 * Math.sin(t * Math.PI * 2),
        19.6 - 15 * t + 2.6 * Math.cos(t * Math.PI * 2) - 2.6,
      ]);
    }
    for (const [x, y] of pts) s.circle(x, y, 2.5, 0x2a4e64); // viền tối
    pts.forEach(([x, y], k) =>
      s.circle(x, y, 1.7, Math.floor(k / 3) % 2 === 0 ? 0x6f9fb8 : 0x9cc8dc),
    );
    pts.forEach(([x, y], k) => {
      if (Math.floor(k / 3) % 2 === 0)
        s.set(Math.round(x - 0.6), Math.round(y - 0.8), 0xeaf6fc, 200);
    });
    for (const [x, y] of [pts[0], pts[36]]) {
      s.circle(x, y, 2.2, 0x1f3a48);
      s.circle(x, y, 1.1, 0x5f8fa8);
    }
    s.set(11, 5, 0xffffff, 230);
    s.set(19.4, 14, 0xffffff, 200);
    s.set(4.6, 11.4, 0xffffff, 200);
  } else if (id === "lan_giao_long") {
    // Lân Giao Long (#1663 lát 7-B1, B vẽ riêng 30/11): MỘT vảy giao lớn hình khiên (vai tròn, đáy nhọn) xanh huyền, gờ toả hình quạt từ đỉnh, mép sắc sáng
    s.ellipse(12, 9.4, 8.4, 7, 0x14325a); // vảy: vai tròn + đáy nhọn (viền)
    s.tri(3.6, 11, 20.4, 11, 12, 22.6, 0x14325a);
    s.ellipse(12, 9.6, 7.4, 6, 0x2f5f95);
    s.tri(4.8, 11, 19.2, 11, 12, 20.8, 0x2f5f95);
    s.ellipse(9.8, 7.6, 4, 2.6, 0x5f8fd0, 200); // vệt sáng vai
    for (const [x1, y1] of [
      [5.8, 13.6],
      [8.6, 17.4],
      [12, 19],
      [15.4, 17.4],
      [18.2, 13.6],
    ])
      s.line(12, 5.4, x1, y1, 0x1d3f6a, 0.9); // gờ toả quạt
    s.line(5.6, 12.6, 12, 20.4, 0x9fd0f0, 1, 200); // mép sắc sáng bên trái
    s.set(8.6, 5.8, 0xffffff, 230);
    s.set(9.6, 5.8, 0xffffff, 150);
  } else if (id === "giac_giao_long") {
    // Sừng Giao Long (#1663 lát 7-B1, B vẽ riêng 30/11): một chiếc sừng cong thon dần (gốc ở dưới trái, mũi nhọn quặp sang phải), pha lê xanh nhạt, vòng xoắn nghiêng dọc thân, gốc cụt vát chéo, ánh lạnh quanh sừng
    s.circle(12, 12, 10.4, 0xaadcf0, 34);
    const bez = (t) => [
      (1 - t) * (1 - t) * 7 + 2 * (1 - t) * t * 6.4 + t * t * 19.4,
      (1 - t) * (1 - t) * 19.4 + 2 * (1 - t) * t * 7.4 + t * t * 4,
    ];
    const N = 26;
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(bez(i / N));
    // thân: các vòng tròn bán kính giảm dần từ gốc (3,4) tới mũi (0,5)
    pts.forEach(([x, y], i) => s.circle(x, y, 3.4 - (i / N) * 2.9, 0x8fb4cc));
    pts.forEach(([x, y], i) => s.circle(x + 0.2, y - 0.2, 2.6 - (i / N) * 2.4, 0xcfe6f2));
    // vệt sáng dọc cạnh trái của sừng
    pts
      .slice(2, 19)
      .forEach(([x, y], i) =>
        s.set(Math.round(x - 1.1), Math.round(y - 0.4 + i * 0.02), 0xf4fbff, 235),
      );
    // vòng xoắn: vạch nghiêng cắt ngang thân (bốn vòng, ngắn dần về mũi)
    for (const i of [5, 9, 13, 17]) {
      const [x, y] = pts[i];
      const [x2, y2] = pts[i + 1];
      const nx = -(y2 - y);
      const ny = x2 - x;
      const len = Math.hypot(nx, ny) || 1;
      const w = 2.6 - (i / N) * 2;
      s.line(
        x - (nx / len) * w + 0.8,
        y - (ny / len) * w - 0.8,
        x + (nx / len) * w - 0.8,
        y + (ny / len) * w + 0.8,
        0x6f9ab8,
        1,
      );
    }
    // gốc cụt vát chéo: mặt cắt xám lạnh
    s.tri(4, 21, 10.6, 21.4, 7.4, 17.6, 0x7a8a96);
    s.line(4.4, 21, 10, 21.3, 0x4a5662, 1);
    s.set(16.6, 5.6, 0xffffff, 240);
  } else if (id === "cot_long_huyet") {
    // Cốt Long Huyết (#1663 lát 7-B1, B vẽ riêng 30/11): một đoạn xương rồng nằm chéo (thân thon, mỗi đầu phình hai mấu tách rõ), đỏ sẫm, tuỷ đỏ rực lộ ở một vết nứt, quầng ấm đỏ cam
    s.circle(12, 12, 10.4, 0xe0603a, 40);
    s.line(7.4, 16.8, 16.6, 7.2, 0x5a1a24, 5.4); // thân (viền)
    s.line(7.4, 16.8, 16.6, 7.2, 0xb04a5a, 3);
    s.line(8, 15.8, 16, 7.8, 0xe08a90, 1, 190); // gờ sáng
    for (const [cx, cy] of [
      [5.4, 16.4], // đầu dưới-trái: hai mấu lệch hai bên trục
      [8.4, 19.4],
      [15.6, 4.6], // đầu trên-phải
      [18.6, 7.6],
    ])
      s.circle(cx, cy, 3.1, 0x5a1a24);
    for (const [cx, cy] of [
      [5.4, 16.4],
      [8.4, 19.4],
      [15.6, 4.6],
      [18.6, 7.6],
    ])
      s.circle(cx, cy, 2.1, 0xb04a5a);
    s.set(4.8, 15.6, 0xe08a90);
    s.set(15, 3.8, 0xe08a90);
    s.line(10.6, 13.6, 13.4, 10.6, 0xff6a3a, 1.8); // vết nứt lộ tuỷ đỏ rực
    s.line(11.2, 13.2, 12.8, 11.4, 0xffd0a0, 0.9);
  } else if (id === "xac_tram_ho") {
    // Xác Trầm Hồ (#1663 lát 7-B1, B vẽ riêng 30/11): nùi vải liệm / da úng nước xanh xám trương phềnh, lệch một bên, mép dưới rách tua không đều, dải rong rêu vắt qua, nước nhỏ giọt
    s.ellipse(11, 10, 8, 5.8, 0x4a6a62); // nùi (viền)
    s.ellipse(16, 12.6, 5, 4.6, 0x4a6a62);
    s.ellipse(7.6, 12.6, 4.4, 4.2, 0x4a6a62);
    s.ellipse(11, 9.8, 7, 4.8, 0x6f8f86);
    s.ellipse(16, 12.4, 4, 3.6, 0x6f8f86);
    s.ellipse(7.6, 12.4, 3.4, 3.2, 0x6f8f86);
    s.tri(4.6, 14, 9.6, 14.4, 6.2, 19.8, 0x5d7d74); // tua rách không đều
    s.tri(10.6, 14.6, 14.4, 14.8, 12.2, 18.2, 0x5d7d74);
    s.tri(15, 14.8, 19.6, 14, 18, 21, 0x5d7d74);
    s.ellipse(9.2, 7.6, 3.6, 1.8, 0xa9c4bc, 200); // chỗ phềnh sáng
    s.line(6, 11.4, 12.6, 12.6, 0x3a5650, 1); // nếp gấp ướt
    s.line(13, 9.6, 19, 11.2, 0x3a5650, 1);
    s.line(5, 6.4, 18.6, 15.4, 0x3f7a4a, 1.8); // dải rong rêu vắt chéo
    s.line(5.4, 6, 18.4, 14.8, 0x73b56c, 1, 190);
    s.set(6.6, 22, 0x9fd0e8, 230); // giọt nước
    s.circle(18.4, 22.4, 0.9, 0x9fd0e8, 220);
  } else if (id === "manh_so_tran") {
    // Mảnh sổ huyết trận (#1465 lát 3, ẢNH TẠM): mảnh giấy ố rách mép, vài nét chữ đỏ sẫm và nửa dấu đóng tròn
    s.tri(5, 19, 5, 5, 19, 4, 0xd8c8a0);
    s.tri(5, 19, 19, 4, 20, 18, 0xc8b88a);
    s.line(5, 5, 19, 4, 0x6a4a2a, 1.2);
    s.line(5, 5, 5, 19, 0x6a4a2a, 1.2);
    for (const y of [8, 11, 14]) s.line(8, y, 15, y, 0x8a2a2a, 1);
    s.circle(16, 16, 3, 0xb02a2a, 200);
    s.set(9, 17, 0x8a2a2a);
  } else if (id === "han_lang_mao") {
    // Hàn Lang Mao (M7.5c): nhúm lông sói băng cứng, đầu lông kết tinh, sao tuyết nhỏ
    s.line(6, 19, 8, 8, 0x86aac4, 2);
    s.line(10, 20, 11, 6, 0xbfd9ec, 2.4);
    s.line(14, 19, 15, 7, 0x86aac4, 2);
    s.line(18, 18, 18, 9, 0xd6ecf7, 1.8);
    s.tri(8, 4, 6, 9, 10, 9, 0xe6f6ff);
    s.tri(11, 2, 9, 8, 13, 8, 0xffffff);
    s.tri(15, 3, 13, 9, 17, 9, 0xe6f6ff);
    s.tri(18, 5, 16, 10, 20, 10, 0xe6f6ff);
    s.circle(12, 4, 4, 0x9fe8ff, 60);
  } else if (id === "phong_nha_vu") {
    // Phong Nha Vũ (M7.5c): lông chim thép: phiến lông bầu dục nghiêng 45 độ, sống lông bạc, gai lông, đầu mút vàng kim
    const feather = (x, y) => {
      // toạ độ trong hệ lông: u dọc theo sống (lên phải), v vuông góc
      const dx = x - 12;
      const dy = y - 12;
      const u = (dx - dy) * 0.7071;
      const v = (dx + dy) * 0.7071;
      return Math.hypot(u / 10, v / 3.6) - 1;
    };
    sdfShape(s, (x, y) => feather(x, y) * 3.2, 0x9aa0ab, 0x5f6672);
    s.line(4.5, 19.5, 19.5, 4.5, 0xeef0f4, 1.2);
    for (const t of [-4, -1, 2, 5]) {
      const cx = 12 + t * 0.7071;
      const cy = 12 - t * 0.7071;
      s.line(cx, cy, cx - 2.2, cy - 2.2, 0xc9ccd6, 1);
      s.line(cx, cy, cx + 2.2, cy + 2.2, 0x7b808c, 1);
    }
    s.circle(19.5, 4.5, 1.8, 0xe8c25a);
  } else if (id === "tuong_cot") {
    // Tượng Cốt (M7.5c): khúc xương voi to, hai đầu khớp tròn, vân nâu, vệt tuyết trắng
    s.line(7, 17, 17, 7, 0x8a7a5a, 5);
    s.line(7, 17, 17, 7, 0xe8dfc8, 3.6);
    s.circle(6, 18, 3.4, 0xe8dfc8);
    s.circle(4.5, 16.5, 2.4, 0xcdbfa0);
    s.circle(18, 6, 3.4, 0xe8dfc8);
    s.circle(19.5, 7.5, 2.4, 0xcdbfa0);
    s.line(11, 14, 14, 11, 0x5a4630, 1);
    s.circle(9, 14, 1.6, 0xffffff, 230);
    s.circle(15, 9, 1.4, 0xffffff, 230);
  } else if (id === "doc_tuoc_nang") {
    // Độc Tước Nang (M7.5c): túi độc sẻ nhỏ, bầu tím lục, cuống buộc dây, giọt độc
    s.rect(10, 4, 4, 3, 0x3f6e34);
    s.rect(9, 6, 6, 2, 0xc9a24a);
    s.ellipse(12, 14, 6.5, 6, 0x5f9a4a);
    s.ellipse(12, 15, 4.6, 4, 0x9a5fc8);
    s.circle(10, 12, 1.6, 0xe6c8ff, 210);
    s.tri(18, 16, 20, 21, 16, 20, 0x8fe35a);
    s.circle(18, 21, 1.4, 0x8fe35a);
  } else if (id === "thien_han_chau") {
    // Thiên Hàn Châu (M7.5c, trùm, độ hiếm 4): viên châu băng sáng, vòng hàn khí, tia sao bốn hướng
    s.circle(12, 12, 10, 0x6fc3e6, 50);
    s.ring(12, 12, 9.5, 1, 0xcfeeff, 170);
    s.circle(12, 12, 6.8, 0x2d5f8c);
    s.circle(12, 12, 5.8, 0x4a86b8);
    s.circle(12, 12, 3.4, 0x9fe8ff);
    s.circle(9.4, 9.4, 2, 0xffffff, 235);
    for (const [x, y, x2, y2] of [
      [12, 0.5, 12, 3.5],
      [12, 20.5, 12, 23.5],
      [0.5, 12, 3.5, 12],
      [20.5, 12, 23.5, 12],
    ])
      s.line(x, y, x2, y2, 0xe6f6ff, 1.2);
  } else if (id === "giao_lan") {
    // Giao lân: vảy giao đen biếc hình thoi, ánh lam
    s.tri(12, 2, 3, 12, 21, 12, 0x2e5a7a);
    s.tri(12, 22, 3, 12, 21, 12, 0x1d3550);
    s.tri(12, 5, 6, 12, 18, 12, 0x3e7a9a);
    s.tri(12, 19, 6, 12, 18, 12, 0x24465f);
    s.line(12, 5, 12, 19, 0x6fc3e6, 1);
    s.circle(12, 12, 2.2, 0xcff4ff);
  } else if (id === "vay_mang") {
    // Vảy Xích Mãng hình khiên đỏ viền kim
    s.tri(12, 3, 4, 11, 20, 11, 0xe8c25a);
    s.tri(12, 20, 4, 11, 20, 11, 0xe8c25a);
    s.tri(12, 5, 6, 11, 18, 11, 0xb3262a);
    s.tri(12, 18, 6, 11, 18, 11, 0x8f1d21);
    s.circle(12, 11, 2, 0xffd966);
  } else if (id === "kiem_nanh_nguyet") {
    // Kiếm Nanh Nguyệt (bộ V Lang Hoang, B vẽ riêng 29/11): đao cong như nanh trăng khuyết, lưỡi bạc có răng cưa mặt trong, chắn kiếm hình nanh, chuôi quấn vàng, đuôi chuôi hình trăng
    const pts = [
      [6.5, 17.5, 2.6],
      [8.5, 13.5, 3.0],
      [11.5, 9.8, 3.0],
      [15.2, 7, 2.6],
      [19, 5.4, 1.8],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, w0] = pts[i];
      const [x1, y1] = pts[i + 1];
      s.line(x0, y0, x1, y1, 0x6a7a92, w0 + 1.2); // viền tối
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, w0] = pts[i];
      const [x1, y1] = pts[i + 1];
      s.line(x0, y0, x1, y1, 0xc4cfe0, w0);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      s.line(x0 + 0.8, y0 - 0.8, x1 + 0.8, y1 - 0.8, 0xffffff, 0.9); // gờ sáng mặt ngoài
    }
    for (const [x, y] of [
      [9.6, 15.6],
      [11.6, 12.8],
      [14, 10.6],
    ])
      s.tri(x, y, x + 2.2, y + 0.4, x + 0.4, y + 2.4, 0x6a7a92); // răng cưa mặt trong
    s.tri(4.4, 14.4, 11, 17.4, 8.4, 19, 0xf0f4f8); // chắn kiếm hình nanh
    s.tri(4.4, 14.4, 8, 17.6, 6, 18.6, 0x8a96aa);
    s.line(4.4, 20.4, 7.6, 17.2, 0x3a4658, 2.6); // chuôi
    s.line(5, 19.8, 6.2, 18.6, 0xe8c25a, 1);
    s.line(4.4, 20.4, 5.6, 19.2, 0xe8c25a, 1);
    s.circle(3.6, 21.4, 1.8, 0xe8c25a); // đuôi chuôi hình trăng khuyết
    s.circle(4.3, 21, 1.5, 0x3a4658);
  } else if (id === "bao_huyet_nguyet") {
    // Bào Huyết Nguyệt (bộ V Lang Hoang, B vẽ riêng 29/11): áo choàng đỏ thẫm viền vàng, cổ lông sói xám trắng, trăng khuyết vàng trước ngực, đai lưng sẫm
    s.tri(12, 5, 2.5, 20.5, 21.5, 20.5, 0x7a1e26); // vạt choàng
    s.tri(12, 5, 4, 19, 20, 19, 0xa83a42);
    s.tri(12, 5, 2, 12.5, 7, 17, 0x8a2a32); // tay áo trái
    s.tri(12, 5, 22, 12.5, 17, 17, 0x8a2a32); // tay áo phải
    s.rect(6.4, 16, 11.2, 1.4, 0x3a1218); // đai
    s.rect(11, 15.8, 2, 1.8, 0xe8c25a);
    s.line(3, 20.6, 21, 20.6, 0xe8c25a, 1.2); // viền gấu
    // trăng khuyết vàng trước ngực
    // lưỡi liềm dày: vầng vàng lớn bị khoét bởi vầng nhỏ lệch phải, viền vàng sẫm để thành cung trăng chứ không thành tia chớp
    s.circle(11.4, 12.4, 4.6, 0xb8923f);
    s.circle(11.4, 12.4, 3.9, 0xffd966);
    s.circle(14.2, 11.4, 3.6, 0xb8923f);
    s.circle(14.4, 11.4, 3.1, 0xa83a42);
    // cổ lông sói: hai chùm lông xám trắng nhọn
    s.ellipse(12, 6, 5.4, 2.2, 0xdfe3e8);
    for (const x of [7.4, 9.4, 11.4, 13.4]) s.tri(x, 6.4, x + 1.6, 9.4, x + 2.6, 6.2, 0xc8cdd4);
    s.ellipse(12, 5.4, 3.8, 1.4, 0xf4f6f8);
  } else if (id === "phu_hon_thien_lang") {
    // Phù Hồn Thiên Lang (bộ V Lang Hoang, B vẽ riêng 29/11): phù ngọc xanh, mặt có đầu sói trắng (hai tai nhọn, mắt, mõm), dây đỏ, tua kết nanh
    s.line(12, 1.6, 12, 5, 0xa31d1d, 1.5);
    s.rect(6.6, 4.4, 10.8, 14.2, 0xeaf6f2);
    s.rect(7.6, 5.4, 8.8, 12.2, 0x7fb8aa);
    s.rect(7.6, 5.4, 8.8, 1.6, 0x5a9a8a);
    s.tri(8.2, 7, 9.4, 11.4, 11, 9.4, 0xeaf6f2); // tai trái
    s.tri(15.8, 7, 14.6, 11.4, 13, 9.4, 0xeaf6f2); // tai phải
    s.ellipse(12, 12.6, 3.8, 3.2, 0xeaf6f2); // mặt
    s.tri(9.4, 13, 14.6, 13, 12, 17.2, 0xeaf6f2); // mõm
    s.rect(10, 11.8, 1.4, 1.2, 0x2a5a50); // mắt
    s.rect(12.6, 11.8, 1.4, 1.2, 0x2a5a50);
    s.set(12, 16, 0x2a5a50); // mũi
    s.line(10, 18.8, 9.2, 21.6, 0xa31d1d, 1.2);
    s.line(14, 18.8, 14.8, 21.6, 0xa31d1d, 1.2);
    s.tri(8.4, 21.4, 10, 21.4, 9.2, 23.4, 0xf4f0e0); // nanh treo tua
    s.tri(14, 21.4, 15.6, 21.4, 14.8, 23.4, 0xf4f0e0);
  } else if (id === "huyet_anh_ngoa") {
    // Huyết Ảnh Ngoa (B vẽ riêng 29/11): hài đỏ sẫm mũi cong, đế và miệng gần đen, vân huyết sáng; hai tàn ảnh mờ phía sau (phân quang) + sương máu
    for (const [dx, a] of [
      [-5, 55],
      [-2.6, 95],
    ]) {
      s.rect(8 + dx, 5, 6, 11, 0xa83a48, a);
      s.rect(8 + dx, 15, 12, 4, 0xa83a48, a);
      s.ellipse(19 + dx, 17, 3, 2.5, 0xa83a48, a);
    }
    s.rect(8, 5, 6, 11, 0xa83a48);
    s.rect(8, 4, 6, 2, 0x3e1820);
    s.rect(8, 15, 12, 4, 0xa83a48);
    s.ellipse(19, 17, 3, 2.5, 0xa83a48);
    s.tri(20.4, 15.4, 23.4, 13.4, 22.6, 17.6, 0xa83a48); // mũi cong hếch
    s.rect(7, 18, 14, 2, 0x3e1820);
    s.line(9, 8, 13, 8, 0xff6a78, 1);
    s.line(11, 9, 11, 13, 0xff6a78, 1, 190); // vân huyết
    s.set(10, 6, 0xffb0b8);
    s.circle(4, 8, 1.1, 0xc03040, 140); // sương máu
    s.circle(2.4, 12, 0.9, 0xc03040, 110);
  } else if (id === "kiem_giac_giao") {
    // Kiếm Sừng Giao (bộ VI Triều Khư, B vẽ riêng 30/11): kiếm thẳng rèn từ sừng giao, lưỡi pha lê xanh nhạt có rãnh xoắn chéo như vân sừng, mũi nhọn, chắn kiếm và chuôi đỏ sẫm bọc cốt long huyết
    const bl = [
      [7.6, 16.4],
      [19.6, 4.4],
    ];
    s.line(bl[0][0], bl[0][1], bl[1][0], bl[1][1], 0x2f5f95, 4.4); // viền xanh sẫm
    s.line(bl[0][0], bl[0][1], bl[1][0], bl[1][1], 0xcfe6f2, 3);
    s.line(bl[0][0] + 0.8, bl[0][1] - 0.8, bl[1][0] + 0.8, bl[1][1] - 0.8, 0xffffff, 1); // gờ sáng
    s.tri(19.6, 4.4, 22.4, 1.6, 21.2, 5.6, 0x2f5f95); // mũi nhọn
    s.tri(19.6, 4.4, 22.4, 1.6, 20.6, 5.0, 0xcfe6f2);
    for (const k of [0.2, 0.42, 0.64, 0.84]) {
      // rãnh xoắn chéo ngang lưỡi
      const cx = bl[0][0] + (bl[1][0] - bl[0][0]) * k;
      const cy = bl[0][1] + (bl[1][1] - bl[0][1]) * k;
      s.line(cx - 1.4, cy - 0.2, cx + 0.2, cy + 1.4, 0x7fb0d0, 0.9);
    }
    s.line(5, 11.6, 12.4, 19, 0x6a1f2a, 2.4); // chắn kiếm
    s.line(5, 11.6, 12.4, 19, 0xb04a5a, 1.2);
    s.line(4.6, 19.6, 8, 16.2, 0x3a1218, 2.6); // chuôi bọc
    s.line(5, 19.2, 6, 18.2, 0xb04a5a, 1);
    s.line(6.8, 17.4, 7.6, 16.6, 0xb04a5a, 1);
    s.circle(3.6, 20.6, 1.9, 0x6a1f2a); // đầu chuôi đốt long huyết
    s.circle(3.4, 20.4, 1.1, 0xe08a90);
  } else if (id === "bao_lan_giao") {
    // Bào Lân Giao (bộ VI Triều Khư, B vẽ riêng 30/11): áo choàng ghép vảy giao xanh huyền xếp lớp như ngói, vai có hai tấm vảy lớn, viền và đai bằng gân giao hàn nhạt
    s.tri(12, 4, 2.6, 15, 8.6, 18.4, 0x1d3f6a); // tay áo
    s.tri(12, 4, 21.4, 15, 15.4, 18.4, 0x1d3f6a);
    s.tri(12, 3.6, 5.6, 21, 18.4, 21, 0x1d3f6a); // thân
    s.tri(12, 5, 6.8, 20, 17.2, 20, 0x2f5f95);
    // vảy xếp lớp (hàng so le)
    for (let r = 0; r < 4; r++) {
      const y = 10.6 + r * 2.6;
      const half = 2 + r * 1.2;
      for (let x = 12 - half + (r % 2) * 1.1; x <= 12 + half; x += 2.2) {
        s.ellipse(x, y, 1.4, 1.5, 0x5f8fd0);
        s.set(Math.round(x), Math.round(y + 1), 0x1d3f6a);
      }
    }
    for (const [x, y] of [
      [4.6, 14.4],
      [19.4, 14.4],
    ]) {
      s.ellipse(x, y, 2, 2.2, 0x5f8fd0); // vảy vai
      s.line(x - 1.4, y + 1.8, x + 1.4, y + 1.8, 0xb8dcea, 1);
    }
    s.line(10, 6.4, 12, 11, 0xb8dcea, 1.6); // cổ chữ Y gân giao hàn
    s.line(14, 6.4, 12, 11, 0xb8dcea, 1.6);
    s.rect(8, 11.8, 8, 1.6, 0x8fc0d8); // đai
    s.rect(11.2, 11.8, 1.6, 9, 0x8fc0d8);
    s.line(6, 21, 18, 21, 0xb8dcea, 1); // viền gấu
  } else if (id === "phu_cot_long") {
    // Phù Cốt Long (bộ VI Triều Khư, B vẽ riêng 30/11): phù là MỘT ĐỐT LONG HUYẾT dài dạng xương (thân thon, hai đầu phình hai mấu), quầng ấm đỏ cam, một nét sóng chữ S sáng khắc dọc thân; dây đỏ buộc đầu trên, tua gân giao ở đầu dưới
    s.circle(12, 12.4, 10, 0xe06a3a, 34); // quầng ấm
    s.line(12, 1, 12, 4.4, 0xa31d1d, 1.5);
    for (const [cx, cy] of [
      [9.4, 5.6],
      [14.6, 5.6],
      [9.4, 18.6],
      [14.6, 18.6],
    ])
      s.circle(cx, cy, 2.8, 0x6a1f2a); // mấu hai đầu (viền)
    s.rect(8.2, 6, 7.6, 12.4, 0x6a1f2a); // thân (viền)
    for (const [cx, cy] of [
      [9.4, 5.6],
      [14.6, 5.6],
      [9.4, 18.6],
      [14.6, 18.6],
    ])
      s.circle(cx, cy, 1.9, 0xb04a5a);
    s.rect(9.2, 6, 5.6, 12.4, 0xb04a5a);
    s.line(9.6, 6.6, 9.6, 17.6, 0xe08a90, 1, 180); // vệt sáng mép trái
    let px = 12;
    let py = 7;
    for (let i = 1; i <= 8; i++) {
      // nét sóng chữ S khắc dọc thân
      const nx = 12 + Math.sin(i * 1.0) * 1.9;
      const ny = 7 + i * 1.4;
      s.line(px, py, nx, ny, 0xf2d6c8, 1.1);
      px = nx;
      py = ny;
    }
    s.line(11, 21.6, 10.2, 23.4, 0x5f8fa8, 1.2); // tua gân giao
    s.line(13, 21.6, 13.8, 23.4, 0x5f8fa8, 1.2);
  } else if (id === "trieu_hanh_ngoa") {
    // Triều Hành Ngoa (bộ VI Triều Khư, B vẽ riêng 30/11): hài xanh lục xám (làm từ Xác Trầm Hồ), mũi hài cuộn như ngọn sóng có bọt trắng, hai vây giao ở gót, đường sóng ở ống hài, vệt gợn dưới đế
    s.tri(8, 7.6, 3.6, 6.2, 8, 12, 0x9fd0e8); // hai vây giao ở gót (dính vào ống hài)
    s.tri(8, 12, 4.2, 12.4, 8, 16.4, 0x9fd0e8);
    s.tri(8, 8.6, 5, 7.6, 8, 11.4, 0xd8f0f8);
    s.rect(8, 5, 6, 11, 0x3f6a82); // ống hài
    s.rect(8.6, 5.6, 4.8, 9.6, 0x4f8aa0);
    s.rect(8, 4, 6, 2, 0xd8f0f8); // miệng hài
    s.rect(8, 15, 12, 4, 0x3f6a82); // thân hài
    s.rect(8.6, 15.6, 11, 2.6, 0x4f8aa0);
    s.ellipse(19, 17, 3, 2.5, 0x4f8aa0);
    s.circle(21.6, 14.8, 2.2, 0xd8f0f8); // mũi cuộn thành ngọn sóng
    s.circle(22.2, 14, 1.2, 0x4f8aa0);
    s.set(20.4, 12.8, 0xffffff);
    s.set(23, 13, 0xffffff);
    s.rect(7, 18, 14, 2, 0x1f3a48); // đế
    s.line(9.2, 8.4, 10.4, 7.6, 0xd8f0f8, 1); // đường sóng ở ống hài
    s.line(10.4, 7.6, 11.6, 8.4, 0xd8f0f8, 1);
    s.line(11.6, 8.4, 12.8, 7.6, 0xd8f0f8, 1);
    s.line(9.4, 11.4, 10.6, 10.6, 0xd8f0f8, 1);
    s.line(10.6, 10.6, 11.8, 11.4, 0xd8f0f8, 1);
    s.line(11.8, 11.4, 13, 10.6, 0xd8f0f8, 1);
    s.line(8.4, 21.4, 20.4, 21.4, 0x9fd0e8, 1, 150); // gợn nước dưới đế
  } else if (id === "kiem_hat_vi") {
    // Kiếm Hạt Vĩ (bộ VII Vọng Quan, B vẽ riêng 30/11): lưỡi cong đen lục chúc mũi xuống như ngạnh đuôi bọ cạp, mép sáng lục độc, chắn kiếm hai càng kẹp vàng, chuôi bọc da, đầu chuôi giọt tủy tím
    const bl = [
      [7.6, 16.4],
      [10.8, 12.6],
      [14.2, 9.2],
      [17.6, 6.8],
      [20.4, 6.2],
      [21.6, 9.4],
    ];
    const ws = [4.6, 4.4, 4, 3.4, 2.6];
    for (let i = 0; i < 5; i++)
      s.line(bl[i][0], bl[i][1], bl[i + 1][0], bl[i + 1][1], 0x1c2618, ws[i] + 1.2);
    for (let i = 0; i < 5; i++)
      s.line(bl[i][0], bl[i][1], bl[i + 1][0], bl[i + 1][1], 0x3f5232, ws[i]);
    for (let i = 0; i < 4; i++)
      s.line(bl[i][0] + 0.8, bl[i][1] - 0.9, bl[i + 1][0] + 0.8, bl[i + 1][1] - 0.9, 0xb8e070, 1); // mép sáng độc
    for (const [x, y] of [
      [12.4, 13.6],
      [15.6, 10.8],
      [18.6, 8.8],
    ])
      s.set(Math.round(x), Math.round(y), 0x1c2618); // răng cưa mặt trong
    s.line(4.4, 12.6, 10.2, 18.4, 0x1c2618, 2.8); // chắn kiếm (thân)
    s.line(4.4, 12.6, 10.2, 18.4, 0xc8a84a, 1.4);
    s.tri(4.4, 12.6, 3.2, 9.8, 6.6, 11.2, 0xc8a84a); // hai càng kẹp hướng về phía mũi
    s.tri(10.2, 18.4, 13, 17.4, 11.4, 21, 0xc8a84a);
    s.line(4.4, 20.2, 7.8, 16.6, 0x3a2a1a, 2.8); // chuôi bọc da
    s.line(5.2, 19.6, 6.2, 18.6, 0xc8a84a, 1);
    s.circle(3.6, 21, 1.9, 0x4a1f6a); // đầu chuôi giọt tủy
    s.circle(3.4, 20.8, 1.2, 0xb878f0);
    s.set(2.8, 20.2, 0xffffff, 220);
  } else if (id === "bao_sa_giap") {
    // Bào Sa Giáp (bộ VII Vọng Quan, B vẽ riêng 30/11): giáp ghép vỏ hạt xếp lá chồng như đốt lưng bọ cạp (lá trên đè lá dưới), cổ cao chữ V, hai vai giáp càng, sống lưng sẫm, gấu áo viền tím tủy
    for (const x of [5.2, 18.8]) {
      s.ellipse(x, 8.8, 4.4, 3.2, 0x4a3414); // vai giáp càng
      s.ellipse(x, 8.4, 3.6, 2.4, 0xc8a060);
      s.line(x - 2, 8.2, x + 2, 8.2, 0xe8d08a, 1, 200);
    }
    for (const [y, rx] of [
      [19.4, 7.4],
      [16.4, 6.8],
      [13.4, 6.6],
      [10.4, 7.2],
    ]) {
      s.ellipse(12, y, rx + 0.9, 2.9, 0x4a3414);
      s.ellipse(12, y - 0.2, rx, 2.3, 0xc8a060);
      s.line(12 - rx * 0.62, y - 1.2, 12 + rx * 0.62, y - 1.2, 0xe8d08a, 1, 220);
    }
    s.line(12, 6.4, 12, 21.2, 0x4a3414, 1.2); // sống lưng
    s.tri(8, 4, 16, 4, 12, 9.6, 0x4a3414); // cổ cao chữ V
    s.tri(9.2, 4.6, 14.8, 4.6, 12, 8.2, 0xe8d08a);
    s.line(5.2, 21.8, 18.8, 21.8, 0x8a4ab0, 1.6); // gấu áo viền tím tủy
  } else if (id === "kim_sa_phu") {
    // Kim Sa Phù (bộ VII Vọng Quan, B vẽ riêng 30/11): dải phù vàng cát mài rách đáy, dây đỏ buộc trên, giữa vẽ hình con bọ cạp tím tủy (hai càng, thân, đuôi cuộn) giữa hai vạch ngang
    s.rect(6.6, 3, 10.8, 17.4, 0x5a420e);
    s.rect(7.4, 3.8, 9.2, 15.8, 0xd0b04a);
    s.tri(6.6, 20.4, 9.6, 20.4, 7.6, 23, 0xd0b04a); // đáy rách do cát mài
    s.tri(10.4, 20.4, 13.6, 20.4, 12, 22.2, 0xd0b04a);
    s.tri(14.4, 20.4, 17.4, 20.4, 16.6, 23.2, 0xd0b04a);
    s.line(7.8, 20.2, 16.6, 20.2, 0xd0b04a, 1.2);
    s.line(12, 0, 12, 3.8, 0xb02a2a, 1.6); // dây đỏ
    s.circle(12, 3.6, 1.1, 0xb02a2a);
    s.line(8.4, 6.2, 15.6, 6.2, 0x5a2a7a, 1); // hai vạch ngang
    s.line(8.4, 18, 15.6, 18, 0x5a2a7a, 1);
    s.ellipse(12, 12.4, 1.7, 2.3, 0x5a2a7a); // thân bọ cạp
    s.line(11.2, 10.4, 8.8, 8.4, 0x5a2a7a, 1.2); // hai càng
    s.line(8.8, 8.4, 8.6, 10, 0x5a2a7a, 1);
    s.line(12.8, 10.4, 15.2, 8.4, 0x5a2a7a, 1.2);
    s.line(15.2, 8.4, 15.4, 10, 0x5a2a7a, 1);
    for (const [x1, y1, x2, y2] of [
      [10.4, 12, 8.8, 12.8],
      [13.6, 12, 15.2, 12.8],
      [10.6, 13.4, 9, 15],
      [13.4, 13.4, 15, 15],
    ])
      s.line(x1, y1, x2, y2, 0x5a2a7a, 0.9); // chân
    s.line(12, 14.6, 13.2, 16.4, 0x5a2a7a, 1.2); // đuôi cuộn lên
    s.line(13.2, 16.4, 15, 15.6, 0x5a2a7a, 1.2);
    s.line(15, 15.6, 14.8, 13.4, 0x5a2a7a, 1.2);
  } else if (id === "sa_hanh_ngoa") {
    // Sa Hành Ngoa (bộ VII Vọng Quan, B vẽ riêng 30/11): hài da hạt màu cát, mũi nhọn cong vút lên như hài sa mạc, ba lá giáp ngang ở cẳng, miệng khăn vàng viền tím, đụn cát dưới đế
    s.rect(7.4, 3.4, 7.4, 12.2, 0x4a3414); // cẳng hài
    s.rect(8.2, 4.2, 5.8, 10.6, 0xc8a060);
    s.rect(7.4, 3.4, 7.4, 2.4, 0xe8d08a); // miệng khăn
    s.line(7.6, 6.2, 14.6, 6.2, 0x8a4ab0, 1);
    for (const y of [8.2, 10.6, 13]) {
      s.line(8.2, y, 14, y, 0x8a6a34, 1);
      s.line(8.4, y - 0.8, 13.8, y - 0.8, 0xe8d08a, 1, 180);
    }
    s.rect(7.4, 14.6, 11.6, 4.4, 0x4a3414); // bàn hài
    s.rect(8.2, 15.2, 10.6, 3.2, 0xc8a060);
    s.tri(18, 14.6, 18, 19, 22.8, 10.4, 0x4a3414); // mũi cong vút
    s.tri(18, 15.4, 18, 18.2, 21.8, 11.6, 0xc8a060);
    s.set(21.4, 11.2, 0xe8d08a);
    s.rect(6.6, 19, 12.6, 1.8, 0x2f2210); // đế
    s.tri(4.4, 22.4, 11, 20.8, 17.6, 22.4, 0xd8c08a, 190); // đụn cát
  } else if (id === "kiem_tan_y") {
    // Kiếm Tàn Ý (bộ VIII Tiểu Phong Quan, B vẽ riêng 1/12): lưỡi thép xám GÃY chéo giữa chừng (đầu gãy lởm chởm), một mảnh vụn còn lơ lửng phía trên chỗ gãy; chắn kiếm đóng đinh, chuôi quấn vải đỏ sẫm, giọt đỏ nơi ngón tay chạm (khác kiếm xương hổ của bộ IX)
    s.line(8.6, 16.4, 15.8, 9.2, 0x3a4658, 4); // viền lưỡi
    s.line(8.6, 16.4, 15.8, 9.2, 0xcfd8e4, 2.8);
    s.line(9, 15.8, 15.2, 9.6, 0xffffff, 0.9, 220); // mép sáng
    s.tri(14.4, 7.4, 18.4, 8.6, 15.2, 12, 0x3a4658); // đầu gãy lởm chởm (viền)
    s.tri(15, 8.4, 17.2, 9.2, 15.4, 11, 0xcfd8e4);
    s.tri(16.6, 9.6, 19, 11.4, 15.8, 12.6, 0x3a4658);
    s.tri(16.4, 10.4, 17.8, 11.4, 16, 12, 0xcfd8e4);
    s.tri(18.6, 3.2, 22.2, 2.2, 20.8, 6.6, 0x3a4658); // mảnh vụn lơ lửng
    s.tri(19.4, 3.8, 21.4, 3.2, 20.6, 5.6, 0xeaf2fa);
    s.line(5.4, 14.2, 11.8, 20.2, 0x3a4658, 3.4); // chắn kiếm
    s.line(5.8, 14.2, 11.8, 19.8, 0x8a96a8, 1.6);
    s.set(6, 14.8, 0xffffff);
    s.set(11, 19.2, 0xffffff);
    s.line(8.4, 18, 3.6, 22.2, 0x4a1a1a, 3); // chuôi quấn vải
    s.line(8.4, 18, 3.6, 22.2, 0x8a2a2a, 1.8);
    s.circle(2.8, 22.8, 1.5, 0x3a4658); // núm chuôi
    s.set(13, 15, 0xc84040, 235); // giọt đỏ
  } else if (id === "bao_khoi_giap") {
    // Bào Khôi Giáp (bộ VIII Tiểu Phong Quan, B vẽ riêng 1/12): áo ghép giáp khôi lỗi xám thép: hai tấm giáp vai tròn, tấm ngực đóng đinh có lõi xanh băng hình thoi ở giữa, ba tầng giáp gấu xếp ngói
    s.tri(12, 4, 2.6, 15, 8.6, 18.4, 0x3a424e); // tay áo
    s.tri(12, 4, 21.4, 15, 15.4, 18.4, 0x3a424e);
    s.tri(12, 3.6, 5.6, 21, 18.4, 21, 0x3a424e); // thân
    s.tri(12, 5, 6.8, 20, 17.2, 20, 0x6a727e);
    s.rect(8.2, 9.2, 7.6, 7.4, 0x2e343c); // tấm ngực (viền)
    s.rect(8.8, 9.8, 6.4, 6.2, 0x8a919c);
    s.tri(12, 10.6, 9.8, 13, 12, 15.4, 0x9ad0e8); // lõi khôi lỗi hình thoi
    s.tri(12, 10.6, 14.2, 13, 12, 15.4, 0x5aa0c8);
    s.set(11.2, 12.2, 0xffffff, 230);
    for (const [x, y] of [
      [9.4, 10.6],
      [14.6, 10.6],
      [9.4, 15],
      [14.6, 15],
    ])
      s.set(Math.round(x - 0.5), Math.round(y - 0.5), 0xd8dee6); // đinh tán
    for (const [x, y] of [
      [4.6, 14.2],
      [19.4, 14.2],
    ]) {
      s.ellipse(x, y, 2.4, 2.6, 0x2e343c); // giáp vai
      s.ellipse(x, y, 1.8, 2, 0x8a919c);
      s.line(x - 1.2, y - 0.8, x + 1.2, y - 0.8, 0xd8dee6, 0.9);
    }
    for (const y of [17.8, 19.4, 21]) s.line(6.4, y, 17.6, y, y === 21 ? 0x2e343c : 0xb8c0c8, 1); // giáp gấu xếp ngói
  } else if (id === "phu_khoi_hach") {
    // Phù Khôi Hạch (bộ VIII Tiểu Phong Quan, B vẽ riêng 1/12): tấm phù đá xám bo góc đóng hai đinh, giữa khoét ô thoi chứa lõi khôi lỗi xanh băng với một tia sét nhỏ bị nhốt; dây đỏ buộc trên
    s.line(12, 0, 12, 3.4, 0xa31d1d, 1.6);
    s.rect(6.4, 3.2, 11.2, 17.6, 0x2a4a6a);
    s.rect(7.2, 4, 9.6, 16, 0x7e8a98);
    s.rect(7.2, 4, 9.6, 2, 0x9aa6b4);
    s.tri(12, 6.6, 8, 12, 12, 17.4, 0x1c2a3a); // ô thoi (viền)
    s.tri(12, 6.6, 16, 12, 12, 17.4, 0x1c2a3a);
    s.tri(12, 7.8, 9.4, 12, 12, 16.2, 0x9ad0e8);
    s.tri(12, 7.8, 14.6, 12, 12, 16.2, 0x6ab4d8);
    s.line(12.8, 8.8, 11, 12, 0xffffff, 1.1); // tia sét bị nhốt
    s.line(11, 12, 13, 12.4, 0xffffff, 1.1);
    s.line(13, 12.4, 11.2, 15.2, 0xffffff, 1.1);
    s.circle(8.6, 18.6, 0.8, 0xd8dee6);
    s.circle(15.4, 18.6, 0.8, 0xd8dee6);
  } else if (id === "hanh_quan_ngoa") {
    // Hành Quân Ngoa (bộ VIII Tiểu Phong Quan, B vẽ riêng 1/12): hài chiến thép xám: ống hài ghép ba tấm giáp ngang, đinh tán, mũi bịt thép, đế đóng đinh và gót cao
    s.rect(8, 3.6, 6.6, 12.4, 0x2e343c); // ống hài
    s.rect(8.6, 4.2, 5.4, 11.2, 0x6a727e);
    s.rect(8, 3.6, 6.6, 2.2, 0xb8c0c8); // miệng hài
    for (const y of [7.6, 10.4, 13.2]) {
      s.line(8.6, y, 14, y, 0x2e343c, 1);
      s.line(8.8, y - 0.8, 13.8, y - 0.8, 0xb8c0c8, 1, 190);
    }
    s.set(9, 9, 0xd8dee6);
    s.set(13, 9, 0xd8dee6);
    s.set(9, 11.6, 0xd8dee6);
    s.set(13, 11.6, 0xd8dee6);
    s.rect(8, 15.6, 11.8, 4, 0x2e343c); // bàn hài
    s.rect(8.6, 16.2, 10.6, 2.6, 0x6a727e);
    s.ellipse(19.2, 17.8, 2.8, 2.4, 0x2e343c); // mũi bịt thép
    s.ellipse(19.2, 17.8, 2, 1.7, 0x9aa4b0);
    s.set(18.6, 17, 0xffffff);
    s.rect(7, 19.2, 13.6, 2, 0x1c2026); // đế
    s.rect(6.6, 19.2, 3, 3.2, 0x1c2026); // gót cao
    for (const x of [10.6, 13.4, 16.2]) s.set(Math.round(x), 20, 0x9aa4b0, 220); // đinh đế
  } else if (id === "thien_giai_ngoa") {
    // Thiên Giải Ngoa (bộ IX Bến Cuối, B vẽ riêng 1/12): hài vải xám cát viền hào quang vàng nhạt, một sợi xích mảnh quấn chéo quanh ống hài (bốn mắt xích), đầu xích đứt buông xuống ở cổ chân
    s.rect(8, 4, 6.2, 11.6, 0x4a4634); // ống hài
    s.rect(8.6, 4.6, 5, 10.2, 0xc8c0a0);
    s.rect(8, 3.8, 6.2, 2, 0xf6f0d8); // miệng sáng
    s.rect(8, 15.2, 11.6, 4, 0x4a4634); // bàn hài
    s.rect(8.6, 15.8, 10.4, 2.6, 0xc8c0a0);
    s.ellipse(19, 17.4, 2.8, 2.4, 0xc8c0a0);
    s.rect(7, 18.8, 13.6, 2, 0x3a3624); // đế
    for (const [x, y, rx, ry] of [
      [9.4, 7.2, 2.4, 1.5],
      [12, 9.6, 1.5, 2.4],
      [10, 12.4, 2.4, 1.5],
    ]) {
      s.ellipse(x, y, rx, ry, 0x2e3644); // mắt xích quấn chéo: viền tối, ruột sáng
      s.ellipse(x, y, rx - 0.9, ry - 0.7, 0xb8c4d4);
    }
    s.line(10, 13.6, 9.4, 16.2, 0x2e3644, 1.4); // đầu xích đứt buông xuống
    s.ellipse(9.4, 17.2, 1.2, 1.6, 0x2e3644);
    s.ellipse(9.4, 17.2, 0.5, 0.9, 0xb8c4d4);
    s.line(8.4, 21.2, 20, 21.2, 0xf6f0d8, 1, 150); // vệt sáng dưới đế
  } else if (id === "phu_phong_an") {
    // Phù Phong Ấn (bộ IX Bến Cuối, B vẽ riêng 1/12): dải phù vàng nhạt viền nâu, giữa đóng ấn vuông đỏ dán hai băng niêm phong chéo; một dây xích mảnh vắt ngang chỗ ấn; đáy tua rách, dây đỏ buộc trên
    s.rect(6.6, 3, 10.8, 17.4, 0x5a4a2a);
    s.rect(7.4, 3.8, 9.2, 15.8, 0xf2e6b0);
    s.tri(6.6, 20.4, 9.6, 20.4, 7.8, 23, 0xf2e6b0);
    s.tri(10.4, 20.4, 13.6, 20.4, 12, 22.4, 0xf2e6b0);
    s.tri(14.4, 20.4, 17.4, 20.4, 16.4, 23, 0xf2e6b0);
    s.line(12, 0, 12, 3.8, 0xb02a2a, 1.6);
    s.circle(12, 3.6, 1.1, 0xb02a2a);
    s.rect(8.8, 7.6, 6.4, 6.4, 0x8a1e1e); // ấn vuông đỏ
    s.rect(9.4, 8.2, 5.2, 5.2, 0xc43a3a);
    s.line(10.2, 9, 13.8, 12.6, 0xf2e6b0, 1); // hai nét chéo băng niêm phong (không khắc nét vuông xoáy: đọc ra chữ Hán)
    s.line(13.8, 9, 10.2, 12.6, 0xf2e6b0, 1);
    for (const x of [8.6, 11, 13.4, 15.8]) {
      s.ellipse(x, 16.6, 1.5, 1.1, 0x5a6678); // dây xích vắt ngang
      s.ellipse(x, 16.6, 0.8, 0.5, 0xf2e6b0);
    }
    s.line(8.4, 5.6, 15.6, 5.6, 0x5a4a2a, 1);
  } else if (id === "kiem_pha_an") {
    // Kiếm Phá Ấn (bộ IX Bến Cuối, B vẽ riêng 30/11): lưỡi xương hổ trắng ngà chéo lên phải, mép sáng, ba mấu xương ở sống kiếm, vết nứt băng xanh dọc lưỡi (nơi phong ấn vỡ);
    // chắn kiếm là một vòng xích GÃY (hở một khoảng) cùng hai khoen xích đứt buông xuống, chuôi quấn vải xám (khác thanh kiếm thép phẳng của bộ VIII)
    s.line(8.6, 15.4, 19.4, 5, 0x6a5a48, 3.2); // bóng xương
    s.line(8.6, 15.4, 19.4, 5, 0xf0ece0, 2.2);
    s.line(9.4, 14.2, 19.6, 4.4, 0xffffff, 0.9); // mép sáng
    s.tri(18.2, 6.2, 22.8, 1.4, 20.6, 7.2, 0xf0ece0); // mũi kiếm nhọn
    s.tri(18.8, 5.8, 22.8, 1.4, 21.4, 5.2, 0xffffff);
    for (const [x, y] of [
      [11.8, 12.2],
      [14.2, 9.8],
      [16.6, 7.6],
    ])
      s.circle(x + 1.3, y + 1.3, 1, 0xd8cfb8); // mấu xương ở sống kiếm
    s.line(12.2, 12.6, 14.2, 10.8, 0x86aecb, 0.9); // vết nứt băng
    s.line(14.2, 10.8, 14.8, 12.2, 0x86aecb, 0.8);
    s.line(14.2, 10.8, 15.8, 9.8, 0x86aecb, 0.8);
    // chắn kiếm: vòng xích gãy (cung 290 độ, hở phía trên)
    for (let i = 0; i <= 13; i++) {
      const a = (-50 + i * 22) * (Math.PI / 180);
      s.circle(7.2 + Math.cos(a) * 3.8, 16.4 + Math.sin(a) * 3.8, 1.1, i % 2 ? 0x9aa7b8 : 0x6a7686);
    }
    s.ring(4.2, 21, 1.8, 0.9, 0x9aa7b8); // hai khoen đứt buông xuống
    s.ring(8.6, 22.2, 1.5, 0.8, 0x6a7686);
    s.line(5.2, 19.6, 6.4, 18.6, 0x4a5568, 2.6); // chuôi quấn vải
    s.line(5.6, 19.2, 6.2, 18.8, 0xcfd8e4, 1);
    s.circle(4.6, 20.2, 1.3, 0x3a4350);
  } else if (id === "bao_hao_quang") {
    // Bào Hào Quang (bộ IX Bến Cuối, B vẽ riêng 30/11): áo bện từ khoen xích phong ấn xám xanh, vai xích, ngực có mặt trời vàng nhạt toả tia (hào quang), vầng sáng mờ sau lưng,
    // gấu áo rách tan thành khói (khác bộ VIII: không viền kim loại phẳng)
    s.circle(12, 12, 10.8, 0xf2e6b0, 26); // vầng hào quang sau lưng
    // thân áo chữ A: vai rộng, eo thon, gấu xoè (viền tối rồi mặt áo xám xanh)
    s.tri(4.4, 6.6, 19.6, 6.6, 15.4, 15.2, 0x3a4350);
    s.tri(4.4, 6.6, 8.6, 15.2, 15.4, 15.2, 0x3a4350);
    s.tri(8.6, 15, 15.4, 15, 20.6, 22.2, 0x3a4350);
    s.tri(8.6, 15, 3.4, 22.2, 20.6, 22.2, 0x3a4350);
    s.tri(5.4, 7.4, 18.6, 7.4, 14.8, 15, 0x7f8a9c);
    s.tri(5.4, 7.4, 9.2, 15, 14.8, 15, 0x7f8a9c);
    s.tri(9.2, 14.8, 14.8, 14.8, 19.6, 21.6, 0x7f8a9c);
    s.tri(9.2, 14.8, 4.4, 21.6, 19.6, 21.6, 0x7f8a9c);
    for (const x of [5.2, 18.8]) {
      s.ring(x, 8, 2.4, 1.1, 0xc2cad6); // vai xích
      s.ring(x, 8, 1.1, 0.7, 0x3a4350);
    }
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 5; col++) {
        const y = 10.4 + row * 1.7;
        const half = 5.6 + row * 0.7 - (row < 3 ? row * 0.9 : 0);
        const x = 12 - half + col * (half / 2) + (row % 2) * 0.8;
        if (Math.abs(x - 12) < half - 0.4 && !(row < 3 && Math.abs(x - 12) < 3.2))
          s.ellipse(x, y, 0.9, 0.55, (row + col) % 2 ? 0xb4bfce : 0x4a5568);
      }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      s.line(
        12 + Math.cos(a) * 2.6,
        13.4 + Math.sin(a) * 2.6,
        12 + Math.cos(a) * 4.4,
        13.4 + Math.sin(a) * 4.4,
        0xf2e6b0,
        0.9,
      );
    }
    s.circle(12, 13.4, 2.2, 0xf2e6b0); // mặt trời ở ngực
    s.circle(12, 13.4, 1.2, 0xfffbe6);
    s.tri(9.8, 5, 14.2, 5, 12, 8.4, 0xf2e6b0); // cổ áo vàng nhạt
    for (const [x, w] of [
      [6.4, 2.2],
      [9.2, 2.6],
      [12.4, 2.4],
      [15.4, 2.4],
    ])
      s.tri(x, 21, x + w, 21, x + w / 2, 23.2 - (x % 2), 0x4a5568); // gấu rách
    s.line(5, 22.2, 19, 22.2, 0xf2e6b0, 1, 120); // sợi sáng cuối gấu
  } else if (SWORDS[id]) {
    // Vũ khí: Bảo kiếm (3 bậc Luyện Khí / Trúc Cơ + 3 bậc Kim Đan, M6)
    const [blade, edge, hilt, width] = SWORDS[id];
    // Lưỡi kiếm chéo từ góc dưới-trái lên trên-phải
    s.line(7, 17, 19, 5, blade, width);
    s.line(8, 16, 19, 5, edge, 1.3);
    // Chắn kiếm (kiếm cách)
    s.line(6, 12, 12, 18, edge, 2.2);
    // Chuôi kiếm + quả cầu đầu chuôi
    s.line(4, 20, 8, 16, hilt, 2.4);
    s.circle(4, 20, 1.8, edge);
    // Hàn Vũ Kiếm (M7.5c): băng tuyết kết dọc lưỡi (hai nhũ băng nhỏ phía dưới)
    if (id === "han_vu_kiem") {
      s.tri(11, 13, 13, 13, 12, 17, 0xcfeeff);
      s.tri(14, 10, 16, 10, 15, 14, 0xcfeeff);
    }
  } else if (ROBES[id]) {
    // Pháp bào (3 bậc Luyện Khí / Trúc Cơ + 3 bậc Kim Đan, M6)
    const [robe, trim] = ROBES[id];
    // Tay áo xòe
    s.tri(12, 5, 3, 14, 9, 17, robe);
    s.tri(12, 5, 21, 14, 15, 17, robe);
    // Thân áo
    s.tri(12, 4, 6, 20, 18, 20, robe);
    // Cổ áo chữ Y + đai lưng
    s.line(9, 5, 12, 12, trim, 1.8);
    s.line(15, 5, 12, 12, trim, 1.8);
    s.rect(8, 12, 8, 2, trim);
    s.rect(11, 13, 2, 7, trim);
    // Hoa văn riêng của bộ Kim Đan: mai rùa (II), vảy giao (III), gợn sương (I)
    if (id === "quy_giap_bao")
      for (const [x, y] of [
        [9, 16],
        [15, 16],
        [12, 18],
      ])
        s.ring(x, y, 1.6, 1, 0x4b5840);
    if (id === "giao_lan_bao")
      for (const [x, y] of [
        [8, 17],
        [16, 17],
        [10, 19],
        [14, 19],
      ])
        s.circle(x, y, 1.2, 0x4a90b0);
    if (id === "suong_ho_bao")
      for (const [x, y] of [
        [8, 18],
        [16, 18],
      ])
        s.circle(x, y, 1.8, 0xffffff, 160);
    if (id === "han_lang_bao")
      for (const [x, y] of [
        [8, 17],
        [16, 17],
        [12, 19],
      ]) {
        s.line(x - 1.4, y, x + 1.4, y, 0xe6f6ff, 1);
        s.line(x, y - 1.4, x, y + 1.4, 0xe6f6ff, 1);
      }
  } else if (TALISMANS[id]) {
    // Hộ phù / Linh phù (3 bậc Luyện Khí / Trúc Cơ + 3 bậc Kim Đan, M6)
    const [body, rune] = TALISMANS[id];
    // Dây treo đỏ
    s.line(12, 2, 12, 6, 0xa31d1d, 1.5);
    // Thân ngọc phù bát giác / chữ nhật
    s.rect(7, 5, 10, 13, rune);
    s.rect(8, 6, 8, 11, body);
    // Linh văn ở giữa
    s.line(12, 8, 12, 15, rune, 1.5);
    s.circle(12, 11, 2, rune);
    // Tua rua bên dưới
    s.line(10, 18, 9, 21, 0xa31d1d, 1.2);
    s.line(14, 18, 15, 21, 0xa31d1d, 1.2);
  } else if (BOOTS[id]) {
    // Hài (M7.4): ống hài + mũi hài nhìn nghiêng, đế và miệng hài màu phụ
    const [main, accent] = BOOTS[id];
    s.rect(8, 5, 6, 11, main);
    s.rect(8, 4, 6, 2, accent);
    s.rect(8, 15, 12, 4, main);
    s.ellipse(19, 17, 3, 2.5, main);
    s.rect(7, 18, 14, 2, accent);
    s.line(9, 8, 13, 8, accent, 1);
  } else if (JADES[id]) {
    // Ngọc bội (M7.4): MẶT DÂY NGỌC treo dây đỏ qua lỗ nhỏ trên đỉnh, mỗi món một hình (trăng khuyết, bài ngọc, hoa tuyết, giọt châu).
    // Không còn đĩa tròn có lỗ đen giữa + chấm sáng (trông như con mắt, nit của B ở review #590).
    const [main, accent] = JADES[id];
    const cord = 0xa31d1d;
    const hole = (x, y) => {
      s.circle(x, y, 1.1, 0x1c1814);
      s.line(x, 0, x, y - 0.5, cord, 1.5); // dây đỏ buông từ trên xuống lỗ
    };
    if (id === "tho_nguyet_boi") {
      // Thố Nguyệt: trăng khuyết, dây xỏ ở sừng trên
      const moon = sdMinus(sdCircle(12, 13.5, 8), sdCircle(15.5, 11.5, 6.4));
      sdfShape(s, moon, main, accent);
      s.set(7, 10, 0xffffff, 230);
      s.set(7, 11, 0xffffff, 150);
      hole(9.6, 7.4);
    } else if (id === "mang_tinh_boi") {
      // Mãng Tinh: bài ngọc đứng bo góc, một con rắn uốn chữ S khắc trên mặt
      sdfShape(s, sdBox(12, 13.5, 5.5, 8, 2), main, accent);
      s.line(9.5, 10, 14.5, 12, accent, 1.5);
      s.line(14.5, 12, 9.5, 15, accent, 1.5);
      s.line(9.5, 15, 14.5, 18, accent, 1.5);
      s.circle(14.5, 18, 1.1, 0xffffff, 220);
      hole(12, 6.6);
    } else if (id === "suong_linh_boi") {
      // Sương Linh: hình thoi, mặt khắc hoa tuyết (chữ thập + hai nét chéo)
      sdfShape(s, sdDiamond(12, 13.5, 6.5, 8.5), main, accent);
      s.line(12, 8.5, 12, 18.5, 0xffffff, 1.2, 230);
      s.line(8, 13.5, 16, 13.5, 0xffffff, 1.2, 230);
      s.line(9.4, 10.9, 14.6, 16.1, 0xffffff, 1, 160);
      s.line(14.6, 10.9, 9.4, 16.1, 0xffffff, 1, 160);
      hole(12, 6.4);
    } else if (id === "han_tinh_boi") {
      // Hàn Tinh: sao băng sáu cánh (hai tam giác chồng nhau), tâm sáng, dây xỏ ở cánh trên
      const star = sdUnion(
        (x, y) => {
          // tam giác đều hướng lên tâm (12, 13.5), cạnh ~ 17
          const dx = x - 12;
          const dy = y - 13.5;
          return Math.max(
            dy - 4.4,
            -0.866 * dx - 0.5 * dy - 4.4 + 0.0,
            0.866 * dx - 0.5 * dy - 4.4,
          );
        },
        (x, y) => {
          const dx = x - 12;
          const dy = y - 13.5;
          return Math.max(-dy - 4.4, -0.866 * dx + 0.5 * dy - 4.4, 0.866 * dx + 0.5 * dy - 4.4);
        },
      );
      sdfShape(s, star, main, accent);
      // hoa tuyết nhỏ ở giữa (không vòng tròn + chấm tối: giống con mắt)
      s.line(12, 10.5, 12, 16.5, 0xffffff, 1);
      s.line(9.4, 12, 14.6, 15, 0xffffff, 1);
      s.line(14.6, 12, 9.4, 15, 0xffffff, 1);
      hole(12, 7.6);
    } else if (id === "huyet_tinh_boi") {
      // Huyết Tinh (D1 lát D2, ẢNH TẠM): tinh thể thoi đứng, một sợi tơ sáng cuộn bên trong, dây xỏ ở đỉnh
      sdfShape(s, sdDiamond(12, 13.5, 6, 9), main, accent);
      s.line(12, 8, 12, 19, accent, 1, 200);
      s.line(9.2, 13.5, 14.8, 13.5, accent, 1, 140);
      s.circle(10.2, 11.6, 1.2, 0xffffff, 200);
      hole(12, 5.6);
    } else if (id === "vong_xuyen_boi") {
      // Vong Xuyên Bội (bộ VI Triều Khư, B vẽ riêng 30/11): ngọc lục giác (một vảy giao) khắc ba nét sóng; dây xỏ ở đỉnh
      const hex = (x, y) => {
        const dx = Math.abs(x - 12);
        const dy = Math.abs(y - 13.5);
        return Math.max(dx, dx * 0.5 + dy * 0.866) - 7.4;
      };
      sdfShape(s, hex, main, accent);
      for (const k of [-1, 0, 1]) {
        let px = 7.6;
        let py = 13.8 + k * 3.2;
        for (let i = 1; i <= 8; i++) {
          const nx = 7.6 + i * 1.1;
          const ny = 13.8 + k * 3.2 + Math.sin(i * 1.3) * 1;
          s.line(px, py, nx, ny, accent, 1, 230);
          px = nx;
          py = ny;
        }
      }
      s.circle(9.4, 10.6, 1, 0xffffff, 220);
      hole(12, 6.4);
    } else if (id === "tuong_lenh_boi") {
      // Tướng Lệnh Bội (bộ VIII Tiểu Phong Quan, B vẽ riêng 1/12): bài lệnh hình khiên (vai vuông, đáy nhọn) xanh băng viền thép, giữa khắc lõi khôi lỗi hình thoi; hai đinh trên vai; dây xỏ ở đỉnh
      s.rect(6.4, 8.6, 11.2, 7.6, accent);
      s.tri(6.4, 16.2, 17.6, 16.2, 12, 22.2, accent);
      s.rect(7.4, 9.6, 9.2, 6.4, main);
      s.tri(7.4, 16, 16.6, 16, 12, 20.6, main);
      s.tri(12, 10.6, 9.4, 14, 12, 17.4, 0xe8f6ff);
      s.tri(12, 10.6, 14.6, 14, 12, 17.4, 0x6ab4d8);
      s.set(11, 12, 0xffffff, 240);
      s.set(8, 10, 0x2a4a6a);
      s.set(15, 10, 0x2a4a6a);
      hole(12, 5.8);
    } else if (id === "thien_mon_boi") {
      // Thiên Môn Bội (bộ IX Bến Cuối, B vẽ riêng 1/12): ngọc hình CỔNG VÒM (hai trụ, đỉnh bán nguyệt) xanh băng, ô cửa tối ở giữa hé một sợi sáng trắng dọc; dây xỏ ở đỉnh vòm
      const arch = sdUnion(sdBox(12, 16.4, 6.8, 5.4, 0.6), sdCircle(12, 11.6, 6.8));
      sdfShape(s, arch, main, accent);
      const door = sdUnion(sdBox(12, 17.6, 3.4, 3.8, 0.4), sdCircle(12, 14.4, 3.4));
      sdfShape(s, door, 0x2a4a6a, 0x16283a);
      s.rect(11.4, 11.6, 1.2, 9.6, 0xffffff); // khe sáng
      s.rect(10.8, 12.4, 2.4, 8.8, 0xe8f6ff, 90);
      s.set(8, 9, 0xffffff, 230);
      hole(12, 5.8);
    } else if (id === "tu_sa_boi") {
      // Tử Sa Bội (bộ VII Vọng Quan, B vẽ riêng 30/11): đồng hồ cát nhỏ hai nắp vàng, kính xanh nhạt chứa cát tím tủy (nửa trên còn ít, sợi mảnh chảy giữa, nửa dưới thành đụn); dây xỏ ở đỉnh
      const hg = (x, y) => {
        const dy = Math.abs(y - 13.8);
        return Math.max(Math.abs(x - 12) - (1.1 + (dy / 6.8) * 5.2), dy - 6.8);
      };
      for (let y = 0; y < s.h; y++) {
        for (let x = 0; x < s.w; x++) {
          const d = hg(x + 0.5, y + 0.5);
          if (d > 0) continue;
          let col = d <= -1.1 ? 0xb8d0e0 : 0x3a4a5a; // kính / viền
          if (d <= -1.1) {
            const cx = Math.abs(x + 0.5 - 12);
            if (y >= 10 && y < 13 && cx < 3.4 - (y - 10) * 0.6)
              col = 0x8a4ab0; // cát nửa trên
            else if (y >= 13 && y < 17 && cx < 0.9)
              col = 0xb878f0; // sợi cát chảy
            else if (y >= 18 && y + 0.5 >= 20.8 - Math.max(0, 5 - cx) * 0.95) col = 0x8a4ab0; // đụn cát
          }
          s.set(x, y, col);
        }
      }
      s.set(9, 9, 0xffffff, 230); // ánh kính
      s.set(9, 10, 0xffffff, 150);
      s.rect(5.2, 5.2, 13.6, 2, 0x5a420e); // nắp trên (viền + vàng)
      s.rect(5.6, 5.4, 12.8, 1.4, 0xe0c25a);
      s.rect(5.2, 20.4, 13.6, 2, 0x5a420e); // nắp dưới
      s.rect(5.6, 20.6, 12.8, 1.4, 0xe0c25a);
      hole(12, 3.4);
    } else {
      // Giao Châu: giọt châu (tròn dưới, nhọn trên) có vòng vảy rồng và vệt sáng
      const drop = sdUnion(
        sdCircle(12, 15, 6.6),
        sdMinus(sdDiamond(12, 10, 4.4, 5.5), sdBox(12, 17, 20, 6)),
      );
      sdfShape(s, drop, main, accent);
      // ba vảy rồng nhỏ (không vòng tròn đồng tâm: tránh giống con mắt) + vệt sáng
      s.circle(10, 16.5, 1, accent, 220);
      s.circle(14, 16.5, 1, accent, 220);
      s.circle(12, 19, 1, accent, 220);
      s.circle(9.6, 12.8, 1.5, 0xffffff, 210);
      hole(12, 6.2);
    }
  } else if (TREASURE_ICONS[id]) {
    // Pháp bảo (M7.4): vòng linh khí quanh + MỖI MÓN MỘT HÌNH theo công dụng (khiên, châu, ấn lửa, ấn băng, chuông, xoáy gió), không còn cùng một ấn vuông chỉ khác màu
    const [main, accent] = TREASURE_ICONS[id];
    s.ring(12, 12, 10, 1, accent, 90);
    if (id === "ho_than_an") {
      // Hộ Thân Ấn: tấm khiên (vai vuông, đáy nhọn), gờ giữa
      const shield = sdUnion(
        sdBox(12, 10.5, 6.5, 5, 1.2),
        sdMinus(sdDiamond(12, 13.5, 6.5, 8.5), sdBox(12, 5, 20, 5)),
      );
      sdfShape(s, shield, main, accent);
      s.line(12, 7, 12, 18, accent, 1.4);
      s.line(8, 11, 16, 11, accent, 1.4);
    } else if (id === "hap_linh_chau") {
      // Hấp Linh Châu: viên châu tròn có xoáy hút linh khí và đế nhỏ
      s.rect(9, 18, 6, 2, accent);
      sdfShape(s, sdCircle(12, 11.5, 7), main, accent);
      // xoáy hút linh khí: đường xoắn ốc từ ngoài vào tâm (không vòng đồng tâm + chấm giữa: giống con mắt)
      let sx = 0;
      let sy = 0;
      for (let k = 0; k <= 22; k++) {
        const t = k * 0.34;
        const r = 5 - k * 0.2;
        const nx = 12 + Math.cos(t + 3.4) * r;
        const ny = 11.5 + Math.sin(t + 3.4) * r;
        if (k > 0) s.line(sx, sy, nx, ny, accent, 1.2, 235);
        sx = nx;
        sy = ny;
      }
      s.circle(9, 8.2, 1.3, 0xffffff, 220);
    } else if (id === "xich_diem_an") {
      // Xích Diễm Ấn: ấn vuông, mặt khắc ngọn lửa
      s.rect(9, 5, 6, 3, accent);
      sdfShape(s, sdBox(12, 13.5, 7, 6.5, 1), main, accent);
      // ngọn lửa: thân giọt nước lệch, đầu nhọn cong, lõi vàng
      s.circle(12, 15.4, 3.2, accent);
      s.tri(8.8, 14.6, 15.2, 14.6, 12.9, 8.2, accent);
      s.circle(12, 16, 1.7, 0xfff0d0);
      s.tri(10.6, 15.5, 13.4, 15.5, 12.2, 11.8, 0xfff0d0);
    } else if (id === "han_bang_an") {
      // Hàn Băng Ấn: ấn vuông, mặt khắc hoa tuyết sáu cánh
      s.rect(9, 5, 6, 3, accent);
      sdfShape(s, sdBox(12, 13.5, 7, 6.5, 1), main, accent);
      s.line(12, 9, 12, 18, 0xffffff, 1);
      s.line(7.8, 13.5, 16.2, 13.5, 0xffffff, 1);
      s.line(9.2, 10.7, 14.8, 16.3, 0xffffff, 1);
      s.line(14.8, 10.7, 9.2, 16.3, 0xffffff, 1);
      s.circle(12, 13.5, 1.3, 0xffffff);
    } else if (id === "dinh_tam_chung") {
      // Định Tâm Chung: quả chuông (vòm trên, miệng loe), núm treo và quả lắc
      s.line(12, 3.5, 12, 6, accent, 1.4);
      const bell = sdUnion(sdBox(12, 12.5, 4.5, 5.5, 2), sdBox(12, 16.5, 7, 2.2, 0.8));
      sdfShape(s, bell, main, accent);
      s.circle(12, 19.4, 1.6, accent);
      s.line(9.5, 9, 9.5, 14, 0xffffff, 1, 150);
    } else {
      // Phong Hành Bội: mặt dây tròn khắc hai vệt gió, đầu mỗi vệt cuộn lại thành xoáy
      sdfShape(s, sdCircle(12, 12, 8), main, accent);
      s.line(6.4, 9.6, 12, 9.6, 0x2f6a54, 1.3);
      arcStroke(s, 12, 7.8, 1.8, Math.PI / 2, -Math.PI, 0x2f6a54, 1.3);
      s.line(8.4, 12.4, 17, 12.4, 0x2f6a54, 1.2);
      s.line(6.4, 15, 13.6, 15, 0x2f6a54, 1.3);
      arcStroke(s, 13.6, 16.8, 1.8, -Math.PI / 2, Math.PI, 0x2f6a54, 1.3);
    }
  } else if (BOOKS[id]) {
    // Kinh quyển (M7.4): sách khép, gáy tối, mép giấy sáng, dấu hệ trên bìa
    const [cover, accent, mark, salt] = BOOKS[id];
    s.rect(5, 4, 14, 17, cover);
    s.rect(5, 4, 3, 17, 0x2a2018, 110);
    s.rect(19, 5, 1, 15, 0xf4ecd0);
    s.rect(8, 7, 9, 1, accent);
    // Vẽ dấu từ bản đồ điểm ảnh: 9 cột (x = 8..16, giữa hai dải ngang của bìa), hàng đầu ở y0; ký tự không có trong `pal` là nền bìa.
    const paintMark = (rows, y0, pal) =>
      rows.forEach((row, j) =>
        [...row].forEach((c, i) => {
          if (pal[c] !== undefined) s.rect(8 + i, y0 + j, 1, 1, pal[c]);
        }),
      );
    const shade = (hex) => {
      const k = (sh) => Math.round(((hex >> sh) & 255) * 0.62);
      return (k(16) << 16) | (k(8) << 8) | k(0);
    };
    if (mark === undefined) {
      // Không chỉ định dấu tay: "ấn" 7 x 7 đối xứng sinh TẤT ĐỊNH từ id quyển (`book-marks.mjs`, #1303), nên quyển mới tự có dấu khác quyển
      // cũ. Hai quyển lỡ trùng thì ghi `salt` (số nguyên) làm phần tử thứ tư của mục trong `BOOKS`; `book-marks.test.ts` đòi không trùng.
      paintMark(sigilRows(id, salt ?? 0), 10, { "#": accent });
    } else if (mark === "tien") {
      // Hàn Quang Tiễn: mũi tên xiên, đuôi có hai cánh lông
      s.line(9.6, 16.2, 15, 10.8, accent, 1.2);
      s.tri(16.4, 9.4, 12.4, 10.4, 15.4, 13.4, accent);
      s.line(9.6, 16.2, 9.6, 13.6, accent, 1);
      s.line(9.6, 16.2, 12.2, 16.2, accent, 1);
    } else if (mark === "trao") {
      // Bạch Kim Trảo: ba vệt vuốt cào XIÊN 45 độ, đầu dày đuôi thon, đầu và độ dài khác nhau (vệt phải dài nhất, vệt trái vừa, vệt dưới lệch xuống ngắn nhất); ba vệt cách nhau >= 1 điểm ảnh (kể cả chéo).
      // Ba nét gần thẳng đứng song song đọc ra chữ Hán «xuyên» (sông), nên mỗi vệt lệch ngang bằng chiều cao (dx = dy >= dy / 2). Vẽ từng điểm ảnh.
      paintMark(
        [
          "...##..##", //  y 9
          "..##..##.", // y 10
          ".##..##..", // y 11
          ".#..##...", // y 12
          "#..##..##", // y 13
          "...#..##.", // y 14
          "..#...#..", // y 15
          ".....#...", // y 16
        ],
        9,
        { "#": accent },
      );
    } else if (mark === "tran") {
      // Vạn Thạch Trận: đống đá ba tảng KHÁC CỠ, mép tròn, so le (nhỏ ở trên lệch trái, vừa bên trái, to bên phải), mỗi tảng cách nhau một điểm nền
      // và có bóng ở đáy. Bốn ô vuông đều thành lưới 2 x 2 đọc ra chữ Hán «điền» (ruộng) (và các tầng đá ngang đọc ra nét ngang), nên không dùng lưới.
      paintMark(
        [
          "...##....", //  y 9
          "..###s...", // y 10
          "...ss....", // y 11
          ".....###.", // y 12
          ".###.####", // y 13
          ".####.###", // y 14
          ".###s.##s", // y 15
          "..ss.sss.", // y 16
        ],
        9,
        { "#": accent, s: shade(cover) },
      );
    } else if (mark === "hoa") {
      // Băng Hoa Loạn: bông tuyết SÁU nhánh (một nhánh dọc có chạc ở hai đầu, bốn nhánh xiên thoải), không có nhánh ngang: tám nan đều
      // (dọc + ngang + hai chéo) đọc ra chữ Hán «mễ» (gạo). Vẽ từng điểm ảnh.
      paintMark(
        [
          "....#....", // y 10
          "#..###..#", // y 11
          ".##.#.##.", // y 12
          "...###...", // y 13
          ".##.#.##.", // y 14
          "#..###..#", // y 15
          "....#....", // y 16
        ],
        10,
        { "#": accent },
      );
    } else if (mark === "kiem") {
      // Liệt Hỏa Kiếm: thanh kiếm CHÉO (mũi trên trái, chuôi dưới phải: ngược hướng mũi tên của Hàn Quang Tiễn), vẽ từng điểm ảnh cho sắc nét ở 24 px
      // (đường khử răng cưa lem thành hình chim): lưỡi dày 2 điểm ảnh, chắn tay vuông góc với lưỡi, chuôi và núm. Không dựng đứng: kiếm dọc có chắn
      // tay ngang kẹp giữa hai dải ngang của bìa đọc ra chữ Hán «vương» (quy tắc: không chữ Hán trên ảnh); mũi cách dải trên 1 điểm ảnh.
      const blade = [
        [10, 9],
        [10, 10],
        [11, 10],
        [11, 11],
        [12, 11],
        [12, 12],
        [13, 12],
        [13, 13],
        [14, 13],
      ];
      const guard = [
        [16, 11],
        [15, 12],
        [14, 14],
        [13, 14],
        [12, 15],
      ];
      const hilt = [
        [15, 14],
        [16, 15],
        [17, 16],
      ];
      for (const [x, y] of [...blade, ...guard, ...hilt]) s.rect(x, y, 1, 1, accent);
    } else if (mark === "han_vuc") {
      // Thái Âm Hàn Vực (vùng băng, B 30/11): một tinh thể băng thoi lớn (nửa trái sáng, nửa phải xanh nhạt, gờ giữa) giữa hai mảnh nhỏ thấp hơn; không ba đỉnh đều (đọc ra chữ Hán «sơn»)
      s.tri(12.4, 9, 9.2, 13, 12.4, 16.6, accent);
      s.tri(12.4, 9, 15.6, 13, 12.4, 16.6, 0xaed0ea);
      s.line(12.4, 9.8, 12.4, 16, 0x5f9fd0, 0.7);
      s.tri(8, 14.4, 9.2, 12.4, 10.2, 14.6, accent); // mảnh nhỏ trái
      s.tri(14.8, 15.8, 15.8, 13.8, 16.8, 16, accent); // mảnh nhỏ phải, thấp hơn
    } else if (mark === "xuyen") {
      // Cửu Minh Truy Hồn (đạn âm xuyên, B 30/11): đạn hồn tròn bay sang phải kèm ba vệt tốc độ song song dài ngắn khác nhau phía sau, đốm sáng ở đầu đạn
      s.line(8.2, 10.8, 11.4, 10.8, accent, 0.9, 200);
      s.line(8.8, 12.6, 12.4, 12.6, accent, 1, 230);
      s.line(8.2, 14.4, 11, 14.4, accent, 0.9, 200);
      s.circle(14.4, 12.6, 2.7, accent);
      s.circle(13.6, 11.8, 0.9, 0xffffff, 230);
      s.set(16.4, 9.2, 0xffffff, 220);
    } else if (mark === "ho_the") {
      // Quy Xà Hộ Thể (giáp thủy, B 30/11): mai rùa dạng vòm (hai nan chéo chia mảnh mai) và một con rắn nhỏ bò quanh đáy, đầu ngẩng bên phải
      s.ellipse(12.4, 13, 4.8, 3.6, accent);
      s.rect(7, 14.8, 11, 2, cover);
      s.line(12.4, 9.8, 10.2, 14.6, cover, 0.9);
      s.line(12.4, 9.8, 14.6, 14.6, cover, 0.9);
      s.line(8.2, 16.4, 9.8, 15.6, accent, 1);
      s.line(9.8, 15.6, 11.4, 16.4, accent, 1);
      s.line(11.4, 16.4, 13, 15.6, accent, 1);
      s.line(13, 15.6, 14.6, 16.4, accent, 1);
      s.circle(16.2, 15.2, 1.1, accent);
      s.set(16.6, 14.4, 0xffffff, 220);
    } else if (mark === "nguyet") {
      // Ám Nguyệt Phược Hồn (bẫy trăng đen, B 30/11): trăng khuyết dày ôm một đốm hồn sáng ở lòng trăng
      s.circle(12, 12.4, 4.8, accent);
      s.circle(14, 11.2, 4, cover);
      s.circle(13.6, 13.2, 1.5, 0xe8f0ff);
      s.set(10, 10, 0xffffff, 230);
    } else if (mark === "doc_hoa") {
      // Độc Hoa Khai Nở (vùng độc hệ mộc, B 30/11): bông hoa năm cánh tròn nhỏ tách nhau quanh nhụy vàng nhạt, một giọt độc xanh lục nhỏ xuống dưới
      for (const [dx, dy] of [
        [0, -2.7],
        [2.6, -0.8],
        [1.6, 2.1],
        [-1.6, 2.1],
        [-2.6, -0.8],
      ])
        s.circle(12.4 + dx, 12.2 + dy, 1.3, accent);
      s.circle(12.4, 12.2, 1, 0xfff0a0);
      s.tri(11.7, 16, 13.1, 16, 12.4, 17.6, 0xa8f070);
    } else if (mark === "bao_cat") {
      // Bão Cát Phong Tỏa (vùng bão cát hệ thổ, B 30/11): vòng xoáy cát: hai cung xoắn (ngoài gần kín, trong lệch đầu) quanh một hạt cát giữa tâm, vài hạt cát bị cuốn ra ngoài; chỉ hai cung để khỏi dính nhau ở cỡ 24 px
      arcStroke(s, 12.4, 12.6, 3.9, 0.5, 5.5, accent, 1);
      arcStroke(s, 12.4, 12.6, 1.9, 2.2, 6.2, accent, 1);
      s.set(12, 12, accent);
      for (const [x, y] of [
        [17.2, 11.6],
        [16.6, 15.2],
        [8, 16],
      ])
        s.set(x, y, accent, 220);
    } else if (mark === "giap_cat") {
      // Giáp Cát Hộ Thể (hộ thể hệ thổ, B 30/11): đụn cát hình chóp lệch (đỉnh bên trái, sườn phải thoải) dưới một vòm bảo hộ nửa vòng tròn; vài hạt cát bay trên vòm
      s.tri(8.8, 16.4, 16, 16.4, 11.4, 12.2, accent);
      s.tri(11.4, 12.2, 16, 16.4, 13.6, 13.4, accent);
      arcStroke(s, 12.4, 15, 4.6, Math.PI, 2 * Math.PI, accent, 1);
      for (const [x, y] of [
        [8.6, 9.4],
        [16.4, 9.2],
        [12.4, 8.8],
      ])
        s.set(x, y, accent, 220);
    } else if (mark === "bo") {
      // Vân Hành Bộ: đám mây (ba cụm tròn trên đáy phẳng) có vệt gió bên dưới
      s.circle(10.6, 12.8, 2, accent);
      s.circle(13.2, 11.6, 2.6, accent);
      s.circle(15.4, 13.2, 1.8, accent);
      s.rect(10.6, 13, 5.6, 2, accent);
      s.line(9.6, 16.4, 15.4, 16.4, accent, 0.9);
    }
    s.rect(8, 18, 9, 1, accent);
  }
  if (OUTLINED_ICONS.has(id)) outlineSurface(s, 0x2a3340);
  return s;
}

function drawSwordBeam() {
  const s = new Surface(48, 16);
  s.tri(2, 8, 46, 1, 46, 15, 0x6ec6ff, 190);
  s.tri(12, 8, 46, 3, 46, 13, 0xbfe8ff, 235);
  s.tri(22, 8, 46, 5, 46, 11, 0xffffff, 255);
  return s;
}

// ---- VỆT CHÉM TỰ LÀM (#1829, 2D-5, mẫu M3 của `docs/KHAO_SAT_HIEU_UNG_CHIEU.md`; CHỈ là ảnh thử, CHƯA đụng `WorldScene.fxSlash`) ----
// Đòn chém thường đang vẽ bằng hai cung tròn trơn của `Graphics` (cung dày 6 px ở 0,8 tầm + cung mảnh 2 px ở đúng tầm). Bản tự làm: MỘT lưỡi TRĂNG KHUYẾT đặc, hai đầu
// thu nhọn đúng ở hai mép góc quạt (±arc / 2), mép ngoài sáng (lưỡi), thân màu vũ khí, mép trong nhạt dần một nấc: cùng tâm, cùng tầm `SKILLS.slash.range`, cùng góc
// `SKILLS.slash.arc` (không đổi vùng trúng: máy chủ quyết định), vẫn vẽ được bằng chính `Graphics` hiện có (hai cung tròn khép kín thành một đa giác tô).
const VET_CHEM = { range: 64, arc: Math.PI * 0.6, day: 11 };

/** Độ lệch tâm `d` và bán kính `r2` của cung TRONG sao cho hai cung cắt nhau đúng ở hai mép góc quạt và lưỡi dày `day` px ở giữa (giải R + d - sqrt(R² + 2Rd·cos h + d²) = day). */
function vetChemHinh(R, half, day) {
  const d = (day * (2 * R - day)) / (2 * (R * (1 - Math.cos(half)) - day));
  return { d, r2: Math.sqrt(R * R + 2 * R * d * Math.cos(half) + d * d) };
}

/** Vệt chém ĐANG DÙNG (dựng lại từ `fxSlash`): trả [màu, độ trong] của điểm (dx, dy) tính từ tâm, hướng chém `ang`; `null` nếu trống. */
function vetChemCu(dx, dy, ang, scale, color) {
  const r = VET_CHEM.range * scale;
  const half = VET_CHEM.arc / 2;
  const dist = Math.hypot(dx, dy);
  let da = Math.atan2(dy, dx) - ang;
  da = Math.atan2(Math.sin(da), Math.cos(da));
  if (Math.abs(dist - r * 0.8) <= 3 * scale && Math.abs(da) <= half) return [color, 230];
  if (Math.abs(dist - r) <= 1 && Math.abs(da) <= half * 0.8) return [color, 128];
  return null;
}

/** Vệt chém TỰ LÀM: lưỡi trăng khuyết giữa cung ngoài (tâm người chém, bán kính = tầm) và cung trong (tâm lùi `d` về sau lưng). */
function vetChemMoi(dx, dy, ang, scale, color) {
  const R = VET_CHEM.range * scale;
  const half = VET_CHEM.arc / 2;
  const { d, r2 } = vetChemHinh(R, half, VET_CHEM.day * scale);
  const dist = Math.hypot(dx, dy);
  if (dist > R) return null;
  const cx = -d * Math.cos(ang);
  const cy = -d * Math.sin(ang);
  const din = Math.hypot(dx - cx, dy - cy);
  if (din < r2) return null;
  // mép ngoài 2 px: lưỡi sáng (pha về trắng); mép trong 2 px: nhạt một nấc; giữa: màu vũ khí
  if (R - dist <= 2) return [shadeHex(color, 1.6), 255];
  if (din - r2 <= 2) return [color, 150];
  return [color, 235];
}

/** Tờ trước / sau của vệt chém: hàng = [đang dùng, tự làm]; cột = chém sang phải (trắng), chém chéo lên (cam), chém xuống (lục) trên nền tối; chém phải trên nền cỏ; đòn của quái (đỏ, 0,6 lần). */
function vetChemSheet(k = 4) {
  const CELLS = [
    [0, 0xffffff, 1, 0x23262c],
    [-0.9, 0xff9a4a, 1, 0x23262c],
    [1.57, 0x8ae08a, 1, 0x23262c],
    [0, 0xffffff, 1, 0x6f9a55],
    [2.6, 0xff6050, 0.6, 0x6f9a55],
  ];
  const C = 152;
  const sheet = new Surface(CELLS.length * C + 2, 2 * C + 2);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  [vetChemCu, vetChemMoi].forEach((fn, r) =>
    CELLS.forEach(([ang, color, scale, bg], c) => {
      const x0 = 2 + c * C;
      const y0 = 2 + r * C;
      sheet.rect(x0, y0, C - 2, C - 2, bg);
      const ox = x0 + (C - 2) / 2;
      const oy = y0 + (C - 2) / 2;
      // người chém: một chấm ở tâm (để thấy tầm so với thân)
      sheet.rect(ox - 3, oy - 5, 6, 10, 0x8a8f9a);
      for (let y = y0; y < y0 + C - 2; y++)
        for (let x = x0; x < x0 + C - 2; x++) {
          const p = fn(x + 0.5 - ox, y + 0.5 - oy, ang, scale, color);
          if (p) sheet.set(x, y, p[0], p[1]);
        }
    }),
  );
  return scaleUp(sheet, k);
}

/**
 * KIẾM KHÍ TỰ LÀM (#1829, 2D-5; MẪU để A chốt phong cách hiệu ứng chiêu): cùng khung 48x16, cùng chiều bay (đầu rộng bên PHẢI dẫn đường, đuôi nhọn bên trái) với `drawSwordBeam`,
 * nên thay thẳng khung `swordbeam` của atlas mà không sửa `fxSword` (ảnh vẫn xoay theo hướng, cộng sáng ADD, nhuộm màu vũ khí bằng `setTint`: giữ tông trắng / lam nhạt để nhuộm ra đúng màu).
 * Khác bản đang dùng (ba tam giác lồng nhau): LƯỠI TRĂNG KHUYẾT dẫn đầu có mép trước trắng đặc, thân khí thu nhọn ba nấc sáng lượng tử hoá (không chuyển màu mịn),
 * đuôi tan thành ô so le, hai vệt gió mảnh đứt quãng chạy song song hai bên. CHƯA thay hình thật: chỉ ghi ảnh xem thử + phương án T ở trang duyệt.
 */
function drawSwordBeamTuLam() {
  const s = new Surface(48, 16);
  const cy = 7.5;
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 48; x++) {
      const dy = Math.abs(y - cy);
      // lưỡi trăng khuyết: trong đĩa ngoài (tâm 37, r 9), ngoài đĩa trong (tâm 32,4, r 9,4)
      const ngoai = (x - 37) ** 2 + (y - cy) ** 2 <= 81;
      const trong = (x - 32.4) ** 2 + (y - cy) ** 2 <= 9.4 ** 2;
      if (ngoai && !trong && x >= 37) {
        // mép trước (2 px ngoài cùng) trắng đặc, lưng lưỡi lam nhạt
        const mep = (x + 1.6 - 37) ** 2 + (y - cy) ** 2 > 81;
        s.set(x, y, mep ? 0xffffff : 0xbfe8ff, mep ? 255 : 235);
        continue;
      }
      // thân khí: nêm từ x = 5 (nhọn) tới lưng lưỡi, nửa cao lớn dần tới 4,2 px
      if (x >= 5 && (x < 32 || trong)) {
        const h = ((x - 5) / 36) * 4.2 + 0.5;
        if (dy <= h) {
          const k = dy / h;
          // đuôi (x < 15) tan thành ô so le (so le theo khoảng cách tới trục bay để hai nửa đối xứng)
          if (x < 15 && (x + Math.floor(dy)) % 2 === 0) continue;
          if (k <= 0.34) s.set(x, y, 0xffffff, x < 15 ? 200 : 255);
          else if (k <= 0.7) s.set(x, y, 0xbfe8ff, 215);
          else s.set(x, y, 0x6ec6ff, 150);
          continue;
        }
      }
      // hai vệt gió mảnh, đứt quãng (3 sáng 2 tắt), lệch pha nhau
      if (
        (y === 2 && x >= 16 && x <= 33 && x % 5 < 3) ||
        (y === 13 && x >= 12 && x <= 31 && (x + 2) % 5 < 3)
      )
        s.set(x, y, 0x6ec6ff, 130);
    }
  return s;
}

/** Tờ trước / sau của kiếm khí: hàng = [đang dùng, tự làm]; cột = không nhuộm / nhuộm ba màu vũ khí, trên nền tối (cộng sáng như trong game: `ADD` + `setTint`), rồi hai ô cuối trên nền cỏ. */
function kiemKhiSheet(k = 6) {
  const TINTS = [0xffffff, 0xff9a4a, 0x8ae08a, 0xc9a8ff];
  const W = 52;
  const H = 20;
  const cols = TINTS.length + 2;
  const sheet = new Surface(cols * W + 2, 2 * H + 2);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  [drawSwordBeam(), drawSwordBeamTuLam()].forEach((img, r) => {
    for (let c = 0; c < cols; c++) {
      const bg = c < TINTS.length ? 0x23262c : c === TINTS.length ? 0x6f9a55 : 0xb9a98a;
      const tint = c < TINTS.length ? TINTS[c] : 0xffffff;
      sheet.rect(2 + c * W, 2 + r * H, W - 2, H - 2, bg);
      for (let y = 0; y < img.h; y++)
        for (let x = 0; x < img.w; x++) {
          const i = img.idx(x, y);
          const a = img.data[i + 3] / 255;
          if (!a) continue;
          // cộng sáng: nền + (màu ảnh x màu nhuộm) x alpha, kẹp 255
          const ch = (n, sh) =>
            Math.min(
              255,
              ((bg >> sh) & 255) + Math.round(((img.data[i + n] * ((tint >> sh) & 255)) / 255) * a),
            );
          sheet.set(4 + c * W + x, 4 + r * H + y, (ch(0, 16) << 16) | (ch(1, 8) << 8) | ch(2, 0));
        }
    }
  });
  return scaleUp(sheet, k);
}

// ---- KHUNG HẠT TỰ LÀM (#1829, 2D-5, mẫu M2 của `docs/KHAO_SAT_HIEU_UNG_CHIEU.md`; CHỈ là ảnh thử để A chốt, CHƯA nối vào `client/src/gfx/fx/atlas.ts`) ----
// Sáu khung hạt 32x32 của game (`dot`, `spark`, `ring`, `smoke`, `petal`, `ember`) đang là đốm trắng chuyển màu mịn (canvas `radialGradient`, sinh lúc chạy).
// Bản tự làm vẽ trên LƯỚI 16x16 Ô, mỗi ô 2x2 px (hạt trong game bị thu về 0,35-0,85 lần: ô 2 px còn ~1-2 px màn hình, nét 1 px sẽ rã), trắng thuần, độ trong LƯỢNG TỬ HOÁ tối đa
// ba nấc, chừa 1 ô trống quanh mép khung (không lem sang khung bên cạnh trong atlas). Cùng tên khung, cùng cỡ: 63 công thức hạt dùng lại nguyên.
const HAT_FRAMES = ["dot", "spark", "ring", "smoke", "petal", "ember"];

/** Khung hạt ĐANG DÙNG, dựng lại gần đúng từ công thức của `atlas.ts` (chỉ để so sánh; hình thật do canvas của trình duyệt vẽ). */
function hatHienTai(name) {
  const s = new Surface(32, 32);
  const c = 16;
  const put = (x, y, a) => {
    if (a <= 0) return;
    const i = s.idx(x, y);
    const o = Math.max(s.data[i + 3], Math.min(255, Math.round(a * 255)));
    s.data[i] = s.data[i + 1] = s.data[i + 2] = 255;
    s.data[i + 3] = o;
  };
  /** Độ trong theo bán kính của một `radialGradient` (các mốc [vị trí, độ trong]). */
  const radial = (r, stops) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const t = Math.hypot(x + 0.5 - c, y + 0.5 - c) / r;
        if (t >= 1) continue;
        let k = 0;
        while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
        const [t0, a0] = stops[k];
        const [t1, a1] = stops[k + 1];
        put(x, y, a0 + ((a1 - a0) * (t - t0)) / (t1 - t0 || 1));
      }
  };
  if (name === "dot")
    radial(15, [
      [0, 1],
      [0.45, 0.55],
      [1, 0],
    ]);
  else if (name === "smoke")
    radial(16, [
      [0, 0.55],
      [0.6, 0.22],
      [1, 0],
    ]);
  else if (name === "ember")
    radial(6, [
      [0, 1],
      [0.7, 0.9],
      [1, 0],
    ]);
  else if (name === "spark") {
    radial(8, [
      [0, 0.9],
      [1, 0],
    ]);
    // sao bốn cánh: đỉnh dài 15 ở bốn hướng, eo 2,2 ở bốn hướng chéo
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const dx = Math.abs(x + 0.5 - c);
        const dy = Math.abs(y + 0.5 - c);
        const w = 2.2 * Math.SQRT1_2;
        // trong tam giác (15, 0) - (w, w) - (0, 15) của góc phần tư, gộp qua hai cạnh
        const inA = dy <= w && dx <= 15 - ((15 - w) / w) * dy;
        const inB = dx <= w && dy <= 15 - ((15 - w) / w) * dx;
        if (inA || inB) put(x, y, 1);
      }
  } else if (name === "ring")
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const d = Math.abs(Math.hypot(x + 0.5 - c, y + 0.5 - c) - 11);
        if (d <= 1) put(x, y, 1);
        else if (d <= 2.5) put(x, y, 0.35);
      }
  else if (name === "petal")
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const dx = x + 0.5 - c;
        const dy = y + 0.5 - c;
        const u = dx * Math.cos(-0.5) + dy * Math.sin(-0.5);
        const v = -dx * Math.sin(-0.5) + dy * Math.cos(-0.5);
        if ((u / 12) ** 2 + (v / 6) ** 2 <= 1) put(x, y, 1);
      }
  return s;
}

/** Khung hạt TỰ LÀM: lưới 16x16 ô (ô 2x2 px), tâm ở giữa ô (7,5; 7,5), trắng thuần, độ trong ba nấc 255 / 170 / 85. */
function hatTuLam(name) {
  const s = new Surface(32, 32);
  const A = [0, 85, 170, 255];
  const blk = (gx, gy, lv) => {
    if (lv <= 0 || gx < 1 || gy < 1 || gx > 14 || gy > 14) return;
    for (const [ox, oy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const i = s.idx(gx * 2 + ox, gy * 2 + oy);
      s.data[i] = s.data[i + 1] = s.data[i + 2] = 255;
      s.data[i + 3] = Math.max(s.data[i + 3], A[lv]);
    }
  };
  for (let gy = 1; gy <= 14; gy++)
    for (let gx = 1; gx <= 14; gx++) {
      const dx = gx - 7.5;
      const dy = gy - 7.5;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const r = Math.hypot(dx, dy);
      if (name === "dot") {
        // đốm ba bậc thang: lõi đặc, vành giữa, quầng ngoài
        blk(gx, gy, r <= 2.3 ? 3 : r <= 4.3 ? 2 : r <= 6.2 ? 1 : 0);
      } else if (name === "spark") {
        // sao bốn cánh THU NHỌN: lõi 4x4 ô (bốn ô góc mờ một nấc), cánh 1 ô dài tới mép, 2 ô ngoài cùng mờ một nấc
        // (bản đầu chỉ có bốn cánh thẳng 1 ô: đọc ra dấu cộng / chữ thập)
        const dai = Math.max(ax, ay);
        const ngang = Math.min(ax, ay);
        if (dai <= 6.5 && ngang < 1) blk(gx, gy, dai > 4.6 ? 2 : 3);
        else if (dai <= 1.5) blk(gx, gy, 3);
        else if (dai <= 2.5 && ngang <= 1.5) blk(gx, gy, 2);
      } else if (name === "ring") {
        // vòng nét cứng 1 ô, không quầng
        if (Math.abs(r - 5.6) <= 0.62) blk(gx, gy, 3);
      } else if (name === "smoke") {
        // cụm khói ba khối: MỘT ụ trên, hai ụ dưới lệch nhau (bản đầu hai ụ trên một ụ dưới đọc ra trái tim); lõi nấc giữa, thân nấc thấp, mép so le
        const k = Math.min(
          Math.hypot(dx + 0.5, dy + 2) / 3.9,
          Math.hypot(dx + 3, dy - 1.5) / 3.4,
          Math.hypot(dx - 2.5, dy - 1) / 3.9,
        );
        if (k <= 0.55) blk(gx, gy, 2);
        else if (k <= 0.86) blk(gx, gy, 1);
        else if (k <= 1.05 && (gx + gy) % 2 === 0) blk(gx, gy, 1);
      } else if (name === "petal") {
        // cánh hoa nghiêng: nửa trên đặc, nửa dưới (bụng cánh) mờ một nấc, hai đầu nhọn
        const u = dx * Math.cos(-0.5) + dy * Math.sin(-0.5);
        const v = -dx * Math.sin(-0.5) + dy * Math.cos(-0.5);
        if ((u / 6.2) ** 2 + (v / 2.9) ** 2 <= 1) blk(gx, gy, v > 0.6 ? 2 : 3);
      } else if (name === "ember") {
        // tàn lửa: Ô VUÔNG 4x4 ô, lõi 2x2 đặc, vành mờ một nấc (A chốt ở #1894: bản hình thoi thu 0,35 lần chỉ còn dấu cộng 3 px, đọc ra "+" hơn là than hồng;
        // ô vuông thu nhỏ vẫn là ô vuông ~3 px)
        if (ax < 2 && ay < 2) blk(gx, gy, ax < 1 && ay < 1 ? 3 : 2);
      }
    }
  return s;
}

/** Thu nhỏ một khung hạt như lúc game vẽ: `nearest` = lấy mẫu gần nhất (bản tự làm, lọc NEAREST), ngược lại lấy trung bình vùng (gần đúng lọc tuyến tính của bản đang dùng). */
function thuHat(src, scale, nearest) {
  const n = Math.max(1, Math.round(src.w * scale));
  const out = new Surface(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let a;
      if (nearest) {
        a =
          src.data[
            src.idx(
              Math.min(31, Math.floor(((x + 0.5) * 32) / n)),
              Math.min(31, Math.floor(((y + 0.5) * 32) / n)),
            ) + 3
          ];
      } else {
        const x0 = Math.floor((x * 32) / n);
        const x1 = Math.max(x0 + 1, Math.ceil(((x + 1) * 32) / n));
        const y0 = Math.floor((y * 32) / n);
        const y1 = Math.max(y0 + 1, Math.ceil(((y + 1) * 32) / n));
        let sum = 0;
        for (let yy = y0; yy < y1; yy++)
          for (let xx = x0; xx < x1; xx++)
            sum += src.data[src.idx(Math.min(31, xx), Math.min(31, yy)) + 3];
        a = Math.round(sum / ((x1 - x0) * (y1 - y0)));
      }
      if (a) out.set(x, y, 0xffffff, a);
    }
  return out;
}

/**
 * Tờ trước / sau của sáu khung hạt. Mỗi hàng một khung; cột: [đang dùng, tự làm] ở cỡ gốc trên nền tối, rồi từng cặp [đang dùng, tự làm] thu 0,85 / 0,6 / 0,35 lần
 * (cỡ hạt thật trong game) CỘNG SÁNG + nhuộm màu hệ trên nền tối, và cặp cuối thu 0,6 lần trên nền cỏ.
 */
function hatSheet(k = 4) {
  const TINT = {
    dot: 0xbfe8ff,
    spark: 0xffe9a8,
    ring: 0xffffff,
    smoke: 0xb8c0cc,
    petal: 0xff9ac0,
    ember: 0xff7a3a,
  };
  const C = 36;
  const cols = 10;
  const sheet = new Surface(cols * C + 2, HAT_FRAMES.length * C + 2);
  sheet.rect(0, 0, sheet.w, sheet.h, 0x1d1a16);
  HAT_FRAMES.forEach((name, r) => {
    const cu = hatHienTai(name);
    const moi = hatTuLam(name);
    const cells = [
      [cu, 1, 0xffffff, 0x23262c],
      [moi, 1, 0xffffff, 0x23262c],
    ];
    for (const sc of [0.85, 0.6, 0.35]) {
      cells.push([thuHat(cu, sc, false), sc, TINT[name], 0x23262c]);
      cells.push([thuHat(moi, sc, true), sc, TINT[name], 0x23262c]);
    }
    cells.push([thuHat(cu, 0.6, false), 0.6, TINT[name], 0x6f9a55]);
    cells.push([thuHat(moi, 0.6, true), 0.6, TINT[name], 0x6f9a55]);
    cells.forEach(([img, , tint, bg], c) => {
      sheet.rect(2 + c * C, 2 + r * C, C - 2, C - 2, bg);
      const ox = 2 + c * C + Math.floor((C - 2 - img.w) / 2);
      const oy = 2 + r * C + Math.floor((C - 2 - img.h) / 2);
      for (let y = 0; y < img.h; y++)
        for (let x = 0; x < img.w; x++) {
          const a = img.data[img.idx(x, y) + 3] / 255;
          if (!a) continue;
          const ch = (sh) =>
            Math.min(255, ((bg >> sh) & 255) + Math.round(((tint >> sh) & 255) * a));
          sheet.set(ox + x, oy + y, (ch(16) << 16) | (ch(8) << 8) | ch(0));
        }
    });
  });
  return scaleUp(sheet, k);
}

function drawDot() {
  const s = new Surface(16, 16);
  s.circle(8, 8, 7, 0xffffff, 90);
  s.circle(8, 8, 5, 0xffffff, 180);
  s.circle(8, 8, 3, 0xffffff, 255);
  return s;
}

// ---------------- 4b. Vẽ 4 NPC trong Lạc Hà Trấn (36x42) ----------------

function drawNpcSprite(id) {
  const s = new Surface(36, 42);
  s.ellipse(18, 38, 11, 4, 0x000000, 75);

  if (id === "cao_thi") {
    // Bảng cáo thị bằng gỗ lim + mái ngói + giấy niêm yết có ấn đỏ
    s.rect(9, 14, 3, 24, 0x5c3d24);
    s.rect(24, 14, 3, 24, 0x5c3d24);
    s.rect(6, 12, 24, 18, 0x7a5232);
    s.rect(8, 14, 20, 14, 0x9c6d44);
    // Mái bảng
    s.tri(18, 4, 3, 13, 33, 13, 0x3d2e28);
    s.line(4, 13, 32, 13, 0xc9a24a, 2);
    // Tờ giấy cáo thị
    s.rect(10, 16, 7, 9, 0xf3ecda);
    s.rect(19, 16, 7, 8, 0xf3ecda);
    s.rect(14, 22, 2, 2, 0xa31d1d);
    s.rect(23, 21, 2, 2, 0xa31d1d);
    return s;
  }

  const cfg = {
    truong_tran: { robe: 0x7a5c3e, trim: 0xe6c365, hair: 0xd8d2c5, beard: true, prop: "staff" },
    duoc_su: { robe: 0x3f7850, trim: 0xb8e0a0, hair: 0xd8d2c5, beard: true, prop: "gourd" },
    tho_ren: { robe: 0x8c3b2a, trim: 0x473933, hair: 0x241c18, beard: false, prop: "hammer" },
    // Lò đan Lạc Hà Trấn (nghề nhỏ lát 1, #763): lão đan sư áo vàng đất, tóc bạc, ôm lò đan nhỏ đang cháy
    lao_dan: { robe: 0xb07a3a, trim: 0xf2e0b0, hair: 0xe8e4da, beard: true, prop: "cauldron" },
    // Bàn phù Lạc Hà Trấn (nghề nhỏ lát 2, #817): lão phù sư áo tím, tóc bạc, một tay giơ dải phù vàng, tay kia cầm bút lông
    lao_phu: { robe: 0x7a5aa0, trim: 0xe9dcf5, hair: 0xe8e4da, beard: true, prop: "talisman" },
    // Hắc Phong Cốc và bí cảnh (trước M6 dùng ảnh dự phòng)
    lai_buon: { robe: 0x6b4f8a, trim: 0xe6c365, hair: 0x241c18, beard: false, prop: "pack" },
    // Trạm úy Thanh Lộ (D7 #755): đội trưởng thợ săn trấn thủ cửa ải, áo xanh ô-liu, tay cầm giáo dài
    tran_uy: { robe: 0x4a6b3a, trim: 0xc9d36a, hair: 0x241c18, beard: true, prop: "spear" },
    thu_mon: { robe: 0x3a6f8f, trim: 0xb8e0f0, hair: 0xd8d2c5, beard: true, prop: "lantern" },
    // Vọng Sương Trạm (Âm Sương Trạch, M6)
    // Trạm trưởng Vọng Sương Trạm (vẽ lại 02/12 ở #1806 lô 3b: trước đây cùng khuôn đèn lồng với Thủ môn và trạm trưởng Hàn Vân, chỉ đổi màu): khăn nho sinh của lão viên chức đọc công văn, vẫn xách đèn lồng (không dùng nón rơm: đã là dáng của Lão Đò và Lạc Thanh Sơn)
    tram_truong: {
      robe: 0x4a6b78,
      trim: 0xd9e7ec,
      hair: 0xd8d2c5,
      beard: true,
      prop: "lantern",
      head: "scholar",
    },
    lai_buon_suong: { robe: 0x7a5f8c, trim: 0xe8c25a, hair: 0x8a8f99, beard: true, prop: "pack" },
    tho_ren_suong: { robe: 0x9a4a30, trim: 0xc9d36a, hair: 0x4a3f38, beard: true, prop: "hammer" },
    // Hàn Vân Trạm (Hàn Vân Lĩnh, M7.5c #506): tông xanh băng; tranh có TRƯỚC NPC trong `shared/`
    // Trạm trưởng Hàn Vân Trạm (vẽ lại 02/12 ở #1806 lô 3b): mũ lông xanh thẫm viền lông trắng chống gió núi (dáng `furcap` có sẵn, màu khác Đồng Lão Thiết), vẫn xách đèn lồng
    tram_truong_han: {
      robe: 0x3f5f8a,
      trim: 0xe6f6ff,
      hair: 0xe6ecf2,
      beard: true,
      prop: "lantern",
      head: "furcap",
      cap: 0x2a4468,
      fur: 0xe6f0f8,
    },
    lai_buon_han: { robe: 0x5d6f9a, trim: 0xf0d27a, hair: 0x4a4f5c, beard: false, prop: "pack" },
    // Tuyết Đao Quan (Lang Hoang, D1 lát A2): thợ rèn bộ V; áo da sói, mũ lông trắng chống tuyết, búa rèn + kìm kẹp thanh sắt nung đỏ (B vẽ riêng 29/11)
    tho_ren_tuyet_dao: {
      robe: 0x6a4a3a,
      trim: 0xdfe6f0,
      hair: 0x9a9a9a,
      beard: true,
      prop: "hammerTongs",
      head: "furcap",
      cap: 0x6a4a3a,
      fur: 0xf4f6f8,
    },
    // Tuyết Đao Quan (Lang Hoang, #1465 giai đoạn 2 lát 1): ba NPC giao việc phụ; Ngô Cự (mũ sắt, chỏm xanh) và Đỗ Thập Tam Nương (búi tóc cài trâm) có dáng riêng (B 29/11), Chu Bách Lượng (mũ nỉ cài lông chim) cũng có dáng riêng (B 29/11)
    // Quan úy: mũ sắt chỏm lông xanh, giáo dài (B vẽ riêng, 29/11)
    quan_uy_tuyet_dao: {
      robe: 0x4a5a7a,
      trim: 0xdfe6f0,
      hair: 0x3a3a42,
      beard: true,
      prop: "spear",
      head: "helm",
      plume: 0x3a6ab0,
    },
    // Lái buôn qua ải: mũ nỉ rộng vành cài lông chim đỏ, gùi hàng (B vẽ riêng 29/11)
    lai_buon_tuyet_dao: {
      robe: 0x8a6a3a,
      trim: 0xf0d27a,
      hair: 0x4a3f38,
      beard: false,
      prop: "pack",
      head: "merchant",
    },
    // Tán tu nữ: búi tóc cài trâm, gậy trúc
    do_thap_tam_nuong: {
      robe: 0x6a8a5a,
      trim: 0xe6c365,
      hair: 0x2b2623,
      beard: false,
      prop: "staff",
      head: "bun",
    },
    // Hai cao nhân chuỗi chính chương 5 (#1465 giai đoạn 2 lát 2): dáng đầu + đạo cụ riêng (B 29/11)
    // Người xem cờ: nho sinh đội khăn, ôm bàn cờ vây nhỏ có quân đen trắng (B vẽ riêng, 29/11)
    doan_moc_thu: {
      robe: 0x4a8a8a,
      trim: 0xdfe6f0,
      hair: 0x2b2623,
      beard: false,
      prop: "board",
      head: "scholar",
    },
    // Lão tiều phu: nón rơm rộng vành, rìu vác vai, bó củi sau lưng
    lac_thanh_son: {
      robe: 0x7a6a4a,
      trim: 0xc9b592,
      hair: 0xd8d8d8,
      beard: true,
      prop: "axe",
      head: "straw",
    },
    // Thợ rèn Uy Vân (D1 lát D2): dáng đầu + búa rèn lớn riêng (B 29/11)
    // Thợ rèn Uy Vân: khăn buộc trán, búa rèn LỚN đầu sắt đen, tia lửa
    tho_ren_uy_van: {
      robe: 0x5a3a4a,
      trim: 0xe8c25a,
      hair: 0x8a8a8a,
      beard: true,
      prop: "bigHammer",
      head: "band",
      bandColor: 0x2a2024,
    },
    // Thợ rèn Bến Vong Xuyên (#1663 lát 7-B1, B vẽ riêng 30/11): lão thợ rèn bãi triều, mũ lưới cá, lưới vắt vai, búa đầu sừng giao pha lê xanh với tia lửa ma xanh (khác thợ rèn Uy Vân: đầu sắt đen + băng trán)
    tho_ren_ben_vong_xuyen: {
      robe: 0x3a5a6a,
      trim: 0x8fc0d8,
      hair: 0xb8c8d0,
      beard: true,
      prop: "seaHammer",
      head: "netcap",
    },
    // Thợ rèn Vọng Quan (#1663 lát 8-B1, B vẽ riêng 30/11): lão thợ rèn sa mạc da rám nắng, khăn quấn đầu, kính cát che mắt, tạp dề da, búa đầu giáp hạt có ngạnh nhọn (khác thợ rèn Uy Vân: mũ rộng vành + búa sắt)
    tho_ren_vong_quan: {
      robe: 0x9a5a32,
      trim: 0xe8d49a,
      hair: 0xc8b898,
      beard: true,
      prop: "sandHammer",
      head: "turban",
      skin: 0xd4a070,
      goggles: true,
    },
    // Thợ rèn Tiểu Phong Quan (Đoạn Lão Thiết; #1703 lát 9-B1, vẽ lại 02/12 ở #1806 lô 1: trước đây cùng khuôn băng trán + búa lớn với Mặc Lão Thiết, chỉ đổi màu): lão thợ rèn chiến trường,
    // đầu trọc rám nắng bịt một mắt, râu bạc, tạp dề da, kê một thanh kiếm gãy trên đe nhỏ, đầu gãy nung đỏ
    tho_ren_tieu_phong_quan: {
      robe: 0x6a7480,
      trim: 0xcfd8e4,
      hair: 0xd8dce0,
      beard: true,
      prop: "brokenBlade",
      head: "bald",
      flatTop: true,
      skin: 0xc89870,
      eyepatch: true,
      apron: 0x4a3a2a,
    },
    // Tám NPC chương 9-10 (kịch bản `docs/KICH_BAN_CHUONG_9_10.md` mục 3.1 / 4.1; B vẽ trước 30/11, id theo kịch bản; Lão Đò Bến Cuối dùng lại khung `lao_do`): mỗi người một dáng đầu / đạo cụ riêng
    // Quan thủ Chu Kiếm: quan thủ ải Tiểu Phong, mũ sắt chỏm lông đỏ sẫm, áo xanh thép, hai tay chống một thanh kiếm thẳng cắm xuống đất, tua đỏ ở chuôi
    quan_thu_tieu_phong: {
      robe: 0x3a4a5a,
      trim: 0xc8d0dc,
      hair: 0x9aa0a8,
      beard: false,
      prop: "sword",
      head: "helm",
      plume: 0xa02828,
      skin: 0xd4a070,
    },
    // Kiếm nô già Mạc Quy: lão nhặt kiếm gãy, tóc bạc rối, áo vải thô xám rêu, bó mảnh kiếm gãy buộc vải vác trên gậy sau vai
    kiem_nhan_gia: {
      robe: 0x58584a,
      trim: 0x8a7a5a,
      hair: 0xd0d0c8,
      beard: true,
      prop: "shards",
      skin: 0xc8a078,
    },
    // Sa di Vô Ngôn: chú tiểu đầu trọc, áo vải xám tro (không cà sa vàng như Minh Độ), chổi tre quét sân bên tàn bia
    sa_di_giu_bia: {
      robe: 0x8a8a80,
      trim: 0xd8d4c4,
      hair: 0x6a5a48,
      beard: false,
      prop: "broom",
      head: "bald",
    },
    // Đội trưởng tuần Hạ Tòng: băng buộc trán xanh thép, giáp da nâu, cầm sổ điểm danh (quân đếm thiếu)
    doi_truong_tuan_tieu_phong: {
      robe: 0x6a4a32,
      trim: 0xa8b0b8,
      hair: 0x2b2623,
      beard: true,
      prop: "ledger",
      head: "band",
      bandColor: 0x3a6a8a,
      skin: 0xd4a070,
    },
    // Băng Lão Thiết: lão thợ rèn bến cuối, mũ lông trắng phủ sương, áo xanh băng, búa đầu băng pha lê phả hơi lạnh
    tho_ren_ben_cuoi: {
      robe: 0x5a7a96,
      trim: 0xdfeef8,
      hair: 0xeaf2f8,
      beard: true,
      prop: "iceHammer",
      head: "furcap",
      cap: 0xc8dcea,
      fur: 0xf4f8fc,
    },
    // Ninh Tam Sinh: nữ tu "hồn không chịu tan", da nhợt, áo trắng xanh mờ, búi tóc đen cài trâm, cành hòe nhỏ trên tay, quầng sáng lạnh quanh người và vạt áo tan dần thành khói
    ninh_tam_sinh: {
      robe: 0xb8c8d8,
      trim: 0x7aa0c0,
      hair: 0x1a1a24,
      beard: false,
      prop: "hoeBranch",
      head: "bun",
      skin: 0xe4ecf0,
      backdrop: "aura",
    },
    // Phong chủ (Tầm Thiên Hội): lãnh tụ trùm đầu áo chàm đen điểm sao vàng, tóc bạc, thiên bàn tròn nhiều vòng trước ngực
    phong_chu_tam_thien: {
      robe: 0x24284a,
      trim: 0xe8c25a,
      hair: 0xd8dce4,
      beard: true,
      prop: "astrolabe",
      head: "hood",
    },
    // Người đếm năm: thành viên Tầm Thiên Hội ngồi bậc cuối đài, khăn nho sinh, áo xám tro viền vàng, quạt thẻ tre khắc vạch đếm năm
    nguoi_dem_nam: {
      robe: 0x4a4a5a,
      trim: 0xe8c25a,
      hair: 0x6a6a72,
      beard: true,
      prop: "tally",
      head: "scholar",
    },
    // Mười NPC chương 7-8 (kịch bản `docs/KICH_BAN_CHUONG_7_8.md`; B vẽ trước 30/11, id theo kịch bản): mỗi người một dáng đầu / đạo cụ riêng
    // Lão Đò: người chở đò già, nón lá rộng vành, áo tơi nâu xám, chèo dài; da dày nắng gió
    lao_do: {
      robe: 0x5a5448,
      trim: 0xc8b078,
      hair: 0xe8e4da,
      beard: true,
      prop: "oar",
      head: "straw",
      skin: 0xc89868,
    },
    // Minh Độ: tăng nhân, đầu trọc có ba nốt giới, áo cà sa vàng nghệ, chuỗi hạt trước ngực, cổ tay áo còn mấy vảy rắn xanh
    minh_do: {
      robe: 0xc47a2a,
      trim: 0xf0d890,
      hair: 0xd4a070,
      beard: false,
      prop: "beads",
      head: "bald",
      scales: true,
    },
    // Ông chài Lý Triều Sinh: khăn trắng buộc đầu, áo ngắn xanh xám, cần câu cong có giỏ cá bên hông
    ong_chai_trieu_khu: {
      robe: 0x3a5a70,
      trim: 0xb8d8e8,
      hair: 0x3a3a42,
      beard: false,
      prop: "fishrod",
      head: "band",
      bandColor: 0xe8e0c8,
      skin: 0xd4a070,
    },
    // Quy Trầm: lão Quy tộc đầu trọc, râu bạc, da lục nhạt, MAI RÙA lớn sau lưng (lòi ra hai bên vai), chống gậy
    quy_tram: {
      robe: 0x4f6a4a,
      trim: 0xc8d890,
      hair: 0xe8e4da,
      beard: true,
      prop: "staff",
      head: "bald",
      skin: 0xb8c090,
      backdrop: "shell",
    },
    // Tào Đăng: người giữ đèn cuối bến, áo trùm đầu xám đá, đèn lồng hổ phách
    nguoi_giu_den_ben: {
      robe: 0x4a4a58,
      trim: 0xe8c25a,
      hair: 0x8a8f99,
      beard: true,
      prop: "lantern",
      head: "hood",
    },
    // Quan úy Phương Hộ: giữ ải Vọng Quan, mũ sắt chỏm lông vàng cát, áo nâu khaki, đao cong
    quan_uy_vong_quan: {
      robe: 0x7a6a4a,
      trim: 0xd8c070,
      hair: 0x3a3028,
      beard: true,
      prop: "blade",
      head: "helm",
      plume: 0xd8a030,
      skin: 0xd4a070,
    },
    // Bằng Thất: thanh niên Bằng tộc, mào ba lông chim xanh đêm viền vàng, áo choàng xanh đêm, mắt vàng (hồn Yêu Hoàng nhập), cung gỗ
    bang_that: {
      robe: 0x2a3048,
      trim: 0xd8a838,
      hair: 0x1a1a22,
      beard: false,
      prop: "bow",
      head: "crest",
      eyeColor: 0xf0c830,
    },
    // Hồ Tam Chỉ: kẻ trộm mộ, áo xám tối trùm đầu, khăn che nửa mặt, xẻng ngắn
    tho_mo_ho_tam_chi: {
      robe: 0x3a3a3a,
      trim: 0x8a6a3a,
      hair: 0x241c18,
      beard: false,
      prop: "shovel",
      head: "hood",
      mask: 0x6a4a2a,
    },
    // Lái buôn Mạc Thanh: lái buôn sa mạc, khăn trùm xanh chàm, áo lam ngọc, bầu nước lớn
    lai_buon_vong_quan: {
      robe: 0x2f7a78,
      trim: 0xe8c25a,
      hair: 0x241c18,
      beard: false,
      prop: "gourd",
      head: "shawl",
      shawlColor: 0x3a5a9a,
      skin: 0xd4a070,
    },
    // Thạch Thủ: Hạt tộc hóa hình giữ bia, da xám đá, tóc cát, ĐUÔI BỌ CẠP cuộn sau lưng, ôm tấm bia đá
    thu_bia_hat: {
      robe: 0xa89870,
      trim: 0x6a5a3a,
      hair: 0xc8b898,
      beard: true,
      prop: "stele",
      skin: 0xa8a090,
      backdrop: "tail",
    },
    // Năm NPC trạm Uy Vân Kinh (#1465 giai đoạn 2 lát 3): dáng đầu + đạo cụ riêng (B 29/11)
    // Đô úy Uy Vân (Lỗ Trọng): mũ giáp sơn đỏ thẫm có tấm che tai + dải tua đỏ, kích có lưỡi liềm (B vẽ lại 02/12, #1806 lô 1: trước đây cùng khuôn mũ sắt + giáo với Ngô Cự, chỉ đổi màu)
    do_uy_uy_van: {
      robe: 0x7a3a3a,
      trim: 0xe6c365,
      hair: 0x3a3a42,
      beard: true,
      prop: "halberd",
      head: "visor",
    },
    // Bà bán đèn đỏ: khăn trùm đầu, tóc bạc, xách đèn lồng đỏ
    dam_ba: {
      robe: 0x9a5a3a,
      trim: 0xf0d27a,
      hair: 0xd8d8d8,
      beard: false,
      prop: "lantern",
      head: "shawl",
    },
    // Lính mài đao: băng đỏ buộc trán, kiếm dài đang mài trên đá, tia lửa
    co_tan: {
      robe: 0xc0603a,
      trim: 0xe6c365,
      hair: 0x2b2623,
      beard: false,
      prop: "blade",
      head: "band",
      bandColor: 0xc03030,
    },
    // Đạo cô dò tin: mũ trùm đạo bào, dải phù
    dao_co_do_tin: {
      robe: 0x5a4a8a,
      trim: 0xdfe6f0,
      hair: 0x2b2623,
      beard: false,
      prop: "talisman",
      head: "hood",
    },
    // Phong chủ ghi sổ: mũ quan hai cánh, sổ sách + bút lông
    phong_chu: {
      robe: 0x3a3a4a,
      trim: 0x8a2a2a,
      hair: 0x2b2623,
      beard: true,
      prop: "ledger",
      head: "wingcap",
    },
    // Thợ rèn Hàn Vân Trạm (M7.5c; vẽ lại 02/12 ở #1806 lô 3: trước đây cùng khuôn búa nhỏ + búi tóc với thợ rèn Vọng Sương, chỉ đổi màu): khăn len trùm đầu xanh khói chống gió núi, tạp dề da xám than, búa nhỏ, râu xám bạc (nit của A ở #1811: râu tối cùng hai vệt trim xanh nhạt trên ngực thành một tấm có sọc, khó đọc là râu)
    tho_ren_han: {
      robe: 0x6a3f4a,
      trim: 0x9fd0ea,
      hair: 0xa4adb8,
      beard: true,
      prop: "hammer",
      head: "shawl",
      shawlColor: 0x6a8ab0,
      apron: 0x3a4a5a,
    },
    // Hai ẩn giả kỳ ngộ (#2037 lát 1, mục 83): dáng cơ bản bằng mã (E KHÔNG làm đồ hoạ; Dev I vẽ riêng sau). Màu áo khớp `color` trong shared.
    // Đỗ Tang (ẩn giả Vân Mộng): lão khắc vạch đếm năm trên vách đá, áo xám lục, râu bạc, bên cạnh tấm bia đá (prop stele — hợp việc khắc đá).
    an_gia_van_mong: {
      robe: 0x8a8a7a,
      trim: 0xcfc9a8,
      hair: 0xe8e4da,
      beard: true,
      prop: "stele",
    },
    // Dạ Giang (nghe đàn hồ): người ngồi bến hồ lắng nghe tiếng đàn cổ không người gảy, áo xanh lam, râu bạc, chuỗi hạt (prop beads — điềm tĩnh).
    an_gia_ho_dan: {
      robe: 0x5a7a8a,
      trim: 0xd9e7ec,
      hair: 0xe8e4da,
      beard: true,
      prop: "beads",
    },
    // Hai ẩn giả kỳ ngộ lát 2 (#2037, mục 83): dáng cơ bản bằng mã (E KHÔNG làm đồ hoạ; Dev I vẽ riêng sau). Màu áo khớp `color` trong shared.
    // Sương Canh (lão canh biên Lang Hoang): lão giữ đài canh trên gò băng, áo lam xám lạnh, râu bạc, cầm đèn hiệu (prop lantern — hợp lửa hiệu ban đêm).
    an_gia_suong_canh: {
      robe: 0x7a8a9a,
      trim: 0xc9d4de,
      hair: 0xe8e4da,
      beard: true,
      prop: "lantern",
    },
    // Tro Viễn (lão mang tro Bến Vong Xuyên): lão ngồi dựa gốc cây ôm bình tro vợ, áo nâu xám, râu bạc, gánh gói trên vai (prop pack — hợp người lữ hành mang tro).
    an_gia_binh_tro: {
      robe: 0x9a8a7a,
      trim: 0xd9cfbf,
      hair: 0xe8e4da,
      beard: true,
      prop: "pack",
    },
    // Thành Xa (ẩn giả kỳ ngộ lát 3, Vọng Quan): lão ngắm tòa thành ảo giữa trưa, áo tím xám, râu bạc, tay cầm tấm biển chỉ đường (prop tally).
    an_gia_thanh_xa: {
      robe: 0x9a7a9a,
      trim: 0xe0d0e0,
      hair: 0xe8e4da,
      beard: true,
      prop: "tally",
    },
    // Tầm Thủy (ẩn giả kỳ ngộ lát 3, Vọng Quan): người tìm nước đuổi theo ốc đảo, áo lục xám, râu bạc, đeo bầu nước (prop gourd).
    an_gia_tam_thuy: {
      robe: 0x5a8a8a,
      trim: 0xcfe0dc,
      hair: 0xe8e4da,
      beard: true,
      prop: "gourd",
    },
    // Tịch Yên (ẩn giả kỳ ngộ Hồ Lâm Hải, #2106 lát 4): lão từng đáp tiếng gọi trong rừng mị mà mất cả đời, nay ngồi bên hồ lặng dạy nhìn xuyên mị ảnh;
    // áo tro xanh mờ (sương rừng), râu bạc, tay đặt lên tấm gương nước im (prop mirror — phản chiếu/sáng tỏ, khác 6 ẩn giả cũ). ẢNH TẠM (E KHÔNG làm đồ hoạ; Dev I vẽ riêng sau).
    an_gia_tich_yen: {
      robe: 0x6a7a8a,
      trim: 0xd9e7ec,
      hair: 0xe8e4da,
      beard: true,
      prop: "mirror",
    },
    // Hai NPC Mị Ảnh Trạm (Hồ Lâm Hải, #2106 lát 1; A làm thay E): dáng cơ bản bằng mã (KHÔNG hình ngoài, Dev I vẽ riêng sau nếu được duyệt). Màu áo khớp `color` trong shared.
    // Cung Vọng Nguyệt (trạm trưởng): áo tím sẫm, viền ngà, cầm đèn gác đêm (prop lantern), mũ quan hai cánh.
    tram_truong_mi_anh: {
      robe: 0x5a3a7a,
      trim: 0xd9cfe6,
      hair: 0x2b2623,
      beard: true,
      prop: "lantern",
      head: "wingcap",
    },
    // Bà Diệp (chủ quán trà): áo nâu ấm, tóc bạc buộc khăn vải ngang trán (băng nâu nhạt, giữ nguyên mặt), bầu nước suối pha trà (prop gourd).
    ba_tra_mi_anh: {
      robe: 0x8a5a3a,
      trim: 0xe6d0b0,
      hair: 0xd8d4cc,
      beard: false,
      prop: "gourd",
      head: "band",
      bandColor: 0xc9a47a,
    },
    // Hương Hỏa Trạm (Ma Xà Hoang, #2036 lô 2): trạm trưởng Trầm Thạch (mũ bảo hiểm da, đèn lồng — chốt biên phòng) + người giữ miếu Chu Bảo (trọc, thiền trượng — chùa chiền).
    huong_hoa_tram_truong: {
      robe: 0x8a6a3a,
      trim: 0xe6d9c0,
      hair: 0x2b2623,
      beard: true,
      prop: "lantern",
      head: "helm",
    },
    huong_hoa_mi_dien: {
      robe: 0x6a6a5a,
      trim: 0xe6e0d0,
      hair: 0x9a958c,
      beard: true,
      prop: "staff",
      head: "bald",
    },
    // Thính Kinh Trạm (Linh Viên Sơn, #2499): dáng cơ bản bằng mã. Màu áo khớp `color` trong shared.
    thinh_kinh_tram_truong: {
      robe: 0x4a6a5a,
      trim: 0xd8e0d0,
      hair: 0x2b2623,
      beard: true,
      prop: "lantern",
      head: "strawhat",
    },
    thinh_kinh_chep_kinh: {
      robe: 0x7a6a4a,
      trim: 0xe8dcc0,
      hair: 0xe8e4da,
      beard: true,
      prop: "board",
      head: "scholar",
    },
    // Hai NPC Thệ Ấn Trạm (U Hùng Lĩnh, #2514): dáng cơ bản bằng mã. Màu áo khớp `color` trong shared.
    the_an_tram_truong: {
      robe: 0x55606e,
      trim: 0xe0e6ee,
      hair: 0x3a3430,
      beard: true,
      prop: "staff",
      head: "furcap",
    },
    the_an_giu_so: {
      robe: 0x6a4a5a,
      trim: 0xe6d2b0,
      hair: 0xb8b2a8,
      beard: false,
      prop: "ledger",
      head: "shawl",
    },
    // Hai NPC Tranh Cường Trạm (Liệt Hổ Hoang, #2496): dáng cơ bản bằng mã (KHÔNG hình ngoài). Màu áo khớp `color` trong shared.
    tram_truong_tranh_cuong: {
      robe: 0x7a3a2a,
      trim: 0xd9a066,
      hair: 0x2b2623,
      beard: true,
      prop: "spear",
      head: "band",
      bandColor: 0xb0472e,
    },
    tho_san_tranh_cuong: {
      robe: 0x6a5a3a,
      trim: 0xc9b48a,
      hair: 0xb8b2a8,
      beard: true,
      prop: "bow",
      head: "furcap",
    },
    // (Hai NPC ngoại trang Tống Cẩm Nhi / Cầm Tú CHƯA có sprite: ràng buộc mục 82 — chưa thêm NPC vào main;
    // dữ liệu + lời thoại ở docs/NGOAI_TRANG_DE_XUAT.md, vẽ sprite khi đưa NPC vào NPCS.)
  }[id];
  if (!cfg) throw new Error(`Chưa có tranh NPC: ${id}`);

  if (cfg.backdrop === "shell") {
    // mai rùa lớn sau lưng: vòm xanh rêu lòi ra hai bên vai, các ô lục giác sẫm
    s.ellipse(18, 22, 16, 14, 0x2f3f28);
    s.ellipse(18, 21.4, 14.8, 12.8, 0x6a8a4a);
    for (const [x1, y1, x2, y2] of [
      [18, 9, 18, 33],
      [6, 17, 30, 17],
      [8, 26, 28, 26],
      [10, 11, 13, 30],
      [26, 11, 23, 30],
    ])
      s.line(x1, y1, x2, y2, 0x2f3f28, 0.9, 200);
  } else if (cfg.backdrop === "tail") {
    // đuôi bọ cạp cuộn sau lưng bên phải: chuỗi đốt nhỏ dần vòng lên rồi ngạnh chĩa về phía đầu
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const a = ((20 - 150 * (i / 8)) * Math.PI) / 180;
      pts.push([28.4 + 5.4 * Math.cos(a), 24 - 15 * Math.sin(a)]);
    }
    pts.forEach(([x, y], i) => s.circle(x, y, 3.2 - i * 0.22 + 0.8, 0x4a3a22));
    pts.forEach(([x, y], i) => s.circle(x, y, 3.2 - i * 0.22, i % 2 === 0 ? 0xb89a58 : 0xd8bc7a));
    s.tri(25.4, 6, 29.4, 9.4, 24.4, 11.6, 0x6a4a22);
  } else if (cfg.backdrop === "aura") {
    // quầng sáng lạnh của hồn chưa tan: hai lớp elip mờ chồng nhau sau lưng, vài đốm sáng bay lên
    s.ellipse(18, 22, 16, 19, 0x9ec8ec, 38);
    s.ellipse(18, 22, 12, 15.5, 0xd8eeff, 46);
    for (const [x, y] of [
      [5, 12],
      [31, 9],
      [4, 26],
      [32, 24],
    ])
      s.set(x, y, 0xe8f6ff, 200);
  }

  // Giày
  s.rect(13, 35, 4, 3, 0x2b2623);
  s.rect(19, 35, 4, 3, 0x2b2623);

  // Thân áo
  s.tri(18, 13, 6, 36, 30, 36, cfg.robe);
  s.line(14, 15, 18, 24, cfg.trim, 2);
  s.line(22, 15, 18, 24, cfg.trim, 2);
  s.rect(16, 23, 4, 13, cfg.trim);
  s.rect(11, 22, 14, 3, 0xc9a24a);

  // Tay áo
  s.ellipse(9, 23, 4, 6, cfg.robe);
  s.ellipse(27, 23, 4, 6, cfg.robe);
  s.ellipse(9, 27, 3, 2, cfg.trim);
  s.ellipse(27, 27, 3, 2, cfg.trim);

  // Đầu & tóc
  s.circle(18, 12, 6.5, cfg.skin ?? 0xf2d7b6);
  s.ellipse(18, 7.5, 7, 3.5, cfg.hair);
  s.circle(18, 4, 3.2, cfg.hair);
  s.rect(15, 3.5, 6, 2, 0xc9a24a);
  s.rect(15, 12, 2, 2, 0x241c18);
  s.rect(19, 12, 2, 2, 0x241c18);

  if (cfg.beard) {
    s.tri(15, 16, 21, 16, 18, 24, cfg.hair);
  }

  // Dáng đầu riêng của NPC chương 5-6 (`cfg.head`; NPC cũ không có thì giữ nguyên từng điểm ảnh)
  if (cfg.head === "straw") {
    // nón rơm rộng vành
    s.tri(18, 0, 3, 10.5, 33, 10.5, 0xd8b868);
    s.line(3, 10.5, 33, 10.5, 0xa88840, 1.6);
    s.line(10, 6, 12, 10, 0xb89850, 1);
    s.line(24, 6, 26, 10, 0xb89850, 1);
  } else if (cfg.head === "helm") {
    // mũ sắt có gờ và chỏm lông
    s.ellipse(18, 7, 7.6, 4.6, 0x8a94a0);
    s.rect(10.4, 8, 15.2, 2, 0x6a727c);
    s.rect(17, 3, 2, 6, 0xb8c0c8);
    s.tri(16, 3.4, 20, 3.4, 18, 0, cfg.plume);
    s.circle(18, 1.6, 1.8, cfg.plume);
  } else if (cfg.head === "wingcap") {
    // mũ quan hai cánh
    s.rect(12, 2.6, 12, 6.2, 0x241c18);
    s.rect(4.5, 5, 8, 1.8, 0x241c18);
    s.rect(23.5, 5, 8, 1.8, 0x241c18);
    s.rect(12, 7.6, 12, 1.2, 0xc9a24a);
  } else if (cfg.head === "bun") {
    // búi tóc cài trâm, tóc mai buông hai bên
    s.circle(18, 3.8, 3.8, cfg.hair);
    s.line(14, 2.4, 22.5, 4.4, 0xc9a24a, 1);
    s.ellipse(11.4, 11, 1.8, 5, cfg.hair);
    s.ellipse(24.6, 11, 1.8, 5, cfg.hair);
  } else if (cfg.head === "shawl") {
    // khăn trùm đầu
    const shawlCol = cfg.shawlColor ?? 0xa04a3a;
    s.ellipse(18, 8.4, 8.4, 5.6, shawlCol);
    const brighter = (hex) => {
      const k = (sh) => Math.min(255, ((hex >> sh) & 255) + 50);
      return (k(16) << 16) | (k(8) << 8) | k(0);
    };
    s.ellipse(18, 7.4, 7, 3.4, cfg.shawlColor === undefined ? 0xc9604a : brighter(shawlCol));
    s.tri(10, 12, 7, 24, 14, 17, shawlCol);
    s.tri(26, 12, 29, 24, 22, 17, shawlCol);
  } else if (cfg.head === "band") {
    // băng buộc trán, hai đuôi bay
    s.rect(11.4, 8.4, 13.2, 2, cfg.bandColor);
    s.tri(11.4, 8.8, 5, 8, 7.4, 13, cfg.bandColor);
  } else if (cfg.head === "netcap") {
    // mũ vải lưới cá của lão thợ rèn bãi triều: mũ tròn thấp xanh thẫm (chừa trán và mắt), mắt lưới đan chéo sáng, dải gân giao ở chân mũ
    s.ellipse(18, 5.8, 7.8, 3.8, 0x24404c);
    s.ellipse(18, 5.2, 6.4, 2.6, 0x315a6a);
    for (const x of [12.4, 16, 19.6]) {
      s.line(x, 3, x + 3.2, 8, 0x8fc0d8, 0.7);
      s.line(x + 3.2, 3, x, 8, 0x8fc0d8, 0.7);
    }
    s.rect(11.2, 8.2, 13.6, 1.6, 0x8fc0d8);
    s.rect(11.2, 9.6, 13.6, 0.7, 0x1f3a46);
  } else if (cfg.head === "turban") {
    // khăn quấn đầu sa mạc: khối khăn tròn nhiều vòng quấn chéo, nút búi trên đỉnh, ghim ngọc tím giữa trán, một đuôi khăn buông bên phải
    s.ellipse(18, 6.6, 8.6, 5.2, 0xa88a58);
    s.ellipse(18, 6.2, 7.6, 4.4, 0xe0cc9a);
    s.circle(18, 2.4, 3.2, 0xe0cc9a);
    s.line(11.4, 8.2, 20, 3, 0xa88a58, 1);
    s.line(13.6, 9, 24.4, 4.4, 0xa88a58, 1);
    s.line(11.4, 5.2, 16, 2.6, 0xa88a58, 1);
    s.rect(11, 8.6, 14, 1.6, 0xa88a58); // vòng dưới cùng
    s.circle(18, 8.4, 1.3, 0x8a4ab0); // ghim ngọc tím
    s.set(17.6, 8, 0xe8d0ff);
    s.tri(24.6, 7.6, 31, 15.6, 25.8, 15.4, 0xe0cc9a); // đuôi khăn buông
    s.line(25.4, 8.6, 29.6, 14.6, 0xa88a58, 0.8);
  } else if (cfg.head === "bald" && cfg.flatTop) {
    // đầu trọc tròn (không phải đầu tăng nhân): cắt búi tóc nhô lên rồi phủ da bằng một vòm rộng, đỉnh bằng năm điểm ảnh thay vì nhọn như quả trứng; vết sẹo mờ thay ba nốt giới
    s.erase(12, 0, 12, 4);
    s.ellipse(18, 7.4, 6.6, 4.6, cfg.skin ?? 0xf2d7b6);
    s.rect(16, 3, 5, 1, cfg.skin ?? 0xf2d7b6); // hàng đỉnh rộng năm điểm ảnh: đỉnh không còn nhô một chỏm ba điểm
    s.set(20, 4, 0x8a5a3a);
    s.set(21, 5, 0x8a5a3a);
    s.set(21, 6, 0x8a5a3a);
  } else if (cfg.head === "bald") {
    // đầu trọc: phủ da lên tóc và búi; ba nốt giới trên đỉnh đầu
    s.circle(18, 4, 3.6, cfg.skin ?? 0xf2d7b6);
    s.ellipse(18, 7.6, 6.4, 3.8, cfg.skin ?? 0xf2d7b6);
    for (const x of [16.4, 18, 19.6]) s.set(Math.round(x - 0.5), 5, 0x7a3a2a);
  } else if (cfg.head === "crest") {
    // mào ba lông chim xanh đêm viền vàng cài trên tóc đen
    s.tri(18, 0, 14.6, 7, 21.4, 7, 0x2a3a6a);
    s.tri(12.4, 2.6, 11.4, 8.8, 16, 7.6, 0x2a3a6a);
    s.tri(23.6, 2.6, 24.6, 8.8, 20, 7.6, 0x2a3a6a);
    s.line(18, 1, 18, 6.6, 0xd8a838, 0.8);
    s.line(12.6, 3.6, 13.4, 8, 0xd8a838, 0.8);
    s.line(23.4, 3.6, 22.6, 8, 0xd8a838, 0.8);
  } else if (cfg.head === "scholar") {
    // khăn nho sinh
    s.rect(13.4, 1.6, 9.2, 5.6, 0x2b2623);
    s.rect(11.4, 6.6, 13.2, 1.8, 0x6a8ab0);
    s.tri(24, 7, 29, 10, 24, 11, 0x6a8ab0);
  } else if (cfg.head === "furcap") {
    // mũ lông chống tuyết: thân mũ + viền lông xù + chỏm lông
    s.ellipse(18, 6.6, 7.6, 4.4, cfg.cap);
    s.ellipse(18, 9, 8.4, 2.4, cfg.fur);
    for (const x of [10.6, 13.6, 16.6, 19.6, 22.6]) s.circle(x + 0.6, 10.2, 1.4, cfg.fur);
    s.circle(18, 2.8, 2.2, cfg.fur);
  } else if (cfg.head === "merchant") {
    // mũ nỉ rộng vành, dải mũ vàng, lông chim đỏ cài bên phải
    s.ellipse(18, 9, 10.4, 2.4, 0x5a4024);
    s.ellipse(18, 5.8, 6.4, 4.4, 0x8a6a3a);
    s.rect(11.8, 7.2, 12.4, 1.4, 0xe6c365);
    s.tri(22.4, 4, 29, 0, 24, 7, 0xc03030);
    s.line(23, 5.4, 28, 1.2, 0xe86a5a, 1);
  } else if (cfg.head === "hood") {
    // mũ trùm đạo bào
    s.ellipse(18, 9.6, 8.6, 7.6, cfg.robe);
    s.ellipse(18, 12.6, 5.4, 5, cfg.skin ?? 0xf2d7b6);
    s.rect(15, 12, 2, 2, 0x241c18);
    s.rect(19, 12, 2, 2, 0x241c18);
    s.line(12, 14, 12, 22, cfg.trim, 1);
    s.line(24, 14, 24, 22, cfg.trim, 1);
  } else if (cfg.head === "visor") {
    // mũ giáp võ quan sơn đỏ thẫm: chỏm tròn thấp, vành sẫm, núm vàng giữa trán, hai tấm che tai, dải tua đỏ buông ra sau vai phải (khác mũ sắt chỏm lông `helm`)
    s.ellipse(18, 6.8, 7.8, 4.8, 0x6a2a2a);
    s.rect(10.2, 8.2, 15.6, 1.8, 0x3a1a1a);
    s.rect(17, 5.4, 2, 2.2, 0xd8b050);
    s.tri(10.4, 9, 8.6, 16, 12.6, 14, 0x6a2a2a);
    s.tri(25.6, 9, 27.4, 16, 23.4, 14, 0x6a2a2a);
    s.tri(24, 5, 31, 11, 25, 11.4, 0xc03030);
    s.line(25, 6.6, 29.6, 10.6, 0xe86a5a, 0.8);
  }

  if (cfg.eyepatch) {
    // bịt mắt phải: miếng da đen che mắt, dây da vắt chéo trán lên sau đầu
    s.rect(18.4, 11.2, 3.4, 3.4, 0x14120f);
    s.line(18.6, 11.4, 11.6, 8.8, 0x14120f, 0.9);
    s.line(21.6, 11.4, 24.8, 8.8, 0x14120f, 0.9);
  }

  if (cfg.goggles) {
    // kính cát: dây da ngang trán, hai mắt kính hổ phách có điểm sáng, đồng tử vẫn thấy
    s.rect(10.8, 11.2, 14.4, 1.6, 0x3a2a14);
    for (const x of [15.6, 20.4]) {
      s.circle(x, 12.6, 2.5, 0x3a2a14);
      s.circle(x, 12.6, 1.8, 0xe0a040);
      s.set(x - 0.6, 11.8, 0xfff0c0);
      s.set(x, 13, 0x241c18);
    }
  }

  if (cfg.eyeColor !== undefined) {
    // mắt đổi màu (hồn khác nhập): quầng sáng quanh hai mắt
    for (const x of [15, 19]) {
      s.rect(x - 0.5, 11.5, 3, 3, cfg.eyeColor, 150);
      s.rect(x, 12, 2, 2, cfg.eyeColor);
    }
  }
  if (cfg.mask !== undefined) {
    // khăn che nửa mặt dưới (từ mũi xuống), nút buộc ở má
    s.rect(13.2, 14.2, 9.6, 4.4, cfg.mask);
    s.line(13.4, 14.4, 22.6, 14.4, 0x2a1a0e, 1);
    s.tri(22.6, 14.4, 25.6, 17.4, 22.6, 17.6, cfg.mask);
  }
  if (cfg.scales) {
    // vảy rắn xanh lấp ló ở cổ tay áo trái
    for (const [x, y] of [
      [7, 26],
      [8, 27],
      [10, 27],
      [9, 28],
    ])
      s.set(x, y, 0x6ad0b0);
  }

  if (cfg.apron !== undefined) {
    // tạp dề da của thợ rèn: yếm trước bụng viền sáng, hai dây vắt qua vai
    s.rect(13.4, 25, 9.2, 11, cfg.apron);
    s.rect(14.4, 25, 7.2, 1.2, 0x8a6a46);
    s.line(14.6, 16, 15.2, 25, cfg.apron, 1);
    s.line(21.4, 16, 20.8, 25, cfg.apron, 1);
  }

  // Pháp khí / đạo cụ đặc trưng từng NPC
  if (cfg.prop === "staff") {
    // Trưởng trấn cầm trượng gỗ đầu ngọc
    s.line(29, 8, 29, 36, 0x5c3d24, 2);
    s.circle(29, 7, 3, 0xffe08a);
  } else if (cfg.prop === "gourd") {
    // Dược sư đeo hồ lô đan dược
    s.circle(28, 24, 3.2, 0xd8a63a);
    s.circle(28, 29, 4.2, 0xc9922c);
    s.rect(27, 20, 2, 2, 0xa31d1d);
  } else if (cfg.prop === "lantern") {
    // Đèn lồng treo đầu gậy (đèn trạm / cổng)
    s.line(29, 12, 29, 36, 0x5c3d24, 2);
    s.rect(26, 8, 6, 7, 0xe8a838);
    s.rect(27, 9, 4, 5, 0xffe9a0);
    s.rect(27, 7, 4, 1, 0x3d2e28);
    s.circle(29, 11, 5, 0xffe9a0, 60);
  } else if (cfg.prop === "pack") {
    // Gùi hàng sau lưng + dây đeo (lái buôn)
    s.rect(4, 18, 7, 14, 0x7a5232);
    s.rect(5, 19, 5, 12, 0x9c6d44);
    s.line(9, 16, 14, 22, 0x5c3d24, 1.4);
    s.rect(4, 17, 7, 2, 0xe8c25a);
  } else if (cfg.prop === "cauldron") {
    // Đan sư ôm lò đan nhỏ ba chân: thân sắt, nắp có núm, hai quai, ngọn lửa liếm lên từ miệng lò
    s.tri(25.6, 22, 30.4, 22, 28, 16, 0xffb04a, 235);
    s.tri(26.8, 22, 29.2, 22, 28, 18.6, 0xfff0c0, 235);
    s.ellipse(28, 28, 4.8, 4, 0x4a423c);
    s.ellipse(28, 27.2, 3.6, 2.6, 0x6e655c);
    s.rect(23, 26, 2, 2, 0x4a423c);
    s.rect(31, 26, 2, 2, 0x4a423c);
    s.rect(24, 24, 8, 2, 0x2f2a26);
    s.rect(27, 22.5, 2, 2, 0xc9a24a);
    s.rect(24, 31, 2, 3, 0x2f2a26);
    s.rect(30, 31, 2, 3, 0x2f2a26);
  } else if (cfg.prop === "talisman") {
    // Phù sư: dải phù vàng dài giơ bên phải (đầu đỏ, nét chu sa), bút lông cầm bên trái (cán gỗ, đầu mực đen)
    s.rect(25, 9, 6, 15, 0xb8923f);
    s.rect(26, 10, 4, 13, 0xf0dfa0);
    s.rect(26, 10, 4, 2, 0xb8372b);
    s.line(26.6, 14, 29.4, 14, 0xb8372b, 1);
    s.line(28, 14.5, 28, 20, 0xb8372b, 1);
    s.line(26.8, 17, 29.2, 17, 0xb8372b, 1);
    s.line(7, 19, 7, 31, 0x5c3d24, 1.6);
    s.tri(6, 19, 8, 19, 7, 14.5, 0x2b2623);
  } else if (cfg.prop === "hammer") {
    // Thợ rèn cầm búa sắt
    s.line(28, 15, 28, 32, 0x5c3d24, 2);
    s.rect(24, 12, 8, 5, 0x6e737b);
    s.rect(25, 13, 6, 2, 0x9aa0a8);
  } else if (cfg.prop === "hammerTongs") {
    // Thợ rèn Tuyết Đao: búa nhỏ tay phải, kìm kẹp thanh sắt nung đỏ tay trái (tia lửa)
    s.line(28, 15, 28, 32, 0x5c3d24, 2);
    s.rect(24, 12, 8, 5, 0x6e737b);
    s.rect(25, 13, 6, 2, 0x9aa0a8);
    s.line(4, 26, 12, 22.4, 0x3a3f48, 1.6);
    s.line(4, 28, 12, 24, 0x3a3f48, 1.6);
    s.rect(11, 21.6, 5, 2.6, 0xff6a2a);
    s.rect(12, 22, 3, 1.4, 0xffd36b);
    s.set(17, 20, 0xffd36b);
    s.set(16, 25, 0xff8a3a);
  } else if (cfg.prop === "board") {
    // Bàn cờ vây nhỏ ôm trước ngực: gỗ vàng, lưới, quân đen trắng
    s.rect(6, 19, 11, 11, 0xc8a050);
    s.rect(7, 20, 9, 9, 0xd8b868);
    for (const o of [9.4, 11.6, 13.8]) {
      s.line(o, 20, o, 29, 0x7a5a28, 0.6);
      s.line(7, o + 10.4, 16, o + 10.4, 0x7a5a28, 0.6);
    }
    s.circle(9.5, 23, 1.1, 0x1c1816);
    s.circle(13.6, 25, 1.1, 0xf4f0e8);
    s.circle(11.5, 27.4, 1.1, 0x1c1816);
    s.circle(14.2, 22, 1.1, 0xf4f0e8);
  } else if (cfg.prop === "axe") {
    // Tiều phu: rìu vác bên phải (cán gỗ, lưỡi thép), bó củi buộc dây sau lưng
    s.line(28, 11, 28, 34, 0x5c3d24, 2);
    s.tri(28, 10, 34.4, 12.4, 28, 18, 0xb8c0c8);
    s.tri(28, 11.6, 32.4, 13, 28, 16.4, 0xe8eef2);
    s.rect(3, 16, 8, 15, 0x7a5232);
    for (const y of [18, 22, 26, 30]) s.circle(4, y, 1.8, 0xc99a5a);
    s.line(3, 19, 11, 19, 0x4a3320, 1);
    s.line(3, 27, 11, 27, 0x4a3320, 1);
  } else if (cfg.prop === "blade") {
    // Lính mài đao: kiếm dài nằm trên đá mài, tia lửa
    s.line(8, 30, 30, 24, 0xc8d0d8, 2);
    s.line(8, 31, 30, 25, 0x8a929a, 1);
    s.tri(30, 23, 34, 23, 31.4, 26.6, 0xe8eef2);
    s.rect(4, 29, 7, 4, 0x5c4a3a);
    s.rect(5, 29, 5, 1.6, 0x8a7a6a);
    s.rect(22, 30, 10, 3, 0x6a6a72);
    s.set(15, 27, 0xffd36b);
    s.set(19, 25, 0xffd36b);
    s.set(24, 27, 0xff8a3a);
  } else if (cfg.prop === "ledger") {
    // Phong chủ: sổ sách mở trong tay trái, bút lông trong tay phải
    s.rect(4, 19, 10, 12, 0x5c3d24);
    s.rect(5, 20, 8, 10, 0xe8dcc0);
    s.line(9, 20, 9, 30, 0x8a6a40, 1);
    for (const y of [22, 24.5, 27]) {
      s.line(5.6, y, 8.4, y, 0x6a5a40, 0.8);
      s.line(9.6, y, 12.4, y, 0x6a5a40, 0.8);
    }
    s.line(28, 14, 28, 30, 0x5c3d24, 1.6);
    s.tri(27, 14, 29, 14, 28, 10, 0x2b2623);
  } else if (cfg.prop === "bigHammer") {
    // Thợ rèn Uy Vân: búa rèn lớn đầu sắt đen, cán dày, tia lửa
    s.line(28, 14, 28, 34, 0x5c3d24, 2.6);
    s.rect(21.5, 8, 13, 7, 0x4a4f58);
    s.rect(22.5, 9, 11, 2, 0x9aa0a8);
    s.rect(21.5, 14, 13, 1.4, 0x2a2e34);
    s.set(20, 6, 0xffd36b);
    s.set(36 - 1, 7, 0xff8a3a);
    s.set(19, 10, 0xff8a3a);
  } else if (cfg.prop === "sandHammer") {
    // Thợ rèn Vọng Quan: tạp dề da buộc ngang eo, búa đầu giáp hạt đen lục (mặt đập phẳng, một ngạnh nhọn chĩa lên), cán quấn vải cát, đai tím tủy, tia lửa tím
    s.rect(12.4, 26, 11.2, 10, 0x4a2e18); // tạp dề
    s.rect(13.2, 26.8, 9.6, 8.4, 0x6a4424);
    s.line(14, 16, 14.6, 26.2, 0x4a2e18, 1);
    s.line(22, 16, 21.4, 26.2, 0x4a2e18, 1);
    for (const [x, y] of [
      [14.4, 28.6],
      [21.6, 28.6],
    ])
      s.set(x, y, 0xe8d49a);
    s.line(28, 15, 28, 34, 0x5c3d24, 2.6);
    for (const y of [21, 26, 31]) s.rect(26.8, y, 2.4, 1.6, 0xe0cc9a);
    s.rect(21.5, 8, 13, 7, 0x24301f); // đầu búa
    s.rect(22.4, 8.8, 11.2, 2.2, 0x6a7a5a);
    s.rect(21.5, 13.4, 13, 1.6, 0x6a3a9a);
    s.tri(26, 8, 30.4, 8, 31, 2.4, 0x24301f); // ngạnh chĩa lên
    s.tri(27.2, 8, 29.8, 8, 30.6, 3.8, 0x3f5232);
    s.set(31, 2.4, 0xb8f090);
    s.set(20, 6, 0xc890f0);
    s.set(35 - 1, 6, 0xb878f0);
    s.set(19, 10, 0xb878f0);
  } else if (cfg.prop === "sword") {
    // Quan thủ Chu Kiếm: kiếm thẳng cắm mũi xuống đất bên phải: lưỡi xám bạc có sống sáng, tay hộ đồng, cán quấn da, núm vàng, tua đỏ buông ở chuôi
    s.rect(28, 12, 2, 24, 0xaab4bc);
    s.rect(28.6, 12, 0.8, 23, 0xeef2f6);
    s.tri(28, 36, 30, 36, 29, 39, 0xaab4bc);
    s.rect(25.4, 10.4, 7.2, 1.8, 0x8a7a4a);
    s.rect(28.2, 5.4, 1.6, 5, 0x5c3d24);
    s.circle(29, 4.6, 1.5, 0xd8b050);
    s.line(29.6, 5.4, 33.4, 10.4, 0xc03030, 0.9);
    s.tri(32.2, 9.4, 35, 13.4, 31.4, 12.4, 0xc03030);
  } else if (cfg.prop === "shards") {
    // Kiếm nô già Mạc Quy: gậy gỗ vác sau vai, đầu gậy buộc bọc vải thô đựng mảnh kiếm gãy (ba mảnh lòi ra, đầu gãy lởm chởm), một mảnh gỉ nhỏ cầm ở tay trái
    s.line(26.4, 8, 30, 34, 0x5c3d24, 1.6);
    s.ellipse(27.2, 9.4, 4.8, 3.8, 0x4a4030);
    s.ellipse(27.2, 8.8, 4.2, 3.2, 0x7a6a50);
    s.rect(24.6, 11, 5.2, 1.2, 0x5c3d24);
    s.tri(24, 8, 26, 8, 24.6, 1.6, 0xc8d4dc);
    s.tri(24.6, 1.6, 25.6, 3.6, 23.4, 3.2, 0xc8d4dc);
    s.tri(26.8, 7.4, 28.6, 7.4, 28.2, 0.6, 0xaab4bc);
    s.tri(29.4, 8, 31.4, 8, 32.8, 2.4, 0xc8d4dc);
    s.line(6.4, 27, 8.4, 19.4, 0x9a8a78, 1.3);
    s.tri(7.2, 19.8, 9.6, 19.8, 8.6, 16.6, 0x9a8a78);
    s.set(6, 22, 0xa05a30);
  } else if (cfg.prop === "broom") {
    // Sa di Vô Ngôn: chổi tre cán dài chống xuống đất, bó tre xoè rộng ở dưới có dây buộc, vài chiếc lá khô rơi cạnh
    s.line(29, 8, 29, 31, 0x8a6a3a, 1.6);
    s.tri(29, 27, 23.6, 37.6, 34.4, 37.6, 0xb89a58);
    s.tri(29, 29, 25.6, 37.6, 32.4, 37.6, 0xd8c078);
    for (const x of [26.4, 29, 31.6]) s.line(29, 29, x + (x - 29) * 0.5, 37.4, 0x8a6a3a, 0.7);
    s.rect(27.2, 28, 3.6, 1.4, 0x5c3d24);
    s.set(22, 36, 0xc8903a);
    s.set(35, 35, 0xc8903a);
    s.set(21, 34, 0x9a6a2a);
  } else if (cfg.prop === "iceHammer") {
    // Băng Lão Thiết: búa rèn đầu băng pha lê xanh (mặt đập sáng, hai mũi tinh thể chĩa lên), cán quấn vải trắng, hơi lạnh phả quanh đầu búa và tia băng
    s.circle(28, 11, 8, 0xd8f0ff, 42);
    s.line(28, 14, 28, 34, 0x5c3d24, 2.6);
    for (const y of [21, 27]) s.rect(26.8, y, 2.4, 1.4, 0xdfeef8);
    s.rect(21.5, 8, 13, 7, 0x3f6fa8);
    s.rect(22.4, 8.8, 11.2, 5, 0x9fd0ea);
    s.rect(22.4, 8.8, 11.2, 1.6, 0xeaf6ff);
    s.rect(21.5, 14, 13, 1.2, 0x234a78);
    s.tri(24.6, 8, 28, 8, 26.2, 2.6, 0xcfe8f8);
    s.tri(28.4, 8, 31.8, 8, 30.4, 1.4, 0xeaf6ff);
    s.set(20, 6, 0xbfefff);
    s.set(35, 6, 0x9fe6ff);
    s.set(19, 10, 0x9fe6ff);
  } else if (cfg.prop === "hoeBranch") {
    // Ninh Tam Sinh: cành hòe nhỏ cầm bên phải, chùm hoa vàng nhạt dọc cành, lá xanh non, vài cánh hoa rơi
    s.line(24, 27, 30, 14.4, 0x6a5a3a, 1.2);
    s.line(30, 14.4, 33, 7.4, 0x6a5a3a, 1);
    s.line(28, 18.4, 23.6, 13, 0x6a5a3a, 0.9);
    for (const [x, y] of [
      [33, 6.6],
      [31.4, 10],
      [30, 13],
      [23.4, 12.2],
      [25.6, 15],
      [32.6, 15.6],
    ])
      s.circle(x, y, 1.2, 0xf4f0c0);
    for (const [x, y] of [
      [31, 8.4],
      [27, 17],
      [26, 12.6],
    ])
      s.set(x, y, 0x8ab870);
    s.set(30, 23, 0xf4f0c0, 210);
    s.set(33, 26, 0xf4f0c0, 170);
  } else if (cfg.prop === "astrolabe") {
    // Phong chủ: thiên bàn tròn nhiều vòng ôm trước ngực: mặt chàm đen, hai vòng vàng, hai trục chữ thập, các điểm sao, lõi sáng; hai bàn tay đỡ hai bên
    s.circle(18, 29, 6.4, 0xe8c25a);
    s.circle(18, 29, 5.6, 0x181a34);
    s.ring(18, 29, 3.6, 0.8, 0xe8c25a);
    s.line(12.6, 29, 23.4, 29, 0xe8c25a, 0.6, 200);
    s.line(18, 23.6, 18, 34.4, 0xe8c25a, 0.6, 200);
    for (const [x, y] of [
      [14.6, 25.8],
      [21.6, 26.4],
      [15, 32.6],
      [21.4, 32],
    ])
      s.set(x, y, 0xfff0b0);
    s.circle(18, 29, 1.2, 0xfff0b0);
    s.ellipse(11.6, 30, 2, 1.6, 0xf2d7b6);
    s.ellipse(24.4, 30, 2, 1.6, 0xf2d7b6);
  } else if (cfg.prop === "tally") {
    // Người đếm năm: quạt năm thẻ tre dẹt xoè từ một đầu buộc dây đỏ, mỗi thẻ khắc vài vạch đếm (đếm năm), cầm bên phải
    for (const [x, y, n] of [
      [22.4, 16, 3],
      [25, 13, 5],
      [28.4, 12, 4],
      [31.6, 13.4, 6],
      [33.4, 17, 2],
    ]) {
      s.line(27.6, 31, x, y, 0xb89a58, 2.2);
      s.line(27.6, 31, x, y, 0xe0cc88, 1.2);
      for (let k = 0; k < n; k++) {
        const t = 0.3 + 0.12 * k;
        s.set(27.6 + (x - 27.6) * t, 31 + (y - 31) * t, 0x4a3a1a);
      }
    }
    s.rect(25.8, 27.6, 3.6, 1.6, 0x8a2a2a);
  } else if (cfg.prop === "bow") {
    // Bằng Thất: cung gỗ cong dựng bên phải, dây cung trắng mảnh, đầu mút bọc vàng
    s.line(30, 4, 26.6, 19, 0x5a3a1a, 1.8);
    s.line(26.6, 19, 30, 35, 0x5a3a1a, 1.8);
    s.line(30, 4, 30, 35, 0xe8e0c8, 0.7);
    s.set(30, 3, 0xd8a838);
    s.set(30, 36, 0xd8a838);
    s.rect(25.4, 17, 2.6, 4, 0xd8a838);
  } else if (cfg.prop === "oar") {
    // Lão Đò: chèo dài chống xuống đất, bản chèo dẹt ở đầu dưới, quấn dây thừng ở chỗ cầm
    s.line(29, 3, 29, 33, 0x6a4a2a, 2.2);
    s.rect(27, 28, 4, 8, 0x8a6a3a);
    s.rect(28, 29, 1.4, 6, 0xb89a68);
    for (const y of [14, 17]) s.rect(27.8, y, 2.4, 1.2, 0xc8b078);
  } else if (cfg.prop === "beads") {
    // Minh Độ: chuỗi hạt gỗ vòng quanh cổ rủ trước ngực, hạt lớn cuối chuỗi; tay chắp
    for (let i = 0; i <= 8; i++) {
      const a = (Math.PI * i) / 8;
      s.circle(
        18 - Math.cos(a) * 5.6,
        16.4 + Math.sin(a) * 6.4,
        1.1,
        i === 4 ? 0x3a2410 : 0x7a4a24,
      );
    }
    s.circle(18, 23.8, 1.6, 0xe8c25a);
    s.ellipse(18, 27, 3.2, 2.2, 0xf2d7b6);
  } else if (cfg.prop === "fishrod") {
    // Lý Triều Sinh: cần câu tre cong vút lên bên phải, dây rủ và lưỡi câu; giỏ cá đan bên hông trái
    s.line(24, 26, 29, 12, 0x8a6a3a, 1.4);
    s.line(29, 12, 33, 3, 0x8a6a3a, 1);
    s.line(33, 3, 34, 14, 0xe0e8ec, 0.7);
    s.set(34, 15, 0xc8d4dc);
    s.rect(3, 28, 7, 6, 0x8a6a3a);
    s.rect(4, 29, 5, 4, 0xb89a58);
    s.line(4, 31, 9, 31, 0x8a6a3a, 0.8);
    s.tri(5, 28, 8, 28, 6.4, 25.6, 0x9fc8d8);
  } else if (cfg.prop === "shovel") {
    // Hồ Tam Chỉ: xẻng ngắn cán gỗ, lưỡi sắt mòn; túi vải đeo bên hông
    s.line(28, 12, 28, 31, 0x5c3d24, 2);
    s.rect(25.4, 5, 5.2, 8, 0x8a9098);
    s.rect(26.4, 6, 3.2, 5, 0xb4bcc4);
    s.tri(25.4, 13, 30.6, 13, 28, 17, 0x8a9098);
    s.ellipse(8, 30, 4, 4.4, 0x6a5a3a);
    s.rect(6, 26, 4, 2, 0x4a3a22);
  } else if (cfg.prop === "stele") {
    // Thạch Thủ: ôm tấm bia đá nhỏ trước ngực: mặt xám có hàng chữ khắc (vạch ngắn, không phải chữ), mép sứt
    s.rect(21.6, 17, 11, 17, 0x4a4a52);
    s.rect(22.6, 18, 9, 15, 0x9a9aa4);
    s.tri(22.6, 18, 25, 18, 22.6, 20.4, 0x4a4a52);
    for (const y of [21, 24, 27, 30]) s.line(24, y, 30, y + (y % 2 === 0 ? 0 : 0.6), 0x5a5a64, 1);
    s.rect(20, 25, 2.4, 3, 0xa8a090);
    s.rect(31, 25, 2.4, 3, 0xa8a090);
  } else if (cfg.prop === "seaHammer") {
    // Thợ rèn Bến Vong Xuyên: búa rèn đầu sừng giao pha lê (xanh nhạt, gờ trắng), cán dày quấn gân giao, tia lửa ma xanh; lưới cá rách vắt vai trái
    s.line(28, 15, 28, 34, 0x5c3d24, 2.6);
    for (const y of [21, 27]) s.rect(26.8, y, 2.4, 1.4, 0x8fc0d8);
    s.rect(21.5, 8, 13, 7, 0x2f5f95);
    s.rect(22.4, 8.8, 11.2, 5.4, 0xcfe6f2);
    s.rect(22.4, 8.8, 11.2, 1.6, 0xffffff);
    s.tri(21.5, 8, 21.5, 15, 18.6, 11.5, 0x2f5f95); // mũi sừng bên trái đầu búa
    s.tri(22.2, 9, 22.2, 14, 19.8, 11.5, 0xcfe6f2);
    s.rect(21.5, 14, 13, 1.2, 0x1d3f6a);
    s.set(19, 6, 0x9ff0ff);
    s.set(35, 6, 0x6fe0ff);
    s.set(18, 9, 0x6fe0ff);
    s.set(34, 4, 0x9ff0ff);
    // lưới cá vắt vai trái: các đường chéo mảnh + hai phao nhỏ
    s.line(9.4, 18, 4.6, 30, 0xb8dcea, 0.8, 190);
    s.line(11.6, 19, 7, 31, 0xb8dcea, 0.8, 190);
    for (const y of [22, 27]) s.line(6.2, y, 11.4, y + 0.6, 0xb8dcea, 0.8, 170);
    s.circle(5.2, 31, 1, 0xd8f0f8);
    s.circle(7.6, 32, 1, 0xd8f0f8);
  } else if (cfg.prop === "spear") {
    // Trạm úy cầm giáo dài: cán gỗ, đầu giáo kim loại nhọn — vũ khí trấn thủ cửa ải
    s.line(30, 3, 30, 36, 0x6e5a3a, 2);
    s.tri(30, 1, 27, 9, 33, 9, 0xc8d4dc);
    s.set(30, 2, 0xf0f6fa);
  } else if (cfg.prop === "halberd") {
    // Đô úy cầm kích: cán gỗ dài, mũi nhọn, lưỡi liềm lệch bên phải và tua đỏ buộc dưới lưỡi (bóng khác giáo thẳng của quan úy)
    s.line(30, 3, 30, 36, 0x6e5a3a, 2);
    s.tri(30, 0.4, 28.2, 6.4, 31.8, 6.4, 0xc8d4dc);
    s.tri(31, 6.4, 35.4, 5.6, 33.6, 12.4, 0xaab4bc);
    s.tri(31, 7.6, 34, 7, 32.8, 11, 0xe8eef2);
    s.tri(29.6, 10.4, 28, 18, 31, 15, 0xc03030);
  } else if (cfg.prop === "brokenBlade") {
    // Thợ rèn chiến trường: thanh kiếm gãy kê ngang trên đe nhỏ bên phải, tay hộ đồng, đầu gãy lởm chởm nung đỏ, tia lửa bay lên
    s.rect(21, 31, 12, 2.4, 0x3a3a42);
    s.rect(24, 33.4, 6, 3, 0x2a2a30);
    s.tri(33, 31, 35.8, 31, 33, 33.2, 0x3a3a42);
    s.rect(21.4, 28.2, 9, 2.6, 0xc8d0d8);
    s.rect(21.4, 28.2, 9, 0.8, 0xeef2f6);
    s.rect(19.8, 27.2, 1.8, 4.6, 0x8a7a4a);
    s.tri(30.4, 28.2, 34.2, 30.8, 30.4, 30.8, 0xff6a2a);
    s.tri(30.4, 28.2, 32.8, 28.2, 30.4, 29.4, 0xffd36b);
    s.set(31, 25.6, 0xffd36b);
    s.set(33.4, 26.6, 0xff8a3a);
    s.set(29.4, 26, 0xffd36b);
  }

  if (cfg.backdrop === "aura") {
    // hồn chưa tan: vạt áo và chân mờ dần thành khói (giảm độ đục từ hàng 29 xuống chân, xoá cả bóng đất)
    for (let y = 29; y < s.h; y++) {
      const k = Math.max(0.1, 1 - (y - 28) / 11);
      for (let x = 0; x < s.w; x++) {
        const i = s.idx(x, y);
        s.data[i + 3] = Math.round(s.data[i + 3] * k);
      }
    }
  }

  return s;
}

// ---------------- 5. Đóng gói toàn bộ vào atlas.png + atlas.json ----------------

function buildAtlas() {
  const entries = [];
  const push = (name, surf) => entries.push({ name, surf });
  /**
   * Khung BÍ DANH: `name` dùng CHÍNH khung của `target` (đã `push` trước đó) trong atlas.json, không thêm điểm ảnh nào (atlas có trần cao 2048 px, M5 mục 8).
   * Dùng cho hình DỰ PHÒNG của loài có tranh riêng ở gói atlas quái (khối `monAliasSuffixes` bên dưới: chưa tải gói thì mượn khung loài cùng họ) và cho NPC một người đứng ở hai bản đồ (`lao_do_ben_cuoi`).
   */
  const pushAlias = (name, target) => entries.push({ name, alias: target });

  const personas = [
    { key: "me", robe: 0xf0ece1, trim: 0x2b6e8f, hair: 0x1f1a17 },
    { key: "other", robe: 0x566c85, trim: 0xc9a24a, hair: 0x1f1a17 },
    { key: "robe-tho_nhung_bao", robe: 0xf4efe2, trim: 0x4ba368, hair: 0x1f1a17 },
    { key: "robe-hac_ho_bao", robe: 0x352c24, trim: 0xe8a838, hair: 0x1f1a17 },
    { key: "robe-xich_lan_bao", robe: 0x9e2420, trim: 0xffd34d, hair: 0x1f1a17 },
  ];
  const dirs = ["down", "up", "left", "right"];

  for (const p of personas) {
    const baseIdle = drawCultivatorFrame(p.robe, p.trim, p.hair, "down", "idle", 0);
    push(p.key, baseIdle);
    for (let f = 0; f < 4; f++)
      push(`${p.key}-die-${f}`, drawCultivatorPose(p.robe, p.trim, p.hair, "down", `die-${f}`));
    for (const d of dirs) {
      push(`${p.key}-hurt-${d}`, drawCultivatorPose(p.robe, p.trim, p.hair, d, "hurt"));
      push(`${p.key}-idle-${d}`, drawCultivatorFrame(p.robe, p.trim, p.hair, d, "idle", 0));
      for (let f = 0; f < 4; f++) {
        push(`${p.key}-walk-${d}-${f}`, drawCultivatorFrame(p.robe, p.trim, p.hair, d, "walk", f));
      }
      for (let f = 0; f < 3; f++) {
        push(
          `${p.key}-slash-${d}-${f}`,
          drawCultivatorFrame(p.robe, p.trim, p.hair, d, "slash", f),
        );
      }
    }
  }

  // Quái Kim Đan (M6 #407): suong_ho, thach_quy, doc_thiem, hac_giao; yeu_vuong (trùm bí cảnh) trước đây dùng ảnh dự phòng
  for (const mId of [
    "tho",
    "lang",
    "ho",
    "mang",
    "suong_ho",
    "thach_quy",
    "doc_thiem",
    "hac_giao",
    "yeu_vuong",
    // Quái Nguyên Anh của Hàn Vân Lĩnh (M7.5b #506): tranh có TRƯỚC loài trong `shared/` (A thêm loài + monsterCap sau; atlas.test.ts đòi mỗi loài có khung)
    "han_lang",
    "phong_nha",
    "cot_tuong",
    "doc_tuoc",
    "thien_han_vuong",
    // Trùm CẦM ĐƯỜNG nhỏ của Lạc Hà (CD5 #1065): rắn xanh riêng (trước đó tái dùng ảnh Xích Mãng đỏ làm ảnh tạm)
    "thanh_xa",
    // Sói Hóa Thần của Lang Hoang (D1 #1466 lát A1): MỘT hình sói (`drawWolf`, 48x44 như Hàn Lang), mỗi loài một bảng màu / bờm / dấu riêng
    // (trước đó tái dùng ảnh Hàn Lang làm ảnh tạm)
    "da_lang",
    "hac_phong_lang",
    "huyet_nguyet_lang",
    "xich_diem_lang",
    "thuong_nguyet_lang",
    "ngan_nguyet_lang",
  ]) {
    const f0 = drawMonsterFrameGame(mId, 0);
    const f1 = drawMonsterFrameGame(mId, 1);
    push(`mon-${mId}`, f0);
    push(`mon-${mId}-0`, f0);
    push(`mon-${mId}-1`, f1);
    for (const pose of MONSTER_POSES) push(`mon-${mId}-${pose}`, drawMonsterPose(mId, pose));
  }

  // Quái Hóa Thần của Lang Hoang / Uy Vân Kinh (D1 #1466): tranh RIÊNG nằm ở các gói atlas quái (`buildMonsterPacks`: `atlas:hoa_than`, `atlas:luyen_hu`, nạp lười). Khối BÍ DANH dưới đây GIỮ LÀM HÌNH MƯỢN khi chưa có gói
  // (chưa tải xong, mạng lỗi, APK): khung cùng tên trỏ tới khung có sẵn theo họ / cỡ, KHÔNG thêm điểm ảnh (tiền lệ Thanh Xà ở #1559 chép khung nên atlas phình); có gói thì client dùng khung riêng cùng tên
  // (`client/src/gfx/atlas-overlay.ts`). Thêm loài mới vào gói thì thêm vào `MONSTER_PACKS` (đây) + `kinds` của gói ở `atlas-overlay.ts` và GIỮ một dòng bí danh ở đây làm fallback (atlas.test canh đủ khung).
  const monAliasSuffixes = ["", "-0", "-1", ...MONSTER_POSES.map((pose) => `-${pose}`)];
  for (const [mId, target] of [
    ["lang_vuong", "han_lang"],
    ["thien_lang_vuong", "thien_han_vuong"],
    // Sáu quái Hóa Thần của Uy Vân Kinh (D1 #1466 lát A1 chương 6): atlas chính đã ~1872 / 2048 hàng nên KHÔNG thêm khung; mượn khung có sẵn theo vai / cỡ
    // khi chưa tải gói riêng: Gồng lao -> Cốt Tượng (người xương) / Sương Hồ (bóng đói), Dày -> Thạch Quy, đạn độc -> Độc Tước / Độc Thiềm, bắn đạn -> Phong Nha
    ["luyen_huyet_de_tu", "cot_tuong"],
    ["nga_quy", "suong_ho"],
    ["cuong_thi", "thach_quy"],
    ["huyet_mi", "doc_tuoc"],
    ["huyet_anh", "phong_nha"],
    ["huyet_sat_chan_truyen", "doc_thiem"],
    // Hai TRÙM Uy Vân Kinh (D1 lát E chương 6): Hộ Pháp (trùm chương, cỡ 88x80) mượn Thiên Hàn Vương, Hải Lão Ma (trùm nhỏ) mượn Hắc Giao (80x72, tối màu)
    ["huyet_ma_ho_phap", "thien_han_vuong"],
    ["huyet_hai_lao_ma", "hac_giao"],
    // Sáu quái Luyện Hư của Triều Khư (#1663 lát 7-A1): tranh RIÊNG ở `atlas:luyen_hu`; atlas chính KHÔNG thêm khung, chỉ giữ bí danh dự phòng (khi gói chưa tải) mượn khung có sẵn theo họ / vai / cỡ:
    // Giao non -> Thanh Xà (rắn xanh), bóng nước -> Sương Hồ, bắn đạn -> Phong Nha, xác -> Cốt Tượng, giao đòn nặng -> Hắc Giao, hộ vệ giáp dày -> Thạch Quy
    ["han_giao_au", "thanh_xa"],
    ["nich_hon", "suong_ho"],
    ["hai_u_linh", "phong_nha"],
    ["thuy_thi", "cot_tuong"],
    ["huyen_bang_giao", "hac_giao"],
    ["han_giao_ho_ve", "thach_quy"],
    // Ba TRÙM Giao của Triều Khư (#1663 lát 7-A2): Giao Hoàng (trùm chương, cỡ 88x80) mượn Thiên Hàn Vương, hai trùm nhỏ mượn Hắc Giao (80x72); tách nhau và tách Huyền Băng Giao bằng màu fx (`combat-fx.ts`)
    ["giao_hoang", "thien_han_vuong"],
    ["long_huyet_giao_vuong", "hac_giao"],
    ["tram_uyen_lao_giao", "hac_giao"],
    // Quái + trùm Hạt tộc của U Hồn Điện (#1663 lát 8-A): tranh RIÊNG ở `atlas:hop_the`; atlas chính chỉ giữ bí danh dự phòng (khi gói chưa tải) mượn khung có sẵn theo họ / vai / cỡ: bọ cạp -> Độc Tước / Độc Thiềm, giáp dày -> Thạch Quy / Cốt Tượng, trùm -> Thiên Hàn Vương / Hắc Giao
    ["sa_hat", "doc_thiem"],
    ["me_hat_ve", "han_lang"],
    ["thiet_giap_hat", "thach_quy"],
    ["huyet_vi_hat", "doc_tuoc"],
    ["cuu_tiet_hat", "cot_tuong"],
    ["thien_doc_hat", "doc_tuoc"],
    ["tu_sa_hat_vuong", "hac_giao"],
    // Sáu quái Đại Thừa của Kiếm Trạch (#1703 lát 9-A1): tranh RIÊNG ở `atlas:dai_thua`; atlas chính KHÔNG thêm khung, chỉ giữ bí danh dự phòng (khi gói chưa tải) mượn khung có sẵn theo họ / vai / cỡ:
    // lính ma -> Ngạ Quỷ, khôi binh -> Hàn Lang (gồng lao), kiếm linh bắn đạn -> Phong Nha, giáp dày -> Thạch Quy, tướng đòn nặng -> Cương Thi, khôi lỗi canh ải -> Cốt Tượng
    ["am_binh", "nga_quy"],
    ["co_chien_khoi_binh", "han_lang"],
    ["kiem_linh", "phong_nha"],
    ["thiet_giap_am_binh", "thach_quy"],
    ["am_tuong", "cuong_thi"],
    ["co_chien_khoi_loi", "cot_tuong"],
    // Sáu quái Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-A1): tranh RIÊNG ở `atlas:do_kiep`; atlas chính KHÔNG thêm khung, chỉ giữ bí danh dự phòng (khi gói chưa tải) mượn khung có sẵn theo họ / vai (tàn ảnh = khung quái cũ nhuộm xám băng):
    // tàn ảnh lính ma -> Ngạ Quỷ, tàn ảnh Giao -> Hàn Giao Ấu, tàn ảnh sói bắn đạn -> Hắc Phong Lang, hào quang bắn đạn -> Phong Nha, xích canh lối (dày) -> Thạch Quy, tàn ảnh Hạt đòn nặng -> Huyết Vĩ Hạt
    ["tan_anh_am_binh", "nga_quy"],
    ["tan_anh_giao", "han_giao_au"],
    ["tan_anh_lang", "hac_phong_lang"],
    ["hao_quang_linh", "phong_nha"],
    ["xich_anh_thu", "thach_quy"],
    ["tan_anh_hat", "huyet_vi_hat"],
    // Ba trùm Thiên Môn Hạ (#1703 lát 10-A2): tranh RIÊNG ở `atlas:do_kiep`; bí danh dự phòng (khi gói chưa tải) mượn khung GỐC có sẵn (không nối chuỗi): Tàn hồn Yêu Hoàng (bóng khổng lồ giữa hào quang, đứng yên) -> Thiên Hàn Vương,
    // Hổ Hoàng Tàn Hồn -> Hắc Hổ, Tàn Bằng Lão Tổ (chim lớn một cánh gãy) -> Phong Nha
    ["tan_hon_yeu_hoang", "thien_han_vuong"],
    ["ho_hoang_tan_hon", "ho"],
    ["tan_bang_lao_to", "phong_nha"],
    // Bốn trùm Kiếm Trạch (#1703 lát 9-A2): tranh RIÊNG ở `atlas:dai_thua`; bí danh dự phòng (khi gói chưa tải) mượn khung GỐC có sẵn (không nối chuỗi): Ngũ Tổ Tàn Trận (trận tượng đồng, đứng yên) -> Thiên Hàn Vương, Vạn Kiếm Oán Hồn (bóng người cao ba trượng) -> Hắc Giao,
    // Đoạn Thiên Chiến Hồn (tướng cầm cờ) -> Yêu Vương, Cổ Chiến Khôi Tướng (khôi lỗi đội trưởng) -> Cốt Tượng
    ["ngu_to_tan_tran", "thien_han_vuong"],
    ["van_kiem_oan_hon", "hac_giao"],
    ["doan_thien_chien_hon", "yeu_vuong"],
    ["co_chien_khoi_tuong", "cot_tuong"],
    ["hat_hoang_thu_lang", "thien_han_vuong"],
    // Hàn Giao Lĩnh (#3478): tranh RIÊNG ở `atlas:han_giao` / `atlas:han_giao_trum`, bí danh theo vai / cỡ
    ["han_son_quy", "suong_ho"],
    ["co_an_linh", "phong_nha"],
    ["tran_mon_thach_tuong", "thach_quy"],
    ["boi_son_quy", "thach_quy"],
    ["liet_khong_ung", "phong_nha"],
    ["tieu_han_giao", "thanh_xa"],
    ["thanh_lan_giao", "hac_giao"],
    ["ngu_nhan_thong_linh", "yeu_vuong"],
    ["tran_uyen_giao", "hac_giao"],
    ["hai_ca_ngu_co", "yeu_vuong"],
    ["phuc_hai_giao", "hac_giao"],
    ["giao_thu_mo", "thien_han_vuong"],
    // Mê Hạt Hoang (#3746): tranh RIÊNG ở `atlas:me_hat`
    ["doc_giac_trung", "doc_thiem"],
    ["xuong_rong_tinh", "cot_tuong"],
    ["quy_dien_chu", "doc_thiem"],
    ["sa_giac_xa", "thanh_xa"],
    ["hu_cot_thuu", "doc_tuoc"],
  ])
    for (const suffix of monAliasSuffixes)
      pushAlias(`mon-${mId}${suffix}`, `mon-${target}${suffix}`);

  for (const npcId of [
    "truong_tran",
    "duoc_su",
    "tho_ren",
    "cao_thi",
    "lai_buon",
    "thu_mon",
    "tram_truong",
    "lai_buon_suong",
    "tho_ren_suong",
    "tram_truong_han",
    "lai_buon_han",
    "tho_ren_han",
    "tho_ren_tuyet_dao",
    "quan_uy_tuyet_dao",
    "lai_buon_tuyet_dao",
    "do_thap_tam_nuong",
    "doan_moc_thu",
    "lac_thanh_son",
    "do_uy_uy_van",
    "dam_ba",
    "co_tan",
    "dao_co_do_tin",
    "phong_chu",
    "tho_ren_uy_van",
    "tho_ren_ben_vong_xuyen",
    "tho_ren_vong_quan",
    "tho_ren_tieu_phong_quan",
    "quan_thu_tieu_phong",
    "kiem_nhan_gia",
    "sa_di_giu_bia",
    "doi_truong_tuan_tieu_phong",
    "tho_ren_ben_cuoi",
    "ninh_tam_sinh",
    "phong_chu_tam_thien",
    "nguoi_dem_nam",
    "lao_do",
    "minh_do",
    "ong_chai_trieu_khu",
    "quy_tram",
    "nguoi_giu_den_ben",
    "quan_uy_vong_quan",
    "bang_that",
    "tho_mo_ho_tam_chi",
    "lai_buon_vong_quan",
    "thu_bia_hat",
    "lao_dan",
    "tran_uy",
    "lao_phu",
    // Hai ẩn giả kỳ ngộ (#2037 lát 1, mục 83): ẩn giả Đỗ Tang (vách đá Vân Mộng) + ẩn giả Dạ Giang (bến hồ Lạc Hà)
    "an_gia_van_mong",
    "an_gia_ho_dan",
    // Hai ẩn giả kỳ ngộ (#2037 lát 2, mục 83): lão canh biên Sương Canh (Lang Hoang) + lão mang tro Tro Viễn (Bến Vong Xuyên)
    "an_gia_suong_canh",
    "an_gia_binh_tro",
    // Hai ẩn giả kỳ ngộ (#2037 lát 3, mục 83): ẩn giả Thành Xa (thành ảo giữa trưa) + ẩn giả Tầm Thủy (ốc đảo biết đi), Vọng Quan
    "an_gia_thanh_xa",
    "an_gia_tam_thuy",
    // Ẩn giả kỳ ngộ Hồ Lâm Hải (#2106 lát 4): Tịch Yên bên hồ lặng Mị Ảnh Trạm, dạy nhìn xuyên mị ảnh (tiếng gọi trong rừng mị)
    "an_gia_tich_yen",
    // Hai NPC Mị Ảnh Trạm (#2106 lát 1): Cung Vọng Nguyệt (trạm trưởng) + Bà Diệp (chủ quán trà), Hồ Lâm Hải
    "tram_truong_mi_anh",
    "ba_tra_mi_anh",
    // Hai NPC Hương Hỏa Trạm (Ma Xà Hoang, #2036 lô 2): Trầm Thạch (trạm trưởng) + Chu Bảo (giữ miếu)
    "huong_hoa_tram_truong",
    "huong_hoa_mi_dien",
    // Hai NPC Thính Kinh Trạm (#2499)
    "thinh_kinh_tram_truong",
    "thinh_kinh_chep_kinh",
    // Hai NPC Thệ Ấn Trạm (#2514)
    "the_an_tram_truong",
    "the_an_giu_so",
    // Hai NPC Tranh Cường Trạm (#2496), Liệt Hổ Hoang
    "tram_truong_tranh_cuong",
    "tho_san_tranh_cuong",
    // Ba NPC từng MƯỢN khung của NPC khác (NPC-43 Lão Đò Bến Cuối, NPC-36 Diêu Không, NPC-33 Úy Trì Hàn): có hình tự làm riêng đã duyệt nên có khung riêng, không còn alias
    "lao_do_ben_cuoi",
    "vo_nhai",
    "uy_tri_han",
  ]) {
    // 28 NPC có bản TỰ LÀM đã được người dùng duyệt (`DUYET_DO_HOA.json`: NPC-01..15 = T ngày 14/12/2026, NPC-16..28 = T ngày 25/12/2026) dùng bản tự làm; từ 25/12 19:12 (mục 106.1) người dùng tick TẤT CẢ NPC-29..67 (`NPC_CHO_DUYET`, tên bảng giữ nguyên cho test / thẻ duyệt) nên 39 NPC mới cũng dùng bản tự làm; NPC còn lại giữ nét cũ
    push(
      `npc-${npcId}`,
      NPC_TU_LAM[npcId] || NPC_CHO_DUYET[npcId] ? drawNpcSpriteTuLam(npcId) : drawNpcSprite(npcId),
    );
  }
  // Hai NPC ngoại trang (NT-01, NT-02 = T, 25/12/2026): tranh vào trước, dữ liệu NPC nối sau (#2003)
  for (const npcId of Object.keys(NPC_NGOAI_TRANG)) push(`npc-${npcId}`, drawNpcSpriteTuLam(npcId));
  // Lão Đò Bến Cuối, Thủ Môn Vô Nhai (Diêu Không), Úy Trì Hàn: từng mượn khung của NPC khác; từ mục 106.1 có hình tự làm riêng (NPC-43 / 36 / 33) nên có khung riêng ở danh sách trên.
  // Sứ giả Kim Cương Tự Huệ Nghiêm (#2036 lô ii): trưởng lão tuần biên hộ Ma Xà Hoang, KHÔNG vẽ mới (E không làm đồ hoạ; Dev I vẽ riêng sau) — mượn khung quan uy `quan_uy_vong_quan` (cùng vai "trưởng lão tuần biên" như uy_tri_han; Dev I có thể tách khung riêng sau)
  pushAlias("npc-hue_nghiem", "npc-quan_uy_vong_quan");
  // Sứ giả Thanh Vân Kiếm Tông Tô Kiếm Thanh (#3132 PR1): đệ tử kiếm tông chính đạo hệ kim được đại tông sai tới Hàn Vân xem biên sự, KHÔNG vẽ mới (E không làm đồ hoạ; Dev I vẽ riêng sau) — mượn khung kiếm nhân giả `kiem_nhan_gia` (cùng vai "thầy kiếm thử tài"; Dev I có thể tách khung riêng sau)
  pushAlias("npc-to_kiem_thanh", "npc-kiem_nhan_gia");
  // Kiếm khách Yến Bắc Quy (#3132 PR2): thanh niên tuấn tú phe quạt hệ hỏa của Ngân Hạc Kiếm Tông, KHÔNG vẽ mới (E không làm đồ hoạ; Dev I vẽ riêng sau — nên tách khung phe quạt riêng) — mượn khung kiếm nhân giả `kiem_nhan_gia` (cùng vai kiếm khách); Dev I có thể tách khung riêng sau
  pushAlias("npc-yen_bac_quy", "npc-kiem_nhan_gia");

  const itemIds = [
    "hoi_huyet_dan",
    "hoi_linh_dan",
    "tu_khi_dan",
    "long_tho",
    "nanh_soi",
    "da_ho",
    "vay_mang",
    "lang_nha_kiem",
    "tho_nhung_bao",
    "lang_nha_phu",
    "hac_ho_kiem",
    "hac_ho_bao",
    "ho_hon_phu",
    "xich_mang_kiem",
    "xich_lan_bao",
    "mang_dam_phu",
    // Kim Đan (M6, #407): nguyên liệu, đan cấp 2, ba bộ trang bị
    "suong_mao",
    "quy_giap",
    "doc_nang",
    "giao_lan",
    "dai_hoi_huyet_dan",
    "dai_hoi_linh_dan",
    "suong_vu_kiem",
    "suong_ho_bao",
    "ho_tam_phu",
    "huyen_quy_kiem",
    "quy_giap_bao",
    "quy_tuc_phu",
    "hac_giao_kiem",
    "giao_lan_bao",
    "giao_long_phu",
    // Đồ ba ô riêng của chủ (M7.4): hài, ngọc bội, pháp bảo
    ...Object.keys(BOOTS),
    ...Object.keys(JADES),
    ...Object.keys(TREASURE_ICONS),
    // Kinh quyển 12 chiêu (M7.4)
    ...Object.keys(BOOKS),
    // Hàn Vân Lĩnh (M7.5b / M7.5c, #506): 5 nguyên liệu, 3 món bộ IV vẽ theo bảng SWORDS / ROBES / TALISMANS, 2 đan cấp 3; hài và ngọc bội đã vào BOOTS / JADES ở trên.
    // Hình có TRƯỚC vật phẩm trong `shared/` (id chưa có trong ITEMS thì vô hại; A thêm dữ liệu sau)
    "han_lang_mao",
    "phong_nha_vu",
    "tuong_cot",
    "doc_tuoc_nang",
    "thien_han_chau",
    "han_vu_kiem",
    "han_lang_bao",
    "phong_nha_phu",
    // Hóa Thần của Lang Hoang (D1 #1466 lát A2): nguyên liệu + 3 món bộ V; sáu món (Kiếm Nanh Trăng, Bào Huyết Nguyệt, Phù Hồn Thiên Lang, Huyết Ảnh Ngoa, Cốt Lang Vương, Nanh Nguyệt) B đã vẽ RIÊNG ngày 29/11 (`icon-hoa-than-sprites.test.ts`); nhãn `ẢNH TẠM` còn lại ở từng nhánh vẽ là ghi chú của tác giả đầu, đo 02/12 không icon nào mượn hình (`RA_SOAT_TAI_SAN.md` mục 6.4)
    "bi_lang_hoang",
    "nanh_nguyet",
    "cot_lang_vuong",
    "hon_tinh_thien_lang",
    "manh_ao_liet_duong",
    "manh_so_tran",
    // Hóa Thần của Uy Vân Kinh (D1 lát D2): 2 nguyên liệu (hài và ngọc bội vẽ theo bảng BOOTS / JADES ở trên)
    "huyet_anh_tinh",
    "tuy_phi_cuong",
    // Luyện Hư của Triều Khư (#1663 lát 7-B1): 5 nguyên liệu + kiếm / bào / phù bộ VI (hài và ngọc bội vẽ theo bảng BOOTS / JADES ở trên)
    "gan_giao_han",
    "lan_giao_long",
    "giac_giao_long",
    "cot_long_huyet",
    "xac_tram_ho",
    "kiem_giac_giao",
    "bao_lan_giao",
    "phu_cot_long",
    // Hợp Thể của U Hồn Điện (#1663 lát 8-B1): 5 nguyên liệu + kiếm / bào / phù bộ VII (hài và ngọc bội vẽ theo bảng BOOTS / JADES ở trên)
    "nang_doc_hat",
    "gai_doc_hat_vuong",
    "duoi_cuu_tiet",
    "tuy_tu_sa",
    "kim_vi_cat",
    // Nguyên liệu riêng của Hồ tộc ở Hồ Lâm Hải (#2103 lát Hồ-A3): bốn món (da_ho_lam_hai / mat_ho / chau_mi_ho / van_tuong_ho_dien), icon tạm bằng mã ở nhánh drawItemIcon
    "da_ho_lam_hai",
    "mat_ho",
    "chau_mi_ho",
    "van_tuong_ho_dien",
    // Nguyên liệu riêng của Xà tộc ở Ma Xà Hoang (#2104 lát Xà-A3): bốn món (xa_thue / xa_dam / linh_xa_chau / xa_quan_nghich_lan), icon tạm bằng mã ở nhánh drawItemIcon
    "xa_thue",
    "xa_dam",
    "linh_xa_chau",
    "xa_quan_nghich_lan",
    // Nguyên liệu riêng của Hổ tộc ở Liệt Hổ Hoang (#2439 lát Hổ-A3): ba món, icon tạm bằng mã ở nhánh drawItemIcon
    "ho_bi",
    "ho_nha",
    "ho_cot",
    // Nguyên liệu Viên tộc (#2472 lát Viên-A3): icon tạm bằng mã
    "vien_mao",
    "vien_tam_huyet",
    "xuyen_bich_giac",
    // Nguyên liệu Hùng tộc (#2526 lát Hùng-A3): icon tạm bằng mã
    "hung_bi",
    "hung_dam",
    "hung_chuong",
    "thai_nhac_dam",
    // Đại Thừa của Kiếm Trạch (#1703 lát 9-B1): 5 nguyên liệu + kiếm / bào / phù bộ VIII (hài và ngọc bội vẽ theo bảng BOOTS / JADES)
    "tan_kiem_y",
    "co_khoi_tan_giap",
    "co_khoi_hach",
    "hon_nguyen_kim_tuy",
    "am_binh_lenh",
    "kiem_tan_y",
    "bao_khoi_giap",
    "phu_khoi_hach",
    // Độ Kiếp của Thiên Môn Hạ (#1703 lát 10-B): 5 nguyên liệu + kiếm / bào / phù bộ IX (hài và ngọc bội vẽ theo bảng BOOTS / JADE)
    "tan_anh_phach",
    "khoen_xich_phong_an",
    "manh_hao_quang",
    "con_bang_tan_vu",
    "bach_ho_sat_cot",
    "kiem_pha_an",
    "bao_hao_quang",
    "phu_phong_an",
    // Vật phẩm cốt truyện chương 7-8 (#1663 lát 7-C / 8-C, B vẽ trước; CHƯA có trong `items.ts`: A thêm ở giai đoạn 2 bằng ĐÚNG hai id này)
    "manh_bia_vuc_sau",
    "manh_bia_chan_cua",
    // Vật phẩm cốt truyện chương 9 (#1703 lát 9-C, ảnh TẠM của A, B vẽ lại nếu muốn)
    "manh_tan_bia_kiem_trach",
    // Vật phẩm cốt truyện chương 10 (#1703 lát 10-C, ảnh TẠM của A, B vẽ lại nếu muốn)
    "manh_xich_phong_an",
    "la_kho_hinh_cua",
    // Vật phẩm kỷ niệm ba lựa chọn cuối (#1703 lát 10-E; A thêm dữ liệu ở #1750, B vẽ icon riêng ở nhánh `an_*` phía trên)
    "an_phong_tiep",
    "an_mo_ra",
    "an_dung_nhin",
    "kiem_hat_vi",
    "bao_sa_giap",
    "kim_sa_phu",
    "kiem_nanh_nguyet",
    "bao_huyet_nguyet",
    "phu_hon_thien_lang",
    "thuong_hoi_huyet_dan",
    "thuong_hoi_linh_dan",
    // Lò Đan đợt 1 (#2026 lát 1): bốn đan hồi lấp khe Trúc Cơ, giữa đan cấp 1 và cấp 2
    "hoan_hon_dan",
    "tai_tao_dan",
    "tu_linh_dan",
    "nap_linh_dan",
    // Lò Đan đợt 2 (#2026 PR 2): ba đan bạo phát gắn empower (buff sát thương chiêu), LK -> TC
    "trang_dam_dan",
    "bao_huyet_dan",
    "loi_am_dan",
    // Nghề nhỏ lát 1 (#763): ba đan hộ đạo theo bậc cảnh giới
    "dot_pha_dan",
    "kinh_chi_dan",
    "duong_anh_dan",
    // Nghề nhỏ lát 2 (#817): chín phù (tám phù tăng sát thương cùng hệ + Tốc Phong Phù giảm hồi chiêu)
    "phu_hoa_dan",
    "phu_hoa_cuonghuyet",
    "phu_kim_phicham",
    "phu_kim_toagia",
    "phu_hoa_lieutiem",
    "phu_loi_loino",
    "phu_hoa_tammoi",
    "phu_moc_kimlan",
    "phu_tho_tocphong",
    // Phù đợt 2 (#2027): năm hệ còn thiếu (thủy / băng / thổ / phong / âm) bậc LK -> TC; bản tự làm ở `DAN_PHU_3_TU_LAM` (VP-250..254), người dùng duyệt 21/12
    "phu_thuy_thanhuyen",
    "phu_bang_huyenbang",
    "phu_tho_nhambich",
    "phu_phong_thanhphong",
    "phu_am_uhon",
    // Phù đợt 3 (#2027): ba hệ thủy / băng / âm bậc Kim Đan -> Nguyên Anh; bản tự làm ở `DAN_PHU_3_TU_LAM` (VP-255..257), người dùng duyệt 21/12
    "phu_thuy_thanhlien",
    "phu_bang_tuyetvuc",
    "phu_am_doansinh",
    // Linh dược Động phủ (#3560): bốn nguyên liệu, vẽ ở `vat-pham-tu-lam/linh-duoc.mjs`
    ...Object.keys(ICON_LINH_DUOC),
    // Trứng linh thú (#3599): sáu vật phẩm, vẽ ở `vat-pham-tu-lam/trung-linh-thu.mjs`
    ...Object.keys(ICON_TRUNG),
    // Trận bàn (#3611): ba vật phẩm, hình lấy từ thẻ TP-04
    ...Object.keys(ICON_TRAN_BAN),
  ];
  // Người dùng đã DUYỆT toàn bộ icon tự làm (QUYET_DINH_M3 mục 81, 14/12/2026; `DUYET_DO_HOA.json` VP-001..236 = T): atlas + `items/` dùng bản tự làm.
  // `drawItemIconTuLam` trả bản cũ cho id chưa có trong `VAT_PHAM_TU_LAM`, nên icon mới thêm sau này vẫn hiện (bằng nét cũ) tới khi có bản tự làm.
  // Id có bản tự làm nhưng người dùng CHƯA tick (`VAT_PHAM_CHO_TICK`) cũng giữ nét cũ trong game.
  for (const id of itemIds) {
    const icon = VAT_PHAM_CHO_TICK.has(id) ? drawItemIcon(id) : drawItemIconTuLam(id);
    push(`item-${id}`, icon);
    fs.writeFileSync(path.join(ITEMS_DIR, `${id}.png`), icon.toPNG());
  }

  // kiếm khí TỰ LÀM đã được người dùng duyệt (QUYET_DINH_M3 mục 81, 14/12/2026: `DUYET_DO_HOA.json` KK-01 = T); cùng cỡ 48x16, cùng tông trắng / lam nhạt để game nhuộm theo vũ khí
  push("swordbeam", drawSwordBeamTuLam());
  push("dot", drawDot());

  // Sắp xếp shelf packing vào atlas rộng 1024 (trước 30/11/2026: 640), cao vừa đủ (làm tròn 16, trần 2048 theo ngân sách M5 mục 8). Đổi 640 -> 1024 giữ nguyên diện tích mà hạ chiều cao 1968 -> ~1232 px:
  // dư địa tới trần từ ~80 px lên ~816 px cho nội dung đợt 3 (icon + chân dung NPC); khung bí danh / gói quái không đổi.
  const { png, json } = packAtlas(entries, { W: 1024, MAX_H: 2048, image: "atlas.png" });
  fs.writeFileSync(path.join(OUT_DIR, "atlas.png"), png);
  fs.writeFileSync(path.join(OUT_DIR, "atlas.json"), json);
}

/**
 * Xếp (shelf packing) các khung vào MỘT atlas rộng `W`, cao vừa đủ (làm tròn 16, không vượt `MAX_H`) và trả PNG + JSON kiểu Phaser.
 * `entries`: `{ name, surf }` (khung thật) hoặc `{ name, alias }` (BÍ DANH: chép toạ độ khung `alias` ĐÃ xếp trước đó, không tốn điểm ảnh).
 */
/** Ô nhỏ nhất chứa mọi điểm có hình của `surf`. */
function oCoHinh(surf) {
  let [x0, y0, x1, y1] = [surf.w, surf.h, 0, 0];
  for (let y = 0; y < surf.h; y++)
    for (let x = 0; x < surf.w; x++) {
      if (surf.data[(y * surf.w + x) * 4 + 3] === 0) continue;
      [x0, y0] = [Math.min(x0, x), Math.min(y0, y)];
      [x1, y1] = [Math.max(x1, x + 1), Math.max(y1, y + 1)];
    }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** `catLe`: chỉ chép phần có hình của mỗi khung (`trimmed`); Phaser vẫn giữ cỡ sprite và điểm neo theo khung gốc. */
function packAtlas(entries, { W, MAX_H, image, catLe = false }) {
  const pad = 2;
  const frames = {};
  const placed = [];
  let cx = 2;
  let cy = 2;
  let rowH = 0;
  for (const { name, surf, alias } of entries) {
    if (alias !== undefined) {
      if (!frames[alias]) throw new Error(`Khung bí danh ${name}: chưa có khung đích ${alias}`);
      frames[name] = JSON.parse(JSON.stringify(frames[alias]));
      continue;
    }
    const o = catLe ? oCoHinh(surf) : { x: 0, y: 0, w: surf.w, h: surf.h };
    if (cx + o.w + pad > W) {
      cx = 2;
      cy += rowH + pad;
      rowH = 0;
    }
    placed.push({ surf, o, x: cx, y: cy });
    frames[name] = {
      frame: { x: cx, y: cy, w: o.w, h: o.h },
      rotated: false,
      trimmed: catLe,
      spriteSourceSize: { ...o },
      sourceSize: { w: surf.w, h: surf.h },
    };
    cx += o.w + pad;
    rowH = Math.max(rowH, o.h);
  }
  const H = Math.ceil((cy + rowH + pad) / 16) * 16;
  if (H > MAX_H) throw new Error(`Atlas ${image} cao ${H}px vượt trần ${MAX_H}px`);
  const atlas = new Surface(W, H);
  for (const { surf, o, x, y } of placed) {
    if (!catLe) {
      atlas.blit(surf, x, y);
      continue;
    }
    for (let r = 0; r < o.h; r++) {
      const tu = ((o.y + r) * surf.w + o.x) * 4;
      atlas.data.set(surf.data.subarray(tu, tu + o.w * 4), ((y + r) * W + x) * 4);
    }
  }
  const json =
    JSON.stringify(
      {
        frames,
        meta: {
          app: "client/scripts/gen-assets.mjs",
          version: "1.0",
          image,
          format: "RGBA8888",
          size: { w: W, h: H },
          scale: "1",
        },
      },
      null,
      2,
    ) + "\n";
  return { png: atlas.toPNG(), json };
}

/**
 * CÁC GÓI ATLAS QUÁI (gói tải theo nhu cầu `atlas:<tên>`, `client/public/packs/atlas-<tên>/`): quái vẽ RIÊNG của từng nhóm bản đồ, tách khỏi atlas chính (đã ~1872 / 2048 px cao,
 * A chốt 29/11/2026), MỖI CHƯƠNG MỘT GÓI để người chơi không tải hình của bản đồ chưa tới. Khung ĐẶT TÊN Y HỆT khung bí danh cùng loài ở atlas chính (`mon-<loài>`, `-0`, `-1`,
 * `-atk-0` ...): chưa tải gói thì client dùng khung bí danh (hình mượn), tải xong thì đổi sang khung này (`client/src/gfx/atlas-overlay.ts`, bảng `MONSTER_ATLAS_PACKS`: danh sách loài
 * ở đây PHẢI khớp `kinds` ở đó, test `atlas-hoa-than.test.ts` canh). Mỗi loài ĐỦ MƯỜI khung (`mon-<loài>` là bí danh của `-0`, không tốn điểm ảnh).
 * `atlas:hoa_than` = Lang Hoang + Uy Vân Kinh; `atlas:luyen_hu` = Triều Khư (chương 7; U Hồn Điện sẽ có gói thứ ba).
 * `ve` (tuỳ chọn): hàm vẽ khung riêng của gói `(loài, hậu tố khung) -> Surface`. `catLe`: bỏ lề trong suốt (gói không được gỡ nên mỗi hàng thừa đều cộng vào bộ nhớ hình của mọi bản đồ).
 */
const MONSTER_PACKS = [
  {
    dir: "atlas-hoa_than",
    monsters: [
      "lang_vuong",
      "thien_lang_vuong",
      "luyen_huyet_de_tu",
      "nga_quy",
      "cuong_thi",
      "huyet_mi",
      "huyet_anh",
      "huyet_sat_chan_truyen",
      "huyet_ma_ho_phap",
      "huyet_hai_lao_ma",
    ],
  },
  {
    // Triều Khư (chương 7, #1663 lát 7-A1 / 7-A2): ba loài Giao + ba hồn nước hệ âm + ba trùm Giao
    dir: "atlas-luyen_hu",
    monsters: [
      "han_giao_au",
      "huyen_bang_giao",
      "han_giao_ho_ve",
      "nich_hon",
      "thuy_thi",
      "hai_u_linh",
      // ba trùm Giao (#1663 lát 7-A2)
      "giao_hoang",
      "long_huyet_giao_vuong",
      "tram_uyen_lao_giao",
    ],
  },
  {
    // U Hồn Điện (chương 8, #1663 lát 8-A): sáu quái Hạt tộc + hai trùm Hạt (id CHỐT theo `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 4; cỡ khung theo bán kính A chốt: 14 / 15 / 22 / 16 / 22 / 16, trùm 32 / 36)
    dir: "atlas-hop_the",
    W: 1024, // hai trùm Hạt to: bề ngang 1024 để gói không vượt 1024 px cao
    monsters: Object.keys(HAT_TOC),
  },
  {
    // Kiếm Trạch (chương 9, #1703 lát 9-A1): sáu quái thường Đại Thừa (bốn trùm thêm ở lát 9-A2); thứ tự = thứ tự trong `game.ts`
    dir: "atlas-dai_thua",
    W: 1024, // bốn trùm to: bề ngang 1024 để gói không vượt 1024 px cao
    monsters: [
      "am_binh",
      "co_chien_khoi_binh",
      "kiem_linh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
      // bốn trùm Kiếm Trạch (#1703 lát 9-A2)
      "co_chien_khoi_tuong",
      "doan_thien_chien_hon",
      "van_kiem_oan_hon",
      "ngu_to_tan_tran",
    ],
  },
  {
    // Thiên Môn Hạ (chương 10, #1703 lát 10-A1): sáu quái thường Độ Kiếp (ba trùm thêm ở lát 10-A2); bốn tàn ảnh dựng từ khung quái nguồn nhuộm xám băng, Hào Quang Linh và Xích Ảnh Thủ vẽ gốc; thứ tự = `game.ts`
    dir: "atlas-do_kiep",
    W: 1024,
    monsters: [
      "tan_anh_am_binh",
      "tan_anh_giao",
      "tan_anh_lang",
      "hao_quang_linh",
      "xich_anh_thu",
      "tan_anh_hat",
      // ba trùm Thiên Môn Hạ (#1703 lát 10-A2)
      "tan_bang_lao_to",
      "ho_hoang_tan_hon",
      "tan_hon_yeu_hoang",
    ],
  },
  // Hàn Giao Lĩnh (#3478): khung lấy từ bản nhiều khung đã duyệt (`quai-khung/khung-tinh.mjs`); tách quái thường / trùm vì gộp lại chạm trần 1024 px cao
  { dir: "atlas-han_giao", W: 1024, monsters: HAN_GIAO_THUONG, ve: veKhungTinh, catLe: true },
  { dir: "atlas-han_giao_trum", W: 1024, monsters: HAN_GIAO_TRUM, ve: veKhungTinh, catLe: true },
  // Mê Hạt Hoang (#3746)
  { dir: "atlas-me_hat", W: 1024, monsters: ME_HAT_THUONG, ve: veKhungTinh, catLe: true },
  // Chỉ bậc Thấp (#3720): khung tĩnh của năm bản đồ yêu tộc thay hình mượn hổ / sói
  ...JSON.parse(
    fs.readFileSync(new URL("../src/gfx/mon-low-packs.json", import.meta.url), "utf8"),
  ).map((p) => ({ dir: `atlas-${p.name}`, monsters: p.kinds, ve: veKhungTinh, catLe: true })),
];

/** Khung tĩnh lấy từ bản nhiều khung, đổi sang `Surface` của tệp này. */
function veKhungTinh(id, hauTo) {
  const { w, h, data } = khungTinh(id, hauTo);
  return Object.assign(new Surface(w, h), { data });
}

function buildMonsterPacks() {
  const veGoc = (id, hauTo) =>
    MONSTER_POSES.includes(hauTo)
      ? drawMonsterPose(id, hauTo)
      : drawMonsterFrameGame(id, Number(hauTo));
  for (const { dir, monsters, W = 640, ve = veGoc, catLe } of MONSTER_PACKS) {
    const entries = [];
    for (const mId of monsters) {
      entries.push({ name: `mon-${mId}-0`, surf: ve(mId, "0") });
      entries.push({ name: `mon-${mId}`, alias: `mon-${mId}-0` });
      entries.push({ name: `mon-${mId}-1`, surf: ve(mId, "1") });
      for (const pose of MONSTER_POSES)
        entries.push({ name: `mon-${mId}-${pose}`, surf: ve(mId, pose) });
    }
    const { png, json } = packAtlas(entries, { W, MAX_H: 1024, image: "atlas.png", catLe });
    const outDir = fileURLToPath(new URL(`../public/packs/${dir}`, import.meta.url));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "atlas.png"), png);
    fs.writeFileSync(path.join(outDir, "atlas.json"), json);
  }
}

// Phương án TỰ LÀM cho trang duyệt (#1831, hợp đồng của A): mỗi mã một dải ngang `so_khung` khung cỡ thật, nền trong suốt, ở `docs/art/tu-lam/<mã>/T.png`,
// kèm dòng trong `manifest.json` (hợp đồng: `docs/art/tu-lam/README.md`; Q-02 / Q-03 đã có thẻ ở `duyet.json` nên không khai `doi_tuong` / `nhom`). `node client/scripts/gen-assets.mjs --tu-lam [thư mục]` (mặc định `docs/art/tu-lam`); mã khác đã có trong manifest được GIỮ.
/** Ngày VẼ của từng mã (ghi vào manifest; sửa hình thì đổi ngày của đúng mã đó). */
const TU_LAM_NGAY = {
  "Q-18": "2026-12-05",
  "Q-17": "2026-12-05",
  "Q-16": "2026-12-05",
  "Q-15": "2026-12-05",
  "Q-14": "2026-12-05",
  "Q-13": "2026-12-05",
  "T-04": "2026-12-05",
  "T-03": "2026-12-05",
  "T-02": "2026-12-05",
  "T-01": "2026-12-05",
  "Q-10": "2026-12-05",
  "Q-09": "2026-12-05",
  "Q-08": "2026-12-05",
  "Q-07": "2026-12-05",
  "Q-06": "2026-12-05",
  "Q-05": "2026-12-05",
  "Q-04": "2026-12-05",
  "Q-01": "2026-12-05",
  "Q-02": "2026-12-03",
  "Q-03": "2026-12-05",
  "NV-01": "2026-12-05",
  "NV-02": "2026-12-05",
  "NPC-01": "2026-12-05",
  "NPC-02": "2026-12-05",
  "NPC-03": "2026-12-05",
  "NPC-04": "2026-12-06",
  "NPC-05": "2026-12-05",
  "NPC-06": "2026-12-05",
  "NPC-07": "2026-12-05",
  "NPC-08": "2026-12-05",
  "NPC-09": "2026-12-05",
  "NPC-10": "2026-12-05",
  "NPC-11": "2026-12-05",
  "NPC-12": "2026-12-05",
  "NPC-13": "2026-12-05",
  "NPC-14": "2026-12-05",
  "NPC-15": "2026-12-05",
  "NPC-16": "2026-12-21",
  "NPC-17": "2026-12-21",
  "NPC-18": "2026-12-21",
  "NPC-19": "2026-12-21",
  "NPC-20": "2026-12-21",
  "NPC-21": "2026-12-25",
  "NPC-22": "2026-12-25",
  "NPC-23": "2026-12-25",
  "NPC-24": "2026-12-25",
  "NPC-25": "2026-12-25",
  "NPC-26": "2026-12-25",
  "NPC-27": "2026-12-25",
  "NPC-28": "2026-12-25",
};
/** Nhân vật người chơi tự làm ở trang duyệt: cùng hàm vẽ, cùng màu mẫu; `nu` bật các nét của dáng nữ. */
const NHAN_VAT_TU_LAM = [
  {
    ma: "NV-01",
    nu: false,
    chu_thich:
      "tu sĩ nam 32x40: áo có vai và vạt, ba tông, viền tối, mặt có mắt, tóc búi + trâm; dải 8 khung = đi xuống 4 + đi phải 4 (đủ bốn hướng, chém, nhuộm 12 áo: docs/screenshots/tu-lam)",
  },
  {
    ma: "NV-02",
    nu: true,
    chu_thich:
      "nữ tu chibi 32x40 BỐN hướng (cùng bộ khung với nam; thân đang dùng là 32x52 chỉ nhìn ngang): tóc dài buông, hoa cài + dải lụa hồng; dải 8 khung = đi xuống 4 + đi phải 4",
  },
];
const TU_LAM_GHI_CHU = {
  mang: {
    doi_tuong: "Xích Mãng",
    chu_thich:
      "trùm mãng xà đỏ 64x64 cuộn ba tầng sáng dần lên cao, vảy vàng kim, cổ vươn có yếm bụng chia đốt, mang bành có vòng vàng, hai sừng vàng, mắt hoàng kim con ngươi dọc, lưỡi chẻ; viền tối; hai nhịp",
  },
  hac_giao: {
    doi_tuong: "Hắc Giao",
    chu_thich:
      "trùm giao long đen biếc 80x72 cuộn ba tầng sáng dần, vảy + vây lưng ánh lam, yếm bụng chia đốt, hai sừng ngà chẻ nhánh, bờm lam, mắt lam sáng, nanh trắng, vuốt trước, râu bán trong; viền tối",
  },
  thien_han_vuong: {
    doi_tuong: "Thiên Hàn Vương",
    chu_thich:
      "trùm sư tử băng 88x80: thân lam thẫm, bốn chân cột vuốt băng, gai tinh thể dọc lưng, bờm toả tia, mão băng ba mũi, mắt lam sáng, hai nanh, râu băng, đuôi túm băng, hàn khí + sương; viền tối",
  },
  yeu_vuong: {
    doi_tuong: "Linh Hư Yêu Vương",
    chu_thich:
      "trùm yêu thú tím 72x72: lưng sáng gầm tối, vằn sẫm, bốn chân cột vuốt ngà, gai lưng, đuôi chóp gai, hai sừng ngà dài, mắt hoàng kim dưới mày cau, hai nanh, quầng + đốm ma khí; viền tối; hai nhịp",
  },
  doc_tuoc: {
    doi_tuong: "Độc Tước",
    chu_thich:
      "sẻ độc 36x36 lông lục thẫm: lưng sẫm bụng vàng nhạt, cánh xếp có vạch sáng + lông cánh vểnh, mào gáy, mỏ cam, mắt đỏ dưới mày tối, túi độc tím phập phồng ở cổ (quầng tím), giọt độc; viền tối",
  },
  cot_tuong: {
    doi_tuong: "Cốt Tượng",
    chu_thich:
      "voi xương 56x52: lồng sườn hở thấy khoang tối, gai đốt sống, xương chậu + bả vai nổi khối, chân cột có khớp gối, sọ có hốc mắt than hồng + hốc mũi, vòi từng đốt, hai ngà cong, tuyết phủ lưng; viền tối",
  },
  phong_nha: {
    doi_tuong: "Phong Nha",
    chu_thich:
      "chim săn lông thép bạc xám 44x44: ba lông cánh dựng như lưỡi dao có sống sáng, mào gáy nhọn, mỏ quặp + vuốt vàng kim, mắt vàng dưới mày tối, vệt gió sau cánh, viền tối; hai nhịp (cánh nhấp, chân đổi)",
  },
  han_lang: {
    doi_tuong: "Hàn Lang",
    chu_thich:
      "sói băng 48x44 lam nhạt: lưng sẫm bụng sáng, gai băng dọc sống lưng cao dần về gáy, mắt lam sáng dưới mày tối, bốn chân chếch lệch pha, sương lạnh dưới chân, viền tối; hai nhịp đi",
  },
  da_lang: {
    doi_tuong: "Dã Lang",
    chu_thich:
      "sói đồng cỏ 48x44 nâu xám: lưng sẫm bụng ngà, chỏm lông ngắn dọc sống lưng, mắt hổ phách dưới mày tối, bốn chân chếch lệch pha, bụi dưới chân, viền tối; hai nhịp đi",
  },
  hac_phong_lang: {
    doi_tuong: "Hắc Phong Lang",
    chu_thich:
      "sói gió 48x44 xám xanh thẫm: lưng sẫm bụng xám nhạt, bờm là các lưỡi gió trắng rạp về sau, mắt lam nhạt dưới mày tối, vệt gió sau đuôi, viền tối; hai nhịp đi",
  },
  huyet_nguyet_lang: {
    doi_tuong: "Huyết Nguyệt Lang",
    chu_thich:
      "sói huyết nguyệt 48x44 nâu đỏ sẫm: gai bờm đỏ đầu sáng, vệt trăng khuyết đỏ máu trên trán, mắt đỏ dưới mày tối, đốm máu dưới chân, viền tối; hai nhịp đi",
  },
  xich_diem_lang: {
    doi_tuong: "Xích Diễm Lang",
    chu_thich:
      "sói lửa 48x44 đỏ cam: lưng sẫm bụng vàng kem, bờm bốc lửa hai lớp (cam ngoài, vàng trong) lay theo nhịp, mắt vàng dưới mày tối, tàn lửa dưới chân, viền tối; hai nhịp đi",
  },
  thuong_nguyet_lang: {
    doi_tuong: "Thương Nguyệt Lang",
    chu_thich:
      "sói già lớn 48x44 lông ngả xanh ngọc: thân + đầu to hơn các loài khác, gai bờm bạc màu cao, vết sẹo chéo qua trán, mắt vàng nhạt dưới mày tối, đốm linh quang dưới chân, viền tối; hai nhịp đi",
  },
  ngan_nguyet_lang: {
    doi_tuong: "Ngân Nguyệt Lang",
    chu_thich:
      "sói ngân nguyệt 48x44 lông bạc: lưng sẫm bụng sáng, gai bờm trắng tinh, vệt trăng khuyết tím trên trán, mắt sáng dưới mày tối, đốm linh quang dưới chân, viền tối; hai nhịp đi",
  },
  doc_thiem: {
    doi_tuong: "Độc Thiềm",
    chu_thich:
      "cóc độc tím ngồi chồm hỗm, lưng sẫm đầy mụn độc xanh sáng, mắt lồi vàng con ngươi ngang, miệng rộng, bìu cổ xanh nhạt phồng theo nhịp, hơi độc mờ, viền tối; hai nhịp",
  },
  thach_quy: {
    doi_tuong: "Thạch Quy",
    chu_thich:
      "rùa đá mai vòm chia mảng, rêu phủ rủ theo khe, vành mai sáng, yếm vàng đất, chân trụ ngắn, mảng đá trên trán, mắt vàng đục, viền tối; hai nhịp đi",
  },
  suong_ho: {
    doi_tuong: "Sương Hồ",
    chu_thich:
      "hồ ly sương màu băng nhạt, thân thon, hai đuôi bông chóp sáng, tai lớn lòng hồng, mắt lục lam, đốm sương trên trán, làn sương quanh chân, viền tối; hai nhịp đi",
  },
  tho: {
    doi_tuong: "Linh Thố",
    chu_thich:
      "thỏ trắng ngà, tai dài lòng hồng, mắt hồng ngọc, đuôi bông, đốm linh quang trên trán, viền tối; hai nhịp: ngồi thu mình và bật nhảy",
  },
  lang: {
    doi_tuong: "Hôi Lang",
    chu_thich: "sói xám lam, lưng sẫm bụng sáng, bờm gáy dựng, viền tối; hai nhịp đi",
  },
  ho: {
    doi_tuong: "Hắc Hổ",
    chu_thich: "hổ đen vằn vàng kim, vai u, đuôi cong có khoang, mắt hoàng kim; hai nhịp đi",
  },
};
const tuLam = process.argv.indexOf("--tu-lam");
if (tuLam >= 0) {
  const arg = process.argv[tuLam + 1];
  const dir = path.resolve(
    arg && !arg.startsWith("--")
      ? arg
      : fileURLToPath(new URL("../../docs/art/tu-lam", import.meta.url)),
  );
  fs.mkdirSync(dir, { recursive: true });
  const manifestFile = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(manifestFile)
    ? JSON.parse(fs.readFileSync(manifestFile, "utf-8"))
    : { phien_ban: 1, ma: {} };
  // phương án U-Z do bộ sinh khác ghi (vd `quai-khung/gen-quai.mjs`): giữ lại sau khi các vòng dưới ghi đè T
  const khacT = Object.entries(manifest.ma).map(([ma, e]) => [
    ma,
    e.phuong_an.filter((p) => p.chu !== "T"),
  ]);
  for (const id of Object.keys(QUAI_TU_LAM)) {
    const ma = QUAI_TU_LAM[id];
    const frames = [drawMonsterFrameTuLam(id, 0), drawMonsterFrameTuLam(id, 1)];
    const { w, h } = frames[0];
    const strip = new Surface(w * frames.length, h);
    frames.forEach((f, i) => strip.blit(f, i * w, 0));
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), strip.toPNG());
    manifest.ma[ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: TU_LAM_GHI_CHU[id].chu_thich,
          co_goc: [w, h],
          so_khung: frames.length,
          ngay: TU_LAM_NGAY[ma],
        },
      ],
    };
  }
  // NV-01 (người chơi nam) / NV-02 (nữ): dải 8 khung: ĐI XUỐNG 4 rồi ĐI PHẢI 4 (để thấy cả hướng nghiêng trước khi tick); đủ bốn hướng + chém + thử nhuộm xem ở `docs/screenshots/tu-lam/NV-0*.png`
  for (const v of NHAN_VAT_TU_LAM) {
    const p = NHAN_VAT_MAU;
    const frames = ["down", "right"].flatMap((d) =>
      [0, 1, 2, 3].map((f) => drawCultivatorFrameTuLam(p.robe, p.trim, p.hair, d, "walk", f, v.nu)),
    );
    const { w, h } = frames[0];
    const strip = new Surface(w * frames.length, h);
    frames.forEach((f, i) => strip.blit(f, i * w, 0));
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), strip.toPNG());
    manifest.ma[v.ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung: frames.length,
          ngay: TU_LAM_NGAY[v.ma],
        },
      ],
    };
  }
  // NPC tự làm: đứng yên MỘT khung cỡ thật (NPC không có hoạt ảnh), cùng cỡ với `hien-tai.png` của thẻ
  for (const id of Object.keys(NPC_TU_LAM)) {
    const v = NPC_TU_LAM[id];
    const f = drawNpcSpriteTuLam(id);
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), f.toPNG());
    manifest.ma[v.ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [f.w, f.h],
          so_khung: 1,
          ngay: TU_LAM_NGAY[v.ma],
        },
      ],
    };
  }
  // Hai NPC ngoại trang: thẻ MỚI (chưa có ở `duyet.json`, chưa có hình đang dùng) nên khai `doi_tuong` + `nhom`, không có `hien_tai`
  for (const [id, v] of Object.entries(NPC_NGOAI_TRANG)) {
    const f = drawNpcSpriteTuLam(id);
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), f.toPNG());
    manifest.ma[v.ma] = {
      doi_tuong: v.ten,
      nhom: "NPC",
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [f.w, f.h],
          so_khung: 1,
          ngay: "2026-12-24",
        },
      ],
    };
  }
  // NPC MỚI chờ duyệt (#2902; ba sứ giả #3853): mỗi người hai thẻ, hình một khung (cạnh hình đang dùng trong game) + nhiều khung (cạnh hình một khung)
  for (const { id, v, dai, w, h, so } of theNpcDongTac(
    drawNpcSpriteTuLam,
    (rong, cao) => new Surface(rong, cao),
    { ...NPC_DONG_TAC_CHO_DUYET, ...NPC_DONG_TAC_SU_GIA },
  )) {
    const c = NPC_CHO_DUYET[id] ?? NPC_SU_GIA[id];
    const ngay = NPC_SU_GIA[id] ? SU_GIA_NGAY : NPC_DT_NGAY;
    const tinh = drawNpcSpriteTuLam(id);
    const cu = hinhNpcDangDung(c.muon ?? id);
    const ghi = (ma, ten, s) => {
      fs.mkdirSync(path.join(dir, ma), { recursive: true });
      fs.writeFileSync(path.join(dir, ma, ten), s.toPNG());
    };
    ghi(c.ma, "T.png", tinh);
    ghi(c.ma, "hien-tai.png", cu);
    ghi(v.ma, "T.png", dai);
    ghi(v.ma, "hien-tai.png", tinh);
    const oHienTai = (ma, s, chu_thich) => ({
      anh: `${ma}/hien-tai.png`,
      chu_thich,
      co_goc: [s.w, s.h],
      so_khung: 1,
    });
    manifest.ma[c.ma] = {
      doi_tuong: c.ten,
      nhom: "NPC",
      hien_tai: oHienTai(
        c.ma,
        cu,
        c.muon ? "hình đang dùng trong game (mượn của NPC khác)" : "hình đang dùng trong game",
      ),
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${c.ma}/T.png`,
          chu_thich: c.chu_thich,
          co_goc: [tinh.w, tinh.h],
          so_khung: 1,
          ngay,
        },
      ],
    };
    manifest.ma[v.ma] = {
      doi_tuong: `${v.ten}: đứng thở + ${v.nghe.ten.toLowerCase()}`,
      nhom: "NPC",
      hien_tai: oHienTai(v.ma, tinh, `bản một khung ở thẻ ${c.ma} (cũng đang chờ duyệt)`),
      phuong_an: [
        {
          chu: "T",
          ten: "nhiều khung",
          anh: `${v.ma}/T.png`,
          chu_thich: `khung gốc là thẻ ${c.ma}; ${so / 2} khung đứng thở (chớp mắt) + ${so / 2} khung ${v.nghe.ten.toLowerCase()}`,
          co_goc: [w, h],
          so_khung: so,
          dong_tac: [
            { ten: "Đứng thở", khung: so / 2, ms: THO_MS, lap: true },
            { ten: v.nghe.ten, khung: so / 2, ms: v.nghe.ms, lap: true },
          ],
          ngay,
        },
      ],
    };
  }
  // NPC của bản đồ mới Hàn Giao Lĩnh (#3426), Sa Ổ Trạm (#3871) và người giữ sổ động phủ (#3496): chưa có hình nào trong game nên thẻ một khung không có `hien_tai`; thẻ nhiều khung đặt cạnh bản một khung
  for (const { id, v, dai, w, h, so } of theNpcDongTac(
    drawNpcSpriteTuLam,
    (rong, cao) => new Surface(rong, cao),
    { ...NPC_DONG_TAC_HAN_GIAO, ...NPC_DONG_TAC_DONG_PHU, ...NPC_DONG_TAC_SA_O },
  )) {
    const c = NPC_HAN_GIAO[id] ?? NPC_DONG_PHU[id] ?? NPC_SA_O[id];
    const ngay = NPC_HAN_GIAO[id] ? HAN_GIAO_NGAY : NPC_SA_O[id] ? SA_O_NGAY : DONG_PHU_NGAY;
    const tinh = drawNpcSpriteTuLam(id);
    for (const [ma, ten, s] of [
      [c.ma, "T.png", tinh],
      [v.ma, "T.png", dai],
      [v.ma, "hien-tai.png", tinh],
    ]) {
      fs.mkdirSync(path.join(dir, ma), { recursive: true });
      fs.writeFileSync(path.join(dir, ma, ten), s.toPNG());
    }
    const nghe = v.nghe.ten.toLowerCase();
    manifest.ma[c.ma] = {
      doi_tuong: c.ten,
      nhom: "NPC",
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${c.ma}/T.png`,
          chu_thich: c.chu_thich,
          co_goc: [tinh.w, tinh.h],
          so_khung: 1,
          ngay,
        },
      ],
    };
    manifest.ma[v.ma] = {
      doi_tuong: `${v.ten}: đứng thở + ${nghe}`,
      nhom: "NPC",
      hien_tai: {
        anh: `${v.ma}/hien-tai.png`,
        chu_thich: `bản một khung ở thẻ ${c.ma} (cũng đang chờ duyệt)`,
        co_goc: [tinh.w, tinh.h],
        so_khung: 1,
      },
      phuong_an: [
        {
          chu: "T",
          ten: "nhiều khung",
          anh: `${v.ma}/T.png`,
          chu_thich: `khung gốc là thẻ ${c.ma}; ${so / 2} khung đứng thở (chớp mắt) + ${so / 2} khung ${nghe}`,
          co_goc: [w, h],
          so_khung: so,
          dong_tac: [
            { ten: "Đứng thở", khung: so / 2, ms: THO_MS, lap: true },
            { ten: v.nghe.ten, khung: so / 2, ms: v.nghe.ms, lap: true },
          ],
          ngay,
        },
      ],
    };
  }
  // NPC nhiều khung CHỜ DUYỆT (#2864): đứng thở + động tác theo nghề, cạnh hình một khung đang dùng
  for (const { id, v, dai, w, h, so } of theNpcDongTac(
    drawNpcSpriteTuLam,
    (rong, cao) => new Surface(rong, cao),
  )) {
    const goc = drawNpcSpriteTuLam(id);
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), dai.toPNG());
    fs.writeFileSync(path.join(dir, v.ma, "hien-tai.png"), goc.toPNG());
    manifest.ma[v.ma] = {
      doi_tuong: `${v.ten}: đứng thở + ${v.nghe.ten.toLowerCase()}`,
      nhom: "NPC",
      hien_tai: {
        anh: `${v.ma}/hien-tai.png`,
        chu_thich: "hình đã duyệt đang dùng trong game, một khung đứng yên",
        co_goc: [goc.w, goc.h],
        so_khung: 1,
      },
      phuong_an: [
        {
          chu: "T",
          ten: "nhiều khung",
          anh: `${v.ma}/T.png`,
          chu_thich: `khung gốc là hình đã duyệt; ${so / 2} khung đứng thở (chớp mắt) + ${so / 2} khung ${v.nghe.ten.toLowerCase()}`,
          co_goc: [w, h],
          so_khung: so,
          dong_tac: [
            { ten: "Đứng thở", khung: so / 2, ms: THO_MS, lap: true },
            { ten: v.nghe.ten, khung: so / 2, ms: v.nghe.ms, lap: true },
          ],
          ngay: NPC_DT_NGAY,
        },
      ],
    };
  }
  // Hạt tộc tự làm CHỜ DUYỆT (Q-31..36): dải hai nhịp đi, mỗi khung đúng cỡ khung trong gói `atlas:hop_the`
  for (const id of Object.keys(HAT_TU_LAM)) {
    const v = HAT_TU_LAM[id];
    const frames = [drawHatTuLam(id, 0), drawHatTuLam(id, 1)];
    const { w, h } = frames[0];
    const strip = new Surface(w * frames.length, h);
    frames.forEach((f, i) => strip.blit(f, i * w, 0));
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), strip.toPNG());
    manifest.ma[v.ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung: frames.length,
          ngay: HAT_NGAY,
        },
      ],
    };
  }
  // Quái yêu tộc tự làm CHỜ DUYỆT (`YEU_TOC_TU_LAM`): mã MỚI chưa có ở `duyet.json` nên khai `doi_tuong` / `nhom` + ô hiện tại (hình đang mượn, đã nhuộm)
  for (const { bang, ve, ngay } of YEU_TOC_TU_LAM)
    for (const id of Object.keys(bang)) {
      const v = bang[id];
      const strip = new Surface(v.w * 2, v.h);
      // chép THẲNG từng hàng (không `blit`: quầng sáng bán trong suốt sẽ bị trộn với nền trống)
      for (const step of [0, 1]) {
        const f = drawYeuTocTuLam(ve, id, step);
        for (let y = 0; y < v.h; y++)
          strip.data.set(
            f.data.subarray(y * v.w * 4, (y + 1) * v.w * 4),
            (y * strip.w + step * v.w) * 4,
          );
      }
      fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
      fs.writeFileSync(path.join(dir, v.ma, "T.png"), strip.toPNG());
      fs.writeFileSync(
        path.join(dir, v.ma, "hien-tai.png"),
        drawMuonHinh(v.muon, v.nhuom, 0).toPNG(),
      );
      manifest.ma[v.ma] = {
        doi_tuong: v.ten,
        nhom: "Q",
        hien_tai: {
          anh: `${v.ma}/hien-tai.png`,
          chu_thich: `đang mượn hình ${HINH_MUON[v.muon].ten} đổi màu`,
          co_goc: [v.w, v.h],
        },
        phuong_an: [
          {
            chu: "T",
            ten: "tự làm v1",
            anh: `${v.ma}/T.png`,
            chu_thich: v.chu_thich,
            co_goc: [v.w, v.h],
            so_khung: 2,
            ngay,
          },
        ],
      };
    }
  // Giao tộc tự làm CHỜ DUYỆT (Q-29 / Q-30): dải hai nhịp đi, mỗi khung đúng cỡ khung trong gói `atlas:luyen_hu`
  for (const id of Object.keys(GIAO_TU_LAM)) {
    const v = GIAO_TU_LAM[id];
    const frames = [drawGiaoTuLam(id, 0), drawGiaoTuLam(id, 1)];
    const { w, h } = frames[0];
    const strip = new Surface(w * frames.length, h);
    frames.forEach((f, i) => strip.blit(f, i * w, 0));
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), strip.toPNG());
    manifest.ma[v.ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung: frames.length,
          ngay: GIAO_NGAY,
        },
      ],
    };
  }
  // Trùm tự làm CHỜ DUYỆT (T-17..): dải hai nhịp, mỗi khung đúng cỡ khung trong gói trùm của nó
  for (const id of Object.keys(TRUM_TU_LAM)) {
    const v = TRUM_TU_LAM[id];
    const frames = [drawTrumTuLam(id, 0), drawTrumTuLam(id, 1)];
    const { w, h } = frames[0];
    const strip = new Surface(w * frames.length, h);
    // chép THẲNG từng hàng (không `blit`: blit trộn điểm bán trong suốt của phần hồn / khói với nền trống, làm tối màu)
    frames.forEach((f, i) => {
      for (let y = 0; y < h; y++)
        strip.data.set(f.data.subarray(y * w * 4, (y + 1) * w * 4), (y * strip.w + i * w) * 4);
    });
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), strip.toPNG());
    manifest.ma[v.ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung: frames.length,
          ngay: v.ngay ?? TRUM_NGAY,
        },
      ],
    };
  }
  // quái con (Q-11 / Q-12): thẻ đã có ở duyet.json (không hình hiện tại): chỉ thêm phương án T, dải hai nhịp
  for (const id of Object.keys(QUAI_CON_TU_LAM)) {
    const v = QUAI_CON_TU_LAM[id];
    const frames = [drawMonsterFrameTuLam(id, 0), drawMonsterFrameTuLam(id, 1)];
    const { w, h } = frames[0];
    const strip = new Surface(w * 2, h);
    frames.forEach((f, i) => strip.blit(f, i * w, 0));
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), strip.toPNG());
    manifest.ma[v.ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [w, h],
          so_khung: 2,
          ngay: "2026-12-05",
        },
      ],
    };
  }
  // địa hình tự làm của Lạc Hà (#1827, 2D-3b; A chốt 05/12: đưa vào trang duyệt thành phương án T, CHƯA làm bản đồ khác tới khi người dùng tick): mã MỚI `DH-01`,
  // hình = cả cảnh thử 224 x 144 (địa hình phải xem theo mảng, không xem từng ô)
  {
    const ma = "DH-01";
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "hien-tai.png"), diaHinhCanh("lac_ha", false).toPNG());
    const moi = diaHinhCanh("lac_ha", true);
    fs.writeFileSync(path.join(dir, ma, "T.png"), moi.toPNG());
    // tờ vá cho `dung-tileset-world.py` (`with_dia_hinh`): hình ĐANG DÙNG trong gói bản đồ Lạc Hà từ mục 81
    fs.writeFileSync(path.join(dir, ma, "o-lac_ha.png"), diaHinhTo("lac_ha").toPNG());
    manifest.ma[ma] = {
      doi_tuong: "Địa hình (cỏ, đường đất, cát, đá lát, nước) — Lạc Hà Trấn",
      hien_tai: {
        anh: `${ma}/hien-tai.png`,
        chu_thich:
          "đang dùng từ 14/12/2026: chính bản tự làm đã duyệt (mục 81; trước đó là bộ ô ghép góc của gói Ninja Adventure), cùng một cảnh thử",
      },
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich:
            "cảnh thử 14x9 ô: 47 ô mỗi loại sinh từ mặt nạ ghép góc (thay đúng từng ô): mép bo tròn bám lưới, đá lát là gạch so le có mạch vữa, nước viền bọt + gợn sóng, cát có hạt, cỏ có khóm xoè",
          co_goc: [moi.w, moi.h],
          so_khung: 1,
          ngay: "2026-12-06",
        },
      ],
    };
  }
  // địa hình tự làm của 14 bản đồ còn lại (mục 95: thay nền dẫn xuất từ gói ngoài): CHỈ lên trang duyệt; tờ vá `o-<id>.png` chờ tick mới khai vào `DIA_HINH_TU_LAM` của
  // `dung-tileset-world.py`, nên `hien-tai.png` vẫn cắt từ gói đang dùng
  for (const [ma, id, ten] of MA_DIA_HINH) {
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "hien-tai.png"), diaHinhCanh(id, false).toPNG());
    const moi = diaHinhCanh(id, true);
    fs.writeFileSync(path.join(dir, ma, "T.png"), moi.toPNG());
    fs.writeFileSync(path.join(dir, ma, `o-${id}.png`), diaHinhTo(id).toPNG());
    manifest.ma[ma] = {
      doi_tuong: `Địa hình (nền, đường đất, cát, đá lát, nước) — ${ten}`,
      hien_tai: {
        anh: `${ma}/hien-tai.png`,
        chu_thich: "đang dùng: bộ ô ghép góc dẫn xuất từ gói Ninja Adventure, cùng một cảnh thử",
      },
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: `cảnh thử 14x9 ô vẽ bằng mã, sắc giữ như bản đồ đang có, nền ${TEN_KIEU_NEN[BANG_VUNG[id].grass.kieu]}`,
          co_goc: [moi.w, moi.h],
          so_khung: 1,
          ngay: "2026-12-24",
        },
      ],
    };
  }
  // khung hạt tự làm (#1829, 2D-5, mẫu M2): mã MỚI `HAT-01`, dải BỐN khung đã nối vào game sau công tắc `?fx=goc` | `?fx=tulam` (MẶC ĐỊNH tulam từ mục 81, #2023; `dot`, `spark`, `ring`, `ember`;
  // KHỚP `HAT_TU_LAM_FRAMES` của `client/src/gfx/fx/hat-tu-lam.ts`); `smoke` + `petal` giữ bản mềm nên không vào thẻ
  {
    const ma = "HAT-01";
    const NOI = ["dot", "spark", "ring", "ember"];
    const dai = (ve) => {
      const s = new Surface(NOI.length * 32, 32);
      s.rect(0, 0, s.w, s.h, 0x23262c);
      NOI.forEach((n, i) => s.blit(ve(n), i * 32, 0));
      return s;
    };
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "hien-tai.png"), dai(hatHienTai).toPNG());
    const moi = dai(hatTuLam);
    fs.writeFileSync(path.join(dir, ma, "T.png"), moi.toPNG());
    manifest.ma[ma] = {
      doi_tuong: "Hạt hiệu ứng chiêu (đốm, tia sao, vòng, tàn lửa)",
      hien_tai: {
        anh: `${ma}/hien-tai.png`,
        chu_thich:
          "đang dùng (đốm trắng chuyển màu mịn, vẽ lúc chạy; ảnh dựng lại gần đúng), trên nền tối",
      },
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich:
            "bốn khung 32x32 nét cứng (lưới ô 2 px, ba nấc trong); khói + cánh hoa giữ bản mềm. Trong game: MẶC ĐỊNH từ mục 81; thêm ?fx=goc để xem bản cũ (?fx=tulam vẫn đúng)",
          co_goc: [moi.w, moi.h],
          so_khung: 1,
          ngay: "2026-12-06",
        },
      ],
    };
  }
  // kiếm khí tự làm (#1829, 2D-5; MẪU hiệu ứng chiêu): mã MỚI `KK-01`, khung `swordbeam` 48x16 của atlas (đòn Ngự Kiếm cơ bản)
  {
    const ma = "KK-01";
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "hien-tai.png"), drawSwordBeam().toPNG());
    const moi = drawSwordBeamTuLam();
    fs.writeFileSync(path.join(dir, ma, "T.png"), moi.toPNG());
    manifest.ma[ma] = {
      doi_tuong: "Kiếm khí (đòn Ngự Kiếm cơ bản)",
      hien_tai: {
        anh: `${ma}/hien-tai.png`,
        chu_thich: "đang dùng (ba tam giác lồng nhau, vẽ bằng mã)",
      },
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich:
            "khung 48x16 cùng chiều bay: lưỡi trăng khuyết dẫn đầu mép trắng, thân khí thu nhọn ba nấc sáng, đuôi tan ô so le, hai vệt gió đứt quãng; trong game được cộng sáng + nhuộm màu vũ khí",
          co_goc: [moi.w, moi.h],
          so_khung: 1,
          ngay: "2026-12-06",
        },
      ],
    };
  }
  // cảnh tự làm (#1827): mã MỚI (chưa có trong duyet.json) nên khai `doi_tuong` + `hien_tai` (ô / khung đang dùng cắt từ ảnh tileset của gói bản đồ); không `nhom` -> nhóm "Mã mới do bản tự làm"
  for (const m of CANH_TU_LAM)
    for (const [pre, ten, cu, moi, ghi] of [
      [
        "CAY",
        "Cây nhỏ",
        currentTree(m.id),
        drawTreeTuLam(m.id),
        `cây nhỏ 32x32 neo ở gốc: ${m.cay}; ba tông, viền tối`,
      ],
      [
        "DA",
        "Tảng đá",
        currentTile(m.id, 18, 27),
        drawRockTuLam(m.id),
        `ô đá 16x16: ${m.da}; ba tông, khe nứt, viền tối`,
      ],
      [
        "BUI",
        "Bụi cỏ",
        currentTile(m.id, 19, 27),
        drawBushTuLam(m.id),
        `ô bụi 16x16: ${m.bui}; ba cụm lá ba tông, viền màu lá sẫm`,
      ],
    ]) {
      const ma = `${pre}-${String(m.n).padStart(2, "0")}`;
      fs.mkdirSync(path.join(dir, ma), { recursive: true });
      fs.writeFileSync(path.join(dir, ma, "hien-tai.png"), cu.toPNG());
      fs.writeFileSync(path.join(dir, ma, "T.png"), moi.toPNG());
      manifest.ma[ma] = {
        doi_tuong: `${ten} — ${m.ten}`,
        hien_tai: {
          anh: `${ma}/hien-tai.png`,
          chu_thich:
            "đang dùng từ 14/12/2026: chính bản tự làm đã duyệt (mục 81; trước đó là hình gói Ninja Adventure tô theo vùng)",
        },
        phuong_an: [
          {
            chu: "T",
            ten: "tự làm v1",
            anh: `${ma}/T.png`,
            chu_thich: ghi,
            co_goc: [moi.w, moi.h],
            so_khung: 1,
            ngay: "2026-12-05",
          },
        ],
      };
    }
  // icon vật phẩm tự làm (#1828): thẻ VP đã có ở duyet.json (hình hiện tại 24x24): chỉ thêm phương án T, một khung cỡ thật
  for (const id of Object.keys(VAT_PHAM_TU_LAM)) {
    const v = VAT_PHAM_TU_LAM[id];
    const f = drawItemIconTuLam(id);
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), f.toPNG());
    // mã MỚI (chưa có thẻ ở `duyet.json`): có `ten` thì khai đối tượng + nhóm + hình hiện tại để trang duyệt dựng thẻ so sánh
    if (v.ten) fs.writeFileSync(path.join(dir, v.ma, "hien-tai.png"), drawItemIcon(id).toPNG());
    manifest.ma[v.ma] = {
      ...(v.ten
        ? {
            doi_tuong: v.ten,
            nhom: "VP",
            hien_tai: {
              anh: `${v.ma}/hien-tai.png`,
              chu_thich: "hiện tại (hình đang dùng trong game)",
            },
          }
        : {}),
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [f.w, f.h],
          so_khung: 1,
          ngay: "2026-12-05",
        },
      ],
    };
  }
  // vật phẩm nhiệm vụ Hàn Giao Lĩnh (#3538): chưa có trong game nên thẻ không có `hien_tai`
  for (const [id, v] of Object.entries(VAT_PHAM_HAN_GIAO)) {
    const f = veVatPhamHanGiao(new Surface(24, 24), id);
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), f.toPNG());
    manifest.ma[v.ma] = {
      doi_tuong: v.ten,
      nhom: "VP",
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [24, 24],
          so_khung: 1,
          ngay: VP_HAN_GIAO_NGAY,
        },
      ],
    };
  }
  // linh dược Động phủ (#3560), trứng linh thú (#3599), trận bàn (#3611): vật phẩm mới, không có hình cũ nên thẻ không có `hien_tai`
  const iconMoi = [
    [ICON_LINH_DUOC, LINH_DUOC_NGAY],
    [ICON_TRUNG, TRUNG_NGAY],
    [ICON_TRAN_BAN, TRAN_BAN_NGAY],
  ].flatMap(([bang, ngay]) => Object.entries(bang).map(([id, v]) => [id, v, ngay]));
  for (const [id, v, ngay] of iconMoi) {
    const f = drawItemIcon(id);
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), f.toPNG());
    manifest.ma[v.ma] = {
      doi_tuong: v.ten,
      nhom: "VP",
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [24, 24],
          so_khung: 1,
          ngay,
        },
      ],
    };
  }
  // nguyên liệu năm tộc yêu (#3848): thay icon tạm đang có trong game; người dùng tick rồi mới cho `drawItemIcon` dùng
  for (const [id, v] of Object.entries(NGUYEN_LIEU_TOC)) {
    fs.mkdirSync(path.join(dir, v.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, v.ma, "hien-tai.png"), drawItemIcon(id).toPNG());
    fs.writeFileSync(path.join(dir, v.ma, "T.png"), veNguyenLieuToc(new Surface(24, 24), id).toPNG()); // prettier-ignore
    manifest.ma[v.ma] = {
      doi_tuong: v.ten,
      nhom: "VP",
      hien_tai: { anh: `${v.ma}/hien-tai.png`, chu_thich: "hiện tại (hình đang dùng trong game)" },
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${v.ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [24, 24],
          so_khung: 1,
          ngay: NGUYEN_LIEU_TOC_NGAY,
        },
      ],
    };
  }
  // hài, ngọc bội, pháp bảo vẽ mới (#3861): phương án U ở thẻ cũ; T là bản đang dùng, người dùng tick U rồi mới cho `drawItemIconTuLam` dùng
  for (const [id, v] of Object.entries(DO_RIENG)) {
    fs.writeFileSync(path.join(dir, v.ma, "U.png"), veDoRieng(new Surface(24, 24), id).toPNG());
    manifest.ma[v.ma].phuong_an.push({
      chu: "U",
      ten: "vẽ mới, dáng riêng",
      anh: `${v.ma}/U.png`,
      chu_thich: v.chu_thich,
      co_goc: [24, 24],
      so_khung: 1,
      ngay: DO_RIENG_NGAY,
    });
  }
  for (const [ma, ds] of khacT)
    for (const p of ds)
      if (!manifest.ma[ma].phuong_an.some((q) => q.chu === p.chu))
        manifest.ma[ma].phuong_an.push(p);
  manifest.ma = Object.fromEntries(
    Object.entries(manifest.ma).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  // `co_goc` viết trên một dòng như Prettier (để `prettier --check .` không lệch với tệp sinh)
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(manifestFile, `${text}\n`);
  process.stdout.write(`${manifestFile}\n`);
  process.exit(0);
}

// Xem thử quái tự làm (#1823): chỉ ghi ảnh so sánh ra thư mục được chỉ, KHÔNG sinh lại tài nguyên game
const xemThu = process.argv.indexOf("--xem-thu-tu-lam");
if (xemThu >= 0) {
  const dir = path.resolve(process.argv[xemThu + 1] ?? "/tmp/tg-tu-lam");
  fs.mkdirSync(dir, { recursive: true });
  for (const id of Object.keys(QUAI_TU_LAM)) {
    const file = path.join(dir, `${QUAI_TU_LAM[id]}-${id}-truoc-sau.png`);
    fs.writeFileSync(file, tuLamSheet(id).toPNG());
    // khung thô 1x (bản đang dùng `cu` và bản tự làm `moi`, hai nhịp đi): ca canh `client/src/quai-tu-lam.test.ts` giải mã các tệp này
    for (const step of [0, 1]) {
      fs.writeFileSync(path.join(dir, `${id}-cu-${step}.png`), drawMonsterFrame(id, step).toPNG());
      fs.writeFileSync(
        path.join(dir, `${id}-moi-${step}.png`),
        drawMonsterFrameTuLam(id, step).toPNG(),
      );
    }
    process.stdout.write(`${file}\n`);
  }
  // địa hình tự làm (#1827, 2D-3b, MẪU): tờ cảnh thử + ô cỏ + vài ô đất theo mặt nạ (`client/src/dia-hinh-tu-lam.test.ts` giải mã)
  fs.writeFileSync(
    path.join(dir, "canh-dia-hinh-mau-truoc-sau.png"),
    diaHinhSheet("lac_ha").toPNG(),
  );
  fs.writeFileSync(path.join(dir, "dh-co-lac_ha.png"), drawGrassTuLam("lac_ha").toPNG());
  // vài mặt nạ CHƯA chuẩn (góc bật nhưng thiếu cạnh kề): phải ra đúng ô của mặt nạ chuẩn tương ứng
  for (const m of [1, 7, 165, 162])
    fs.writeFileSync(
      path.join(dir, `dh-tho-lac_ha-${m}.png`),
      drawTerrainTileTuLam("lac_ha", m).toPNG(),
    );
  for (const kind of Object.keys(LOAI_DIA_HINH))
    for (let m = 0; m < 256; m++)
      if (matNaChuan(m) === m)
        fs.writeFileSync(
          path.join(dir, `dh-${kind}-lac_ha-${m}.png`),
          drawTerrainTileTuLam("lac_ha", m, kind).toPNG(),
        );
  // quái con (Q-11 / Q-12): tờ xem + khung thô 1x hai nhịp (`client/src/quai-con-tu-lam.test.ts` giải mã)
  for (const id of Object.keys(QUAI_CON_TU_LAM)) {
    const v = QUAI_CON_TU_LAM[id];
    fs.writeFileSync(path.join(dir, `${v.ma}-${id}-tu-lam.png`), quaiConSheet(id).toPNG());
    for (const step of [0, 1])
      fs.writeFileSync(
        path.join(dir, `con-${id}-${step}.png`),
        drawMonsterFrameTuLam(id, step).toPNG(),
      );
  }
  // cây tự làm (#1827): tờ mẫu + khung thô 1x từng bản đồ (`cu` = đang dùng, `moi` = tự làm): `client/src/cay-tu-lam.test.ts` giải mã
  fs.writeFileSync(path.join(dir, "canh-cay-nho-truoc-sau.png"), caySheet(CANH_NHOM[0]).toPNG());
  fs.writeFileSync(path.join(dir, "canh-da-bui-truoc-sau.png"), daBuiSheet(CANH_NHOM[0]).toPNG());
  fs.writeFileSync(
    path.join(dir, "canh-cay-nho-chuong-5-10-truoc-sau.png"),
    caySheet(CANH_NHOM[1]).toPNG(),
  );
  fs.writeFileSync(
    path.join(dir, "canh-da-bui-chuong-5-10-truoc-sau.png"),
    daBuiSheet(CANH_NHOM[1]).toPNG(),
  );
  for (const id of Object.keys(CAY_TU_LAM)) {
    fs.writeFileSync(path.join(dir, `cay-cu-${id}.png`), currentTree(id).toPNG());
    fs.writeFileSync(path.join(dir, `cay-moi-${id}.png`), drawTreeTuLam(id).toPNG());
    fs.writeFileSync(path.join(dir, `nen-${id}.png`), currentTile(id, 2, 11).toPNG());
    fs.writeFileSync(path.join(dir, `da-cu-${id}.png`), currentTile(id, 18, 27).toPNG());
    fs.writeFileSync(path.join(dir, `da-moi-${id}.png`), drawRockTuLam(id).toPNG());
    fs.writeFileSync(path.join(dir, `bui-cu-${id}.png`), currentTile(id, 19, 27).toPNG());
    fs.writeFileSync(path.join(dir, `bui-moi-${id}.png`), drawBushTuLam(id).toPNG());
  }
  // khung thô 1x của nhân vật mẫu (mọi hướng / chế độ / nhịp; `cu` = đang dùng, `moi` = tự làm): `client/src/nhan-vat-tu-lam.test.ts` giải mã
  for (const d of ["down", "up", "left", "right"])
    for (const [mode, n] of [
      ["idle", 1],
      ["walk", 4],
      ["slash", 3],
    ])
      for (let f = 0; f < n; f++) {
        const a = [NHAN_VAT_MAU.robe, NHAN_VAT_MAU.trim, NHAN_VAT_MAU.hair, d, mode, f];
        fs.writeFileSync(
          path.join(dir, `nv-cu-${d}-${mode}-${f}.png`),
          drawCultivatorFrame(...a).toPNG(),
        );
        fs.writeFileSync(
          path.join(dir, `nv-moi-${d}-${mode}-${f}.png`),
          drawCultivatorFrameTuLam(...a).toPNG(),
        );
        // dáng nữ (NV-02): `client/src/nhan-vat-nu-tu-lam.test.ts` giải mã
        fs.writeFileSync(
          path.join(dir, `nv-nu-${d}-${mode}-${f}.png`),
          drawCultivatorFrameTuLam(...a, true).toPNG(),
        );
      }
  // NPC tự làm: khung thô 1x (`cu` = đang dùng, `moi` = tự làm) + tờ trước / sau
  for (const id of Object.keys(NPC_TU_LAM)) {
    fs.writeFileSync(path.join(dir, `npc-cu-${id}.png`), drawNpcSprite(id).toPNG());
    fs.writeFileSync(path.join(dir, `npc-moi-${id}.png`), drawNpcSpriteTuLam(id).toPNG());
    fs.writeFileSync(
      path.join(dir, `${NPC_TU_LAM[id].ma}-${id}-truoc-sau.png`),
      npcTuLamSheet(id).toPNG(),
    );
  }
  for (const id of Object.keys(NPC_NGOAI_TRANG))
    fs.writeFileSync(path.join(dir, `npc-moi-${id}.png`), drawNpcSpriteTuLam(id).toPNG());
  for (const id of [
    ...Object.keys(NPC_CHO_DUYET),
    ...Object.keys(NPC_HAN_GIAO),
    ...Object.keys(NPC_DONG_PHU),
    ...Object.keys(NPC_SU_GIA),
    ...Object.keys(NPC_SA_O),
  ])
    fs.writeFileSync(path.join(dir, `npc-moi-${id}.png`), drawNpcSpriteTuLam(id).toPNG());
  // Hạt tộc tự làm chờ duyệt: khung thô 1x (`cu` = đang dùng trong gói, `moi` = tự làm), hai nhịp: `client/src/hat-toc-tu-lam.test.ts` giải mã
  for (const id of Object.keys(HAT_TU_LAM))
    for (const step of [0, 1]) {
      fs.writeFileSync(
        path.join(dir, `bocap-cu-${id}-${step}.png`),
        drawMonsterFrame(id, step).toPNG(),
      );
      fs.writeFileSync(
        path.join(dir, `bocap-moi-${id}-${step}.png`),
        drawHatTuLam(id, step).toPNG(),
      );
    }
  // Giao tộc tự làm chờ duyệt: khung thô 1x (`cu` = đang dùng trong gói `atlas:luyen_hu`, `moi` = tự làm), hai nhịp: `client/src/giao-toc-tu-lam.test.ts` giải mã
  for (const id of Object.keys(GIAO_TU_LAM))
    for (const step of [0, 1]) {
      fs.writeFileSync(
        path.join(dir, `giao-cu-${id}-${step}.png`),
        drawMonsterFrame(id, step).toPNG(),
      );
      fs.writeFileSync(
        path.join(dir, `giao-moi-${id}-${step}.png`),
        drawGiaoTuLam(id, step).toPNG(),
      );
    }
  // Quái yêu tộc tự làm chờ duyệt: khung thô 1x, hai nhịp: `client/src/{vien,ho,hung,ho-ly,xa}-toc-tu-lam.test.ts` giải mã
  for (const { ten, bang, ve } of YEU_TOC_TU_LAM)
    for (const id of Object.keys(bang))
      for (const step of [0, 1])
        fs.writeFileSync(
          path.join(dir, `${ten}-moi-${id}-${step}.png`),
          drawYeuTocTuLam(ve, id, step).toPNG(),
        );
  // Trùm tự làm chờ duyệt: khung thô 1x (`cu` = đang dùng trong gói trùm, `moi` = tự làm), hai nhịp: `client/src/trum-tu-lam.test.ts` giải mã.
  // Trùm khung MỚI (`goi: "moi"`, T-22..: game mới mượn hình quái khác qua `art`) chưa có hình thân riêng nên không có `cu`.
  for (const id of Object.keys(TRUM_TU_LAM))
    for (const step of [0, 1]) {
      if (TRUM_TU_LAM[id].goi !== "moi")
        fs.writeFileSync(
          path.join(dir, `trum-cu-${id}-${step}.png`),
          drawMonsterFrame(id, step).toPNG(),
        );
      fs.writeFileSync(
        path.join(dir, `trum-moi-${id}-${step}.png`),
        drawTrumTuLam(id, step).toPNG(),
      );
    }
  // icon vật phẩm tự làm (#1828): khung thô 1x (`cu` = đang dùng, `moi` = tự làm) + tờ trước / sau: `client/src/vat-pham-tu-lam.test.ts` giải mã
  for (const id of Object.keys(VAT_PHAM_TU_LAM)) {
    fs.writeFileSync(path.join(dir, `vp-cu-${id}.png`), drawItemIcon(id).toPNG());
    fs.writeFileSync(path.join(dir, `vp-moi-${id}.png`), drawItemIconTuLam(id).toPNG());
  }
  // khung hạt tự làm (#1829, mẫu M2; chỉ ảnh thử): khung thô + tờ trước / sau: `client/src/hat-tu-lam.test.ts` giải mã
  for (const name of HAT_FRAMES) {
    fs.writeFileSync(path.join(dir, `hat-cu-${name}.png`), hatHienTai(name).toPNG());
    fs.writeFileSync(path.join(dir, `hat-moi-${name}.png`), hatTuLam(name).toPNG());
  }
  fs.writeFileSync(path.join(dir, "hat-truoc-sau.png"), hatSheet().toPNG());
  // kiếm khí tự làm (#1829, mẫu hiệu ứng): khung thô + tờ trước / sau (cộng sáng + nhuộm như trong game): `client/src/kiem-khi-tu-lam.test.ts` giải mã
  fs.writeFileSync(path.join(dir, "hu-cu-swordbeam.png"), drawSwordBeam().toPNG());
  fs.writeFileSync(path.join(dir, "hu-moi-swordbeam.png"), drawSwordBeamTuLam().toPNG());
  fs.writeFileSync(path.join(dir, "kiem-khi-truoc-sau.png"), kiemKhiSheet().toPNG());
  // vệt chém tự làm (#1829, mẫu M3; chỉ ảnh thử): tờ trước / sau
  fs.writeFileSync(path.join(dir, "vet-chem-truoc-sau.png"), vetChemSheet().toPNG());
  // mỗi nhóm PR một tờ (thêm nhóm thì thêm dòng: [tên tệp, số icon]); thứ tự theo `VAT_PHAM_TU_LAM`
  let vpFrom = 0;
  for (const [name, n] of [
    ["vat-pham-mau-truoc-sau.png", 10],
    ["trang-bi-kim-dan-truoc-sau.png", 12],
    ["hai-ngoc-boi-phap-bao-truoc-sau.png", 16],
    ["dan-duoc-phu-truoc-sau.png", 18],
    ["nguyen-lieu-truoc-sau.png", 19],
    ["thien-lang-truoc-sau.png", 3],
    ["kinh-quyen-1-truoc-sau.png", 31],
    ["kinh-quyen-2-truoc-sau.png", 28],
    ["kinh-quyen-3-truoc-sau.png", 34],
    ["nguyen-lieu-2-truoc-sau.png", 30],
    ["trang-bi-2-truoc-sau.png", 22],
    ["kinh-quyen-4-truoc-sau.png", 13],
    ["kinh-quyen-5-truoc-sau.png", 6],
    ["dan-duoc-phu-3-truoc-sau.png", 15],
  ]) {
    const ids = Object.keys(VAT_PHAM_TU_LAM).slice(vpFrom, vpFrom + n);
    fs.writeFileSync(path.join(dir, name), vatPhamSheet(ids).toPNG());
    vpFrom += n;
  }
  // tờ cỡ thật x1 / x2 trên ô cỏ + ô đá trấn (mọi NPC + quái tự làm cạnh nhau)
  fs.writeFileSync(path.join(dir, "co-that-npc-quai.png"), coThatSheet().toPNG());
  const nvFile = path.join(dir, `${NHAN_VAT_MAU.ma}-${NHAN_VAT_MAU.key}-truoc-sau.png`);
  fs.writeFileSync(nvFile, nhanVatSheet(NHAN_VAT_MAU).toPNG());
  // MẪU nữ (NV-02): hàng trên = thân chibi nam đang dùng (để so dáng), hàng dưới = nữ tự làm
  fs.writeFileSync(path.join(dir, "NV-02-nu-mau.png"), nhanVatSheet(NHAN_VAT_MAU, 6, true).toPNG());
  fs.writeFileSync(
    path.join(dir, `${NHAN_VAT_MAU.ma}-${NHAN_VAT_MAU.key}-nhuom-12-ao.png`),
    nhuomSheet(NHAN_VAT_MAU).toPNG(),
  );
  process.stdout.write(`${nvFile}\n`);
  process.exit(0);
}

/**
 * Con trỏ chuột kiếm ngọc (UI-05; người dùng duyệt 25/12/2026, mục 102.2, #2840): ba tệp 32x32 trong `assets/cursor/`, điểm bấm (1, 1) ở mũi kiếm. `style.css` dùng qua biến
 * `--con-tro-*` CHỈ ở máy có chuột (`@media (hover: hover) and (pointer: fine)`); máy cảm ứng giữ con trỏ hệ thống. Hình do `giao-dien/ui.mjs` vẽ (cùng mã với bản ở trang duyệt).
 */
const CON_TRO_TEP = { default: "thuong", pointer: "bam", "not-allowed": "cam" };
function buildCursors() {
  const dir = path.join(OUT_DIR, "cursor");
  fs.mkdirSync(dir, { recursive: true });
  for (const kieu of KHUNG_CON_TRO)
    fs.writeFileSync(path.join(dir, `${CON_TRO_TEP[kieu]}.png`), veConTro(kieu).toPNG());
}

/**
 * Dải huy hiệu trạng thái (UI-09 tick 25/12, UI-10 tick 27/12): MỘT tệp `status/huy-hieu.png`, 32 khung 20x20 xếp ngang theo `HUY_HIEU_THU_TU` ở `giao-dien/ui.mjs`
 * (`BADGE_FRAME_ORDER` ở `status-badges.ts`; test `huy-hieu-vao-game.test.ts` canh). CSS cắt bằng `background-position` (`.st-badge.co-hinh::before`), hình thuần trang trí.
 */
function buildStatusStrip() {
  const dir = path.join(OUT_DIR, "status");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "huy-hieu.png"), veDaiHuyHieu().toPNG());
}

buildTileset();
buildAtlas();
buildMonsterPacks();
buildStatusStrip();
buildCursors();
process.stdout.write(
  "Generated tileset.png, atlas.png, atlas.json, item icons, cursor/*.png, status/huy-hieu.png and packs/atlas-{hoa_than,luyen_hu}/atlas.{png,json}.\n",
);
try {
  const { stats } = syncAssetDocs();
  process.stdout.write(
    `Synced asset docs: ${stats.itemCount} items, ${stats.totalScanned} static files, ${stats.totalAtlasFrames} atlas frames.\n`,
  );
} catch (err) {
  process.stderr.write(`Warning: syncAssetDocs failed: ${err.message}\n`);
}
