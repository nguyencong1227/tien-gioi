// Hình chiêu HU TRONG GAME (HU-01..134), hạ tầng (#2869 L1): `npm run hu:dong-goi -w server` sao BYTE-GIỐNG tờ đã duyệt (`docs/art/tu-lam/HU-xx/T.png`) sang `client/public/assets/fx-hu/<idChiêu>.png`
// + `manifest.json`. Test này canh: từng byte khớp bản đã duyệt, manifest khớp công cụ, ánh xạ theo TÊN khớp `LEARNABLE_SKILLS` (hệ + hình cùng khớp), cỡ ảnh = cỡ khung x số khung,
// mọi chiêu có tờ, CREDITS liệt kê đủ; và bộ lập kế hoạch từ chối từng kiểu ánh xạ sai (tên không có / trùng, hệ hoặc hình lệch, hai tờ một chiêu, chú thích hỏng).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ELEMENT_BY_ID, LEARNABLE_SKILLS, type SkillDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  CREDITS_BAT_DAU,
  CREDITS_KET_THUC,
  HU_DA_DUYET_DEN,
  HU_DUNG_U,
  HU_RUT_LAI,
  docNguon,
  ghi,
  khoiCredits,
  lapKeHoach,
  DAN_BAN_KINH,
  DEP_MIN,
  LAO_BAN_KINH,
  manifestHu,
  phuongAnHu,
  tachChuThich,
  type HuNguon,
} from "../scripts/hieu-ung/dong-goi-hu";
// @ts-expect-error mô-đun .mjs không có tệp khai báo kiểu
import { damKhung, tamHinh } from "../scripts/hieu-ung/cat-khung.mjs";
// @ts-expect-error mô-đun .mjs không có tệp khai báo kiểu
import { decodePNG } from "../scripts/avatar/surface.mjs";
import { huStill } from "./gfx/fx/hu-layer";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DICH = path.join(ROOT, "client/public/assets/fx-hu");
const NGUON = path.join(ROOT, "docs/art/tu-lam");

/** Số tờ đóng gói: mọi mã tới `HU_DA_DUYET_DEN` trừ mã rút lại. */
const SO_TO = HU_DA_DUYET_DEN - HU_RUT_LAI.size;
const kh = lapKeHoach(docNguon());
const manifest = JSON.parse(
  fs.readFileSync(path.join(DICH, "manifest.json"), "utf8"),
) as ReturnType<typeof manifestHu>;
/** Cỡ PNG từ IHDR. */
const kichCo = (f: string) => {
  const b = fs.readFileSync(f);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

describe("hình chiêu HU vào game: chỉ tờ ĐÃ TICK", () => {
  it("`docNguon` bỏ thẻ HU sau `HU_DA_DUYET_DEN` (còn chờ người dùng tick) (không mã nào còn rút lại từ mục 115.4), giữ đủ các thẻ còn lại", () => {
    expect(HU_DA_DUYET_DEN).toBe(134);
    expect([...HU_RUT_LAI]).toEqual([]);
    const that = JSON.parse(fs.readFileSync(path.join(NGUON, "manifest.json"), "utf8")) as {
      ma: Record<string, unknown>;
    };
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hu-duyet-"));
    try {
      const cuoi = `HU-${String(HU_DA_DUYET_DEN).padStart(2, "0")}`;
      // thẻ "chưa tick": bản sao của thẻ cuối nhưng mã vượt `HU_DA_DUYET_DEN` (không bị kiểm cỡ vì bị lọc trước)
      const gia = {
        [cuoi]: that.ma[cuoi],
        "HU-135": that.ma[cuoi],
        "HU-200": that.ma[cuoi],
      };
      fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ phien_ban: 1, ma: gia }));
      expect(docNguon(dir).map((n) => n.ma)).toEqual([cuoi]);
    } finally {
      fs.rmSync(path.join(dir, "manifest.json"), { force: true });
      fs.rmdirSync(dir);
    }
  });
  it("trang duyệt thật: mọi thẻ HU được đóng gói là mã đã duyệt, đủ HU-01..HU_DA_DUYET_DEN trừ mã rút lại", () => {
    const ma = docNguon()
      .map((n) => Number(n.ma.slice(3)))
      .sort((a, b) => a - b);
    expect(ma).toEqual(
      Array.from({ length: HU_DA_DUYET_DEN }, (_, i) => i + 1).filter((n) => !HU_RUT_LAI.has(n)),
    );
  });
});

describe("hình chiêu HU: đóng gói thử bản U chưa vào game (`--thu-u`, mục 128)", () => {
  // HU-09 có bản U nhưng người dùng giữ bản T
  const CHO = [9];
  it("chỉ các mã được xin mới đổi sang U, tờ khác giữ nguyên", () => {
    for (const n of CHO) expect(HU_DUNG_U.has(n)).toBe(false);
    const thu = lapKeHoach(docNguon(NGUON, new Set(CHO)));
    expect(thu.loi).toEqual([]);
    const doi = thu.sheets.filter((s, i) => s.phuongAn !== kh.sheets[i]!.phuongAn);
    expect(doi.map((s) => Number(s.ma.slice(3)))).toEqual(CHO);
  });
  it("mã sai, mã ngoài gói hoặc mã không có bản U: báo lỗi thay vì lặng lẽ lấy bản T", () => {
    expect(() => docNguon(NGUON, new Set([48, NaN, 999]))).toThrow(/bản U: NaN, 999/);
    expect(() => docNguon(NGUON, new Set([1]))).toThrow("HU-01: thiếu phương án U");
  });
  it("bản U khác số khung mà pha vẫn lấy của bản T: báo lỗi, không đóng gói lệch pha", () => {
    const that = JSON.parse(fs.readFileSync(path.join(NGUON, "manifest.json"), "utf8"));
    // HU-07: đạn có pha, chỉ có bản T; giả một bản U thiếu một khung
    const the = that.ma["HU-07"];
    const t = the.phuong_an.find((p: { chu: string }) => p.chu === "T");
    the.phuong_an.push({ ...t, chu: "U", so_khung: t.so_khung - 1 });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hu-pha-"));
    try {
      const tep = path.join(dir, "manifest.json");
      fs.writeFileSync(tep, JSON.stringify({ phien_ban: 1, ma: { "HU-07": the } }));
      expect(() => docNguon(dir, new Set([7]))).toThrow(/khác số khung bản T mà pha/);
      expect(docNguon(dir)).toHaveLength(1);
    } finally {
      fs.rmSync(dir, { recursive: true });
    }
  });
});

describe("hình chiêu HU vào game: gói thật", () => {
  it(`ánh xạ theo tên KHÔNG có lỗi: ${SO_TO} tờ, mỗi tờ một chiêu học được, hệ + hình khớp \`SkillDef\``, () => {
    expect(kh.loi).toEqual([]);
    expect(kh.sheets).toHaveLength(SO_TO);
    expect(new Set(kh.sheets.map((s) => s.skillId)).size).toBe(SO_TO);
    const byId = new Map(LEARNABLE_SKILLS.map((s) => [s.id, s]));
    for (const s of kh.sheets) {
      const sk = byId.get(s.skillId)!;
      expect(sk, s.skillId).toBeDefined();
      expect(s.shape, s.skillId).toBe(sk.shape);
      expect(s.element, s.skillId).toBe(sk.element);
    }
  });

  it(`thư mục game có ĐÚNG ${SO_TO} tờ + manifest, mỗi tờ KHỚP TỪNG BYTE với bản đã duyệt`, () => {
    expect(fs.readdirSync(DICH).sort()).toEqual(
      [...kh.sheets.map((s) => `${s.skillId}.png`), "manifest.json"].sort(),
    );
    for (const s of kh.sheets) {
      const a = fs.readFileSync(path.join(DICH, `${s.skillId}.png`));
      const b = fs.readFileSync(path.join(NGUON, s.ma, `${s.phuongAn}.png`));
      expect(
        a.equals(b),
        `${s.skillId} (${s.ma}) lệch bản đã duyệt: chạy \`npm run hu:dong-goi -w server\``,
      ).toBe(true);
    }
  });

  it("chín chiêu bỏ 'nạn nhân' (mục 108.6) và sáu chiêu rồng / rắn (mục 115.4), năm chiêu vẽ lại cho vừa vùng trúng (mục 132.3) dùng phương án U: tờ trong game == `U.png`, KHÁC `T.png`; cỡ khung và neo theo mã vẽ của bản U", () => {
    expect([...HU_DUNG_U].sort((a, b) => a - b)).toEqual([
      11, 38, 48, 57, 59, 62, 63, 65, 66, 68, 75, 78, 84, 85, 91, 103, 104, 109, 115, 127,
    ]);
    let dem = 0;
    for (const s of kh.sheets) {
      const n = Number(s.ma.slice(3));
      expect(s.phuongAn, s.ma).toBe(HU_DUNG_U.has(n) ? "U" : "T");
      expect(phuongAnHu(n), s.ma).toBe(s.phuongAn);
      if (!HU_DUNG_U.has(n)) continue;
      dem++;
      const game = fs.readFileSync(path.join(DICH, `${s.skillId}.png`));
      const u = fs.readFileSync(path.join(NGUON, s.ma, "U.png"));
      const t = fs.readFileSync(path.join(NGUON, s.ma, "T.png"));
      expect(game.equals(u), `${s.ma} phải là U`).toBe(true);
      expect(game.equals(t), `${s.ma} không được là T`).toBe(false);
      // cỡ trong PNG == cỡ khai ở manifest (w x số khung, h); chỉ năm bản U khai cỡ khung riêng
      expect([game.readUInt32BE(16), game.readUInt32BE(20)], s.ma).toEqual([s.w * s.frames, s.h]);
      const cungCo = t.readUInt32BE(16) === s.w * s.frames && t.readUInt32BE(20) === s.h;
      expect(cungCo, s.ma).toBe(![38, 48, 59, 62, 109].includes(n));
      const rieng = { 38: [6, 18], 48: [6, 18], 59: [94, 148], 62: [6, 70], 65: [128, 54] }[n];
      if (rieng) expect(s.neo, s.ma).toEqual(rieng);
    }
    expect(dem).toBe(20);
  });

  it("năm chiêu vẽ lại (mục 132.3) vừa vùng trúng: không còn hệ số thu bề ngang `dep`", () => {
    const e = Object.values(manifest.sheets).filter((s) =>
      ["HU-38", "HU-48", "HU-103", "HU-104", "HU-115"].includes(s.ma),
    );
    expect(e).toHaveLength(5);
    for (const s of e) expect(s.dep, s.ma).toBeUndefined();
  });

  it("công cụ `ghi` (hu:dong-goi) ghi ra thư mục tạm ĐÚNG như thư mục game từng byte, kể cả hai mươi tờ U (chạy lại không đổi, không đụng CREDITS / game)", () => {
    const tmp = fs.mkdtempSync(path.join(fs.realpathSync("/dev/shm"), "tg-hu-"));
    try {
      const r = ghi(tmp, NGUON, false);
      expect(r.loi).toEqual([]);
      expect(fs.readdirSync(tmp).sort()).toEqual(fs.readdirSync(DICH).sort());
      for (const f of fs.readdirSync(DICH))
        expect(
          fs.readFileSync(path.join(tmp, f)).equals(fs.readFileSync(path.join(DICH, f))),
          f,
        ).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("manifest khớp công cụ từng chữ (chạy lại không đổi) và mọi khoá là id chiêu có thật", () => {
    expect(manifest).toEqual(manifestHu(kh.sheets));
    const ids = new Set(LEARNABLE_SKILLS.map((s) => s.id));
    for (const id of Object.keys(manifest.sheets)) expect(ids.has(id), id).toBe(true);
    expect(Object.keys(manifest.sheets)).toEqual([...Object.keys(manifest.sheets)].sort());
  });

  it("giảm chuyển động: khung đứng yên của mọi tờ phát một lần đậm ít nhất nửa khung đậm nhất; chỉ ghi `yen` khi cần", () => {
    const co: string[] = [];
    for (const [id, e] of Object.entries(manifest.sheets)) {
      if (e.pha) {
        expect(e.yen, id).toBeUndefined();
        continue;
      }
      const dam = damKhung(fs.readFileSync(path.join(DICH, `${id}.png`)), e.w, e.h, e.frames) as number[]; // prettier-ignore
      const nua = Math.max(...dam) / 2;
      expect(dam[e.yen ?? huStill(e.frames)], id).toBeGreaterThanOrEqual(nua);
      if (e.yen !== undefined) {
        expect(dam[huStill(e.frames)], id).toBeLessThan(nua);
        co.push(id);
      }
    }
    expect(co).toContain("chuong_tam_loi_bao");
  });

  it("cỡ ảnh = cỡ một khung x số khung (dải ngang), 4-10 khung (bốn mẫu đầu 4-5 khung), mọi khung <= 300 px", () => {
    for (const [id, e] of Object.entries(manifest.sheets)) {
      const { w, h } = kichCo(path.join(DICH, `${id}.png`));
      expect([w, h], id).toEqual([e.w * e.frames, e.h]);
      expect(e.frames, id).toBeGreaterThanOrEqual(4);
      expect(e.frames, id).toBeLessThanOrEqual(10);
      expect(Math.max(e.w, e.h), id).toBeLessThanOrEqual(300);
    }
  });

  it("bảng cắt khoảng trống (#3112): dựng lại từng khung từ các hộp ra ĐÚNG tờ gốc từng điểm; hộp cách nhau ít nhất 1 px, viền trong suốt", () => {
    let co = 0;
    for (const [id, e] of Object.entries(manifest.sheets)) {
      const { cat } = e as { cat?: { w: number; h: number; o: number[][] } };
      if (!cat) continue;
      co++;
      const a = decodePNG(fs.readFileSync(path.join(DICH, `${id}.png`))) as {
        w: number;
        data: Uint8Array;
      };
      const goc = new Uint32Array(new Uint8Array(a.data).buffer);
      const dung = new Uint32Array(goc.length);
      const o = new Uint8Array(cat.w * cat.h);
      let de = 0;
      let mep = 0;
      cat.o.forEach(([x, y, w, h, dx, dy], k) => {
        for (let j = 0; j < h!; j++)
          for (let i = 0; i < w!; i++) {
            const v = goc[(dy! + j) * a.w + k * e.w + dx! + i]!;
            dung[(dy! + j) * a.w + k * e.w + dx! + i] = v;
            // ô này đã thuộc hộp khác -> hai hộp chồng nhau
            const p = (y! + j) * cat.w + x! + i;
            if (o[p]) de++;
            o[p] = 1;
            // mép hộp phải trong suốt, trừ khi trùng mép khung
            if (
              v >>> 24 &&
              ((i === 0 && dx! > 0) ||
                (j === 0 && dy! > 0) ||
                (i === w! - 1 && dx! + w! < e.w) ||
                (j === h! - 1 && dy! + h! < e.h))
            )
              mep++;
          }
      });
      let lech = 0;
      for (let i = 0; i < goc.length; i++) if (goc[i]! >>> 24 && goc[i] !== dung[i]) lech++;
      expect({ id, lech, de, mep }).toEqual({ id, lech: 0, de: 0, mep: 0 });
      for (const [i, p] of cat.o.entries())
        for (const q of cat.o.slice(i + 1))
          expect(
            p[0]! + p[2]! < q[0]! ||
              q[0]! + q[2]! < p[0]! ||
              p[1]! + p[3]! < q[1]! ||
              q[1]! + q[3]! < p[1]!,
            `${id}: hai hộp dính nhau`,
          ).toBe(true);
    }
    expect(co).toBeGreaterThan(SO_TO * 0.9);
  });

  it("mỗi tờ có `neo` trong khung (từ mã vẽ) và `pha` hợp lệ; hình bay có đủ bay + trúng, hình lặp có khoảng lặp", () => {
    for (const [id, e] of Object.entries(manifest.sheets)) {
      expect(e.neo[0], id).toBeGreaterThanOrEqual(0);
      expect(e.neo[0], id).toBeLessThanOrEqual(e.w);
      expect(e.neo[1], id).toBeGreaterThanOrEqual(0);
      expect(e.neo[1], id).toBeLessThanOrEqual(e.h);
      for (const k of [e.pha?.bay, e.pha?.trung, e.pha?.lap])
        if (k) expect(k[1], id).toBeLessThan(e.frames);
      expect(Boolean(e.pha?.bay), id).toBe(Boolean(e.pha?.trung));
    }
    // năm tờ có `pha` ở bản đồ hiện có: bốn chiêu bay (bolt) + một hình lặp
    expect(Object.values(manifest.sheets).filter((e) => e.pha).length).toBeGreaterThanOrEqual(5);
  });

  it("cờ `dung` (vật đứng, client không xoay theo hướng đánh, #3332): ĐÚNG mười ba tờ có hướng và hai đạn sét (khung trúng đứng thẳng); hình không có hướng thì bộ đóng gói từ chối", () => {
    const co = Object.values(manifest.sheets).filter((e) => "dung" in e);
    expect(co.map((e) => e.ma).sort()).toEqual(
      [11, 20, 21, 34, 35, 36, 64, 69, 77, 80, 82, 84, 87, 103, 115].map((n) => `HU-${n}`).sort(),
    );
    for (const e of co) expect(e.dung, e.ma).toBe(true);
    const lap = (chuThich: string) =>
      lapKeHoach([{ ...nguon("HU-01", chuThich), dung: true as const }], SKILLS);
    const non = lap("Ưng Trảo (Kim, cone): x");
    expect(non.loi).toEqual([]);
    expect(non.sheets[0]!.dung).toBe(true);
    expect(lap("Băng Tâm (Băng, self): y").loi.join(" | ")).toContain("cờ `dung`");
  });

  it("nón, toả, tia trên tờ thật: chỗ xa nhất của hình phủ 0,95-1 lần số client chia tầm (mục 128)", () => {
    let dem = 0;
    for (const [id, e] of Object.entries(manifest.sheets)) {
      if (!["cone", "fan", "line"].includes(e.shape) || "dung" in e) continue;
      dem++;
      const xa = tamHinh(fs.readFileSync(new URL(`../public/assets/fx-hu/${id}.png`, import.meta.url)), e.w, e.h, e.frames, e.neo) as number; // prettier-ignore
      const phu = xa / (e.tam ?? e.w - e.neo[0]!);
      expect(phu, id).toBeGreaterThanOrEqual(0.95);
      expect(phu, id).toBeLessThanOrEqual(1);
    }
    expect(dem).toBeGreaterThan(55);
  });

  it("`dep` (thu bề ngang, mục 128): chỉ ở tia, lao, đạn; không thu quá `DEP_MIN`; tờ vốn đã vừa thì không ghi", () => {
    const co = Object.entries(manifest.sheets).filter(([, e]) => "dep" in e);
    expect(co.length).toBeGreaterThan(10);
    for (const [id, e] of co) {
      expect(["line", "dash", "bolt"], id).toContain(e.shape);
      expect(e.dep, id).toBeGreaterThanOrEqual(DEP_MIN);
      expect(e.dep, id).toBeLessThan(1);
    }
    expect("dep" in manifest.sheets.huyen_bang_chi!).toBe(false);
    const so = (tep: string, ten: string) =>
      Number(
        new RegExp(`const ${ten} = (\\d+)`).exec(
          fs.readFileSync(new URL(`../../server/src/systems/${tep}`, import.meta.url), "utf8"),
        )?.[1],
      );
    expect(so("pbolt.ts", "PBOLT_RADIUS")).toBe(DAN_BAN_KINH);
    expect(so("cast.ts", "DASH_HIT_RADIUS")).toBe(LAO_BAN_KINH);
  });

  it("từ chối tờ KHÔNG có neo hoặc neo ngoài khung (L2 không đoán chỗ người dùng đứng)", () => {
    const thieu = lapKeHoach(
      [{ ...nguon("HU-01", "Ưng Trảo (Kim, cone): x"), neo: undefined }],
      SKILLS,
    );
    expect(thieu.loi.join(" | ")).toContain("không khai neo");
    const ngoai = lapKeHoach(
      [{ ...nguon("HU-01", "Ưng Trảo (Kim, cone): x"), neo: [41, 20] }],
      SKILLS,
    );
    expect(ngoai.loi.join(" | ")).toContain("nằm ngoài khung");
  });

  it(`chiêu chưa có hình KHÔNG có tờ (giữ hạt hiện có): số còn lại = học được - ${SO_TO}`, () => {
    const co = new Set(Object.keys(manifest.sheets));
    const thieu = LEARNABLE_SKILLS.filter((s) => !co.has(s.id));
    expect(thieu).toHaveLength(LEARNABLE_SKILLS.length - SO_TO);
  });

  it(`CREDITS.md liệt kê đủ ${SO_TO} tờ + manifest trong khối tự động và khối khớp công cụ`, () => {
    const c = fs.readFileSync(path.join(ROOT, "CREDITS.md"), "utf8");
    const i = c.indexOf(CREDITS_BAT_DAU);
    const j = c.indexOf(CREDITS_KET_THUC);
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    expect(c.slice(i, j + CREDITS_KET_THUC.length)).toBe(khoiCredits(kh.sheets));
  });
});

const sk = (over: Partial<SkillDef> & Pick<SkillDef, "id" | "name">): SkillDef =>
  ({ element: "kim", shape: "cone", ...over }) as SkillDef;
const nguon = (ma: string, chuThich: string): HuNguon => ({
  ma,
  w: 40,
  h: 40,
  frames: 8,
  chuThich,
  neo: [2, 20],
  phuongAn: "T",
});
const SKILLS = [
  sk({ id: "ung_trao", name: "Ưng Trảo" }),
  sk({ id: "bang_tam", name: "Băng Tâm", element: "bang", shape: "self" }),
];

describe("lập kế hoạch ánh xạ HU -> chiêu: từ chối ánh xạ sai", () => {
  it("tách chú thích 'Tên (Hệ, hình): ...'; dạng khác -> null", () => {
    expect(tachChuThich("Ưng Trảo (Kim, cone): vẽ riêng")).toEqual({
      name: "Ưng Trảo",
      element: "Kim",
      shape: "cone",
    });
    for (const x of ["", "Ưng Trảo", "Ưng Trảo (Kim): thiếu hình", "(Kim, cone) không tên"])
      expect(tachChuThich(x), x).toBeNull();
  });

  it("khớp đúng thì ra tờ; hệ tên khác dấu ('Thuỷ' / 'Thủy') vẫn khớp", () => {
    const ok = lapKeHoach(
      [nguon("HU-01", "Ưng Trảo (Kim, cone): x"), nguon("HU-02", "Băng Tâm (Băng, self): y")],
      SKILLS,
    );
    expect(ok.loi).toEqual([]);
    expect(ok.sheets.map((s) => s.skillId)).toEqual(["bang_tam", "ung_trao"]);
    const thuy = [sk({ id: "t", name: "Nước", element: "thuy", shape: "line" })];
    expect(ELEMENT_BY_ID.thuy?.name).toBeTruthy();
    const dau = ELEMENT_BY_ID.thuy!.name === "Thủy" ? "Thuỷ" : "Thủy";
    expect(lapKeHoach([nguon("HU-03", `Nước (${dau}, line): z`)], thuy).loi).toEqual([]);
  });

  it("từ chối: tên không có, tên trùng, hệ lệch, hình lệch, hai tờ một chiêu, chú thích hỏng, id không dùng làm tên tệp", () => {
    const loi = (n: HuNguon[], s: SkillDef[] = SKILLS) => lapKeHoach(n, s).loi.join(" | ");
    expect(loi([nguon("HU-01", "Chiêu Lạ (Kim, cone): x")])).toContain(
      'không có chiêu học được tên "Chiêu Lạ"',
    );
    expect(
      loi(
        [nguon("HU-01", "Ưng Trảo (Kim, cone): x")],
        [...SKILLS, sk({ id: "ung_trao_2", name: "Ưng Trảo" })],
      ),
    ).toContain("trùng 2 chiêu");
    expect(loi([nguon("HU-01", "Ưng Trảo (Hỏa, cone): x")])).toContain("hệ chú thích");
    expect(loi([nguon("HU-01", "Ưng Trảo (Kim, line): x")])).toContain("hình chú thích");
    expect(
      loi([nguon("HU-01", "Ưng Trảo (Kim, cone): x"), nguon("HU-02", "Ưng Trảo (Kim, cone): y")]),
    ).toContain("đã có tờ HU-01");
    expect(loi([nguon("HU-01", "hỏng")])).toContain("không đúng dạng");
    expect(
      loi([nguon("HU-01", "Ưng Trảo (Kim, cone): x")], [sk({ id: "../x", name: "Ưng Trảo" })]),
    ).toContain("không dùng làm tên tệp");
  });
});
