/**
 * Đo hình chiêu có KHỚP vùng trúng thật không (QUYET_DINH_M3 mục 128). Chạy từ gốc repo: `npx tsx --tsconfig server/tsconfig.json client/scripts/do-tam-chieu.ts [--chi <hình | id>,...] [--md <tệp>] [--anh <tệp.png>]` (`--anh`: chỉ vẽ ảnh chồng vùng trúng lên hiệu ứng, tám hướng).
 *
 * Với mỗi chiêu × tám hướng × ba cỡ quái: trải mọi điểm ảnh đậm của tờ hình (đặt bằng ĐÚNG `planHuCast` của client) lên thế giới, rồi rê con quái khắp quanh người đánh.
 *  - `hụt (cũ)`: trong các chỗ hình chạm thân quái (>= `CHAM_MIN` điểm ảnh của thân thấy được), tỉ lệ chỗ phép xét trước mục 128 (`cuTrung`: vòng tròn quanh toạ độ quái, gốc ở toạ độ người đánh) cho là trượt.
 *  - `hụt (chung)`: cùng phép đo với phép xét THẬT của máy chủ (`shapeHits`, `planBolt`; hộp thân theo loài, gốc `attackOrigin`).
 *  - `lố`: hình vươn ra ngoài vùng trúng của hàm chung (thân quái = một điểm) bao nhiêu px, bỏ qua `CHAM_MIN` điểm ảnh xa nhất. `xa` = quá tầm (xa người đánh hơn tầm), `bên` = trong tầm mà ngoài góc / bề ngang.
 * Hộp thân = hộp bao phần thấy được của khung đứng yên, tính từ toạ độ quái trong state (client đặt TÂM khung đúng ở toạ độ đó).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import {
  attackOrigin,
  bodyInBeam,
  bodyInCircle,
  bodyInSector,
  monsterBody,
  type HitBody,
  MONSTERS,
  SKILLS,
  SKILL_BY_ID,
  type SkillDef,
} from "@tien-gioi/shared";
import { decodePNG } from "./avatar/surface.mjs";
import { planHuBolt } from "../src/gfx/fx/hu-bolt";
import { planHuCast } from "../src/gfx/fx/hu-fx";
import { planHuPersist } from "../src/gfx/fx/hu-persist";
import type { HuSheetInfo } from "../src/gfx/fx/hu-store";
import { PBOLT_Y_OFFSET } from "../src/gfx/fx/pbolt-fx";
import { QI_HALF_LEN } from "../src/gfx/fx/skill-fx";
import { planVetChem, trongVetChem } from "../src/gfx/fx/vet-chem";
import { PBOLT_RADIUS, planBolt } from "../../server/src/systems/pbolt";
import { shapeHits } from "../../server/src/systems/cast";

const GOC = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PUB = resolve(GOC, "client/public");
/** Điểm ảnh đậm hơn mức này mới tính là "thấy" (quầng nhạt thì không). */
const DAM = 128;
/** Số điểm ảnh của hình đè lên thân quái để người chơi coi là "đã chạm". */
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
  /** Điểm thân thấy được (x, y xen kẽ), lấy cách 2 px mỗi chiều: mỗi điểm thay cho 4 điểm ảnh */
  px: number[];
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
      const px: number[] = [];
      let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
      for (let y = 0; y < o.frame.h; y++)
        for (let x = 0; x < o.frame.w; x++) {
          if (anh.data[((o.frame.y + y) * anh.w + o.frame.x + x) * 4 + 3]! < DAM) continue;
          const wx = x + o.spriteSourceSize.x - o.sourceSize.w / 2;
          const wy = y + o.spriteSourceSize.y - o.sourceSize.h / 2;
          if (x % 2 === 0 && y % 2 === 0) px.push(wx, wy);
          x0 = Math.min(x0, wx);
          x1 = Math.max(x1, wx + 1);
          y0 = Math.min(y0, wy);
          y1 = Math.max(y1, wy + 1);
        }
      if (x1 > x0) tim.set(m.id, { ten: m.id, r: m.radius, x0, x1, y0, y1, px });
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
  /** Hình có phủ ít nhất `CHAM_MIN` điểm ảnh của THÂN quái `t` đứng ở (mx, my) không (hộp bao loại nhanh trước). */
  cham(t: Than, mx: number, my: number): boolean {
    if (this.dem(mx + t.x0, my + t.y0, mx + t.x1, my + t.y1) < CHAM_MIN) return false;
    let k = 0;
    for (let i = 0; i < t.px.length; i += 2) {
      const x = Math.floor(mx + t.px[i]!) + this.R;
      const y = Math.floor(my + t.px[i + 1]!) + this.R;
      if (x < 0 || y < 0 || x >= this.n || y >= this.n || !this.a[y * this.n + x]) continue;
      if ((k += 4) >= CHAM_MIN) return true;
    }
    return false;
  }
  lay(x: number, y: number): boolean {
    const i = x + this.R;
    const j = y + this.R;
    return i >= 0 && j >= 0 && i < this.n && j < this.n && this.a[j * this.n + i] === 1;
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
  at: { ox: number; oy: number; rot: number; sc: number; dep?: number; flip: boolean },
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
      const sy = Math.floor((-dx * s + dy * c) / (at.sc * (at.dep ?? 1)) + at.oy * h);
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

/** Phép xét cũ của máy chủ: mục tiêu tròn bán kính `r` ở (tx, ty). */
type Trung = (tx: number, ty: number, r: number) => boolean;
/** Tâm và bán kính va chạm của mục tiêu (máy chủ còn xét vòng này); thiếu = chỉ một điểm. */
interface Tam {
  x: number;
  y: number;
  r: number;
}
/** Phép xét đang dùng ở máy chủ. */
type TrungThan = (b: HitBody, tam?: Tam) => boolean;

/** Phép xét của máy chủ TRƯỚC mục 128 (bản 584997526), chép lại để cột "cũ" không đổi theo mã máy chủ: vòng bán kính `r` ở (tx, ty), gốc ở chân người đánh. */
function cuTrung(
  def: Pick<SkillDef, "shape" | "range" | "arc" | "width" | "count" | "reach">,
  angle: number,
  tx: number,
  ty: number,
  r: number,
): boolean {
  const tia = (g: number) => {
    const doc = tx * Math.cos(g) + ty * Math.sin(g);
    const ngang = Math.abs(tx * Math.sin(g) - ty * Math.cos(g));
    return doc >= -r && doc <= def.range + r && ngang <= (def.width ?? 0) / 2 + r;
  };
  switch (def.shape) {
    case "cone": {
      const d = Math.hypot(tx, ty);
      const lech = Math.abs(
        Math.atan2(Math.sin(Math.atan2(ty, tx) - angle), Math.cos(Math.atan2(ty, tx) - angle)),
      );
      return d <= def.range + r && (d <= r || lech <= (def.arc ?? Math.PI) / 2);
    }
    case "line":
      return tia(angle);
    case "fan": {
      const n = Math.max(1, Math.floor(def.count ?? 1));
      const toa = def.arc ?? 0;
      return Array.from({ length: n }, (_, i) =>
        n === 1 ? angle : angle - toa / 2 + (toa * i) / (n - 1),
      ).some(tia);
    }
    case "ground": {
      const reach = def.reach ?? 0;
      return (
        Math.hypot(tx - Math.cos(angle) * reach, ty - Math.sin(angle) * reach) <= def.range + r
      );
    }
    default:
      return false;
  }
}

interface KetQua {
  /** Theo cỡ quái: số chỗ hình chạm thân, số chỗ máy chủ xét trượt, số chỗ trượt theo hàm chung */
  quai: { cham: number; hut: number; hutChung: number }[];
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

/** Khác `undefined` thì `do1` chỉ gom mặt nạ + phép xét của từng hướng để vẽ ảnh, không đo. */
let ghi: { mn: MatNa; chung: TrungThan }[] | undefined;

/** `xaQua(x, y)`: điểm này có xa hơn tầm của chiêu không. */
function do1(
  mn: MatNa,
  trung: Trung,
  chung: TrungThan,
  xaQua: (x: number, y: number) => boolean,
  laCao: (x: number, y: number) => boolean = () => false,
): KetQua {
  ghi?.push({ mn, chung });
  if (ghi) return { quai: [], xa: 0, ben: 0, cao: 0 };
  const { R, n } = mn;
  const vung = new MatNa(R);
  for (let y = -R; y <= R; y++)
    for (let x = -R; x <= R; x++)
      if (chung({ x0: x + 0.5, x1: x + 0.5, y0: y + 0.5, y1: y + 0.5 })) vung.dat(x, y);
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
    const q = { cham: 0, hut: 0, hutChung: 0 };
    for (let my = -L; my <= L; my += BUOC)
      for (let mx = -L; mx <= L; mx += BUOC) {
        if (!mn.cham(t, mx, my)) continue;
        q.cham++;
        if (!trung(mx, my, t.r)) q.hut++;
        if (!chung(monsterBody(t.ten, mx, my, t.r), { x: mx, y: my, r: t.r })) q.hutChung++;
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

/** `--fx <thư mục>`: đo gói hình khác gói đang dùng (vd bản U chờ duyệt, dựng bằng `dong-goi-hu.ts --ra <thư mục> --thu-u <mã>`). */
const iFx = process.argv.indexOf("--fx");
const FX = resolve(iFx > 0 ? process.argv[iFx + 1]! : resolve(PUB, "assets/fx-hu"));
const man = JSON.parse(readFileSync(resolve(FX, "manifest.json"), "utf8")).sheets as Record<
  string,
  HuSheetInfo
>;

const R0 = (tam: number) => Math.ceil(tam + 160);
const gocCua = (i: number) => (i * Math.PI) / 4;

function doChieu(def: SkillDef): Dong | undefined {
  const info = man[def.id];
  if (!info || def.shape === "chain" || def.shape === "totem" || def.shape === "self")
    return undefined;
  const anh = docAnh(resolve(FX, `${def.id}.png`));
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
    let trung: Trung = (x, y, r) => cuTrung(def, a, x, y, r);
    // hình có hướng: gốc chung với client; vùng đặt đất: đúng tâm vùng
    const goc = attackOrigin(0, 0, a);
    const luong =
      (g: number, tamTia: number, rong: number, o = goc) =>
      (b: HitBody) =>
        bodyInBeam(b, o.x, o.y, g, tamTia, rong);
    const tamX = Math.cos(a) * reach;
    const tamY = Math.sin(a) * reach;
    let chung: TrungThan = dat
      ? (b) => bodyInCircle(b, tamX, tamY, def.range)
      : def.shape === "cone"
        ? (b) => bodyInSector(b, goc.x, goc.y, a, tam, def.arc ?? Math.PI)
        : luong(a, tam, def.width ?? 0);
    // cone / line / fan / ground: gọi thẳng hàm của máy chủ; lao, đạn, vùng tồn tại có phép riêng bên dưới
    const that: TrungThan = (b, t = { x: b.x0, y: b.y0, r: 0 }) =>
      shapeHits(def, 0, 0, a, b, t.x, t.y, t.r) > 0;
    if (["cone", "line", "fan", "ground"].includes(def.shape)) chung = that;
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
      trung = (x, y, r) => cuTrung({ shape: "ground", reach, range: def.range }, a, x, y, r);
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
      // ĐÚNG phép xét của máy chủ (`planBolt`), cả vòng quanh chân lẫn hộp thân
      chung = (b, t = { x: b.x0, y: b.y0, r: 0 }) =>
        tia.some(
          (g) =>
            planBolt({
              x: 0,
              y: 0,
              angle: g,
              speed,
              range: tam,
              pierce: 0,
              bounce: 0,
              targets: [{ id: "q", ...t, body: b }],
              blocked: () => false,
            }).hits.length > 0,
        );
      trung = (x, y, r) =>
        tia.some((g) =>
          cuTrung({ shape: "line", range: tam, width: 2 * PBOLT_RADIUS }, g, x, y, r),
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
          dep: p.dep,
          flip: p.flipX,
        }),
        p.x,
        p.y,
      );
      if (def.shape === "dash") chung = luong(a, tam, 48);
      if (def.shape === "dash")
        // máy chủ quét 24 px hai bên đường lao (`DASH_HIT_RADIUS` ở cast.ts)
        trung = (x, y, r) => cuTrung({ shape: "line", range: tam, width: 48 }, a, x, y, r);
    }
    // vùng đặt đất / vùng tồn tại: "quá tầm" tính từ TÂM vùng; còn lại từ gốc đòn
    const [ox, oy] = dat
      ? [tamX, tamY]
      : def.shape === "bolt"
        ? [0, PBOLT_Y_OFFSET]
        : [goc.x, goc.y];
    const xaNhat = dat ? def.range : tam;
    return do1(
      mn,
      trung,
      chung,
      (x, y) => Math.hypot(x - ox, y - oy) > xaNhat,
      (x, y) => dat && y < oy && Math.abs(x - ox) <= def.range,
    );
  });
  const du = kq.filter((k) => k !== undefined);
  return du.length === HUONG.length
    ? { id: def.id, ten: def.name, hinh: def.shape, kq: du }
    : undefined;
}

/** Đánh thường: lưỡi trăng khuyết (`fxSlash`), gốc `attackOrigin`; cả đường lưỡi quét nên tính lưỡi thôi, không tính phần trong. */
function doChem(): Dong {
  const { range, arc } = SKILLS.slash;
  const kq = HUONG.map((_, i) => {
    const a = gocCua(i);
    const mn = new MatNa(R0(range));
    const p = planVetChem(a, range, arc)!;
    const goc = attackOrigin(0, 0, a);
    for (let y = -range - 1; y <= range + 1; y++)
      for (let x = -range - 1; x <= range + 1; x++)
        if (trongVetChem(p, x + 0.5, y + 0.5)) mn.dat(x + goc.x, y + goc.y);
    return do1(
      mn,
      (x, y, r) => cuTrung({ shape: "cone", range, arc }, a, x, y, r),
      (b) => bodyInSector(b, goc.x, goc.y, a, range, arc),
      (x, y) => Math.hypot(x - goc.x, y - goc.y) > range,
    );
  });
  return { id: "slash", ten: "Đánh thường", hinh: "cone", kq };
}

/** Kiếm khí: ảnh `swordbeam` bay từ gốc đòn, MŨI ảnh dừng ở hết tầm (`QI_HALF_LEN`). */
function doKiemKhi(): Dong {
  const { range, width } = SKILLS.sword;
  const atlas = JSON.parse(readFileSync(resolve(PUB, "assets/atlas.json"), "utf8")).frames;
  const f = atlas.swordbeam?.frame ?? { w: 48, h: 16 };
  const kq = HUONG.map((_, i) => {
    const a = gocCua(i);
    const mn = new MatNa(R0(range));
    mn.huong = a;
    const goc = attackOrigin(0, 0, a);
    for (let d = -f.w / 2; d <= range - QI_HALF_LEN + f.w / 2; d += 0.5)
      for (let e = -f.h / 2; e <= f.h / 2; e += 0.5)
        mn.dat(
          goc.x + Math.cos(a) * d - Math.sin(a) * e,
          goc.y + Math.sin(a) * d + Math.cos(a) * e,
        );
    return do1(
      mn,
      (x, y, r) => cuTrung({ shape: "line", range, width }, a, x, y, r),
      (b) => bodyInBeam(b, goc.x, goc.y, a, range, width),
      (x, y) => Math.hypot(x - goc.x, y - goc.y) > range,
    );
  });
  return { id: "sword", ten: `Kiếm khí (ảnh ${f.w}x${f.h})`, hinh: "line", kq };
}

/** Ảnh RGB -> PNG. */
function png(w: number, h: number, rgb: Uint8Array): Buffer {
  const khoi = (ten: string, d: Buffer) => {
    const b = Buffer.concat([Buffer.from(ten), d]);
    const dai = Buffer.alloc(4);
    const crc = Buffer.alloc(4);
    dai.writeUInt32BE(d.length);
    crc.writeUInt32BE(crc32(b));
    return Buffer.concat([dai, b, crc]);
  };
  const dau = Buffer.alloc(13);
  dau.writeUInt32BE(w, 0);
  dau.writeUInt32BE(h, 4);
  dau.set([8, 2, 0, 0, 0], 8);
  const tho = Buffer.alloc(h * (1 + 3 * w));
  for (let y = 0; y < h; y++)
    tho.set(rgb.subarray(3 * w * y, 3 * w * (y + 1)), y * (1 + 3 * w) + 1);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    khoi("IHDR", dau),
    khoi("IDAT", deflateSync(tho)),
    khoi("IEND", Buffer.alloc(0)),
  ]);
}

/**
 * Mỗi hàng một đòn × một cỡ quái, tám cột tám hướng. Xanh lá = vùng trúng của hàm chung; vàng = hiệu ứng (đỏ = phần nằm ngoài vùng); xám = quái đứng ở chỗ XA nhất còn trúng theo hướng đó;
 * chấm trắng = chân người đánh.
 */
function veAnh(tep: string) {
  const hang: [() => unknown, Than, number][] = [
    [doChem, BA[0]!, 1],
    [doChem, BA[1]!, 1],
    [doChem, BA[2]!, 1],
    [doKiemKhi, BA[1]!, 3],
    [() => doChieu(SKILL_BY_ID.bach_kim_trao!), BA[1]!, 2],
    [() => doChieu(SKILL_BY_ID.huyen_bang_chi!), BA[1]!, 3],
    [() => doChieu(SKILL_BY_ID.van_kiem_quy_phong!), BA[1]!, 3],
    [() => doChieu(SKILL_BY_ID.van_thach_tran!), BA[1]!, 2],
  ];
  const O = 240;
  const W = O * 8;
  const rgb = new Uint8Array(3 * W * O * hang.length).fill(38);
  hang.forEach(([lam, quai, thu], h) => {
    ghi = [];
    lam();
    ghi.forEach(({ mn, chung }, cot) => {
      const a = gocCua(cot);
      const trungO = (t: number) =>
        chung(monsterBody(quai.ten, Math.cos(a) * t, Math.sin(a) * t, quai.r));
      let xa = mn.R;
      while (xa > 0 && !trungO(xa)) xa--;
      const than = new Set<string>();
      for (let i = 0; i < quai.px.length; i += 2) {
        const x = Math.floor((quai.px[i]! + Math.cos(a) * xa) / thu);
        const y = Math.floor((quai.px[i + 1]! + Math.sin(a) * xa) / thu);
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) than.add(`${x + u!},${y + v!}`); // prettier-ignore
      }
      for (let j = 1; j < O; j++)
        for (let i = 1; i < O; i++) {
          const ox = i - O / 2;
          const oy = j - O / 2;
          const x = ox * thu;
          const y = oy * thu;
          const trong = chung({ x0: x + 0.5, x1: x + 0.5, y0: y + 0.5, y1: y + 0.5 });
          const hinh = mn.lay(x, y);
          let m = trong ? [46, 104, 62] : [38, 42, 48];
          if (than.has(`${ox},${oy}`)) m = trong ? [150, 178, 158] : [140, 146, 158];
          if (hinh) m = trong ? [242, 206, 92] : [226, 84, 70];
          if (Math.abs(ox) <= 1 && Math.abs(oy) <= 1) m = [255, 255, 255];
          rgb.set(m, 3 * ((h * O + j) * W + cot * O + i));
        }
    });
  });
  ghi = undefined;
  writeFileSync(tep, png(W, O * hang.length, rgb));
}

const iAnh = process.argv.indexOf("--anh");
if (iAnh > 0 && process.argv[iAnh + 1]) {
  veAnh(process.argv[iAnh + 1]!);
  process.exit(0);
}

// `--chi <hình hoặc id chiêu, cách nhau dấu phẩy>`: chỉ đo phần đó (vd `--chi fan,line` hoặc `--chi slash,sword`)
const iChi = process.argv.indexOf("--chi");
const chi = iChi > 0 ? new Set((process.argv[iChi + 1] ?? "").split(",")) : undefined;
const dong: Dong[] = [];
if (!chi || chi.has("slash")) dong.push(doChem());
if (!chi || chi.has("sword")) dong.push(doKiemKhi());
for (const id of Object.keys(man).sort()) {
  if (chi && !chi.has(id) && !chi.has(man[id]!.shape)) continue;
  const def = SKILL_BY_ID[id];
  const d = def && doChieu(def);
  if (d) dong.push(d);
}

const lon = (d: Dong, f: "xa" | "ben" | "cao") => Math.max(...d.kq.map((k) => k[f]));
const pct = (d: Dong, f: "hut" | "hutChung", co: number) => {
  const c = d.kq.reduce((s, k) => s + k.quai[co]!.cham, 0);
  return c ? Math.round((100 * d.kq.reduce((s, k) => s + k.quai[co]![f], 0)) / c) : 0;
};
const huong = (d: Dong, f: "xa" | "ben" | "cao") => {
  const m = lon(d, f);
  return m < 1 ? "0" : `${Math.round(m)} (${HUONG[d.kq.findIndex((k) => k[f] === m)]})`;
};
const ba = (d: Dong, f: "hut" | "hutChung") => [0, 1, 2].map((c) => pct(d, f, c)).join(" / ");
const ra: string[] = [];
ra.push(
  `Ba cỡ quái: ${BA.map((t) => `${t.ten} (bán kính ${t.r}, thân ngang ${t.x0}..${t.x1}, dọc ${t.y0}..${t.y1})`).join("; ")}.`,
  "",
  "| Chiêu | Hình | Lố quá tầm (px, hướng tệ nhất) | Lố ngoài góc / bề ngang (px, hướng) | Dựng cao (px) | Hụt (cũ), % (nhỏ / vừa / trùm) | Hụt (nay), % |",
  "| --- | --- | --- | --- | --- | --- | --- |",
);
const tong = (d: Dong) => Math.max(lon(d, "xa"), lon(d, "ben"));
dong.sort((a, b) => tong(b) - tong(a) || (a.id < b.id ? -1 : 1));
for (const d of dong)
  ra.push(
    `| ${d.ten} (\`${d.id}\`) | ${d.hinh} | ${huong(d, "xa")} | ${huong(d, "ben")} | ${Math.round(lon(d, "cao"))} | ${ba(d, "hut")} | ${ba(d, "hutChung")} |`,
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
