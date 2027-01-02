// Gói NPC nhiều khung trong game (#3114): `client/public/assets/npc-dt/` phải đúng hình ở thẻ đã duyệt, đứng khớp chỗ hình đứng của atlas, và được tính bộ nhớ theo bản đồ.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MAPS, NPC_BY_ID, npcsOfMap } from "@tien-gioi/shared";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG } from "./avatar/surface.mjs";
import {
  calculateStaticTextureMemory,
  mapOnlyBytes,
  MON_FX_MAPS_FILE,
  NPC_DT_MAPS_FILE,
} from "./check-perf-budget.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DICH, ghiGoi, kiemGoi, NGUON } from "./npc-dong-goi.mjs";

type Anh = { w: number; h: number; data: Uint8Array };
type To = {
  ma: string;
  tep: string;
  w: number;
  h: number;
  frames: number;
  neo: [number, number];
  tho: { khung: number[]; ms: number };
  nghe: { ten: string; khung: number[]; ms: number };
};
const ASSETS = path.dirname(DICH as string);
const doc = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const png = (f: string): Anh => decodePNG(fs.readFileSync(f));
const sheets: Record<string, To> = doc(path.join(DICH, "manifest.json")).sheets;
const IDS = Object.keys(sheets);
/** Cắt một ô thành chuỗi so sánh được; điểm trong suốt bỏ màu. */
const cat = (a: Anh, x0: number, y0: number, w: number, h: number) => {
  const out: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const X = x0 + x;
      const Y = y0 + y;
      const p = (Y * a.w + X) * 4;
      const trong = X < 0 || Y < 0 || X >= a.w || Y >= a.h || !a.data[p + 3];
      out.push(trong ? 0 : new DataView(a.data.buffer, a.data.byteOffset).getUint32(p));
    }
  return out.join();
};

describe("gói NPC nhiều khung", () => {
  it("khớp bản sinh từng byte; 71 người, id nào cũng là NPC có thật", () => {
    expect(kiemGoi()).toEqual([]);
    expect(IDS).toHaveLength(71);
    expect(IDS.filter((id) => !NPC_BY_ID[id])).toEqual([]);
  });

  it("phát theo manifest ra ĐÚNG từng điểm ảnh của thẻ đã duyệt; không khung trùng, không khung thừa; ms khớp thẻ", () => {
    const the = doc(path.join(NGUON, "manifest.json")).ma;
    for (const id of IDS) {
      const s = sheets[id]!;
      const goc = png(path.join(NGUON, s.ma, "T.png"));
      const to = png(path.join(DICH, s.tep));
      expect([to.w, to.h], id).toEqual([s.w * s.frames, s.h]);
      const khung = Array.from({ length: s.frames }, (_, i) => cat(to, i * s.w, 0, s.w, s.h));
      expect(new Set(khung).size, id).toBe(s.frames);
      const thuTu = [...s.tho.khung, ...s.nghe.khung];
      expect(thuTu, id).toHaveLength(16);
      expect(new Set(thuTu).size, id).toBe(s.frames);
      thuTu.forEach((k, i) =>
        expect(khung[k] === cat(goc, i * s.w, 0, s.w, s.h), `${id} khung ${i}`).toBe(true),
      );
      const dt = the[s.ma].phuong_an[0].dong_tac;
      expect([s.tho.ms, s.nghe.ten, s.nghe.ms], id).toEqual([dt[0].ms, dt[1].ten, dt[1].ms]);
    }
  });

  it("quầng sáng không bị ô xén: sáu người có quầng vượt ô 36 cột được nới đúng phần thiếu (#3924)", () => {
    const rong = {
      thu_mon: 38,
      tram_truong: 38,
      tram_truong_han: 38,
      minh_do: 38,
      nguoi_giu_den_ben: 40,
      the_an_tram_truong: 38,
    };
    for (const [id, w] of Object.entries(rong)) {
      const s = sheets[id]!;
      expect(s.w, id).toBe(w);
      const to = png(path.join(DICH, s.tep));
      const cot = Array.from({ length: s.frames }, (_, i) =>
        cat(to, i * w + 36, 0, w - 36, s.h)
          .split(",")
          .some((c) => c !== "0"),
      );
      expect(cot.includes(true), `${id}: cột nới thêm phải có hình`).toBe(true);
    }
  });

  it("đặt theo `neo` thì khung 0 của cả hai động tác trùng hình đứng trong atlas: đổi hình không nhảy", () => {
    const atlas = png(path.join(ASSETS, "atlas.png"));
    const frames = doc(path.join(ASSETS, "atlas.json")).frames;
    const them = new Set<string>();
    for (const id of IDS) {
      const s = sheets[id]!;
      const f = frames[`npc-${id}`].frame;
      const [gx, gy] = [s.neo[0] - f.w / 2, s.neo[1] - f.h / 2];
      const dung = cat(atlas, f.x, f.y, f.w, f.h).split(",");
      const to = png(path.join(DICH, s.tep));
      for (const k of [s.tho.khung[0]!, s.nghe.khung[0]!])
        cat(to, k * s.w + gx, gy, f.w, f.h)
          .split(",")
          .forEach((c, i) => {
            if (c === dung[i]) return;
            // thợ rèn: cái đe rộng hơn khung cũ nên lộ thêm một điểm ở cột ngoài cùng bên phải; điểm có sẵn thì không được đổi
            expect([dung[i], i % f.w], id).toEqual(["0", f.w - 1]);
            them.add(id);
          });
    }
    expect([...them].filter((id) => !id.startsWith("tho_ren"))).toEqual([]);
  });

  it("bảng bộ nhớ từng bản đồ (`npc-dt-maps.json`) khớp bảng NPC; `check:budget` tính theo bản đồ, bậc Thấp 0, không đếm ở phần tĩnh", () => {
    const want: Record<string, number> = {};
    for (const m of Object.values(MAPS)) {
      const b = npcsOfMap(m.id).reduce((a, n) => {
        const s = sheets[n.id];
        return a + (s ? s.w * s.frames * s.h * 4 : 0);
      }, 0);
      if (b) want[m.id] = b;
    }
    if (process.env.GHI_NPC_DT)
      fs.writeFileSync(NPC_DT_MAPS_FILE, `${JSON.stringify(want, null, 2)}\n`);
    expect(doc(NPC_DT_MAPS_FILE)).toEqual(want);
    const names = calculateStaticTextureMemory(ASSETS).items.map((i) => i.name);
    expect(names.some((n) => n.startsWith(`npc-dt${path.sep}`))).toBe(false);
    // chỉ có hai gói này trong thư mục giả: đúng tổng, bậc Thấp không tính
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), "npc-dt-"));
    try {
      fs.mkdirSync(path.join(tam, "npc-dt"));
      expect(mapOnlyBytes(tam).lac_ha).toMatchObject({
        low: 0,
        mid: want.lac_ha,
        ultra: want.lac_ha,
      });
      fs.mkdirSync(path.join(tam, "mon-fx"));
      expect(mapOnlyBytes(tam).lac_ha!.mid).toBe(want.lac_ha! + doc(MON_FX_MAPS_FILE).lac_ha.full);
    } finally {
      fs.rmSync(tam, { recursive: true, force: true });
    }
  });
});

describe("kiemGoi", () => {
  let tam: string;
  beforeAll(() => {
    tam = fs.mkdtempSync(path.join(os.tmpdir(), "npc-dt-"));
    ghiGoi(tam);
  });
  afterAll(() => fs.rmSync(tam, { recursive: true, force: true }));
  it("báo tệp thừa, thiếu, lệch", () => {
    expect(kiemGoi(tam)).toEqual([]);
    fs.writeFileSync(path.join(tam, "la.png"), "x");
    fs.rmSync(path.join(tam, "npc-14.png"));
    fs.appendFileSync(path.join(tam, "npc-03.png"), "x");
    expect(kiemGoi(tam).sort()).toEqual(
      ["lệch npc-03.png", "thiếu npc-14.png", "thừa la.png"].sort(),
    );
  });
});
