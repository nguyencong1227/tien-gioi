/**
 * Bản Phaser CHỌN LỌC cho `vite build` (#2807): chỉ những phân hệ game dùng, dựng từ `phaser/src` thay cho `dist/phaser-arcade-physics.min.js`
 * (bỏ Arcade Physics, Actions, Create, Curves, phần lớn GameObjects / loader): chunk Phaser 285,2 -> ~238 KiB gzip.
 *
 * CHỈ bản build dùng tệp này (dev / test dùng Phaser đầy đủ): thiếu một lớp thì dev vẫn chạy mà bản thật hỏng. Dùng `add.X` / `make.X` / `load.X` / `Phaser.X` mới ở `client/src` thì thêm
 * `require` ở đây VÀ dòng tương ứng ở `phaser-slim.test.ts` (test đỏ nếu quên), rồi kiểm bản build bằng E2E Chrome.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
/* global require, module, global */
require("../../node_modules/phaser/src/polyfills/requestVideoFrame");

var CONST = require("../../node_modules/phaser/src/const");
var Extend = require("../../node_modules/phaser/src/utils/object/Extend");

// Mỗi `*Factory` / `*Creator` / `*File` tự đăng ký `scene.add.X` / `scene.make.X` / `scene.load.X` khi được nạp
require("../../node_modules/phaser/src/gameobjects/bitmaptext/static/BitmapTextFactory");
require("../../node_modules/phaser/src/gameobjects/container/ContainerFactory");
require("../../node_modules/phaser/src/gameobjects/graphics/GraphicsCreator");
require("../../node_modules/phaser/src/gameobjects/graphics/GraphicsFactory");
require("../../node_modules/phaser/src/gameobjects/image/ImageFactory");
require("../../node_modules/phaser/src/gameobjects/particles/ParticleEmitterFactory");
require("../../node_modules/phaser/src/gameobjects/shape/arc/ArcFactory");
require("../../node_modules/phaser/src/gameobjects/shape/ellipse/EllipseFactory");
require("../../node_modules/phaser/src/gameobjects/shape/rectangle/RectangleFactory");
require("../../node_modules/phaser/src/gameobjects/sprite/SpriteFactory");
require("../../node_modules/phaser/src/gameobjects/text/TextFactory");
require("../../node_modules/phaser/src/tilemaps/TilemapCreator");
require("../../node_modules/phaser/src/tilemaps/TilemapFactory");
require("../../node_modules/phaser/src/loader/filetypes/AtlasJSONFile");
require("../../node_modules/phaser/src/loader/filetypes/ImageFile");
require("../../node_modules/phaser/src/loader/filetypes/JSONFile");
// `scene.data`
require("../../node_modules/phaser/src/data/DataManagerPlugin");

var Phaser = {
  Animations: require("../../node_modules/phaser/src/animations"),
  BlendModes: require("../../node_modules/phaser/src/renderer/BlendModes"),
  Cameras: { Scene2D: require("../../node_modules/phaser/src/cameras/2d") },
  Core: require("../../node_modules/phaser/src/core"),
  Events: require("../../node_modules/phaser/src/events"),
  Game: require("../../node_modules/phaser/src/core/Game"),
  GameObjects: {
    DisplayList: require("../../node_modules/phaser/src/gameobjects/DisplayList"),
    GameObjectCreator: require("../../node_modules/phaser/src/gameobjects/GameObjectCreator"),
    GameObjectFactory: require("../../node_modules/phaser/src/gameobjects/GameObjectFactory"),
    UpdateList: require("../../node_modules/phaser/src/gameobjects/UpdateList"),
  },
  Geom: { Line: require("../../node_modules/phaser/src/geom/line") },
  // Không lấy cả `src/input`: phím đi qua DOM (`move-keys.ts`) và game không dùng tay cầm, nên bỏ `keyboard` / `gamepad` (#3096)
  Input: Extend(
    false,
    {
      CreateInteractiveObject: require("../../node_modules/phaser/src/input/CreateInteractiveObject"),
      Events: require("../../node_modules/phaser/src/input/events"),
      InputManager: require("../../node_modules/phaser/src/input/InputManager"),
      InputPlugin: require("../../node_modules/phaser/src/input/InputPlugin"),
      Pointer: require("../../node_modules/phaser/src/input/Pointer"),
    },
    require("../../node_modules/phaser/src/input/const"),
  ),
  Loader: { LoaderPlugin: require("../../node_modules/phaser/src/loader/LoaderPlugin") },
  Math: require("../../node_modules/phaser/src/math"),
  Renderer: require("../../node_modules/phaser/src/renderer"),
  Scale: require("../../node_modules/phaser/src/scale"),
  Scene: require("../../node_modules/phaser/src/scene/Scene"),
  Scenes: require("../../node_modules/phaser/src/scene"),
  Textures: require("../../node_modules/phaser/src/textures"),
  Tilemaps: require("../../node_modules/phaser/src/tilemaps"),
  Time: require("../../node_modules/phaser/src/time"),
  Tweens: require("../../node_modules/phaser/src/tweens"),
};

Phaser = Extend(false, Phaser, CONST);

module.exports = Phaser;
global.Phaser = Phaser;
