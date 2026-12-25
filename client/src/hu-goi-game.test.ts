// Hình chiêu HU-01..93 TRONG GAME, hạ tầng (#2869 L1): `npm run hu:dong-goi -w server` sao BYTE-GIỐNG tờ đã duyệt (`docs/art/tu-lam/HU-xx/T.png`) sang `client/public/assets/fx-hu/<idChiêu>.png`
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
  docNguon,
  khoiCredits,
  lapKeHoach,
  manifestHu,
  tachChuThich,
  type HuNguon,
} from "../scripts/hieu-ung/dong-goi-hu";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DICH = path.join(ROOT, "client/public/assets/fx-hu");
const NGUON = path.join(ROOT, "docs/art/tu-lam");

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
  it("`docNguon` bỏ thẻ HU sau `HU_DA_DUYET_DEN` (còn chờ người dùng tick ở trang duyệt), giữ đủ các thẻ tới đó", () => {
    expect(HU_DA_DUYET_DEN).toBe(93);
    const that = JSON.parse(fs.readFileSync(path.join(NGUON, "manifest.json"), "utf8")) as {
      ma: Record<string, unknown>;
    };
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hu-duyet-"));
    try {
      const cuoi = `HU-${String(HU_DA_DUYET_DEN).padStart(2, "0")}`;
      // thẻ "chưa tick": bản sao của thẻ cuối nhưng mã vượt `HU_DA_DUYET_DEN` (không có trong mã vẽ nên không bị kiểm cỡ)
      const gia = { [cuoi]: that.ma[cuoi], "HU-94": that.ma[cuoi], "HU-128": that.ma[cuoi] };
      fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ phien_ban: 1, ma: gia }));
      expect(docNguon(dir).map((n) => n.ma)).toEqual([cuoi]);
    } finally {
      fs.rmSync(path.join(dir, "manifest.json"), { force: true });
      fs.rmdirSync(dir);
    }
  });
  it("trang duyệt thật: mọi thẻ HU được đóng gói đều <= HU_DA_DUYET_DEN và đủ HU-01..HU_DA_DUYET_DEN", () => {
    const ma = docNguon().map((n) => Number(n.ma.slice(3)));
    expect(ma).toEqual(Array.from({ length: HU_DA_DUYET_DEN }, (_, i) => i + 1));
  });
});

describe("hình chiêu HU vào game: gói thật", () => {
  it("ánh xạ theo tên KHÔNG có lỗi: 93 tờ, mỗi tờ một chiêu học được, hệ + hình khớp `SkillDef`", () => {
    expect(kh.loi).toEqual([]);
    expect(kh.sheets).toHaveLength(93);
    expect(new Set(kh.sheets.map((s) => s.skillId)).size).toBe(93);
    const byId = new Map(LEARNABLE_SKILLS.map((s) => [s.id, s]));
    for (const s of kh.sheets) {
      const sk = byId.get(s.skillId)!;
      expect(sk, s.skillId).toBeDefined();
      expect(s.shape, s.skillId).toBe(sk.shape);
      expect(s.element, s.skillId).toBe(sk.element);
    }
  });

  it("thư mục game có ĐÚNG 93 tờ + manifest, mỗi tờ KHỚP TỪNG BYTE với bản đã duyệt", () => {
    expect(fs.readdirSync(DICH).sort()).toEqual(
      [...kh.sheets.map((s) => `${s.skillId}.png`), "manifest.json"].sort(),
    );
    for (const s of kh.sheets) {
      const a = fs.readFileSync(path.join(DICH, `${s.skillId}.png`));
      const b = fs.readFileSync(path.join(NGUON, s.ma, "T.png"));
      expect(
        a.equals(b),
        `${s.skillId} (${s.ma}) lệch bản đã duyệt: chạy \`npm run hu:dong-goi -w server\``,
      ).toBe(true);
    }
  });

  it("manifest khớp công cụ từng chữ (chạy lại không đổi) và mọi khoá là id chiêu có thật", () => {
    expect(manifest).toEqual(manifestHu(kh.sheets));
    const ids = new Set(LEARNABLE_SKILLS.map((s) => s.id));
    for (const id of Object.keys(manifest.sheets)) expect(ids.has(id), id).toBe(true);
    expect(Object.keys(manifest.sheets)).toEqual([...Object.keys(manifest.sheets)].sort());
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

  it("chiêu chưa có hình KHÔNG có tờ (giữ hạt hiện có): số còn lại = học được - 93", () => {
    const co = new Set(Object.keys(manifest.sheets));
    const thieu = LEARNABLE_SKILLS.filter((s) => !co.has(s.id));
    expect(thieu).toHaveLength(LEARNABLE_SKILLS.length - 93);
  });

  it("CREDITS.md liệt kê đủ 93 tờ + manifest trong khối tự động và khối khớp công cụ", () => {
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
