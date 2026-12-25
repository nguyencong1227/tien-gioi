/**
 * Ca canh giao diện bản tự làm (#1830, 2D-6): công tắc `?gd=tulam` mặc định TẮT, và tệp `gd-tulam.css` KHÔNG THỂ đổi giao diện khi tắt (mọi bộ chọn bắt đầu bằng
 * `html.gd-tulam`) cũng như không đổi BỐ CỤC khi bật (không thuộc tính nào làm đổi kích thước / vị trí hộp, trừ phần tử giả đặt tuyệt đối).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compositeOver, contrast, parseHex, type Rgb } from "./contrast";
import { RARITY_MARKS } from "./rarity";
import { applyGdVariant, GD_TU_LAM_CLASS, parseGdTuLam } from "./gd-variant";
import { CURRENCY_NAME, RARITY_COLORS } from "@tien-gioi/shared";
import { GD_ICONS, gdIconHtml, setGdIcon, setGdText, type GdIconName } from "./gd-icon";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const CSS = read("./gd-tulam.css");

interface Rule {
  selectors: string[];
  decls: Array<[string, string]>;
}

interface MediaBlock {
  prelude: string;
  rules: Rule[];
}

/** Bỏ chú thích và tách các khối `@media` (một tầng) ra khỏi phần phẳng. */
function splitMedia(css: string): {
  flat: string;
  media: Array<{ prelude: string; body: string }>;
} {
  const media: Array<{ prelude: string; body: string }> = [];
  const flat = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@media([^{}]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g, (_all, pre: string, body: string) => {
      media.push({ prelude: `@media ${pre.trim().replace(/\s+/g, " ")}`, body });
      return "";
    });
  return { flat, media };
}

function parseFlat(body: string): Rule[] {
  const rules: Rule[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  let rest = body;
  while ((m = re.exec(body))) {
    rest = rest.replace(m[0], "");
    rules.push({
      selectors: m[1]!.split(",").map((s) => s.trim().replace(/\s+/g, " ")),
      decls: m[2]!
        .split(";")
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => {
          const i = d.indexOf(":");
          return [
            d.slice(0, i).trim(),
            d
              .slice(i + 1)
              .trim()
              .replace(/\s+/g, " "),
          ] as [string, string];
        }),
    });
  }
  if (rest.trim() !== "")
    throw new Error(`gd-tulam.css có phần không phân tích được: ${rest.trim().slice(0, 60)}`);
  return rules;
}

/**
 * Tách phần PHẲNG của tệp CSS thành các luật; ném nếu gặp `@` (keyframes / import / media lồng) hay ngoặc lồng. Khối `@media` một tầng được tách riêng
 * (`parseMedia`) và bị ca canh "lát 10a" giới hạn ở hai khối có tên (lát 10a, UI-07).
 */
function parse(css: string): Rule[] {
  const { flat } = splitMedia(css);
  if (flat.includes("@"))
    throw new Error("gd-tulam.css không được có khối @ ngoài khối @media một tầng đã khai");
  return parseFlat(flat);
}

function parseMedia(css: string): MediaBlock[] {
  return splitMedia(css).media.map((b) => ({ prelude: b.prelude, rules: parseFlat(b.body) }));
}

/** Thuộc tính làm đổi kích thước / vị trí / dòng chảy của hộp: cấm ở phần tử thật. */
const LAYOUT =
  /^(width|height|min-.*|max-.*|padding.*|margin.*|font.*|line-height|letter-spacing|word-spacing|display|position|top|right|bottom|left|inset.*|float|clear|flex.*|grid.*|gap|order|align-.*|justify-.*|place-.*|border|border-(top|right|bottom|left|width|style|block|inline).*|box-sizing|overflow.*|white-space|transform.*|translate|scale|rotate|zoom|content|visibility|vertical-align|text-indent|writing-mode|columns?.*|aspect-ratio)$/;
/** Thứ tốn GPU / chạy mãi: cấm ở mọi nơi. */
const HEAVY = /^(filter|backdrop-filter|animation.*|transition.*|will-change)$/;
/** Bộ chọn phải bắt đầu bằng `html.gd-tulam` (được kèm `[data-...]` / `:not([data-...])` để chia máy tính / điện thoại) rồi tới dấu cách. */
const PREFIX =
  /^html\.gd-tulam(:not\(\[data-(form|input)="[a-z]+"\]\)|\[data-(form|input)="[a-z]+"\])* \S/;
const isPseudo = (sel: string) => /::(before|after)$/.test(sel);

describe("công tắc giao diện tự làm: BẬT mặc định, ?gd=cu quay về bản cũ (mục 90)", () => {
  it("chỉ đúng giá trị cu mới tắt; thiếu / tulam / lạ / hỏng / không đọc được -> bật", () => {
    expect(parseGdTuLam("?gd=cu")).toBe(false);
    expect(parseGdTuLam("?duel=mock&gd=cu&debug=1")).toBe(false);
    for (const s of [
      "",
      "?",
      "?gd=",
      "?gd=tulam",
      "?duel=mock&gd=tulam&debug=1",
      "?gd=1",
      "?gd=CU",
      "?gd=cu2",
      "?gd=0",
      "?fx=cu",
      "?xgd=cu",
      "?%E0%A4%A",
    ])
      expect(parseGdTuLam(s), s).toBe(true);
    for (const s of [undefined, null, 1, {}, ["?gd=cu"]]) expect(parseGdTuLam(s)).toBe(true);
  });

  it("applyGdVariant gắn / gỡ đúng lớp gd-tulam trên phần tử gốc; không có phần tử thì không ném", () => {
    const calls: Array<[string, boolean]> = [];
    const root = { classList: { toggle: (n: string, on: boolean) => calls.push([n, on]) } };
    expect(applyGdVariant(root, "")).toBe(true);
    expect(applyGdVariant(root, "?gd=cu")).toBe(false);
    expect(applyGdVariant(root, "?gd=tulam")).toBe(true);
    expect(calls).toEqual([
      [GD_TU_LAM_CLASS, true],
      [GD_TU_LAM_CLASS, false],
      [GD_TU_LAM_CLASS, true],
    ]);
    expect(GD_TU_LAM_CLASS).toBe("gd-tulam");
    expect(applyGdVariant(null, "?gd=cu")).toBe(false);
  });

  it("nối thật: main.ts áp công tắc lên <html> theo location.search; index.html mang SẴN lớp (không nhấp nháy bản cũ lúc tải JS) và nạp gd-tulam.css SAU ba tệp CSS gốc; không nơi nào khác gắn lớp", () => {
    expect(read("./main.ts")).toContain(
      "applyGdVariant(document.documentElement, location.search);",
    );
    const html = read("../index.html");
    // đúng MỘT chỗ mang lớp: thẻ <html> (mặc định BẬT); mọi phần tử khác KHÔNG
    expect(html).toMatch(/<html lang="vi" class="gd-tulam">/);
    expect(html.match(/class="[^"]*\bgd-tulam\b/g) ?? []).toHaveLength(1);
    const at = (f: string) => html.indexOf(`href="/src/${f}"`);
    expect(at("gd-tulam.css")).toBeGreaterThan(at("text-scale.css"));
    expect(at("text-scale.css")).toBeGreaterThan(at("style.css"));
    for (const f of ["./style.css", "./sheet.css", "./text-scale.css"])
      expect(read(f)).not.toContain("gd-tulam");
  });
});

describe("gd-tulam.css", () => {
  const rules = parse(CSS);

  it("có luật, và MỌI bộ chọn bắt đầu bằng `html.gd-tulam` (không có lớp thì không luật nào khớp)", () => {
    expect(rules.length).toBeGreaterThan(0);
    for (const r of rules) {
      expect(r.decls.length, r.selectors.join()).toBeGreaterThan(0);
      for (const s of r.selectors) expect(s, s).toMatch(PREFIX);
    }
  });

  it("phần tử thật: không thuộc tính nào đổi bố cục (ngoại lệ duy nhất: `display` của cặp `.gd-cu` / `.gd-moi`, G3a)", () => {
    for (const r of rules)
      for (const s of r.selectors) {
        if (isPseudo(s)) continue;
        for (const [p, v] of r.decls) {
          const pair =
            p === "display" &&
            r.decls.length === 1 &&
            r.selectors.length === 1 &&
            ((s === "html.gd-tulam .gd-cu" && v === "none") ||
              (s === "html.gd-tulam .gd-moi" && v === "inline-block"));
          expect(LAYOUT.test(p) && !pair, `${s} { ${p} }`).toBe(false);
        }
      }
  });

  it("G3a: mỗi emoji tĩnh được thay có đúng một hình tự vẽ đứng ngay sau, ẩn mặc định; hình không chữ, không tải gì, không nhận tiêu điểm", () => {
    const html = read("../index.html");
    const cu = html.match(/class="gd-cu"/g) ?? [];
    const moi = html.match(/class="gd-moi /g) ?? [];
    // 13 chỗ tĩnh của G3a + 4 chỗ ban đầu của ký hiệu đổi theo trạng thái (G3b: ba nút mắt, một loa) + 4 thẻ hướng dẫn người mới (G3a-3) + 6 chỗ tĩnh còn lại (G3a-3 lát 6)
    expect(cu.length).toBe(27);
    expect(moi.length).toBe(cu.length);
    // cặp liền nhau trong CÙNG một phần tử bọc: <span class="gd-cu">emoji</span><svg class="gd-moi ...">
    const pairs = [
      ...html.matchAll(
        /<span class="gd-cu">([^<]+)<\/span\s*><svg\s+class="gd-moi gd-ico-([a-z-]+)"([^>]*)>([\s\S]*?)<\/svg\s*>/g,
      ),
    ];
    // G3a-2: thêm ba chỗ 💎 TĨNH ở bảng nhân vật, cửa hàng và quỹ tông môn (💎 trong chuỗi do ui.ts ghi là việc của G3b)
    expect(pairs.map((m) => m[2])).toEqual([
      "mat",
      "mat",
      "mat",
      "lua",
      "dong-ho-cat",
      "kiem",
      "dong-ho-bam",
      "linh-thach",
      "dao-huu",
      "menu",
      "loa",
      "cai-dat",
      "truyen-am",
      "linh-thach",
      "linh-thach",
      "tong-mon",
      "linh-thach",
      "kiem",
      "tong-mon",
      "thai-cuc",
      "di-bo",
      "kiem",
      "sach",
      "da-toa",
      "cuon-thu",
      "truyen-am",
      "bat-canh",
    ]);
    // mọi viên Linh thạch là MỘT hình (chép y hệt, chỉ khác khoảng trắng): tiền tệ không hiện hai kiểu giữa HUD và các bảng
    const gems = pairs
      .filter((m) => m[2] === "linh-thach")
      .map((m) => m[4]!.replace(/\s+/g, " ").trim());
    expect(gems).toHaveLength(4);
    expect(new Set(gems).size).toBe(1);
    expect(pairs.filter((m) => m[2] === "linh-thach").map((m) => m[1])).toEqual(
      Array(4).fill("💎"),
    );
    // ba chỗ mới nằm đúng nơi: ngay sau số dư ở bảng nhân vật / cửa hàng, và trong `.coin-gem` của quỹ tông môn; mã chỉ ghi vào phần tử SỐ, không ghi đè phần tử bọc
    expect(html).toMatch(
      /<b id="char-coin" class="coin-val">0<\/b>\s+<span class="gd-cu">💎<\/span/,
    );
    expect(html).toMatch(
      /<b id="shop-coin" class="coin-val">0<\/b>\s+<span class="gd-cu">💎<\/span/,
    );
    expect(html).toMatch(
      /<span class="coin-gem"\s*><span class="gd-cu">💎<\/span[\s\S]{0,900}?<\/svg\s*><\/span\s*>\s*<b id="sect-treasury-value">/,
    );
    const ui = read("./ui.ts") + read("./panels/sect-tabs.ts");
    for (const id of ["char-subtitle", "shop-wallet-badge"]) expect(ui).not.toContain(`"${id}"`);
    expect(ui).not.toContain("sect-treasury-amount");
    for (const m of pairs) {
      expect(m[1]!.trim().length).toBeGreaterThan(0);
      expect(m[3]).toContain('viewBox="0 0 16 16"');
      expect(m[3]).toContain('focusable="false"');
      expect(m[4]).not.toMatch(/<text|<image|<use|<script|<style|href|url\(|<a\b/);
    }
    // mọi cặp tĩnh là hình TRANG TRÍ (tên đã có ở chữ bên cạnh / nhãn của nút), TRỪ viên Linh thạch của quỹ tông môn: "Số dư quỹ tông môn: <số> 💎" không nêu
    // đơn vị ở đâu khác nên hình mang tên (G3b-2, A chốt ở #1932)
    const coNhan = pairs.filter((m) => !m[3]!.includes('aria-hidden="true"'));
    // ... và ký hiệu truyền âm trong câu hướng dẫn chạm ("chạm 💬 để chat"): hình là thứ DUY NHẤT nói phải chạm vào đâu, ẩn nó thì câu đọc thành "chạm để chat"
    // (quy tắc nhãn A chốt ở #1932 / thư lát 7)
    expect(coNhan).toHaveLength(2);
    expect(coNhan[1]![2]).toBe("truyen-am");
    expect(coNhan[1]![3]).toMatch(/role="img"\s+aria-label="nút truyền âm"/);
    expect(pairs.indexOf(coNhan[1]!)).toBe(pairs.map((m) => m[2]).lastIndexOf("truyen-am"));
    expect(coNhan[0]![2]).toBe("linh-thach");
    expect(coNhan[0]![3]).toMatch(/role="img"\s+aria-label="Linh thạch"/);
    expect(pairs.indexOf(coNhan[0]!)).toBe(pairs.findIndex((m) => m[2] === "tong-mon") + 1);
    // nút menu màn hẹp (☰, G3a-2): ba vệt bút TÔ ĐẶC theo màu chữ của nút (như ký tự cũ), không nét rỗng; nằm trong đúng phần tử `aria-hidden` cũ của nút
    const menu = pairs.find((m) => m[2] === "menu")!;
    expect(menu[1]).toBe("☰");
    expect(menu[4]).toMatch(/<g\s+fill="currentColor"\s+stroke="currentColor"/);
    expect(menu[4]!.match(/<path /g)).toHaveLength(3);
    expect(menu[4]).not.toMatch(/fill="none"/);
    expect(html).toMatch(
      /id="btn-menu"[^>]*aria-label="Mở menu"[^>]*>\s*<span aria-hidden="true"\s*><span class="gd-cu">☰<\/span/,
    );
    // hai kiếm chéo (⚔, G3a-2): MỘT hình ở cả ba chỗ tĩnh (huy hiệu quyết đấu, huy hiệu thách đấu, thẻ hướng dẫn), vẽ theo màu chữ của chỗ chứa. Ký tự ⚔ là ký tự
    // CHỮ (hẹp hơn emoji) nên hình có bề rộng riêng ở style.css để huy hiệu không dài ra; `#duend-seal` KHÔNG có cặp vì ui.ts ghi đè chữ của nó
    const kiem = pairs.filter((m) => m[2] === "kiem");
    expect(kiem.map((m) => m[1])).toEqual(["⚔", "⚔", "⚔"]);
    expect(new Set(kiem.map((m) => m[4]!.replace(/\s+/g, " ").trim())).size).toBe(1);
    expect(kiem[0]![4]).toMatch(/<g fill="none" stroke="currentColor" stroke-linecap="round">/);
    expect(kiem[0]![4]).not.toMatch(/#[0-9a-f]{3,6}/i);
    expect(html).toMatch(
      /<span class="duel-hud-badge"\s*><span class="gd-cu">⚔<\/span[\s\S]{0,700}?<\/svg>\s+QUYẾT ĐẤU<\/span/,
    );
    expect(html).toMatch(
      /<span class="duib-badge"\s*><span class="gd-cu">⚔<\/span[\s\S]{0,700}?<\/svg>\s+THÁCH ĐẤU<\/span/,
    );
    expect(html).toMatch(/<span class="newbie-icon"\s*><span class="gd-cu">⚔<\/span/);
    expect(html).toMatch(/id="duend-seal" class="duend-seal won">⚔<\/div>/);
    expect(read("./ui.ts")).toContain('setGdIcon(sealEl, "kiem");');
    expect(read("./style.css")).toMatch(/\n\.gd-moi\.gd-ico-kiem \{\n {2}width: 0\.9em;\n\}/);
    expect(read("./style.css")).toMatch(
      /\n\.duib-badge \.gd-moi \{\n {2}margin-right: 0\.5px;\n\}/,
    );
    expect(read("./style.css")).toMatch(
      /\n\.newbie-icon \.gd-moi \{\n {2}height: 1em;\n {2}vertical-align: top;\n\}/,
    );
    // ấn kết thúc thách đấu là chỗ duy nhất hai kiếm hiện TO (B, #1932): lưỡi MẢNH hơn hình của bảng (1,7), chắn tay và chuôi dày hơn lưỡi, để không đọc ra dấu X;
    // chỉ đổi nét (không đổi hộp), chỉ trong `.duend-seal`, và hình của bảng vẫn đúng ba đường theo thứ tự lưỡi / chắn tay / chuôi
    const net = [1, 2, 3].map((i) => {
      const m = read("./style.css").match(
        new RegExp(
          `\\n\\.duend-seal \\.gd-ico-kiem path:nth-child\\(${i}\\) \\{\\n {2}stroke-width: ([\\d.]+);\\n\\}`,
        ),
      );
      return Number(m?.[1]);
    });
    expect(net[0]).toBeLessThanOrEqual(1);
    expect(net[1]).toBeGreaterThan(net[0]!);
    expect(net[2]).toBeGreaterThan(net[1]!);
    expect(
      [...GD_ICONS.kiem.svg.matchAll(/<path d="[^"]+" stroke-width="([\d.]+)" \/>/g)].map(
        (m) => m[1],
      ),
    ).toEqual(["1.7", "1.5", "1.9"]);
    // điện tông môn (🏯, G3a-2): MỘT hình ở biểu tượng "Khai Tông Lập Phái" và huy hiệu lời mời tông môn; tô đặc màu sáng KHÔNG viền mực (bản đầu viền mực +
    // mái tối chìm hẳn trên nền tối của bảng), không dựa màu chữ của chỗ chứa
    const tm = pairs.filter((m) => m[2] === "tong-mon");
    expect(tm.map((m) => m[1])).toEqual(["🏯", "🏯"]);
    expect(new Set(tm.map((m) => m[4]!.replace(/\s+/g, " ").trim())).size).toBe(1);
    expect(tm[0]![4]).not.toMatch(/stroke|currentColor/);
    expect(tm[0]![4]).toContain('fill="#f3ecda"');
    expect(tm[0]![4]).toContain('fill="#6fb0c4"');
    // bậc đá (A chốt ở #1923): MỘT dải giấy tối rộng hơn tường ở đáy cho điện "đứng vững" ở cỡ lớn; tường / cửa dừng ở mặt bậc (y = 14,4), không chồng
    // xuống bậc; KHÔNG thêm ngói / trang trí (đúng 4 path: bậc, tường, mái, cửa)
    expect(tm[0]![4]!.match(/<path/g)).toHaveLength(4);
    expect(tm[0]![4]).toMatch(/^\s*<path d="M1\.5 14\.4h13v1h-13Z" fill="#bdb39a" \/>/);
    expect(tm[0]![4]).toContain("M2.6 10.8h10.8v3.6H2.6Z");
    expect(tm[0]![4]).toContain("M6.7 11.7h2.6v2.7H6.7Z");
    expect(html).toMatch(/<span class="sect-icon"\s*><span class="gd-cu">🏯<\/span/);
    expect(html).toMatch(
      /<span class="sib-badge"\s*><span class="gd-cu">🏯<\/span[\s\S]{0,900}?<\/svg>\s+TÔNG MÔN<\/span/,
    );
    // thẻ hướng dẫn người mới (G3a-3): năm thẻ, năm hình NÉT theo màu chữ của thẻ (cùng kiểu với hai kiếm chéo đã có ở thẻ thứ hai: không tô màu riêng, không mã màu),
    // đúng thứ tự thẻ; emoji cũ còn nguyên trong `.gd-cu`; bốn hình mới dùng bề rộng chung 1,25 em của `.gd-moi` (emoji màu), không thêm luật kích thước nào
    const theMoi = [
      ...html.matchAll(
        /<span class="newbie-icon"\s*><span class="gd-cu">([^<]+)<\/span\s*><svg\s+class="gd-moi gd-ico-([a-z-]+)"[^>]*>([\s\S]*?)<\/svg\s*><\/span\s*>/g,
      ),
    ];
    expect(theMoi.map((m) => [m[1], m[2]])).toEqual([
      ["🚶", "di-bo"],
      ["⚔", "kiem"],
      ["📖", "sach"],
      ["🧘", "da-toa"],
      ["📜", "cuon-thu"],
    ]);
    expect(html.match(/class="newbie-icon"/g)).toHaveLength(5);
    for (const m of theMoi) {
      expect(m[3], m[2]).toMatch(/<g fill="none" stroke="currentColor" stroke-linecap="round"/);
      expect(m[3], m[2]).not.toMatch(/#[0-9a-f]{3,6}/i);
      // nét không mảnh hơn 1 (ở cỡ 24 px một đơn vị lưới là 1,5 px) và mọi toạ độ nằm trong lưới 16x16
      for (const w of m[3]!.matchAll(/stroke-width="([\d.]+)"/g))
        expect(Number(w[1]), m[2]).toBeGreaterThanOrEqual(1);
    }
    // độ đậm đồng đều (A chốt ở #1943: "đi bộ" và "đả tọa" bản đầu mảnh hơn sách / kiếm): nét CHÍNH của mỗi hình (đường đầu tiên: thân + chân, bìa sách, tờ thư)
    // chênh nhau không quá 0,4
    const netChinh = theMoi
      .filter((m) => m[2] !== "kiem")
      .map((m) => Number(/<path\s+d="[^"]+"\s+stroke-width="([\d.]+)"/.exec(m[3]!)![1]));
    expect(netChinh).toHaveLength(4);
    expect(Math.max(...netChinh) - Math.min(...netChinh)).toBeLessThanOrEqual(0.4 + 1e-9);
    expect(Math.min(...netChinh)).toBeGreaterThanOrEqual(1.3);
    // đả tọa (B góp ý ở #1943: bản đầu có elip chân khép kín đọc ra cái chuông): chân là HAI nét thẳng bắt chéo, tay xuôi ra hai gối, thân tô đặc; không đường cong
    // khép kín nào ngoài thân và đầu
    const daToa = theMoi.find((m) => m[2] === "da-toa")![3]!;
    expect(daToa).toContain('d="M2.6 11.9l7.4 1.7M13.4 11.9L6 13.6"');
    expect(daToa.match(/z"/g)).toHaveLength(1);
    expect(daToa).not.toMatch(/d="[^"]*[cCsSaA][^"]*z"/);
    for (const ten of ["di-bo", "sach", "da-toa", "cuon-thu"])
      expect(read("./style.css") + CSS, ten).not.toContain(`gd-ico-${ten}`);
    // G3a-3 lát 6: sáu chỗ TĨNH còn lại của index.html (mã không ghi đè chữ của chúng): mỗi chỗ đúng emoji cũ + đúng hình, ở đúng phần tử
    const o6 = (ten: string) => pairs.filter((m) => m[2] === ten);
    for (const [ten, emoji] of [
      ["lua", "🔥"],
      ["dong-ho-cat", "⏳"],
      ["dong-ho-bam", "⏱"],
      ["thai-cuc", "☯"],
      ["bat-canh", "🍵"],
    ] as const)
      expect(
        o6(ten).map((m) => m[1]),
        ten,
      ).toEqual([emoji]);
    expect(html).toMatch(
      /id="boss-bar-enrage" class="boss-bar-enrage" hidden\s*><span class="gd-cu">🔥<\/span[\s\S]{0,700}?<\/svg>\s+Cuồng nộ<\/span/,
    );
    expect(html).toMatch(/<span class="dhud-clock-icon"\s*><span class="gd-cu">⏳<\/span/);
    expect(html).toMatch(/<span class="duel-hud-clock-icon"\s*><span class="gd-cu">⏱<\/span/);
    expect(html).toMatch(
      /<b id="limbo-duyen-total">0<\/b>\s+<span class="gd-cu">☯<\/span[\s\S]{0,900}?<\/svg>\s*<\/div>/,
    );
    expect(html).toMatch(/<div class="reborn-bowl">\s*<span class="gd-cu">🍵<\/span/);
    // mã chỉ bật / tắt `hidden` của chỉ báo cuồng nộ và chỉ ghi SỐ Duyên vào <b>: không chỗ nào ghi đè chữ của sáu phần tử này (ghi đè là mất cặp)
    const maTrum = read("./boss-bar-ui.ts");
    expect(maTrum).toContain("this.enrage.hidden = !m.enraged;");
    expect(maTrum).not.toMatch(/this\.enrage\.(textContent|innerHTML|innerText)/);
    const maClient = maTrum + read("./ui.ts") + read("./panels/limbo.ts");
    for (const lop of ["dhud-clock-icon", "duel-hud-clock-icon", "lduyen-total", "reborn-bowl"])
      expect(maClient, lop).not.toContain(lop);
    // ký hiệu 💬 trong câu hướng dẫn chạm chỉ vào NÚT truyền âm nên dùng ĐÚNG hình của nút đó (chép y hệt), không vẽ hình thứ hai
    const chatHai = o6("truyen-am");
    expect(chatHai.map((m) => m[1])).toEqual(["💬", "💬"]);
    expect(new Set(chatHai.map((m) => m[4]!.replace(/\s+/g, " ").trim())).size).toBe(1);
    expect(html).toMatch(
      /chạm\s+<b\s*><span class="gd-cu">💬<\/span[\s\S]{0,900}?<\/svg\s*><\/b\s*>\s+để chat\./,
    );
    // lửa / đồng hồ / thái cực vẽ theo màu chữ của chỗ chứa (nhãn đỏ chữ trắng, hộp đồng hồ chữ vàng, dòng Duyên), không mã màu riêng
    for (const ten of ["lua", "dong-ho-cat", "dong-ho-bam", "thai-cuc"]) {
      expect(o6(ten)[0]![4], ten).toContain("currentColor");
      expect(o6(ten)[0]![4], ten).not.toMatch(/#[0-9a-f]{3,6}/i);
    }
    // thái cực: hai chấm là đường con của CÙNG một path tô `evenodd` (chấm trong nửa đặc thành lỗ, chấm trong nửa rỗng thành đặc) nên không cần biết màu nền
    expect(o6("thai-cuc")[0]![4]).toMatch(/<path\s+fill="currentColor"\s+fill-rule="evenodd"/);
    expect(o6("thai-cuc")[0]![4]!.match(/a1 1 0 1 0 0 2/g)).toHaveLength(2);
    // bát canh hiện TO (48 px) trên màn chuyển cảnh: tô đặc ba màu của bảng (giấy, lam ngọc, giấy tối) như điện tông môn, không dựa màu chữ
    const bat = o6("bat-canh")[0]![4]!;
    expect(bat).not.toContain("currentColor");
    expect([...new Set(bat.match(/#[0-9a-f]{6}/g))].sort()).toEqual([
      "#6fb0c4",
      "#bdb39a",
      "#f3ecda",
    ]);
    // ☯ và ⏱ là ký tự CHỮ (hẹp hơn emoji màu): hình có bề rộng riêng đúng bằng bước của ký tự cũ (đo trong Chrome); ⏱ còn đội dòng 22 px nên hình giữ chiều cao đó
    expect(read("./style.css")).toMatch(/\n\.gd-moi\.gd-ico-thai-cuc \{\n {2}width: 0\.897em;\n\}/);
    expect(read("./style.css")).toMatch(
      /\n\.duel-hud-clock-icon \.gd-moi \{\n {2}width: 1\.016em;\n {2}height: 1\.692em;\n {2}vertical-align: top;\n\}/,
    );
    // 📋 ở nút sao chép mã khôi phục: KHÔNG có cặp tĩnh (auth-ui.ts ghi đè chữ của nút), mã dựng cặp lúc nối dây và mỗi lần trả chữ (lát 9, `setupCopyButton`,
    // ca canh ở auth-copy-btn.test.ts). CHƯA làm, có chủ ý: ⚠ của huy hiệu tài khoản giả chỉ hiện ở chế độ giả lập (A chốt bỏ qua)
    expect(html).toMatch(/class="auth-btn-copy">📋 Sao chép<\/button>/);
    expect(read("./auth-ui.ts")).toContain('setGdText(btn, COPY_LABEL, "bang-chep")');
    // bảng kẹp: kẹp tô đặc + viền bảng và hai dòng, theo màu chữ của nút (chữ tối trên nền vàng), không màu cứng, không nhãn
    const bk = GD_ICONS["bang-chep"];
    expect(bk.svg).toMatch(/^<g fill="none" stroke="currentColor"/);
    expect(bk.svg).not.toMatch(/#[0-9a-f]{3,6}/i);
    expect(bk.svg.match(/<path /g)).toHaveLength(2);
    expect(bk.svg.match(/fill="currentColor"/g)).toHaveLength(1);
    expect("label" in bk).toBe(false);
    expect(html).toMatch(/id="auth-mock-badge"[^>]*>\s*⚠ /);
    // truyền âm: khung chat tự mờ còn 40 % (`#chat.idle`), nét vàng rỗng chìm vào cỏ (B đo 1,9 so với 2,85 của emoji) -> phải là KHỐI trắng đặc viền mực,
    // không dựa vào `currentColor` (đo thật: `quay-giao-dien.mjs --do-mo`)
    const chat = pairs.find((m) => m[2] === "truyen-am")![4]!;
    expect(chat).not.toContain("currentColor");
    expect(chat).toMatch(/<path[^>]*fill="#ffffff"[^>]*stroke="#0b0a08"/);
    expect(chat).not.toMatch(/fill="none"/);
    // ẩn mặc định ở style.css (không có lớp gd-tulam thì người chơi chỉ thấy emoji như cũ); gd-tulam.css đổi cặp
    expect(read("./style.css")).toMatch(/\n\.gd-moi \{\n {2}display: none;/);
    expect(read("./style.css")).not.toMatch(/\.gd-cu\b/);
    const of = (sel: string) =>
      rules.find((r) => r.selectors.length === 1 && r.selectors[0] === sel)!.decls;
    expect(of("html.gd-tulam .gd-cu")).toEqual([["display", "none"]]);
    expect(of("html.gd-tulam .gd-moi")).toEqual([["display", "inline-block"]]);
  });

  it("phần tử giả ::before / ::after: đặt tuyệt đối, không nhận chuột, nằm gọn trong hộp cha", () => {
    const pseudo = rules.filter((r) => r.selectors.some(isPseudo));
    for (const r of pseudo) {
      expect(r.selectors.every(isPseudo), r.selectors.join()).toBe(true);
      const d = new Map(r.decls);
      expect(d.get("position")).toBe("absolute");
      expect(d.get("pointer-events")).toBe("none");
      expect(d.get("inset")).toBe("0");
      expect(d.get("content")).toBe('""');
    }
  });

  it("không hoạt ảnh / filter / !important / url() / mã màu ngoài bảng (chỉ đen, trắng, mực, mực ấm, son, vàng, giấy)", () => {
    for (const r of rules)
      for (const [p, v] of r.decls) {
        expect(HEAVY.test(p), p).toBe(false);
        expect(v).not.toMatch(/!important|url\(/);
      }
    const hex = CSS.replace(/\/\*[\s\S]*?\*\//g, "").match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    // ngoại lệ DUY NHẤT (lát 10a): hai màu nền toả tròn của bảng "Phiên bản đã cũ" kê lại nguyên văn từ style.css (ca canh lát 10a so từng chữ), mỗi màu đúng một lần
    const NEN_BAN_CU = ["#2a2318", "#18140f"];
    for (const h of hex)
      expect(["#000", "#0b0a08", "#1d1a16", "#2a1616", "#a31d1d", ...NEN_BAN_CU]).toContain(
        h.toLowerCase(),
      );
    for (const m of NEN_BAN_CU) expect(hex.filter((h) => h.toLowerCase() === m)).toHaveLength(1);
  });

  it("G1: thanh chỉ số giữ màu nền của từng thanh (chỉ phủ `background-image` lên dải màu), chữ số nằm trên vạch chia", () => {
    const of = (sel: string) => new Map(rules.find((r) => r.selectors.includes(sel))!.decls);
    const fill = of("html.gd-tulam .bar i");
    expect(fill.has("background-image")).toBe(true);
    expect(fill.has("background")).toBe(false);
    expect(fill.has("background-color")).toBe(false);
    expect(of("html.gd-tulam .bar span").get("z-index")).toBe("1");
    // style.css vẫn là nơi đặt màu và kích thước của thanh
    const base = read("./style.css");
    for (const k of ["hp", "mp", "exp"])
      expect(base).toContain(`.bar.${k} i {\n  background: var(--${k});`);
  });

  it("G1: chữ số vẫn đọc được trên dải màu: lớp sáng DƯỚI chữ số (sau nét sáng 2 px sát mép trên) giữ >= 90 % tương phản của bản đang dùng", () => {
    const of = (sel: string) => new Map(rules.find((r) => r.selectors.includes(sel))!.decls);
    const grad = of("html.gd-tulam .bar i").get("background-image")!;
    // các chặng `rgba(255, 255, 255, a) <vị trí>` của vệt sáng, theo thứ tự
    const stops = [...grad.matchAll(/rgba\(255, 255, 255, ([\d.]+)\) (\S+?)[,)]/g)].map((m) => ({
      a: Number(m[1]),
      at: m[2]!,
    }));
    expect(stops.length).toBeGreaterThanOrEqual(3);
    // nét sáng mạnh chỉ nằm trong 2 px đầu (trên đầu chữ số); mọi chặng sau đó là lớp nằm DƯỚI chữ
    const under = stops.filter((s) => s.a <= 0.1);
    const strong = stops.filter((s) => s.a > 0.1);
    for (const s of strong) expect(["0", "2px"], `chặng sáng ${s.a} ở ${s.at}`).toContain(s.at);
    const peak = Math.max(...under.map((s) => s.a));
    expect(peak).toBeGreaterThan(0);
    const base = read("./style.css");
    const cssVar = (k: string) => new RegExp(`--${k}: (#[0-9a-f]{6});`).exec(base)![1]!;
    const text = parseHex(cssVar("paper"));
    for (const k of ["hp", "mp", "exp"]) {
      const bg = parseHex(cssVar(k));
      const before = contrast(text, bg);
      const after = contrast(text, compositeOver([255, 255, 255, peak], bg));
      expect(
        after / before,
        `${k}: ${before.toFixed(2)} -> ${after.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(0.9);
    }
  });

  it("G1: nấc chia là nấc NGẮN ở hai mép (không vạch suốt chiều cao cắt ngang chữ số); điện thoại bỏ nét bóng cứng", () => {
    const of = (sel: string) => new Map(rules.find((r) => r.selectors.includes(sel))!.decls);
    const tick = of("html.gd-tulam .bar::after");
    expect(tick.get("background-repeat")).toBe("no-repeat");
    expect(tick.get("background-size")).toBe("100% 3px");
    expect(tick.get("background-position")).toBe("0 0, 0 100%");
    expect(tick.get("background-image")!.match(/linear-gradient/g)).toHaveLength(2);
    expect(tick.get("background-image")).not.toMatch(/50%/);
    expect(of('html.gd-tulam[data-form="phone"] .bar span').get("text-shadow")).toBe(
      "0 0 3px #000",
    );
  });

  it("G3b: ký hiệu đổi theo trạng thái (loa, mắt) do mã dựng bằng ĐÚNG cặp `.gd-cu` / `.gd-moi` từ MỘT bảng (khoá -> emoji cũ + hình); chữ của phần tử vẫn là emoji cũ; bản tĩnh trong index.html khớp bảng", () => {
    const html = read("../index.html");
    const norm = (x: string) =>
      x
        .replace(/\s+/g, " ")
        .replace(/ ?(\/?>) ?/g, "$1")
        .replace(/ ?</g, "<")
        .trim();
    const PAIR =
      /^<span class="gd-cu">([^<]+)<\/span><svg class="gd-moi gd-ico-([a-z-]+)" viewBox="0 0 16 16" (aria-hidden="true"|role="img" aria-label="[^"<>&]+") focusable="false">(.*)<\/svg>$/;
    // bảng một chiều: mỗi khoá giữ CẢ emoji cũ lẫn hình (chỗ gọi không tự ghép hai thứ)
    expect(Object.entries(GD_ICONS).map(([k, v]) => [k, v.emoji, Object.keys(v).join()])).toEqual([
      ["loa", "🔊", "emoji,svg"],
      ["loa-tat", "🔇", "emoji,svg"],
      ["mat", "👁", "emoji,svg"],
      ["mat-nham", "🙈", "emoji,svg"],
      ["linh-thach", "💎", "emoji,label,svg"],
      ["kiem", "⚔", "emoji,svg"],
      ["vuong-mien", "👑", "emoji,label,svg"],
      ["o-khoa", "🔒", "emoji,svg"],
      ["khien", "🛡", "emoji,svg"],
      ["tim", "💚", "emoji,svg"],
      ["keo", "✂", "emoji,svg"],
      ["bang-chep", "📋", "emoji,svg"],
    ]);
    for (const name of Object.keys(GD_ICONS) as GdIconName[]) {
      const m = PAIR.exec(gdIconHtml(name))!;
      expect(m, name).not.toBeNull();
      expect(m[2]).toBe(name);
      expect(m[4]).toBe(GD_ICONS[name].svg);
      // chữ của cặp dựng ra (bỏ mọi thẻ) == emoji của khoá: kịch bản đang so `textContent` không vỡ
      expect(gdIconHtml(name).replace(/<[^>]*>/g, "")).toBe(GD_ICONS[name].emoji);
      // hình: không chữ, không tải gì, không màu cứng (theo màu chữ của nút)
      expect(m[4]).not.toMatch(/<text|<image|<use|<script|<style|href|url\(|<a\b/i);
      // Linh thạch có màu riêng của tiền tệ; mọi ký hiệu khác vẽ theo màu chữ của chỗ chứa, không màu cứng
      if (name !== "linh-thach") {
        expect(m[4]).not.toMatch(/#[0-9a-f]{3,6}/i);
        expect(m[4]).toMatch(/^<g fill="none" stroke="currentColor" /);
      }
    }
    // hai trạng thái của một ký hiệu KHÁC hình nhau; loa bật / tắt chung thân loa
    expect(GD_ICONS.loa.svg).not.toBe(GD_ICONS["loa-tat"].svg);
    expect(GD_ICONS.mat.svg).not.toBe(GD_ICONS["mat-nham"].svg);
    const than = /<path d="(M2\.4 6\.3[^"]+)" fill="currentColor"/;
    expect(than.exec(GD_ICONS.loa.svg)![1]).toBe(than.exec(GD_ICONS["loa-tat"].svg)![1]);
    // setGdIcon ghi đúng cặp đó vào phần tử
    const el = { innerHTML: "🔊" };
    setGdIcon(el, "loa-tat");
    expect(el.innerHTML).toBe(gdIconHtml("loa-tat"));
    // bản TĨNH lúc mới nạp trang (trước khi mã chạy) là đúng cặp của trạng thái đầu: loa bật, mắt mở
    const flat = norm(html);
    expect(flat).toContain(`<span id="mute-icon">${norm(gdIconHtml("loa"))}</span>`);
    expect(flat.split(`aria-pressed="false">${norm(gdIconHtml("mat"))}</button>`)).toHaveLength(4);
    // nối thật: hai nơi từng gán textContent nay gọi setGdIcon chỉ với KHOÁ, cùng điều kiện cũ
    const ui = read("./ui.ts");
    expect(ui).toContain('if (icon) setGdIcon(icon, muted ? "loa-tat" : "loa");');
    expect(ui).not.toMatch(/icon\.textContent = muted/);
    const auth = read("./auth-ui.ts");
    expect(auth).toContain('setGdIcon(toggleBtn, isPass ? "mat-nham" : "mat");');
    expect(auth).not.toMatch(/toggleBtn\.textContent/);
  });

  it("G3b: chuỗi HTML của ký hiệu CHỈ dựng từ bảng hằng: gdIconHtml không nội suy gì ngoài khoá và mục của bảng; không đường nào cho chuỗi động", () => {
    const src = read("./gd-icon.ts").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
    // mọi chỗ nội suy trong tệp: đúng ba, đều trong gdIconHtml
    expect(src.match(/\$\{[^}]*\}/g)).toEqual([
      "${ico.label}",
      "${ico.emoji}",
      "${name}",
      "${a11y}",
      "${ico.svg}",
    ]);
    expect(src).toMatch(
      /export function gdIconHtml\(name: GdIconName, mangNhan = false\): string \{\s*const ico = GD_ICONS\[name\];\s*const a11y =\s*mangNhan && "label" in ico \? `role="img" aria-label="\$\{ico\.label\}"` : 'aria-hidden="true"';\s*return `[^`]*`;\s*\}/,
    );
    // khoá là hợp các khoá của bảng (không phải string): không truyền được chuỗi động
    expect(src).toContain("export type GdIconName = keyof typeof GD_ICONS;");
    expect(src).toMatch(/\} as const;/);
    // bảng chỉ gồm chuỗi hằng nối nhau: không gọi hàm, không đọc biến ngoài hai hằng dùng chung
    const bang = /export const GD_ICONS = \{([\s\S]*?)\n\} as const;/.exec(src)![1]!;
    expect(
      bang
        .replace(/'[^']*'|"[^"]*"/g, "")
        .replace(/\b(emoji|svg|label|loa|mat|kiem|khien|tim|keo|NET|THAN_LOA)\b/g, ""),
    ).toMatch(/^[\s{}:,+]*$/);
    // đúng HAI nơi ghi HTML, cả hai chỉ nhận `gdIconHtml(name)`: không biến nào khác đi vào bộ phân tích HTML
    expect(src.match(/\.innerHTML = [^;]+;|\.insertAdjacentHTML\([^;]+;|outerHTML[^;]*;/g)).toEqual(
      [
        ".innerHTML = gdIconHtml(name, mangNhan);",
        '.insertAdjacentHTML("beforeend", gdIconHtml(name, mangNhan));',
      ],
    );
    expect(src).toMatch(
      /export function setGdIcon\(el: \{ innerHTML: string \}, name: GdIconName, mangNhan = false\): void \{\s*el\.innerHTML = gdIconHtml\(name, mangNhan\);\s*\}/,
    );
    // chỉ setGdText nhận chuỗi tự do, và chuỗi đó chỉ đi vào nút VĂN BẢN (textContent / append), không vào HTML
    const fns = src.match(/export function \w+\([^)]*\)/g)!;
    expect(fns.filter((x) => /: string[,)]/.test(x))).toEqual([
      "export function setGdText(el: GdTextTarget, text: string, name: GdIconName)",
    ]);
    const body = /export function setGdText[^{]*\{([\s\S]*?)\n\}/.exec(src)![1]!;
    expect(body.replace(/\s+/g, " ").trim()).toBe(
      'const ico = GD_ICONS[name]; const mangNhan = "label" in ico && !text.includes(ico.label); const parts = text.split(ico.emoji); el.textContent = parts[0]!; for (let i = 1; i < parts.length; i++) { el.insertAdjacentHTML("beforeend", gdIconHtml(name, mangNhan)); if (parts[i]) el.append(parts[i]!); }',
    );
    // `mangNhan` là BOOLEAN (mặc định false), không phải chuỗi; tên đơn vị chỉ nằm ở MỘT nơi: bảng
    expect(src).toContain("gdIconHtml(name: GdIconName, mangNhan = false)");
    expect(src.match(/Linh thạch/g)).toHaveLength(1);
    expect(src).toContain('label: "Linh thạch",');
  });

  it("G3b-2: Linh thạch trong câu có số và ấn thách đấu: số / chữ là nút văn bản, ký hiệu là cặp từ bảng; chữ của phần tử không đổi; hình ở nhãn giá mang tên đơn vị", () => {
    // phần tử giả ghi lại đúng thứ tự thao tác: chữ nào đi đường văn bản, cái gì đi đường HTML
    const fake = () => {
      const ops: [string, string][] = [];
      return {
        ops,
        set textContent(v: string | null) {
          ops.length = 0;
          ops.push(["text", v ?? ""]);
        },
        get textContent(): string {
          return ops.map(([k, v]) => (k === "text" ? v : v.replace(/<[^>]*>/g, ""))).join("");
        },
        append(v: string) {
          ops.push(["text", v]);
        },
        insertAdjacentHTML(pos: "beforeend", h: string) {
          expect(pos).toBe("beforeend");
          ops.push(["html", h]);
        },
      };
    };
    // `lt`: hình MANG TÊN đơn vị (câu chỉ có hình báo đơn vị); `tt`: hình trang trí (câu đã nêu "Linh thạch": gắn tên nữa là trình đọc màn hình đọc trùng)
    const lt = gdIconHtml("linh-thach", true);
    const tt = gdIconHtml("linh-thach");
    expect(lt).not.toBe(tt);
    for (const [cau, mong] of [
      [
        "Mua (12 💎)",
        [
          ["text", "Mua (12 "],
          ["html", lt],
          ["text", ")"],
        ],
      ],
      [
        "Thiếu 1 💎",
        [
          ["text", "Thiếu 1 "],
          ["html", lt],
        ],
      ],
      [
        "36 💎 / cái",
        [
          ["text", "36 "],
          ["html", lt],
          ["text", " / cái"],
        ],
      ],
      [
        "Thu mua: 6 💎 / cái",
        [
          ["text", "Thu mua: 6 "],
          ["html", lt],
          ["text", " / cái"],
        ],
      ],
      [
        "Bán (+6 💎)",
        [
          ["text", "Bán (+6 "],
          ["html", lt],
          ["text", ")"],
        ],
      ],
      [
        "Tổng 1.200 💎, ví còn 964.",
        [
          ["text", "Tổng 1.200 "],
          ["html", lt],
          ["text", ", ví còn 964."],
        ],
      ],
      [
        "+350 Linh thạch 💎",
        [
          ["text", "+350 Linh thạch "],
          ["html", tt],
        ],
      ],
      ["Không thể bán", [["text", "Không thể bán"]]],
      ["", [["text", ""]]],
      [
        "💎💎",
        [
          ["text", ""],
          ["html", lt],
          ["html", lt],
        ],
      ],
    ] as const) {
      const el = fake();
      el.append("rác của lần ghi trước");
      setGdText(el, cau, "linh-thach");
      expect(el.ops, cau).toEqual(mong);
      // kịch bản đang so chữ (`check-shop-qty.mjs`, `e2e-bi-canh.ts`) đọc textContent: phải y nguyên câu cũ
      expect(el.textContent, cau).toBe(cau);
    }
    // chữ có dấu HTML đi đường văn bản: không bao giờ thành thẻ
    const el = fake();
    setGdText(el, "<img src=x onerror=1> 5 💎", "linh-thach");
    expect(el.ops).toEqual([
      ["text", "<img src=x onerror=1> 5 "],
      ["html", lt],
    ]);
    // hình mang tên: `role="img"` + tên, không aria-hidden (emoji cũ bị ẩn khi bật bản tự làm). Mặc định và mọi hình ĐỨNG RIÊNG (setGdIcon) là trang trí; khoá
    // không có `label` (kiếm chéo) thì xin mang tên cũng vẫn là trang trí
    expect(lt).toContain('role="img" aria-label="Linh thạch"');
    expect(lt).not.toContain("aria-hidden");
    expect(tt).toContain('aria-hidden="true"');
    expect(tt).not.toMatch(/role=|aria-label/);
    expect(gdIconHtml("kiem", true)).toBe(gdIconHtml("kiem"));
    expect(gdIconHtml("kiem")).toContain('aria-hidden="true"');
    const dung = { innerHTML: "" };
    setGdIcon(dung, "linh-thach");
    expect(dung.innerHTML).toBe(tt);
    // tên trong bảng == tên tiền tệ của game; câu thưởng (bí cảnh, trả nhiệm vụ) tự nêu tên đó -> hình ở các chỗ ấy là trang trí
    expect(GD_ICONS["linh-thach"].label).toBe(CURRENCY_NAME);
    expect(read("./quest-reward-view.ts")).toContain(
      'lines.push({ kind: "coin", text: `+${fmt(msg.coin)} ${CURRENCY_NAME}` });',
    );
    // hình trong bảng == hình tĩnh G3a / G3a-2 của index.html: tiền tệ và kiếm không hiện hai kiểu
    const norm = (x: string) =>
      x
        .replace(/\s+/g, " ")
        .replace(/ ?(\/?>) ?/g, "$1")
        .replace(/ ?</g, "<")
        .trim();
    const flat = norm(read("../index.html"));
    for (const [name, n] of [
      ["linh-thach", 4],
      ["kiem", 3],
    ] as const)
      expect(flat.split(`focusable="false">${norm(GD_ICONS[name].svg)}</svg>`), name).toHaveLength(
        n + 1,
      );
    // bản tĩnh khớp ĐÚNG cặp của bảng: quỹ tông môn = cặp mang tên, ba chỗ còn lại (HUD, bảng nhân vật, cửa hàng) = cặp trang trí
    expect(flat.split(norm(lt)), "cặp mang tên").toHaveLength(2);
    expect(flat.split(norm(tt)), "cặp trang trí").toHaveLength(4);
    expect(flat).toMatch(
      /Số dư quỹ tông môn:<\/small><div class="sect-treasury-amount"><span class="coin-gem"><span class="gd-cu">💎<\/span><svg class="gd-moi gd-ico-linh-thach" viewBox="0 0 16 16" role="img" aria-label="Linh thạch"/,
    );
    // nối thật: không còn chỗ nào trong ui.ts gán thẳng chuỗi có 💎 / ⚔ vào textContent
    // (cửa hàng NPC nằm ở panel nạp lười từ #2383: cùng một nối thật, đếm gộp ui.ts + panel)
    const ui = read("./ui.ts") + "\n" + read("./panels/shop-forge-modal.ts");
    expect(ui).not.toMatch(/textContent =[^;]*[💎⚔]/u);
    expect(ui.match(/setGdText\(/g)).toHaveLength(5);
    expect(ui.match(/setGdText\([^;]*"linh-thach",?\s*\);/g)).toHaveLength(5);
    expect(ui.match(/setGdIcon\((icon|ico), "linh-thach"\);/g)).toHaveLength(2);
    expect(ui).toContain(
      'setGdText(coinEl, `+${msg.reward.coin} ${CURRENCY_NAME} 💎`, "linh-thach");',
    );
    expect(ui).toContain('setGdIcon(sealEl, "kiem");');
    // dòng xem trước của ô số lượng (câu do ui.ts đưa qua `preview`) cũng đi qua setGdText
    const qs = read("./qty-stepper.ts");
    expect(qs).toMatch(/setGdText\(\s*note,[^;]*"linh-thach",\s*\);/);
    expect(qs).not.toMatch(/note\.textContent =/);
  });

  it("G3a-3 (lát 7, mẫu): vương miện đội trưởng và ổ khoá xuất thân do mã dựng từ bảng; vương miện MANG NHÃN (hình đứng một mình), ổ khoá là trang trí (chữ Khóa đứng cạnh)", () => {
    // vương miện: hình mang tên "Đội trưởng"; không gọi kèm nhãn thì vẫn là trang trí như mọi khoá
    const vm = gdIconHtml("vuong-mien", true);
    expect(vm).toContain('role="img" aria-label="Đội trưởng"');
    expect(vm).not.toContain("aria-hidden");
    expect(gdIconHtml("vuong-mien")).toContain('aria-hidden="true"');
    expect(GD_ICONS["vuong-mien"].label).toBe("Đội trưởng");
    // setGdIcon chuyển đúng cờ nhãn; mặc định (hai tham số) vẫn là trang trí: các chỗ gọi cũ không đổi nghĩa
    const el = { innerHTML: "" };
    setGdIcon(el, "vuong-mien", true);
    expect(el.innerHTML).toBe(vm);
    setGdIcon(el, "vuong-mien");
    expect(el.innerHTML).toBe(gdIconHtml("vuong-mien"));
    // ổ khoá không có nhãn: dù xin nhãn cũng chỉ là trang trí (chữ "Khóa" cạnh nó là tên)
    expect("label" in GD_ICONS["o-khoa"]).toBe(false);
    expect(gdIconHtml("o-khoa", true)).toBe(gdIconHtml("o-khoa"));
    expect(gdIconHtml("o-khoa")).toContain('aria-hidden="true"');
    // câu "🔒 Khóa": hình đi trước, chữ là nút văn bản; chữ của phần tử không đổi
    const ops: [string, string][] = [];
    const tag = {
      set textContent(v: string | null) {
        ops.push(["set", v ?? ""]);
      },
      append(v: string) {
        ops.push(["text", v]);
      },
      insertAdjacentHTML(_pos: "beforeend", h: string) {
        ops.push(["html", h]);
      },
    };
    setGdText(tag, "🔒 Khóa", "o-khoa");
    expect(ops).toEqual([
      ["set", ""],
      ["html", gdIconHtml("o-khoa")],
      ["text", " Khóa"],
    ]);
    expect(ops.map((o) => o[1].replace(/<[^>]*>/g, "")).join("")).toBe("🔒 Khóa");
    // hai hình khác nhau, mỗi hình có phần tô đặc (đọc được ở 11 px) và một nét phụ
    for (const name of ["vuong-mien", "o-khoa"] as const) {
      const svg = GD_ICONS[name].svg;
      expect(svg.match(/<path /g), name).toHaveLength(2);
      expect(svg, name).toMatch(
        /^<g [^>]*><path d="[^"]+z" fill="currentColor" stroke-width="1" \/>/,
      );
      // mọi toạ độ nằm trong lưới 16x16
      for (const n of svg.match(/-?\d*\.?\d+/g)!.map(Number))
        expect(Math.abs(n), name).toBeLessThanOrEqual(16);
    }
    expect(GD_ICONS["vuong-mien"].svg).not.toBe(GD_ICONS["o-khoa"].svg);
    // nối thật: hai nơi từng gán textContent nay đi qua bảng; emoji không còn được gán thẳng ở đó
    const ui = read("./ui.ts");
    expect(ui).toContain('setGdIcon(leaderIcon, "vuong-mien", true);');
    expect(ui).not.toContain('leaderIcon.textContent = "👑"');
    // title "Đội trưởng" (chú giải khi rê chuột) giữ nguyên và trùng nhãn của hình
    expect(ui).toContain(`leaderIcon.title = "${GD_ICONS["vuong-mien"].label}";`);
    const limbo = read("./panels/limbo.ts");
    expect(limbo).toContain('setGdText(lockTag, "🔒 Khóa", "o-khoa");');
    expect(limbo).not.toContain("lockTag.textContent");
    expect(limbo).toContain('import { setGdText } from "../gd-icon";');
  });

  it("G3a-3 (lát 7): khiên / tim / kéo của dòng ghi chú thanh trùm: ba hình khác nhau theo màu chữ của chip, không nhãn; boss-bar-ui.ts ghi qua setGdText, không gán thẳng emoji", () => {
    const BA = ["khien", "tim", "keo"] as const;
    expect(BA.map((k) => GD_ICONS[k].emoji)).toEqual(["🛡", "💚", "✂"]);
    for (const name of BA) {
      const ico = GD_ICONS[name];
      // trang trí: chữ của dòng ("Giáp", "hồi máu", "Đã CẮT") là tên; xin nhãn cũng không có
      expect("label" in ico, name).toBe(false);
      expect(gdIconHtml(name, true), name).toBe(gdIconHtml(name));
      // theo màu chữ của chip (ba chip ba màu chữ), không màu cứng; toạ độ trong lưới 16x16
      expect(ico.svg, name).toMatch(/^<g fill="none" stroke="currentColor"/);
      expect(ico.svg, name).not.toMatch(/#[0-9a-f]{3,6}/i);
      for (const n of ico.svg.match(/-?\d*\.?\d+/g)!.map(Number))
        expect(Math.abs(n), name).toBeLessThanOrEqual(16);
    }
    expect(new Set(BA.map((k) => GD_ICONS[k].svg)).size).toBe(3);
    // khiên và tim: mỗi hình một khối đặc (ô chỉ ~10-15 px: nét rỗng không đọc được); kéo: hai lưỡi + hai vòng tay cầm rỗng
    expect(GD_ICONS.khien.svg.match(/<path /g)).toHaveLength(1);
    expect(GD_ICONS.khien.svg).toMatch(/<path d="[^"]+z" fill="currentColor"/);
    // khiên phủ gần hết lưới (ô hẹp bằng ký tự cũ): rộng >= 12 / 16, cao >= 13 / 16
    expect(GD_ICONS.khien.svg).toMatch(/d="M8 1\.2l6\.3 [^"]*-6\.3[^"]*"/);
    expect(GD_ICONS.tim.svg).toMatch(/<path d="[^"]+z" fill="currentColor"/);
    expect(GD_ICONS.keo.svg.match(/<circle /g)).toHaveLength(2);
    expect(GD_ICONS.keo.svg).not.toContain('fill="currentColor"');
    // 🛡 và ✂ là ký tự CHỮ hẹp: hình rộng đúng bước của ký tự cũ (đo trong Chrome ở cỡ 12 px) để chip không dài ra; tim giữ bề rộng emoji mặc định
    expect(read("./style.css")).toMatch(/\n\.gd-moi\.gd-ico-khien \{\n {2}width: 0\.861em;\n\}/);
    expect(read("./style.css")).toMatch(/\n\.gd-moi\.gd-ico-keo \{\n {2}width: 0\.838em;\n\}/);
    expect(read("./style.css")).not.toMatch(/\.gd-ico-tim\b/);
    // câu có SỐ của máy chủ: số đi vào bằng nút văn bản, mã HTML chỉ là cặp của bảng
    const ops: [string, string][] = [];
    const tag = {
      set textContent(v: string | null) {
        ops.push(["set", v ?? ""]);
      },
      append(v: string) {
        ops.push(["text", v]);
      },
      insertAdjacentHTML(_pos: "beforeend", h: string) {
        ops.push(["html", h]);
      },
    };
    setGdText(tag, "🛡 Giáp: nhận 40% sát thương (3 s)", "khien");
    expect(ops).toEqual([
      ["set", ""],
      ["html", gdIconHtml("khien")],
      ["text", " Giáp: nhận 40% sát thương (3 s)"],
    ]);
    // nối thật: ba dòng đi qua bảng; mã không còn gán thẳng chữ có emoji vào hai chip
    const bb = read("./boss-bar-ui.ts");
    expect(bb).toContain('setNote(this.armor, armorText, "khien");');
    expect(bb).toContain(
      'const healIcon: GdIconName = !m.heal && m.healNote?.state === "cut" ? "keo" : "tim";',
    );
    expect(bb).toContain("setNote(this.heal, healText, healIcon);");
    expect(bb).toContain("if (e.textContent !== t) setGdText(e, t, name);");
    expect(bb).not.toMatch(/setText\(this\.(armor|heal),/);
    expect(bb).not.toMatch(/\.innerHTML\b/);
  });

  it("lát 11: nút đang bật (`.sk.on`, Đả tọa): chữ nhỏ đọc được >= 4,5:1 trên MỌI cảnh ở bản tự làm (đĩa trên nền mực đặc, lớp vàng 45 % giữ nguyên); bản đang dùng dưới 3:1 trên cảnh sáng", () => {
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const cssVar = (k: string) => parseHex(new RegExp(`--${k}: (#[0-9a-f]{6});`).exec(base)![1]!);
    const rgba = (v: string) => {
      const m = /rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/.exec(v)!;
      return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])] as const;
    };
    // màu chữ và độ mờ của nhãn nút lấy từ style.css: giấy, mờ 0,85
    expect(base).toMatch(/\n\.sk \{[^}]*color: var\(--paper\);/);
    const mo = Number(/\n\.sk small \{[^}]*opacity: ([\d.]+);/.exec(base)![1]);
    expect(mo).toBe(0.85);
    // ... và bản tự làm KHÔNG đè màu / độ mờ của nhãn (tỉ số dưới đây tính với đúng 0,85 đó: hạ độ mờ chữ ở bất kỳ tệp nào thì ca này đỏ)
    for (const r of rules)
      if (r.selectors.some((x) => /\.sk\b.*\bsmall\b/.test(x) || /\.sk(\.on)?$/.test(x)))
        expect(
          r.decls.filter(([k]) => k === "opacity" || k === "color"),
          r.selectors.join(),
        ).toEqual([]);
    expect(base.match(/\n\.sk[^{\n]*small[^{\n]*\{[^}]*opacity:/g)).toHaveLength(1);
    const paper = cssVar("paper");
    const chuTren = (nen: Rgb) => contrast(compositeOver([...paper, mo], nen), nen);
    // bản đang dùng: đĩa vàng TRONG SUỐT, cảnh xuyên qua
    const vangCu = rgba(/\n\.sk\.on \{[^}]*background: (rgba\([^)]+\));/.exec(base)![1]!);
    expect(vangCu).toEqual([201, 162, 74, 0.45]);
    const CO_SANG: Rgb = [150, 160, 111]; // điểm cỏ sáng nhất dưới chữ, đo trong Chrome ở 390x844 (bản đồ mặc định)
    expect(chuTren(compositeOver(vangCu, CO_SANG))).toBeLessThan(3);
    // bản tự làm: nền mực ĐẶC (không alpha) + lớp vàng đúng 45 % như bản đang dùng + lớp sáng của kiểu viền chung tắt hẳn ở 55 %
    const on = new Map(rules.find((r) => r.selectors.includes("html.gd-tulam .sk.on"))!.decls);
    expect(parseHex(on.get("background-color")!)).toEqual(cssVar("ink"));
    const anh = on.get("background-image")!;
    const chung = new Map(rules.find((r) => r.selectors.includes("html.gd-tulam .sk"))!.decls);
    expect(anh.startsWith(`${chung.get("background-image")}, `)).toBe(true);
    expect(chung.get("background-image")).toMatch(/rgba\(243, 236, 218, 0\) 55%\)$/);
    const lopVang = anh.slice(chung.get("background-image")!.length + 2);
    expect(lopVang).toBe(
      `linear-gradient(rgba(${vangCu.slice(0, 3).join(", ")}, ${vangCu[3]}), rgba(${vangCu.slice(0, 3).join(", ")}, ${vangCu[3]}))`,
    );
    // nền chữ không còn phụ thuộc cảnh: cùng một số trên cỏ sáng, trắng tuyệt đối, đen
    const nen = compositeOver(vangCu, cssVar("ink"));
    const tp = chuTren(nen);
    expect(tp).toBeGreaterThanOrEqual(4.5);
    expect(tp).toBeLessThan(5.2); // đĩa không tối quá mức cần (vẫn là nâu VÀNG, còn nhận ra trạng thái bật)
    // quầng vàng báo trạng thái bật giữ nguyên
    expect(on.get("box-shadow")).toContain("0 0 14px rgba(201, 162, 74, 1)");
  });

  it("lát 11 (phần 2): khung truyền âm lúc tự mờ: chữ tin nhắn >= 4,5:1 so với nền quanh nó trên cỏ sáng nhất, ở mức mờ THẤP NHẤT đạt ngưỡng; rê chuột / tiêu điểm / đang gõ vẫn sáng hẳn", () => {
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    // bản đang dùng: cả khung mờ còn 0.4; sáng hẳn bằng MỘT luật `opacity: 1` có độ ưu tiên thấp hơn luật của bản tự làm
    expect(base).toMatch(/\n#chat\.idle \{\s*opacity: 0\.4;\s*\}/);
    expect(base).toMatch(
      /\n#chat:hover,\n#chat:focus-within,\n#chat\.typing \{\s*opacity: 1;\s*\}/,
    );
    expect(base.match(/\n#chat[^{]*\{[^}]*opacity:/g)).toHaveLength(2);
    // ... nên luật mới phải tự loại ba trạng thái đó; đúng MỘT luật, chỉ `opacity`
    const SEL = "html.gd-tulam #chat.idle:not(:hover):not(:focus-within):not(.typing)";
    const mine = rules.filter((r) =>
      r.selectors.some((x) => /#chat\b/.test(x) && !/ #chat /.test(x)),
    );
    expect(mine.map((r) => r.selectors)).toEqual([[SEL]]);
    expect(mine[0]!.decls.map(([k]) => k)).toEqual(["opacity"]);
    const mo = Number(mine[0]!.decls[0]![1]);
    // mô hình (khớp số đo trong Chrome tới 0,05): độ mờ o của CẢ phần tử trộn chữ lẫn nền khung với cảnh. Nền khung = `--panel` của style.css
    const panel = /--panel: rgba\((\d+), (\d+), (\d+), ([\d.]+)\);/.exec(base)!;
    expect(base).toMatch(/\n\.panel \{\s*background: var\(--panel\);/);
    expect(read("../index.html")).toMatch(/<div id="chat" class="panel[ "]/);
    const paper = parseHex(/--paper: (#[0-9a-f]{6});/.exec(base)![1]!);
    const CO_SANG: Rgb = [150, 160, 111]; // điểm cỏ sáng nhất, cùng số với ca nút đang bật
    const tp = (o: number, chu: Rgb, canh: Rgb) => {
      const khung = compositeOver(
        [Number(panel[1]), Number(panel[2]), Number(panel[3]), Number(panel[4])],
        canh,
      );
      return contrast(compositeOver([...chu, o], canh), compositeOver([...khung, o], canh));
    };
    expect(tp(0.4, paper, CO_SANG)).toBeLessThan(3); // bản đang dùng: 2,49
    expect(tp(0.5, paper, CO_SANG)).toBeLessThan(4.5); // 0.5 của bản khảo sát CHƯA đủ: 3,14
    expect(tp(mo, paper, CO_SANG)).toBeGreaterThanOrEqual(4.5);
    // mức THẤP NHẤT đạt ngưỡng (bước 0,01): khung vẫn lùi ra khi rảnh
    expect(tp(mo - 0.01, paper, CO_SANG)).toBeLessThan(4.5);
    expect(mo).toBeLessThan(0.7);
    // quay-giao-dien.mjs --do-mo chờ đúng hai mức này
    const quay = read("../scripts/quay-giao-dien.mjs");
    expect(quay).toMatch(new RegExp(`\\? "${mo}"\\s*: "0\\.4"`));
    expect(quay).toContain("mo.opacity === MO");
  });

  it("lát 11 (phần 3): chữ số lượng của ô túi: >= 4,5:1 trên quầng độ hiếm sáng nhất, và trên thẻ mực của bản tự làm >= 4,5:1 dù phía sau là gì (góc ke ô đang chọn, hình món đồ)", () => {
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const kieu = /\n\.inv-slot \.slot-qty \{([^}]*)\}/.exec(base)![1]!;
    const chu = parseHex(/color: (#[0-9a-f]{6});/.exec(kieu)![1]!);
    expect(kieu).toMatch(/font-size: var\(--fs-11\);\s*font-weight: 700;/);
    // nền ô của style.css: đen 45 % trên nền bảng (mực): coi như mực đặc là ca SÁNG nhất của nền ô
    const ink = parseHex(/--ink: (#[0-9a-f]{6});/.exec(base)![1]!);
    // quầng: bóng trong hắt từ đáy; đo trong Chrome điểm sáng nhất dưới chữ số ở bậc cao nhất là (128, 91, 36) = 50 % màu bậc trên nền ô gần đen (18, 16, 13): 5,66:1.
    // Ghim hình của bóng (đổi độ nhoè / độ lan là đổi đỉnh quầng) và tính đỉnh 50 % trên nền MỰC (sáng hơn nền ô thật: tính dè) cho mọi bậc CÓ quầng (bậc có dấu)
    const of = (sel: string) =>
      new Map(rules.find((r) => r.selectors.length === 1 && r.selectors[0] === sel)!.decls);
    expect(of("html.gd-tulam .inv-slot").get("box-shadow")).toContain(
      "inset 0 -12px 12px -10px var(--gd-quang, transparent)",
    );
    const mau = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    const tpQuang = RARITY_COLORS.filter((_, i) => RARITY_MARKS[i] !== "").map((c) =>
      contrast(chu, compositeOver([...mau(c), 0.5], ink)),
    );
    expect(tpQuang).toHaveLength(4);
    expect(RARITY_MARKS[0]).toBe("");
    for (const t of tpQuang) expect(t).toBeGreaterThanOrEqual(4.5);
    // thẻ mực sau chữ số: chỉ khi có số (ô một món không ghi số: phần tử rỗng không để lại chấm), chỉ tô (không đổi hộp)
    const THE = "html.gd-tulam .inv-slot .slot-qty:not(:empty)";
    expect(
      rules.filter((r) => r.selectors.some((x) => x.includes(".slot-qty"))).map((r) => r.selectors),
    ).toEqual([[THE]]);
    const the = of(THE);
    expect([...the.keys()].sort()).toEqual(["background-color", "border-radius", "box-shadow"]);
    const nen = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(the.get("background-color")!)!;
    expect(the.get("box-shadow")).toBe(`0 0 0 1px ${nen[0]}`);
    const theRgba = [Number(nen[1]), Number(nen[2]), Number(nen[3]), Number(nen[4])] as const;
    // ca xấu nhất phía sau thẻ: trắng tuyệt đối (sáng hơn nét góc ke và mọi hình món đồ)
    expect(contrast(chu, compositeOver(theRgba, [255, 255, 255]))).toBeGreaterThanOrEqual(4.5);
    // ... mà không có thẻ thì chữ số trên nét góc ke của ô đang chọn gần như mất (đo 1,09)
    const ke = /linear-gradient\(rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/.exec(
      of("html.gd-tulam .inv-slot.selected").get("background-image")!,
    )!;
    expect(
      contrast(
        chu,
        compositeOver([Number(ke[1]), Number(ke[2]), Number(ke[3]), Number(ke[4])], ink),
      ),
    ).toBeLessThan(1.5);
    // thẻ còn trong (không đặc): quầng và hình vẫn thấp thoáng phía sau
    expect(theRgba[3]).toBeLessThan(0.9);
    // phần tử số lượng do mã tạo sẵn ở MỌI ô và để rỗng khi chỉ có một món
    expect(read("./ui.ts")).toContain('qty.className = "slot-qty";');
  });

  it("lát 10a: hai bảng có nền / viền riêng (Phiên bản đã cũ, kết thúc bí cảnh) nhận nét kép + bốn góc ke + góc 3 px, GIỮ nguyên nền, viền và bóng gốc; chỉ hộp giữa màn; bí cảnh không có vạch tiêu đề", () => {
    const of = (sel: string) => new Map(rules.find((r) => r.selectors.includes(sel))!.decls);
    const base = read("./style.css");
    const CU = 'html.gd-tulam:not([data-form="phone"]) .sheet.outdated-modal';
    const BC = 'html.gd-tulam:not([data-form="phone"]) .sheet.dungeon-end-modal';
    // mỗi bảng đúng MỘT luật khung, đứng một mình (không gộp bộ chọn), và vẫn nằm trong danh sách loại của khung G2 (hai luật không chồng nhau)
    for (const sel of [CU, BC]) {
      expect(rules.filter((r) => r.selectors.includes(sel)).map((r) => r.selectors)).toEqual([
        [sel],
      ]);
      expect(sel).toMatch(PREFIX);
    }
    const g2 = rules.flatMap((r) => r.selectors).find((x) => x.includes(":not(#settings-modal)"))!;
    expect(g2).toContain(":not(.dungeon-end-modal):not(.outdated-modal)");
    // bộ chọn trùng lớp với luật gốc của style.css (`.sheet.<bảng>`), thêm tiền tố nên thắng mà không cần id / !important
    expect(base).toContain("\n.sheet.outdated-modal {");
    expect(base).toContain("\n.sheet.dungeon-end-modal {");
    const n = (v: string) => {
      let depth = 0,
        count = 1;
      for (const ch of v) {
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        else if (ch === "," && depth === 0) count++;
      }
      return count;
    };
    for (const sel of [CU, BC]) {
      const d = of(sel);
      // chỉ sáu thuộc tính vẽ, không thuộc tính nào đổi hộp; nền / viền gốc không bị đè
      expect([...d.keys()].sort()).toEqual([
        "background-image",
        "background-position",
        "background-repeat",
        "background-size",
        "border-radius",
        "box-shadow",
      ]);
      expect(d.get("border-radius")).toBe("3px");
      expect(d.get("background-repeat")).toBe("no-repeat");
      // tám nét góc + lớp nền: ba danh sách cùng 9 mục; lớp nền phủ kín, tám nét là 16 x 2 / 2 x 16 cách mép 5 px như khung chung
      for (const k of ["background-image", "background-size", "background-position"])
        expect(n(d.get(k)!), `${sel} ${k}`).toBe(9);
      expect(d.get("background-size")).toBe(of(g2).get("background-size"));
      expect(d.get("background-position")).toBe(of(g2).get("background-position"));
      expect(
        d.get("box-shadow")!.startsWith("inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px "),
      ).toBe(true);
    }
    // Phiên bản đã cũ: nền toả tròn + hai lớp bóng (lớp tối 100vmax) của style.css kê lại NGUYÊN VĂN; góc ke vàng của khung chung
    const cu = of(CU);
    const luatCu = /\n\.sheet\.outdated-modal \{([^}]*)\}/.exec(base)![1]!;
    const nenCu = /background: (radial-gradient\([^;]+\));/.exec(luatCu)![1]!;
    const bongCu = /box-shadow:\s*([^;]+);/.exec(luatCu)![1]!.replace(/\s+/g, " ");
    expect(cu.get("background-image")!.endsWith(`, ${nenCu}`)).toBe(true);
    expect(bongCu).toBe("0 0 0 100vmax rgba(0, 0, 0, 0.75), 0 16px 40px rgba(0, 0, 0, 0.9)");
    expect(cu.get("box-shadow")).toBe(
      `inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(201, 162, 74, 0.22), ${bongCu}`,
    );
    expect(cu.get("background-image")!.match(/rgba\(201, 162, 74, 0\.9\)/g)).toHaveLength(16);
    // ... và bản ĐẬM của style.css ở máy cảm ứng / cửa sổ hẹp (`@media (pointer: coarse), (max-width: 640px)`: 0.8 / 0.95) cũng kê lại nguyên văn. Đây là khối
    // `@media` ĐẦU của tệp (khối thứ hai: ô tích UI-07, có ca riêng): cùng điều kiện, cùng bộ chọn với luật khung, chỉ `box-shadow`, đứng SAU luật khung (cùng độ ưu tiên thì luật sau thắng)
    const media = parseMedia(CSS);
    const mediaCu = /\n(@media [^{]+) \{\n {2}\.sheet\.outdated-modal \{([^}]*)\}\n\}/.exec(base)!;
    const bongDam = /box-shadow:\s*([^;]+);/.exec(mediaCu[2]!)![1]!.replace(/\s+/g, " ");
    expect(mediaCu[1]).toBe("@media (pointer: coarse), (max-width: 640px)");
    expect(bongDam).toBe("0 0 0 100vmax rgba(0, 0, 0, 0.8), 0 16px 40px rgba(0, 0, 0, 0.95)");
    expect(base.match(/\.sheet\.outdated-modal \{/g)).toHaveLength(2);
    expect(media).toHaveLength(2);
    expect(media.slice(0, 1)).toEqual([
      {
        prelude: mediaCu[1],
        rules: [
          {
            selectors: [CU],
            decls: [
              [
                "box-shadow",
                `inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(201, 162, 74, 0.22), ${bongDam}`,
              ],
            ],
          },
        ],
      },
    ]);
    const tran = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(tran.indexOf("@media")).toBeGreaterThan(tran.indexOf(`${CU} {`));
    expect(tran.match(/@/g)).toHaveLength(2);
    // kết thúc bí cảnh: nét trong lấy ĐÚNG màu viền tím của style.css (#a855f7 = 168, 85, 247), góc ke tím nhạt, KHÔNG pha vàng; bóng ngoài là bóng của `.modal-box`
    const bc = of(BC);
    expect(/\n\.sheet\.dungeon-end-modal \{[^}]*border: 2px solid #a855f7;/.test(base)).toBe(true);
    expect([0xa8, 0x55, 0xf7]).toEqual([168, 85, 247]);
    expect(bc.get("box-shadow")).toBe(
      "inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(168, 85, 247, 0.3), 0 12px 36px rgba(0, 0, 0, 0.75)",
    );
    expect(base).toMatch(/\n\.modal-box \{[^}]*box-shadow: 0 12px 36px rgba\(0, 0, 0, 0\.75\);/);
    expect(bc.get("background-image")!.match(/rgba\(216, 180, 254, 0\.9\)/g)).toHaveLength(16);
    expect(bc.get("background-image")).not.toContain("201, 162, 74");
    expect(bc.has("background")).toBe(false);
    expect(bc.has("background-color")).toBe(false);
    // TÍM là ngoại lệ CÓ TÊN ngoài bảng màu của tệp (A chốt ở #1954): chỉ ĐÚNG ba giá trị dưới đây, chỉ trong luật khung của bí cảnh. Quét mọi màu tím-ish viết
    // bằng rgba / hex ở TOÀN tệp (kể cả khối @media): kênh lam trội hơn lục rõ rệt và đỏ > lục là tím; ngoài luật bí cảnh không được có màu nào như vậy
    const TIM_BI_CANH = [
      "rgba(168, 85, 247, 0.3)",
      "rgba(216, 180, 254, 0.9)",
      "rgba(216, 180, 254, 0.07)",
      "rgba(216, 180, 254, 0)",
    ];
    const laTim = (r: number, g: number, b: number) => b - g >= 40 && r - g >= 20;
    const timTrong = (v: string) => [
      ...[...v.matchAll(/rgba?\((\d+), ?(\d+), ?(\d+)[^)]*\)/g)]
        .filter((m) => laTim(Number(m[1]), Number(m[2]), Number(m[3])))
        .map((m) => m[0]),
      ...[...v.matchAll(/#[0-9a-fA-F]{6}\b/g)]
        .filter((m) => {
          const c = parseHex(m[0]);
          return laTim(c[0], c[1], c[2]);
        })
        .map((m) => m[0]),
    ];
    expect(laTim(168, 85, 247) && laTim(216, 180, 254) && laTim(147, 51, 234)).toBe(true);
    expect(laTim(201, 162, 74) || laTim(163, 29, 29) || laTim(243, 236, 218)).toBe(false);
    const moiLuat = [...rules, ...media.flatMap((b) => b.rules)];
    for (const r of moiLuat)
      for (const [p, v] of r.decls) {
        const tim = timTrong(v);
        if (r.selectors.length === 1 && r.selectors[0] === BC)
          for (const t of tim) expect(TIM_BI_CANH, `${p}: ${t}`).toContain(t);
        else expect(tim, `${r.selectors.join()} ${p}`).toEqual([]);
      }
    expect(timTrong([...bc.values()].join(" ")).length).toBe(1 + 16 + 2);
    expect(
      bc
        .get("background-image")!
        .endsWith(
          ", linear-gradient(180deg, rgba(216, 180, 254, 0.07) 0, rgba(216, 180, 254, 0) 96px)",
        ),
    ).toBe(true);
    // tiêu đề canh giữa của bí cảnh: bỏ vạch nét bút (luật đứng SAU luật vạch chung, cùng độ ưu tiên); bảng bản cũ vẫn có vạch
    const VACH = "html.gd-tulam .modal-box > header";
    const BO = "html.gd-tulam .dungeon-end-modal > header";
    expect([...of(BO)]).toEqual([["background-image", "none"]]);
    expect(rules.findIndex((r) => r.selectors.includes(BO))).toBeGreaterThan(
      rules.findIndex((r) => r.selectors.includes(VACH)),
    );
    expect(base).toMatch(/\n\.dend-header \{\n {2}text-align: center;/);
    expect(read("../index.html")).toMatch(
      /class="panel modal-box sheet sheet-card dungeon-end-modal"[\s\S]{0,200}?<header class="dend-header">/,
    );
    expect(
      rules.flatMap((r) => r.selectors).some((x) => x.includes("outdated-modal > header")),
    ).toBe(false);
  });

  it("lát 10b: Cài đặt + Phím tắt (hộp tự cuộn): thanh cuộn chỉ đổi MÀU (rãnh trong suốt, không đổi bề rộng), rồi nhận đúng bộ nét của khung G2; nền riêng giữ nguyên; chỉ hộp giữa màn", () => {
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const sheet = read("./sheet.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const S = 'html.gd-tulam:not([data-form="phone"]) #settings-modal';
    const K = 'html.gd-tulam:not([data-form="phone"]) #keys-modal';
    // đúng MỘT luật cho hai bảng (không luật nào khác của tệp bắt đầu bằng hai id này), và hai bảng vẫn nằm trong danh sách loại của luật khung chung
    const mine = rules.filter((r) =>
      r.selectors.some((x) => / #(settings|keys)-modal( |$)/.test(x)),
    );
    expect(mine.map((r) => r.selectors)).toEqual([[S, K]]);
    for (const x of [S, K]) expect(x).toMatch(PREFIX);
    const g2 = rules.find((r) =>
      r.selectors.some((x) => x.includes(".modal-box:not(#settings-modal):not(#keys-modal)")),
    )!;
    // lý do phải có luật riêng: tấm chung TỰ cuộn (thanh cuộn nằm trong viền, trên hai góc ke phải)
    expect(sheet).toMatch(/\n\.sheet \{[^}]*overflow-y: auto;/);
    const html = read("../index.html");
    for (const id of ["settings-modal", "keys-modal"])
      expect(html).toMatch(new RegExp(`id="${id}"\\s+class="panel modal-box sheet"`));
    // bộ nét = ĐÚNG từng thuộc tính của luật khung chung (hai bảng dùng bóng gốc của `.sheet`, trùng bóng của `.modal-box`), cộng đúng một thuộc tính thanh cuộn
    const d = new Map(mine[0]!.decls);
    expect([...d.keys()].sort()).toEqual([...g2.decls.map(([k]) => k), "scrollbar-color"].sort());
    for (const [k, v] of g2.decls) expect(d.get(k), k).toBe(v);
    const bong = (css: string, sel: string) =>
      new RegExp(`\\n${sel} \\{[^}]*box-shadow: ([^;]+);`).exec(css)?.[1];
    expect(bong(sheet, "\\.sheet")).toBe("0 12px 36px rgba(0, 0, 0, 0.75)");
    expect(bong(sheet, "\\.sheet")).toBe(bong(base, "\\.modal-box"));
    expect(d.get("box-shadow")!.endsWith(`, ${bong(sheet, "\\.sheet")}`)).toBe(true);
    // hai bảng không có bóng / viền riêng ở style.css; nền riêng (Phím tắt nền ĐẶC để chữ bảng dưới không lộ) không bị đè: luật mới không đặt `background` / `background-color`
    for (const id of ["settings-modal", "keys-modal"]) {
      const luat = new RegExp(`\\n#${id} \\{([^}]*)\\}`).exec(base)![1]!;
      expect(luat).not.toMatch(/box-shadow|border|overflow|scrollbar/);
    }
    const nenK = /\n#keys-modal \{[^}]*background: (rgb\((\d+), (\d+), (\d+)\));/.exec(base)!;
    expect(d.has("background")).toBe(false);
    expect(d.has("background-color")).toBe(false);
    // thanh cuộn: CHỈ màu. `scrollbar-width` / `scrollbar-gutter` đổi bề rộng nội dung (đo trong Chrome: thin làm nội dung rộng thêm 5 px) nên cấm ở cả tệp
    const tran = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(tran).not.toMatch(/scrollbar-(width|gutter)|::-webkit-scrollbar/);
    expect(tran.match(/scrollbar-color/g)).toHaveLength(1);
    const sc = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\) transparent$/.exec(
      d.get("scrollbar-color")!,
    )!;
    const paper = parseHex(/--paper: (#[0-9a-f]{6});/.exec(base)![1]!);
    expect([Number(sc[1]), Number(sc[2]), Number(sc[3])]).toEqual([...paper]);
    // tay kéo nhìn thấy được (>= 3:1 so với nền bảng, chuẩn cho thành phần giao diện) nhưng không chói bằng chữ (< 4,5)
    const nen: Rgb = [Number(nenK[2]), Number(nenK[3]), Number(nenK[4])];
    const tay = compositeOver([...paper, Number(sc[4])], nen);
    expect(contrast(tay, nen)).toBeGreaterThanOrEqual(3);
    expect(contrast(tay, nen)).toBeLessThan(4.5);
  });

  it("G4: ô túi đồ: ô trống nhận diện bằng lớp `empty` mà ui.ts / sect-tabs.ts bật, quầng độ hiếm lấy `--rar` của rarity.ts (chỉ ô có dấu), ô đang chọn giữ vòng sáng + bốn góc; không đè viền độ hiếm", () => {
    const of = (sel: string) =>
      new Map(rules.find((r) => r.selectors.length === 1 && r.selectors[0] === sel)!.decls);
    const EMPTY = "html.gd-tulam .inv-slot.empty";
    // lớp và biến mà CSS dựa vào phải còn trong mã (bỏ dòng bật lớp ở ui.ts / sect-tabs.ts hay đổi rarity.ts mà quên CSS thì đỏ); KHÔNG bộ chọn nào còn buộc
    // vào chữ tiếng Việt của aria-label (A chốt ở #1919; lớp do #1924 thêm ở túi đồ và hai lưới kho tông môn)
    expect(read("./ui.ts")).toContain('btn.classList.toggle("empty", !(s && def));');
    expect(read("./panels/sect-tabs.ts")).toContain(
      'btn.classList.toggle("empty", !(slot && def));',
    );
    expect(CSS.replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/aria-label/);
    expect(rules.filter((r) => r.selectors.some((x) => x.startsWith(EMPTY)))).toHaveLength(1);
    expect(read("./rarity.ts")).toContain('el.style.setProperty("--rar", s.color)');
    // ô trống KHÔNG được sáng hơn ô có đồ (B, #1919): không luật nào của ô trống đặt nền, nên nó dùng chung nền tối của `.inv-slot` ở style.css
    for (const r of rules)
      if (r.selectors.includes(EMPTY))
        expect(r.decls.filter(([k]) => k.startsWith("background"))).toEqual([]);
    expect(read("./style.css")).toMatch(
      /\n\.inv-slot \{\n(?: {2}[^\n]*\n)*? {2}background: rgba\(0, 0, 0, 0\.45\);/,
    );
    expect(of(`${EMPTY} .slot-icon`).get("box-shadow")).toBe("none");
    // quầng độ hiếm: mọi ô đọc `--gd-quang` (mặc định trong suốt), CHỈ ô có dấu độ hiếm mới gán nó = `--rar` (bậc thấp nhất không quầng)
    expect(of("html.gd-tulam .inv-slot").get("box-shadow")).toContain(
      "var(--gd-quang, transparent)",
    );
    expect([...of("html.gd-tulam .inv-slot[data-rbadge]")]).toEqual([["--gd-quang", "var(--rar)"]]);
    expect(
      rules.filter((r) => r.decls.some(([k]) => k === "--gd-quang")).map((r) => r.selectors),
    ).toEqual([
      ["html.gd-tulam .inv-slot[data-rbadge]"],
      ["html.gd-tulam .equip-slot-card[data-rbadge]"], // G4b: thẻ trang bị, cùng luật "chỉ ô có dấu"
    ]);
    expect(read("./rarity.ts")).toMatch(/if \(s\.mark\) el\.dataset\.rbadge = s\.mark;/);
    expect(CSS.replace(/\/\*[\s\S]*?\*\//g, "")).not.toContain("var(--rar,");
    const sel = of("html.gd-tulam .inv-slot.selected");
    // vòng sáng của style.css (`.inv-slot.selected`) phải còn: luật này đè `box-shadow` nên tự chép lại
    expect(read("./style.css")).toMatch(
      /\.inv-slot\.selected \{\n {2}box-shadow:\n {4}0 0 0 2px #ffe08a,/,
    );
    expect(sel.get("box-shadow")).toMatch(
      /^0 0 0 2px rgba\(255, 224, 138, 1\), 0 0 12px rgba\(255, 224, 138, 0\.55\),/,
    );
    expect(sel.get("box-shadow")).toContain("var(--gd-quang, transparent)");
    expect(sel.get("background-repeat")).toBe("no-repeat");
    const n = (v: string) => {
      let depth = 0,
        count = 1;
      for (const ch of v) {
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        else if (ch === "," && depth === 0) count++;
      }
      return count;
    };
    for (const k of ["background-image", "background-size", "background-position"])
      expect(n(sel.get(k)!), k).toBe(8);
    expect(sel.has("background")).toBe(false);
    // ô đang chọn CÓ dấu độ hiếm: BA góc (dấu ◆ ★ ở góc trên-trái thay góc thứ tư). Luật riêng chỉ đổi `background-size`, hai lớp ĐẦU về 0 và đó đúng là
    // hai lớp nằm ở góc trên-trái; sáu lớp còn lại y như ô chọn thường
    const sel3 = of("html.gd-tulam .inv-slot.selected[data-rbadge]");
    expect([...sel3.keys()]).toEqual(["background-size"]);
    const layers = (v: string) => v.split(",").map((x) => x.trim());
    const size4 = layers(sel.get("background-size")!);
    const size3 = layers(sel3.get("background-size")!);
    expect(size3.slice(0, 2)).toEqual(["0 0", "0 0"]);
    expect(size3.slice(2)).toEqual(size4.slice(2));
    expect(size4.every((x) => x === "7px 2px" || x === "2px 7px")).toBe(true);
    expect(layers(sel.get("background-position")!).slice(0, 2)).toEqual([
      "left 2px top 2px",
      "left 2px top 2px",
    ]);
    expect(read("./style.css")).toMatch(
      /\.inv-slot\[data-rbadge\]::before,[\s\S]{0,400}?top: 2px;\n {2}left: 4px;/,
    );
    expect(sel.has("background-color")).toBe(false);
    // viền theo độ hiếm do mã đặt nội tuyến: không luật nào của ô túi đụng `border-color`
    for (const r of rules)
      if (r.selectors.some((x) => x.includes(".inv-slot")))
        expect(r.decls.some(([k]) => k.startsWith("border-") && k !== "border-radius")).toBe(false);
  });

  it("tiền tố: nhận `html.gd-tulam ` và `html.gd-tulam:not([data-form=...]) `, không nhận bộ chọn lỏng", () => {
    for (const ok of [
      "html.gd-tulam .bar",
      'html.gd-tulam:not([data-form="phone"]) .modal-box:not(#settings-modal)',
      'html.gd-tulam:not([data-input="touch"]) .modal-close',
      'html.gd-tulam[data-form="phone"] .bar span',
    ])
      expect(ok).toMatch(PREFIX);
    for (const bad of [
      ".bar",
      "html .bar",
      "html.gd-tulam",
      "html.gd-tulamx .bar",
      "body html.gd-tulam .bar",
      "html:not(.gd-tulam) .bar",
      "html.gd-tulam, .bar",
      "html.gd-tulam:not([hidden]) .bar",
      "html.gd-tulam:is(html) .bar",
      "html.gd-tulam[hidden] .bar",
    ])
      expect(bad).not.toMatch(PREFIX);
  });

  it("G2: khung chỉ áp cho hộp giữa màn (không phải điện thoại), ấn son chỉ cho nút đóng của máy tính; nền / viền gốc không bị đè", () => {
    const of = (sel: string) => new Map(rules.find((r) => r.selectors.includes(sel))!.decls);
    // khung chỉ có MỘT luật, và danh sách bảng bị loại (nền / viền riêng, hộp tự cuộn) đúng bốn bảng có thật trong index.html
    const boxSel = rules
      .flatMap((r) => r.selectors)
      .filter((x) => /\.modal-box(:not\([^)]*\))*$/.test(x));
    expect(boxSel).toEqual([
      'html.gd-tulam:not([data-form="phone"]) .modal-box:not(#settings-modal):not(#keys-modal):not(.dungeon-end-modal):not(.outdated-modal)',
    ]);
    const html = read("../index.html");
    for (const id of ["settings-modal", "keys-modal"])
      expect(html).toMatch(new RegExp(`id="${id}"\\s+class="panel modal-box `));
    for (const cls of ["dungeon-end-modal", "outdated-modal"])
      expect(html).toMatch(new RegExp(`class="panel modal-box [^"]*\\b${cls}"`));
    const box = of(boxSel[0]!);
    // bảng chỉ dẫn người mới tự làm tối màn bằng lớp bóng 100vmax: luật khung thay cả `box-shadow` nên phải kê lại ĐÚNG hai lớp bóng gốc sau nét kép (G3a-3)
    const nguoiMoi = rules.filter((r) => r.selectors.some((x) => x.includes("newbie-guide-modal")));
    expect(nguoiMoi.map((r) => r.selectors)).toEqual([
      [
        'html.gd-tulam:not([data-form="phone"]) #newbie-guide-modal:not(#settings-modal):not(#keys-modal)',
      ],
    ]);
    // độ ưu tiên: luật khung có hai `:not(#id)` (mỗi cái tính như một id) nên luật kê lại phải có NHIỀU id hơn mới thắng (hai bản đầu viết bằng lớp: đứng sau mà
    // vẫn thua, đo trong Chrome thật thấy màn vẫn sáng)
    const soId = (x: string) => (x.match(/#[a-z-]+/g) ?? []).length;
    expect(soId(boxSel[0]!)).toBe(2);
    expect(soId(nguoiMoi[0]!.selectors[0]!)).toBeGreaterThan(soId(boxSel[0]!));
    expect(html).toMatch(/id="newbie-guide-modal"\s+class="panel modal-box /);
    expect(rules.indexOf(nguoiMoi[0]!)).toBeGreaterThan(
      rules.findIndex((r) => r.selectors.includes(boxSel[0]!)),
    );
    const bongGoc = /\n\.sheet\.newbie-guide-modal \{[^}]*?box-shadow:\s*([^;]+);/
      .exec(read("./style.css"))![1]!
      .replace(/\s+/g, " ");
    expect(bongGoc).toBe("0 0 0 100vmax rgba(0, 0, 0, 0.75), 0 12px 32px rgba(0, 0, 0, 0.85)");
    expect(nguoiMoi[0]!.decls).toEqual([
      [
        "box-shadow",
        `inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(201, 162, 74, 0.22), ${bongGoc}`,
      ],
    ]);
    expect(
      box
        .get("box-shadow")!
        .startsWith(
          "inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(201, 162, 74, 0.22), ",
        ),
    ).toBe(true);
    // không bảng nào KHÁC trong khung còn lớp tối 100vmax bị luật khung nuốt (bản cũ đã bị loại khỏi khung)
    expect(
      [...read("./style.css").matchAll(/\n(?: {2})?([^\n{]+) \{[^{}]*?100vmax/g)].map((m) => m[1]),
    ).toEqual([".sheet.outdated-modal", ".sheet.outdated-modal", ".sheet.newbie-guide-modal"]);
    expect(box.has("background")).toBe(false);
    expect(box.has("background-color")).toBe(false);
    expect(box.get("background-repeat")).toBe("no-repeat");
    // tám nét góc + một lớp sáng: ba danh sách cùng 9 mục (lệch là góc lặp kín bảng)
    // đếm mục ở cấp ngoài cùng (dấu phẩy trong ngoặc không tính)
    const n = (v: string) => {
      let depth = 0,
        count = 1;
      for (const ch of v) {
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        else if (ch === "," && depth === 0) count++;
      }
      return count;
    };
    expect(n(box.get("background-image")!)).toBe(9);
    expect(n(box.get("background-size")!)).toBe(9);
    expect(n(box.get("background-position")!)).toBe(9);
    // bóng đổ ngoài của hộp giữ nguyên như style.css
    expect(box.get("box-shadow")).toContain("0 12px 36px rgba(0, 0, 0, 0.75)");
    // nút đóng: lúc nghỉ là nền mực ấm (KHÔNG phải son: nút có ở mọi bảng), viền son; rê chuột / tiêu điểm mới đổ son; dấu x màu giấy đọc được ở cả hai nền
    const CLOSE = 'html.gd-tulam:not([data-input="touch"]) .modal-close';
    const close = of(CLOSE);
    // nút đóng nào bị style.css đặt nền bằng bộ chọn id (thắng bộ chọn lớp) thì phải được kê riêng ở CẢ ba luật, không thì nút đó đứng ngoài bản tự làm
    const closeIds = [...read("../index.html").matchAll(/id="([a-z-]+)"\s+class="modal-close"/g)]
      .map((m) => m[1]!)
      .filter((id) => new RegExp(`(^|\\n)#${id} \\{[^}]*background`).test(read("./style.css")));
    expect(closeIds).toEqual(["inv-close"]);
    const P = 'html.gd-tulam:not([data-input="touch"]) ';
    for (const id of closeIds)
      for (const state of ["", ":hover", ":focus-visible"]) {
        const withState = rules.filter((x) => x.selectors.includes(CLOSE + state));
        expect(withState.length).toBeGreaterThan(0);
        for (const r of withState)
          expect(r.selectors, `${CLOSE}${state} thiếu #${id}`).toContain(`${P}#${id}${state}`);
      }
    const hot = new Map(rules.find((r) => r.selectors.includes(`${CLOSE}:hover`))!.decls);
    // tiêu điểm KHÔNG đổ son: `a11y.ts` đưa tiêu điểm vào nút đóng mỗi lần mở bảng, mở bằng phím tắt là `:focus-visible` khớp ngay -> nút đỏ rực ở mọi bảng
    expect(read("./a11y.ts")).toMatch(/classList\.contains\("modal-close"\)/);
    for (const r of rules.filter((x) =>
      x.decls.some(([k, v]) => k === "background-color" && v === "#a31d1d"),
    ))
      for (const sel of r.selectors) expect(sel).toMatch(/:hover$/);
    const base = read("./style.css");
    const cssVar = (k: string) => new RegExp(`--${k}: (#[0-9a-f]{6});`).exec(base)![1]!;
    expect(base).toMatch(/\.modal-close \{[^}]*color: var\(--paper\);/);
    expect(close.has("color")).toBe(false);
    expect(hot.has("color")).toBe(false);
    const paper = parseHex(cssVar("paper"));
    const rest = parseHex(close.get("background-color")!);
    const son = parseHex(hot.get("background-color")!);
    expect(hot.get("background-color")).toBe(cssVar("red"));
    expect(contrast(paper, rest)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(paper, son)).toBeGreaterThanOrEqual(4.5);
    // lúc nghỉ phải TRẦM: gần nền bảng (mực) hơn hẳn nền son
    expect(contrast(rest, parseHex(cssVar("ink")))).toBeLessThan(1.15);
    expect(contrast(son, parseHex(cssVar("ink")))).toBeGreaterThan(1.5);
    expect(close.get("border-color")).toMatch(/^rgba\(163, 29, 29, /);
    // tiêu điểm bàn phím có vòng riêng màu giấy (vòng son mặc định chìm vào nền son)
    expect(
      new Map(
        rules.find((r) => r.selectors.length === 2 && r.selectors[0] === `${CLOSE}:focus-visible`)!
          .decls,
      ).get("outline"),
    ).toMatch(/^2px solid rgba\(243, 236, 218, /);
    expect(
      rules.some((r) =>
        r.selectors.some(
          (s) => /\.modal-close/.test(s) && !s.includes('not([data-input="touch"])'),
        ),
      ),
    ).toBe(false);
    expect(rules.some((r) => r.selectors.includes("html.gd-tulam .modal-box > header"))).toBe(true);
  });
  it("G5: ô đan dược / ô chiêu / nút hành động chung một nét kép, không đè màu nền / viền / độ mờ của 7 trạng thái; quầng của trạng thái có bóng riêng còn nguyên; hồi chiêu vẫn đọc `--cd`", () => {
    const of = (sel: string) => new Map(rules.find((r) => r.selectors.includes(sel))!.decls);
    const g5 = rules.filter((r) => r.selectors.some((x) => /\.(sk|qslot)\b/.test(x)));
    // chỉ thuộc tính TÔ: màu nền / màu viền / độ mờ / kiểu viền của từng trạng thái (khoá, trống, thiếu cảnh giới, choáng, hồi chiêu, thiếu linh lực, sẵn sàng) là của style.css
    const PAINT = [
      "box-shadow",
      "background-image",
      "background-repeat",
      "background-size",
      "background-position",
      "border-radius",
      "text-shadow",
    ];
    for (const r of g5)
      for (const [k] of r.decls)
        // hai ngoại lệ có chủ ý được đặt màu nền: chỗ để hình của ô đan dược trống (G5) và đĩa nút đang bật (lát 11: nền mực đặc cho chữ đọc được)
        if (!(
          k === "background-color" &&
          ["html.gd-tulam .qslot.empty .qicon", "html.gd-tulam .sk.on"].includes(r.selectors.join())
        ))
          expect(PAINT, `${r.selectors.join()} { ${k} }`).toContain(k);
    // không luật nào nhắm nút bằng id (ba nút ngữ cảnh giữ hình đang dùng; vùng chạm đo theo id)
    for (const r of g5) for (const x of r.selectors) expect(x).not.toMatch(/#/);
    // MỘT luật chung cho cả nút tròn lẫn ô vuông: cùng nét kép mực + vàng
    const chung = rules.find((r) => r.selectors.includes("html.gd-tulam .sk"))!;
    expect(chung.selectors).toEqual(["html.gd-tulam .sk", "html.gd-tulam .qslot"]);
    const NET = "inset 0 0 0 1px rgba(0, 0, 0, 0.85), inset 0 0 0 2px rgba(";
    expect(new Map(chung.decls).get("box-shadow")).toContain(NET);
    // ô vuông cùng góc với ô túi đồ; nút tròn KHÔNG bị đổi góc
    const goc = rules.filter((r) => g5.includes(r) && r.decls.some(([k]) => k === "border-radius"));
    expect(goc.map((r) => r.selectors)).toEqual([
      ["html.gd-tulam .qslot", "html.gd-tulam .sk.slot"],
    ]);
    // trạng thái nào của style.css đặt bóng riêng bằng bộ chọn LỚP (thua luật chung về độ ưu tiên hoặc thắng nó) đều phải có luật riêng giữ đúng quầng đó + nét kép
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const glow = [...base.matchAll(/(?:^|\n)(\.(?:sk|qslot)[.\w-]*) \{([^}]*)\}/g)]
      .map((m) => [m[1]!, /box-shadow: ([^;]+);/.exec(m[2]!)?.[1]] as const)
      .filter(([, v]) => v !== undefined);
    expect(glow.map(([x]) => x)).toEqual([".sk.on", ".sk.slot.k-ready"]);
    const gold = /--gold: (#[0-9a-f]{6});/.exec(base)![1]!;
    const [gr, gg, gb] = parseHex(gold);
    for (const [sel, v] of glow) {
      const mine = of(`html.gd-tulam ${sel}`).get("box-shadow")!;
      expect(mine, sel).toContain(v!.replace("var(--gold)", `rgba(${gr}, ${gg}, ${gb}, 1)`));
      expect(mine, sel).toContain(NET);
    }
    // `.sk.ready` chạy `pulse` trên box-shadow (bóng ngoài): nét kép bằng bóng inset sẽ bật / tắt giật giữa nhịp -> ở nút này nét kép vẽ bằng NỀN, bóng trả về không
    expect(base).toMatch(/\.sk\.ready \{\s*animation: pulse /);
    expect(base).toMatch(/@keyframes pulse \{\s*50% \{\s*box-shadow: 0 0 18px #ffe08a;/);
    const ready = of("html.gd-tulam .sk.ready");
    expect(ready.get("box-shadow")).toBe("none");
    expect(ready.get("background-image")).toMatch(
      /^radial-gradient\( ?closest-side, .*calc\(100% - 2px\).*rgba\(0, 0, 0, 0\.85\) calc\(100% - 1px\) ?\), linear-gradient\(/,
    );
    // chỉ nút TRÒN mới mang lớp ready (vòng đồng tâm không khớp ô vuông): đúng một nơi bật, trên #sk-break
    expect(read("./ui.ts").match(/classList\.toggle\("ready"/g)).toHaveLength(1);
    expect(read("./ui.ts")).toContain('$("sk-break").classList.toggle("ready", canBreak);');
    expect(read("../index.html")).toMatch(/class="sk"\s+id="sk-break"/);
    // hồi chiêu ô chiêu: vẫn theo biến `--cd` do skill-bar-dom.ts đặt, kết thúc bằng trong suốt (hết hồi = ô sáng hẳn), kim sáng nằm ngay TRƯỚC mép quét
    expect(read("./skill-bar-dom.ts")).toContain('style.setProperty("--cd"');
    const cdv = of("html.gd-tulam .sk.slot .cdv").get("background-image")!;
    expect(cdv).toMatch(/^conic-gradient\(/);
    expect(cdv.match(/var\(--cd, 0\) \* 1turn/g)).toHaveLength(3);
    expect(cdv).toMatch(/calc\(var\(--cd, 0\) \* 1turn\), transparent 0 ?\)$/);
    const toi = Number(/^conic-gradient\( ?rgba\(0, 0, 0, ([\d.]+)\)/.exec(cdv)![1]);
    expect(toi).toBeGreaterThanOrEqual(0.66);
    expect(toi).toBeLessThanOrEqual(0.8);
    // tấm hồi chiêu của nút chém / đan dược: chỉ thêm MỘT vạch ở mép trên, màu tấm (style.css) giữ nguyên; mã vẫn co tấm bằng scaleY
    const tam = rules.find((r) => r.selectors.includes("html.gd-tulam .sk .cd"))!;
    expect(tam.selectors).toEqual(["html.gd-tulam .sk .cd", "html.gd-tulam .qslot .cd"]);
    const t = new Map(tam.decls);
    expect(t.get("background-size")).toBe("100% 2px");
    expect(t.get("background-position")).toBe("left top");
    expect(t.get("background-repeat")).toBe("no-repeat");
    expect(read("./ui.ts")).toMatch(
      /querySelector\("\.cd"\) as HTMLElement\)\.style\.transform = `scaleY\(/,
    );
    // ô đan dược trống: mã bật lớp `empty` trên chính ô
    expect(read("./ui.ts")).toContain('btn.classList.toggle("empty", total === 0);');
    expect(of("html.gd-tulam .qslot.empty .qicon").get("box-shadow")).toBe("none");
  });

  it("G4b: ô trang bị chỉ nhận góc + nét mực + quầng độ hiếm (quầng chỉ ở thẻ có dấu); nền, viền nét đứt của thẻ trống / khoá và màu viền do mã đặt không bị đè", () => {
    const eq = rules.filter((r) => r.selectors.some((x) => x.includes(".equip-slot-card")));
    expect(eq.map((r) => r.selectors)).toEqual([
      ["html.gd-tulam .equip-slot-card"],
      ["html.gd-tulam .equip-slot-card[data-rbadge]"],
    ]);
    expect(eq[0]!.decls.map(([k]) => k)).toEqual(["border-radius", "box-shadow"]);
    expect(eq[1]!.decls).toEqual([["--gd-quang", "var(--rar)"]]);
    const card = new Map(eq[0]!.decls);
    // cùng góc và cùng nét mực với ô túi đồ (G4): hai loại ô đọc ra một bộ
    const inv = new Map(rules.find((r) => r.selectors.includes("html.gd-tulam .inv-slot"))!.decls);
    expect(card.get("border-radius")).toBe(inv.get("border-radius"));
    const net = "inset 0 0 0 1px rgba(0, 0, 0, 0.6)";
    expect(inv.get("box-shadow")!.startsWith(net)).toBe(true);
    expect(card.get("box-shadow")!.startsWith(net)).toBe(true);
    // quầng lấy màu từ biến, mặc định trong suốt: thẻ không có dấu (trống / khoá / bậc thấp nhất) không có quầng
    expect(card.get("box-shadow")).toMatch(
      /, inset 0 -\d+px \d+px -\d+px var\(--gd-quang, transparent\)$/,
    );
    // nối thật: thẻ có đồ được gắn dấu + `--rar` bằng applyRarityBadge, và rarity.ts đặt đúng hai thứ đó
    const ui = read("./panels/char-modal.ts");
    expect(ui).toMatch(
      /btn\.className = `equip-slot-card\$\{def \? " filled" : v\.locked \? " locked" : " empty"\}`;[\s\S]{0,200}applyRarityBadge\(btn, def\.rarity\);/,
    );
    const rar = read("./rarity.ts");
    expect(rar).toContain('el.style.setProperty("--rar", s.color);');
    expect(rar).toContain("el.dataset.rbadge = s.mark;");
    // style.css vẫn là nơi quyết định nét đứt của thẻ trống / khoá và nền thẻ có đồ
    const base = read("./style.css");
    expect(base).toMatch(/\.equip-slot-card\.empty \{\s*border-style: dashed;/);
    expect(base).toMatch(/\.equip-slot-card\.locked \{\s*border-style: dashed;/);
    expect(base).toMatch(/\.equip-slot-card\.filled \{\s*background: /);
  });

  it("G6 (mẫu): thông báo nổi chỉ nhận góc + nét kép + bóng + vạch sắc thái nằm gọn trong lề trái; nền `--panel`, màu chữ và hoạt ảnh mờ dần vẫn của style.css", () => {
    const toast = rules.filter((r) => r.selectors.some((x) => x.includes("#toast")));
    expect(toast.map((r) => r.selectors)).toEqual([
      ["html.gd-tulam #toast p"],
      ["html.gd-tulam #toast p.good"],
      ["html.gd-tulam #toast p.bad"],
    ]);
    // dòng báo: không đè `background` / `background-color` / `color` / `opacity` (nền, màu chữ theo sắc thái và hoạt ảnh `fade` giữ nguyên)
    expect(toast[0]!.decls.map(([k]) => k)).toEqual([
      "border-radius",
      "box-shadow",
      "background-image",
      "background-repeat",
      "background-size",
      "background-position",
    ]);
    const d = new Map(toast[0]!.decls);
    // cùng góc và cùng nét mực ngoài với khung bảng G2
    const khung = new Map(
      rules.find((r) => r.selectors.some((x) => x.includes(".modal-box:not(#settings-modal)")))!
        .decls,
    );
    expect(d.get("border-radius")).toBe(khung.get("border-radius"));
    expect(d.get("box-shadow")!.startsWith("inset 0 0 0 1px rgba(0, 0, 0, 0.9), ")).toBe(true);
    expect(khung.get("box-shadow")!.startsWith("inset 0 0 0 1px rgba(0, 0, 0, 0.9), ")).toBe(true);
    // lớp DUY NHẤT là vạch sắc thái (không lớp nào phủ lên vùng chữ: nền dưới chữ đúng là `--panel` nên tương phản chữ không đổi); màu lấy từ biến
    // (mặc định giấy nhạt), không lặp, đứng dọc sát mép trái
    expect(d.get("background-image")).toMatch(
      /^linear-gradient\( var\(--gd-vach, (rgba\(243, 236, 218, 0\.\d+\))\), var\(--gd-vach, \1\) \)$/,
    );
    expect(d.get("background-repeat")).toBe("no-repeat");
    const size = /^(\d+)px calc\(100% - (\d+)px\)$/.exec(d.get("background-size")!)!;
    const pos = /^(\d+)px (\d+)px$/.exec(d.get("background-position")!)!;
    const [rong, hut, x, y] = [size[1], size[2], pos[1], pos[2]].map(Number) as [
      number,
      number,
      number,
      number,
    ];
    // vạch cách đều mép trên / dưới và nằm sau nét kép 2 px
    expect(hut).toBe(2 * y);
    expect(x).toBeGreaterThan(2);
    // lề trái của dòng do style.css đặt: vạch phải kết thúc trước chữ ít nhất 4 px (dòng dài xuống hàng thì chữ bắt đầu sát lề)
    const base = read("./style.css");
    const le =
      /#toast p \{\s*margin: 4px 0;\s*padding: (\d+)px (\d+)px;\s*border-radius: 6px;\s*background: var\(--panel\);\s*animation: fade 3s forwards;/.exec(
        base,
      )!;
    expect(x + rong + 4).toBeLessThanOrEqual(Number(le[2]));
    // sắc thái: mỗi luật CHỈ đặt biến màu vạch và vạch == MÀU CHỮ cùng sắc thái (`currentColor`; luật không tự đặt `color` nên màu chữ là của
    // style.css, nơi hai sắc thái phải có màu riêng, khác nhau)
    expect(toast[1]!.decls).toEqual([["--gd-vach", "currentColor"]]);
    expect(toast[2]!.decls).toEqual([["--gd-vach", "currentColor"]]);
    const chu = (lop: string) =>
      new RegExp(`#toast p\\.${lop} \\{\\s*color: (#[0-9a-f]{6});\\s*\\}`).exec(base)![1]!;
    expect(chu("good")).not.toBe(chu("bad"));
    // dòng thường: vạch giấy (cùng ba số với `--paper`, màu chữ mặc định) đủ đậm để còn >= 3:1 với nền trên cảnh sáng
    const giay = /^linear-gradient\( var\(--gd-vach, rgba\(243, 236, 218, (0\.\d+)\)\)/.exec(
      d.get("background-image")!,
    )!;
    expect(Number(giay[1])).toBeGreaterThanOrEqual(0.6);
    // nối thật: lớp của dòng chính là sắc thái của tin (ui.ts), và hợp đồng chỉ có ba sắc thái
    expect(read("./ui.ts")).toMatch(
      /p\.className = m\.tone \?\? "info";\s*p\.textContent = m\.text;\s*\$\("toast"\)\.append\(p\);/,
    );
    expect(read("../../shared/src/game.ts")).toMatch(
      /export interface ToastMsg \{\s*text: string;\s*tone\?: "good" \| "bad" \| "info";\s*\}/,
    );
  });

  it("G6 (mẫu 2): hộp thoại NPC chỉ nhận góc + nét kép + tám nét góc ke nằm trong lề hẹp nhất; không lớp nào phủ vùng chữ; nền, viền, bố cục và ba trạng thái nút vẫn của style.css", () => {
    const dlg = rules.filter((r) => r.selectors.some((x) => x.includes("#dialog-modal")));
    // cùng MỘT hộp ở máy tính lẫn điện thoại: không luật nào chia theo data-form / data-input
    expect(dlg.map((r) => r.selectors)).toEqual([
      ["html.gd-tulam #dialog-modal"],
      ["html.gd-tulam #dialog-modal > .dlg-head"],
      ["html.gd-tulam #dialog-modal .dlg-npc-art"],
      ["html.gd-tulam #dialog-modal .dlg-badge"],
      ["html.gd-tulam #dialog-modal .dlg-opt-btn"],
    ]);
    const [hop, dau, anh, the, nut] = dlg.map((r) => new Map(r.decls)) as [
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
    ];
    // hộp: không đè `background` / `background-color` / `border*` (nền 96 % và viền vàng của style.css giữ nguyên)
    expect([...hop.keys()]).toEqual([
      "border-radius",
      "box-shadow",
      "background-image",
      "background-repeat",
      "background-size",
      "background-position",
    ]);
    const khung = new Map(
      rules.find((r) => r.selectors.some((x) => x.includes(".modal-box:not(#settings-modal)")))!
        .decls,
    );
    expect(hop.get("border-radius")).toBe(khung.get("border-radius"));
    // cùng nét kép với khung bảng G2; bóng ngoài giữ đúng bóng của style.css
    const base = read("./style.css");
    const goc =
      /#dialog-modal \{[^}]*?padding: (\d+)px (\d+)px;[^}]*?background: (rgba\([^)]*\));\s*border: 1px solid var\(--gold\);[^}]*?box-shadow: ([^;]+);/.exec(
        base,
      )!;
    expect(hop.get("box-shadow")).toBe(
      `inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(201, 162, 74, 0.22), ${goc[4]}`,
    );
    expect(
      khung
        .get("box-shadow")!
        .startsWith(
          "inset 0 0 0 1px rgba(0, 0, 0, 0.9), inset 0 0 0 3px rgba(201, 162, 74, 0.22), ",
        ),
    ).toBe(true);
    // lớp nền: ĐÚNG tám nét góc cùng màu vàng của góc ke G2, không lớp nào khác (không lớp sáng phủ vùng chữ)
    const net = "linear-gradient(rgba(201, 162, 74, 0.9), rgba(201, 162, 74, 0.9))";
    expect(hop.get("background-image")).toBe(Array(8).fill(net).join(", "));
    expect(khung.get("background-image")!.startsWith(Array(8).fill(net).join(", "))).toBe(true);
    expect(hop.get("background-repeat")).toBe("no-repeat");
    const kichCo = hop.get("background-size")!.split(", ");
    const viTri = hop.get("background-position")!.split(", ");
    expect(kichCo).toHaveLength(8);
    expect(viTri).toHaveLength(8);
    // mỗi góc một nét ngang + một nét dọc cùng điểm neo; bốn góc khác nhau
    const neo = new Set<string>();
    let xa = 0;
    for (let i = 0; i < 8; i += 2) {
      const ngang = /^(\d+)px (\d+)px$/.exec(kichCo[i]!)!;
      const doc = /^(\d+)px (\d+)px$/.exec(kichCo[i + 1]!)!;
      expect([ngang[1], ngang[2]]).toEqual([doc[2], doc[1]]);
      expect(viTri[i]).toBe(viTri[i + 1]);
      const p = /^(left|right) (\d+)px (top|bottom) (\d+)px$/.exec(viTri[i]!)!;
      expect(p[2]).toBe(p[4]);
      neo.add(`${p[1]} ${p[3]}`);
      // mép trong của nét (bề DÀY, phía hướng vào nội dung) tính từ mép lề
      xa = Math.max(xa, Number(p[2]) + Number(ngang[2]));
      // độ DÀI và bề dày của nét ke (A nêu ở review #1935: ke dài 12 -> 20 px từng lọt)
      expect([ngang[1], ngang[2]]).toEqual(["12", "2"]);
    }
    expect(neo.size).toBe(4);
    // lề hẹp nhất của hộp trong style.css (kể cả hai khối @media): nét góc phải kết thúc trước nội dung ít nhất 3 px (A chốt ở #1935)
    const le = [...base.matchAll(/#dialog-modal \{[^}]*?padding: (\d+)px (\d+)px;/g)].flatMap(
      (m) => [Number(m[1]), Number(m[2])],
    );
    expect(le.length).toBeGreaterThanOrEqual(6);
    expect(xa + 3).toBeLessThanOrEqual(Math.min(...le));
    // hộp không tự cuộn (chữ cuộn trong .dlg-scroll): không thanh cuộn nào che góc ke
    expect(base).toMatch(/#dialog-modal \{[^}]*overflow: hidden;\s*\}/);
    // tên NPC: cùng nét bút với tiêu đề bảng G2
    const tieuDe = rules.find((r) => r.selectors.includes("html.gd-tulam .modal-box > header"))!;
    expect([...dau]).toEqual(tieuDe.decls);
    // chân dung / thẻ / nút: chỉ góc + bóng (bóng không chiếm chỗ); nền, viền, màu chữ, độ mờ không bị đè
    for (const m of [anh, the, nut]) expect([...m.keys()]).toEqual(["border-radius", "box-shadow"]);
    // chân dung: bóng NGOÀI đúng 1 px (không chạm góc ke ở lề 8 px); thẻ và nút: bóng TRONG (không tràn ra ngoài hộp của chúng)
    expect(anh.get("box-shadow")).toBe("0 0 0 1px rgba(0, 0, 0, 0.9)");
    // từng góc (A nêu ở review #1935: chân dung 3px -> 50% và thẻ 2px -> 6px từng lọt)
    expect(anh.get("border-radius")).toBe("3px");
    expect(the.get("border-radius")).toBe("2px");
    expect(nut.get("border-radius")).toBe("3px");
    expect(the.get("box-shadow")!.startsWith("inset ")).toBe(true);
    expect(nut.get("box-shadow")).toBe("inset 0 0 0 1px rgba(0, 0, 0, 0.55)");
    // vòng tiêu điểm của nút là `outline` (style.css), không phải box-shadow: luật trên không nuốt mất nó
    expect(base).toMatch(/\.dlg-opt-btn:focus-visible,[^{]*\{\s*outline: 2px solid #ffe08a;/);
    // nối thật: hộp trong index.html đúng id + lớp con mà luật nhắm tới
    const html = read("../index.html");
    expect(html).toMatch(/id="dialog-modal"\s+class="panel"/);
    expect(html).toMatch(/<header class="dlg-head">/);
    expect(read("./ui.ts")).toContain('btn.className = "dlg-opt-btn";');
  });

  it("G6 (mẫu 3): màn Hoàng Tuyền chỉ đổi góc + thêm nét màu giấy / mực; KHÔNG kê lại bóng / quầng / nền / viền tím của style.css và không chép màu tím sang đây", () => {
    const limbo = rules.filter((r) => r.selectors.some((x) => x.includes(".limbo-")));
    expect(limbo.map((r) => r.selectors)).toEqual([
      ["html.gd-tulam .limbo-box"],
      ["html.gd-tulam .limbo-header"],
      ["html.gd-tulam .limbo-seal"],
      ["html.gd-tulam .limbo-block"],
      ["html.gd-tulam .limbo-rebirth-status"],
      ["html.gd-tulam .limbo-btn-rebirth"],
      [
        "html.gd-tulam .limbo-box .limbo-summary",
        "html.gd-tulam .limbo-box .stone-item",
        "html.gd-tulam .limbo-box .stone-buy-btn",
        "html.gd-tulam .limbo-box .origin-card",
        "html.gd-tulam .limbo-box .relic-item",
      ],
    ]);
    const [hop, dau, an, khoi, trangThai, nut, theCon] = limbo.map((r) => new Map(r.decls)) as [
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
      Map<string, string>,
    ];
    // hộp: KHÔNG có `box-shadow` (bóng + quầng tím của style.css còn nguyên), không đè nền / viền
    expect([...hop.keys()]).toEqual([
      "border-radius",
      "background-image",
      "background-repeat",
      "background-size",
      "background-position",
    ]);
    const base = read("./style.css");
    expect(base).toMatch(
      /\.limbo-box \{[^}]*box-shadow:\s*0 16px 48px rgba\(0, 0, 0, 0\.75\),\s*0 0 32px rgba\(147, 51, 234, 0\.15\);/,
    );
    // tám nét góc ke màu GIẤY (không vàng), mỗi góc một nét ngang + một nét dọc cùng điểm neo, nằm trong lề của hộp
    // giấy 60 % (A chốt ở #1938: đồng nhất với vạch dòng thường của thông báo nổi)
    const net = "linear-gradient(rgba(243, 236, 218, 0.6), rgba(243, 236, 218, 0.6))";
    expect(hop.get("background-image")).toBe(Array(8).fill(net).join(", "));
    expect(hop.get("background-repeat")).toBe("no-repeat");
    const kichCo = hop.get("background-size")!.split(", ");
    const viTri = hop.get("background-position")!.split(", ");
    const neo = new Set<string>();
    let xa = 0;
    for (let i = 0; i < 8; i += 2) {
      const ngang = /^(\d+)px (\d+)px$/.exec(kichCo[i]!)!;
      const doc = /^(\d+)px (\d+)px$/.exec(kichCo[i + 1]!)!;
      expect([ngang[1], ngang[2]]).toEqual([doc[2], doc[1]]);
      expect(viTri[i]).toBe(viTri[i + 1]);
      const p = /^(left|right) (\d+)px (top|bottom) (\d+)px$/.exec(viTri[i]!)!;
      expect(p[2]).toBe(p[4]);
      neo.add(`${p[1]} ${p[3]}`);
      xa = Math.max(xa, Number(p[2]) + Number(ngang[2]));
      // độ DÀI và bề dày của nét ke
      expect([ngang[1], ngang[2]]).toEqual(["14", "2"]);
    }
    expect(neo.size).toBe(4);
    expect(hop.get("border-radius")).toBe("3px");
    // lề hẹp nhất của hộp trong style.css (luật gốc 24 px + khối @media điện thoại 16 / 12 px): nét góc kết thúc trước nội dung ít nhất 3 px
    const le = [...base.matchAll(/\.limbo-box \{[^}]*?padding: ([^;]+);/g)].flatMap((m) =>
      m[1]!.split(" ").map((v) => Number(/^(\d+)px$/.exec(v)![1])),
    );
    expect(base.match(/\.limbo-box \{/g)).toHaveLength(2);
    expect(le).toHaveLength(3);
    expect(xa + 3).toBeLessThanOrEqual(Math.min(...le));
    // đầu màn: nét bút ĐỐI XỨNG (đầu màn căn giữa), màu giấy, hai đầu trong suốt
    expect([...dau.keys()]).toEqual([
      "background-image",
      "background-repeat",
      "background-size",
      "background-position",
    ]);
    expect(dau.get("background-image")).toMatch(
      /^linear-gradient\( 90deg, rgba\(243, 236, 218, 0\) (\d+)%, rgba\(243, 236, 218, 0\.\d+\) 50%, rgba\(243, 236, 218, 0\) (\d+)% \)$/,
    );
    const hai = /\) (\d+)%, .* (\d+)% \)$/.exec(dau.get("background-image")!)!;
    expect(Number(hai[1]) + Number(hai[2])).toBe(100);
    expect(base).toMatch(/\.limbo-header \{\s*text-align: center;/);
    // ấn, dòng trạng thái, nút Đầu thai: CHỈ góc (quầng tím của ấn, bóng hổ phách + trạng thái khoá của nút không bị đè)
    for (const m of [an, trangThai, nut]) expect([...m]).toEqual([["border-radius", "3px"]]);
    // khối: góc + nét mực TRONG; style.css không đặt box-shadow cho khối nên không nuốt gì
    expect([...khoi]).toEqual([
      ["border-radius", "3px"],
      ["box-shadow", "inset 0 0 0 1px rgba(0, 0, 0, 0.55)"],
    ]);
    expect(/\.limbo-block \{([^}]*)\}/.exec(base)![1]).not.toContain("box-shadow");
    // thẻ con: MỘT luật nhóm CHỈ có góc (nền / viền / bóng / độ mờ / trạng thái khoá vẫn của style.css)
    expect([...theCon]).toEqual([["border-radius", "3px"]]);
    // không sót: MỌI lớp của màn Hoàng Tuyền trong style.css (từ `.limbo-overlay` tới trước `.reborn-overlay`) còn bo khác 3 px đều đã được luật nào đó ở đây đổi góc
    const vung = base.slice(
      base.indexOf("\n.limbo-overlay {"),
      base.indexOf("\n.reborn-overlay {"),
    );
    const conBo = [...vung.matchAll(/\n(\.[a-z-]+) \{[^}]*?border-radius: ([^;]+);/g)]
      .filter((m) => m[2] !== "3px")
      .map((m) => m[1]!);
    expect(conBo.length).toBeGreaterThanOrEqual(9);
    const daDoi = limbo
      .filter((r) => r.decls.some(([k]) => k === "border-radius"))
      .flatMap((r) => r.selectors.map((x) => /(\.[a-z-]+)$/.exec(x)![1]!));
    expect([...daDoi].sort()).toEqual([...conBo].sort());
    // khối @media điện thoại của style.css không bo lại lớp nào của màn này
    for (const m of base.matchAll(/\n {2}(\.(?:limbo|stone|origin|relic)[a-z-]*) \{([^}]*)\}/g))
      expect(m[2], m[1]).not.toContain("border-radius");
    // không mã màu tím nào của style.css bị chép sang tệp này
    const khoiCss = CSS.slice(CSS.indexOf("G6 (mẫu 3)")).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(khoiCss).not.toMatch(/147, 51, 234|170, 130, 220|168, 85, 247|192, 132, 252|#c084fc/);
    // nối thật: index.html có đúng các lớp mà luật nhắm tới
    const html = read("../index.html");
    for (const c of [
      "limbo-box",
      "limbo-header",
      "limbo-seal",
      "limbo-block",
      "limbo-rebirth-status",
      "limbo-btn-rebirth",
      "limbo-summary",
    ])
      expect(html, c).toMatch(new RegExp(`class="${c}"`));
    // thẻ con do mã dựng: đúng tên lớp mà luật nhóm nhắm tới
    const ui = read("./panels/limbo.ts");
    for (const c of ["stone-item", "stone-buy-btn", "origin-card", "relic-item"])
      expect(ui, c).toMatch(new RegExp(`["\`\\s]${c}["\`\\s$]`));
  });

  it("UI-02 (#2381): nút menu và nút trong bảng chỉ nhận góc 3 px + nét trong (không đổi nền / viền / chữ / độ mờ của từng loại); đang mở giữ đúng quầng; rê chỉ ở máy có chuột và nhường cho nhấn; nút khoá không phản hồi", () => {
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const nut = rules.filter((r) =>
      r.selectors.some((x) => /-btn\b(?!.*svg)/.test(x) && /\.(hud|act|shop-act)-btn/.test(x)),
    );
    const cua = (sel: string) => new Map(nut.find((r) => r.selectors.includes(sel))!.decls);
    expect(nut).toHaveLength(5);
    for (const r of nut)
      for (const [k] of r.decls)
        expect(["border-radius", "box-shadow", "background-image"]).toContain(k);
    // nút CÓ CHỮ không nhận lớp sáng nào (tương phản chữ của style.css giữ nguyên); chỉ nút menu (toàn ký hiệu) có
    for (const r of nut)
      if (r.decls.some(([k]) => k === "background-image"))
        expect(r.selectors).toEqual(["html.gd-tulam .hud-btn"]);
    for (const x of ["hud-btn", "act-btn", "shop-act-btn"])
      expect(cua(`html.gd-tulam .${x}`).get("border-radius"), x).toBe("3px");
    // đang mở: quầng của style.css còn nguyên văn
    const quang = /\n\.hud-btn\.active \{[^}]*box-shadow: ([^;]+);/.exec(base)![1]!;
    expect(cua("html.gd-tulam .hud-btn.active").get("box-shadow")).toMatch(
      new RegExp(`^${quang.replace(/[.()]/g, "\\$&")}, inset `),
    );
    for (const r of nut)
      for (const x of r.selectors) {
        if (x.includes(":hover")) {
          expect(x).toMatch(/^html\.gd-tulam:not\(\[data-input="touch"\]\) /);
          expect(x).toContain(":not(:active)");
        }
        if (/:(hover|active)/.test(x) && !x.includes(".hud-btn"))
          expect(x).toContain(":not(:disabled)");
      }
    // nhấn: có bóng đổ từ mép trên cho cả ba loại; đứng sau `.active` để nhấn nút đang mở vẫn thấy lún
    const nhan = nut.at(-1)!;
    expect(nhan.selectors.map((x) => /\.([\w-]+-btn):active/.exec(x)?.[1])).toEqual([
      "hud-btn",
      "act-btn",
      "shop-act-btn",
    ]);
    expect(new Map(nhan.decls).get("box-shadow")).toMatch(/inset 0 4px 5px rgba\(0, 0, 0, 0\.6\)$/);
  });

  it("UI-07 (#2381): ô tích trên chính `input` gốc: cả khối chỉ áp khi KHÔNG ép màu, không đổi cỡ, viền và dấu tích đủ tương phản, dấu nằm gọn trong ô 22 px, có vòng tiêu điểm", () => {
    const base = read("./style.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const khoi = parseMedia(CSS)[1]!;
    // ép màu thì trình duyệt gỡ gradient / bóng: ô bỏ `appearance` ngoài khối này sẽ mất dấu tích
    expect(khoi.prelude).toBe("@media (forced-colors: none)");
    expect(rules.some((r) => r.decls.some(([k]) => /appearance$/.test(k)))).toBe(false);
    const O = ['.set-row.toggle input[type="checkbox"]', '.sk-filter-check input[type="checkbox"]'];
    expect(khoi.rules.map((r) => r.selectors)).toEqual(
      ["", ":checked", ":focus-visible"].map((t) => O.map((o) => `html.gd-tulam ${o}${t}`)),
    );
    for (const r of khoi.rules)
      for (const [k, v] of r.decls) {
        expect(LAYOUT.test(k) || HEAVY.test(k), k).toBe(false);
        expect(v).not.toMatch(/!important|url\(/);
      }
    // cỡ 22 px do style.css đặt cho CẢ HAI nơi (bỏ `appearance` mà không có cỡ thì ô co về 0)
    for (const o of ['.set-row.toggle input\\[type="checkbox"\\]', ".sk-filter-check input"])
      expect(base).toMatch(
        new RegExp(`\\n${o.replace(/^\./, "\\.")} \\{\\s*width: 22px;\\s*height: 22px;`),
      );
    const [thuong, tich, tieuDiem] = khoi.rules.map((r) => new Map(r.decls));
    expect(thuong!.get("appearance")).toBe("none");
    // nền ô / viền vàng / dấu mực: >= 3:1 (WCAG 1.4.11)
    const vang: Rgb = [201, 162, 74];
    const muc = parseHex("#0b0a08");
    expect(thuong!.get("background-color")).toBe("#0b0a08");
    expect(thuong!.get("box-shadow")).toMatch(/^inset 0 0 0 1px rgba\(201, 162, 74, 0\.95\)/);
    expect(contrast(compositeOver([...vang, 0.95], muc), muc)).toBeGreaterThanOrEqual(3);
    expect(tich!.get("background-color")).toBe("rgba(201, 162, 74, 1)");
    expect(contrast(muc, vang)).toBeGreaterThanOrEqual(3);
    const lop = tich!.get("background-image")!.match(/linear-gradient\(#0b0a08, #0b0a08\)/g)!;
    const cho = tich!
      .get("background-position")!
      .split(", ")
      .map((c) => c.split(" ").map((x) => parseInt(x, 10)));
    expect(tich!.get("background-size")).toBe("2px 4px");
    expect(tich!.get("background-repeat")).toBe("no-repeat");
    expect(lop).toHaveLength(cho.length);
    for (const [k, [x, y]] of cho.entries()) {
      // trong ô, chừa nét viền 2 px; cột kề nhau chạm nhau (dấu liền nét)
      expect(x! >= 3 && x! + 2 <= 19 && y! >= 3 && y! + 4 <= 19, `${x},${y}`).toBe(true);
      if (k > 0) expect([x! - cho[k - 1]![0]!, Math.abs(y! - cho[k - 1]![1]!)]).toEqual([2, 2]);
    }
    expect(tieuDiem!.get("outline")).toMatch(/^2px solid /);
  });
});
