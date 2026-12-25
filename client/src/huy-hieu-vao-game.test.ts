// Huy hiệu trạng thái TRONG GAME (UI-09; người dùng duyệt 25/12/2026, mục 102.2, #2840). Hình do `giao-dien/ui.mjs` vẽ (cùng mã với bản ở trang duyệt, test `ui-tu-lam.test.ts`);
// `gen-assets.mjs` ghi MỘT dải ngang 32 khung 20x20 vào `public/assets/status/huy-hieu.png`, `style.css` cắt bằng `.st-badge::before` theo `--st-i`, `status-badges.ts` đặt `--st-i` = chỉ số trong `STATUSES`.
// Test này canh phần NỐI: thứ tự dải khớp `STATUSES` (thêm trạng thái mà quên vẽ khung là đỏ), tệp khớp từng điểm với mã vẽ, hình có hại / có lợi khác HÌNH đế (không chỉ màu), và CSS cắt đúng cỡ.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { STATUSES } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { badgeIconIndex, badgeViews, BADGE_ICON_SIZE } from "./status-badges";

const SRC = fileURLToPath(new URL(".", import.meta.url));
const DAI = fileURLToPath(new URL("../public/assets/status/huy-hieu.png", import.meta.url));
/** CSS bỏ chú thích (lời giải thích có nhắc chữ "content", "url"...). */
const code = (f: string) => fs.readFileSync(`${SRC}${f}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá `Surface.toPNG`). */
function decode(b: Buffer): { w: number; h: number; data: Uint8Array } {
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

interface Ui {
  HUY_HIEU: { w: number; h: number };
  HUY_HIEU_THU_TU: string[];
  veDaiHuyHieu: () => { w: number; h: number; data: Uint8Array };
}
async function ui(): Promise<Ui> {
  // @ts-expect-error mô-đun .mjs của kịch bản không có tệp khai báo kiểu
  return (await import("../scripts/giao-dien/ui.mjs")) as unknown as Ui;
}

const N = BADGE_ICON_SIZE;
/** Điểm (x, y) của khung thứ `i` trên dải: alpha. */
const alphaAt = (d: { w: number; data: Uint8Array }, i: number, x: number, y: number) =>
  d.data[(y * d.w + i * N + x) * 4 + 3];

describe("huy hiệu trạng thái trong game (UI-09, #2840)", () => {
  it("thứ tự khung trên dải khớp ĐÚNG mảng STATUSES (chỉ số `--st-i` = chỉ số trong STATUSES)", async () => {
    const m = await ui();
    expect(m.HUY_HIEU_THU_TU).toEqual(STATUSES.map((s) => s.id));
    expect(new Set(m.HUY_HIEU_THU_TU).size).toBe(STATUSES.length);
    STATUSES.forEach((s, i) => expect(badgeIconIndex(s.id), s.id).toBe(i));
    expect(badgeIconIndex("khong_co")).toBe(0);
    expect(m.HUY_HIEU.w).toBe(N);
    expect(m.HUY_HIEU.h).toBe(N);
  });

  it("assets/status/huy-hieu.png: một dải (số trạng thái x 20) x 20 và KHỚP TỪNG ĐIỂM với mã vẽ", async () => {
    const m = await ui();
    const f = decode(fs.readFileSync(DAI));
    expect([f.w, f.h]).toEqual([STATUSES.length * N, N]);
    const ve = m.veDaiHuyHieu();
    expect(
      Buffer.from(f.data).equals(Buffer.from(ve.data)),
      "lệch điểm ảnh: chạy `npm run assets -w client`",
    ).toBe(true);
  });

  it("mỗi khung có hình thật và KHÔNG khung nào trùng khung khác (phù / dấu của chín hệ khác nhau)", async () => {
    const f = decode(fs.readFileSync(DAI));
    const khung = STATUSES.map((_, i) => {
      const hang: number[] = [];
      let co = 0;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const o = (y * f.w + i * N + x) * 4;
          if (f.data[o + 3]) co++;
          hang.push(f.data[o], f.data[o + 1], f.data[o + 2], f.data[o + 3]);
        }
      expect(co, STATUSES[i].id).toBeGreaterThan(200); // đế đã 270-302 điểm; khung rỗng là sai
      return hang.join(",");
    });
    expect(new Set(khung).size).toBe(STATUSES.length);
  });

  it("có hại / có lợi khác nhau bằng HÌNH đế: có hại mấu nhọn chỉ XUỐNG, có lợi mấu nhọn chỉ LÊN (không chỉ màu)", () => {
    const f = decode(fs.readFileSync(DAI));
    STATUSES.forEach((s, i) => {
      const tren = alphaAt(f, i, 9, 0) > 0;
      const duoi = alphaAt(f, i, 9, N - 1) > 0;
      if (s.harmful) expect([tren, duoi], s.id).toEqual([false, true]);
      else expect([tren, duoi], s.id).toEqual([true, false]);
    });
  });

  it("mỗi ô huy hiệu mang chỉ số khung của đúng trạng thái đó", () => {
    const views = badgeViews([
      ["burn", 3000],
      ["amp_loi", 5000, 0.2],
      ["mark_am", 4000],
    ]);
    // `badgeViews` xếp có hại trước có lợi sau: so theo id, không theo thứ tự đầu vào
    expect(views).toHaveLength(3);
    for (const v of views) expect(v.icon, v.id).toBe(STATUSES.findIndex((s) => s.id === v.id));
  });

  it("CSS: `.st-badge::before` cắt đúng khung 20x20 từ dải, hình đứng cạnh chữ và KHÔNG có chữ (trang trí)", () => {
    const css = code("style.css");
    const m = /\.st-badge::before\s*\{([^}]*)\}/.exec(css);
    expect(m, "thiếu khối .st-badge::before").not.toBeNull();
    const kb = m![1];
    expect(kb).toMatch(/content:\s*""/); // không chữ: không vào cây trợ năng, trình đọc màn hình không đọc thêm
    expect(kb).toContain('url("/assets/status/huy-hieu.png")');
    expect(kb).toMatch(new RegExp(`width:\\s*${N}px`));
    expect(kb).toMatch(new RegExp(`height:\\s*${N}px`));
    expect(kb).toMatch(new RegExp(`calc\\(var\\(--st-i,\\s*0\\)\\s*\\*\\s*-${N}px\\)`));
    expect(kb).toContain("image-rendering: pixelated");
    expect(kb).toContain("no-repeat"); // không lặp: khung kế bên không lọt vào ô
  });
});
