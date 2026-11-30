// Quét seed và dựng tệp soạn bản đồ Tiled MỚI (docs/BAN_DO_TILED_CONG_CU.md mục 7; #1701). Phần tính toán ở `server/src/systems/map-scan.ts`.
//   npm run map:scan -w server -- scan <kiểu> [--from N] [--count N] [--top N]
//       Quét `count` seed (mặc định 4000) từ `from`, in `top` seed hợp kiểu nhất. Kiểu: ngap | sa | kiem | bang (SCAN_STYLES).
//   npm run map:scan -w server -- make <id> --seed N --name "..." --town-name "..." --wild-name "..." \
//       [--south "id|Tên cổng|toMap|toPortal"] [--north "id|Tên cổng|toMap|toPortal"] [--out <thư mục>]
//       Ghi `<id>.logic.json` (tệp soạn có `handEdited`); sau đó `npm run map:build -w server -- <id>` sinh lớp hình.
// Chỉ ĐỌC kết quả và GHI MỘT tệp `<id>.logic.json`; không sửa sổ đăng ký (việc của PR đăng ký, mục 6.2).
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { TILE, formatTiledJson } from "@tien-gioi/shared";
import { SCAN_STYLES, bakeNewMapFile, scanSeeds, type PortalSpec } from "../src/systems/map-scan";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);

function opt(name: string): string | undefined {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
}

function num(name: string, def: number): number {
  const v = opt(name);
  if (v === undefined) return def;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0) {
    console.error(`--${name} phải là số nguyên >= 0 (${v})`);
    process.exit(2);
  }
  return n;
}

function portalOpt(name: string): PortalSpec | undefined {
  const v = opt(name);
  if (v === undefined) return undefined;
  const [id, label, toMap, toPortal] = v.split("|");
  if (!id || !label || !toMap || !toPortal) {
    console.error(`--${name} phải có dạng "id|Tên cổng|toMap|toPortal" (${v})`);
    process.exit(2);
  }
  return { id, name: label, toMap, toPortal };
}

const cmd = argv[0];
if (cmd === "scan") {
  const styleName = argv[1] ?? "";
  const style = SCAN_STYLES[styleName];
  if (!style) {
    console.error(`Kiểu "${styleName}" lạ. Có: ${Object.keys(SCAN_STYLES).join(", ")}`);
    process.exit(2);
  }
  const from = num("from", 20000000);
  const count = num("count", 4000);
  const top = num("top", 5);
  const pct = (v: number) => `${(v * 100).toFixed(1)} %`;
  console.log(`Quét ${count} seed từ ${from} theo kiểu "${styleName}"...`);
  const rows = scanSeeds(from, count, style, top);
  if (!rows.length)
    console.log("Không seed nào đạt (liên thông + cặp ô đường ở cả hai hàng cổng).");
  for (const s of rows)
    console.log(
      `seed ${s.seed}: nước ${pct(s.water)}, cát ${pct(s.sand)}, đá ${pct(s.rock)}, cây ${pct(s.tree)}, liên thông ${pct(s.connected)}`,
    );
} else if (cmd === "make") {
  const id = argv[1] ?? "";
  const seed = opt("seed");
  const name = opt("name");
  const townName = opt("town-name");
  const wildName = opt("wild-name");
  if (!/^[a-z][a-z0-9_]*$/.test(id) || seed === undefined || !name || !townName || !wildName) {
    console.error(
      'Dùng: map:scan -- make <id> --seed N --name "..." --town-name "..." --wild-name "..." [--south ...] [--north ...] [--out dir]',
    );
    process.exit(2);
  }
  const seedN = Number(seed);
  if (!Number.isInteger(seedN) || seedN < 0) {
    console.error(`--seed phải là số nguyên >= 0 (${seed})`);
    process.exit(2);
  }
  const south = portalOpt("south");
  const north = portalOpt("north");
  const file = bakeNewMapFile({
    id,
    name,
    townName,
    wildName,
    seed: seedN,
    south,
    north,
  });
  const outDir = path.resolve(opt("out") ?? path.resolve(here, "../../shared/maps"));
  mkdirSync(outDir, { recursive: true });
  const target = path.join(outDir, `${id}.logic.json`);
  if (existsSync(target) && !argv.includes("--force")) {
    console.error(`✗ ${target} đã có (thêm --force để ghi đè)`);
    process.exit(1);
  }
  writeFileSync(target, formatTiledJson(file));
  console.log(`✓ Đã ghi ${target}`);
  // Literal cổng (px thế giới) để dán vào mô tả PR cho PR đăng ký của A (mục 6.1 bước 3)
  const k = 16 / TILE;
  for (const o of file.layers.find((l) => l.type === "objectgroup")?.objects ?? [])
    if (o.class === "portal")
      console.log(
        `  cổng ${o.name}: x ${(o.x ?? 0) / k}, y ${(o.y ?? 0) / k} (đối tượng Tiled x ${o.x}, y ${o.y})`,
      );
  console.log(`Tiếp: npm run map:build -w server -- ${id}`);
} else {
  console.error("Lệnh: scan <kiểu> | make <id> ... (xem đầu tệp)");
  process.exit(2);
}
