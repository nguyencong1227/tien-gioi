// Bảng neo v2 (QUYET_DINH_M3 mục 108.3): ba trường TÙY CHỌN mỗi khung (`doi`, `huong`, `lech_vet`) cho động tác ra chiêu cử động cả người; bản 1 chạy y như cũ.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  ANCHORS_VERSION,
  frameShift,
  frameShiftInto,
  parseAnchors,
  type AvatarAnchors,
  type FrameShift,
} from "./anchors";
import { toV2 } from "./anchors-v2-fixture";
import { composeFrame, type RawImage } from "./compose";
import { composeRowInto, rowFrameCount } from "./row-compose";

const rawOf = () =>
  JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL("../../../public/assets/avatar/40x52/anchors.json", import.meta.url)),
      "utf8",
    ),
  );
const ok = (raw: unknown): AvatarAnchors => {
  const r = parseAnchors(raw);
  if (!r.ok) throw new Error(r.error);
  return r.anchors;
};
const frame0 = (raw: any, d = "down", anim = "idle", i = 0) => raw.khung_hinh[d][anim][i];

describe("anchors v2: trường tuỳ chọn", () => {
  it("bộ ghép hiểu phiên bản 2; gói bản 1 hiện tại (không có trường mới) đọc ra KHÔNG nhóm, KHÔNG chéo, KHÔNG shift / facing / mirror / trail", () => {
    expect(ANCHORS_VERSION).toBe(2);
    const a = ok(rawOf());
    expect(a.groups.size).toBe(0);
    expect(a.ms.size).toBe(0);
    expect(a.diagonals).toBe(false);
    for (const v of a.anims.values()) expect(v.group).toBeNull();
    let n = 0;
    for (const byAnim of a.frames.values())
      for (const list of byAnim.values())
        for (const f of list) {
          expect(f.shift).toBeUndefined();
          expect(f.facing).toBeUndefined();
          expect(f.mirror).toBeUndefined();
          expect(f.trail).toBeUndefined();
          n++;
        }
    expect(n).toBeGreaterThan(100);
  });

  it("đọc `doi` 3 hoặc 4 phần tử (can mặc định 0), `huong`, `lat`, `vet` (bản 2, và cả bản 1 có trường thừa vì trường tuỳ chọn)", () => {
    for (const ver of [1, 2]) {
      const raw = rawOf();
      raw.phien_ban = ver;
      Object.assign(frame0(raw, "right", "slash", 2), {
        doi: [3, -2, 5, -1],
        huong: "up",
        lat: true,
        vet: ["slash-len", 4, -4, 1],
      });
      Object.assign(frame0(raw, "right", "slash", 3), { doi: [1, 2, 3], lat: false });
      const l = ok(raw).frames.get("right")!.get("slash")!;
      expect(l[2]!.shift).toEqual({ x: 3, y: -2, lift: 5, can: -1 });
      expect(l[2]!.facing).toBe("up");
      expect(l[2]!.mirror).toBe(true);
      expect(l[2]!.trail).toEqual({ sheet: "slash-len", col: 4, dx: -4, dy: 1 });
      expect(l[3]!.shift).toEqual({ x: 1, y: 2, lift: 3, can: 0 });
      expect(l[3]!.mirror).toBeUndefined(); // `lat: false` = không lật
    }
  });

  const bad = (name: string, patch: Record<string, unknown>, want: RegExp) =>
    it(`từ chối: ${name}`, () => {
      const raw = rawOf();
      Object.assign(frame0(raw), patch);
      const r = parseAnchors(raw);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toMatch(want);
    });
  bad("`doi` thiếu phần tử", { doi: [1, 2] }, /doi/);
  bad("`doi` thừa phần tử", { doi: [1, 2, 3, 4, 5] }, /doi/);
  bad("`doi` không phải số nguyên", { doi: [1.5, 2, 3] }, /doi/);
  bad("`doi` quá lớn", { doi: [999, 0, 0] }, /doi/);
  bad("`doi` có phần rời đất âm", { doi: [0, 0, -1] }, /doi/);
  bad("`doi` có `can` không nguyên", { doi: [0, 0, 0, "a"] }, /can/);
  bad("`doi` không phải mảng", { doi: "3,4,5" }, /doi/);
  bad("`huong` ngoài `huong_ve` (left là gương, không phải hàng)", { huong: "left" }, /huong/);
  bad("`huong` lạ", { huong: "constructor" }, /huong/);
  bad("`huong` không phải chuỗi", { huong: 2 }, /huong/);
  bad("`lat` không phải boolean", { lat: 1 }, /lat/);
  bad("`vet` sai dạng", { vet: ["slash", 1] }, /vet/);
  bad("`vet` tên tờ lạ", { vet: ["../x", 1, 0, 0] }, /vet/);
  bad("`vet` cột âm", { vet: ["slash", -1, 0, 0] }, /vet/);
  bad("`vet` dời quá lớn", { vet: ["slash", 1, 500, 0] }, /vet/);
  bad("`vet` không phải mảng", { vet: "slash" }, /vet/);

  it("`huong` chỉ nhận hướng CÓ trong `huong_ve` của chính tệp (tệp chỉ có hai hàng thì hướng thứ ba bị từ chối)", () => {
    const raw = rawOf();
    raw.huong_ve = ["down", "right"];
    delete raw.khung_hinh.up;
    delete raw.thu_tu_lop.up;
    Object.assign(frame0(raw), { huong: "up" });
    expect(parseAnchors(raw).ok).toBe(false);
    Object.assign(frame0(raw), { huong: "right" });
    expect(parseAnchors(raw).ok).toBe(true);
  });
});

describe("anchors v2: nhóm tờ, hàng chéo, ms", () => {
  it("gói v2 giả: năm hàng, `tam_huong` -> diagonals; hai nhóm với `cot` đếm lại từ 0, mỗi hoạt ảnh biết nhóm của mình; `ms` đọc ra", () => {
    const a = ok(toV2(rawOf()));
    expect(a.dirs).toEqual(["down", "right", "up", "down_right", "up_right"]);
    expect(a.diagonals).toBe(true);
    expect([...a.groups.keys()]).toEqual(["co_ban", "chieu"]);
    expect(a.anims.get("idle")).toMatchObject({ col: 0, group: "co_ban" });
    expect(a.anims.get("slash")).toMatchObject({ col: 0, group: "chieu" }); // đếm lại từ 0 ở nhóm kế
    expect(a.anims.get("cast_thrust")!.col).toBe(a.anims.get("slash")!.count);
    expect(a.ms.get("walk")).toBe(50);
    expect(a.frames.get("down_right")!.get("idle")).toHaveLength(a.anims.get("idle")!.count);
    expect(a.order.get("up_right")).toEqual(a.order.get("up"));
  });

  it("`tam_huong` thiếu hoặc false -> diagonals false dù có hàng chéo; `true` mà thiếu hàng chéo -> false (không bật khi chưa đủ)", () => {
    const x = toV2(rawOf());
    delete x.tam_huong;
    expect(ok(x).diagonals).toBe(false);
    x.tam_huong = false;
    expect(ok(x).diagonals).toBe(false);
    const y = rawOf();
    y.tam_huong = true;
    expect(ok(y).diagonals).toBe(false);
    y.tam_huong = "yes";
    expect(parseAnchors(y).ok).toBe(false);
  });

  const badV2 = (name: string, fn: (a: any) => void, want: RegExp) =>
    it(`từ chối: ${name}`, () => {
      const a = toV2(rawOf());
      fn(a);
      const r = parseAnchors(a);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toMatch(want);
    });
  badV2("hoạt ảnh thuộc hai nhóm", (a) => a.nhom.chieu.push("idle"), /hai nhóm/);
  badV2(
    "hoạt ảnh không thuộc nhóm nào",
    (a) => (a.nhom.co_ban = a.nhom.co_ban.slice(1)),
    /không thuộc nhóm/,
  );
  badV2("nhóm chứa hoạt ảnh lạ", (a) => a.nhom.co_ban.push("khong_co"), /hoạt ảnh lạ/);
  badV2("tên nhóm lạ", (a) => (a.nhom["../x"] = ["idle"]), /tên nhóm/);
  badV2("nhóm rỗng", (a) => (a.nhom.chieu = []), /danh sách/);
  badV2("hai hoạt ảnh CÙNG nhóm chồng cột", (a) => (a.cot.walk = 2), /chồng cột/);
  badV2("`ms` của hoạt ảnh lạ", (a) => (a.ms.khong_co = 50), /ms/);
  badV2("`ms` ngoài khoảng", (a) => (a.ms.idle = 5), /ms/);
  badV2("`ms` không nguyên", (a) => (a.ms.idle = 50.5), /ms/);

  it("`cot` trùng giữa HAI nhóm khác nhau là hợp lệ (mỗi nhóm một tờ, đếm lại từ 0)", () => {
    const a = toV2(rawOf());
    expect(a.cot.idle).toBe(a.cot.slash); // cả hai bằng 0
    expect(parseAnchors(a).ok).toBe(true);
    // gói bản 1 không có nhóm: chồng cột vẫn bị từ chối như cũ
    const b = rawOf();
    b.cot.walk = 2;
    expect(parseAnchors(b).ok).toBe(false);
  });
});

describe("frameShift", () => {
  const a = () => {
    const raw = toV2(rawOf());
    Object.assign(frame0(raw, "right", "slash", 1), { doi: [4, 3, 6, 2] });
    Object.assign(frame0(raw, "down", "slash", 1), { doi: [-2, 1, 0] });
    Object.assign(frame0(raw, "down_right", "slash", 1), { doi: [5, 0, 0, 1] });
    Object.assign(frame0(raw, "right", "slash", 2), { doi: [4, 0, 0, 2], lat: true });
    return ok(raw);
  };
  it("hướng phải giữ dấu; trái LẬT dấu dx và can; y = dy - cao; bóng = (dx + can, dy), không theo cao; hàng chéo và hướng chéo trái cùng luật", () => {
    const an = a();
    expect(frameShift(an, "right", "slash", 1)).toEqual({
      x: 4,
      y: -3,
      lift: 6,
      bongX: 6,
      bongY: 3,
    });
    expect(frameShift(an, "left", "slash", 1)).toEqual({
      x: -4,
      y: -3,
      lift: 6,
      bongX: -6,
      bongY: 3,
    });
    expect(frameShift(an, "down", "slash", 1)).toEqual({
      x: -2,
      y: 1,
      lift: 0,
      bongX: -2,
      bongY: 1,
    });
    expect(frameShift(an, "down_right", "slash", 1)).toEqual({
      x: 5,
      y: 0,
      lift: 0,
      bongX: 6,
      bongY: 0,
    });
    expect(frameShift(an, "down_left", "slash", 1)).toEqual({
      x: -5,
      y: 0,
      lift: 0,
      bongX: -6,
      bongY: 0,
    });
  });
  it("khung `lat` (đã lật trong bộ vẽ) đổi dấu thêm một lần: hướng phải -> dấu âm; hướng trái + `lat` -> hai lần lật triệt tiêu", () => {
    const an = a();
    expect(frameShift(an, "right", "slash", 2)).toEqual({
      x: -4,
      y: 0,
      lift: 0,
      bongX: -6,
      bongY: 0,
    });
    expect(frameShift(an, "left", "slash", 2)).toEqual({ x: 4, y: 0, lift: 0, bongX: 6, bongY: 0 });
  });
  it("không có `doi`, hoạt ảnh lạ, khung ngoài số khung, hướng không có: không dời gì, không ném", () => {
    const an = a();
    const zero = { x: 0, y: 0, lift: 0, bongX: 0, bongY: 0 };
    expect(frameShift(an, "up", "slash", 1)).toEqual(zero);
    expect(frameShift(an, "right", "slash", 0)).toEqual(zero);
    expect(frameShift(an, "right", "khong_co", 1)).toEqual(zero);
    expect(frameShift(an, "right", "constructor", 1)).toEqual(zero);
    expect(frameShift(an, "right", "slash", 99)).toEqual(zero);
    expect(frameShift(an, "right", "slash", -1)).toEqual(zero);
    // gói bản 1 không có hàng chéo: hướng chéo -> không dời, không ném
    expect(frameShift(ok(rawOf()), "down_right", "slash", 1)).toEqual(zero);
  });

  it("frameShiftInto: ghi vào đối tượng đưa vào (không cấp object), trả true khi khung có `doi` và false + về 0 khi không; khớp `frameShift` ở MỌI khung, MỌI hướng tám phía của gói THẬT", () => {
    const an = a();
    const out: FrameShift = { x: 9, y: 9, lift: 9, bongX: 9, bongY: 9 };
    expect(frameShiftInto(out, an, "left", "slash", 1)).toBe(true);
    expect(out).toEqual(frameShift(an, "left", "slash", 1));
    // khung không có `doi`: về 0 hết (không giữ giá trị của lần trước), trả false
    expect(frameShiftInto(out, an, "up", "slash", 1)).toBe(false);
    expect(out).toEqual({ x: 0, y: 0, lift: 0, bongX: 0, bongY: 0 });
    expect(frameShiftInto(out, an, "right", "khong_co", 1)).toBe(false);
    expect(frameShiftInto(out, an, "right", "constructor", 0)).toBe(false);
    // gói thật của game: mọi hướng x mọi hoạt ảnh x mọi khung
    const real = ok(
      JSON.parse(
        fs.readFileSync(
          fileURLToPath(
            new URL("../../../public/assets/avatar-v2/40x52/anchors.json", import.meta.url),
          ),
          "utf8",
        ),
      ),
    );
    let withShift = 0;
    for (const dir of [
      "down",
      "up",
      "left",
      "right",
      "down_right",
      "down_left",
      "up_right",
      "up_left",
    ] as const)
      for (const [anim, v] of real.anims)
        for (let f = 0; f < v.count; f++) {
          const want = frameShift(real, dir, anim, f);
          const got = frameShiftInto(out, real, dir, anim, f);
          expect(out, `${dir}/${anim}[${f}]`).toEqual(want);
          if (got) withShift++;
        }
    expect(withShift).toBeGreaterThan(400); // 465 khung có `doi` x 2 phía (phải + trái) trở lên
  });
});

describe("bộ ghép theo `huong` của khung", () => {
  const solid = (w: number, h: number, rgb: number): RawImage => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      data[i * 4] = rgb >> 16;
      data[i * 4 + 1] = (rgb >> 8) & 255;
      data[i * 4 + 2] = rgb & 255;
      data[i * 4 + 3] = 255;
    }
    return { w, h, data };
  };
  /** Tờ ô đầu 3 hàng, mỗi hàng một màu riêng: biết hàng nào được đọc. */
  const rows = (w: number, hTile: number, colors: number[]): RawImage => {
    const im = solid(w, hTile * colors.length, 0);
    colors.forEach((c, r) => {
      for (let y = 0; y < hTile; y++)
        for (let x = 0; x < w; x++) {
          const o = ((r * hTile + y) * w + x) * 4;
          im.data[o] = c >> 16;
          im.data[o + 1] = (c >> 8) & 255;
          im.data[o + 2] = c & 255;
        }
    });
    return im;
  };
  const px = (im: RawImage, x: number, y: number) => {
    const o = (y * im.w + x) * 4;
    return (im.data[o]! << 16) | (im.data[o + 1]! << 8) | im.data[o + 2]!;
  };

  it("thứ tự lớp theo `huong`: hướng `down` thân vẽ TRÊN tóc sau; khung đặt `huong: up` thì tóc sau lên TRÊN thân; không có `huong` thì như cũ", () => {
    const raw = rawOf();
    const an0 = ok(raw);
    const T = an0.headTile;
    const [hx, hy] = frame0(raw).head as [number, number];
    const images = {
      body: solid(an0.frame.w * 60, an0.frame.h * 3, 0xff0000),
      hairBack: solid(T.w * 2, T.h * 3, 0x0000ff),
    };
    const at = [hx, hy] as const; // tâm đầu: tóc sau phủ vùng này, thân phủ cả khung
    const base = composeFrame(an0, images, {}, "down", "idle", 0)!;
    expect(px(base, at[0], at[1])).toBe(0xff0000);
    Object.assign(frame0(raw), { huong: "up" });
    const up = composeFrame(ok(raw), images, {}, "down", "idle", 0)!;
    expect(px(up, at[0], at[1])).toBe(0x0000ff);
    // hàng hình của thân KHÔNG đổi theo `huong`: chỗ chỉ có thân (xa đầu) vẫn đỏ
    expect(px(up, 2, an0.frame.h - 3)).toBe(0xff0000);
  });

  it("hàng ô đầu theo `huong`: mặt đọc hàng của hướng nhìn riêng (right = hàng 1) thay vì hàng của động tác (down = hàng 0)", () => {
    const raw = rawOf();
    const an0 = ok(raw);
    const T = an0.headTile;
    const face = rows(T.w * 4, T.h, [0x00ff00, 0xffff00, 0xff00ff]);
    const [hx, hy] = frame0(raw).head as [number, number];
    const images = { face };
    const base = composeFrame(an0, images, {}, "down", "idle", 0)!;
    expect(px(base, hx, hy)).toBe(0x00ff00);
    Object.assign(frame0(raw), { huong: "right" });
    const right = composeFrame(ok(raw), images, {}, "down", "idle", 0)!;
    expect(px(right, hx, hy)).toBe(0xffff00);
  });

  it("khung `lat` ghép xong thì LẬT NGANG cả khung (khác không `lat` đúng bằng gương); hướng trái + `lat` lật hai lần = như hướng phải không `lat`", () => {
    const raw = rawOf();
    const an0 = ok(raw);
    // thân là một dải màu chạy theo x: cột x có màu (x + 1) để phân biệt phải / trái
    const body = solid(an0.frame.w * 60, an0.frame.h * 3, 0);
    for (let y = 0; y < body.h; y++)
      for (let x = 0; x < body.w; x++) {
        const o = (y * body.w + x) * 4;
        body.data[o] = (x % an0.frame.w) + 1;
        body.data[o + 3] = 255;
      }
    const images = { body };
    const base = composeFrame(an0, images, {}, "right", "idle", 0)!;
    Object.assign(frame0(raw, "right", "idle", 0), { lat: true });
    const an1 = ok(raw);
    const lat = composeFrame(an1, images, {}, "right", "idle", 0)!;
    const w = an0.frame.w;
    for (const y of [3, 20, 40])
      for (let x = 0; x < w; x++) expect(px(lat, x, y), `(${x},${y})`).toBe(px(base, w - 1 - x, y));
    // hướng trái + lat: hai lần lật triệt tiêu, bằng hướng phải không lat
    const leftLat = composeFrame(an1, images, {}, "left", "idle", 0)!;
    for (const y of [3, 20, 40])
      for (let x = 0; x < w; x++) expect(px(leftLat, x, y)).toBe(px(base, x, y));
    // hướng chéo trái (down_left) của gói v2 lật hàng down_right
    const v2 = ok(toV2(rawOf()));
    const dl = composeFrame(v2, images, {}, "down_left", "idle", 0)!;
    const dr = composeFrame(v2, images, {}, "down_right", "idle", 0)!;
    for (const y of [3, 20, 40])
      for (let x = 0; x < w; x++) expect(px(dl, x, y)).toBe(px(dr, w - 1 - x, y));
  });
});

describe("hàng ghép với hướng chéo (gói v2)", () => {
  it("`rowFrameCount` đếm theo hàng chéo, `down_left` / `up_left` đếm theo hàng chéo phải; gói bản 1 (không có hàng chéo) trả 0, không ném", () => {
    const v2 = ok(toV2(rawOf()));
    const n = v2.anims.get("walk")!.count;
    for (const d of ["down_right", "down_left", "up_right", "up_left", "left", "down"] as const)
      expect(rowFrameCount(v2, d, "walk"), d).toBe(n);
    expect(rowFrameCount(v2, "down_right", "khong_co")).toBe(0);
    const v1 = ok(rawOf());
    for (const d of ["down_right", "down_left", "up_right", "up_left"] as const)
      expect(rowFrameCount(v1, d, "walk"), d).toBe(0);
  });

  it("`composeRowInto` ghép đủ khung của hàng chéo; hướng chéo trái = gương từng khung của hàng chéo phải; hướng lạ ghi 0 khung", () => {
    const v2 = ok(toV2(rawOf()));
    const n = v2.anims.get("walk")!.count;
    const fw = v2.frame.w;
    const body = {
      w: v2.frame.w * 60,
      h: v2.frame.h * 5,
      data: new Uint8ClampedArray(v2.frame.w * 60 * v2.frame.h * 5 * 4),
    } as RawImage;
    for (let y = 0; y < body.h; y++)
      for (let x = 0; x < body.w; x++) {
        const o = (y * body.w + x) * 4;
        body.data[o] = (x % fw) + 1;
        body.data[o + 3] = 255;
      }
    const mk = (): RawImage => ({
      w: fw * n,
      h: v2.frame.h,
      data: new Uint8ClampedArray(fw * n * v2.frame.h * 4),
    });
    const r = mk();
    const l = mk();
    expect(composeRowInto(r, 0, 0, v2, { body }, {}, "down_right", "walk")).toBe(n);
    expect(composeRowInto(l, 0, 0, v2, { body }, {}, "down_left", "walk")).toBe(n);
    for (let f = 0; f < n; f++)
      for (const y of [5, 30])
        for (let x = 0; x < fw; x++) {
          const o = (y * r.w + f * fw + x) * 4;
          const m = (y * l.w + f * fw + (fw - 1 - x)) * 4;
          expect(l.data[m], `${f},${x},${y}`).toBe(r.data[o]);
        }
    expect(composeRowInto(mk(), 0, 0, v2, { body }, {}, "constructor" as never, "walk")).toBe(0);
  });
});
