/**
 * Ca canh NHẤP NHÁY giao diện (người dùng báo 24/12, QUYET_DINH_M3 mục 94 điểm 5): lớp `gd-tulam` trên `<html>` phải ĐÚNG ngay từ lần vẽ đầu, không đợi gói JS (~0,75 MB) chạy.
 * - Bật mặc định: `index.html` mang SẴN `class="gd-tulam"` (bản v0.7.0 trở xuống gắn lớp trong `main.ts`: Chrome thật, mạng 1,5 Mbps, lần vẽ đầu ở 1,4 s
 *   mà lớp vào lúc 3,3 s = ~1,9 s giao diện cũ rồi mới nhảy sang bản tự làm).
 * - Cửa thoát `?gd=cu`: một đoạn NỘI TUYẾN ở `<head>` gỡ lớp trước khi trình duyệt vẽ (nếu để `main.ts` gỡ thì bản tự làm hiện ~1 s rồi mới nhảy về bản cũ).
 * Đoạn nội tuyến chạy THẬT ở đây với bảng đầu vào chung của `parseGdTuLam`, nên hai bên (mã TS và HTML) không thể lệch luật.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GD_TU_LAM_CLASS, parseGdTuLam } from "./gd-variant";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

/** Các thẻ `<script>` của index.html theo thứ tự xuất hiện. */
const SCRIPTS = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => ({
  attrs: m[1],
  body: m[2],
  at: m.index ?? -1,
}));
const INLINE = SCRIPTS.filter((s) => !/\bsrc=/.test(s.attrs));

/** Chạy đoạn nội tuyến với `location.search` giả trên một `<html>` giả đang mang lớp (như index.html phục vụ); trả về còn lớp không. */
function runInline(search: string | (() => never)): boolean {
  const classes = new Set<string>([GD_TU_LAM_CLASS]);
  const location = {
    get search() {
      return typeof search === "function" ? search() : search;
    },
  };
  const document = {
    documentElement: {
      classList: {
        remove: (n: string) => classes.delete(n),
        add: (n: string) => classes.add(n),
        contains: (n: string) => classes.has(n),
      },
    },
  };
  new Function("location", "document", "URLSearchParams", INLINE[0]!.body)(
    location,
    document,
    URLSearchParams,
  );
  return classes.has(GD_TU_LAM_CLASS);
}

describe("giao diện tự làm: không nhấp nháy giao diện cũ lúc tải (mục 94)", () => {
  it("<html> mang SẴN lớp gd-tulam (bật mặc định: lần vẽ đầu đã là bản tự làm, không đợi JS)", () => {
    expect(html).toMatch(/<html lang="vi" class="gd-tulam">/);
  });

  it("đúng MỘT đoạn <script> nội tuyến, nằm trong <head>, TRƯỚC mọi <link stylesheet> và mọi <script type=module>", () => {
    expect(INLINE).toHaveLength(1);
    expect(INLINE[0]!.attrs.trim()).toBe(""); // script cổ điển (chạy đồng bộ khi parser gặp), không defer / async / module
    const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
    expect(head).toContain(INLINE[0]!.body);
    const firstStylesheet = html.indexOf('rel="stylesheet"');
    expect(firstStylesheet).toBeGreaterThan(0);
    expect(INLINE[0]!.at).toBeLessThan(firstStylesheet);
    const mod = SCRIPTS.find((s) => /type="module"/.test(s.attrs));
    expect(mod).toBeDefined();
    expect(INLINE[0]!.at).toBeLessThan(mod!.at);
  });

  it("đoạn nội tuyến cùng luật parseGdTuLam: chỉ đúng giá trị cu mới gỡ lớp; mọi đầu vào khác giữ lớp", () => {
    const searches = [
      "",
      "?",
      "?gd=cu",
      "?duel=mock&gd=cu&debug=1",
      "?gd=",
      "?gd=tulam",
      "?duel=mock&gd=tulam&debug=1",
      "?gd=1",
      "?gd=CU",
      "?gd=cu2",
      "?gd=0",
      "?fx=cu",
      "?xgd=cu",
      "?gd=cu&gd=tulam", // `get` lấy giá trị ĐẦU: cùng luật với bản TS
      "?gd=tulam&gd=cu",
      "?%E0%A4%A",
    ];
    for (const s of searches) expect(runInline(s), s).toBe(parseGdTuLam(s));
    expect(runInline("?gd=cu")).toBe(false);
    expect(runInline("")).toBe(true);
  });

  it("không đọc được location.search -> không ném và giữ lớp (cùng parseGdTuLam: lạ / hỏng = bật)", () => {
    expect(() =>
      runInline(() => {
        throw new Error("không đọc được");
      }),
    ).not.toThrow();
    expect(
      runInline(() => {
        throw new Error("không đọc được");
      }),
    ).toBe(true);
  });
});
