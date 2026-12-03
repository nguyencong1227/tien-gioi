// Trang BẢN THỬ 3D low-poly Lạc Hà Trấn (QUYET_DINH_M3 mục 78, `docs/THIET_KE_3D_BAN_THU.md`; lát 3D-1 #1815): địa hình dựng từ `GameMap`, camera nghiêng bám nhân vật,
// đi thử bằng bàn phím với đúng luật va chạm của máy chủ. Chưa nối máy chủ (lát 3D-3). Mọi hình dựng bằng code, không ảnh / mô hình ngoài.
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from "three";
import { DEFAULT_MAP_ID, TILE, adoptTiledMaps, getMap } from "@tien-gioi/shared/src/map";
import lacHaTiled from "@tien-gioi/shared/maps/lac_ha.logic.json";
import { buildTerrain, heightAtPx, WATER_LEVEL } from "./terrain";
import { Walker } from "./walker";

// Cùng tệp Tiled với máy chủ (chỉ nạp Lạc Hà: các bản đồ khác ngoài phạm vi bản thử nên không vào gói tải)
adoptTiledMaps({ [DEFAULT_MAP_ID]: lacHaTiled });
const map = getMap(DEFAULT_MAP_ID)!;

const SKY = 0xbfd8e6;
const canvas = document.getElementById("view") as HTMLCanvasElement;
const renderer = new WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
const scene = new Scene();
scene.background = new Color(SKY);
// Sương theo khoảng cách: che mép vùng nhìn, gợi "trấn nhỏ trong sương sớm"
scene.fog = new Fog(SKY, 20, 46);

const camera = new PerspectiveCamera(42, 1, 0.5, 120);
/** Camera nhìn từ phía nam (+Z), nghiêng ~50 độ, KHÔNG xoay: phím W vẫn là "lên màn hình" như bản 2D. */
const CAM_BACK = 9.5;
const CAM_UP = 11.5;

scene.add(new HemisphereLight(0xfff4dc, 0x55684a, 0.95));
scene.add(new AmbientLight(0xffffff, 0.25));
const sun = new DirectionalLight(0xfff0d0, 1.5);
sun.position.set(-6, 12, 5);
scene.add(sun);

// Địa hình: MỘT lưới gộp, màu theo đỉnh, tô phẳng (pháp tuyến theo mặt)
{
  const t = buildTerrain(map);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(t.positions, 3));
  geo.setAttribute("color", new BufferAttribute(t.colors, 3));
  geo.setIndex(new BufferAttribute(t.indices, 1));
  geo.computeVertexNormals();
  scene.add(new Mesh(geo, new MeshLambertMaterial({ vertexColors: true })));

  // Mặt nước: một tấm phẳng bán trong suốt phủ cả bản đồ ở mức nước (chỗ đất cao hơn tự che). Shader gợn sóng để lát 3D-2.
  const water = new Mesh(
    new PlaneGeometry(t.w, t.h),
    new MeshLambertMaterial({ color: 0x4f9ab8, transparent: true, opacity: 0.72 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(t.w / 2, WATER_LEVEL, t.h / 2);
  scene.add(water);
}

/** Nhân vật tạm: thân nón cụt (áo dài) + đầu cầu + búi tóc, bóng tròn dưới chân. Lát 3D-3 thay bằng hình khối ghép có hoạt ảnh. */
function makeFigure(): Group {
  const g = new Group();
  const robe = new Mesh(
    new CylinderGeometry(0.16, 0.34, 0.8, 7),
    new MeshLambertMaterial({ color: 0xe9e4d6, flatShading: true }),
  );
  robe.position.y = 0.4;
  const sash = new Mesh(
    new CylinderGeometry(0.235, 0.26, 0.09, 7),
    new MeshLambertMaterial({ color: 0x3f6f8f, flatShading: true }),
  );
  sash.position.y = 0.47;
  const head = new Mesh(
    new SphereGeometry(0.17, 8, 6),
    new MeshLambertMaterial({ color: 0xf0cfa8, flatShading: true }),
  );
  head.position.y = 0.95;
  const bun = new Mesh(
    new ConeGeometry(0.09, 0.16, 6),
    new MeshLambertMaterial({ color: 0x2a2420, flatShading: true }),
  );
  bun.position.y = 1.17;
  const shadow = new Mesh(
    new CircleGeometry(0.36, 14),
    new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  g.add(robe, sash, head, bun, shadow);
  return g;
}
const figure = makeFigure();
scene.add(figure);

// Xuất phát giữa trấn; `?x=&y=` (px thế giới) để chụp ảnh ở chỗ khác
const q = new URLSearchParams(location.search);
const num = (k: string, d: number) => {
  const v = Number(q.get(k));
  return q.has(k) && Number.isFinite(v) ? v : d;
};
const walker = new Walker(map, num("x", map.townPx.x), num("y", map.townPx.y));

/** Phím đang giữ theo `code` (vị trí phím, không phụ thuộc bộ gõ). Mất focus thì quên hết: không kẹt phím. */
const held = new Set<string>();
addEventListener("keydown", (e) => {
  if (e.code.startsWith("Arrow")) e.preventDefault();
  held.add(e.code);
});
addEventListener("keyup", (e) => held.delete(e.code));
addEventListener("blur", () => held.clear());
const axis = (neg: string[], pos: string[]) =>
  (pos.some((k) => held.has(k)) ? 1 : 0) - (neg.some((k) => held.has(k)) ? 1 : 0);

function resize() {
  const w = innerWidth;
  const h = innerHeight;
  // Kẹp tỉ lệ điểm ảnh ở 2: màn 3x tốn gấp 2,25 lần điểm ảnh mà hình khối phẳng không đẹp hơn
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Màn dọc hẹp: mở góc nhìn để vẫn thấy đủ rộng hai bên
  camera.fov = w < h ? 56 : 42;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

const stat = document.getElementById("stat");
let last = performance.now();
let frames = 0;
let fpsAt = last;
let fps = 0;
function frame(now: number) {
  const dx = axis(["KeyA", "ArrowLeft"], ["KeyD", "ArrowRight"]);
  const dy = axis(["KeyW", "ArrowUp"], ["KeyS", "ArrowDown"]);
  const k = walker.advance(now - last, dx, dy);
  last = now;
  const px = walker.prevX + (walker.x - walker.prevX) * k;
  const py = walker.prevY + (walker.y - walker.prevY) * k;
  const X = px / TILE;
  const Z = py / TILE;
  figure.position.set(X, heightAtPx(map, px, py), Z);
  if (dx !== 0 || dy !== 0) figure.rotation.y = Math.atan2(dx, dy);
  camera.position.set(X, CAM_UP, Z + CAM_BACK);
  camera.lookAt(X, 0.6, Z);
  renderer.render(scene, camera);

  frames++;
  if (now - fpsAt >= 500) {
    fps = Math.round((frames * 1000) / (now - fpsAt));
    frames = 0;
    fpsAt = now;
    if (stat)
      stat.textContent = `${fps} khung/giây · ${renderer.info.render.calls} lần vẽ · ${renderer.info.render.triangles} tam giác`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Cho kịch bản chụp ảnh / đo (client/scripts/shot-3d.mjs) đọc trạng thái
(window as unknown as { __tg3d: unknown }).__tg3d = {
  walker,
  info: () => ({
    fps,
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  }),
};
