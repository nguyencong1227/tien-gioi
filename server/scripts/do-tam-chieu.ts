/**
 * Đo hình chiêu có KHỚP vùng trúng thật không (QUYET_DINH_M3 mục 128). Chạy từ gốc repo: `npx tsx --tsconfig server/tsconfig.json server/scripts/do-tam-chieu.ts [--md <tệp>]`.
 *
 * Với mỗi chiêu × tám hướng × ba cỡ quái: trải mọi điểm ảnh đậm của tờ hình (đặt bằng ĐÚNG `planHuCast` của client) lên thế giới, rồi rê con quái khắp quanh người đánh.
 *  - `hụt`: trong các chỗ hình chạm thân quái (>= `CHAM_MIN` điểm ảnh trong hộp thân), tỉ lệ chỗ `shapeHits` của máy chủ trả 0.
 *  - `hụt theo thân`: cùng phép đo nhưng máy chủ xét hộp THÂN thay vòng tròn quanh toạ độ quái (hướng sửa của mục 128.3): phần còn lại là phần client phải sửa.
 *  - `lố`: hình vươn ra ngoài vùng trúng (bán kính quái = 0) bao nhiêu px, bỏ qua `CHAM_MIN` điểm ảnh xa nhất. `xa` = quá tầm (xa người đánh hơn tầm), `bên` = trong tầm mà ngoài góc / bề ngang.
 * Hộp thân = hộp bao phần thấy được của khung đứng yên, tính từ toạ độ quái trong state (client đặt TÂM khung đúng ở toạ độ đó).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MONSTERS, SKILLS, SKILL_BY_ID, type SkillDef } from "@tien-gioi/shared";
import { decodePNG } from "../../client/scripts/avatar/surface.mjs";
import { headClear } from "../../client/src/gfx/fx/head-clear";
import { planHuBolt } from "../../client/src/gfx/fx/hu-bolt";
import { planHuCast } from "../../client/src/gfx/fx/hu-fx";
import { planHuPersist } from "../../client/src/gfx/fx/hu-persist";
import type { HuSheetInfo } from "../../client/src/gfx/fx/hu-store";
import { PBOLT_Y_OFFSET } from "../../client/src/gfx/fx/pbolt-fx";
import { planVetChem, trongVetChem } from "../../client/src/gfx/fx/vet-chem";
import { PBOLT_RADIUS } from "../src/systems/pbolt";
import { shapeHits } from "../src/systems/cast";

const GOC = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PUB = resolve(GOC, "client/public");
/** Điểm ảnh đậm hơn mức này mới tính là "thấy" (quầng nhạt thì không). */
const DAM = 128;
/** Số điểm ảnh của hình nằm trong hộp thân để người chơi coi là "đã chạm". */
const CHAM_MIN = 24;
const BUOC = 4;
const HUONG = ["P", "XP", "X", "XT", "T", "LT", "L", "LP"]; // 0, 45, 90... độ, y xuống dưới

interface Anh {
  w: number;
  h: number;
  data: Uint8Array;
}
interface Than {
  ten: string;
  r: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const docAnh = (p: string): Anh => decodePNG(readFileSync(p)) as Anh;

/** Hộp thân thấy được của khung đứng yên, theo toạ độ quái (tâm khung = 0, 0). */
function moiThan(): Than[] {
  const tim = new Map<string, Than>();
  const xet = (json: string, png: string, ten: (k: string) => string) => {
    if (!existsSync(json) || !existsSync(png)) return;
    const f = JSON.parse(readFileSync(json, "utf8")).frames as Record<string, any>;
    let anh: Anh | undefined;
    for (const m of MONSTERS) {
      const o = f[ten(m.id)];
      if (!o || tim.has(m.id)) continue;
      anh ??= docAnh(png);
      let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
      for (let y = 0; y < o.frame.h; y++)
        for (let x = 0; x < o.frame.w; x++) {
          if (anh.data[((o.frame.y + y) * anh.w + o.frame.x + x) * 4 + 3]! < DAM) continue;
          const wx = x + o.spriteSourceSize.x - o.sourceSize.w / 2;
          const wy = y + o.spriteSourceSize.y - o.sourceSize.h / 2;
          x0 = Math.min(x0, wx);
          x1 = Math.max(x1, wx + 1);
          y0 = Math.min(y0, wy);
          y1 = Math.max(y1, wy + 1);
        }
      if (x1 > x0) tim.set(m.id, { ten: m.id, r: m.radius, x0, x1, y0, y1 });
    }
  };
  for (const d of readdirSync(resolve(PUB, "packs")).filter((n) => n.startsWith("atlas-")))
    xet(
      resolve(PUB, "packs", d, "atlas.json"),
      resolve(PUB, "packs", d, "atlas.png"),
      (k) => `mon-${k}-idle-0`,
    );
  xet(resolve(PUB, "assets/atlas.json"), resolve(PUB, "assets/atlas.png"), (k) => `mon-${k}`);
  return [...tim.values()];
}

/** Mặt nạ điểm ảnh của hình trên thế giới quanh người đánh (0, 0), kèm bảng tổng để đếm nhanh trong hộp. */
class MatNa {
  readonly n: number;
  private readonly a: Uint8Array;
  private s?: Int32Array;
  /** Hướng đánh của chiêu có hướng: phần hình SAU LƯNG (đuôi đạn lúc vừa rời tay) không ghi vào mặt nạ. */
  huong?: number;
  constructor(readonly R: number) {
    this.n = 2 * R + 1;
    this.a = new Uint8Array(this.n * this.n);
  }
  co(i: number): boolean {
    return this.a[i] === 1;
  }
  dat(x: number, y: number) {
    if (this.huong !== undefined && x * Math.cos(this.huong) + y * Math.sin(this.huong) < -8)
      return;
    const i = Math.floor(x) + this.R;
    const j = Math.floor(y) + this.R;
    if (i >= 0 && j >= 0 && i < this.n && j < this.n) this.a[j * this.n + i] = 1;
  }
  dem(x0: number, y0: number, x1: number, y1: number): number {
    const m = this.n + 1;
    if (!this.s) {
      this.s = new Int32Array(m * m);
      for (let j = 0; j < this.n; j++)
        for (let i = 0; i < this.n; i++)
          this.s[(j + 1) * m + i + 1] =
            this.a[j * this.n + i]! +
            this.s[j * m + i + 1]! +
            this.s[(j + 1) * m + i]! -
            this.s[j * m + i]!;
    }
    const k = (v: number) => Math.max(0, Math.min(this.n, Math.round(v) + this.R));
    const [a, b, c, d] = [k(x0), k(y0), k(x1), k(y1)];
    return this.s[d * m + c]! - this.s[b * m + c]! - this.s[d * m + a]! + this.s[b * m + a]!;
  }
}

/** Các điểm thế giới (nguyên, quanh neo) mà hình `hop` (cỡ khung) phủ khi xoay `rot`, tỉ lệ `sc`. */
function diem(
  info: HuSheetInfo,
  hop: Uint8Array,
  at: { ox: number; oy: number; rot: number; sc: number; flip: boolean },
): number[] {
  const { w, h } = info;
  const c = Math.cos(at.rot);
  const s = Math.sin(at.rot);
  const xa = Math.ceil(Math.hypot(w, h) * at.sc);
  const ra: number[] = [];
  for (let wy = -xa; wy <= xa; wy++)
    for (let wx = -xa; wx <= xa; wx++) {
      const dx = wx + 0.5;
      const dy = wy + 0.5;
      const lx = ((dx * c + dy * s) / at.sc) * (at.flip ? -1 : 1);
      const sx = Math.floor(lx + at.ox * w);
      const sy = Math.floor((-dx * s + dy * c) / at.sc + at.oy * h);
      if (sx >= 0 && sy >= 0 && sx < w && sy < h && hop[sy * w + sx]) ra.push(wx, wy);
    }
  return ra;
}
function inLen(mn: MatNa, ds: number[], x: number, y: number) {
  for (let i = 0; i < ds.length; i += 2) mn.dat(ds[i]! + x, ds[i + 1]! + y);
}

/** Gộp các khung [tu, den] thành một mặt nạ cỡ khung. */
function gop(anh: Anh, info: HuSheetInfo, tu: number, den: number): Uint8Array {
  const out = new Uint8Array(info.w * info.h);
  for (let k = tu; k <= den; k++)
    for (let y = 0; y < info.h; y++)
      for (let x = 0; x < info.w; x++)
        if (anh.data[(y * anh.w + k * info.w + x) * 4 + 3]! >= DAM) out[y * info.w + x] = 1;
  return out;
}

type Trung = (tx: number, ty: number, r: number) => boolean;

interface KetQua {
  /** Theo cỡ quái: số chỗ hình chạm thân, số chỗ máy chủ xét trượt, số chỗ trượt nếu xét hộp thân */
  quai: { cham: number; hut: number; hutThan: number }[];
  /** Hình lố ra ngoài vùng trúng (px): quá tầm / ngoài góc hay bề ngang */
  xa: number;
  ben: number;
  /** Chiêu đặt đất: hình dựng cao hơn mép trên của vùng (sét, rồng giáng từ trời): chiều cao, không phải tầm */
  cao: number;
}

/** Khoảng cách (px, xấp xỉ 3-4) từ mỗi điểm tới vùng trúng `v`. */
function xaVung(v: MatNa): Float32Array {
  const n = v.n;
  const d = new Float32Array(n * n);
  for (let i = 0; i < d.length; i++) d[i] = v.co(i) ? 0 : 1e6;
  const cheo = 4 / 3;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      let m = d[k]!;
      if (i > 0) m = Math.min(m, d[k - 1]! + 1);
      if (j > 0) m = Math.min(m, d[k - n]! + 1);
      if (i > 0 && j > 0) m = Math.min(m, d[k - n - 1]! + cheo);
      if (i < n - 1 && j > 0) m = Math.min(m, d[k - n + 1]! + cheo);
      d[k] = m;
    }
  for (let j = n - 1; j >= 0; j--)
    for (let i = n - 1; i >= 0; i--) {
      const k = j * n + i;
      let m = d[k]!;
      if (i < n - 1) m = Math.min(m, d[k + 1]! + 1);
      if (j < n - 1) m = Math.min(m, d[k + n]! + 1);
      if (i < n - 1 && j < n - 1) m = Math.min(m, d[k + n + 1]! + cheo);
      if (i > 0 && j < n - 1) m = Math.min(m, d[k + n - 1]! + cheo);
      d[k] = m;
    }
  return d;
}

/** Giá trị lớn thứ `CHAM_MIN` (vài điểm ảnh lẻ không tính là lố). */
const lonBo = (v: number[]) => (v.length <= CHAM_MIN ? 0 : v.sort((a, b) => b - a)[CHAM_MIN]!);

/** `xaQua(x, y)`: điểm này có xa hơn tầm của chiêu không. */
function do1(
  mn: MatNa,
  trung: Trung,
  xaQua: (x: number, y: number) => boolean,
  laCao: (x: number, y: number) => boolean = () => false,
): KetQua {
  const { R, n } = mn;
  const vung = new MatNa(R);
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++) if (trung(x + 0.5, y + 0.5, 0)) vung.dat(x, y);
  const d = xaVung(vung);
  const xa: number[] = [];
  const ben: number[] = [];
  const cao: number[] = [];
  for (let i = 0; i < n * n; i++) {
    if (!mn.co(i) || !(d[i]! > 0)) continue;
    const x = (i % n) - R + 0.5;
    const y = Math.floor(i / n) - R + 0.5;
    (laCao(x, y) ? cao : xaQua(x, y) ? xa : ben).push(d[i]!);
  }
  const L = R - 70;
  const quai = BA.map((t) => {
    const q = { cham: 0, hut: 0, hutThan: 0 };
    for (let my = -L; my <= L; my += BUOC)
      for (let mx = -L; mx <= L; mx += BUOC) {
        if (mn.dem(mx + t.x0, my + t.y0, mx + t.x1, my + t.y1) < CHAM_MIN) continue;
        q.cham++;
        if (!trung(mx, my, t.r)) q.hut++;
        if (vung.dem(mx + t.x0, my + t.y0, mx + t.x1, my + t.y1) === 0) q.hutThan++;
      }
    return q;
  });
  return { quai, xa: lonBo(xa), ben: lonBo(ben), cao: lonBo(cao) };
}

interface Dong {
  id: string;
  ten: string;
  hinh: string;
  /** Theo hướng */
  kq: KetQua[];
}

const thanAll = moiThan();
const chon = (id: string) => thanAll.find((t) => t.ten === id);
/** Ba cỡ: quái bán kính nhỏ nhất, trung vị, trùm lớn nhất. */
const xep = [...thanAll].sort((a, b) => a.r - b.r || a.y0 - b.y0);
const BA = [
  chon(process.env.QUAI_NHO ?? "") ?? xep[0]!,
  xep[Math.floor(xep.length / 2)]!,
  xep[xep.length - 1]!,
];

const man = JSON.parse(readFileSync(resolve(PUB, "assets/fx-hu/manifest.json"), "utf8"))
  .sheets as Record<string, HuSheetInfo>;

const R0 = (tam: number) => Math.ceil(tam + 160);
const gocCua = (i: number) => (i * Math.PI) / 4;

function doChieu(def: SkillDef): Dong | undefined {
  const info = man[def.id];
  if (!info || def.shape === "chain" || def.shape === "totem" || def.shape === "self")
    return undefined;
  const anh = docAnh(resolve(PUB, `assets/fx-hu/${def.id}.png`));
  const reach = def.reach ?? 0;
  const vung = def.shape === "zone" || def.shape === "trap";
  const tam =
    def.shape === "ground" || vung ? reach + def.range : def.shape === "dash" ? reach : def.range;
  const ca = gop(anh, info, 0, info.frames - 1);
  const kq = HUONG.map((_, i) => {
    const a = gocCua(i);
    const mn = new MatNa(R0(tam));
    const dat = vung || def.shape === "ground";
    if (!dat) mn.huong = a;
    let trung: Trung = (x, y, r) => shapeHits(def, 0, 0, a, x, y, r) > 0;
    if (vung) {
      const p = planHuPersist({ info, kind: def.shape, r: def.range, half: false });
      if (!p) return undefined;
      const cx = Math.cos(a) * reach;
      const cy = Math.sin(a) * reach;
      inLen(
        mn,
        diem(info, ca, { ox: p.originX, oy: p.originY, rot: 0, sc: p.scale, flip: false }),
        cx,
        cy,
      );
      trung = (x, y, r) =>
        shapeHits({ shape: "ground", reach, range: def.range }, 0, 0, a, x, y, r) > 0;
    } else if (def.shape === "bolt") {
      const n = Math.max(1, def.count ?? 1);
      const tia = Array.from({ length: n }, (_, k) =>
        n === 1 ? a : a - (def.arc ?? 0) / 2 + ((def.arc ?? 0) * k) / (n - 1),
      );
      const speed = def.speed ?? 300;
      for (const g of tia) {
        const p = planHuBolt(
          info,
          { x: 0, y: 0, angle: g, speed, ms: (tam / speed) * 1000 },
          false,
        );
        if (!p) return undefined;
        const bay = gop(anh, info, p.flyFrom, p.flyTo);
        const ds = diem(info, bay, {
          ox: p.originX,
          oy: p.originY,
          rot: p.rotation,
          sc: p.scale,
          flip: false,
        });
        for (let d = 0; d < tam + 12; d += 12) {
          const q = Math.min(d, tam);
          inLen(mn, ds, Math.cos(g) * q, Math.sin(g) * q + PBOLT_Y_OFFSET);
        }
      }
      trung = (x, y, r) =>
        tia.some(
          (g) =>
            shapeHits({ shape: "line", range: tam, width: 2 * PBOLT_RADIUS }, 0, 0, g, x, y, r) > 0,
        );
    } else {
      const p = planHuCast({
        info,
        shape: def.shape,
        x: 0,
        y: 0,
        angle: a,
        range: tam,
        reach: def.reach,
        half: false,
      });
      if (!p) return undefined;
      inLen(
        mn,
        diem(info, ca, {
          ox: p.originX,
          oy: p.originY,
          rot: p.rotation,
          sc: p.scale,
          flip: p.flipX,
        }),
        p.x,
        p.y,
      );
      if (def.shape === "dash")
        // máy chủ quét 24 px hai bên đường lao (`DASH_HIT_RADIUS` ở cast.ts)
        trung = (x, y, r) =>
          shapeHits({ shape: "line", range: tam, width: 48 }, 0, 0, a, x, y, r) > 0;
    }
    // vùng đặt đất / vùng tồn tại: "quá tầm" tính từ TÂM vùng; còn lại từ người đánh
    const [ox, oy] = dat ? [Math.cos(a) * reach, Math.sin(a) * reach] : [0, 0];
    const xaNhat = dat ? def.range : tam;
    return do1(
      mn,
      trung,
      (x, y) => Math.hypot(x - ox, y - oy) > xaNhat,
      (x, y) => dat && y < oy && Math.abs(x - ox) <= def.range,
    );
  });
  const du = kq.filter((k) => k !== undefined);
  return du.length === HUONG.length
    ? { id: def.id, ten: def.name, hinh: def.shape, kq: du }
    : undefined;
}

/** Đánh thường: lưỡi trăng khuyết (`fxSlash`), nâng 8 px + `headClear`; cả đường lưỡi quét nên tính lưỡi thôi, không tính phần trong. */
function doChem(): Dong {
  const { range, arc } = SKILLS.slash;
  const kq = HUONG.map((_, i) => {
    const a = gocCua(i);
    const mn = new MatNa(R0(range));
    const p = planVetChem(a, range, arc)!;
    const nang = 8 + headClear(a);
    for (let y = -range - 1; y <= range + 1; y++)
      for (let x = -range - 1; x <= range + 1; x++)
        if (trongVetChem(p, x + 0.5, y + 0.5)) mn.dat(x, y - nang);
    return do1(
      mn,
      (x, y, r) => shapeHits({ shape: "cone", range, arc }, 0, 0, a, x, y, r) > 0,
      (x, y) => Math.hypot(x, y) > range,
    );
  });
  return { id: "slash", ten: "Đánh thường", hinh: "cone", kq };
}

/** Kiếm khí: ảnh `swordbeam` bay từ 0 tới hết tầm, tâm ảnh ở điểm bay, nâng 10 px. */
function doKiemKhi(): Dong {
  const { range, width } = SKILLS.sword;
  const atlas = JSON.parse(readFileSync(resolve(PUB, "assets/atlas.json"), "utf8")).frames;
  const f = atlas.swordbeam?.frame ?? { w: 48, h: 16 };
  const kq = HUONG.map((_, i) => {
    const a = gocCua(i);
    const mn = new MatNa(R0(range));
    for (let d = -f.w / 2; d <= range + f.w / 2; d += 0.5)
      for (let e = -f.h / 2; e <= f.h / 2; e += 0.5)
        mn.dat(Math.cos(a) * d - Math.sin(a) * e, Math.sin(a) * d + Math.cos(a) * e - 10);
    return do1(
      mn,
      (x, y, r) => shapeHits({ shape: "line", range, width }, 0, 0, a, x, y, r) > 0,
      (x, y) => Math.hypot(x, y) > range,
    );
  });
  return { id: "sword", ten: `Kiếm khí (ảnh ${f.w}x${f.h})`, hinh: "line", kq };
}

const dong: Dong[] = [doChem(), doKiemKhi()];
for (const id of Object.keys(man).sort()) {
  const def = SKILL_BY_ID[id];
  const d = def && doChieu(def);
  if (d) dong.push(d);
}

const lon = (d: Dong, f: "xa" | "ben" | "cao") => Math.max(...d.kq.map((k) => k[f]));
const pct = (d: Dong, f: "hut" | "hutThan", co: number) => {
  const c = d.kq.reduce((s, k) => s + k.quai[co]!.cham, 0);
  return c ? Math.round((100 * d.kq.reduce((s, k) => s + k.quai[co]![f], 0)) / c) : 0;
};
const huong = (d: Dong, f: "xa" | "ben" | "cao") => {
  const m = lon(d, f);
  return m < 1 ? "0" : `${Math.round(m)} (${HUONG[d.kq.findIndex((k) => k[f] === m)]})`;
};
const ba = (d: Dong, f: "hut" | "hutThan") => [0, 1, 2].map((c) => pct(d, f, c)).join(" / ");
const ra: string[] = [];
ra.push(
  `Ba cỡ quái: ${BA.map((t) => `${t.ten} (bán kính ${t.r}, thân ngang ${t.x0}..${t.x1}, dọc ${t.y0}..${t.y1})`).join("; ")}.`,
  "",
  "| Chiêu | Hình | Lố quá tầm (px, hướng tệ nhất) | Lố ngoài góc / bề ngang (px, hướng) | Dựng cao (px) | Hụt hiện nay, % (nhỏ / vừa / trùm) | Hụt nếu xét theo thân, % |",
  "| --- | --- | --- | --- | --- | --- | --- |",
);
const tong = (d: Dong) => Math.max(lon(d, "xa"), lon(d, "ben"));
dong.sort((a, b) => tong(b) - tong(a) || (a.id < b.id ? -1 : 1));
for (const d of dong)
  ra.push(
    `| ${d.ten} (\`${d.id}\`) | ${d.hinh} | ${huong(d, "xa")} | ${huong(d, "ben")} | ${Math.round(lon(d, "cao"))} | ${ba(d, "hut")} | ${ba(d, "hutThan")} |`,
  );
const md = ra.join("\n") + "\n";
const i = process.argv.indexOf("--md");
if (i > 0 && process.argv[i + 1]) writeFileSync(process.argv[i + 1]!, md);
else console.log(md);
const lech = thanAll.map((t) => ({
  ...t,
  tren: -t.y0 - t.r,
  duoi: t.y1 - t.r,
  ngang: Math.max(-t.x0, t.x1) - t.r,
}));
const tv = (v: number[]) => v.sort((a, b) => a - b)[Math.floor(v.length / 2)];
console.error(
  `${thanAll.length} quái; thân thấy được vượt vòng tròn máy chủ, trung vị / lớn nhất: lên ${tv(lech.map((l) => l.tren))} / ${Math.max(...lech.map((l) => l.tren))}, xuống ${tv(lech.map((l) => l.duoi))} / ${Math.max(...lech.map((l) => l.duoi))}, ngang ${tv(lech.map((l) => l.ngang))} / ${Math.max(...lech.map((l) => l.ngang))}`,
);
