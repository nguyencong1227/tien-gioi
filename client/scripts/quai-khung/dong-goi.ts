// Đóng gói quái / trùm NHIỀU KHUNG đã được người dùng TICK thành gói atlas tải theo bản đồ (#2762, `docs/QUAI_NHIEU_KHUNG.md` mục 5).
//
// Vào: sổ duyệt `DUYET_DO_HOA.json` (CHỈ ĐỌC): loài được lấy khi mã của nó có `phuong_an: "U"` (bản nhiều khung). Mã chưa tick / tick phương án khác không bao giờ vào gói.
// Ra: `<thư mục gói>/atlas-mot_<bản đồ>[_n]/{atlas.png, atlas.json, mon-motion.json}`, `manifest.json` của thư mục gói, và bảng `mon-motion-packs.json` mà client (`MOTION_PACKS`) và
// `check:budget` cùng đọc. Chạy lại là dựng lại TOÀN BỘ gói chuyển động; cùng đầu vào cho cùng tệp từng byte.
//
// Chia gói: loài có mặt ở CÙNG tập bản đồ thì vào cùng nhóm (vào bản đồ nào cũng không tải thừa loài), nhóm quá cỡ tách tiếp theo hai trần: 256 KB cả gói và 1024 px mỗi chiều.
//
// Khung cắt lề trong suốt trước khi xếp (giảm ~1/3 bộ nhớ ảnh); cỡ và điểm neo của sprite trong game không đổi.
//
// Chạy: `npm run quai-khung:dong-goi -w server` (xong thì chạy `check:budget`, ghi `CREDITS.md`).
//   --duyet <tệp>   sổ duyệt khác     --ra <thư mục>  thư mục gói khác (bảng danh sách cũng ghi vào đó, không đụng client/)
//   --do            lấy MỌI loài đã vẽ để đo cỡ; bắt buộc kèm --ra nên không thể ghi vào game
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { monFrameName, parseMonMotion } from "../../src/gfx/anim/mon-motion";
import { motionActionFrames, type MotionPackEntry } from "../../src/gfx/anim/mon-motion-pack";
import { Surface } from "../avatar/surface.mjs";
import { DEFAULT_PACKS_DIR, writePacksManifest } from "../build-packs.mjs";
import { DEFAULT_ATLAS_PACK_KB, MOTION_PACK_LIST_FILE } from "../check-perf-budget.mjs";
import { mapKinds, type MapKinds } from "../motion-budget";
import { QUAI_KHUNG, dai, manifestGame } from "./gen-quai.mjs";

/** Trần mỗi chiều của tờ (px) và lề quanh khung (chống lem khi phóng). */
export const CANH_TOI_DA = 1024;
const LE = 2;
export const TRAN_BYTE = DEFAULT_ATLAS_PACK_KB * 1024;
/** Tiền tố tên gói: phân biệt với gói `atlas:*` khác, và là dấu hiệu duy nhất cho phép dọn thư mục cũ. */
export const TIEN_TO = "mot_";
const TEP = ["atlas.png", "atlas.json", "mon-motion.json"] as const;

interface Loai {
  ma: string;
  w: number;
  h: number;
}
interface Mat {
  w: number;
  h: number;
  data: Uint8ClampedArray | Uint8Array;
  toPNG(): Buffer;
}
const QUAI = QUAI_KHUNG as unknown as Record<string, Loai>;

export interface Goi extends MotionPackEntry {
  tep: Record<(typeof TEP)[number], Buffer>;
  w: number;
  h: number;
}

/** Loài đã được tick bản nhiều khung (U), theo thứ tự id. Sổ không đúng dạng thì ném lỗi (không đoán). */
export function loaiDaTick(so: unknown, quai: Record<string, { ma: string }> = QUAI): string[] {
  const duyet = (so as { duyet?: unknown } | null)?.duyet;
  if (duyet === null || typeof duyet !== "object" || Array.isArray(duyet))
    throw new Error("Sổ duyệt không có bảng `duyet`");
  const bang = new Map(Object.entries(duyet as Record<string, { phuong_an?: unknown } | null>));
  return Object.keys(quai)
    .filter((id) => bang.get(quai[id]!.ma)?.phuong_an === "U")
    .sort();
}

/**
 * Chia loài thành nhóm cùng tập bản đồ. Đấu trường không tính vào khoá chia (nó chỉ lấy một phần loài của vùng gốc, tính vào thì xé vụn nhóm) trừ khi loài CHỈ có ở đó.
 * `thieu` = loài không gặp ở bản đồ nào.
 */
export function chiaNhom(
  kinds: readonly string[],
  maps: readonly MapKinds[],
): { nhom: { goc: string; kinds: string[] }[]; thieu: string[] } {
  const theoKhoa = new Map<string, { goc: string; kinds: string[] }>();
  const thieu: string[] = [];
  for (const k of kinds) {
    const o = maps.filter((m) => m.kinds.includes(k)).map((m) => m.id);
    if (o.length === 0) {
      thieu.push(k);
      continue;
    }
    const ngoai = o.filter((id) => !id.startsWith("arena_"));
    const dung = ngoai.length > 0 ? ngoai : o;
    const khoa = dung.join(",");
    const n = theoKhoa.get(khoa) ?? { goc: dung[0]!, kinds: [] };
    n.kinds.push(k);
    theoKhoa.set(khoa, n);
  }
  return { nhom: [...theoKhoa.values()], thieu };
}

/** Một khung đã CẮT LỀ trong suốt: vùng `x, y, w, h` trong khung gốc của loài. */
interface Khung {
  ten: string;
  loai: string;
  /** Khung thứ mấy trong dải của loài. */
  i: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Xếp hàng ngang vào tờ rộng `rong` (khung đã sắp cao trước); `null` khi quá trần. */
function xepRong(khung: readonly Khung[], rong: number) {
  const cho: { x: number; y: number }[] = [];
  let x = LE;
  let y = LE;
  let cao = 0;
  let maxX = 0;
  for (const { w, h } of khung) {
    if (w + 2 * LE > rong) return null;
    if (x + w + LE > rong) {
      x = LE;
      y += cao + LE;
      cao = 0;
    }
    cho.push({ x, y });
    x += w + LE;
    maxX = Math.max(maxX, x);
    cao = Math.max(cao, h);
  }
  const h = y + cao + LE;
  return h > CANH_TOI_DA ? null : { w: maxX, h, cho };
}

/** Tờ nhỏ nhất (theo diện tích) trong các bề rộng tới 1024 px; `null` khi không vừa. */
export function xepTo(vao: readonly Khung[]) {
  const khung = [...vao].sort((a, b) => b.h - a.h || b.w - a.w || (a.ten < b.ten ? -1 : 1));
  let tot: NonNullable<ReturnType<typeof xepRong>> | null = null;
  for (let rong = 128; rong <= CANH_TOI_DA; rong += 16) {
    const t = xepRong(khung, rong);
    if (t && (!tot || t.w * t.h < tot.w * tot.h)) tot = t;
  }
  return tot && { ...tot, khung };
}

/** Khung của một loài, cắt lề trong suốt (`d` là dải của `dai()`). Khung trống giữ một điểm. */
export function catLe(loai: string, d: Mat): Khung[] {
  const { w: W, h: H } = QUAI[loai]!;
  return tenKhung(loai).map((ten, i) => {
    let [x0, y0, x1, y1] = [W, H, -1, -1];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (d.data[(y * d.w + i * W + x) * 4 + 3]) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = y;
        }
    return x1 < 0
      ? { ten, loai, i, x: 0, y: 0, w: 1, h: 1 }
      : { ten, loai, i, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  });
}

const manifestCua = (k: string) => {
  const def = parseMonMotion(manifestGame(QUAI[k] as never));
  if (!def) throw new Error(`Manifest của ${k} không đọc được bằng parseMonMotion`);
  return def;
};
/** Tên khung theo ĐÚNG thứ tự trong dải của `dai()` (`DONG_TAC` = thứ tự `motionActionFrames`; test so từng điểm ảnh). */
const tenKhung = (k: string) =>
  motionActionFrames(manifestCua(k)).flatMap(([d, n]) =>
    Array.from({ length: n }, (_, i) => monFrameName(k, d, i)),
  );
/** Dựng ba tệp của một gói; `null` khi không vừa tờ. */
function dungGoi(kinds: readonly string[], dai1: (k: string) => { d: Mat; khung: Khung[] }) {
  const to = xepTo(kinds.flatMap((k) => dai1(k).khung));
  if (!to) return null;
  const s = new Surface(to.w, to.h) as unknown as Mat;
  const theoTen = new Map<string, unknown>();
  to.khung.forEach((k, n) => {
    const { x, y } = to.cho[n]!;
    const { d } = dai1(k.loai);
    const goc = QUAI[k.loai]!;
    for (let r = 0; r < k.h; r++) {
      const tu = ((k.y + r) * d.w + k.i * goc.w + k.x) * 4;
      s.data.set(d.data.subarray(tu, tu + k.w * 4), ((y + r) * to.w + x) * 4);
    }
    // `trimmed`: Phaser giữ cỡ sprite và điểm neo theo khung GỐC (`sourceSize`), chỉ vẽ phần có hình
    theoTen.set(k.ten, {
      frame: { x, y, w: k.w, h: k.h },
      trimmed: true,
      spriteSourceSize: { x: k.x, y: k.y, w: k.w, h: k.h },
      sourceSize: { w: goc.w, h: goc.h },
    });
  });
  const frames = Object.fromEntries(kinds.flatMap(tenKhung).map((ten) => [ten, theoTen.get(ten)]));
  const motion = Object.fromEntries(kinds.map((k) => [k, manifestGame(QUAI[k] as never)]));
  const chu = (v: unknown) => Buffer.from(`${JSON.stringify(v)}\n`);
  const tep = {
    "atlas.png": s.toPNG(),
    "atlas.json": chu({
      frames,
      meta: { image: "atlas.png", size: { w: to.w, h: to.h }, scale: "1" },
    }),
    "mon-motion.json": chu(motion),
  };
  return { tep, w: to.w, h: to.h };
}

const cong = (tep: Goi["tep"]) => TEP.reduce((n, t) => n + tep[t].length, 0);

/** Dựng mọi gói (thuần, chưa ghi đĩa). Loài không gặp ở bản đồ nào trả ở `thieu`. */
export function dongGoi(
  kinds: readonly string[],
  maps: readonly MapKinds[] = mapKinds(),
  tranByte = TRAN_BYTE,
): { goi: Goi[]; thieu: string[] } {
  const nho = new Map<string, { d: Mat; khung: Khung[] }>();
  const dai1 = (k: string) => {
    let o = nho.get(k);
    if (!o) {
      const d = dai(QUAI[k] as never) as unknown as Mat;
      nho.set(k, (o = { d, khung: catLe(k, d) }));
    }
    return o;
  };
  const { nhom, thieu } = chiaNhom([...kinds].sort(), maps);
  const goi: Goi[] = [];
  const dem = new Map<string, number>();
  for (const n of nhom) {
    // Loài to trước, bỏ vào gói ĐẦU TIÊN còn chỗ: ít gói hơn xếp lần lượt (client chỉ nhận `MAX_PACKS` gói)
    const mo: { ks: string[]; g: NonNullable<ReturnType<typeof dungGoi>> }[] = [];
    const dt = new Map(n.kinds.map((k) => [k, dai1(k).khung.reduce((t, o) => t + o.w * o.h, 0)]));
    const thu = (ks: string[]) => {
      const g = dungGoi(ks, dai1);
      return g && cong(g.tep) <= tranByte ? { ks, g } : null;
    };
    for (const k of [...n.kinds].sort((x, y) => dt.get(y)! - dt.get(x)! || (x < y ? -1 : 1))) {
      let xong = false;
      for (let i = 0; i < mo.length && !xong; i++) {
        const t = thu([...mo[i]!.ks, k].sort());
        if (t) {
          mo[i] = t;
          xong = true;
        }
      }
      if (xong) continue;
      const rieng = thu([k]);
      if (!rieng)
        throw new Error(`Một mình ${k} đã vượt trần gói (${tranByte} byte, ${CANH_TOI_DA} px)`);
      mo.push(rieng);
    }
    for (const { ks, g } of mo) {
      const so = (dem.get(n.goc) ?? 0) + 1;
      dem.set(n.goc, so);
      goi.push({
        name: `${TIEN_TO}${n.goc}${so > 1 ? `_${so}` : ""}`,
        maps: maps.filter((m) => m.kinds.some((k) => ks.includes(k))).map((m) => m.id),
        kinds: ks,
        ...g,
      });
    }
  }
  return { goi, thieu };
}

/** Ghi gói + manifest + bảng danh sách. Gói `atlas-mot_*` cũ bị thay hết; thư mục khác không đụng. */
export async function ghiGoi(goi: readonly Goi[], packsDir: string, bang: string): Promise<void> {
  const daCo = fs.existsSync(packsDir)
    ? fs.readdirSync(packsDir).filter((d) => d.startsWith(`atlas-${TIEN_TO}`))
    : [];
  for (const d of daCo) {
    for (const t of TEP) fs.rmSync(path.join(packsDir, d, t), { force: true });
    fs.rmdirSync(path.join(packsDir, d)); // còn tệp lạ thì ném lỗi, không xoá đồ không phải mình sinh
  }
  for (const g of goi) {
    const dir = path.join(packsDir, `atlas-${g.name}`);
    fs.mkdirSync(dir, { recursive: true });
    for (const t of TEP) fs.writeFileSync(path.join(dir, t), g.tep[t]);
  }
  writePacksManifest(packsDir, path.join(packsDir, "manifest.json"));
  const ds: MotionPackEntry[] = goi.map(({ name, maps, kinds }) => ({ name, maps, kinds }));
  const cauHinh = await resolveConfig(MOTION_PACK_LIST_FILE);
  fs.writeFileSync(bang, await format(JSON.stringify(ds), { ...cauHinh, parser: "json" }));
}

const CLIENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function main(argv: string[]) {
  const lay = (co: string) => {
    const i = argv.indexOf(co);
    if (i < 0) return undefined;
    const v = argv[i + 1];
    if (!v || v.startsWith("--")) throw new Error(`Thiếu đường dẫn sau ${co}`);
    return path.resolve(process.env.INIT_CWD ?? ".", v);
  };
  const ra = lay("--ra");
  const doThu = argv.includes("--do");
  if (doThu && (!ra || !path.relative(CLIENT, ra).startsWith("..")))
    throw new Error("--do lấy cả loài CHƯA duyệt nên phải kèm --ra <thư mục tạm> NGOÀI client/");
  const so = lay("--duyet") ?? path.join(os.homedir(), "TT/orchestra/DUYET_DO_HOA.json");
  const kinds = doThu
    ? Object.keys(QUAI)
    : loaiDaTick(JSON.parse(fs.readFileSync(so, "utf8")) as unknown);
  const { goi, thieu } = dongGoi(kinds);
  if (ra) fs.mkdirSync(ra, { recursive: true });
  await ghiGoi(
    goi,
    ra ?? DEFAULT_PACKS_DIR,
    ra ? path.join(ra, "mon-motion-packs.json") : MOTION_PACK_LIST_FILE,
  );
  let tho = 0;
  let to = 0;
  for (const g of goi) {
    for (const k of g.kinds) tho += tenKhung(k).length * QUAI[k]!.w * QUAI[k]!.h;
    to += g.w * g.h;
    console.log(
      `${g.name}: ${g.w}x${g.h}, ${(cong(g.tep) / 1024).toFixed(1)} KB, ${g.kinds.join(" ")}`,
    );
  }
  console.log(
    `${kinds.length} loài ${doThu ? "(ĐO, chưa duyệt)" : "đã tick U"}, ${goi.length} gói`,
  );
  if (to > 0) console.log(`Hệ số đóng gói thật (tờ / tổng khung gốc): ${(to / tho).toFixed(3)}`);
  if (thieu.length > 0) console.log(`KHÔNG đóng (không gặp ở bản đồ nào): ${thieu.join(" ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
