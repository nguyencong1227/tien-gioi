// Tranh năm quái của Hàn Vân Lĩnh (M7.5b, #506): han_lang, phong_nha, cot_tuong, doc_tuoc, thien_han_vuong. Tranh được vẽ TRƯỚC khi loài vào `shared/` (id chưa có trong `MONSTERS` thì
// vô hại; A thêm loài + `monsterCap` sau và `atlas.test.ts` đòi mỗi loài có khung). Test này giải mã chính `atlas.png` (bộ mã hoá của `gen-assets.mjs`: PNG RGBA 8 bit, bộ lọc None)
// để kiểm tranh THẬT chứ không chỉ tên khung.
import fs from "node:fs";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { MON_ONE_SHOT } from "./gfx/anim/mon-anim";

interface Frame {
  frame: { x: number; y: number; w: number; h: number };
}
const read = (f: string) => fs.readFileSync(new URL(`../public/assets/${f}`, import.meta.url));
const atlas = JSON.parse(read("atlas.json").toString("utf-8")) as {
  frames: Record<string, Frame>;
};

/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
function decode(b: Buffer) {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    expect(raw[y * (w * 4 + 1)], "bộ lọc PNG").toBe(0);
    raw.copy(px, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  }
  return { w, h, px };
}
const sheet = decode(read("atlas.png"));

/** Điểm ảnh RGBA của một khung (w x h x 4). */
function pixelsOf(name: string): { w: number; h: number; data: Uint8Array } {
  const f = atlas.frames[name]?.frame;
  expect(f, name).toBeDefined();
  const data = new Uint8Array(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.px.subarray(src, src + f.w * 4), y * f.w * 4);
  }
  return { w: f.w, h: f.h, data };
}
const opaqueCount = (p: { data: Uint8Array }) => {
  let n = 0;
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i] >= 200) n++;
  return n;
};
const same = (a: { data: Uint8Array }, b: { data: Uint8Array }) =>
  a.data.length === b.data.length && a.data.every((v, i) => v === b.data[i]);

const HAN_VAN = ["han_lang", "phong_nha", "cot_tuong", "doc_tuoc", "thien_han_vuong"];
/** Mọi loài đã có tranh từ trước + năm loài mới. */
const OLD = [
  "tho",
  "lang",
  "ho",
  "mang",
  "suong_ho",
  "thach_quy",
  "doc_thiem",
  "hac_giao",
  "yeu_vuong",
];
const areaOf = (id: string) => {
  const f = atlas.frames[`mon-${id}-0`].frame;
  return f.w * f.h;
};

describe("tranh quái Hàn Vân Lĩnh trong atlas", () => {
  it("mỗi loài đủ khung: mon-<id>, hai khung đi, mọi khung tư thế (đánh, bị đánh, gục) cùng kích thước khung đi", () => {
    for (const id of HAN_VAN) {
      const base = atlas.frames[`mon-${id}-0`];
      expect(base, `mon-${id}-0`).toBeDefined();
      expect(atlas.frames[`mon-${id}`], `mon-${id}`).toBeDefined();
      expect(atlas.frames[`mon-${id}-1`], `mon-${id}-1`).toBeDefined();
      for (const shot of Object.values(MON_ONE_SHOT)) {
        for (const n of shot.frames) {
          const f = atlas.frames[`mon-${id}-${n}`];
          expect(f, `mon-${id}-${n}`).toBeDefined();
          expect([f.frame.w, f.frame.h], `mon-${id}-${n}`).toEqual([base.frame.w, base.frame.h]);
        }
      }
    }
  });

  it("trùm Thiên Hàn Vương lớn hơn mọi quái khác kể cả trùm cũ (đọc được là trùm ở màn hình nhỏ); bốn loài thường nhỏ hơn mọi trùm", () => {
    for (const id of [...OLD, ...HAN_VAN.filter((x) => x !== "thien_han_vuong")])
      expect(areaOf("thien_han_vuong"), `thien_han_vuong lớn hơn ${id}`).toBeGreaterThan(
        areaOf(id),
      );
    for (const small of ["han_lang", "phong_nha", "cot_tuong", "doc_tuoc"])
      for (const boss of ["mang", "hac_giao", "yeu_vuong"])
        expect(areaOf(boss), `${boss} lớn hơn ${small}`).toBeGreaterThan(areaOf(small));
  });

  it("tranh có thân thật (đủ điểm đặc), hai khung đi khác nhau (có hoạt ảnh), khung gục tan dần (ít điểm đặc hơn khung đi)", () => {
    for (const id of HAN_VAN) {
      const f0 = pixelsOf(`mon-${id}-0`);
      const f1 = pixelsOf(`mon-${id}-1`);
      expect(opaqueCount(f0), `${id} điểm đặc`).toBeGreaterThan(300);
      expect(same(f0, f1), `${id}: khung 0 và 1 khác nhau`).toBe(false);
      expect(opaqueCount(pixelsOf(`mon-${id}-die-3`)), `${id} gục xong`).toBeLessThan(
        opaqueCount(f0),
      );
    }
  });

  it("không loài nào trùng tranh với loài khác (khung đi 0): không chép nhầm hình", () => {
    const all = [...OLD, ...HAN_VAN];
    const imgs = all.map((id) => ({ id, p: pixelsOf(`mon-${id}-0`) }));
    for (let i = 0; i < imgs.length; i++)
      for (let j = i + 1; j < imgs.length; j++)
        expect(same(imgs[i].p, imgs[j].p), `${imgs[i].id} / ${imgs[j].id}`).toBe(false);
  });

  it("năm loài khác nhau về BÓNG HÌNH với mọi loài cùng kích thước khung (không chỉ khác màu)", () => {
    const sil = (p: { data: Uint8Array }) =>
      Array.from({ length: p.data.length / 4 }, (_, i) => (p.data[i * 4 + 3] >= 200 ? 1 : 0));
    const all = [...OLD, ...HAN_VAN];
    const imgs = all.map((id) => ({ id, p: pixelsOf(`mon-${id}-0`) }));
    for (const a of imgs.filter((x) => HAN_VAN.includes(x.id)))
      for (const b of imgs) {
        if (a.id === b.id || a.p.w !== b.p.w || a.p.h !== b.p.h) continue;
        const sa = sil(a.p);
        const sb = sil(b.p);
        let inter = 0;
        let uni = 0;
        for (let k = 0; k < sa.length; k++) {
          inter += sa[k] & sb[k];
          uni += sa[k] | sb[k];
        }
        expect(inter / uni, `${a.id} / ${b.id}`).toBeLessThan(0.9);
      }
  });
});

// ---------------------------------------------------------------------------------------------------------------------------------------
// Biểu tượng và NPC Hàn Vân Lĩnh (M7.5c, #506): 12 icon + 3 NPC vẽ TRƯỚC vật phẩm / NPC trong `shared/` (id chốt ở #618)
// ---------------------------------------------------------------------------------------------------------------------------------------
const HV_ITEMS = [
  "han_lang_mao",
  "phong_nha_vu",
  "tuong_cot",
  "doc_tuoc_nang",
  "thien_han_chau",
  "han_vu_kiem",
  "han_lang_bao",
  "phong_nha_phu",
  "tuyet_hanh_ngoa",
  "han_tinh_boi",
  "thuong_hoi_huyet_dan",
  "thuong_hoi_linh_dan",
];
const HV_NPCS = ["tram_truong_han", "lai_buon_han", "tho_ren_han"];
const iconFiles = fs
  .readdirSync(new URL("../public/assets/items/", import.meta.url))
  .filter((f) => f.endsWith(".png"))
  .map((f) => f.replace(/\.png$/, ""));
const iconPixels = (id: string) => {
  const d = decode(read(`items/${id}.png`));
  return { w: d.w, h: d.h, data: d.px };
};

describe("biểu tượng vật phẩm và NPC Hàn Vân Lĩnh", () => {
  it("mỗi icon có tệp items/<id>.png 24 x 24 và khung item-<id> trong atlas, thân đủ điểm đặc", () => {
    for (const id of HV_ITEMS) {
      expect(iconFiles, `${id}.png`).toContain(id);
      const p = iconPixels(id);
      expect([p.w, p.h], id).toEqual([24, 24]);
      expect(opaqueCount(p), `${id} điểm đặc`).toBeGreaterThan(60);
      const f = atlas.frames[`item-${id}`];
      expect(f, `item-${id}`).toBeDefined();
      expect([f.frame.w, f.frame.h], `item-${id}`).toEqual([24, 24]);
    }
  });

  it("không icon nào trùng pixel với icon khác (kể cả đan cấp 2 và đồ Kim Đan): không chép nhầm hình", () => {
    const all = iconFiles.map((id) => ({ id, p: iconPixels(id) }));
    const mine = all.filter((x) => HV_ITEMS.includes(x.id));
    for (const a of mine)
      for (const b of all) {
        if (a.id === b.id) continue;
        expect(same(a.p, b.p), `${a.id} / ${b.id}`).toBe(false);
      }
  });

  it("đan cấp 3 khác đan cấp 2 về HÌNH (quầng ngoài + tia chéo), không chỉ khác màu: nhiều điểm sáng hơn", () => {
    for (const k of ["huyet", "linh"]) {
      const lo = iconPixels(`dai_hoi_${k}_dan`);
      const hi = iconPixels(`thuong_hoi_${k}_dan`);
      expect(opaqueCount(hi), k).toBeGreaterThan(opaqueCount(lo));
    }
  });

  it("ngọc bội Hàn Tinh không giống con mắt: không có lỗ đen lớn (chỉ lỗ xỏ dây)", () => {
    const p = iconPixels("han_tinh_boi");
    // chỉ đếm điểm đen NẰM SÂU trong hình (ô 5x5 quanh nó đều đặc): viền tối của bản tự làm (mục 81) không phải "lỗ mắt"
    const op = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < p.w && y < p.h && p.data[(y * p.w + x) * 4 + 3] >= 200;
    let dark = 0;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const o = (y * p.w + x) * 4;
        if (!op(x, y) || Math.max(p.data[o], p.data[o + 1], p.data[o + 2]) >= 0x30) continue;
        let deep = true;
        for (let dy = -2; dy <= 2 && deep; dy++)
          for (let dx = -2; dx <= 2; dx++) if (!op(x + dx, y + dy)) deep = false;
        if (deep) dark++;
      }
    expect(dark).toBeLessThanOrEqual(8);
  });

  it("ba NPC Hàn Vân Trạm có khung npc-<id>, cùng kích thước NPC cũ, khác nhau và khác mọi NPC cũ", () => {
    const OLD_NPC = [
      "truong_tran",
      "duoc_su",
      "tho_ren",
      "cao_thi",
      "lai_buon",
      "thu_mon",
      "tram_truong",
      "lai_buon_suong",
      "tho_ren_suong",
    ];
    const base = atlas.frames["npc-tram_truong"].frame;
    for (const id of HV_NPCS) {
      const f = atlas.frames[`npc-${id}`];
      expect(f, `npc-${id}`).toBeDefined();
      expect([f.frame.w, f.frame.h], `npc-${id}`).toEqual([base.w, base.h]);
    }
    const all = [...OLD_NPC, ...HV_NPCS].map((id) => ({ id, p: pixelsOf(`npc-${id}`) }));
    for (const a of all.filter((x) => HV_NPCS.includes(x.id)))
      for (const b of all) {
        if (a.id === b.id) continue;
        expect(same(a.p, b.p), `${a.id} / ${b.id}`).toBe(false);
      }
  });
});

describe("NPC Hàn Vân / Vọng Sương có dáng RIÊNG (#1806 lô 3: thợ rèn và trạm trưởng không còn cùng khuôn đổi màu)", () => {
  /** Số điểm ảnh ĐỤC đúng màu `hex` (RGB), tuỳ chọn trong các hàng `[y0, y1]`. */
  const countColor = (name: string, hex: number, rows?: [number, number]) => {
    const p = pixelsOf(name);
    const r = (hex >> 16) & 255;
    const g = (hex >> 8) & 255;
    const b = hex & 255;
    let n = 0;
    for (let y = rows?.[0] ?? 0; y <= (rows?.[1] ?? p.h - 1); y++)
      for (let x = 0; x < p.w; x++) {
        const o = (y * p.w + x) * 4;
        if (p.data[o + 3] > 200 && p.data[o] === r && p.data[o + 1] === g && p.data[o + 2] === b)
          n++;
      }
    return n;
  };

  it("khăn len trùm đầu xanh khói + tạp dề da xám than; thợ rèn Vọng Sương vẫn búi tóc, không khăn / tạp dề", () => {
    expect(countColor("npc-tho_ren_han", 0x6a8ab0, [0, 12]), "khăn trùm").toBeGreaterThanOrEqual(
      60,
    );
    expect(countColor("npc-tho_ren_han", 0x3a4a5a), "tạp dề da").toBeGreaterThanOrEqual(60);
    expect(countColor("npc-tho_ren_han", 0xa4adb8, [15, 25]), "râu xám bạc").toBeGreaterThanOrEqual(
      12,
    );
    expect(countColor("npc-tho_ren_suong", 0x6a8ab0), "Vọng Sương không có khăn").toBe(0);
    expect(countColor("npc-tho_ren_suong", 0x3a4a5a), "Vọng Sương không có tạp dề").toBe(0);
  });

  it("ba lão cầm đèn lồng KHÁC dáng đầu: Thủ môn búi tóc trần, trạm trưởng Vọng Sương khăn nho sinh đen + dải xanh, trạm trưởng Hàn Vân mũ lông xanh thẫm viền lông trắng", () => {
    expect(countColor("npc-tram_truong", 0x2b2623, [0, 8]), "khăn nho sinh").toBeGreaterThanOrEqual(
      40,
    );
    expect(
      countColor("npc-tram_truong", 0x6a8ab0, [5, 10]),
      "dải khăn xanh",
    ).toBeGreaterThanOrEqual(15);
    expect(
      countColor("npc-tram_truong_han", 0x2a4468, [0, 12]),
      "thân mũ lông",
    ).toBeGreaterThanOrEqual(40);
    expect(
      // viền lông trắng của bản TỰ LÀM (mục 81) là 0xf2f6fa (bản cũ 0xe6f0f8)
      countColor("npc-tram_truong_han", 0xf2f6fa, [0, 12]),
      "viền lông trắng",
    ).toBeGreaterThanOrEqual(25);
    // Thủ môn không đổi: không có khăn đen, dải xanh, mũ lông xanh thẫm
    expect(countColor("npc-thu_mon", 0x2b2623, [0, 8]), "Thủ môn không khăn").toBe(0);
    expect(countColor("npc-thu_mon", 0x6a8ab0), "Thủ môn không dải xanh").toBe(0);
    expect(countColor("npc-thu_mon", 0x2a4468), "Thủ môn không mũ lông").toBe(0);
  });
});

describe("viền tối của icon Hàn Vân nhạt (M7.5c: ô túi nền nhạt làm icon cùng tông chìm)", () => {
  const OUTLINED = [
    "han_lang_mao",
    "phong_nha_vu",
    "tuong_cot",
    "doc_tuoc_nang",
    "han_vu_kiem",
    "han_lang_bao",
    "phong_nha_phu",
    "tuyet_hanh_ngoa",
    "han_tinh_boi",
  ];
  // Từ khi dùng icon TỰ LÀM (QUYET_DINH_M3 mục 81) viền không còn là một màu cố định (0x2a3340 độ đục 235) mà là mực tối riêng từng món:
  // điểm MÉP = điểm đặc kề (trên / dưới / trái / phải) một điểm không đặc; viền đạt khi MỌI điểm mép đều tối (độ chói < 0x60).
  const edge = (id: string) => {
    const p = iconPixels(id);
    const op = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < p.w && y < p.h && p.data[(y * p.w + x) * 4 + 3] >= 200;
    const out: { x: number; y: number; dark: boolean }[] = [];
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        if (!op(x, y) || (op(x - 1, y) && op(x + 1, y) && op(x, y - 1) && op(x, y + 1))) continue;
        const o = (y * p.w + x) * 4;
        const luma = 0.299 * p.data[o] + 0.587 * p.data[o + 1] + 0.114 * p.data[o + 2];
        out.push({ x, y, dark: luma < 0x60 });
      }
    return out;
  };

  it("chín icon nhạt có viền tối quanh hình (đủ điểm viền); đan và Thiên Hàn Châu bản tự làm cũng có viền", () => {
    for (const id of [...OUTLINED, "thuong_hoi_huyet_dan", "thuong_hoi_linh_dan", "thien_han_chau"])
      expect(edge(id).filter((e) => e.dark).length, id).toBeGreaterThanOrEqual(25);
  });

  it("viền KÍN: không điểm mép nào của hình còn sáng (icon nhạt không hở ra nền ô túi nhạt)", () => {
    for (const id of OUTLINED)
      for (const e of edge(id)) expect(e.dark, `${id} (${e.x},${e.y})`).toBe(true);
  });
});
