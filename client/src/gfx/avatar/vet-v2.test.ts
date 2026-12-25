// Vệt của hình ghép gói v2 (#2987 mục 4): hình học tờ mới `-len` / `-cheo`, kho tải lười chỉ PNG, và `vetFrameV2` (chọn ô vệt theo `vet` của MỖI khung bảng neo). Đối chiếu với gói THẬT trong
// `client/public/assets` (cỡ tờ PNG, cột nằm trong tờ, hàng có trong họ tờ) nên mã sinh gói đổi hình học mà quên mã đọc là đỏ ngay.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseAnchors, type AvatarAnchors } from "./anchors";
import type { RawImage } from "./compose";
import { fxDrawOf, parseFxSheet } from "./fx-sheet";
import { FxTrailStore } from "./fx-trail";
import {
  VET_V2_BASE_URL,
  VET_V2_SHEETS,
  VET_V2_TINTS,
  VetPlainStore,
  bodyOfSize,
  vetCellOf,
  vetFamilyOf,
  vetFrameV2,
} from "./vet-v2";

const pub = (rel: string) =>
  fileURLToPath(new URL(`../../../public/assets/${rel}`, import.meta.url));
const readJson = (rel: string): any => JSON.parse(fs.readFileSync(pub(rel), "utf8"));
const rawAnchors = (): any => readJson("avatar-v2/40x52/anchors.json");
const parsed = (raw: unknown): AvatarAnchors => {
  const r = parseAnchors(raw);
  if (!r.ok) throw new Error(r.error);
  return r.anchors;
};
/** Bề rộng / chiều cao PNG đọc thẳng từ đầu tệp (IHDR), khỏi giải mã. */
const pngSize = (rel: string): { w: number; h: number } => {
  const b = fs.readFileSync(pub(rel));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
const blank = (w: number, h: number): RawImage => ({
  w,
  h,
  data: new Uint8ClampedArray(w * h * 4),
});
const tick = () => new Promise((r) => setTimeout(r, 0));
const BODY = { w: 40, h: 52 };

/** Kho tờ mới đã nạp xong, ảnh trắng đúng cỡ tờ THẬT. */
async function loadedPlain(): Promise<VetPlainStore> {
  const store = new VetPlainStore({
    baseUrl: VET_V2_BASE_URL,
    size: "40x52",
    decode: async (url) => {
      const name = url.slice(url.lastIndexOf("/") + 1, -4);
      const s = pngSize(`avatar-v2-fx/40x52/${name}.png`);
      return blank(s.w, s.h);
    },
  });
  for (const n of VET_V2_SHEETS) store.get(n);
  await tick();
  return store;
}
/** Kho tờ cũ (`slash`, `cast_*`) đã nạp xong từ JSON thật, ảnh trắng đúng cỡ. */
async function loadedOld(): Promise<FxTrailStore> {
  const store = new FxTrailStore({
    baseUrl: "/assets/avatar-fx/",
    size: "40x52",
    fetchJson: async (url) => readJson(url.replace("/assets/", "")),
    decode: async (url) => {
      const j = parseFxSheet(readJson(url.replace("/assets/", "").replace(/\.png$/, ".json")));
      if (!j.ok) return null;
      return blank(j.sheet.sheet.w, j.sheet.sheet.h);
    },
  });
  for (const n of ["slash", "cast_thrust", "cast_slam", "cast_sweep", "cast_raise", "cast_channel"])
    store.get(n);
  await tick();
  return store;
}

describe("vet-v2: hình học tờ vệt mới", () => {
  it("bodyOfSize chặt chẽ: chỉ `<rộng>x<cao>` số nguyên dương không số 0 đầu", () => {
    expect(bodyOfSize("40x52")).toEqual({ w: 40, h: 52 });
    expect(bodyOfSize("48x64")).toEqual({ w: 48, h: 64 });
    for (const bad of [
      "",
      "40x0",
      "0x52",
      "040x52",
      "40x52x1",
      "40X52",
      "4000x52",
      "../x",
      " 40x52",
    ])
      expect(bodyOfSize(bad), bad).toBeNull();
  });

  it("vetFamilyOf: đúng sáu tờ mới; tờ cũ, tên lạ và khoá nguy hiểm đều không", () => {
    for (const n of VET_V2_SHEETS) expect(vetFamilyOf(n), n).not.toBeNull();
    for (const n of [
      "slash",
      "cast_sweep",
      "evil-len",
      "slash-len2",
      "constructor",
      "__proto__",
      "",
    ])
      expect(vetFamilyOf(n), n).toBeNull();
  });

  it("vetCellOf: `-len` ô 80 x 104 lề 20 x 26 ba hàng; `-cheo` ô 60 x 72 lề 10 x 10 hai hàng (cỡ thân 40 x 52)", () => {
    expect(vetCellOf("slash-len", BODY)).toEqual({
      cell: { w: 80, h: 104 },
      margin: { x: 20, y: 26 },
      rows: 3,
    });
    expect(vetCellOf("cast_thrust-cheo", BODY)).toEqual({
      cell: { w: 60, h: 72 },
      margin: { x: 10, y: 10 },
      rows: 2,
    });
    expect(vetCellOf("slash", BODY)).toBeNull();
  });

  it("ba sắc quy ước của tờ mới = ba sắc của tờ cũ (nhuộm hệ chung một bảng)", () => {
    const j = readJson("avatar-fx/40x52/slash.json");
    const hex = (c: number) => `#${c.toString(16).padStart(6, "0")}`;
    expect(VET_V2_TINTS.map(hex)).toEqual(j.sac);
  });

  it("mọi tờ mới trong gói: bề rộng chia hết cho ô, chiều cao = số hàng x chiều cao ô (mã sinh gói đổi hình học là đỏ)", () => {
    for (const n of VET_V2_SHEETS) {
      const s = pngSize(`avatar-v2-fx/40x52/${n}.png`);
      const g = vetCellOf(n, BODY)!;
      expect(s.w % g.cell.w, `${n} rộng`).toBe(0);
      expect(s.w / g.cell.w, `${n} số cột`).toBeGreaterThanOrEqual(4);
      expect(s.h, `${n} cao`).toBe(g.rows * g.cell.h);
    }
  });
});

describe("vet-v2: khai `vet` của gói thật khớp tờ vệt", () => {
  it("MỌI khung có `vet`: tờ có thật, cột nằm trong tờ, hàng (hướng vẽ) có trong họ tờ", () => {
    const a = parsed(rawAnchors());
    const oldRows = ["down", "right", "up"];
    let n = 0;
    for (const [row, byAnim] of a.frames)
      for (const [anim, list] of byAnim)
        list.forEach((f, i) => {
          const t = f.trail;
          if (!t) return;
          n++;
          const where = `${row}/${anim}[${i}] -> ${t.sheet}`;
          const fam = vetFamilyOf(t.sheet);
          if (fam) {
            const s = pngSize(`avatar-v2-fx/40x52/${t.sheet}.png`);
            expect(fam.dirs, where).toContain(row);
            expect((t.col + 1) * vetCellOf(t.sheet, BODY)!.cell.w, where).toBeLessThanOrEqual(s.w);
          } else {
            expect(oldRows, where).toContain(row);
            const j = parseFxSheet(readJson(`avatar-fx/40x52/${t.sheet}.json`));
            expect(j.ok, where).toBe(true);
            if (j.ok) expect(t.col, where).toBeLessThan(j.sheet.frameCount);
          }
        });
    expect(n).toBeGreaterThan(100); // đủ mọi hướng x mọi đòn
  });

  it("hướng chéo và hướng lên của đòn đánh / niệm LUÔN trỏ vào tờ mới (`-cheo` / `-len`), không bao giờ tờ cũ", () => {
    const a = parsed(rawAnchors());
    for (const row of ["up", "up_right", "down_right"] as const)
      for (const [anim, list] of a.frames.get(row)!)
        for (const f of list) {
          if (!f.trail) continue;
          const isSweepOrSlash = anim === "slash" || anim.startsWith("cast_sweep");
          if (row !== "up" || isSweepOrSlash)
            expect(vetFamilyOf(f.trail.sheet), `${row}/${anim}`).not.toBeNull();
        }
  });
});

describe("vet-v2: VetPlainStore (kho tải lười, chỉ PNG)", () => {
  it("lần đầu trả null và bắt đầu nạp MỘT lần đúng địa chỉ; nạp xong trả ảnh", async () => {
    const urls: string[] = [];
    const store = new VetPlainStore({
      baseUrl: VET_V2_BASE_URL,
      size: "40x52",
      decode: async (u) => (urls.push(u), blank(400, 312)),
    });
    expect(store.get("slash-len")).toBeNull();
    expect(store.get("slash-len")).toBeNull(); // đang nạp: không nạp lần hai
    await tick();
    expect(urls).toEqual(["/assets/avatar-v2-fx/40x52/slash-len.png"]);
    expect(store.get("slash-len")?.w).toBe(400);
  });

  it("`ready` dựng hình học MỘT lần lúc nạp xong và trả đúng một đối tượng mỗi lần (vòng nóng của cảnh không cấp object mới)", async () => {
    const store = await loadedPlain();
    const a = store.ready("slash-len")!;
    expect(store.ready("slash-len")).toBe(a);
    expect(a.sheet.body).toEqual(BODY);
    expect(a.sheet.cell).toEqual({ w: 80, h: 104 });
    expect(a.sheet.tints).toEqual(VET_V2_TINTS);
    expect(store.get("slash-len")).toBe(a.image);
  });

  it("chiều cao sai (không bằng số hàng x chiều cao ô) cũng bị loại như bề rộng sai", async () => {
    const store = new VetPlainStore({
      baseUrl: VET_V2_BASE_URL,
      size: "40x52",
      decode: async () => blank(400, 208), // đủ rộng, nhưng chỉ hai hàng thay vì ba
    });
    store.get("slash-len");
    await tick();
    expect(store.get("slash-len")).toBeNull();
    expect(store.ready("slash-len")).toBeNull();
  });

  it("tên không thuộc sáu tờ và cỡ sai dạng: KHÔNG bao giờ gọi mạng", async () => {
    let calls = 0;
    const mk = (size: string) =>
      new VetPlainStore({
        baseUrl: VET_V2_BASE_URL,
        size,
        decode: async () => (calls++, blank(80, 104)),
      });
    const ok = mk("40x52");
    for (const n of ["slash", "cast_thrust", "../slash-len", "constructor", "x-len", ""])
      expect(ok.get(n), n).toBeNull();
    expect(mk("../40x52").get("slash-len")).toBeNull();
    await tick();
    expect(calls).toBe(0);
  });

  it("ảnh sai hình học (rộng không chia hết ô, cao sai) hoặc nạp lỗi / ném: hỏng, thử lại SAU `retryMs`", async () => {
    let now = 1000;
    let calls = 0;
    let mode: "sai" | "nem" | "dung" = "sai";
    const store = new VetPlainStore({
      baseUrl: VET_V2_BASE_URL,
      size: "40x52",
      retryMs: 500,
      clock: () => now,
      decode: async () => {
        calls++;
        if (mode === "nem") throw new Error("mạng");
        return mode === "sai" ? blank(401, 312) : blank(400, 312);
      },
    });
    expect(store.get("slash-len")).toBeNull();
    await tick();
    expect(store.get("slash-len")).toBeNull(); // hỏng, chưa tới hạn thử lại
    expect(calls).toBe(1);
    now += 499;
    expect(store.get("slash-len")).toBeNull();
    expect(calls).toBe(1);
    now += 2;
    mode = "nem";
    expect(store.get("slash-len")).toBeNull(); // thử lại lần hai (ném)
    await tick();
    expect(calls).toBe(2);
    now += 600;
    mode = "dung";
    store.get("slash-len");
    await tick();
    expect(store.get("slash-len")?.h).toBe(312);
    expect(calls).toBe(3);
  });
});

describe("vet-v2: vetFrameV2 chọn ô vệt theo `vet` của khung", () => {
  it("chém lên / chéo: tờ `slash-len` đúng cột, đúng hàng của hướng, lề 20 x 26, dời theo bảng neo", async () => {
    const a = parsed(rawAnchors());
    const stores = { plain: await loadedPlain(), old: await loadedOld() };
    // down_right, slash, khung 3: ['slash-len', 2, -2, 1]; hàng down_right = thứ ba của `-len` (up, up_right, down_right)
    const f = vetFrameV2(stores, a, "down_right", "slash", 3)!;
    expect(f.sheet).toBe("slash-len");
    expect(f.draw).toEqual({
      sx: 2 * 80,
      sy: 2 * 104,
      sw: 80,
      sh: 104,
      ox: -20,
      oy: -26,
      flipX: false,
    });
    expect([f.dx, f.dy]).toEqual([-2, 1]);
    expect(f.ready.sheet.cell).toEqual({ w: 80, h: 104 });
    expect(f.ready.sheet.margin).toEqual({ x: 20, y: 26 });
    expect(f.ready.sheet.tints).toEqual(VET_V2_TINTS);
    // up, slash, khung 3: ['slash-len', 2, 0, -1]; hàng `up` = đầu tiên
    const up = vetFrameV2(stores, a, "up", "slash", 3)!;
    expect(up.draw.sy).toBe(0);
    expect([up.dx, up.dy]).toEqual([0, -1]);
    expect(up.draw.flipX).toBe(false);
  });

  it("đâm / bổ chéo: tờ `-cheo` hai hàng (down_right, up_right), ô 60 x 72, lề 10 x 10; chiêu bậc cao dùng chung tờ với bậc thường", async () => {
    const a = parsed(rawAnchors());
    const stores = { plain: await loadedPlain() };
    const d = vetFrameV2(stores, a, "down_right", "cast_thrust", 3)!;
    expect(d.sheet).toBe("cast_thrust-cheo");
    expect(d.draw).toEqual({ sx: 60, sy: 0, sw: 60, sh: 72, ox: -10, oy: -10, flipX: false });
    expect([d.dx, d.dy]).toEqual([14, 18]);
    const u = vetFrameV2(stores, a, "up_right", "cast_thrust_cao", 3)!;
    expect(u.sheet).toBe("cast_thrust-cheo");
    expect(u.draw.sy).toBe(72);
    expect([u.dx, u.dy]).toEqual([24, -12]);
  });

  it("hướng trái chéo = hàng PHẢI lật: cùng ô cắt, flipX, `dx` đổi dấu (dx = 0 vẫn ra 0, không -0)", async () => {
    const a = parsed(rawAnchors());
    const stores = { plain: await loadedPlain() };
    const r = vetFrameV2(stores, a, "up_right", "cast_thrust_cao", 3)!;
    const l = vetFrameV2(stores, a, "up_left", "cast_thrust_cao", 3)!;
    expect(l.draw).toEqual({ ...r.draw, flipX: true });
    expect([l.dx, l.dy]).toEqual([-r.dx, r.dy]);
    const z = vetFrameV2(stores, a, "up_left", "cast_slam", 3); // up_right / cast_slam col 1, dx 12: có giá trị khác 0
    expect(z?.draw.flipX).toBe(true);
    const zero = vetFrameV2({ plain: stores.plain }, a, "up_left", "slash", 3)!; // up_right slash: ['slash-len', 2, -2, 0]
    expect(zero.dx).toBe(2);
  });

  it("hướng thẳng dùng tờ CŨ (`slash`, `cast_*`) với CỘT của khung, không phải chỉ số khung thân; trái = lật phải", async () => {
    const a = parsed(rawAnchors());
    const old = await loadedOld();
    const sheet = (n: string) => {
      const j = parseFxSheet(readJson(`avatar-fx/40x52/${n}.json`));
      if (!j.ok) throw new Error(j.error);
      return j.sheet;
    };
    // right, slash, khung 3 của thân v2 -> cột 2 của tờ cũ (khung 3 của thân KHÔNG phải cột 3)
    const f = vetFrameV2({ old }, a, "right", "slash", 3)!;
    expect(f.sheet).toBe("slash");
    expect(f.draw).toEqual(fxDrawOf(sheet("slash"), "right", 2));
    expect(f.draw.sx).toBe(2 * 60);
    const left = vetFrameV2({ old }, a, "left", "slash", 3)!;
    expect(left.draw).toEqual(fxDrawOf(sheet("slash"), "left", 2));
    expect(left.draw.flipX).toBe(true);
    expect(Object.is(left.dx, 0)).toBe(true); // vệt `right/slash` có dx = 0: lật vẫn ra 0, không ra -0
    const thrust = vetFrameV2({ old }, a, "down", "cast_thrust", 3)!;
    expect(thrust.sheet).toBe("cast_thrust");
    expect([thrust.dx, thrust.dy]).toEqual([-2, 8]);
  });

  it("cùng khung + cùng tờ đã nạp + cùng chiều lật trả ĐÚNG một đối tượng (vòng nóng không cấp object); khác chiều lật hoặc khác khung thì khác; kết quả vẫn đúng giá trị", async () => {
    const a = parsed(rawAnchors());
    const stores = { plain: await loadedPlain(), old: await loadedOld() };
    // tờ mới
    const r1 = vetFrameV2(stores, a, "down_right", "slash", 3)!;
    expect(vetFrameV2(stores, a, "down_right", "slash", 3)).toBe(r1);
    const l1 = vetFrameV2(stores, a, "down_left", "slash", 3)!;
    expect(l1).not.toBe(r1);
    expect(vetFrameV2(stores, a, "down_left", "slash", 3)).toBe(l1);
    expect([r1.dx, l1.dx]).toEqual([-2, 2]);
    expect(vetFrameV2(stores, a, "down_right", "slash", 4)).not.toBe(r1);
    // tờ cũ
    const o1 = vetFrameV2(stores, a, "right", "slash", 3)!;
    expect(vetFrameV2(stores, a, "right", "slash", 3)).toBe(o1);
    const ol = vetFrameV2(stores, a, "left", "slash", 3)!;
    expect(ol).not.toBe(o1);
    expect(ol.draw.flipX).toBe(true);
    expect(o1.draw.flipX).toBe(false);
    // kho nạp lại (tờ mới là đối tượng khác): dựng lại, không trả bản cũ của kho trước
    const stores2 = { plain: await loadedPlain() };
    const r2 = vetFrameV2(stores2, a, "down_right", "slash", 3)!;
    expect(r2).not.toBe(r1);
    expect(r2.draw).toEqual(r1.draw);
    expect(r2.ready).not.toBe(r1.ready);
  });

  it("khung không khai vệt, tờ chưa nạp, thiếu kho, cột ngoài tờ, tờ cũ ở hướng chéo, tờ lạ: đều null (không ném)", async () => {
    const a = parsed(rawAnchors());
    const stores = { plain: await loadedPlain(), old: await loadedOld() };
    expect(vetFrameV2(stores, a, "right", "slash", 0)).toBeNull(); // khung 0 không có vệt
    expect(vetFrameV2(stores, a, "right", "slash", 99)).toBeNull(); // số khung lạ
    expect(vetFrameV2(stores, a, "right", "idle", 3)).toBeNull(); // hoạt ảnh không có vệt
    expect(vetFrameV2(stores, a, "right", "khong_co", 3)).toBeNull();
    // chưa nạp (kho mới tinh) -> null, không chặn thân
    const fresh = new VetPlainStore({
      baseUrl: VET_V2_BASE_URL,
      size: "40x52",
      decode: async () => null,
    });
    expect(vetFrameV2({ plain: fresh }, a, "down_right", "slash", 3)).toBeNull();
    // thiếu kho
    expect(vetFrameV2({}, a, "down_right", "slash", 3)).toBeNull();
    expect(vetFrameV2({}, a, "right", "slash", 3)).toBeNull();
    // gói bị sửa: cột ngoài tờ / tờ cũ ở hướng chéo / tờ lạ
    const raw = rawAnchors();
    raw.khung_hinh.down_right.slash[3].vet = ["slash-len", 99, 0, 0];
    expect(vetFrameV2(stores, parsed(raw), "down_right", "slash", 3)).toBeNull();
    raw.khung_hinh.down_right.slash[3].vet = ["slash", 2, 0, 0];
    expect(vetFrameV2(stores, parsed(raw), "down_right", "slash", 3)).toBeNull();
    raw.khung_hinh.down_right.slash[3].vet = ["tro-lang", 2, 0, 0];
    expect(vetFrameV2(stores, parsed(raw), "down_right", "slash", 3)).toBeNull();
    // tờ mới ở HÀNG không có trong họ (`-cheo` không có hàng `down`)
    raw.khung_hinh.down.slash[3].vet = ["cast_thrust-cheo", 1, 0, 0];
    expect(vetFrameV2(stores, parsed(raw), "down", "slash", 3)).toBeNull();
  });
});
