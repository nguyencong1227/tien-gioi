// ĐO nền tự nhiên (`GroundPainter`, `client/src/gfx/ground/`) khi bản đồ lớn (ngự kiếm, `docs/THIET_KE_NGU_KIEM.md` mục 7; bổ sung `docs/DO_TILEMAP_BAN_DO_LON.md`).
// Chạy ĐÚNG mã của game (hàm thuần, không Phaser): `new GroundPainter(tiles, w, h, seed, palette)` rồi `beginChunk(...).step(() => false)` cho từng mảnh 256 px, như luồng nền
// (`groundServer`). Đo theo cỡ bản đồ: (1) thời gian DỰNG bộ vẽ + bộ nhớ các mảng của nó (tính, 7 byte mỗi ô) (mỗi bản đồ một lần, ở luồng nền), (2) thời gian vẽ MỘT mảnh (đủ độ phân giải và nửa độ phân giải),
// (3) số mảnh mỗi giây cần khi bay (tốc độ đi x2, trần 440 px/giây). KHÔNG đo luồng chính / GPU / điện thoại: thời gian là của Node trên máy dev; đổi sang điện thoại bằng
// hệ số CPU chậm (`--cpu`, mặc định 4 và 6 như `HIEU_NANG_DI_DONG.md`, chỉ là phép nhân).
// Chạy: `npx tsx server/scripts/do-nen-lon.ts [--sizes 128x112,384x336] [--chunks 12] [--cpu 4,6]` (KHÔNG chạy cùng lúc với việc nặng khác). Không đăng ký vào `package.json`.
import { GROUND_CHUNK, GroundPainter } from "../../client/src/gfx/ground/ground-paint";
import { beginChunk, TEX } from "../../client/src/gfx/ground/ground-chunk";
import { GROUND_PALETTES } from "../../client/src/gfx/ground/ground-palette";
import { TILE_CODE } from "../../client/src/gfx/ground/ground-tile";

const out = (m: string) => console.log(m);
function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
}
const SIZES = arg("sizes", "96x96,128x112,160x160,192x168,288x252,384x336")
  .split(",")
  .map((s) => s.split("x").map(Number) as [number, number]);
const CHUNKS = Number(arg("chunks", "12"));
const CPU = arg("cpu", "4,6").split(",").map(Number);
const FLY_PX_S = 440;

/** Mã ô giả lập bản đồ thật: cỏ (0 = mặc định), đất, cát, đá lát, nước (hồ), đá tảng; nhiễu giá trị hai tầng cho mảng liền khối. */
function makeTiles(w: number, h: number, seed: number): Uint8Array {
  const hash = (x: number, y: number) => {
    let n = (x * 374761393 + y * 668265263 + seed * 2246822519) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x: number, y: number, k: number) => {
    const fx = x / k;
    const fy = y / k;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const a = hash(x0, y0) * (1 - tx) + hash(x0 + 1, y0) * tx;
    const b = hash(x0, y0 + 1) * (1 - tx) + hash(x0 + 1, y0 + 1) * tx;
    return a * (1 - ty) + b * ty;
  };
  const t = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = noise(x, y, 14) * 0.7 + noise(x, y, 5) * 0.3;
      t[y * w + x] =
        v < 0.3
          ? TILE_CODE.Water
          : v < 0.36
            ? TILE_CODE.Sand
            : v > 0.82
              ? TILE_CODE.Rock
              : v > 0.7
                ? TILE_CODE.Stone
                : v > 0.62
                  ? TILE_CODE.Dirt
                  : 1;
    }
  return t;
}

const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]!;

interface Row {
  w: number;
  h: number;
  initMs: number;
  initMb: number;
  fullMs: number;
  halfMs: number;
}
const rows: Row[] = [];
const palette = GROUND_PALETTES["trieu_khu"]!;
for (const [w, h] of SIZES) {
  const tiles = makeTiles(w, h, 7);
  const t0 = performance.now();
  const painter = new GroundPainter(tiles, w, h, 7, palette);
  const initMs = performance.now() - t0;
  // Bộ nhớ bộ vẽ TÍNH từ mảng (đo heap ở Node nhiễu hơn chính số cần đo): mat + rock + mixed = 3 byte, depth Float32 = 4 byte, mỗi ô
  const initMb = (7 * w * h) / 1048576;
  const cxMax = Math.ceil((w * 32) / GROUND_CHUNK) - 1;
  const cyMax = Math.ceil((h * 32) / GROUND_CHUNK) - 1;
  const time = (half: boolean) => {
    const ts: number[] = [];
    for (let k = 0; k < CHUNKS; k++) {
      const cx = Math.min(cxMax, 1 + ((k * 3) % Math.max(1, cxMax - 1)));
      const cy = Math.min(cyMax, 1 + ((k * 2) % Math.max(1, cyMax - 1)));
      const t = performance.now();
      beginChunk(painter, cx, cy, half).step(() => false);
      ts.push(performance.now() - t);
    }
    return med(ts);
  };
  time(false); // làm nóng
  rows.push({ w, h, initMs, initMb, fullMs: time(false), halfMs: time(true) });
}

out(
  `Vẽ mảnh ${GROUND_CHUNK} px (TEX ${TEX}), trung vị ${CHUNKS} mảnh; Node ${process.version}, máy dev (tải cao: số tuyệt đối có nhiễu)`,
);
out(
  "\n| Cỡ (ô) | Dựng bộ vẽ (ms) | Mảng bộ vẽ (MB, 7 byte / ô) | Một mảnh đủ độ phân giải (ms) | Một mảnh nửa độ phân giải (ms) |",
);
out("|---|---|---|---|---|");
for (const r of rows)
  out(
    `| ${r.w}x${r.h} | ${r.initMs.toFixed(0)} | ${r.initMb.toFixed(1)} | ${r.fullMs.toFixed(1)} | ${r.halfMs.toFixed(1)} |`,
  );

// Mảnh mới mỗi giây khi bay: mỗi lần băng qua một đường biên mảnh theo hướng bay, cả một HÀNG / CỘT mảnh mới phải có (khung 1280x720 + vành 1 mảnh)
const colsPerSec = FLY_PX_S / GROUND_CHUNK;
const rowsInView = Math.ceil(720 / GROUND_CHUNK) + 1 + 2; // khung nhìn + 1 (lệch) + vành 2 phía
const newPerSec = colsPerSec * rowsInView;
out(
  `\nBay ngang ${FLY_PX_S} px/giây = ${colsPerSec.toFixed(2)} cột mảnh/giây x ${rowsInView} mảnh mỗi cột = ${newPerSec.toFixed(1)} mảnh/giây cần vẽ.`,
);
out(
  "\n| Cỡ (ô) | CPU x1 (ms/giây của luồng nền) | " + CPU.map((c) => `CPU x${c}`).join(" | ") + " |",
);
out("|---|---|" + CPU.map(() => "---").join("|") + "|");
for (const r of rows) {
  const base = newPerSec * r.fullMs;
  out(
    `| ${r.w}x${r.h} | ${base.toFixed(0)} (${(base / 10).toFixed(0)}% một lõi) | ` +
      CPU.map((c) => `${(base * c).toFixed(0)} (${((base * c) / 10).toFixed(0)}%)`).join(" | ") +
      " |",
  );
}
out(
  "\n(Phần trăm = tỉ lệ thời gian luồng nền phải dành mỗi giây; > 100% nghĩa là mảnh về không kịp khi bay liên tục. Luồng chính chỉ dán hình.)",
);
