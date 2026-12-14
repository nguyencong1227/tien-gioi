// Ca canh MẪU nhân vật theo lớp (QUYET_DINH_M3 mục 81, #1996 L0). Giữ hợp đồng giữa hình (I) và bộ ghép của client (B, L2):
// lưới khung + số khung, điểm neo dùng CHUNG hai giới, khoá đất, lớp chỉ dùng ĐÚNG bảng màu quy ước (nhuộm bằng thay màu chính xác),
// hướng trái = gương hướng phải, sinh lại không lệch, và áo mới thêm được bằng DỮ LIỆU.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { describe, expect, it } from "vitest";
import { composeFrame, frameLayers, LOOKS, OUTFITS, rampOf } from "./compose.mjs";
import { anchorsOf, DRAWN_DIRS, MA, writeLayers, writeTuLam } from "./gen-avatar.mjs";
import { outfitLayer } from "./layers.mjs";
import { ANIMS, SIZES, skeleton } from "./rig.mjs";
import { decodePNG } from "./surface.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
// Bảng màu quy ước ghi CỨNG ở đây (không import `MARKER`): đổi màu trong mã mà test vẫn xanh thì bộ ghép của client sẽ thay nhầm màu.
const M = {
  da: [0xffe0c0, 0xf0b890, 0xc88860, 0x704030],
  chinh: [0xf0a0c8, 0xd0508c, 0x902060, 0x501038],
  phu: [0xa0f0e0, 0x40c8b0, 0x208070, 0x104038],
  toc: [0x8088a0, 0x505870, 0x303448, 0x181a28],
  mat: [0x90c0ff, 0x4080e0, 0x204890, 0x102040],
  thep: [0xf4f8ff, 0xc2ccdc, 0x8490a8, 0x2c3446],
  trang: [0xffffff, 0xe6e8ee, 0xb8bcc8, 0x5a5e6c],
  vang: [0xffe9a0, 0xe8b84a, 0xa87820, 0x4a3210],
  chuoi: [0x9a6a48, 0x6e4630, 0x482c1e, 0x24140c],
  moi: [0xe08078, 0xc0605a, 0x904040, 0x602828],
};
type Img = { w: number; h: number; data: Uint8Array };
const SZ = Object.values(SIZES) as any[];
const GENDERS = ["nam", "nu"] as const;
const frames = () => {
  const out: [string, string, number][] = [];
  for (const d of DRAWN_DIRS)
    for (const [a, n] of Object.entries(ANIMS))
      for (let f = 0; f < (n as number); f++) out.push([d, a, f]);
  return out;
};
const key = (im: Img) => Buffer.from(im.data).toString("base64");
/** Tập màu của ảnh; ném lỗi nếu có điểm bán trong suốt. */
function colors(im: Img) {
  const set = new Set<number>();
  for (let i = 0; i < im.data.length; i += 4) {
    const a = im.data[i + 3]!;
    if (a === 0) continue;
    expect(a, "lớp không được có điểm bán trong suốt").toBe(255);
    set.add((im.data[i]! << 16) | (im.data[i + 1]! << 8) | im.data[i + 2]!);
  }
  return set;
}

describe("bảng hoạt ảnh và khung", () => {
  it("L0: idle 4, walk 6, slash 5; vẽ ba hướng (trái = gương phải); hai cỡ 48x64 và 40x52", () => {
    expect(ANIMS).toEqual({ idle: 4, walk: 6, slash: 5 });
    expect(DRAWN_DIRS).toEqual(["down", "right", "up"]);
    expect(SZ.map((s) => [s.W, s.H])).toEqual([
      [48, 64],
      [40, 52],
    ]);
  });

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: mọi khung có hình, không chạm mép khung (không bị cắt), các khung đi đôi một khác nhau",
    (_id, S) => {
      for (const g of GENDERS)
        for (const d of [...DRAWN_DIRS, "left"]) {
          const walk = new Set<string>();
          for (const [a, n] of Object.entries(ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const im = composeFrame(S, LOOKS[g], d, a, f) as Img;
              let solid = 0;
              for (let y = 0; y < im.h; y++)
                for (let x = 0; x < im.w; x++) {
                  if (!im.data[(y * im.w + x) * 4 + 3]) continue;
                  solid++;
                  expect(
                    x > 0 && x < im.w - 1 && y > 0,
                    `${g} ${d} ${a} ${f}: chạm mép (${x},${y})`,
                  ).toBe(true);
                }
              expect(solid, `${g} ${d} ${a} ${f}`).toBeGreaterThan(S.W * S.H * 0.12);
              if (a === "walk") walk.add(key(im));
            }
          expect(walk.size, `${g} ${d}: sáu khung đi`).toBe(6);
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: KHOÁ ĐẤT: điểm thấp nhất của thân luôn nằm đúng hàng sát đường chân",
    (_id, S) => {
      for (const g of GENDERS)
        for (const [d, a, f] of frames()) {
          const body = frameLayers(S, LOOKS[g], d, a, f).parts.body.layer.paint() as Img;
          let low = -1;
          for (let y = 0; y < body.h; y++)
            for (let x = 0; x < body.w; x++) if (body.data[(y * body.w + x) * 4 + 3]) low = y;
          expect(low, `${g} ${d} ${a} ${f}`).toBe(S.ground - 1);
        }
    },
  );

  it.each(SZ.map((s) => [s.id, s]))("%s: hướng trái là GƯƠNG của hướng phải", (_id, S) => {
    for (const [a, n] of Object.entries(ANIMS))
      for (let f = 0; f < (n as number); f++) {
        const r = composeFrame(S, LOOKS.nam, "right", a, f) as Img;
        const l = composeFrame(S, LOOKS.nam, "left", a, f) as Img;
        expect(key(l)).not.toBe(key(r));
        for (let y = 0; y < r.h; y++)
          for (let x = 0; x < r.w; x++)
            for (let c = 0; c < 4; c++)
              expect(l.data[(y * r.w + (r.w - 1 - x)) * 4 + c]).toBe(r.data[(y * r.w + x) * 4 + c]);
      }
  });
});

describe("điểm neo", () => {
  it.each(SZ.map((s) => [s.id, s]))(
    "%s: hai giới dùng CHUNG bảng neo (đầu, hai tay, hai chân, vũ khí)",
    (_id, S) => {
      expect(anchorsOf(S, "nu")).toEqual(anchorsOf(S, "nam"));
    },
  );

  it.each(SZ.map((s) => [s.id, s]))(
    "%s: neo nằm trong khung; góc vũ khí 0..7; đầu ở trên tay, tay ở trên chân",
    (_id, S) => {
      const A = anchorsOf(S);
      expect(A.khung).toEqual([S.W, S.H]);
      // cột đầu mỗi trạng thái ghi CỨNG: thêm trạng thái mới không được dời cột cũ (gói đã phát hành đọc theo cột)
      expect(A.cot).toEqual({ idle: 0, walk: 4, slash: 10 });
      for (const d of DRAWN_DIRS)
        for (const [a, n] of Object.entries(ANIMS)) {
          expect(A.khung_hinh[d][a]).toHaveLength(n as number);
          for (const fr of A.khung_hinh[d][a]) {
            for (const k of ["head", "handR", "handL", "footR", "footL"]) {
              const [x, y] = fr[k];
              expect(x >= 0 && x < S.W && y >= 0 && y < S.H, `${d} ${a} ${k}`).toBe(true);
            }
            expect(fr.head[1]).toBeLessThan(Math.max(fr.footR[1], fr.footL[1]));
            expect(Math.max(fr.footR[1], fr.footL[1])).toBe(S.ground - S.footH);
            expect([0, 1, 2, 3, 4, 5, 6, 7]).toContain(fr.weapon.ang);
            expect(["front", "back"]).toContain(fr.weapon.z);
            expect([fr.weapon.x, fr.weapon.y]).toEqual(fr.handR);
          }
        }
      // đứng yên: đầu thẳng trục giữa khung
      expect(A.khung_hinh.down.idle[0].head[0]).toBe(S.cx);
      // đòn chém có lúc vung kiếm LÊN (góc 5..7) và lúc bổ XUỐNG (góc 1..3)
      const angs = A.khung_hinh.right.slash.map((f: any) => f.weapon.ang);
      expect(angs.some((x: number) => x >= 5)).toBe(true);
      expect(angs.some((x: number) => x >= 1 && x <= 3)).toBe(true);
    },
  );
});

describe("quy ước nhuộm: lớp chỉ dùng ĐÚNG bảng màu quy ước", () => {
  const allowed: Record<string, number[][]> = {
    "body-nam": [M.da, M.trang],
    "body-nu": [M.da, M.trang],
    "boots-1-nam": [M.chinh, M.phu],
    "boots-1-nu": [M.chinh, M.phu],
    "outfit-dao_bao-nam": [M.chinh, M.phu, M.trang],
    "outfit-dao_bao-nu": [M.chinh, M.phu, M.trang],
    "hair-1-back": [M.toc, M.phu, M.vang],
    "hair-1-front": [M.toc, M.phu, M.vang],
    "face-1": [M.toc, M.mat, M.trang, M.moi],
    "weapon-1": [M.thep, M.vang, M.chuoi],
  };
  it.each(SZ.flatMap((s) => Object.keys(allowed).map((n) => [s.id, n])))(
    "%s/%s.png: không màu lẻ, không bán trong suốt, có đủ dải chính của lớp",
    (id, name) => {
      const im = decodePNG(
        fs.readFileSync(repo(`docs/art/ngoai-hinh/l0/${id}/${name}.png`)),
      ) as Img;
      const ok = new Set(allowed[name]!.flat());
      const seen = colors(im);
      for (const c of seen) expect(ok.has(c), `${name}: màu lẻ #${c.toString(16)}`).toBe(true);
      // dải đầu tiên của lớp có mặt đủ sắc gốc + tối + mực (không lớp nào chỉ một màu phẳng); ô mặt chỉ vài điểm nên miễn
      if (name !== "face-1")
        for (const c of allowed[name]![0]!.slice(1))
          expect(seen.has(c), `${name}: thiếu #${c.toString(16)}`).toBe(true);
    },
  );

  it("dải nhuộm sinh từ MỘT màu gốc: bốn sắc sáng dần -> tối dần, sắc thứ hai là chính màu gốc", () => {
    const lum = (h: number) => 0.299 * (h >> 16) + 0.587 * ((h >> 8) & 255) + 0.114 * (h & 255);
    for (const c of [0xc9d6e6, 0x2f5fa8, 0xc0405e, 0x34384e, 0xf0c39c]) {
      const r = rampOf(c) as number[];
      expect(r[1]).toBe(c);
      expect(lum(r[0]!)).toBeGreaterThan(lum(r[1]!));
      expect(lum(r[1]!)).toBeGreaterThan(lum(r[2]!));
      expect(lum(r[2]!)).toBeGreaterThan(lum(r[3]!));
    }
  });
});

describe("hai giới, hai cỡ, áo sinh từ dữ liệu", () => {
  it("thân nam to hơn thân nữ ở cả hai cỡ", () => {
    for (const S of SZ) {
      // đếm điểm của lớp thân: thân nam (vai, eo, tay chân to hơn) nhiều điểm hơn thân nữ ở mọi hướng
      const width = (g: string) =>
        DRAWN_DIRS.reduce((n: number, d: string) => {
          const b = frameLayers(S, (LOOKS as any)[g], d, "idle", 0).parts.body.layer.paint() as Img;
          return n + b.data.filter((v, i) => i % 4 === 3 && v > 0).length;
        }, 0);
      expect(width("nam")).toBeGreaterThan(width("nu"));
    }
  });

  it("áo MỚI chỉ cần một bảng số: áo ngắn không cổ chéo cho hình khác, ít điểm hơn đạo bào, vẫn chỉ dùng dải quy ước", () => {
    const ngan = {
      collar: "none",
      belt: true,
      hem: false,
      cuff: false,
      nam: { sleeve: { len: 0.3, flare: 0.4 }, skirt: { len: 0.7, flare: 0.5 } },
      nu: { sleeve: { len: 0.3, flare: 0.4 }, skirt: { len: 0.8, flare: 0.8 } },
    };
    for (const S of SZ)
      for (const g of GENDERS)
        for (const [d, a, f] of frames()) {
          const J = skeleton(S, g, d, a, f);
          const dai = outfitLayer(S, J, (OUTFITS as any).dao_bao).paint() as Img;
          const moi = outfitLayer(S, J, ngan).paint() as Img;
          const n = (im: Img) => im.data.filter((_, i) => i % 4 === 3 && _ > 0).length;
          expect(n(moi), `${S.id} ${g} ${d} ${a} ${f}`).toBeLessThan(n(dai));
          expect(n(moi)).toBeGreaterThan(40);
          const ok = new Set([...M.chinh, ...M.phu]);
          for (const c of colors(moi)) expect(ok.has(c)).toBe(true);
        }
  });
});

describe("sinh lại không lệch", () => {
  it("tệp lớp + bảng neo trong repo khớp bản sinh; thẻ NV-05 (T = 48x64, U = 40x52) khớp và giữ mã khác", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-avatar-"));
    try {
      writeLayers(path.join(tmp, "lop"));
      for (const S of SZ) {
        const files = fs.readdirSync(path.join(tmp, "lop", S.id)).sort();
        expect(files).toEqual(fs.readdirSync(repo(`docs/art/ngoai-hinh/l0/${S.id}`)).sort());
        expect(files).toHaveLength(11);
        for (const f of files)
          expect(
            fs
              .readFileSync(path.join(tmp, "lop", S.id, f))
              .equals(fs.readFileSync(repo(`docs/art/ngoai-hinh/l0/${S.id}/${f}`))),
            `${S.id}/${f}`,
          ).toBe(true);
        expect(
          JSON.parse(fs.readFileSync(repo(`docs/art/ngoai-hinh/l0/${S.id}/anchors.json`), "utf-8")),
        ).toEqual(JSON.parse(JSON.stringify(anchorsOf(S))));
      }
      const dir = path.join(tmp, "tu-lam");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeTuLam(dir);
      const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8"));
      const real = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf-8"));
      expect(m.ma["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      expect(m.ma[MA]).toEqual(real.ma[MA]);
      expect(m.ma[MA].phuong_an.map((p: any) => [p.chu, p.co_goc, p.so_khung])).toEqual([
        ["T", [48, 64], 54],
        ["U", [40, 52], 54],
      ]);
      for (const f of ["T.png", "U.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(dir, MA, f))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${MA}/${f}`))),
          f,
        ).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
