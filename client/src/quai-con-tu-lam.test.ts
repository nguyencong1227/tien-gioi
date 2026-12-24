// Ca canh hai QUÁI CON do trùm triệu hồi (Q-11 Rắn Con, Q-12 Phân Thân Yêu Vương; #1823): game CHƯA có hình riêng cho chúng (client vẽ ảnh dự phòng là một hình elip màu),
// nên bản tự làm (`drawMonsterFrameTuLam` ở `client/scripts/gen-assets.mjs`) chỉ là phương án T ở trang duyệt. Test chạy lệnh xem thử rồi giải mã khung 1x nó ghi ra.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { MONSTERS, SUMMON_ONLY_KINDS } from "@tien-gioi/shared";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG do `Surface.toPNG` ghi (RGBA 8 bit, lọc 0). */
function decode(b: Buffer): Img {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}
const sha = (p: Img) => crypto.createHash("sha256").update(p.data).digest("hex");
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const ASSETS = fileURLToPath(new URL("../public/assets/", import.meta.url));
const REPO_DIR = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
const count = (p: Img, hex: number, where: (x: number, y: number) => boolean = () => true) => {
  let n = 0;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex && where(x, y)) n++;
  return n;
};

const CASES = [
  // Rắn Con: cùng bảng màu Xích Mãng (thân 0xb3262a, vảy vàng 0xe8c25a), mắt hoàng kim
  { id: "ran_con", ma: "Q-11", size: 32, out: 0x2a0a0c, eye: 0xffe066, body: 0xb3262a, me: "mang" },
  // Phân Thân: tím nhạt theo MONSTERS.color (0x9b6fd0), mắt hoàng kim, sừng ngà
  {
    id: "phan_than_yeu_vuong",
    ma: "Q-12",
    size: 36,
    out: 0x24123a,
    eye: 0xffd24c,
    body: 0x7c52b4,
    me: "yeu_vuong",
  },
] as const;

let img: Record<string, Img>;
let dir = "";
let made: Record<string, { phuong_an: Record<string, unknown>[] }> = {};
beforeAll(() => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-quai-con-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", tmp], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(tmp))
    if (/^(con-|Q-1[12]-|mang-moi-|yeu_vuong-moi-)/.test(f))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(tmp, f)));
  fs.rmSync(tmp, { recursive: true, force: true });
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-quai-con-duyet-"));
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", dir], { stdio: "pipe" });
  made = (
    JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as { ma: typeof made }
  ).ma;
  return () => fs.rmSync(dir, { recursive: true, force: true });
}, 120000);

describe.each(CASES)("quái con $id ($ma)", ({ id, ma, size, out, eye, body, me }) => {
  const f = (s: number) => img[`con-${id}-${s}`]!;

  it("là quái chỉ do trùm gọi và game CHƯA có hình riêng: không có khung trong atlas chính (bản tự làm không thay hình nào)", () => {
    expect(SUMMON_ONLY_KINDS).toContain(id);
    const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
      frames: Record<string, unknown>;
    };
    expect(Object.keys(atlas.frames).filter((k) => k.startsWith(`mon-${id}`))).toEqual([]);
  });

  it("khung vuông vừa bán kính va chạm (thân không chạm mép, đường kính va chạm lọt trong khung), nhỏ hơn hẳn trùm mẹ", () => {
    const r = MONSTERS.find((m) => m.id === id)!.radius;
    for (const s of [0, 1]) {
      const p = f(s);
      expect([p.w, p.h]).toEqual([size, size]);
      expect(size).toBeGreaterThanOrEqual(r * 2);
      for (let i = 0; i < size; i++) {
        expect(solid(p, 0, i) || solid(p, size - 1, i), `cột mép ${i}`).toBe(false);
        expect(solid(p, i, 0) || solid(p, i, size - 1), `hàng mép ${i}`).toBe(false);
      }
    }
    expect(size).toBeLessThanOrEqual(img[`${me}-moi-0`]!.w / 2);
  });

  it("cùng phong cách với bộ quái: viền tối quanh thân, mắt sáng, hai nhịp khác nhau nhưng cùng một con", () => {
    const p = f(0);
    let edge = 0;
    for (let y = 1; y < size - 1; y++)
      for (let x = 1; x < size - 1; x++) {
        if (!solid(p, x, y)) continue;
        const open =
          !solid(p, x - 1, y) || !solid(p, x + 1, y) || !solid(p, x, y - 1) || !solid(p, x, y + 1);
        if (!open) continue;
        edge++;
        expect(hexAt(p, x, y), `(${x}, ${y})`).toBe(out);
      }
    expect(edge).toBeGreaterThan(40);
    for (const s of [0, 1]) {
      expect(count(f(s), eye)).toBeGreaterThanOrEqual(2);
      expect(count(f(s), body)).toBeGreaterThanOrEqual(40);
    }
    expect(sha(f(0))).not.toBe(sha(f(1)));
    const n = (q: Img) => {
      let k = 0;
      for (let i = 3; i < q.data.length; i += 4) if (q.data[i] === 255) k++;
      return k;
    };
    expect(Math.abs(n(f(0)) - n(f(1))) / n(f(0))).toBeLessThan(0.12);
  });

  it("trang duyệt: T.png là dải hai nhịp đúng hình tự làm; tệp trong repo khớp bản sinh; chú thích <= 200 ký tự", () => {
    const e = made[ma]!;
    // Q-11 còn có phương án U (nhiều khung, mục 97) do bộ sinh `quai-khung/` ghi: bộ sinh này chỉ giữ lại, `quai-khung.test.ts` kiểm
    expect(e.phuong_an.filter((p) => p.chu !== "U")).toHaveLength(1);
    expect(e.phuong_an[0]).toMatchObject({
      chu: "T",
      anh: `${ma}/T.png`,
      co_goc: [size, size],
      so_khung: 2,
    });
    expect((e.phuong_an[0]!.chu_thich as string).length).toBeLessThanOrEqual(200);
    const strip = decode(fs.readFileSync(path.join(dir, ma, "T.png")));
    expect([strip.w, strip.h]).toEqual([size * 2, size]);
    for (const s of [0, 1]) {
      const cut = new Uint8Array(size * size * 4);
      for (let y = 0; y < size; y++) {
        const src = (y * strip.w + s * size) * 4;
        cut.set(strip.data.subarray(src, src + size * 4), y * size * 4);
      }
      expect(sha({ w: size, h: size, data: cut }), `nhịp ${s}`).toBe(sha(f(s)));
    }
    const repo = (
      JSON.parse(fs.readFileSync(path.join(REPO_DIR, "manifest.json"), "utf-8")) as {
        ma: typeof made;
      }
    ).ma;
    const chiT = (x: typeof e) => ({ ...x, phuong_an: x.phuong_an.filter((q) => q.chu !== "U") });
    expect(chiT(repo[ma]!)).toEqual(chiT(e));
    expect(
      fs
        .readFileSync(path.join(REPO_DIR, ma, "T.png"))
        .equals(fs.readFileSync(path.join(dir, ma, "T.png"))),
    ).toBe(true);
  });
});

describe("nét riêng của từng quái con", () => {
  it("Rắn Con là rắn NON: không sừng vàng trên đầu (vàng chỉ là vài vảy trên thân, y >= 17), có bụng ngà trên cổ, lưỡi bán trong trước mõm", () => {
    for (const s of [0, 1]) {
      const p = img[`con-ran_con-${s}`]!;
      expect(count(p, 0xe8c25a, (_x, y) => y < 17)).toBe(0);
      expect(count(p, 0xe8c25a)).toBeGreaterThanOrEqual(4);
      expect(count(p, 0xf0d9a0)).toBeGreaterThanOrEqual(3);
      let tongue = 0;
      for (let y = 6; y <= 14; y++)
        for (let x = 28; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          if (p.data[i]! > 200 && p.data[i + 1]! < 120 && p.data[i + 3]! > 0) {
            tongue++;
            expect(p.data[i + 3]).not.toBe(255);
          }
        }
      expect(tongue, `nhịp ${s}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("Phân Thân: hai sừng ngà tách rời, KHÔNG có chân (đáy thân là các vệt ma khí nhọn: hàng sát đáy hẹp hơn hẳn thân), có đốm ma khí bán trong", () => {
    for (const s of [0, 1]) {
      const p = img[`con-phan_than_yeu_vuong-${s}`]!;
      const runs = (y: number) => {
        let n = 0;
        let prev = false;
        for (let x = 0; x < p.w; x++) {
          const c = solid(p, x, y);
          if (c && !prev) n++;
          prev = c;
        }
        return n;
      };
      const width = (y: number) => {
        let n = 0;
        for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
        return n;
      };
      expect(runs(6 + s), `sừng, nhịp ${s}`).toBe(2);
      expect(count(p, 0xe8d9f5, (_x, y) => y <= 12)).toBeGreaterThanOrEqual(14);
      let bottom = 0;
      for (let y = 0; y < p.h; y++) if (width(y) > 0) bottom = y;
      expect(width(bottom - 1)).toBeLessThanOrEqual(width(21) / 3);
      let wisp = 0;
      for (let y = 24; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          if (p.data[i + 3]! > 0 && p.data[i + 3]! < 255 && p.data[i + 2]! > 150) wisp++;
        }
      expect(wisp, `ma khí, nhịp ${s}`).toBeGreaterThanOrEqual(20);
    }
  });
});
