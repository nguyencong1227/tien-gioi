// Đưa áo bào vẽ theo TÊN MÓN (thẻ NV-03 + AO-04..12, #2378) đã được người dùng TICK vào gói hình nhân vật của game (`docs/art/NGOAI_HINH_LOP.md`, mục "Áo bào theo tên món").
//
// Vào: sổ duyệt `DUYET_DO_HOA.json` (CHỈ ĐỌC): áo được lấy khi thẻ của nó có `phuong_an: "T"`. Chưa tick / `GIU` thì không vào.
// Ra: `client/public/assets/avatar/40x52/outfit-<id>-<giới>.png` và danh sách `client/src/gfx/avatar/robe-items.json` mà client đọc (`AVATAR_ART_L0.outfitItems`).
// Chạy lại là dựng lại TOÀN BỘ phần áo theo tên món (bỏ tick thì tờ cũ bị gỡ); tệp khác của gói không đụng. Cùng đầu vào cho cùng tệp từng byte.
//
// Chạy: `npm run ao-mon:dong-goi -w server` (xong thì chạy `check:budget`, ghi `CREDITS.md`).
//   --duyet <tệp>  sổ duyệt khác     --ra <thư mục>  ghi tờ + danh sách vào thư mục khác, không đụng client/
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { MA_AO_TB } from "./ao-trang-bi.mjs";
import { MA_AO_TB2 } from "./ao-trang-bi-2.mjs";
import { LOOKS } from "./compose.mjs";
import { bodySheet } from "./gen-avatar.mjs";
import { SIZES } from "./rig.mjs";

const CLIENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
/** Cỡ khung trong game (40x52). */
const S = SIZES.S;
export const THU_MUC_GAME = path.join(CLIENT, "public/assets/avatar", S.id);
export const TEP_DANH_SACH = path.join(CLIENT, "src/gfx/avatar/robe-items.json");
const GIOI = ["nam", "nu"] as const;

/** Mã thẻ ở trang duyệt của từng áo: ba áo mẫu chung thẻ NV-03, chín áo còn lại mỗi áo một thẻ AO-04..12 (cùng thứ tự `theAo`, test canh). */
export const THE_CUA_AO: Readonly<Record<string, string>> = Object.fromEntries([
  ...MA_AO_TB.map((id) => [id, "NV-03"]),
  ...MA_AO_TB2.map((id, i) => [id, `AO-${String(i + 4).padStart(2, "0")}`]),
]);
export const MA_AO_MON = Object.keys(THE_CUA_AO);
export const tepAo = (id: string) => GIOI.map((g) => `outfit-${id}-${g}.png`);

/** Áo mà thẻ đã được tick T, theo thứ tự bảng. Sổ không đúng dạng thì ném lỗi (không coi là "chưa tick gì" rồi gỡ hết áo đang có). */
export function aoDaTick(so: unknown): string[] {
  const duyet = (so as { duyet?: unknown } | null)?.duyet;
  if (duyet === null || typeof duyet !== "object" || Array.isArray(duyet))
    throw new Error("Sổ duyệt không có bảng `duyet`");
  const bang = new Map(Object.entries(duyet as Record<string, { phuong_an?: unknown } | null>));
  return MA_AO_MON.filter((id) => bang.get(THE_CUA_AO[id]!)?.phuong_an === "T");
}

/** Tờ lớp y phục của một áo, cùng lưới khung với y phục đang có trong gói. */
export const toAo = (id: string, g: (typeof GIOI)[number]): Buffer =>
  bodySheet(S, g, "outfit", { ...LOOKS[g], outfit: id }).toPNG();

/** Ghi tờ của `ids` + danh sách; tờ áo theo tên món KHÔNG còn trong `ids` thì gỡ. */
export async function ghiAo(ids: readonly string[], dir: string, bang: string): Promise<void> {
  fs.mkdirSync(dir, { recursive: true });
  for (const id of MA_AO_MON)
    if (!ids.includes(id)) for (const f of tepAo(id)) fs.rmSync(path.join(dir, f), { force: true });
  for (const id of ids)
    for (const g of GIOI) fs.writeFileSync(path.join(dir, `outfit-${id}-${g}.png`), toAo(id, g));
  const cauHinh = await resolveConfig(TEP_DANH_SACH);
  fs.writeFileSync(bang, await format(JSON.stringify(ids), { ...cauHinh, parser: "json" }));
}

export async function main(argv: string[]): Promise<void> {
  const lay = (co: string) => {
    const i = argv.indexOf(co);
    if (i < 0) return undefined;
    const v = argv[i + 1];
    if (!v || v.startsWith("--")) throw new Error(`Thiếu đường dẫn sau ${co}`);
    return path.resolve(process.env.INIT_CWD ?? ".", v);
  };
  const ra = lay("--ra");
  const so = lay("--duyet") ?? path.join(os.homedir(), "TT/orchestra/DUYET_DO_HOA.json");
  const ids = aoDaTick(JSON.parse(fs.readFileSync(so, "utf8")) as unknown);
  await ghiAo(ids, ra ?? THU_MUC_GAME, ra ? path.join(ra, "robe-items.json") : TEP_DANH_SACH);
  console.log(`${ids.length}/${MA_AO_MON.length} áo đã tick T: ${ids.join(" ") || "(chưa có)"}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
