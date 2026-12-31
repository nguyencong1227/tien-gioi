import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

/**
 * Dựng bản Phaser chọn lọc (`phaser-entry.js`, #2807) ở `vite build`. Mã nguồn Phaser chọn phân hệ bằng `typeof CỜ` (webpack của Phaser thay NGUYÊN biểu thức `typeof CỜ` bằng true / false);
 * `define` của Vite không thay được biểu thức `typeof`, nên plugin này làm việc đó. Sót một chỗ thì `typeof X` là chuỗi "undefined" (luôn đúng): build ĐỎ.
 */
export const PHASER_ENTRY = fileURLToPath(new URL("./phaser-entry.js", import.meta.url));

export const PHASER_FLAGS: Readonly<Record<string, boolean>> = {
  CANVAS_RENDERER: true,
  WEBGL_RENDERER: true,
  WEBGL_DEBUG: false,
  FEATURE_SOUND: false, // game dùng bộ âm thanh riêng (`src/audio.ts`), không dùng của Phaser (#3030)
  PLUGIN_CAMERA3D: false,
  PLUGIN_FBINSTANT: false,
};

const FLAG_RE = new RegExp(`typeof (${Object.keys(PHASER_FLAGS).join("|")})\\b`, "g");

export function replacePhaserFlags(code: string): string {
  return code.replace(FLAG_RE, (_, name: string) => String(PHASER_FLAGS[name]));
}

/**
 * `tilemaps/components/GetTilesWithinShape.js` nạp CẢ `src/geom` (kể cả lưới 3D `geom/mesh`, đa giác...) và cả `geom/intersects` chỉ để dùng bốn hình / bốn phép giao (#3096): thay hai
 * `require` đó bằng đúng các tệp cần. Phaser đổi cách viết (nâng phiên bản) thì ném lỗi chứ không im lặng giữ bản to.
 */
export const NARROW_FILE = "/node_modules/phaser/src/tilemaps/components/GetTilesWithinShape.js";
export const PIPELINE_MANAGER_FILE = "/node_modules/phaser/src/renderer/webgl/PipelineManager.js";
export const POST_PIPELINE_FILE = "/node_modules/phaser/src/gameobjects/components/PostPipeline.js";
export const COMPONENTS_INDEX_FILE = "/node_modules/phaser/src/gameobjects/components/index.js";
export const MATH_INDEX_FILE = "/node_modules/phaser/src/math/index.js";
export const TILEMAP_PARSE_FILE = "/node_modules/phaser/src/tilemaps/parsers/Parse.js";
export const TEXTURE_MANAGER_FILE = "/node_modules/phaser/src/textures/TextureManager.js";
export const INPUT_MANAGER_FILE = "/node_modules/phaser/src/input/InputManager.js";

function replaceExact(
  code: string,
  file: string,
  pairs: readonly (readonly [string, string])[],
): string {
  let out = code;
  for (const [from, to] of pairs) {
    if (!out.includes(from)) throw new Error(`phaser-slim: không thấy ${from} trong ${file}`);
    out = out.replace(from, to);
  }
  return out;
}

const shapes = ["Circle", "Line", "Rectangle", "Triangle"]
  .map((n) => `${n}: require('../../geom/${n.toLowerCase()}/${n}')`)
  .join(", ");
const tests = [
  "CircleToRectangle",
  "LineToRectangle",
  "RectangleToRectangle",
  "RectangleToTriangle",
]
  .map((n) => `${n}: require('../../geom/intersects/${n}')`)
  .join(", ");

export function narrowGeom(code: string): string {
  return replaceExact(code, NARROW_FILE, [
    ["require('../../geom/')", `{ ${shapes} }`],
    ["require('../../geom/intersects/')", `{ ${tests} }`],
  ]);
}

/**
 * `PipelineManager` mặc định nạp 14 PostFX pipeline + 14 bộ shader GLSL, `FXPipeline`, `BitmapMaskPipeline`, `RopePipeline`, `LightPipeline`, `PointLightPipeline` (#3388):
 * game tắt `disablePreFX` / `disablePostFX` ở `main.ts` và không dùng đèn / dây / mặt nạ bitmap, chỉ cần `UtilityPipeline`, `MultiPipeline`, `SinglePipeline` (`warn-art.ts`) và `MobilePipeline`.
 */
export function narrowPipelineManager(code: string): string {
  return replaceExact(code, PIPELINE_MANAGER_FILE, [
    [
      "var BitmapMaskPipeline = require('./pipelines/BitmapMaskPipeline');",
      "var BitmapMaskPipeline = null;",
    ],
    ["var FX = require('./pipelines/fx');", "var FX = {};"],
    ["var FX_CONST = require('../../fx/const');", "var FX_CONST = {};"],
    ["var FXPipeline = require('./pipelines/FXPipeline');", "var FXPipeline = null;"],
    ["var LightPipeline = require('./pipelines/LightPipeline');", "var LightPipeline = null;"],
    [
      "var PointLightPipeline = require('./pipelines/PointLightPipeline');",
      "var PointLightPipeline = null;",
    ],
    ["var RopePipeline = require('./pipelines/RopePipeline');", "var RopePipeline = null;"],
    ["[ CONST.BITMAPMASK_PIPELINE, BitmapMaskPipeline ],", ""],
    ["[ CONST.ROPE_PIPELINE, RopePipeline ],", ""],
    ["[ CONST.LIGHT_PIPELINE, LightPipeline ],", ""],
    ["[ CONST.POINTLIGHT_PIPELINE, PointLightPipeline ],", ""],
  ]);
}

/**
 * `PostPipeline` khởi tạo `new FX(this, ...)` trên MỌI GameObject (kéo cả 14 controller `src/fx/*` và `components/FX.js`, #3388): game đặt `disablePreFX: true, disablePostFX: true` và không dùng `preFX` / `postFX`.
 */
export function narrowPostPipeline(code: string): string {
  return replaceExact(code, POST_PIPELINE_FILE, [
    ["var FX = require('../components/FX');", "var FX = null;"],
    ["this.postFX = new FX(this, true);", "this.postFX = null;"],
    ["this.preFX = new FX(this, false);", "this.preFX = null;"],
  ]);
}

/**
 * `tilemaps/parsers/Parse.js` kéo cả trình đọc Tiled JSON (`parsers/tiled/*`), Impact/Weltmeister và CSV (#3388): game tự phân tích bản đồ Tiled ở `shared/src/tiled.ts` và chỉ dựng tilemap từ mảng 2D (`make.tilemap({ data })`).
 */
export function narrowTilemapParse(code: string): string {
  const unsupported = "function () { throw new Error('phaser-slim: chỉ giữ Parse2DArray'); }";
  return replaceExact(code, TILEMAP_PARSE_FILE, [
    ["require('./ParseCSV')", unsupported],
    ["require('./tiled/ParseJSONTiled')", unsupported],
    ["require('./impact/ParseWeltmeister')", unsupported],
  ]);
}

const TEXTURE_PARSERS = [
  "Canvas",
  "Image",
  "JSONArray",
  "JSONHash",
  "SpriteSheet",
  "SpriteSheetFromAtlas",
]
  .map((n) => `${n}: require('./parsers/${n}')`)
  .join(", ");

/**
 * `TextureManager` kéo `DynamicTexture` (64 KB), `create/GenerateTexture` (vẽ pixel-art từ bảng chữ) và các trình đọc định dạng ảnh game không dùng (`AtlasXML`, `KTXParser`, `PVRParser`, `UnityYAML`) (#3388).
 * Lưu ý: `Graphics.generateTexture` dùng `createCanvas`, KHÔNG dùng `create/GenerateTexture`.
 */
export function narrowTextureManager(code: string): string {
  return replaceExact(code, TEXTURE_MANAGER_FILE, [
    [
      "require('./DynamicTexture')",
      "function () { throw new Error('phaser-slim: không giữ DynamicTexture'); }",
    ],
    [
      "require('../create/GenerateTexture')",
      "function () { throw new Error('phaser-slim: không giữ GenerateTexture'); }",
    ],
    ["require('./parsers')", `{ ${TEXTURE_PARSERS} }`],
  ]);
}

/**
 * `InputManager` vẫn nạp `KeyboardManager` + bảng `KeyCodes` (31 KB) dù game đã tắt bàn phím Phaser (`input.keyboard: false`, phím đi qua DOM ở `move-keys.ts`, #3096 / #3388).
 */
export function narrowInputManager(code: string): string {
  return replaceExact(code, INPUT_MANAGER_FILE, [
    ["var Keyboard = require('./keyboard/KeyboardManager');", "var Keyboard = null;"],
    [
      "this.keyboard = (config.inputKeyboard) ? new Keyboard(this) : null;",
      "this.keyboard = null;",
    ],
  ]);
}

/**
 * `gameobjects/components/index.js` xuất `FX: require('./FX')` kéo theo cả 14 controller `src/fx/*` dù `PostPipeline` đã bỏ `FX` (#3388).
 */
export function narrowComponentsIndex(code: string): string {
  return replaceExact(code, COMPONENTS_INDEX_FILE, [["FX: require('./FX'),", "FX: null,"]]);
}

/**
 * `phaser-entry.js` đã xuất riêng từng hàm `Phaser.Math.*` mà `client/src` dùng; phần nội bộ Phaser chỉ còn `Config.js`, `GetAdvancedValue.js`, `WeightedRandomize.js` nạp `math/index.js` để dùng chung `RandomDataGenerator` và `RND` (#3388).
 * Thu hẹp `math/index.js` về đúng phần dùng chung đó để bỏ hẳn toán 3D (`Euler`, `Quaternion`, `Vector3`, `Vector4`, `Matrix3`, `RotateVec3`) và nhóm hàm không dùng.
 */
export function narrowMathIndex(code: string): string {
  if (
    !code.includes("RandomDataGenerator: require('./random-data-generator/RandomDataGenerator')")
  ) {
    throw new Error(`phaser-slim: không thấy RandomDataGenerator trong ${MATH_INDEX_FILE}`);
  }
  return "module.exports = { RandomDataGenerator: require('./random-data-generator/RandomDataGenerator'), RND: null };\n";
}

const NARROWERS: readonly (readonly [string, (code: string) => string])[] = [
  [NARROW_FILE, narrowGeom],
  [PIPELINE_MANAGER_FILE, narrowPipelineManager],
  [POST_PIPELINE_FILE, narrowPostPipeline],
  [COMPONENTS_INDEX_FILE, narrowComponentsIndex],
  [MATH_INDEX_FILE, narrowMathIndex],
  [TILEMAP_PARSE_FILE, narrowTilemapParse],
  [TEXTURE_MANAGER_FILE, narrowTextureManager],
  [INPUT_MANAGER_FILE, narrowInputManager],
];

export function phaserSlim(): Plugin {
  return {
    name: "tien-gioi:phaser-slim",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      const file = id.replace(/\\/g, "/");
      if (!file.includes("/node_modules/phaser/src/")) return null;
      let out = replacePhaserFlags(code);
      for (const [suffix, fn] of NARROWERS) {
        if (file.endsWith(suffix)) out = fn(out);
      }
      return out === code ? null : { code: out, map: null };
    },
    generateBundle(_options, bundle) {
      for (const [name, item] of Object.entries(bundle)) {
        if (item.type !== "chunk") continue;
        const left = item.code.match(FLAG_RE);
        if (left) this.error(`phaser-slim: còn \`${left[0]}\` chưa thay trong ${name}`);
      }
    },
  };
}
