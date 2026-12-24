import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config";
import { PHASER_ENTRY, replacePhaserFlags } from "./phaser-slim";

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

describe("Phaser chọn lọc (#2807)", () => {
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

  it("mọi Phaser.X dùng ở client/src có trong phaser-entry.js hoặc là hằng của Phaser", () => {
    const consts = readFileSync(
      fileURLToPath(new URL("../../node_modules/phaser/src/const.js", import.meta.url)),
      "utf8",
    );
    for (const s of sources) {
      for (const m of s.matchAll(/\bPhaser\.([A-Za-z0-9_]+)/g)) {
        const name = m[1];
        if (name === "Types") continue;
        const inEntry = new RegExp(`^  ${name}: `, "m").test(entry);
        const isConst = new RegExp(`^\\s+${name}: `, "m").test(consts);
        expect(inEntry || isConst, `Phaser.${name}`).toBe(true);
      }
      // lớp GameObjects KHÔNG được xuất ở namespace của bản chọn lọc: chỉ dùng làm KIỂU
      expect(s).not.toMatch(/\b(new|instanceof)\s+Phaser\.(GameObjects|Tilemaps|Textures)\./);
    }
  });

  it("mọi require trỏ tệp có thật, không kéo vật lý", () => {
    const paths = [...entry.matchAll(/require\("(\.\.\/[^"]+)"\)/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(30);
    for (const p of paths) {
      const f = fileURLToPath(new URL(p, import.meta.url));
      expect(existsSync(`${f}.js`) || existsSync(`${f}/index.js`), p).toBe(true);
    }
    expect(paths.filter((p) => p.includes("physics"))).toEqual([]);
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
