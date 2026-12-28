import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config";
import {
  COMPONENTS_INDEX_FILE,
  INPUT_MANAGER_FILE,
  MATH_INDEX_FILE,
  NARROW_FILE,
  PHASER_ENTRY,
  PIPELINE_MANAGER_FILE,
  POST_PIPELINE_FILE,
  TEXTURE_MANAGER_FILE,
  TILEMAP_PARSE_FILE,
  narrowComponentsIndex,
  narrowGeom,
  narrowInputManager,
  narrowMathIndex,
  narrowPipelineManager,
  narrowPostPipeline,
  narrowTextureManager,
  narrowTilemapParse,
  replacePhaserFlags,
} from "./phaser-slim";

const entry = readFileSync(PHASER_ENTRY, "utf8");
const srcDir = fileURLToPath(new URL("../src/", import.meta.url));
const sources = (readdirSync(srcDir, { recursive: true }) as string[])
  .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))
  .map((f) => readFileSync(srcDir + f, "utf8"));

/** `scene.add.X` / `scene.make.X` / `scene.load.X` -> module phải có trong `phaser-entry.js` */
const FACTORY_MODULES: Record<string, string> = {
  "add.bitmapText": "gameobjects/bitmaptext/static/BitmapTextFactory",
  "add.circle": "gameobjects/shape/arc/ArcFactory",
  "add.container": "gameobjects/container/ContainerFactory",
  "add.ellipse": "gameobjects/shape/ellipse/EllipseFactory",
  "add.graphics": "gameobjects/graphics/GraphicsFactory",
  "add.image": "gameobjects/image/ImageFactory",
  "add.particles": "gameobjects/particles/ParticleEmitterFactory",
  "add.rectangle": "gameobjects/shape/rectangle/RectangleFactory",
  "add.sprite": "gameobjects/sprite/SpriteFactory",
  "add.text": "gameobjects/text/TextFactory",
  "make.graphics": "gameobjects/graphics/GraphicsCreator",
  "make.tilemap": "tilemaps/TilemapCreator",
  "load.atlas": "loader/filetypes/AtlasJSONFile",
  "load.image": "loader/filetypes/ImageFile",
  "load.json": "loader/filetypes/JSONFile",
};
/** Phương thức của `LoaderPlugin` (không phải loại tệp) */
const LOADER_METHODS = new Set(["load.off", "load.once", "load.on", "load.start"]);

/** Namespace `phaser-entry.js` chỉ xuất MỘT PHẦN: các cấp con dùng ở `client/src` phải có tên trong khối đó (các namespace khác nạp nguyên thư mục) */
const PARTIAL = new Set([
  "Core",
  "GameObjects",
  "Geom",
  "Input",
  "Loader",
  "Math",
  "Renderer",
  "Scenes",
  "Textures",
]);

/** Chuỗi `Phaser.a.b` được đọc LÚC CHẠY (truy cập thuộc tính); tên KIỂU là `QualifiedName` nên không tính */
function runtimeChains(code: string): Set<string> {
  const sf = ts.createSourceFile("x.ts", code, ts.ScriptTarget.Latest, true);
  const out = new Set<string>();
  const visit = (n: ts.Node): void => {
    if (ts.isPropertyAccessExpression(n) && /^Phaser(\.\w+)+$/.test(n.getText(sf))) {
      out.add(n.getText(sf));
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

/** `null` = bản chọn lọc có; ngược lại là lời nhắc (kiểm mọi cấp lồng khi phần tử cấp đó xuất dạng object literal) */
function missingIn(chain: string, entry: string, consts: string): string | null {
  const parts = chain.split(".").slice(1);
  const [top, ...rest] = parts;
  if (!top) return null;
  if (new RegExp(`^\\s+${top}: `, "m").test(consts)) return null;
  const block = new RegExp(`^  ${top}: (.*?)(?=^  \\w+: |^\\};)`, "ms").exec(entry)?.[1];
  if (block === undefined) return `thêm Phaser.${top} vào phaser-entry.js`;
  if (!PARTIAL.has(top)) return null;
  let cur = block;
  let prefix = `Phaser.${top}`;
  for (const key of rest) {
    // Nếu tới nhánh đã nạp bằng `require(...)` (không phải object literal `{ ... }`), mọi thuộc tính con đi theo module đó
    const m = new RegExp(`\\b${key}:\\s*([\\s\\S]*)`).exec(cur);
    if (!m) return `thêm ${prefix}.${key} vào phaser-entry.js`;
    prefix += `.${key}`;
    const tail = m[1]!;
    if (!tail.startsWith("{")) return null;
    // Cắt đúng khối `{ ... }` của khóa này để không khớp nhầm tên ở khóa khác
    let depth = 0;
    let end = 0;
    for (; end < tail.length; end++) {
      if (tail[end] === "{") depth++;
      else if (tail[end] === "}" && --depth === 0) {
        end++;
        break;
      }
    }
    cur = tail.slice(0, end);
  }
  return null;
}

describe("Phaser chọn lọc (#2807)", () => {
  it("bộ âm thanh của Phaser bị bỏ khỏi bản build (#3030): không mã nào dùng `game.sound` / `scene.sound`, cấu hình game đặt noAudio", () => {
    // bản build đặt FEATURE_SOUND = false nên `game.sound` là null: dùng tới là hỏng ở bản thật mà dev vẫn chạy
    for (const s of sources) expect(s).not.toMatch(/\b(game|scene|sys)\??\.sound\b/);
    expect(entry).not.toContain("phaser/src/sound");
    expect(readFileSync(srcDir + "main.ts", "utf8")).toMatch(/audio: \{ noAudio: true \}/);
  });

  it("mọi add.X / make.X / load.X ở client/src có module trong phaser-entry.js", () => {
    const used = new Set<string>();
    for (const s of sources)
      for (const m of s.matchAll(/\.\s*(add|make|load)\s*\.\s*([A-Za-z0-9_]+)\b/g))
        used.add(`${m[1]}.${m[2]}`);
    expect(used.size).toBeGreaterThan(8);
    for (const u of used) {
      if (LOADER_METHODS.has(u)) continue;
      const mod = FACTORY_MODULES[u];
      expect(mod, `${u}: thêm module vào phaser-entry.js và FACTORY_MODULES`).toBeDefined();
      expect(entry, u).toContain(`phaser/src/${mod}"`);
    }
  });

  it("mọi Phaser.X dùng ở client/src (giá trị lúc chạy) có trong phaser-entry.js hoặc là hằng của Phaser", () => {
    const consts = readFileSync(
      fileURLToPath(new URL("../../node_modules/phaser/src/const.js", import.meta.url)),
      "utf8",
    );
    const used = new Set<string>();
    for (const s of sources) for (const c of runtimeChains(s)) used.add(c);
    expect(used.size).toBeGreaterThan(5);
    for (const chain of used) expect(missingIn(chain, entry, consts), chain).toBeNull();
  });

  it("bộ kiểm trên bắt được lớp thiếu ở cấp hai và cấp ba, bỏ qua chỗ chỉ dùng làm kiểu", () => {
    const code =
      "let a: Phaser.GameObjects.Image; new Phaser.Geom.Circle(); Phaser.Geom.Line.Length(l); Phaser.Math.Angle.Between(0,0,1,1);";
    expect([...runtimeChains(code)]).toEqual([
      "Phaser.Geom.Circle",
      "Phaser.Geom.Line.Length",
      "Phaser.Math.Angle.Between",
    ]);
    expect(missingIn("Phaser.Geom.Circle", entry, "")).not.toBeNull();
    expect(missingIn("Phaser.Geom.Line.Length", entry, "")).toBeNull();
    expect(missingIn("Phaser.Math.Angle.Wrap", entry, "")).toBeNull();
    expect(missingIn("Phaser.Math.Angle.Between", entry, "")).not.toBeNull();
    expect(missingIn("Phaser.Renderer.WebGL.Pipelines.SinglePipeline", entry, "")).toBeNull();
    expect(missingIn("Phaser.Renderer.WebGL.Pipelines.MultiPipeline", entry, "")).not.toBeNull();
    expect(missingIn("Phaser.GameObjects.Image", entry, "")).not.toBeNull();
    expect(missingIn("Phaser.Physics", entry, "")).not.toBeNull();
  });

  it("mọi require trỏ tệp có thật, không kéo vật lý", () => {
    const paths = [...entry.matchAll(/require\("(\.\.\/[^"]+)"\)/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(25);
    for (const p of paths) {
      const f = fileURLToPath(new URL(p, import.meta.url));
      expect(existsSync(`${f}.js`) || existsSync(`${f}/index.js`), p).toBe(true);
    }
    expect(paths.filter((p) => p.includes("physics"))).toEqual([]);
  });

  it("bàn phím / tay cầm của Phaser bị bỏ khỏi bản build (#3096, #3388): không mã nào dùng `input.keyboard` / `input.gamepad`, `main.ts` đặt keyboard: false", () => {
    // thiếu plugin thì `scene.input.keyboard` là undefined ở bản build mà dev vẫn chạy
    for (const s of sources) expect(s).not.toMatch(/\binput\??\.(keyboard|gamepad)\b/);
    expect(entry).not.toMatch(/phaser\/src\/input(\/keyboard|\/gamepad)?"/);
    expect(readFileSync(srcDir + "main.ts", "utf8")).toMatch(/input:\s*\{[^}]*keyboard:\s*false/);
  });

  it("FX / Light / Rope / BitmapMask / DynamicTexture / Tiled parser bị bỏ khỏi bản build (#3388): `client/src` không dùng và `main.ts` tắt FX", () => {
    const mainSrc = readFileSync(srcDir + "main.ts", "utf8");
    expect(mainSrc).toMatch(/disablePreFX:\s*true/);
    expect(mainSrc).toMatch(/disablePostFX:\s*true/);
    for (const s of sources) {
      expect(s).not.toMatch(/\.(preFX|postFX|setPostPipeline|clearFX)\b/);
      expect(s).not.toMatch(/\.(createBitmapMask|addDynamicTexture|addAtlasXML|addUnityAtlas)\b/);
      expect(s).not.toMatch(/\btextures\??\.generate\(/);
      expect(s).not.toMatch(/\b(scene|this|sys)\??\.lights\b/);
      // chỉ dựng tilemap bằng mảng 2D (`{ data }`), không đọc Tiled JSON / CSV / Impact qua Phaser
      expect(s).not.toMatch(/\.tilemap\(\s*\{[^}]*\bkey\s*:/);
    }
  });

  it("các bộ thu hẹp Phaser (#3388) chạy được trên tệp thật, bỏ đúng require thừa và báo lỗi khi nguồn đổi", () => {
    const readPhaser = (rel: string) =>
      readFileSync(fileURLToPath(new URL(`../..${rel}`, import.meta.url)), "utf8");

    const pm = narrowPipelineManager(readPhaser(PIPELINE_MANAGER_FILE));
    expect(pm).not.toContain("require('./pipelines/fx')");
    expect(pm).not.toContain("require('./pipelines/FXPipeline')");
    expect(pm).not.toContain("require('./pipelines/LightPipeline')");
    expect(pm).not.toContain("require('./pipelines/PointLightPipeline')");
    expect(pm).not.toContain("require('./pipelines/RopePipeline')");
    expect(pm).not.toContain("require('./pipelines/BitmapMaskPipeline')");
    expect(pm).toContain("require('./pipelines/MultiPipeline')");
    expect(pm).toContain("require('./pipelines/SinglePipeline')");
    expect(pm).toContain("require('./pipelines/MobilePipeline')");
    expect(pm).toContain("require('./pipelines/UtilityPipeline')");
    expect(() => narrowPipelineManager("var x = 1;")).toThrow(/phaser-slim/);

    const pp = narrowPostPipeline(readPhaser(POST_PIPELINE_FILE));
    expect(pp).not.toContain("require('../components/FX')");
    expect(pp).toContain("this.postFX = null;");
    expect(pp).toContain("this.preFX = null;");
    expect(() => narrowPostPipeline("var x = 1;")).toThrow(/phaser-slim/);

    const ci = narrowComponentsIndex(readPhaser(COMPONENTS_INDEX_FILE));
    expect(ci).not.toContain("FX: require('./FX')");
    expect(ci).toContain("FX: null,");
    expect(() => narrowComponentsIndex("module.exports = {};")).toThrow(/phaser-slim/);

    const mi = narrowMathIndex(readPhaser(MATH_INDEX_FILE));
    expect(mi).toContain("RandomDataGenerator");
    expect(mi).not.toContain("Matrix4");
    expect(mi).not.toContain("Euler");
    expect(mi).not.toContain("Quaternion");
    expect(() => narrowMathIndex("module.exports = {};")).toThrow(/phaser-slim/);

    const tp = narrowTilemapParse(readPhaser(TILEMAP_PARSE_FILE));
    expect(tp).toContain("require('./Parse2DArray')");
    expect(tp).not.toContain("require('./ParseCSV')");
    expect(tp).not.toContain("require('./tiled/ParseJSONTiled')");
    expect(tp).not.toContain("require('./impact/ParseWeltmeister')");
    expect(() => narrowTilemapParse("var x = 1;")).toThrow(/phaser-slim/);

    const tmFile = fileURLToPath(new URL(`../..${TEXTURE_MANAGER_FILE}`, import.meta.url));
    const tm = narrowTextureManager(readFileSync(tmFile, "utf8"));
    expect(tm).not.toContain("require('./DynamicTexture')");
    expect(tm).not.toContain("require('../create/GenerateTexture')");
    expect(tm).not.toContain("require('./parsers')");
    for (const p of [...tm.matchAll(/require\('(\.\/parsers\/[^']+)'\)/g)].map((m) => m[1])) {
      expect(existsSync(path.resolve(path.dirname(tmFile), `${p}.js`)), p).toBe(true);
    }
    expect(() => narrowTextureManager("var x = 1;")).toThrow(/phaser-slim/);

    const im = narrowInputManager(readPhaser(INPUT_MANAGER_FILE));
    expect(im).not.toContain("require('./keyboard/KeyboardManager')");
    expect(im).toContain("this.keyboard = null;");
    expect(() => narrowInputManager("var x = 1;")).toThrow(/phaser-slim/);
  });

  it("GetTilesWithinShape chỉ nạp đúng tệp hình / phép giao cần (#3096); Phaser đổi cách viết thì ném lỗi", () => {
    const file = fileURLToPath(new URL(`../..${NARROW_FILE}`, import.meta.url));
    const out = narrowGeom(readFileSync(file, "utf8"));
    expect(out).not.toMatch(/require\('\.\.\/\.\.\/geom\/(intersects\/)?'\)/);
    const paths = [...out.matchAll(/require\('(\.\.\/\.\.\/geom\/[^']+)'\)/g)].map((m) => m[1]);
    expect(paths.length).toBe(8);
    for (const p of paths)
      expect(existsSync(path.resolve(path.dirname(file), `${p}.js`)), p).toBe(true);
    // mọi `Geom.X` / `Intersects.X` mà phần mã (bỏ chú thích) đọc đều có trong phần thay
    const body = out.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const m of body.matchAll(/(?<![.\w])(?:Geom|Intersects)\.([A-Z]\w+)/g))
      expect(body).toContain(`${m[1]}: require(`);
    expect(() => narrowGeom("var Geom = 1;")).toThrow(/phaser-slim/);
  });

  it("cờ typeof của Phaser được thay, typeof thường giữ nguyên", () => {
    expect(
      replacePhaserFlags("if (typeof WEBGL_RENDERER) a(); if (typeof PLUGIN_FBINSTANT) b();"),
    ).toBe("if (true) a(); if (false) b();");
    expect(replacePhaserFlags("typeof window")).toBe("typeof window");
  });

  it("vite build trỏ `phaser` vào bản chọn lọc và có plugin", () => {
    const cfg = (viteConfig as (env: { mode: string; command: string }) => any)({
      mode: "production",
      command: "build",
    });
    const alias = cfg.resolve.alias.find((a: { find: RegExp }) => a.find.test("phaser"));
    expect(alias.replacement).toBe(PHASER_ENTRY);
    expect(cfg.plugins.map((p: { name: string }) => p.name)).toContain("tien-gioi:phaser-slim");
    expect(cfg.build.commonjsOptions.include.some((r: RegExp) => r.test(PHASER_ENTRY))).toBe(true);
  });
});
