// Huy hiệu trạng thái TRONG GAME (UI-09; người dùng duyệt 25/12/2026, mục 102.2, #2840). Hình do `giao-dien/ui.mjs` vẽ (cùng mã với bản ở trang duyệt, test `ui-tu-lam.test.ts`);
// `gen-assets.mjs` ghi MỘT dải ngang 32 khung 20x20 vào `public/assets/status/huy-hieu.png` = ĐÚNG hai mẫu đã duyệt `docs/art/tu-lam/UI-09/T.png` (14 trạng thái + phù / dấu của Hỏa) rồi
// `UI-10/T.png` (phù / dấu tám hệ còn lại, duyệt 27/12, #3151); `style.css` cắt bằng `.st-badge.co-hinh::before` theo `--st-i`, `status-badges.ts` đặt lớp `co-hinh` và `--st-i` = chỉ số trong
// `BADGE_FRAME_ORDER`. Test này canh phần NỐI: dải khớp mẫu đã duyệt và mã vẽ, thứ tự khung khớp client, MỌI trạng thái có hình (trạng thái mới thêm vào `STATUSES` làm test đỏ để quyết định: vẽ
// hay khai chưa có hình), hình có hại / có lợi khác HÌNH đế (không chỉ màu), và CSS cắt đúng khung.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { STATUSES } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { BADGE_FRAME_ORDER, BADGE_ICON_SIZE, badgeIconIndex, badgeViews } from "./status-badges";

const SRC = fileURLToPath(new URL(".", import.meta.url));
const DAI = fileURLToPath(new URL("../public/assets/status/huy-hieu.png", import.meta.url));
const MAU_DUYET = ["UI-09", "UI-10"].map((ma) =>
  fileURLToPath(new URL(`../../docs/art/tu-lam/${ma}/T.png`, import.meta.url)),
);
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

/** Trạng thái khai là CHƯA có khung duyệt (ô giữ dạng chữ). */
const CHUA_CO_HINH: string[] = [];

describe("huy hiệu trạng thái trong game (UI-09, #2840)", () => {
  it("thứ tự khung ở client (`BADGE_FRAME_ORDER`) khớp ĐÚNG thứ tự dải của mã vẽ (`HUY_HIEU_THU_TU`), mỗi id có thật trong STATUSES và không trùng", async () => {
    const m = await ui();
    expect(BADGE_FRAME_ORDER).toEqual(m.HUY_HIEU_THU_TU);
    expect(new Set(BADGE_FRAME_ORDER).size).toBe(BADGE_FRAME_ORDER.length);
    expect(BADGE_FRAME_ORDER).toHaveLength(32);
    const ids = new Set(STATUSES.map((s) => s.id));
    for (const id of BADGE_FRAME_ORDER) expect(ids.has(id as never), id).toBe(true);
    BADGE_FRAME_ORDER.forEach((id, i) => expect(badgeIconIndex(id), id).toBe(i));
    expect(badgeIconIndex("khong_co")).toBeNull();
    expect(m.HUY_HIEU.w).toBe(N);
    expect(m.HUY_HIEU.h).toBe(N);
  });

  it("mọi trạng thái trong STATUSES có hình (trừ cái khai ở `CHUA_CO_HINH`): thêm trạng thái mới vào STATUSES thì test đỏ để quyết (vẽ khung hay khai chưa có hình)", () => {
    const thieu = STATUSES.map((s) => s.id as string).filter((id) => badgeIconIndex(id) === null);
    expect(thieu.sort()).toEqual([...CHUA_CO_HINH].sort());
    for (const id of CHUA_CO_HINH) expect(BADGE_FRAME_ORDER, id).not.toContain(id);
  });

  it("assets/status/huy-hieu.png: một dải 32 x 20 x 20, KHỚP TỪNG ĐIỂM với mã vẽ VÀ với hai mẫu đã duyệt nối liền", async () => {
    const m = await ui();
    const f = decode(fs.readFileSync(DAI));
    expect([f.w, f.h]).toEqual([BADGE_FRAME_ORDER.length * N, N]);
    const ve = m.veDaiHuyHieu();
    expect(
      Buffer.from(f.data).equals(Buffer.from(ve.data)),
      "lệch điểm ảnh: chạy `npm run assets -w client`",
    ).toBe(true);
    let x0 = 0;
    for (const tep of MAU_DUYET) {
      const duyet = decode(fs.readFileSync(tep));
      expect(duyet.h, tep).toBe(N);
      for (let y = 0; y < N; y++) {
        const hang = f.data.subarray((y * f.w + x0) * 4, (y * f.w + x0 + duyet.w) * 4);
        const goc = duyet.data.subarray(y * duyet.w * 4, (y + 1) * duyet.w * 4);
        expect(
          Buffer.from(hang).equals(Buffer.from(goc)),
          `hàng ${y} KHÁC mẫu đã duyệt ${tep}`,
        ).toBe(true);
      }
      x0 += duyet.w;
    }
    expect(x0).toBe(f.w);
  });

  it("mỗi khung có hình thật và KHÔNG khung nào trùng khung khác", () => {
    const f = decode(fs.readFileSync(DAI));
    const khung = BADGE_FRAME_ORDER.map((id, i) => {
      const hang: number[] = [];
      let co = 0;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const o = (y * f.w + i * N + x) * 4;
          if (f.data[o + 3]) co++;
          hang.push(f.data[o], f.data[o + 1], f.data[o + 2], f.data[o + 3]);
        }
      expect(co, id).toBeGreaterThan(200); // đế đã 270-302 điểm; khung rỗng là sai
      return hang.join(",");
    });
    expect(new Set(khung).size).toBe(BADGE_FRAME_ORDER.length);
  });

  it("có hại / có lợi khác nhau bằng HÌNH đế: có hại mấu nhọn chỉ XUỐNG, có lợi mấu nhọn chỉ LÊN (không chỉ màu)", () => {
    const f = decode(fs.readFileSync(DAI));
    BADGE_FRAME_ORDER.forEach((id, i) => {
      const harmful = STATUSES.find((s) => s.id === id)!.harmful;
      const tren = alphaAt(f, i, 9, 0) > 0;
      const duoi = alphaAt(f, i, 9, N - 1) > 0;
      if (harmful) expect([tren, duoi], id).toEqual([false, true]);
      else expect([tren, duoi], id).toEqual([true, false]);
    });
  });

  it("mỗi ô có hình mang chỉ số khung của đúng trạng thái đó, kể cả phù / dấu các hệ", () => {
    const views = badgeViews([
      ["burn", 3000],
      ["amp_hoa", 5000, 0.2],
      ["mark_hoa", 4000],
      ["amp_loi", 5000, 0.2],
      ["mark_am", 4000],
    ]);
    // `badgeViews` xếp có hại trước có lợi sau: so theo id, không theo thứ tự đầu vào
    expect(views).toHaveLength(5);
    for (const v of views) expect(v.icon, v.id).toBe(BADGE_FRAME_ORDER.indexOf(v.id));
    expect(views.find((v) => v.id === "amp_loi")!.icon).toBe(28);
    expect(views.find((v) => v.id === "mark_am")!.icon).toBe(31);
  });

  it("CSS: `.st-badge.co-hinh::before` cắt đúng khung 20x20 từ dải, hình đứng cạnh chữ và KHÔNG có chữ (trang trí); ô thường không có `::before`", () => {
    const css = code("style.css");
    const m = /\.st-badge\.co-hinh::before\s*\{([^}]*)\}/.exec(css);
    expect(m, "thiếu khối .st-badge.co-hinh::before").not.toBeNull();
    const kb = m![1];
    expect(kb).toMatch(/content:\s*""/); // không chữ: không vào cây trợ năng, trình đọc màn hình không đọc thêm
    expect(kb).toContain('url("/assets/status/huy-hieu.png")');
    expect(kb).toMatch(new RegExp(`width:\\s*${N}px`));
    expect(kb).toMatch(new RegExp(`height:\\s*${N}px`));
    expect(kb).toMatch(new RegExp(`calc\\(var\\(--st-i,\\s*0\\)\\s*\\*\\s*-${N}px\\)`));
    expect(kb).toContain("image-rendering: pixelated");
    expect(kb).toContain("no-repeat"); // không lặp: khung kế bên không lọt vào ô
    // ô chưa có hình KHÔNG đổi dạng: chỉ `.st-badge.co-hinh` mới là inline-flex, `.st-badge` gốc và `.st-badge::before` trần không có
    expect(css).not.toMatch(/\.st-badge::before/);
    const goc = /(?:^|\n)\.st-badge\s*\{([^}]*)\}/.exec(css);
    expect(goc, "thiếu khối .st-badge").not.toBeNull();
    expect(goc![1]).not.toContain("inline-flex");
    const hinh = /\.st-badge\.co-hinh\s*\{([^}]*)\}/.exec(css);
    expect(hinh![1]).toContain("inline-flex");
  });
});
