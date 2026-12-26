// Ảnh xem trước ở ô chọn Nam / Nữ (nit A ở #1786): hàm thuần + dữ liệu atlas THẬT trên đĩa + canh nối dây. Hành vi trong trang thật: e2e:tai-khoan.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GENDERS } from "@tien-gioi/shared";
import { genderPickHtml } from "./gender-pick";
import {
  applyPreview,
  fillGenderPreviews,
  loadPreview,
  parseAtlasFrame,
  previewSourceOf,
  type PreviewDeps,
  type PreviewSprite,
  type PreviewTarget,
} from "./gender-preview";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

const atlas = (frames: Record<string, unknown>, size: unknown = { w: 100, h: 100 }) => ({
  frames,
  meta: { size },
});
const fr = (x: unknown, y: unknown, w: unknown, h: unknown) => ({ frame: { x, y, w, h } });

describe("previewSourceOf: đúng thứ người chơi sẽ thấy khi vào game", () => {
  it("nữ = thân Xianxia nữ ở gói tải; nam = chibi ở atlas chính, trừ khi cờ thân nam bật", () => {
    const nu = previewSourceOf("nu", false);
    expect(nu).toMatchObject({ packId: "atlas:than_xianxia", frameName: "me-nu-idle-right-0" });
    expect(previewSourceOf("nu", true)).toEqual(nu); // cờ thân nam không đổi người nữ
    expect(previewSourceOf("nam", false)).toEqual({
      packId: "",
      image: "/assets/atlas.png",
      json: "/assets/atlas.json",
      frameName: "me-idle-right",
    });
    expect(previewSourceOf("nam", true)).toMatchObject({
      packId: "atlas:than_xianxia_nam",
      frameName: "me-nam-idle-right-0",
    });
  });

  it("khung có THẬT trong atlas trên đĩa cho mọi nguồn (đổi tên khung ở bộ dựng / atlas chính thì đỏ ở đây)", () => {
    const files: [boolean, string, string][] = [
      [false, "nam", "../public/assets/atlas.json"],
      [false, "nu", "../public/packs/atlas-than_xianxia/atlas.json"],
      [true, "nam", "../public/packs/atlas-than_xianxia_nam/atlas.json"],
    ];
    for (const [maleOn, g, rel] of files) {
      const src = previewSourceOf(g as "nam" | "nu", maleOn);
      const parsed = parseAtlasFrame(JSON.parse(read(rel)), src.frameName);
      expect(parsed, `${g} cờ ${maleOn}: khung ${src.frameName} trong ${rel}`).not.toBeNull();
      expect(parsed!.frame.w).toBeGreaterThan(0);
      expect(parsed!.frame.h).toBeGreaterThan(0);
    }
    // đủ giới tính của shared/: thêm giới tính mới thì phải có nguồn xem trước (không rơi về chibi âm thầm)
    expect(GENDERS).toEqual(["nam", "nu"]);
  });
});

describe("parseAtlasFrame: dữ liệu tải về KHÔNG tin", () => {
  it("khung hợp lệ", () => {
    expect(parseAtlasFrame(atlas({ a: fr(10, 20, 30, 40) }), "a")).toEqual({
      frame: { x: 10, y: 20, w: 30, h: 40 },
      sheet: { w: 100, h: 100 },
    });
  });

  it.each([
    ["null", null],
    ["chuỗi", "atlas"],
    ["số", 7],
    ["mảng", []],
    ["thiếu frames", { meta: { size: { w: 1, h: 1 } } }],
    ["thiếu meta.size", { frames: { a: fr(0, 0, 1, 1) } }],
    ["thiếu khung", atlas({ b: fr(0, 0, 1, 1) })],
    ["khung không có frame", atlas({ a: {} })],
    ["số NaN", atlas({ a: fr(NaN, 0, 1, 1) })],
    ["số Infinity", atlas({ a: fr(0, 0, Infinity, 1) })],
    ["số là chuỗi", atlas({ a: fr("1", 0, 1, 1) })],
    ["rộng 0", atlas({ a: fr(0, 0, 0, 5) })],
    ["cao âm", atlas({ a: fr(0, 0, 5, -1) })],
    ["x âm", atlas({ a: fr(-1, 0, 5, 5) })],
    ["tràn bên phải atlas", atlas({ a: fr(98, 0, 5, 5) })],
    ["tràn phía dưới atlas", atlas({ a: fr(0, 98, 5, 5) })],
    ["atlas cỡ 0", atlas({ a: fr(0, 0, 1, 1) }, { w: 0, h: 0 })],
    ["atlas cỡ không phải số", atlas({ a: fr(0, 0, 1, 1) }, { w: "100", h: 100 })],
  ])("%s => null", (_n, json) => {
    expect(parseAtlasFrame(json, "a")).toBeNull();
  });

  it("khung THỪA KẾ từ prototype (không phải thuộc tính riêng của frames) không được nhận", () => {
    const frames = Object.create({ a: fr(0, 0, 5, 5) }) as Record<string, unknown>;
    expect(frames.a).toBeDefined(); // thấy qua chuỗi prototype...
    expect(parseAtlasFrame(atlas(frames), "a")).toBeNull(); // ...nhưng KHÔNG phải của tệp atlas
  });

  it.each(["constructor", "__proto__", "toString", "hasOwnProperty"])(
    "tên khung '%s' (thuộc tính của Object.prototype) không lọt",
    (name) => {
      expect(parseAtlasFrame(atlas({}), name)).toBeNull();
    },
  );
});

const sprite: PreviewSprite = {
  url: "/packs/atlas-than_xianxia/atlas.png?v=abcdef012345",
  frame: { x: 3, y: 5, w: 30, h: 50 },
  sheet: { w: 256, h: 328 },
};
const target = (gender: string | undefined): PreviewTarget => ({
  dataset: { gender },
  style: {
    width: "",
    height: "",
    backgroundImage: "",
    backgroundPosition: "",
    backgroundSize: "",
  },
  hidden: true,
});

describe("applyPreview: chỉ gán thuộc tính kiểu dáng, URL không thoát khỏi url(...)", () => {
  it("cắt đúng khung: kích thước = khung, vị trí = -x -y, nền = cỡ atlas, bỏ ẩn", () => {
    const el = target("nu");
    applyPreview(el, sprite);
    expect(el.style).toEqual({
      width: "30px",
      height: "50px",
      backgroundImage: `url("/packs/atlas-than_xianxia/atlas.png?v=abcdef012345")`,
      backgroundPosition: "-3px -5px",
      backgroundSize: "256px 328px",
    });
    expect(el.hidden).toBe(false);
  });

  it("hệ số phóng nhân đều mọi số đo", () => {
    const el = target("nu");
    applyPreview(el, sprite, 2);
    expect(el.style.width).toBe("60px");
    expect(el.style.backgroundPosition).toBe("-6px -10px");
    expect(el.style.backgroundSize).toBe("512px 656px");
  });

  it('URL có dấu nháy / gạch chéo ngược / xuống dòng bị loại (không thoát khỏi url("..."))', () => {
    const el = target("nu");
    applyPreview(el, { ...sprite, url: 'x.png"); background:red; ("\\\n\r' }, 1);
    expect(el.style.backgroundImage).toBe('url("x.png); background:red; (")');
    expect(el.style.backgroundImage.match(/"/g)).toHaveLength(2);
  });
});

/** Deps giả: đếm số lần gọi; `fail` chọn kiểu hỏng. */
function fakeDeps(opt: { fail?: string; calls?: string[] } = {}): PreviewDeps {
  const calls = opt.calls ?? [];
  const files: Record<string, unknown> = {
    "/assets/atlas.json": atlas({ "me-idle-right": fr(2, 2, 32, 40) }, { w: 1024, h: 1264 }),
    "/packs/nu.json": atlas({ "me-nu-idle-right-0": fr(0, 0, 30, 50) }, { w: 256, h: 328 }),
  };
  return {
    ensurePack: async (id) => {
      calls.push(`ensure ${id}`);
      return opt.fail !== "ensure";
    },
    fileUrl: (id, path) => {
      calls.push(`fileUrl ${id} ${path}`);
      if (opt.fail === "fileUrl") return null;
      return path.endsWith(".json") ? "/packs/nu.json" : "/packs/nu.png";
    },
    fetchJson: async (url) => {
      calls.push(`fetch ${url}`);
      if (opt.fail === "fetch") throw new Error("mạng");
      if (opt.fail === "badjson") return { rác: true };
      return files[url];
    },
  };
}

describe("loadPreview: mọi lỗi trả null, không ném", () => {
  it("atlas tĩnh (nam chibi): không qua gói, dùng URL tuyệt đối", async () => {
    const calls: string[] = [];
    const s = await loadPreview(previewSourceOf("nam", false), fakeDeps({ calls }));
    expect(s).toEqual({
      url: "/assets/atlas.png",
      frame: { x: 2, y: 2, w: 32, h: 40 },
      sheet: { w: 1024, h: 1264 },
    });
    expect(calls).toEqual(["fetch /assets/atlas.json"]); // KHÔNG ensure / fileUrl
  });

  it("gói (nữ): ensure rồi lấy URL gói của ảnh + JSON", async () => {
    const calls: string[] = [];
    const s = await loadPreview(previewSourceOf("nu", false), fakeDeps({ calls }));
    expect(s?.url).toBe("/packs/nu.png");
    expect(s?.frame).toEqual({ x: 0, y: 0, w: 30, h: 50 });
    expect(calls[0]).toBe("ensure atlas:than_xianxia");
  });

  it.each(["ensure", "fileUrl", "fetch", "badjson"])("hỏng ở bước '%s' => null", async (fail) => {
    expect(await loadPreview(previewSourceOf("nu", false), fakeDeps({ fail }))).toBeNull();
  });
});

describe("fillGenderPreviews: mỗi giới tính tải MỘT lần dù có nhiều ô; ô hỏng giữ ẩn", () => {
  it("hai biểu mẫu x hai giới tính = bốn ô, chỉ hai lần tải; phần tử lạ / không có data-gender bị bỏ qua", async () => {
    const calls: string[] = [];
    const els = [
      target("nam"),
      target("nu"),
      target("nam"),
      target("nu"),
      target("constructor"),
      target(undefined),
    ];
    await fillGenderPreviews(els, false, fakeDeps({ calls }));
    expect(calls.filter((c) => c.startsWith("fetch "))).toHaveLength(2);
    for (const el of els.slice(0, 4)) {
      expect(el.hidden, String(el.dataset.gender)).toBe(false);
      expect(el.style.backgroundImage).toMatch(/^url\("/);
    }
    for (const el of els.slice(4)) {
      expect(el.hidden).toBe(true);
      expect(el.style.backgroundImage).toBe("");
    }
    expect(els[0].style.width).toBe("32px"); // chibi nam 32 x 40
    expect(els[1].style.width).toBe("30px"); // thân nữ Xianxia
  });

  it("gói nữ không về: ô nữ giữ ẩn (chỉ còn chữ), ô nam vẫn có ảnh, hàm không ném", async () => {
    const [nam, nu] = [target("nam"), target("nu")];
    await expect(
      fillGenderPreviews([nam, nu], false, fakeDeps({ fail: "ensure" })),
    ).resolves.toBeUndefined();
    expect(nu.hidden).toBe(true);
    expect(nam.hidden).toBe(false);
  });
});

describe("nối dây (canh mã nguồn; hành vi trong trang thật: e2e:tai-khoan)", () => {
  it("genderPickHtml: mỗi ô có chỗ xem trước ẩn sẵn, trang trí (aria-hidden), mang data-gender", () => {
    const html = genderPickHtml("g", "nam");
    for (const g of GENDERS)
      expect(html).toContain(
        `<span class="gender-preview" data-gender="${g}" aria-hidden="true" hidden></span>`,
      );
  });

  it("auth-ui.ts điền ảnh sau khi dựng ô, theo cờ thân nam; CSS ẩn được bằng [hidden]", () => {
    const authUi = read("./auth-ui.ts");
    expect(authUi).toContain("fillGenderPreviews(");
    expect(authUi).toContain('document.querySelectorAll<HTMLElement>(".gender-preview")');
    expect(authUi).toContain("xianxiaMaleEnabled(location.search)");
    // `main.ts` gọi SAU `initAuthUi` (ô chọn đã chèn, không thì không có phần tử để điền); màn đăng nhập KHÔNG tự tải ảnh, để không giành băng thông với gói trò chơi (#3165)
    const main = read("./main.ts");
    expect(main.indexOf("\ninitAuthUi({")).toBeGreaterThan(0);
    expect(main.indexOf("\ninitAuthUi({")).toBeLessThan(
      main.indexOf("prefetchGameModulesWhenIdle(loadGenderPreviews)"),
    );
    expect(authUi.match(/loadGenderPreviews\(/g)).toHaveLength(1);
    const css = read("./style.css");
    expect(css).toMatch(/\.gender-preview\[hidden\]\s*\{\s*display:\s*none;/);
    expect(css).toMatch(/\.gender-preview\s*\{[^}]*image-rendering:\s*pixelated;/);
  });
});

describe("màn đăng nhập ở khung thấp + ô giới tính không nhảy khi ảnh tải xong (đo Chrome thật ở lượt 1897)", () => {
  const css = read("./style.css");
  const rule = (sel: string) => {
    const m = new RegExp(`${sel.replace(/[.#\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(css);
    return m ? m[1]! : "";
  };

  it("ô Nam / Nữ cao sẵn bằng khung xem trước CAO NHẤT (+ 2 px viền): ảnh hiện ra không làm nút bên dưới nhảy", () => {
    let tallest = 0;
    for (const [g, male] of [
      ["nam", false],
      ["nam", true],
      ["nu", false],
    ] as const) {
      const src = previewSourceOf(g, male);
      const file = src.packId ? `../public/packs/${src.json}` : `../public${src.json}`;
      const f = parseAtlasFrame(JSON.parse(read(file)), src.frameName);
      expect(f, `${g} ${male}: khung ${src.frameName} có trong ${file}`).not.toBeNull();
      tallest = Math.max(tallest, f!.frame.h);
    }
    const minH = Number(/min-height:\s*(\d+)px/.exec(rule("#login .gender-opt"))?.[1]);
    expect(minH).toBeGreaterThanOrEqual(tallest + 2);
  });

  it("khung thấp (max-height 460px): ẩn ấn + khẩu hiệu, thu tiêu đề để nút Nhập thế lọt khung", () => {
    const m = /@media \(max-height: 460px\)\s*\{(?<body>(?:[^{}]*\{[^}]*\})+)\s*\}/.exec(css);
    expect(m).not.toBeNull();
    const body = m!.groups!.body!;
    expect(body).toMatch(/#login \.seal,\s*#login \.sub\s*\{\s*display:\s*none;/);
    expect(body).toMatch(/#login h1\s*\{[^}]*font-size:\s*26px/);
    // KHÔNG đụng ô giới tính (cảnh báo "không đổi được sau này" và nút bấm phải còn nguyên)
    expect(body).not.toMatch(/gender/);
  });
});
