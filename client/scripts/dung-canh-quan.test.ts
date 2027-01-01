// Bộ dựng `scenery.json` từ `docs/canh-quan/<id>.md` (L1b, docs/THIET_KE_CANH_DA_DANG.md mục 12). Client KHÔNG chứa `sanitizeScenery` (điều kiện của A, #2164):
// tệp sinh được kiểm Ở ĐÂY bằng đúng `sanitizeScenery` + bộ rải + `sceneryViolations` thật. md mẫu dựng trong test (md thật của D / G chưa có khi viết).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { adoptTiledMaps, CLOSED_MAPS, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { CLOSED_TILED_MAP_FILES } from "@tien-gioi/shared/src/map-files-closed";
import { sanitizeScenery } from "../src/gfx/scenery/scenery-data";
import { sceneryViolations } from "../src/gfx/scenery/scenery-check";
import { npcSpotsOf, placeScenery } from "../src/gfx/scenery/scenery-place";
import { VISUAL_TREE_FRAME } from "../src/gfx/map-visual";
import { MAP_STYLES, hasOwnStyle, type MapStyle } from "../src/gfx/map-style";
import { DEFAULT_SCENERY_LIMITS, type SceneryCatalog } from "../src/gfx/scenery/scenery-types";
import type { Tier } from "../src/gfx/quality";
import {
  DANG_TINTS,
  TEMP_FRAME,
  TEMP_FRAME_NAME,
  buildSceneryJson,
  parseCanhQuanMd,
  stringifySceneryJson,
} from "./canh-quan-md.mjs";
import { DEFAULT_DOCS_DIR, listCanhQuanIds, run, sceneryJsonFor } from "./dung-canh-quan.mjs";
import { DEFAULT_PACKS_DIR } from "./build-packs.mjs";
import { fixtureMd } from "./canh-quan-fixture";

adoptTiledMapFiles();
adoptTiledMaps(CLOSED_TILED_MAP_FILES); // thiếu dòng này thì bản đồ chưa mở là bản sinh tạm theo seed, không phải tệp thật

/** Mọi màu của một kiểu bản đồ (chữ thường, không `#`): ánh phủ, phủ nền (nếu có), vignette, sương, nước, hai màu của năm loại trang trí. Bảng màu của md PHẢI đủ chừng ấy màu (A bắt thiếu vignette ở ma_xa_hoang, 18/12). */
function styleColorsOf(st: MapStyle): Set<string> {
  const hex = (n: number) => n.toString(16).padStart(6, "0");
  const nums = [
    st.ambient.color,
    st.vignette.color,
    st.fog.color,
    st.water.shimmer,
    ...(st.tileTint ? [st.tileTint.color] : []),
    ...Object.values(st.decor.palette).flat(),
  ];
  return new Set(nums.map(hex));
}
const TIERS: Tier[] = ["low", "mid", "high", "ultra"];
const build = (id: string, md = fixtureMd(id)) => buildSceneryJson(id, parseCanhQuanMd(md));
const catalogOf = (id: string, json: unknown): SceneryCatalog => {
  const r = sanitizeScenery(json, id, DEFAULT_SCENERY_LIMITS);
  if (!r.ok) throw new Error(`sanitizeScenery từ chối: ${r.error}`);
  return r.catalog;
};

describe("parseCanhQuanMd + buildSceneryJson: lược đồ", () => {
  it("md mẫu -> JSON đúng lược đồ: loại, khung, cụm, lớp xa, hiệu ứng, hình tạm", () => {
    const j = build("lac_ha");
    expect(j.version).toBe(1);
    expect(j.mapId).toBe("lac_ha");
    expect(Object.keys(j.frames)).toEqual([TEMP_FRAME_NAME]);
    const byId = Object.fromEntries(j.kinds.map((k: { id: string }) => [k.id, k]));
    expect(j.kinds).toHaveLength(11);
    // cây: Chặn=co -> blocks; chân / cao / biến thể (N khung) / ưu tiên / Mọc ở tách dấu phẩy
    expect(byId["lac_ha.cay.tung"]).toEqual({
      id: "lac_ha.cay.tung",
      blocks: true,
      w: 1,
      d: 1,
      height: 2,
      frames: [TEMP_FRAME_NAME, TEMP_FRAME_NAME],
      density: "day",
      grows: ["moi_noi"],
      priority: 1,
    });
    expect(byId["lac_ha.cay.dai_thu"]).toMatchObject({ w: 3, d: 3, height: 4, priority: 1 });
    // thảm: không chặn, 1x1, cao 1, "Mọc ở" nhiều giá trị, 3 biến thể
    expect(byId["lac_ha.tham.hoa"]).toMatchObject({
      blocks: false,
      w: 1,
      d: 1,
      height: 1,
      priority: 2,
    });
    expect(byId["lac_ha.tham.hoa"].frames).toHaveLength(3);
    expect(byId["lac_ha.tham.co"].grows).toEqual(["co", "co_cao"]);
    // cảnh: Chặn=khong giữ khong chặn
    expect(byId["lac_ha.canh.bia"]).toMatchObject({
      blocks: false,
      height: 2,
      grows: ["trong_tran"],
    });
    expect(byId["lac_ha.canh.da_a"].blocks).toBe(true);
    expect(j.far).toEqual([{ id: "lac_ha.xa.nui", frame: TEMP_FRAME_NAME, priority: 1 }]);
    expect(j.fx).toEqual([{ id: "lac_ha.fx.canh", particle: "petals", priority: 2 }]);
    expect(j.clusters).toEqual([
      {
        id: "lac_ha.cum.rung",
        members: ["lac_ha.cay.tung", "lac_ha.cay.dao"],
        where: "rai_rac",
        minSize: 3,
        maxSize: 6,
      },
    ]);
  });

  it("hình tạm: màu nhuộm theo Dáng (đủ số biến thể), độ phóng theo Chân; thảm / cảnh không có", () => {
    const j = build("lac_ha");
    expect(Object.keys(j.looks).sort()).toEqual(
      [
        "lac_ha.cay.dai_thu",
        "lac_ha.cay.co_thu",
        "lac_ha.cay.dao",
        "lac_ha.cay.kho",
        "lac_ha.cay.tung",
      ].sort(),
    );
    expect(j.looks["lac_ha.cay.tung"]).toEqual({ scale: 1, tints: DANG_TINTS.tung_bach });
    expect(j.looks["lac_ha.cay.dao"].tints).toEqual(DANG_TINTS.hoa_no);
    expect(j.looks["lac_ha.cay.co_thu"].scale).toBe(1.5);
    expect(j.looks["lac_ha.cay.dai_thu"].scale).toBe(2);
    // số màu = số biến thể (vòng khi bảng màu ngắn hơn)
    expect(j.looks["lac_ha.cay.kho"].tints).toHaveLength(1);
    for (const k of j.kinds.filter((x: { id: string }) => x.id.includes(".cay.")))
      expect(j.looks[k.id].tints).toHaveLength(k.frames.length);
  });

  it("khung hình tạm CHÉP từ `VISUAL_TREE_FRAME` (map-visual.ts): x, y, rộng, cao khớp, điểm neo ở GỐC = giữa đáy khung (A, nit lượt 3633)", () => {
    // `TEMP_FRAME` là bản chép tay (bộ dựng .mjs không import được `.ts`): ca này buộc hai bên, đổi một bên mà quên bên kia là đỏ
    expect({ x: TEMP_FRAME.x, y: TEMP_FRAME.y, w: TEMP_FRAME.w, h: TEMP_FRAME.h }).toEqual({
      ...VISUAL_TREE_FRAME,
    });
    expect(TEMP_FRAME.ax).toBe(VISUAL_TREE_FRAME.w / 2);
    expect(TEMP_FRAME.ay).toBe(VISUAL_TREE_FRAME.h);
    // và tệp sinh mang đúng khung đó (không chỉ hằng số xuất ra)
    expect(build("lac_ha").frames[TEMP_FRAME_NAME]).toEqual(TEMP_FRAME);
  });

  it("tất định: dựng hai lần cho cùng một chuỗi byte", () => {
    expect(stringifySceneryJson(build("lac_ha"))).toBe(stringifySceneryJson(build("lac_ha")));
  });

  it("id bọc dấu huyền (đúng cách README viết, `lac_ha.cay.x`) cho CÙNG kết quả với id trần; dấu huyền giữa ô không được bỏ", () => {
    // md thật của lac_ha viết id trong dấu huyền: test khung (`canh-quan-doc.test.ts`) bỏ chúng, bộ dựng này phải bỏ giống hệt, nếu không `sanitizeScenery` từ chối cả tệp
    const plain = fixtureMd("lac_ha");
    const ticked = plain.replace(/^\| (lac_ha\.[a-z]+\.[a-z0-9_]+) \|/gm, "| `$1` |");
    expect(ticked).not.toBe(plain);
    expect(ticked).toMatch(/^\| `lac_ha\.cay\.tung` \|/m);
    expect(build("lac_ha", ticked)).toEqual(build("lac_ha", plain));
    expect(stringifySceneryJson(build("lac_ha", ticked))).toBe(
      stringifySceneryJson(build("lac_ha", plain)),
    );
    // dấu huyền ở GIỮA ô (không bao cả ô) vẫn là chữ thường của ô: id hỏng này không được lẳng lặng thành id đúng
    const mid = plain.replace(/^\| (lac_ha\.cay\.tung) \|/m, "| a`$1`b |");
    expect(build("lac_ha", mid).kinds.map((k: { id: string }) => k.id)).toContain(
      "a`lac_ha.cay.tung`b",
    );
  });

  it("md KHÔNG đúng khung thì báo (không đoán): đầu cột sai, thiếu mục, số ô sai", () => {
    const bad1 = fixtureMd("lac_ha", (s) => s.replace("| Dáng |", "| Kiểu |"));
    expect(() => build("lac_ha", bad1)).toThrow(/Cây: đầu cột phải đúng/);
    const bad2 = fixtureMd("lac_ha", (s) => s.replace("## Cụm", "## Nhóm"));
    expect(() => build("lac_ha", bad2)).toThrow(/thiếu mục "## Cụm"/);
    const bad3 = fixtureMd("lac_ha", (s) =>
      s.replace("| 1x1 | 2 | co | 1 | hiem |", "| 1x1 | 2 | co |"),
    );
    expect(() => build("lac_ha", bad3)).toThrow(/có \d+ ô, cần 11/);
  });

  it("hàng md mà lược đồ không nhận được là LỖI của md: cây Chặn=khong, vật khong chặn cao >= 3, Chân / Cỡ cụm sai, Loại lạ", () => {
    const nonBlockTree = fixtureMd("lac_ha", (s) =>
      s.replace("| tung_bach | 1x1 | 2 | co |", "| tung_bach | 1x1 | 2 | khong |"),
    );
    expect(() => build("lac_ha", nonBlockTree)).toThrow(/cây phải Chặn=co/);
    const tallNonBlock = fixtureMd("lac_ha", (s) =>
      s.replace("| bia | 1x1 | 2 | khong |", "| bia | 1x1 | 3 | khong |"),
    );
    expect(() => build("lac_ha", tallNonBlock)).toThrow(/Chặn=khong cao 3 >= 3 bị cấm/);
    const badFoot = fixtureMd("lac_ha", (s) => s.replace("| co_thu | 2x2 |", "| co_thu | 4x4 |"));
    expect(() => build("lac_ha", badFoot)).toThrow(/Chân \/ Biến thể không đọc được/);
    const badSize = fixtureMd("lac_ha", (s) =>
      s.replace("| rai_rac | 3-6 |", "| rai_rac | nhiều |"),
    );
    expect(() => build("lac_ha", badSize)).toThrow(/Cỡ cụm phải dạng a-b/);
    const badKind = fixtureMd("lac_ha", (s) => s.replace("| xa | - |", "| mây | - |"));
    expect(() => build("lac_ha", badKind)).toThrow(/Loại phải xa hoặc hieu_ung/);
    // catalog đóng: khuôn chặn mà mọi dòng đều Ưu tiên > 1 (cổ thụ 2x2 chỉ ở bậc Vừa trở lên) -> bậc Thấp bỏ trống ô chặn (V2): báo bằng lời của md
    const noPri1Tree = fixtureMd("lac_ha", (s) =>
      s.replace(
        "| co_thu | 2x2 | 3 | co | 2 | hiem | moi_noi | 1 |",
        "| co_thu | 2x2 | 3 | co | 2 | hiem | moi_noi | 2 |",
      ),
    );
    expect(() => build("lac_ha", noPri1Tree)).toThrow(
      /Cây Chân 2x2: khuôn chặn này chưa có dòng Ưu tiên 1/,
    );
    // vật Cảnh chặn nhiều ô cũng vậy; vật KHÔNG chặn (bia) và khuôn đã có một dòng ưu tiên 1 thì không bị báo
    const noPri1Rock = fixtureMd("lac_ha", (s) =>
      s.replace(
        "| lac_ha.canh.da_c |",
        "| lac_ha.canh.da_lon | Đá lớn | da_tang | 2x2 | 2 | co | hiem | moi_noi | 3 | Ghi chú đủ dài cho dòng |\n| lac_ha.canh.da_c |",
      ),
    );
    expect(() => build("lac_ha", noPri1Rock)).toThrow(
      /Cảnh Chân 2x2: khuôn chặn này chưa có dòng Ưu tiên 1/,
    );
    expect(() => build("lac_ha")).not.toThrow();
    // cây Chặn=co Cao 1 vào lớp ô (không phải sprite): applyScenery đếm phủ lệch và cả bản đồ giữ cây mặc định -> báo ở md
    const shortTree = fixtureMd("lac_ha", (s) =>
      s.replace("| tung_bach | 1x1 | 2 | co |", "| tung_bach | 1x1 | 1 | co |"),
    );
    expect(() => build("lac_ha", shortTree)).toThrow(/cây Cao 1 chưa vẽ được/);
    // gom ĐỦ lỗi một lượt (không dừng ở lỗi đầu)
    const two = fixtureMd("lac_ha", (s) =>
      s.replace("| 2 | co | 2: hồng", "| 2 | khong | 2: hồng").replace("| 3-6 |", "| x |"),
    );
    expect(() => build("lac_ha", two)).toThrow(/cây phải Chặn=co[\s\S]*Cỡ cụm phải dạng a-b/);
  });
});

describe("đầu ra qua ĐÚNG bộ kiểm + bộ rải của client (thay cho sanitizeScenery trong gói)", () => {
  for (const id of ["lac_ha", "kiem_trach"]) {
    it(`${id}: sanitizeScenery nhận, rải 4 bậc sạch V1-V9 (cả cây lẫn đá)`, () => {
      const cat = catalogOf(id, JSON.parse(stringifySceneryJson(build(id))));
      const map = getMap(id)!;
      const npcs = npcSpotsOf(id);
      for (const tier of TIERS) {
        const set = placeScenery(map, cat, tier, npcs);
        expect(sceneryViolations(map, set, cat, tier, npcs), `${id}/${tier}`).toEqual([]);
        expect(set.objects.length + set.floor.length).toBeGreaterThan(0);
      }
    });
  }

  it("`looks` không làm sanitizeScenery từ chối (khoá lạ bị bỏ qua) và không lọt vào catalog", () => {
    const json = JSON.parse(stringifySceneryJson(build("lac_ha")));
    expect(json.looks).toBeDefined();
    const cat = catalogOf("lac_ha", json);
    expect(Object.keys(cat)).not.toContain("looks");
  });
});

describe("CLI `run`: ghi / giữ nguyên / lệch / bỏ qua", () => {
  const tmp: string[] = [];
  afterEach(() => {
    for (const d of tmp.splice(0)) fs.rmSync(d, { recursive: true, force: true });
  });
  function dirs(ids: string[], packs: string[]) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "canh-quan-"));
    tmp.push(root);
    const docs = path.join(root, "docs");
    const pk = path.join(root, "packs");
    fs.mkdirSync(docs);
    fs.mkdirSync(pk);
    fs.writeFileSync(path.join(docs, "README.md"), "# khung\n");
    for (const id of ids) fs.writeFileSync(path.join(docs, `${id}.md`), fixtureMd(id));
    for (const id of packs) fs.mkdirSync(path.join(pk, `map-${id}`));
    return { docsDir: docs, packsDir: pk };
  }

  it("README không phải bản đồ; id theo thứ tự tên", () => {
    const d = dirs(["lac_ha", "han_van"], []);
    expect(listCanhQuanIds(d.docsDir)).toEqual(["han_van", "lac_ha"]);
    expect(listCanhQuanIds(path.join(d.docsDir, "khong-co"))).toEqual([]);
  });

  it("ghi tệp + manifest, chạy lại thì giữ nguyên; --check đỏ khi md đổi mà tệp chưa sinh lại", () => {
    const d = dirs(["lac_ha"], ["lac_ha"]);
    const r1 = run(d);
    expect(r1).toEqual({ written: ["lac_ha"], same: [], skipped: [], missing: [], drift: [] });
    const file = path.join(d.packsDir, "map-lac_ha", "scenery.json");
    expect(fs.readFileSync(file, "utf8")).toBe(sceneryJsonFor("lac_ha", d.docsDir));
    const man = JSON.parse(fs.readFileSync(path.join(d.packsDir, "manifest.json"), "utf8"));
    const files = man.packs
      .find((p: { id: string }) => p.id === "map:lac_ha")
      .files.map((f: { path: string }) => f.path);
    expect(files).toContain("map-lac_ha/scenery.json");
    expect(run(d)).toEqual({ written: [], same: ["lac_ha"], skipped: [], missing: [], drift: [] });
    expect(run({ ...d, check: true }).drift).toEqual([]);
    // md đổi (thêm một biến thể) mà chưa sinh lại: --check báo lệch và KHÔNG ghi
    fs.writeFileSync(
      path.join(d.docsDir, "lac_ha.md"),
      fixtureMd("lac_ha", (s) => s.replace("| 2: xanh, sẫm |", "| 3: xanh, sẫm, vàng |")),
    );
    const before = fs.readFileSync(file, "utf8");
    expect(run({ ...d, check: true }).drift).toEqual(["lac_ha"]);
    expect(fs.readFileSync(file, "utf8")).toBe(before);
    // tệp bị sửa tay cũng lệch
    expect(run(d).written).toEqual(["lac_ha"]);
    fs.writeFileSync(file, before);
    expect(run({ ...d, check: true }).drift).toEqual(["lac_ha"]);
  });

  it("--check: có md mà CHƯA sinh tệp thì báo `missing`, KHÔNG phải `drift` (PR của D / G chỉ có md không được đỏ)", () => {
    const d = dirs(["lac_ha"], ["lac_ha"]);
    const r = run({ ...d, check: true });
    expect(r).toEqual({ written: [], same: [], skipped: [], missing: ["lac_ha"], drift: [] });
    expect(fs.existsSync(path.join(d.packsDir, "map-lac_ha", "scenery.json"))).toBe(false);
  });

  it("md chưa có thư mục gói (vd bí cảnh) thì BỎ QUA có báo; --only chỉ làm một bản đồ", () => {
    const d = dirs(["lac_ha", "han_van"], ["lac_ha"]);
    expect(run(d)).toEqual({
      written: ["lac_ha"],
      same: [],
      skipped: ["han_van"],
      missing: [],
      drift: [],
    });
    const d2 = dirs(["lac_ha", "han_van"], ["lac_ha", "han_van"]);
    expect(run({ ...d2, only: "han_van" }).written).toEqual(["han_van"]);
    expect(fs.existsSync(path.join(d2.packsDir, "map-lac_ha", "scenery.json"))).toBe(false);
  });

  it("md sai khung thì ném lỗi (không ghi nửa chừng tệp nào của bản đồ đó)", () => {
    const d = dirs([], ["lac_ha"]);
    fs.writeFileSync(path.join(d.docsDir, "lac_ha.md"), "# hỏng\n");
    expect(() => run(d)).toThrow(/thiếu mục "## Cây"/);
    expect(fs.existsSync(path.join(d.packsDir, "map-lac_ha", "scenery.json"))).toBe(false);
  });
});

describe("MD THẬT của D / G -> tệp THẬT trong gói bản đồ (canh bản sinh)", () => {
  const ids = listCanhQuanIds(DEFAULT_DOCS_DIR);

  it("mọi `scenery.json` đã có trong repo KHỚP đúng bản sinh từ md (md đổi thì chạy `node client/scripts/dung-canh-quan.mjs`)", () => {
    const r = run({ check: true });
    expect(r.drift, "chạy: node client/scripts/dung-canh-quan.mjs").toEqual([]);
  });

  it("không có `scenery.json` mồ côi (tệp có mà md không còn)", () => {
    const orphans = fs
      .readdirSync(DEFAULT_PACKS_DIR)
      .filter(
        (d) =>
          d.startsWith("map-") && fs.existsSync(path.join(DEFAULT_PACKS_DIR, d, "scenery.json")),
      )
      .map((d) => d.slice(4))
      .filter((id) => !ids.includes(id));
    expect(orphans).toEqual([]);
  });

  it.each(ids.filter(hasOwnStyle))(
    "%s: bảng màu của md KHỚP đúng các màu của MAP_STYLES (hai chiều: không thừa, không thiếu)",
    (id) => {
      const md = fs.readFileSync(path.join(DEFAULT_DOCS_DIR, `${id}.md`), "utf8");
      const section = md.slice(md.indexOf("## Bảng màu"), md.indexOf("\n## Cây"));
      const inMd = new Set(
        [...section.matchAll(/#([0-9a-fA-F]{6})\b/g)].map((m) => m[1].toLowerCase()),
      );
      const inStyle = styleColorsOf(MAP_STYLES[id]);
      const missing = [...inStyle].filter((c) => !inMd.has(c)).sort();
      const extra = [...inMd].filter((c) => !inStyle.has(c)).sort();
      expect(extra, `${id}: màu trong md KHÔNG có ở MAP_STYLES`).toEqual([]);
      // Luật TUYỆT ĐỐI, không ngoại lệ (ba md đầu `lac_ha` / `hac_phong` / `am_suong` đã được thêm dòng còn thiếu cùng PR này).
      expect(
        missing,
        `${id}: màu của MAP_STYLES (vignette = "Viền tối", sương, nước, ánh phủ...) chưa có dòng trong bảng màu md`,
      ).toEqual([]);
    },
  );

  it.each(ids)(
    "%s: md dựng được; nếu đã có tệp thì qua sanitizeScenery + bộ rải 4 bậc sạch V1-V9",
    (id) => {
      expect(() => sceneryJsonFor(id)).not.toThrow();
      const file = path.join(DEFAULT_PACKS_DIR, `map-${id}`, "scenery.json");
      if (!fs.existsSync(file)) return; // chưa sinh: PR của D / G chỉ có md, B sinh sau
      const cat = catalogOf(id, JSON.parse(fs.readFileSync(file, "utf8")));
      const map = getMap(id)!;
      const npcs = npcSpotsOf(id);
      const dong = CLOSED_MAPS.some((m) => m.id === id);
      for (const tier of TIERS) {
        const set = placeScenery(map, cat, tier, npcs);
        // bản đồ 192 x 168 chưa mở cổng: hoãn trần TỔNG sprite V7 (lý do ở `dung-canh-quan-to.test.ts`)
        const loi = sceneryViolations(map, set, cat, tier, npcs).filter(
          (v) => !(dong && /^V7 \d+ sprite ở bậc /.test(v)),
        );
        expect(loi, `${id}/${tier}`).toEqual([]);
      }
    },
  );
});
