// Mặt vẽ RGBA + mã hoá PNG tối giản cho bộ sinh nhân vật theo lớp (mục 81, #1996). Tất định: cùng mã cho cùng tệp từng byte.
import { Buffer } from "node:buffer";
import zlib from "node:zlib";

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

export class Surface {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 4);
  }
  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  /** Đặt một điểm ĐẶC (đè hẳn). */
  set(x, y, hex, a = 255) {
    if (!this.inside(x, y)) return;
    const i = (y * this.w + x) * 4;
    this.data[i] = (hex >> 16) & 255;
    this.data[i + 1] = (hex >> 8) & 255;
    this.data[i + 2] = hex & 255;
    this.data[i + 3] = a;
  }
  alpha(x, y) {
    return this.inside(x, y) ? this.data[(y * this.w + x) * 4 + 3] : 0;
  }
  rgb(x, y) {
    const i = (y * this.w + x) * 4;
    return (this.data[i] << 16) | (this.data[i + 1] << 8) | this.data[i + 2];
  }
  fill(hex, a = 255) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.set(x, y, hex, a);
    return this;
  }
  /** Dán `src` lên (điểm đặc đè, điểm bán trong suốt hoà). */
  blit(src, ox, oy) {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const a = src.alpha(x, y);
        if (!a || !this.inside(ox + x, oy + y)) continue;
        if (a === 255) this.set(ox + x, oy + y, src.rgb(x, y));
        else {
          const i = ((oy + y) * this.w + ox + x) * 4;
          const s = (y * src.w + x) * 4;
          const k = a / 255;
          for (let c = 0; c < 3; c++)
            this.data[i + c] = Math.round(src.data[s + c] * k + this.data[i + c] * (1 - k));
          this.data[i + 3] = Math.max(this.data[i + 3], a);
        }
      }
    return this;
  }
  flipX() {
    const out = new Surface(this.w, this.h);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const s = (y * this.w + x) * 4;
        out.data.set(this.data.subarray(s, s + 4), (y * this.w + (this.w - 1 - x)) * 4);
      }
    return out;
  }
  scale(k) {
    const out = new Surface(this.w * k, this.h * k);
    for (let y = 0; y < out.h; y++)
      for (let x = 0; x < out.w; x++) {
        const s = (Math.floor(y / k) * this.w + Math.floor(x / k)) * 4;
        out.data.set(this.data.subarray(s, s + 4), (y * out.w + x) * 4);
      }
    return out;
  }
  toPNG() {
    const raw = Buffer.alloc((this.w * 4 + 1) * this.h);
    for (let y = 0; y < this.h; y++) {
      raw[y * (this.w * 4 + 1)] = 0;
      Buffer.from(this.data.buffer, y * this.w * 4, this.w * 4).copy(raw, y * (this.w * 4 + 1) + 1);
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", ihdr),
      chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]);
  }
  /** PNG bảng màu 8 bit (không mất nét, nhẹ hơn RGBA khoảng 30 %); quá 256 màu thì trả về bản RGBA. Điểm trong suốt gộp về chỉ mục 0. */
  toPNGBang() {
    const px = new Uint32Array(this.data.buffer, this.data.byteOffset, this.w * this.h);
    const so = new Map([[0, 0]]);
    const raw = Buffer.alloc((this.w + 1) * this.h);
    for (let y = 0, i = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++, i++) {
        const c = this.data[i * 4 + 3] ? px[i] : 0;
        let k = so.get(c);
        if (k === undefined) {
          if (so.size === 256) return this.toPNG();
          so.set(c, (k = so.size));
        }
        raw[y * (this.w + 1) + 1 + x] = k;
      }
    const mau = Buffer.from(Uint32Array.from(so.keys()).buffer);
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(this.w, 0);
    ihdr.writeUInt32BE(this.h, 4);
    ihdr[8] = 8;
    ihdr[9] = 3;
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", ihdr),
      chunk("PLTE", Buffer.from(mau.filter((_, i) => i % 4 !== 3))),
      chunk("tRNS", Buffer.from(mau.filter((_, i) => i % 4 === 3))),
      chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]);
  }
}

/** Giải mã PNG RGBA, RGB hoặc BẢNG MÀU 8 bit không xen kẽ (atlas của repo là RGBA, ảnh chụp của Chrome là RGB: alpha 255, ảnh ô của bản đồ vẽ riêng là bảng màu). */
export function decodePNG(buf) {
  let o = 8;
  const idat = [];
  let w = 0;
  let h = 0;
  let n = 4; // số kênh
  let bang = null; // PLTE (kiểu 3)
  let trong = Buffer.alloc(0); // tRNS của bảng màu: thiếu mục thì đặc
  while (o < buf.length) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString("ascii", o + 4, o + 8);
    if (type === "IHDR") {
      w = buf.readUInt32BE(o + 8);
      h = buf.readUInt32BE(o + 12);
      if (buf[o + 16] !== 8 || ![2, 3, 6].includes(buf[o + 17]) || buf[o + 20] !== 0)
        throw new Error("decodePNG: chỉ nhận RGBA / RGB / bảng màu 8 bit không xen kẽ");
      n = { 2: 3, 3: 1, 6: 4 }[buf[o + 17]];
    } else if (type === "PLTE") bang = buf.subarray(o + 8, o + 8 + len);
    else if (type === "tRNS") trong = buf.subarray(o + 8, o + 8 + len);
    else if (type === "IDAT") idat.push(buf.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  if (n === 1 && !bang) throw new Error("decodePNG: ảnh bảng màu thiếu PLTE");
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const out = new Surface(w, h);
  const bpl = w * n;
  const px = n === 4 ? out.data : new Uint8Array(bpl * h);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (bpl + 1)];
    if (ft === 0) {
      // dòng không lọc (mọi tờ do `toPNGBang` ghi): chép thẳng
      px.set(raw.subarray(y * (bpl + 1) + 1, (y + 1) * (bpl + 1)), y * bpl);
      continue;
    }
    for (let i = 0; i < bpl; i++) {
      const x = raw[y * (bpl + 1) + 1 + i];
      const a = i >= n ? px[y * bpl + i - n] : 0;
      const b = y ? px[(y - 1) * bpl + i] : 0;
      const c = y && i >= n ? px[(y - 1) * bpl + i - n] : 0;
      const v =
        ft === 1 ? x + a : ft === 2 ? x + b : ft === 3 ? x + ((a + b) >> 1) : x + paeth(a, b, c);
      px[y * bpl + i] = v & 255;
    }
  }
  // ghi từng byte, không `set(subarray())`: hai mảng con mỗi điểm làm `check:budget` chậm hàng giây
  const d = out.data;
  if (n === 3)
    for (let i = 0, o4 = 0, o3 = 0; i < w * h; i++, o4 += 4, o3 += 3) {
      d[o4] = px[o3];
      d[o4 + 1] = px[o3 + 1];
      d[o4 + 2] = px[o3 + 2];
      d[o4 + 3] = 255;
    }
  if (n === 1)
    for (let i = 0, o4 = 0; i < w * h; i++, o4 += 4) {
      const m = px[i] * 3;
      d[o4] = bang[m];
      d[o4 + 1] = bang[m + 1];
      d[o4 + 2] = bang[m + 2];
      d[o4 + 3] = trong[px[i]] ?? 255;
    }
  return out;
}
