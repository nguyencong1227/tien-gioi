// Đóng gói quái / trùm NHIỀU KHUNG đã được người dùng TICK thành gói atlas tải theo bản đồ (#2762, `docs/QUAI_NHIEU_KHUNG.md` mục 5).
//
// Vào: sổ duyệt `DUYET_DO_HOA.json` (CHỈ ĐỌC): loài được lấy khi mã của nó có `phuong_an: "U"` (bản nhiều khung). Mã chưa tick / tick phương án khác không bao giờ vào gói.
// Ra: `<thư mục gói>/atlas-mot_<bản đồ>[_n]/{atlas.png, atlas.json, mon-motion.json}`, `manifest.json` của thư mục gói, và bảng `mon-motion-packs.json` mà client (`MOTION_PACKS`) và
// `check:budget` cùng đọc. Chạy lại là dựng lại TOÀN BỘ gói chuyển động; cùng đầu vào cho cùng tệp từng byte.
//
// Chia gói: loài có mặt ở CÙNG tập bản đồ thì vào cùng nhóm (vào bản đồ nào cũng không tải thừa loài), nhóm quá cỡ tách tiếp theo hai trần: 256 KB cả gói và 1024 px mỗi chiều.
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

interface O {
  x: number;
  y: number;
}

/** Xếp hàng ngang (khung cao trước) vào tờ rộng `rong`; `null` khi cao quá trần. */
function xepRong(kinds: readonly string[], rong: number) {
  const cho = new Map<string, O[]>();
  const tt = [...kinds].sort(
    (a, b) => QUAI[b]!.h - QUAI[a]!.h || QUAI[b]!.w - QUAI[a]!.w || (a < b ? -1 : 1),
  );
  let x = LE;
  let y = LE;
  let cao = 0;
  let maxX = 0;
  for (const k of tt) {
    const { w, h } = QUAI[k]!;
    if (w + 2 * LE > rong) return null;
    const o: O[] = [];
    for (let i = 0; i < soKhung(k); i++) {
      if (x + w + LE > rong) {
        x = LE;
        y += cao + LE;
        cao = 0;
      }
      o.push({ x, y });
      x += w + LE;
      maxX = Math.max(maxX, x);
      cao = Math.max(cao, h);
    }
    cho.set(k, o);
  }
  const h = y + cao + LE;
  return h > CANH_TOI_DA ? null : { w: maxX, h, cho };
}

/** Tờ nhỏ nhất (theo diện tích) trong các bề rộng tới 1024 px; `null` khi không vừa. */
export function xepTo(kinds: readonly string[]) {
  let tot: NonNullable<ReturnType<typeof xepRong>> | null = null;
  for (let rong = 128; rong <= CANH_TOI_DA; rong += 16) {
    const t = xepRong(kinds, rong);
    if (t && (!tot || t.w * t.h < tot.w * tot.h)) tot = t;
  }
  return tot;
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
const nhoKhung = new Map<string, number>();
function soKhung(k: string): number {
  let n = nhoKhung.get(k);
  if (n === undefined) nhoKhung.set(k, (n = tenKhung(k).length));
  return n;
}

/** Dựng ba tệp của một gói; `null` khi không vừa tờ. */
function dungGoi(kinds: readonly string[], dai1: (k: string) => Mat) {
  const to = xepTo(kinds);
  if (!to) return null;
  const s = new Surface(to.w, to.h) as unknown as Mat;
  const frames: Record<string, unknown> = {};
  const motion: Record<string, unknown> = {};
  for (const k of kinds) {
    const { w, h } = QUAI[k]!;
    const d = dai1(k);
    const o = to.cho.get(k)!;
    tenKhung(k).forEach((ten, i) => {
      const { x, y } = o[i]!;
      for (let r = 0; r < h; r++) {
        const tu = (r * d.w + i * w) * 4;
        s.data.set(d.data.subarray(tu, tu + w * 4), ((y + r) * to.w + x) * 4);
      }
      frames[ten] = {
        frame: { x, y, w, h },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w, h },
        sourceSize: { w, h },
      };
    });
    motion[k] = manifestGame(QUAI[k] as never);
  }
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
  const nho = new Map<string, Mat>();
  const dai1 = (k: string) => {
    let d = nho.get(k);
    if (!d) nho.set(k, (d = dai(QUAI[k] as never) as unknown as Mat));
    return d;
  };
  const { nhom, thieu } = chiaNhom([...kinds].sort(), maps);
  const goi: Goi[] = [];
  const dem = new Map<string, number>();
  for (const n of nhom) {
    const xong = (ks: string[], g: NonNullable<ReturnType<typeof dungGoi>>) => {
      const so = (dem.get(n.goc) ?? 0) + 1;
      dem.set(n.goc, so);
      goi.push({
        name: `${TIEN_TO}${n.goc}${so > 1 ? `_${so}` : ""}`,
        maps: maps.filter((m) => m.kinds.some((k) => ks.includes(k))).map((m) => m.id),
        kinds: ks,
        ...g,
      });
    };
    let ks: string[] = [];
    let dang: ReturnType<typeof dungGoi> = null;
    for (const k of n.kinds) {
      const thu = dungGoi([...ks, k], dai1);
      if (thu && cong(thu.tep) <= tranByte) {
        ks.push(k);
        dang = thu;
        continue;
      }
      if (dang) xong(ks, dang);
      ks = [k];
      dang = dungGoi(ks, dai1);
      if (!dang || cong(dang.tep) > tranByte)
        throw new Error(`Một mình ${k} đã vượt trần gói (${tranByte} byte, ${CANH_TOI_DA} px)`);
    }
    if (dang) xong(ks, dang);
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
    for (const k of g.kinds) tho += soKhung(k) * QUAI[k]!.w * QUAI[k]!.h;
    to += g.w * g.h;
    console.log(
      `${g.name}: ${g.w}x${g.h}, ${(cong(g.tep) / 1024).toFixed(1)} KB, ${g.kinds.join(" ")}`,
    );
  }
  console.log(
    `${kinds.length} loài ${doThu ? "(ĐO, chưa duyệt)" : "đã tick U"}, ${goi.length} gói`,
  );
  if (to > 0) console.log(`Hệ số đóng gói thật: ${(to / tho).toFixed(3)}`);
  if (thieu.length > 0) console.log(`KHÔNG đóng (không gặp ở bản đồ nào): ${thieu.join(" ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
