// Ca canh "TỜ CẢNH QUAN" tự làm (mục 84, #2141): bộ vẽ từ danh mục `docs/canh-quan/<id>.md` (`to-canh-quan.mjs`) + tờ đã ghi (`dung-to.mjs`) + tờ nối dưới
// `tileset_world.png` của gói bản đồ (`dung-tileset-world.py`: `with_canh_quan`). Khung phải ĐÚNG cỡ theo Chân x Cao của md (không đổi va chạm, neo ở gốc),
// không chồng nhau, tất định, và ảnh trong gói phải chứa ĐÚNG tờ đã ghi.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { decodePNG } from "../avatar/surface.mjs";
import { buildSceneryJson, parseCanhQuanMd } from "../canh-quan-md.mjs";
import { listCanhQuanIds } from "../dung-canh-quan.mjs";
import { DEFAULT_PACKS_DIR } from "../build-packs.mjs";
import { ANH_CAO_TOI_DA, TILESET_CAO, TO_BAN_DO, TO_CHO, TO_DIR, run, toCua } from "./dung-to.mjs";
import {
  BUOC_LUOI,
  COT_LUOI,
  DAI_TRONG,
  idCoCao,
  O_LUOI,
  TO_RONG,
  veBanDo,
  thuMucMd,
  VUNG,
  xepTo,
} from "./to-canh-quan.mjs";
import { KHAC_CANH, TUONG_THU, veCanh } from "./ve-canh.mjs";
import { CAY_PHU_GIA, KHAC_CAY, veCay } from "./ve-cay.mjs";
import { KHAC_THAM } from "./ve-tham.mjs";

interface Cell {
  col: number;
  row: number;
}
interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
  ax: number;
  ay: number;
}
const IDS: string[] = listCanhQuanIds();
/** Một ô logic = 16 px hình (lớp ô và sprite cùng phóng x2); cây rộng 32 px mỗi ô chân (tán trùm sang ô bên), cao 16 px mỗi ô `Cao`. */
const O = 16;
/** Bản đồ vẽ riêng (mục 96): số dáng mỗi màu của loại `id`; bản đồ khác = 1. */
const VR = VUNG as Record<
  string,
  { HINH: Record<string, { dang: number }>; CO_CAO: { so: number } } | undefined
>;
const dangCua = (map: string, id: string) => VR[map]?.HINH[id.split(".").pop()!]?.dang ?? 1;
const variants = (v: string) => (v.includes(":") ? v.split(":")[1]!.split(",").length : 1);
const rowsOf = (id: string) =>
  parseCanhQuanMd(fs.readFileSync(path.join(thuMucMd(id), `${id}.md`), "utf8")).rows as Record<
    string,
    Record<string, string>[]
  >;

describe("tờ cảnh quan: vẽ từ danh mục md", () => {
  it("có đủ mười ba bản đồ có danh mục", () => {
    expect(IDS.length).toBeGreaterThanOrEqual(13);
    expect(IDS).toContain("lac_ha");
  });

  it.each(IDS)("%s: mỗi (loại, biến thể) của md có ĐÚNG một khung, tên khung không trùng", (id) => {
    const rows = rowsOf(id);
    const es = veBanDo(id) as { name: string; kind: string; variant: number }[];
    const want: string[] = [];
    for (const r of [...rows["Cây"]!, ...rows["Thảm thực vật"]!])
      for (let i = 0; i < variants(r["Biến thể"]!) * dangCua(id, r.id!); i++)
        want.push(`${r.id}#${i}`);
    for (let i = 0; i < (VR[id]?.CO_CAO.so ?? 0); i++) want.push(`${idCoCao(id)}#${i}`);
    for (const r of rows["Cảnh"]!)
      for (let i = 0; i < dangCua(id, r.id!); i++) want.push(`${r.id}#${i}`);
    expect(es.map((e) => `${e.kind}#${e.variant}`)).toEqual(want);
    expect(new Set(es.map((e) => e.name)).size).toBe(es.length);
    // hợp đồng với bộ dựng `scenery.json` (B, #2231): tên khung = `<id loại>#<biến thể>`
    for (const e of es) {
      expect(e.name).toBe(`${e.kind}#${e.variant}`);
      expect(e.kind).toMatch(new RegExp(`^${id}\\.(cay|tham|canh)\\.[a-z0-9_]+$`));
    }
  });

  it.each(IDS)("%s: cỡ khung theo Chân x Cao của md, neo ở giữa đáy, hình chạm đáy khung", (id) => {
    const rows = rowsOf(id);
    const by = new Map(
      (
        veBanDo(id) as {
          kind: string;
          variant: number;
          ax: number;
          ay: number;
          surf: { w: number; h: number; alpha(x: number, y: number): number };
        }[]
      ).map((e) => [`${e.kind}#${e.variant}`, e]),
    );
    for (const r of rows["Cây"]!) {
      const [w] = r["Chân"]!.split("x").map(Number);
      for (let i = 0; i < variants(r["Biến thể"]!); i++) {
        const e = by.get(`${r.id}#${i}`)!;
        expect([e.surf.w, e.surf.h], r.id).toEqual([w! * 2 * O, Number(r["Cao"]) * O]);
      }
    }
    for (const r of rows["Thảm thực vật"]!)
      expect([by.get(`${r.id}#0`)!.surf.w, by.get(`${r.id}#0`)!.surf.h], r.id).toEqual([O, O]);
    for (const e of by.values()) {
      expect([e.ax, e.ay]).toEqual([e.surf.w / 2, e.surf.h]);
      // không khung nào rỗng; CÂY (vật chặn, sprite neo gốc) phải đứng trên đất: có điểm đặc ở hai hàng đáy (thảm / cảnh thấp là ô nền, không buộc chạm đáy)
      let dac = 0;
      let chan = 0;
      for (let x = 0; x < e.surf.w; x++)
        for (let y = 0; y < e.surf.h; y++)
          if (e.surf.alpha(x, y) === 255) {
            dac++;
            if (y >= e.surf.h - 2) chan++;
          }
      expect(dac, `${id} ${e.kind}#${e.variant}: khung rỗng`).toBeGreaterThan(8);
      if (e.kind.split(".")[1] === "cay")
        expect(chan, `${id} ${e.kind}#${e.variant}: cây không chạm đáy khung`).toBeGreaterThan(0);
    }
  });

  it.each(IDS)(
    "%s: xếp tờ rộng 396, khung nằm trong tờ, cách nhau >= 2 px, ảnh sau khi nối <= 1008, không khung nào vắt qua ranh giới dải",
    (id) => {
      const { sheet, frames, kinds, dai } = xepTo(veBanDo(id)) as {
        sheet: { w: number; h: number };
        frames: Record<string, Frame>;
        kinds: Record<string, string[]>;
        dai: { tu: number; den: number; h: number };
      };
      expect(sheet.w).toBe(TO_RONG);
      expect(dai).toEqual({ tu: sheet.h - DAI_TRONG.h, den: DAI_TRONG.y, h: DAI_TRONG.h });
      expect(TILESET_CAO + dai.tu).toBeLessThanOrEqual(ANH_CAO_TOI_DA);
      const fs_ = Object.values(frames);
      for (const f of fs_) {
        // khung trên lưới ô (16 x 16) sát mép 1 px (đùn mép); khung tự do cách mép >= 2 px
        const m = "col" in f ? 1 : 2;
        expect(f.x).toBeGreaterThanOrEqual(m);
        expect(f.y).toBeGreaterThanOrEqual(m);
        expect(f.x + f.w).toBeLessThanOrEqual(sheet.w - m);
        expect(f.y + f.h).toBeLessThanOrEqual(sheet.h - m);
        // hẳn trong phần nối dưới, hoặc hẳn trong dải (cách mép dải 2 px: phía trên là ô nền)
        expect(f.y + f.h <= dai.tu - m || f.y >= dai.tu + 2, "khung vắt qua ranh giới dải").toBe(
          true,
        );
      }
      for (let i = 0; i < fs_.length; i++)
        for (let j = i + 1; j < fs_.length; j++) {
          const a = fs_[i]!;
          const b = fs_[j]!;
          const roi =
            a.x + a.w + 2 <= b.x ||
            b.x + b.w + 2 <= a.x ||
            a.y + a.h + 2 <= b.y ||
            b.y + b.h + 2 <= a.y;
          expect(roi, `${id}: hai khung sát / chồng nhau`).toBe(true);
        }
      // mỗi loại có tên khung cho MỌI biến thể, tên nào cũng có trong bảng khung
      for (const names of Object.values(kinds)) {
        expect(names.length).toBeGreaterThan(0);
        for (const n of names) expect(frames[n]).toBeDefined();
      }
    },
  );

  // bản đồ vẽ riêng (`VUNG`): thiếu hình là `veBanDo` ném lỗi, nên loài mới ở đó không cần dòng trong KHAC_CAY
  it("mọi cây dáng `khac` (loài riêng của vùng) có HÌNH RIÊNG, không rơi về dáng cây thường; không hình riêng nào mồ côi", () => {
    const can: string[] = [];
    for (const id of IDS)
      for (const r of rowsOf(id)["Cây"]!)
        if (r["Dáng"] === "khac" && !(VR[id] && !(r.id!.split(".").pop()! in KHAC_CAY)))
          can.push(r.id!.split(".").pop()!);
    expect(can.length).toBeGreaterThanOrEqual(7);
    const co = Object.keys(KHAC_CAY as Record<string, unknown>);
    for (const slug of can)
      expect(co, `cây khac "${slug}" chưa có hình riêng ở KHAC_CAY`).toContain(slug);
    for (const slug of co)
      expect(can, `KHAC_CAY.${slug} không còn dòng md nào dùng`).toContain(slug);
  });

  it.each([
    ["Thảm thực vật", "Loại", KHAC_THAM as Record<string, unknown>, 17],
    ["Cảnh", "Loại", KHAC_CANH as Record<string, unknown>, 3],
  ] as const)(
    "mọi dòng %s loại `khac` có HÌNH RIÊNG theo slug, không hình riêng nào mồ côi",
    (bang, cot, table, min) => {
      const can: string[] = [];
      for (const id of IDS)
        for (const r of rowsOf(id)[bang]!) if (r[cot] === "khac") can.push(r.id!.split(".").pop()!);
      expect(can.length).toBeGreaterThanOrEqual(min);
      const co = Object.keys(table);
      // loài của bản đồ vẽ riêng (mục 96) có hình ở `vung/`, không cần hình ở bộ vẽ chung
      const rieng = new Set(Object.values(VR).flatMap((v) => Object.keys(v!.HINH)));
      for (const slug of can)
        if (!rieng.has(slug))
          expect(co, `${bang} khac "${slug}" chưa có hình riêng`).toContain(slug);
      for (const slug of co)
        expect(can, `hình riêng "${slug}" không còn dòng md nào dùng`).toContain(slug);
    },
  );

  it("tượng THÚ (gấu, hổ, vượn) mỗi con một hình riêng, khác tượng người ngồi; không hình nào mồ côi", () => {
    const co = Object.keys(TUONG_THU as Record<string, unknown>);
    const can: string[] = [];
    for (const id of IDS)
      for (const r of rowsOf(id)["Cảnh"]!)
        if (r["Loại"] === "tuong") can.push(r.id!.split(".").pop()!);
    for (const slug of co)
      expect(can, `TUONG_THU.${slug} không còn dòng md nào dùng`).toContain(slug);
    // cùng màu, cùng hạt giống: chỉ slug khác nhau
    const hinh = (slug: string) => {
      const s = veCanh({ loai: "tuong", id: `x.canh.${slug}`, seed: "mot" }) as {
        data: Uint8Array;
      };
      return Buffer.from(s.data).toString("base64");
    };
    expect(co.length).toBeGreaterThanOrEqual(3);
    expect(new Set([...co, "tuong_nguoi"].map(hinh)).size).toBe(co.length + 1);
  });

  it("phủ giá: chỉ cây U Hùng Lĩnh (trừ linh mộc), đổi MÀU mặt trên mà không đổi dáng", () => {
    let n = 0;
    for (const id of IDS)
      for (const r of rowsOf(id)["Cây"]!) {
        const phu = (CAY_PHU_GIA as RegExp).test(r.id!);
        expect(phu, r.id).toBe(id === "u_hung_linh" && r["Dáng"] !== "linh_moc");
        if (!phu) continue;
        n++;
        const [w] = r["Chân"]!.split("x").map(Number);
        const ve = (ban: string) =>
          veCay({
            dang: r["Dáng"],
            id: r.id!.replace("u_hung_linh", ban),
            w,
            h: Number(r["Cao"]),
            leaf: 0x4f8a4a,
            seed: r.id,
          }) as { data: Uint8Array };
        const a = ve("u_hung_linh").data;
        const b = ve("khong_gia").data;
        let lechDang = 0;
        let sangHon = 0;
        for (let i = 0; i < a.length; i += 4) {
          if (a[i + 3] !== b[i + 3]) lechDang++;
          else if (a[i + 3] && a[i]! > 200 && a[i + 2]! > a[i]! && b[i]! !== a[i]!) sangHon++;
        }
        expect(lechDang, `${r.id}: giá đổi dáng cây`).toBe(0);
        expect(sangHon, `${r.id}: không thấy giá`).toBeGreaterThan(3);
      }
    expect(n).toBeGreaterThanOrEqual(7);
  });

  it.each(IDS)(
    "%s: MỌI khung 16 x 16 nằm trên lưới ô tileset (x = 1 + 18 col, y = 1 + 18 row, 22 cột, không trùng ô), đùn mép 1 px đúng; khung lớn hơn không có col / row",
    (id) => {
      const es = veBanDo(id) as {
        name: string;
        canh: boolean;
        surf: { w: number; h: number };
      }[];
      const { sheet, frames } = xepTo(es) as {
        sheet: {
          w: number;
          h: number;
          alpha(x: number, y: number): number;
          rgb(x: number, y: number): number;
        };
        frames: Record<string, Frame & { col?: number; row?: number; cells?: Cell[] }>;
      };
      // 504 (ảnh gốc) là bội của bước lưới: hàng ô trong ảnh đã nối = 28 + row
      expect(TILESET_CAO % BUOC_LUOI).toBe(0);
      const seen = new Set<string>();
      let n = 0;
      for (const e of es) {
        const f = frames[e.name]!;
        if (e.surf.w !== O_LUOI || e.surf.h !== O_LUOI) {
          expect(f.col, `${e.name}: khung lớn không thuộc lưới`).toBeUndefined();
          expect(f.row).toBeUndefined();
          continue;
        }
        n++;
        expect(
          Number.isInteger(f.col) && Number.isInteger(f.row),
          `${e.name}: thiếu col / row`,
        ).toBe(true);
        expect(f.col!).toBeLessThan(COT_LUOI);
        expect([f.x, f.y]).toEqual([1 + BUOC_LUOI * f.col!, 1 + BUOC_LUOI * f.row!]);
        expect(seen.has(`${f.col},${f.row}`), `${e.name}: trùng ô lưới`).toBe(false);
        seen.add(`${f.col},${f.row}`);
        // viền đùn mép = điểm biên gần nhất của ô (cả bốn góc)
        for (let dy = -1; dy <= O_LUOI; dy++)
          for (let dx = -1; dx <= O_LUOI; dx++) {
            if (dx >= 0 && dx < O_LUOI && dy >= 0 && dy < O_LUOI) continue;
            const sx = f.x + Math.min(O_LUOI - 1, Math.max(0, dx));
            const sy = f.y + Math.min(O_LUOI - 1, Math.max(0, dy));
            expect(sheet.alpha(f.x + dx, f.y + dy), `${e.name} viền (${dx}, ${dy})`).toBe(
              sheet.alpha(sx, sy),
            );
            if (sheet.alpha(sx, sy)) expect(sheet.rgb(f.x + dx, f.y + dy)).toBe(sheet.rgb(sx, sy));
          }
      }
      expect(n).toBeGreaterThanOrEqual(10);
      // BẢN CẮT theo ô (yêu cầu của B ở #2253): CẢNH lớn hơn một ô mà vừa khít số nguyên ô (đá tảng 2x2 = 32 x 32...) có `cells`, mỗi ô một chỗ RIÊNG trên lưới,
      // điểm ảnh của ô thứ i == phần (i % nx, floor(i / nx)) của khung liền, đùn mép riêng từng ô; khung khác KHÔNG có `cells`.
      let nCat = 0;
      for (const e of es) {
        const f = frames[e.name]!;
        const nhieuO =
          e.canh &&
          !(e.surf.w === O_LUOI && e.surf.h === O_LUOI) &&
          e.surf.w % O_LUOI === 0 &&
          e.surf.h % O_LUOI === 0;
        if (!nhieuO) {
          expect(f.cells, `${e.name}: không phải cảnh nhiều ô`).toBeUndefined();
          continue;
        }
        nCat++;
        const nx = f.w / O_LUOI;
        expect(f.cells, `${e.name}: thiếu cells`).toHaveLength(nx * (f.h / O_LUOI));
        f.cells!.forEach((c, i) => {
          expect(Number.isInteger(c.col) && Number.isInteger(c.row) && c.col < COT_LUOI).toBe(true);
          expect(seen.has(`${c.col},${c.row}`), `${e.name} ô ${i}: trùng ô lưới`).toBe(false);
          seen.add(`${c.col},${c.row}`);
          const gx = 1 + BUOC_LUOI * c.col;
          const gy = 1 + BUOC_LUOI * c.row;
          const ox = f.x + (i % nx) * O_LUOI;
          const oy = f.y + Math.floor(i / nx) * O_LUOI;
          for (let dy = -1; dy <= O_LUOI; dy++)
            for (let dx = -1; dx <= O_LUOI; dx++) {
              const sx = ox + Math.min(O_LUOI - 1, Math.max(0, dx));
              const sy = oy + Math.min(O_LUOI - 1, Math.max(0, dy));
              expect(sheet.alpha(gx + dx, gy + dy), `${e.name} ô ${i} (${dx}, ${dy})`).toBe(
                sheet.alpha(sx, sy),
              );
              if (sheet.alpha(sx, sy)) expect(sheet.rgb(gx + dx, gy + dy)).toBe(sheet.rgb(sx, sy));
            }
        });
      }
      // bản đồ có đá tảng / cổng 2x2 cao 2 (32 x 32) thì phải có ít nhất một bản cắt
      if (es.some((e) => e.canh && e.surf.w === 32 && e.surf.h === 32))
        expect(nCat).toBeGreaterThanOrEqual(1);
    },
  );

  it.each(Object.keys(VR))(
    "%s (vẽ riêng, mục 96): MỌI khung là một hình khác nhau, kể cả sau khi lật ngang; không hình riêng nào mồ côi; mọi điểm ảnh đặc hoặc trống",
    (id) => {
      const es = veBanDo(id) as {
        name: string;
        surf: { data: Uint8Array; flipX(): { data: Uint8Array } };
      }[];
      const thay = new Map<string, string>();
      for (const e of es) {
        const a = Buffer.from(e.surf.data).toString("base64");
        const b = Buffer.from(e.surf.flipX().data).toString("base64");
        expect(thay.get(a) ?? thay.get(b), `${e.name} trùng hình`).toBeUndefined();
        thay.set(a, e.name);
        for (let i = 3; i < e.surf.data.length; i += 4)
          if (e.surf.data[i] !== 0 && e.surf.data[i] !== 255)
            throw new Error(`${e.name}: điểm bán trong suốt`);
      }
      const slug = Object.values(rowsOf(id))
        .flat()
        .map((r) => r.id!.split(".").pop());
      for (const s of Object.keys(VR[id]!.HINH)) expect(slug, `hình ${s} mồ côi`).toContain(s);
    },
  );

  it.each(Object.keys(VR))(
    "%s (vẽ riêng, mục 96): các DÁNG cùng màu khác nhau về ĐƯỜNG NÉT, không phải chỉ đổi màu",
    (id) => {
      const by = new Map(
        (veBanDo(id) as { name: string; surf: { data: Uint8Array } }[]).map((e) => [
          e.name,
          e.surf.data,
        ]),
      );
      for (const r of rowsOf(id)["Cây"]!) {
        const n = dangCua(id, r.id!);
        expect(n, `${r.id}: cần ít nhất hai dáng`).toBeGreaterThanOrEqual(2);
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) {
            const a = by.get(`${r.id}#${i}`)!;
            const b = by.get(`${r.id}#${j}`)!;
            let lech = 0;
            let hop = 0;
            for (let k = 3; k < a.length; k += 4) {
              if (a[k] || b[k]) hop++;
              if (a[k] !== b[k]) lech++;
            }
            expect(lech / hop, `${r.id}: dáng ${i} và ${j} gần như một khuôn`).toBeGreaterThan(
              0.12,
            );
          }
      }
    },
  );

  it("tất định: vẽ hai lần ra cùng từng byte; biến thể của một loài cây KHÁC hình nhau", () => {
    const a = toCua("lac_ha");
    const b = toCua("lac_ha");
    expect(a.png.equals(b.png)).toBe(true);
    expect(a.json).toBe(b.json);
    const es = veBanDo("lac_ha") as { kind: string; surf: { data: Uint8Array } }[];
    const cay = es.filter((e) => e.kind.split(".")[1] === "cay");
    const seen = new Map<string, Set<string>>();
    for (const e of cay) {
      const s = seen.get(e.kind) ?? new Set();
      s.add(Buffer.from(e.surf.data).toString("base64"));
      seen.set(e.kind, s);
    }
    for (const [kind, s] of seen)
      expect(s.size, `${kind}: biến thể trùng hình`).toBe(
        cay.filter((e) => e.kind === kind).length,
      );
  });
});

describe("tờ cảnh quan đã ghi + nối vào gói bản đồ", () => {
  it("bản đồ vẽ riêng: ảnh ô của gói là PNG BẢNG MÀU (<= 256 màu) dưới 90 KB; bản đồ khác vẫn RGBA", () => {
    for (const id of TO_BAN_DO as string[]) {
      const b = fs.readFileSync(path.join(DEFAULT_PACKS_DIR, `map-${id}/tileset_world.png`));
      const bang = JSON.parse(fs.readFileSync(path.join(TO_DIR, `to-${id}.json`), "utf8")) as {
        colors?: number;
      };
      expect(b[25], `${id}: kiểu màu`).toBe(bang.colors === undefined ? 6 : 3);
      expect(b.length, id).toBeLessThan(90_000);
    }
  });

  it("đá không thành ô vuông: không khung đá nào đặc kín khung, và đá tảng 2 x 2 hở hai góc trên (#3910)", () => {
    for (const id of TO_BAN_DO as string[]) {
      const { frames } = JSON.parse(
        fs.readFileSync(path.join(TO_DIR, `to-${id}.json`), "utf8"),
      ) as {
        frames: Record<string, Frame>;
      };
      const to = decodePNG(fs.readFileSync(path.join(TO_DIR, `to-${id}.png`))) as {
        w: number;
        data: Uint8Array;
      };
      const da = Object.entries(frames).filter(([ten]) => ten.includes(".canh.da_"));
      expect(da.length, id).toBeGreaterThan(0);
      for (const [ten, f] of da) {
        const dac = (x: number, y: number) => to.data[((f.y + y) * to.w + f.x + x) * 4 + 3]! > 0;
        let so = 0;
        for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (dac(x, y)) so++;
        expect(so / (f.w * f.h), ten).toBeLessThan(0.97);
        // mảnh thấp một ô hay đứng lẻ ven đường: hở cả bốn góc, mép trái / phải không thành vạch thẳng (#3989)
        if (id === "u_hung_linh" && f.h === 16)
          for (const x of [0, f.w - 1]) {
            for (const y of [0, 15]) expect(dac(x, y), `${ten} góc ${x},${y}`).toBe(false);
            const cot = Array.from({ length: 16 }, (_, y) => dac(x, y)).filter(Boolean).length;
            expect(cot, `${ten} mép ${x}`).toBeLessThanOrEqual(12);
          }
        // tuyết chân đá thấp là vài đốm rời, không thành một vạch sáng ngang đáy (#3989)
        if (
          id === "u_hung_linh" &&
          f.h === 16 &&
          /\.(da_xam_lanh|da_phu_gia|da_dai_phu_tuyet)#/.test(ten)
        ) {
          let dai = 0;
          for (let x = 0, n = 0; x < f.w; x++) {
            const k = ((f.y + 15) * to.w + f.x + x) * 4;
            n = dac(x, 15) && to.data[k]! > 150 ? n + 1 : 0;
            dai = Math.max(dai, n);
          }
          expect(dai, `${ten} vạch tuyết đáy`).toBeLessThanOrEqual(4);
        }
        if (!ten.includes(".da_tang_lon#")) continue;
        // góc dưới có thể dính cỏ chân đá nên chỉ đòi hai góc trên
        for (const x of [0, f.w - 1]) expect(dac(x, 0), `${ten} góc ${x},0`).toBe(false);
      }
    }
  });

  it("tệp trong docs/art/tu-lam/canh-quan == bản vẽ lại (đổi bộ vẽ / md mà quên chạy dung-to.mjs thì đỏ)", () => {
    expect(run({ check: true })).toEqual([]);
  }, 30_000);

  it.each(TO_BAN_DO as string[])(
    "%s: tileset_world.png của gói = ảnh nền 396 x 504 + ĐÚNG tờ đã ghi (phần đầu ở dưới, `dai` ở dải trống); tờ chỉ có điểm đặc / trong suốt",
    (id) => {
      const to = decodePNG(fs.readFileSync(path.join(TO_DIR, `to-${id}.png`))) as {
        w: number;
        h: number;
        data: Uint8Array;
      };
      const pack = decodePNG(
        fs.readFileSync(path.join(DEFAULT_PACKS_DIR, `map-${id}/tileset_world.png`)),
      ) as { w: number; h: number; data: Uint8Array };
      const { dai } = JSON.parse(fs.readFileSync(path.join(TO_DIR, `to-${id}.json`), "utf8")) as {
        dai: { tu: number; den: number; h: number };
      };
      expect([pack.w, pack.h]).toEqual([TO_RONG, TILESET_CAO + dai.tu]);
      expect(pack.h).toBeLessThanOrEqual(ANH_CAO_TOI_DA);
      const hang = pack.w * 4;
      const duoi = Buffer.concat([
        pack.data.subarray(TILESET_CAO * hang),
        pack.data.subarray(dai.den * hang, (dai.den + dai.h) * hang),
      ]);
      let lech = 0;
      let dac = 0;
      for (let i = 0; i < to.data.length; i += 4) {
        const a = to.data[i + 3]!;
        expect(a === 0 || a === 255).toBe(true);
        if (a !== duoi[i + 3]) lech++;
        else if (a === 255) {
          dac++;
          if (
            to.data[i] !== duoi[i] ||
            to.data[i + 1] !== duoi[i + 1] ||
            to.data[i + 2] !== duoi[i + 2]
          )
            lech++;
        }
      }
      expect(
        lech,
        `${id}: phần dưới của ảnh gói lệch tờ đã ghi (chạy dung-tileset-world.py --out rồi chép vào gói)`,
      ).toBe(0);
      expect(dac).toBeGreaterThan(2000);
      // bảng khung đã ghi khớp cỡ tờ
      const j = JSON.parse(fs.readFileSync(path.join(TO_DIR, `to-${id}.json`), "utf8")) as {
        w: number;
        h: number;
        offsetY: number;
        frames: Record<string, Frame>;
      };
      expect([j.w, j.h]).toEqual([to.w, to.h]);
      // hợp đồng với B (#2231): `offsetY` = chiều cao ảnh tileset TRƯỚC khi nối tờ, nên `offsetY + dai.tu` = chiều cao ảnh trong gói
      expect(j.offsetY).toBe(TILESET_CAO);
      expect(j.offsetY + dai.tu).toBe(pack.h);
      // hợp đồng lưới với B (#2162): khung có `col` / `row` thì 16 x 16, `x = 1 + 18 col`, và `row` tính trong ảnh ĐÃ NỐI (`y + offsetY = 1 + 18 row`, nên row >= 28); khung khác KHÔNG có col / row
      let luoi = 0;
      for (const [name, f0] of Object.entries(j.frames)) {
        const f = f0 as Frame & { col?: number; row?: number };
        if (f.w === O_LUOI && f.h === O_LUOI) {
          luoi++;
          expect([f.x, f.y + j.offsetY], name).toEqual([
            1 + BUOC_LUOI * f.col!,
            1 + BUOC_LUOI * f.row!,
          ]);
          expect(f.row!).toBeGreaterThanOrEqual(TILESET_CAO / BUOC_LUOI);
          expect(f.col!).toBeLessThan(COT_LUOI);
        } else
          expect("col" in f || "row" in f, `${name}: khung tự do không được có col / row`).toBe(
            false,
          );
      }
      expect(luoi).toBeGreaterThanOrEqual(10);
      // `cells` (bản cắt theo ô của cảnh nhiều ô): `row` cũng tính trong ảnh ĐÃ NỐI, và trong ẢNH CỦA GÓI ô đó chứa đúng phần tương ứng của khung liền
      let oCat = 0;
      for (const [name, f0] of Object.entries(j.frames)) {
        const f = f0 as Frame & { cells?: Cell[] };
        if (!f.cells) continue;
        const nx = f.w / O_LUOI;
        const fy = f.y < dai.tu ? f.y + j.offsetY : f.y - dai.tu + dai.den;
        expect(f.cells, name).toHaveLength(nx * (f.h / O_LUOI));
        f.cells.forEach((c, i) => {
          oCat++;
          expect(c.row, `${name} ô ${i}`).toBeGreaterThanOrEqual(TILESET_CAO / BUOC_LUOI);
          expect(1 + BUOC_LUOI * c.row + O_LUOI).toBeLessThanOrEqual(pack.h);
          let lechO = 0;
          for (let dy = 0; dy < O_LUOI; dy++)
            for (let dx = 0; dx < O_LUOI; dx++) {
              const a = ((1 + BUOC_LUOI * c.row + dy) * pack.w + 1 + BUOC_LUOI * c.col + dx) * 4;
              const b =
                ((fy + Math.floor(i / nx) * O_LUOI + dy) * pack.w + f.x + (i % nx) * O_LUOI + dx) *
                4;
              for (let k = 0; k < 4; k++) if (pack.data[a + k] !== pack.data[b + k]) lechO++;
            }
          expect(lechO, `${id} ${name} ô ${i}: ô trên lưới lệch khung liền`).toBe(0);
        });
      }
      expect(oCat, `${id}: tờ đã nối phải có bản cắt theo ô`).toBeGreaterThanOrEqual(4);
      // mọi khung có hình (không khung nào trỏ vào vùng trống của tờ)
      for (const [name, f] of Object.entries(j.frames)) {
        let n = 0;
        for (let y = f.y; y < f.y + f.h; y++)
          for (let x = f.x; x < f.x + f.w; x++) if (to.data[(y * to.w + x) * 4 + 3] === 255) n++;
        expect(n, `${id} ${name}: khung rỗng`).toBeGreaterThan(8);
      }
    },
  );

  it("vùng chờ bản đồ: tờ đã ghi, chưa có gói, md còn ở canh-quan-cho (có gói rồi thì phải chuyển sang TO_BAN_DO)", () => {
    for (const id of TO_CHO as string[]) {
      expect(TO_BAN_DO).not.toContain(id);
      expect(fs.existsSync(path.join(TO_DIR, `to-${id}.png`)), id).toBe(true);
      expect(fs.existsSync(path.join(DEFAULT_PACKS_DIR, `map-${id}`)), `${id}: gói`).toBe(false);
      expect(path.basename(thuMucMd(id)), id).toBe("canh-quan-cho");
      const j = JSON.parse(fs.readFileSync(path.join(TO_DIR, `to-${id}.json`), "utf8")) as {
        colors: number;
        kinds: Record<string, string[]>;
      };
      // ảnh ô của gói phải lưu được bằng bảng 256 màu, chừa chỗ cho màu của nền
      expect(j.colors, id).toBeLessThan(200);
      // md + tờ dựng được `scenery.json` không lỗi, loại nào cũng có khung thật
      const md = parseCanhQuanMd(fs.readFileSync(path.join(thuMucMd(id), `${id}.md`), "utf8"));
      const canh = buildSceneryJson(id, md, j) as { frames: Record<string, unknown> };
      const tam = Object.keys(canh.frames).filter((k) => !k.startsWith(`${id}_`));
      expect(tam, `${id}: chỉ cây chung của bộ rải là hình tạm`).toEqual(["tg_tree"]);
      expect(Object.keys(canh.frames).length - 1, id).toBe(Object.values(j.kinds).flat().length);
    }
  });

  it("danh sách bản đồ có tờ KHỚP `CANH_QUAN_TU_LAM` của dung-tileset-world.py", () => {
    const py = fs.readFileSync(
      path.join(import.meta.dirname, "../art/dung-tileset-world.py"),
      "utf8",
    );
    const m = /CANH_QUAN_TU_LAM = \{([^}]*)\}/.exec(py);
    expect(m).not.toBeNull();
    expect([...m![1]!.matchAll(/"(\w+)": os\.path\.join/g)].map((x) => x[1])).toEqual(TO_BAN_DO);
    expect(py).toMatch(/ANH_CAO_TOI_DA = 1008\b/);
  });
});
