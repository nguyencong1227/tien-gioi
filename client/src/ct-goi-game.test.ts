// Gói hình chiêu trùm CT trong game (#2987, hạ tầng CT): `client/public/assets/fx-ct/` khớp TỪNG BYTE nguồn đã duyệt ở `docs/art/tu-lam/CT-xx/` và bảng `CT_RIENG`, đúng danh sách đã tick, mỗi cặp (trùm, chiêu) có thật
// ở `shared/src/bosses.ts`, CREDITS.md liệt kê đủ tệp. Sinh bằng `npm run ct:dong-goi -w client`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOSS_BY_KIND } from "@tien-gioi/shared";
// @ts-expect-error mô-đun .mjs không có tệp khai báo kiểu
import { decodePNG } from "../scripts/avatar/surface.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../${rel}`, import.meta.url));
const GAME = repo("client/public/assets/fx-ct");
type Goi = {
  CT_DA_DUYET: string[];
  CT_DUNG_U: Set<string>;
  nguonCua: (ma: string) => string;
  NGUON: string;
  CREDITS_BAT_DAU: string;
  CREDITS_KET_THUC: string;
  idCua: (ma: string) => string;
  khoiCredits: (tep: string[]) => string;
  kiemGoi: (dich?: string) => string[];
  dungGoi: () => {
    manifest: {
      sheets: Record<string, { ma: string; boss: string; chieu: string; goc?: string }>;
    };
    tep: { ten: string }[];
  };
};
const goi = () =>
  import(fileURLToPath(new URL("../scripts/ct-dong-goi.mjs", import.meta.url))) as Promise<Goi>;

/** Chiêu có vật đứng: thêm tờ vẽ cho đòn lên / xuống (#3337). */
const CO_DOC = ["ct_53", "ct_76", "ct_120"];
const TO_PHU = CO_DOC.flatMap((id) => [`${id}_len`, `${id}_xuong`]);

describe("gói CT trong game", () => {
  it("ba chiêu có vật đứng có đủ tờ lên / xuống, trỏ đúng tờ gốc; cỡ và neo là của tờ gốc quay theo hướng đòn", async () => {
    const g = await goi();
    const sheets = g.dungGoi().manifest.sheets as unknown as Record<
      string,
      { w: number; h: number; neo: number[]; frames: number; goc?: string }
    >;
    expect(Object.keys(sheets).filter((id) => sheets[id]!.goc)).toEqual(TO_PHU);
    for (const id of CO_DOC) {
      const { w, h, neo, frames } = sheets[id]!;
      const chung = { w: h, h: w, frames, goc: id };
      expect(sheets[`${id}_len`]).toMatchObject({ ...chung, neo: [neo[1], w - neo[0]!] });
      expect(sheets[`${id}_xuong`]).toMatchObject({ ...chung, neo: [h - neo[1]!, neo[0]] });
    }
  });

  it("khớp nguồn từng byte (không thừa, không thiếu tệp) và manifest khớp bảng CT_RIENG", async () => {
    const g = await goi();
    expect(g.kiemGoi()).toEqual([]);
  });

  it("đúng 142 mã đã tick (CT-01..142); bảy chiêu vẽ lại lấy bản U (mục 115.4, 144), còn lại bản T", async () => {
    const g = await goi();
    expect(g.CT_DA_DUYET).toHaveLength(142);
    expect(new Set(g.CT_DA_DUYET).size).toBe(142);
    expect([...g.CT_DUNG_U]).toEqual([
      "CT-06",
      "CT-07",
      "CT-14",
      "CT-49",
      "CT-50",
      "CT-89",
      "CT-119",
    ]);
    for (const ma of g.CT_DA_DUYET) {
      const pa = g.CT_DUNG_U.has(ma) ? "U.png" : "T.png";
      expect(g.nguonCua(ma), ma).toBe(path.join(g.NGUON, ma, pa));
      expect(fs.existsSync(path.join(GAME, `${g.idCua(ma)}.png`)), ma).toBe(true);
    }
    expect(fs.readdirSync(GAME)).toHaveLength(149); // 142 tờ + 6 tờ lên / xuống + manifest.json
  });

  it("mỗi cặp (trùm, chiêu) của gói là trùm và chiêu CÓ THẬT trong `shared/src/bosses.ts` (gói không trỏ vào chiêu không tồn tại)", async () => {
    const g = await goi();
    const thieu: string[] = [];
    for (const [id, s] of Object.entries(g.dungGoi().manifest.sheets)) {
      if (s.goc) continue; // tờ phụ lấy trùm / chiêu của tờ gốc
      const def = BOSS_BY_KIND[s.boss];
      if (!def || !def.abilities.some((a) => a.id === s.chieu))
        thieu.push(`${id} ${s.boss}/${s.chieu}`);
    }
    expect(thieu).toEqual([]);
  });

  it("MỌI chiêu của MỌI trùm đều có tờ: thêm trùm hay chiêu mới mà quên hình thì đỏ", async () => {
    const g = await goi();
    const co = new Set(
      Object.values(g.dungGoi().manifest.sheets).map((s) => `${s.boss}/${s.chieu}`),
    );
    const thieu = Object.entries(BOSS_BY_KIND).flatMap(([b, d]) =>
      d!.abilities.map((a) => `${b}/${a.id}`).filter((k) => !co.has(k)),
    );
    expect(thieu).toEqual([]);
  });

  it("PNG trong game đúng cỡ manifest (rộng = w x frames, cao = h) và khớp byte nguồn", async () => {
    const g = await goi();
    const m = JSON.parse(fs.readFileSync(path.join(GAME, "manifest.json"), "utf8"));
    for (const [id, s] of Object.entries(m.sheets) as [
      string,
      { w: number; h: number; frames: number; ma: string },
    ][]) {
      const b = fs.readFileSync(path.join(GAME, `${id}.png`));
      expect(b.readUInt32BE(16), id).toBe(s.w * s.frames);
      expect(b.readUInt32BE(20), id).toBe(s.h);
      const huong = /_(len|xuong)$/.exec(id)?.[1];
      const nguon = huong ? path.join(g.NGUON, s.ma, `T-${huong}.png`) : g.nguonCua(s.ma);
      expect(b.equals(fs.readFileSync(nguon)), id).toBe(true);
    }
  });

  it("CREDITS.md liệt kê đủ 149 tệp (142 tờ + 6 tờ lên / xuống + manifest) trong khối tự động, khớp công cụ", async () => {
    const g = await goi();
    const c = fs.readFileSync(repo("CREDITS.md"), "utf8");
    const i = c.indexOf(g.CREDITS_BAT_DAU);
    const j = c.indexOf(g.CREDITS_KET_THUC);
    expect(i).toBeGreaterThan(-1);
    expect(j).toBeGreaterThan(i);
    const ten = g.CT_DA_DUYET.map((m) => g.idCua(m)).flatMap((id) =>
      CO_DOC.includes(id) ? [id, `${id}_len`, `${id}_xuong`] : [id],
    );
    expect(c.slice(i, j + g.CREDITS_KET_THUC.length)).toBe(
      g.khoiCredits([...ten.map((id) => `${id}.png`), "manifest.json"]),
    );
  });
  it("bảng cắt khoảng trống (`cat`, #3112 của M): mọi tờ đều có; dựng lại từng khung từ các hộp ra ĐÚNG tờ gốc từng điểm; hộp không chồng / không dính nhau, mép hộp trong suốt; texture nhỏ hơn tờ nguyên", () => {
    const m = JSON.parse(fs.readFileSync(path.join(GAME, "manifest.json"), "utf8")) as {
      sheets: Record<
        string,
        { w: number; h: number; frames: number; cat?: { w: number; h: number; o: number[][] } }
      >;
    };
    let co = 0;
    for (const [id, e] of Object.entries(m.sheets)) {
      const { cat } = e;
      expect(cat, `${id}: thiếu bảng cắt`).toBeDefined();
      if (!cat) continue;
      co++;
      expect(cat.w * cat.h, id).toBeLessThan(e.w * e.frames * e.h);
      expect(cat.o).toHaveLength(e.frames);
      const a = decodePNG(fs.readFileSync(path.join(GAME, `${id}.png`))) as {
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
            const p = (y! + j) * cat.w + x! + i;
            if (o[p]) de++;
            o[p] = 1;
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
    }
    expect(co).toBe(148);
  });
});
