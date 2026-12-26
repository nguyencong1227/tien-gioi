// Thẻ minh hoạ bản đồ ở màn chuyển cảnh (map-card.ts, M7.12 / #513). Hành vi thật (thẻ hiện / ẩn, 3:2, không tràn ở năm khung)
// do `client/scripts/check-map-card.mjs` kiểm trong Chrome thật; ở đây: hàm thuần, bất biến của danh sách ảnh, và canh nối mã.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { MAP_STYLES } from "./gfx/map-style";
import {
  applyMapCard,
  MAP_CARD_DIR,
  MAP_CARDS,
  MAP_PACK_CARDS,
  mapCardTarget,
  mapCardUrl,
  setMapCardOverride,
  type CardImg,
} from "./map-card";

const root = path.resolve(__dirname, "../..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");

afterEach(() => {
  setMapCardOverride("lac_ha", null);
  setMapCardOverride("hac_phong", null);
});

describe("mapCardUrl", () => {
  const cards = { lac_ha: "the_lac_ha.webp", rong: "" };

  it("có mục => đường dẫn dưới /assets/ai/; không có mục => null", () => {
    expect(mapCardUrl("lac_ha", cards)).toBe("/assets/ai/the_lac_ha.webp");
    expect(mapCardUrl("hac_phong", cards)).toBeNull();
    expect(MAP_CARD_DIR).toBe("/assets/ai/");
  });

  it("id lạ từ máy chủ: KHÔNG trả thuộc tính của Object.prototype, không phải chuỗi thì null", () => {
    for (const id of ["constructor", "__proto__", "toString", "hasOwnProperty", "valueOf"])
      expect(mapCardUrl(id, cards), id).toBeNull();
    for (const id of [undefined, null, 0, 1, {}, [], true])
      expect(mapCardUrl(id, cards)).toBeNull();
  });

  it("chỉ tính thuộc tính RIÊNG của bảng (bảng thừa kế qua prototype: không nhận) và chỉ nhận ĐÚNG chuỗi (đối tượng có toString cũng không)", () => {
    const inherited = Object.create({ lac_ha: "evil.webp" }) as Record<string, string>;
    expect(mapCardUrl("lac_ha", inherited)).toBeNull();
    expect(mapCardUrl(["lac_ha"], cards)).toBeNull(); // ép kiểu mảng -> "lac_ha"
    expect(mapCardUrl({ toString: () => "lac_ha" }, cards)).toBeNull();
  });

  it("tên tệp rỗng => null (không trả cả thư mục)", () => {
    expect(mapCardUrl("rong", cards)).toBeNull();
  });

  it("ghi đè (chỉ để thử) thắng bảng; xoá ghi đè thì về bảng", () => {
    setMapCardOverride("lac_ha", "/x.webp");
    expect(mapCardUrl("lac_ha", cards)).toBe("/x.webp");
    expect(mapCardUrl("hac_phong", cards)).toBeNull();
    setMapCardOverride("lac_ha", null);
    expect(mapCardUrl("lac_ha", cards)).toBe("/assets/ai/the_lac_ha.webp");
  });
});

describe("MAP_CARDS: mỗi ảnh đã khai là ảnh CÓ THẬT, có nguồn, của bản đồ CÓ THẬT", () => {
  it("mỗi mục: bản đồ có trong shared, tệp có trong client/public/assets/ai, JSON nguồn cùng tên", () => {
    for (const [mapId, file] of Object.entries(MAP_CARDS)) {
      expect(getMap(mapId), `bản đồ ${mapId}`).toBeDefined();
      expect(file, mapId).toMatch(/^the_[a-z_]+\.webp$/);
      expect(
        fs.existsSync(path.join(root, "client/public/assets/ai", file)),
        `${mapId}: ${file}`,
      ).toBe(true);
      const name = file.replace(/\.webp$/, "");
      expect(fs.existsSync(path.join(root, "docs/art/nguon", `${name}.json`)), `${name}.json`).toBe(
        true,
      );
    }
  });
});

describe("thẻ ở gói tải theo nhu cầu (#3222)", () => {
  const cards = { lang_hoang: "the_lang_hoang.webp", rong: "" };

  it("mapCardTarget: mỗi bản đồ một gói; id lạ, tên tệp rỗng, đang ghi đè thì null", () => {
    expect(mapCardTarget("lang_hoang", cards)).toEqual({
      packId: "art:map_lang_hoang",
      file: "art-map_lang_hoang/the_lang_hoang.webp",
    });
    for (const id of [
      "uy_van",
      "rong",
      "constructor",
      "__proto__",
      null,
      undefined,
      1,
      ["lang_hoang"],
    ])
      expect(mapCardTarget(id, cards), String(id)).toBeNull();
    setMapCardOverride("lang_hoang", "/x.webp");
    expect(mapCardTarget("lang_hoang", cards)).toBeNull();
    setMapCardOverride("lang_hoang", null);
    expect(mapCardTarget("lang_hoang", cards)).not.toBeNull();
  });

  it("mỗi mục đã khai: bản đồ có thật, không có thẻ tĩnh, tệp + gói trong manifest + JSON nguồn đều có", () => {
    const manifest = JSON.parse(read("client/public/packs/manifest.json")) as {
      packs: { id: string; files: { path: string }[] }[];
    };
    for (const [mapId, file] of Object.entries(MAP_PACK_CARDS)) {
      expect(getMap(mapId), `bản đồ ${mapId}`).toBeDefined();
      expect(MAP_CARDS[mapId], `${mapId}: hai thẻ`).toBeUndefined();
      const t = mapCardTarget(mapId)!;
      const pack = manifest.packs.find((p) => p.id === t.packId);
      expect(
        pack?.files.map((f) => f.path),
        t.packId,
      ).toEqual([t.file]);
      expect(fs.existsSync(path.join(root, "client/public/packs", t.file)), t.file).toBe(true);
      expect(
        fs.existsSync(path.join(root, "docs/art/nguon", file.replace(/\.webp$/, ".json"))),
        file,
      ).toBe(true);
    }
  });
});

describe("MAP_CARDS phủ MỌI bản đồ có kiểu riêng (bản đồ mới phải có thẻ, hoặc được miễn kèm lý do)", () => {
  /** Bản đồ KHÔNG có thẻ minh hoạ, kèm lý do. Năm bản đồ của lô 1 đều có; bản đồ mới của mục 75 chờ quy trình ảnh AI (bỏ khỏi đây CÙNG PR với ảnh + dòng ở `MAP_CARDS`). */
  const EXEMPT: Record<string, string> = {
    lang_hoang:
      "bản đồ thứ năm (mục 75, #1467): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    uy_van:
      "bản đồ thứ sáu (mục 75, #1467): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    trieu_khu:
      "bản đồ thứ bảy (mục 75 đợt 2, #1663 lát 7-D): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    u_hon_dien:
      "bản đồ thứ tám (mục 75 đợt 2, #1663 lát 7-D): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    kiem_trach:
      "bản đồ thứ chín (mục 75 đợt 3, #1703): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    thien_mon_ha:
      "bản đồ thứ mười (mục 75 đợt 3, #1703): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    ho_lam_hai:
      "bản đồ yêu tộc đầu tiên (mục 83 đợt 4, A5): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    ma_xa_hoang:
      "bản đồ yêu tộc thứ hai (mục 83 đợt 4, A5-2): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    u_hung_linh:
      "bản đồ yêu tộc thứ ba (mục 83 đợt 4, A5-3): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    liet_ho_hoang:
      "bản đồ yêu tộc thứ tư (mục 83 đợt 4, A5-4): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
    linh_vien_son:
      "bản đồ yêu tộc thứ năm (mục 83 đợt 4, A5-5): lời nhắc đã có ở `lo-flux.mjs`, chờ điều phối sinh ảnh (#3222)",
  };

  it("mỗi mapId trong MAP_STYLES có dòng ở MAP_CARDS (trừ danh sách miễn)", () => {
    for (const id of Object.keys(MAP_STYLES)) {
      const cards = [...Object.keys(MAP_CARDS), ...Object.keys(MAP_PACK_CARDS)];
      if (id in EXEMPT) {
        expect(cards, `${id}: đã có thẻ thì bỏ khỏi danh sách miễn`).not.toContain(id);
        expect(EXEMPT[id], `${id}: miễn thì phải có lý do`).not.toBe("");
        continue;
      }
      expect(cards, `thiếu thẻ cho bản đồ ${id}`).toContain(id);
    }
  });

  it("hai bản đồ không dùng chung một ảnh; ảnh nằm trong ngân sách mỗi ảnh (perf-budget.json)", () => {
    const files = Object.values(MAP_CARDS);
    expect(new Set(files).size).toBe(files.length);
    const budget = JSON.parse(read("client/perf-budget.json")) as {
      static: { aiAssets: { maxFileKb: number; totalKb: number } };
    };
    let total = fs.statSync(path.join(root, "client/public/assets/ai/login_bg.webp")).size;
    for (const f of files) {
      const size = fs.statSync(path.join(root, "client/public/assets/ai", f)).size;
      expect(size / 1024, f).toBeLessThanOrEqual(budget.static.aiAssets.maxFileKb);
      total += size;
    }
    expect(total / 1024).toBeLessThanOrEqual(budget.static.aiAssets.totalKb);
  });
});

describe("applyMapCard", () => {
  function fakeImg() {
    const log: string[] = [];
    const img: CardImg & { log: string[] } = {
      log,
      hidden: false,
      onload: null,
      onerror: null,
      removeAttribute(name: string) {
        log.push(`remove:${name}`);
        src = "";
      },
      get src() {
        return src;
      },
      set src(v: string) {
        log.push(`src:${v}`);
        src = v;
      },
    };
    let src = "";
    return img;
  }
  const fire = (h: CardImg["onload"]) => h?.(new Event("load"));

  it("url = null: ẩn thẻ, bỏ src, không treo bộ lắng nghe", () => {
    const img = fakeImg();
    img.hidden = false;
    applyMapCard(img, null);
    expect(img.hidden).toBe(true);
    expect(img.log).toEqual(["remove:src"]);
    expect(img.onload).toBeNull();
    expect(img.onerror).toBeNull();
  });

  it("có url: ẨN cho tới khi tải xong; bỏ src TRƯỚC khi đặt src mới; tải xong thì hiện", () => {
    const img = fakeImg();
    applyMapCard(img, "/a.webp");
    expect(img.hidden).toBe(true);
    expect(img.log).toEqual(["remove:src", "src:/a.webp"]);
    fire(img.onload);
    expect(img.hidden).toBe(false);
  });

  it("ảnh lỗi: thẻ ẩn (kể cả khi đã hiện một lần)", () => {
    const img = fakeImg();
    applyMapCard(img, "/a.webp");
    fire(img.onload);
    expect(img.hidden).toBe(false);
    img.onerror?.(new Event("error"));
    expect(img.hidden).toBe(true);
  });

  it("áp lần hai: ẩn lại NGAY và bộ lắng nghe cũ bị thay (ảnh trước tải muộn không làm thẻ mới hiện)", () => {
    const img = fakeImg();
    applyMapCard(img, "/a.webp");
    const oldLoad = img.onload;
    fire(img.onload);
    expect(img.hidden).toBe(false);
    applyMapCard(img, null);
    expect(img.hidden).toBe(true);
    expect(img.onload).toBeNull();
    expect(oldLoad).not.toBeNull(); // bộ cũ còn tham chiếu nhưng không còn gắn vào thẻ
    applyMapCard(img, "/b.webp");
    expect(img.hidden).toBe(true);
    expect(img.onload).not.toBe(oldLoad);
  });
});

describe("canh nối mã: màn chuyển cảnh nhận mapId đích", () => {
  it("main.ts truyền msg.mapId cho showTransition; ui.ts áp thẻ bằng showMapCard, gỡ thẻ khi màn mở ra", () => {
    expect(read("client/src/main.ts")).toMatch(
      /ui\.showTransition\(targetMap\.def\.name,\s*msg\.mapId\)/,
    );
    const ui = read("client/src/ui.ts");
    expect(ui).toMatch(/showTransition\(mapName: string,\s*mapId\?: string\)/);
    expect(ui).toMatch(
      /showTransition\(mapName[^]*?getElementById\("transition-card"\)[^;]*;\s*if \([^)]*\) showMapCard\(cardEl, mapId\)/,
    );
    expect(ui).toMatch(/hideTransition\(\)[^]*?showMapCard\(card, null\)/);
  });

  it("HTML: thẻ là ảnh trang trí, ẩn sẵn, nằm TRƯỚC tên; CSS: [hidden] thắng display của thẻ, 3:2", () => {
    const html = read("client/index.html");
    const m = /<img\s[^>]*id="transition-card"[^>]*>/.exec(html);
    expect(m).not.toBeNull();
    expect(m![0]).toMatch(/\salt=""/);
    expect(m![0]).toMatch(/aria-hidden="true"/);
    expect(m![0]).toMatch(/\shidden(\s|\/|>)/);
    expect(html.indexOf('id="transition-card"')).toBeLessThan(
      html.indexOf('id="transition-map-name"'),
    );
    const css = read("client/src/style.css");
    expect(css).toMatch(/\.transition-card\[hidden\]\s*\{\s*display:\s*none;?\s*\}/);
    const card = /\.transition-card\s*\{([^}]*)\}/.exec(css)![1]!;
    expect(card).toMatch(/aspect-ratio:\s*3\s*\/\s*2/);
    expect(card).toMatch(/pointer-events:\s*none/);
  });

  it("bản chạy thật không có ghi đè: `__mapCardOverride` chỉ gắn trong khối DEV / ?debug", () => {
    const main = read("client/src/main.ts");
    const i = main.indexOf("window as any).__mapCardOverride");
    expect(i).toBeGreaterThan(0);
    const before = main.slice(Math.max(0, i - 700), i);
    expect(before).toMatch(/import\.meta\.env\.DEV[^]*has\("debug"\)/);
  });
});

describe("canh nối mã: thẻ ở đầu bảng Sơn Hà Đồ theo bản đồ ĐANG XEM", () => {
  it("setMapView gọi ui.setMapPanelCard với bản đồ đang xem (không phải bản đồ mình đứng khi đang xem bản đồ khác); ui áp bằng showMapCard", () => {
    const scene = read("client/src/scenes/WorldScene.ts");
    expect(scene).toMatch(/ui\.setMapPanelCard\(viewId \?\? this\.map\.def\.id\)/);
    const ui = read("client/src/ui.ts");
    expect(ui).toMatch(/setMapPanelCard\(mapId: string\)/);
    // CHỈ trong thân hàm `setMapPanelCard` (`[^}]*`: không lấn sang `showTransition` có dòng giống hệt phía sau)
    expect(ui).toMatch(
      /setMapPanelCard\(mapId: string\) \{[^}]*getElementById\("map-card"\)[^}]*showMapCard\(cardEl, mapId\)/,
    );
  });

  it("HTML: thẻ nằm TRONG đầu bảng bản đồ, TRƯỚC tiêu đề, là ảnh trang trí ẩn sẵn; CSS: [hidden] thắng display, 3:2, không bắt chuột, bỏ ở màn thấp", () => {
    const html = read("client/index.html");
    const m = /<img\s[^>]*id="map-card"[^>]*>/.exec(html);
    expect(m).not.toBeNull();
    expect(m![0]).toMatch(/\salt=""/);
    expect(m![0]).toMatch(/aria-hidden="true"/);
    expect(m![0]).toMatch(/\shidden(\s|\/|>)/);
    const modal = html.indexOf('id="map-modal"');
    expect(html.indexOf('id="map-card"')).toBeGreaterThan(modal);
    expect(html.indexOf('id="map-card"')).toBeLessThan(html.indexOf('id="map-title"'));
    const css = read("client/src/style.css");
    expect(css).toMatch(/\.map-panel-card\[hidden\]\s*\{\s*display:\s*none;?\s*\}/);
    const card = /\.map-panel-card\s*\{([^}]*)\}/.exec(css)![1]!;
    expect(card).toMatch(/aspect-ratio:\s*3\s*\/\s*2/);
    expect(card).toMatch(/pointer-events:\s*none/);
    expect(css).toMatch(
      /@media \(max-height: 480px\)\s*\{\s*\.map-panel-card\s*\{\s*display:\s*none;/,
    );
  });
});
