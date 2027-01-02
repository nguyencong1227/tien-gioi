// Đóng gói HÌNH CHIÊU HU đã duyệt vào game (#2869 L1, mục 102.2 + 106.1; người dùng đã tick T HU-01..128 ngày 25/12/2026; sáu mã rồng / rắn bản U ngày 27/12/2026): sao BYTE-GIỐNG tờ `docs/art/tu-lam/HU-xx/T.png` sang
// `client/public/assets/fx-hu/<idChiêu>.png` + `manifest.json` (chiêu -> mã HU, cỡ một khung, số khung, hình, hệ, NEO = chỗ người dùng đứng trong khung, `pha` của chiêu bay / lặp). Client tải LƯỜI từng tờ theo chiêu (kho LRU theo bậc đồ hoạ), KHÔNG precache.
//
// Ánh xạ HU -> chiêu theo TÊN trong chú thích ("Ưng Trảo (Kim, cone): ..." -> chiêu tên "Ưng Trảo"), rồi KIỂM CHÉO hệ và hình với `SkillDef` (tên trùng nhưng hệ / hình khác là lỗi, không đoán).
// Tên chiêu phải DUY NHẤT trong `LEARNABLE_SKILLS` và mỗi chiêu chỉ có một tờ. 35 chiêu chưa có hình KHÔNG có tờ (client giữ hạt hiện có).
//
// Chạy: `npm run hu:dong-goi -w server` (rồi `npm run check:credits`, `npm run check:budget`). Cùng đầu vào cho cùng tệp từng byte; tệp cũ không còn trong bảng bị xoá.
//   --ra <thư mục>   ghi vào thư mục khác (không đụng client/ và CREDITS.md)
//   --thu-u <n,n>    chỉ kèm --ra: lấy thêm bản U CHƯA duyệt của các mã này để đo thử (vd `--ra /tmp/x --thu-u 38,48`, rồi `do-tam-chieu.ts --fx /tmp/x`)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ELEMENT_BY_ID, LEARNABLE_SKILLS, type SkillDef } from "@tien-gioi/shared";
// @ts-expect-error mô-đun .mjs của kịch bản vẽ không có tệp khai báo kiểu
import { HU_TAT_CA } from "./hu.mjs";
// @ts-expect-error mô-đun .mjs không có tệp khai báo kiểu
import { catKhung, damKhung, nuaNgang, tamHinh } from "./cat-khung.mjs";
import { planHuCast } from "../../src/gfx/fx/hu-fx";
import { huStill } from "../../src/gfx/fx/hu-layer";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "../../..");
export const NGUON = path.join(ROOT, "docs/art/tu-lam");
export const DICH = path.join(ROOT, "client/public/assets/fx-hu");
const CREDITS = path.join(ROOT, "CREDITS.md");
export const CREDITS_BAT_DAU = "<!-- AUTO-HU-FX-LIST:START -->";
export const CREDITS_KET_THUC = "<!-- AUTO-HU-FX-LIST:END -->";

/** Khoảng khung [từ, đến] (gồm hai đầu). */
export type HuKhoang = [number, number];
/** Pha của tờ: chiêu BAY (`bay` lặp trên đường bay, `trung` khi trúng) hoặc hình LẶP (`lap`). Không có = phát một lần từ đầu tới cuối. */
export interface HuPha {
  bay?: HuKhoang;
  trung?: HuKhoang;
  lap?: HuKhoang;
}
export interface HuNguon {
  /** Mã trang duyệt, `HU-01`... */
  ma: string;
  /** Phương án đưa vào game (`T`, hoặc `U` của các chiêu `HU_DUNG_U`). */
  phuongAn: "T" | "U";
  w: number;
  h: number;
  frames: number;
  chuThich: string;
  /** Neo người dùng trong khung (mã vẽ `hieu-ung/hu*.mjs` khai); thiếu thì `lapKeHoach` báo lỗi. */
  neo?: [number, number];
  pha?: HuPha;
  /** Hình là một VẬT ĐỨNG có trên có dưới (nến, chuông, núi...): client không xoay theo hướng đánh mà dời hình về phía đó (#3332). Chỉ cho hình có hướng (`HINH_CO_HUONG`). */
  dung?: true;
}
export interface HuTo {
  skillId: string;
  ma: string;
  /** Phương án nguồn (xem `HuNguon.phuongAn`). Không ghi vào manifest. */
  phuongAn: "T" | "U";
  /** Cỡ MỘT khung (px) */
  w: number;
  h: number;
  frames: number;
  shape: string;
  element: string;
  /** Chỗ người dùng đứng trong khung (px, gốc góc trên-trái khung); hình hướng PHẢI. */
  neo: [number, number];
  pha?: HuPha;
  /** Vật đứng, xem `HuNguon.dung`. */
  dung?: true;
}
export interface HuKeHoach {
  sheets: HuTo[];
  loi: string[];
}

/** Hình chiêu mà client xoay theo hướng đánh: chỉ ở đây cờ `dung` mới có nghĩa. */
const HINH_CO_HUONG: ReadonlySet<string> = new Set(["cone", "line", "fan", "dash"]);
/** Hình được khai `dung`: thêm đạn bay, ở đó chỉ các khung TRÚNG đứng thẳng (cột sét giáng từ trời). */
const HINH_DUNG: ReadonlySet<string> = new Set([...HINH_CO_HUONG, "bolt"]);

/** Vùng đặt đất: client so bán kính thật với nửa cạnh nhỏ của khung. */
const HINH_DAT: ReadonlySet<string> = new Set(["ground", "zone", "trap"]);

/** Quầng mỗi bên được lố ra ngoài bề ngang xét trúng (A chốt ở #3461), và mức thu mạnh nhất: thu nữa thì không còn ra hình. */
export const QUANG_LO = 6;
export const DEP_MIN = 0.6;
/** Nửa bề ngang máy chủ xét của chiêu lao (`DASH_HIT_RADIUS`) và đạn (`PBOLT_RADIUS`); chép số vì mã client không nhập được mã máy chủ, `hu-goi-game.test.ts` canh hai bên khớp. */
export const LAO_BAN_KINH = 24;
export const DAN_BAN_KINH = 8;

/** Tách "Tên (Hệ, hình): mô tả" -> tên, hệ, hình; không đúng dạng thì `null`. */
export function tachChuThich(ct: string): { name: string; element: string; shape: string } | null {
  const m = /^(.+?) \(([^,()]+), ([a-z]+)\)/.exec(ct.normalize("NFC"));
  return m ? { name: m[1]!.trim(), element: m[2]!.trim(), shape: m[3]! } : null;
}

/** Bỏ dấu để so tên hệ ("Thủy" / "Thuỷ"). */
const chuan = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();

/** Lập kế hoạch: ánh xạ theo tên + kiểm chéo hệ / hình. THUẦN (không đọc tệp). `loi` rỗng mới được ghi. */
export function lapKeHoach(
  nguon: readonly HuNguon[],
  skills: readonly SkillDef[] = LEARNABLE_SKILLS,
): HuKeHoach {
  const theoTen = new Map<string, SkillDef[]>();
  for (const s of skills) theoTen.set(s.name, [...(theoTen.get(s.name) ?? []), s]);
  const sheets: HuTo[] = [];
  const loi: string[] = [];
  const daDung = new Map<string, string>();
  for (const n of nguon) {
    const t = tachChuThich(n.chuThich);
    if (!t) {
      loi.push(`${n.ma}: chú thích không đúng dạng "Tên (Hệ, hình): ..."`);
      continue;
    }
    const cands = theoTen.get(t.name) ?? [];
    if (cands.length === 0) {
      loi.push(`${n.ma}: không có chiêu học được tên "${t.name}"`);
      continue;
    }
    if (cands.length > 1) {
      loi.push(
        `${n.ma}: tên "${t.name}" trùng ${cands.length} chiêu (${cands.map((c) => c.id).join(", ")})`,
      );
      continue;
    }
    const sk = cands[0]!;
    const heSkill = ELEMENT_BY_ID[sk.element]?.name ?? String(sk.element);
    if (chuan(heSkill) !== chuan(t.element))
      loi.push(`${n.ma}: hệ chú thích "${t.element}" khác hệ chiêu ${sk.id} ("${heSkill}")`);
    if (sk.shape !== t.shape)
      loi.push(`${n.ma}: hình chú thích "${t.shape}" khác hình chiêu ${sk.id} ("${sk.shape}")`);
    const truoc = daDung.get(sk.id);
    if (truoc) {
      loi.push(`${n.ma}: chiêu ${sk.id} đã có tờ ${truoc}`);
      continue;
    }
    daDung.set(sk.id, n.ma);
    if (!/^[a-z][a-z0-9_]*$/.test(sk.id))
      loi.push(`${n.ma}: id chiêu "${sk.id}" không dùng làm tên tệp được`);
    if (!n.neo) {
      loi.push(`${n.ma}: mã vẽ không khai neo (neo người dùng trong khung)`);
      continue;
    }
    if (!(n.neo[0] >= 0 && n.neo[0] <= n.w && n.neo[1] >= 0 && n.neo[1] <= n.h))
      loi.push(`${n.ma}: neo (${n.neo.join(", ")}) nằm ngoài khung ${n.w}x${n.h}`);
    if (n.dung && !HINH_DUNG.has(sk.shape))
      loi.push(
        `${n.ma}: cờ \`dung\` không dùng cho hình "${sk.shape}" (client không xoay hình này)`,
      );
    sheets.push({
      skillId: sk.id,
      ma: n.ma,
      phuongAn: n.phuongAn,
      w: n.w,
      h: n.h,
      frames: n.frames,
      shape: sk.shape,
      element: sk.element,
      neo: n.neo,
      ...(n.pha ? { pha: n.pha } : {}),
      ...(n.dung ? { dung: true as const } : {}),
    });
  }
  sheets.sort((a, b) => (a.skillId < b.skillId ? -1 : 1));
  return { sheets, loi };
}

/** Hình phủ ít hơn chừng này lần bề rộng khung (tính từ neo) thì mới ghi `tam`: lệch vài px không đáng phóng. */
export const PHU_MIN = 0.95;

/** Giảm chuyển động hiện một khung giữa tờ (`huStill`). Khung đó nhạt hơn chừng này lần khung đậm nhất (tờ loé tắt giữa chừng) thì ghi `yen` = khung đậm nhất. */
export const YEN_MIN = 0.5;

/** Bảng cắt khoảng trống của một tờ (`cat-khung.mjs`, #3112). */
export type HuCatGhi = { w: number; h: number; o: number[][] };

/** Bảng manifest ghi ra (khoá theo id chiêu, đã sắp). `nguonDir`: chỗ đọc tờ để tính bảng cắt `cat`. */
export function manifestHu(sheets: readonly HuTo[], nguonDir: string = NGUON) {
  const catCua = (s: HuTo) =>
    catKhung(
      fs.readFileSync(path.join(nguonDir, s.ma, `${s.phuongAn}.png`)),
      s.w,
      s.h,
      s.frames,
    ) as HuCatGhi | undefined;
  /** Chỉ ghi khi khác số client tự suy từ cỡ khung (mép phải với hình xoay theo hướng đánh, nửa cạnh nhỏ với vùng đặt đất): hình vươn xa hơn, hoặc nón / toả / tia chừa lề trống phía trước nên vẽ hụt tầm. */
  const tamCua = (s: HuTo): number | undefined => {
    const dat = HINH_DAT.has(s.shape);
    if (s.dung || !(dat || HINH_CO_HUONG.has(s.shape))) return undefined;
    const tep = path.join(nguonDir, s.ma, `${s.phuongAn}.png`);
    const t = tamHinh(fs.readFileSync(tep), s.w, s.h, s.frames, s.neo, dat) as number;
    const suy = dat ? Math.min(s.w, s.h) / 2 : s.w - s.neo[0];
    const hut = s.shape !== "dash" && !dat && t < suy * PHU_MIN;
    return t > suy || hut ? t : undefined;
  };
  /** Hệ số thu bề ngang của tia, lao (chỉ chiều ngang) và đạn (cả hình lúc bay) để vừa bề ngang máy chủ xét. */
  const depCua = (s: HuTo, tam?: number): number | undefined => {
    const def = LEARNABLE_SKILLS.find((k) => k.id === s.skillId);
    const bay = s.shape === "bolt";
    if (!def || (bay ? !s.pha?.bay : s.shape !== "line" && s.shape !== "dash")) return undefined;
    const [tu, den] = bay ? s.pha!.bay! : [0, s.frames - 1];
    const png = fs.readFileSync(path.join(nguonDir, s.ma, `${s.phuongAn}.png`));
    const nua = nuaNgang(png, s.w, s.h, s.neo[1], tu, den) as number;
    const range = s.shape === "dash" ? (def.reach ?? def.range) : def.range;
    const tiLe = bay
      ? 1
      : planHuCast({ info: { ...s, tam }, shape: s.shape, x: 0, y: 0, angle: 0, range, half: false })!.scale; // prettier-ignore
    const rong = bay ? 2 * DAN_BAN_KINH : s.shape === "dash" ? 2 * LAO_BAN_KINH : (def.width ?? 0);
    const dep = Math.floor((100 * (rong / 2 + QUANG_LO)) / (nua * tiLe)) / 100;
    return dep < 1 ? Math.max(DEP_MIN, dep) : undefined;
  };
  /** Chỉ tờ phát một lần: đạn, vùng, bẫy chọn khung đứng yên trong từng pha. */
  const yenCua = (s: HuTo): number | undefined => {
    if (s.pha) return undefined;
    const png = fs.readFileSync(path.join(nguonDir, s.ma, `${s.phuongAn}.png`));
    const dam = damKhung(png, s.w, s.h, s.frames) as number[];
    const nhat = Math.max(...dam);
    return dam[huStill(s.frames)]! < nhat * YEN_MIN ? dam.indexOf(nhat) : undefined;
  };
  return {
    version: 1,
    sheets: Object.fromEntries(
      sheets.map((s) => {
        const cat = catCua(s);
        const tam = tamCua(s);
        const dep = depCua(s, tam);
        const yen = yenCua(s);
        return [
          s.skillId,
          {
            ma: s.ma,
            w: s.w,
            h: s.h,
            frames: s.frames,
            shape: s.shape,
            element: s.element,
            neo: s.neo,
            ...(s.pha ? { pha: s.pha } : {}),
            ...(s.dung ? { dung: true } : {}),
            ...(tam ? { tam } : {}),
            ...(dep ? { dep } : {}),
            ...(yen ? { yen } : {}),
            ...(cat ? { cat } : {}),
          },
        ];
      }),
    ),
  };
}

/**
 * Mã HU cuối cùng NGƯỜI DÙNG ĐÃ TICK: HU-01..93 ở mục 102.2 (25/12/2026 08:29), HU-94..128 của N (#2870, lô 1-6) ở lần tick lớn 19:12 cùng ngày (QUYET_DINH_M3 mục 106.1: "mọi mã còn chờ"), HU-129..134 ngày 02/01/2027 (mục 153).
 * Người dùng tick thêm thì nâng số này cùng PR đưa các tờ đó vào game (test `hu-goi-game.test.ts` canh số tờ).
 */
export const HU_DA_DUYET_DEN = 134;

/**
 * Mã HU người dùng KHÔNG tick hoặc RÚT LẠI: tờ không vào game, chiêu giữ hạt. Sáu mã đầu rồng / rắn (11, 59, 62, 65, 109, 127) từng nằm ở đây (mục 106.1), bản vẽ lại đã DUYỆT 27/12/2026 (mục 115.4).
 */
export const HU_RUT_LAI: ReadonlySet<number> = new Set();

/**
 * Hai mươi chiêu dùng phương án **U**: chín chiêu bỏ "nạn nhân" / tà vật vẽ sẵn (QUYET_DINH_M3 mục 108.6: 57, 63, 66, 68, 75, 78, 84, 85, 91) và sáu chiêu rồng / rắn vẽ lại
 * (mục 115.4, 27/12/2026: 11, 59, 62, 65, 109, 127), năm chiêu vẽ lại cho vừa vùng trúng (mục 132.3, 01/01/2027: 38, 48, 103, 104, 115). Pha như bản T; cỡ khung, số khung và neo
 * lấy của bản U khi bản U khai riêng (HU-38, 48, 59, 62, 109).
 */
export const HU_DUNG_U: ReadonlySet<number> = new Set([
  11, 38, 48, 57, 59, 62, 63, 65, 66, 68, 75, 78, 84, 85, 91, 103, 104, 109, 115, 127,
]);

/** Phương án (tệp `<mã>/<phương án>.png` ở trang duyệt) của mã HU `n` được đưa vào game. */
export const phuongAnHu = (n: number): "T" | "U" => (HU_DUNG_U.has(n) ? "U" : "T");

/** Mã HU (số thứ tự) có được đóng gói vào game không: tới `HU_DA_DUYET_DEN` và không bị rút lại. */
export const huDaDuyet = (n: number): boolean =>
  Number.isInteger(n) && n >= 1 && n <= HU_DA_DUYET_DEN && !HU_RUT_LAI.has(n);

/** Đọc các mục HU của `manifest.json` trang duyệt (phương án T như người dùng đã tick, riêng `HU_DUNG_U` lấy U; chỉ mã `huDaDuyet`). */
export function docNguon(dir: string = NGUON, thuU: ReadonlySet<number> = new Set()): HuNguon[] {
  const m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")) as {
    ma: Record<
      string,
      { phuong_an: { chu: string; chu_thich: string; co_goc: number[]; so_khung: number }[] }
    >;
  };
  const out: HuNguon[] = [];
  // mã xin thử mà không có trong gói (gõ sai, chưa duyệt bản nào): báo lỗi, kẻo đo nhầm bản T mà tưởng bản U
  const la = [...thuU].filter((n) => !huDaDuyet(n) || !m.ma[`HU-${String(n).padStart(2, "0")}`]);
  if (la.length > 0) throw new Error(`không có mã HU trong gói để lấy bản U: ${la.join(", ")}`);
  for (const ma of Object.keys(m.ma)
    .filter((k) => /^HU-\d+$/.test(k) && huDaDuyet(Number(k.slice(3))))
    .sort()) {
    const so = Number(ma.slice(3));
    const pa = thuU.has(so) ? "U" : phuongAnHu(so);
    // chú thích "Tên (Hệ, hình): ..." (dùng ánh xạ sang chiêu) là của bản T; bản U có chú thích riêng không theo khuôn đó, nên cỡ / số khung lấy ở bản ĐƯỢC CHỌN còn chú thích luôn lấy ở T
    const goc = m.ma[ma]!.phuong_an.find((p) => p.chu === "T");
    if (!goc) continue;
    const t = pa === "T" ? goc : m.ma[ma]!.phuong_an.find((p) => p.chu === pa);
    if (!t) throw new Error(`${ma}: thiếu phương án ${pa} ở trang duyệt`);
    type Ve = {
      w: number;
      h: number;
      so_khung: number;
      neo?: [number, number];
      pha?: HuPha;
      dung?: true;
    };
    const veT = (HU_TAT_CA as unknown as Record<string, Ve & { u?: Partial<Ve> }>)[ma];
    const code: Ve | undefined = pa === "U" && veT ? { ...veT, ...veT.u } : veT;
    if (t.so_khung !== goc.so_khung && veT?.pha && !veT.u?.pha)
      throw new Error(`${ma}: phương án ${pa} khác số khung bản T mà pha vẫn dùng chung với T`);
    // cỡ + số khung của mã vẽ PHẢI khớp tờ đã duyệt (lệch = tờ đã duyệt không còn là sản phẩm của mã này)
    if (code && (code.w !== t.co_goc[0] || code.h !== t.co_goc[1] || code.so_khung !== t.so_khung))
      throw new Error(
        `${ma}: mã vẽ khai ${code.w}x${code.h} x${code.so_khung} nhưng tờ đã duyệt là ${t.co_goc.join("x")} x${t.so_khung}`,
      );
    out.push({
      ma,
      phuongAn: pa,
      w: t.co_goc[0]!,
      h: t.co_goc[1]!,
      frames: t.so_khung,
      chuThich: goc.chu_thich,
      ...(code?.neo ? { neo: code.neo } : {}),
      ...(code?.pha ? { pha: code.pha } : {}),
      ...(code?.dung ? { dung: true as const } : {}),
    });
  }
  return out;
}

/** Khối CREDITS: danh sách tên tệp (mỗi tệp một token để `check:credits` nhận) + manifest. */
export function khoiCredits(sheets: readonly HuTo[]): string {
  return `${CREDITS_BAT_DAU}${sheets.map((s) => `\`${s.skillId}.png\``).join(", ")}, \`manifest.json\`${CREDITS_KET_THUC}`;
}

/** JSON thụt 2 ô nhưng mảng số (`neo`, khoảng khung, hộp cắt) viết trên MỘT dòng cho gọn. */
export function jsonGon(v: unknown): string {
  return JSON.stringify(v, null, 2).replace(
    /\[\s+(-?\d+(?:,\s+-?\d+)*)\s+\]/g,
    (_, so: string) => `[${so.replace(/\s+/g, " ")}]`,
  );
}

export function ghi(
  dich: string = DICH,
  nguonDir: string = NGUON,
  capNhatCredits = true,
  thuU?: ReadonlySet<number>,
): HuKeHoach {
  const kh = lapKeHoach(docNguon(nguonDir, thuU));
  if (kh.loi.length > 0) return kh;
  fs.mkdirSync(dich, { recursive: true });
  const giu = new Set<string>(["manifest.json"]);
  for (const s of kh.sheets) {
    const ten = `${s.skillId}.png`;
    giu.add(ten);
    fs.copyFileSync(path.join(nguonDir, s.ma, `${s.phuongAn}.png`), path.join(dich, ten));
  }
  for (const f of fs.readdirSync(dich)) if (!giu.has(f)) fs.rmSync(path.join(dich, f));
  fs.writeFileSync(
    path.join(dich, "manifest.json"),
    `${jsonGon(manifestHu(kh.sheets, nguonDir))}\n`,
  );
  if (capNhatCredits && fs.existsSync(CREDITS)) {
    const c = fs.readFileSync(CREDITS, "utf8");
    const i = c.indexOf(CREDITS_BAT_DAU);
    const j = c.indexOf(CREDITS_KET_THUC);
    if (i >= 0 && j > i)
      fs.writeFileSync(
        CREDITS,
        c.slice(0, i) + khoiCredits(kh.sheets) + c.slice(j + CREDITS_KET_THUC.length),
      );
  }
  return kh;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const iRa = process.argv.indexOf("--ra");
  const ra = iRa >= 0 ? path.resolve(process.argv[iRa + 1] ?? "") : null;
  const iU = process.argv.indexOf("--thu-u");
  if (iU >= 0 && (!ra || ra === DICH)) {
    console.error(
      "--thu-u chỉ dùng kèm --ra <thư mục ngoài gói game>: bản chưa duyệt không vào game",
    );
    process.exit(1);
  }
  const thuU =
    iU >= 0
      ? new Set((process.argv[iU + 1] ?? "").split(",").map((s) => Number(s.trim() || NaN)))
      : undefined;
  const kh = ghi(ra ?? DICH, NGUON, ra === null, thuU);
  if (kh.loi.length > 0) {
    console.error(`Không đóng gói được (${kh.loi.length} lỗi):\n- ${kh.loi.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`Đã đóng gói ${kh.sheets.length} tờ HU vào ${ra ?? DICH}`);
}
