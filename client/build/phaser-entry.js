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
require("../../node_modules/phaser/src/loader/filetypes/AtlasJSONFile");
require("../../node_modules/phaser/src/loader/filetypes/ImageFile");
require("../../node_modules/phaser/src/loader/filetypes/JSONFile");
// Các plugin Scene tự đăng ký vào `PluginCache` khi được nạp (`phaser-slim.test.ts` canh)
require("../../node_modules/phaser/src/cameras/2d/CameraManager");
require("../../node_modules/phaser/src/data/DataManagerPlugin");
require("../../node_modules/phaser/src/events/EventEmitter");
require("../../node_modules/phaser/src/scene/ScenePlugin");
require("../../node_modules/phaser/src/time/Clock");
require("../../node_modules/phaser/src/tweens/TweenManager");

var Phaser = {
  BlendModes: require("../../node_modules/phaser/src/renderer/BlendModes"),
  Core: { Events: require("../../node_modules/phaser/src/core/events") },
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
  // Chỉ nạp đúng phần `Phaser.Math` mà `client/src` dùng (#3388): bỏ 3D math (`Euler`, `Quaternion`, `Vector3/4`, `Matrix3`, `RotateVec3`) và bộ hàm không dùng
  Math: {
    Angle: { Wrap: require("../../node_modules/phaser/src/math/angle/Wrap") },
    Between: require("../../node_modules/phaser/src/math/Between"),
    Clamp: require("../../node_modules/phaser/src/math/Clamp"),
    RadToDeg: require("../../node_modules/phaser/src/math/RadToDeg"),
    Vector2: require("../../node_modules/phaser/src/math/Vector2"),
  },
  // Chỉ xuất `SinglePipeline` (`warn-art.ts`) và `WebGLRenderer`; không kéo cả `pipelines/index.js` và `shaders/index.js` (#3388)
  Renderer: {
    WebGL: {
      Pipelines: {
        SinglePipeline: require("../../node_modules/phaser/src/renderer/webgl/pipelines/SinglePipeline"),
      },
      WebGLRenderer: require("../../node_modules/phaser/src/renderer/webgl/WebGLRenderer"),
    },
  },
  Scale: require("../../node_modules/phaser/src/scale"),
  Scene: require("../../node_modules/phaser/src/scene/Scene"),
  Scenes: { Events: require("../../node_modules/phaser/src/scene/events") },
  // Chỉ xuất `FilterMode` (`warn-art.ts`); `Game.js` tự nạp `TextureManager` (#3388: không kéo `DynamicTexture` / `parsers/index.js`)
  Textures: { FilterMode: require("../../node_modules/phaser/src/textures/const") },
};

Phaser = Extend(false, Phaser, CONST);

module.exports = Phaser;
global.Phaser = Phaser;
