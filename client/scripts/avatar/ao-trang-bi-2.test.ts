// Chín áo bào theo trang bị còn lại (AO-04..12, #2378): hoạ tiết theo tên món, hiệu ứng ở rìa, thẻ khớp mã nguồn.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ITEMS } from "../../../shared/src/items";
import { MA_AO_TB } from "./ao-trang-bi.mjs";
import { AO_TB2_MAU, hieuUngAo2, MA_AO_TB2 } from "./ao-trang-bi-2.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { SHEET_ANIMS } from "./gen-avatar.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { khungAo2, TA_AO, theAo, writeAoTuLam } from "./the-ao.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const S = (SIZES as any).S;
const GIOI = ["nam", "nu"];
const HUONG = ["down", "right", "up"];
type Diem = [x: number, y: number, mau: number];
const khop = (g: string, d: string) => (skeleton as any)(S, g, d, "idle", 0);
/** Mọi điểm (màu quy ước) của lớp y phục. */
function ao(id: string, g: string, d: string, a = "idle", f = 0): Diem[] {
  const look = { ...(LOOKS as any)[g], outfit: id };
  const L = (frameLayers as any)(S, look, d, a, f).parts.outfit.layer.paint();
  const o: Diem[] = [];
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) if (L.alpha(x, y)) o.push([x, y, L.rgb(x, y)]);
  return o;
}
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
/** Số điểm thuộc dải `r` (và sắc `t` nếu có) trong ô tính từ (tâm hông, đai lưng). */
function o(id: string, d: string, r: string, [x0, y0, x1, y1]: number[], t?: number, g = "nam") {
  const J = khop(g, d);
  const [cx, yW] = [Math.round(J.hipC.x), Math.round(J.waistC.y)];
  return ao(id, g, d).filter(
    ([x, y, c]) =>
      x - cx >= x0! && x - cx <= x1! && y - yW >= y0! && y - yW <= y1! &&
      (t === undefined ? dai(r).includes(c) : dai(r)[t] === c),
  ).length; // prettier-ignore
}

describe("chín áo theo trang bị còn lại (AO-04..12)", () => {
  it("cùng ba áo mẫu phủ ĐÚNG mọi áo bào trong bảng đồ, tên thẻ khớp tên món", () => {
    const bao = (ITEMS as any[]).filter((i) => i.equip?.slot === "robe");
    expect([...MA_AO_TB, ...MA_AO_TB2].sort()).toEqual(bao.map((i) => i.id).sort());
    for (const id of MA_AO_TB2) {
      expect((TA_AO as any)[id][0]).toBe(bao.find((i) => i.id === id).name);
      expect((AO_TB2_MAU as any)[id]).toHaveLength(2);
    }
  });

  it.each(MA_AO_TB2)("%s: mọi khung, hai giới, ba hướng: có áo, không cụt ở mép khung", (id) => {
    const muc = Object.values(MARKER as Record<string, number[]>).map((r) => r[3]);
    const loi: string[] = [];
    for (const g of GIOI)
      for (const d of HUONG)
        for (const [a, n] of Object.entries(SHEET_ANIMS as Record<string, number>))
          for (let f = 0; f < n; f++) {
            const p = ao(id, g, d, a, f);
            if (p.length <= 80) loi.push(`ít điểm: ${g} ${d} ${a} ${f}`);
            if (p.some(([x, , c]) => (x === 0 || x === S.W - 1) && !muc.includes(c)))
              loi.push(`cụt mép: ${g} ${d} ${a} ${f}`);
          }
    expect(loi).toEqual([]);
  });

  it("nét riêng mặt TRƯỚC: mặt cáo, yếm mai, khuy ngà, trăng khuyết, gân + trân châu, đốt giáp, lệnh bài, ấn vàng", () => {
    expect(o("suong_ho_bao", "down", "SUB", [-3, -1, 2, 5], 3)).toBeGreaterThanOrEqual(6);
    expect(o("quy_giap_bao", "down", "GOLD", [-4, 3, 4, 10])).toBeGreaterThanOrEqual(8);
    expect(o("han_lang_bao", "down", "WHITE", [-3, 3, 3, 10])).toBeGreaterThanOrEqual(12);
    // liềm: đỏ sáng ở TRÁI, bên phải là nền sẫm (không phải đĩa tròn)
    const trai = o("bao_huyet_nguyet", "down", "SUB", [-4, 7, -2, 11], 0);
    const phai = o("bao_huyet_nguyet", "down", "SUB", [1, 7, 3, 10], 0);
    expect(trai).toBeGreaterThanOrEqual(4);
    expect(phai).toBeLessThan(trai);
    expect(o("bao_huyet_nguyet", "down", "MAIN", [-2, 7, 3, 10], 3)).toBeGreaterThanOrEqual(8);
    expect(o("bao_lan_giao", "down", "WHITE", [-1, 0, 1, 1])).toBeGreaterThanOrEqual(3);
    expect(o("bao_sa_giap", "down", "GOLD", [-5, -1, 5, 3])).toBeGreaterThanOrEqual(6);
    expect(o("bao_khoi_giap", "down", "WHITE", [-2, 3, 2, 8])).toBeGreaterThanOrEqual(4);
    expect(o("bao_hao_quang", "down", "GOLD", [-3, 0, 3, 5])).toBeGreaterThanOrEqual(12);
    expect(o("bao_hao_quang", "down", "STEEL", [-12, 3, 12, 14])).toBeGreaterThanOrEqual(8);
  });

  it("nét riêng SAU LƯNG: đuôi cáo, mai rùa viền vàng, vây, đầu sói, trăng tròn bóng sói, bọ cạp, bánh răng, mặt trời", () => {
    for (const g of GIOI) {
      expect(o("suong_ho_bao", "up", "WHITE", [-4, 0, 4, 8], 0, g), g).toBeGreaterThan(20);
      expect(o("quy_giap_bao", "up", "GOLD", [-5, -1, 5, 9], undefined, g), g).toBeGreaterThan(12);
      expect(o("giao_lan_bao", "up", "WHITE", [-3, 2, 3, 12], undefined, g), g).toBeGreaterThan(12);
      expect(o("han_lang_bao", "up", "WHITE", [-5, 0, 5, 9], undefined, g), g).toBeGreaterThan(20);
      expect(o("bao_huyet_nguyet", "up", "SUB", [-5, 0, 5, 9], undefined, g), g).toBeGreaterThan(20); // prettier-ignore
      expect(o("bao_huyet_nguyet", "up", "MAIN", [-3, 3, 3, 8], 3, g), g).toBeGreaterThan(12);
      expect(o("bao_sa_giap", "up", "SUB", [-2, 9, 1, 12], undefined, g), g).toBeGreaterThanOrEqual(3); // prettier-ignore
      expect(o("bao_sa_giap", "up", "GOLD", [-4, 1, 3, 9], undefined, g), g).toBeGreaterThan(28);
      expect(o("bao_khoi_giap", "up", "GOLD", [-5, -2, 5, 8], undefined, g), g).toBeGreaterThan(24);
      expect(o("bao_hao_quang", "up", "WHITE", [-4, 0, 4, 6], 0, g), g).toBeGreaterThan(20);
    }
  });

  it("hoạ tiết phủ vạt: vảy ngọc rải rác, gân trắng lặp theo dải, đốt giáp có rãnh ngang, phiến giáp có lưới", () => {
    const hang = (id: string, r: string, t?: number) => {
      const J = khop("nam", "up");
      const yW = Math.round(J.waistC.y);
      return Array.from({ length: 11 }, (_, i) => {
        const p = ao(id, "nam", "up").filter((q) => q[1] === yW + 3 + i);
        return p.filter((q) => (t === undefined ? dai(r).includes(q[2]) : dai(r)[t] === q[2])).length / p.length; // prettier-ignore
      });
    };
    const gan = hang("bao_lan_giao", "WHITE");
    expect(Math.max(...gan)).toBeGreaterThan(0.4);
    expect(gan.filter((v) => v < 0.05).length).toBeGreaterThanOrEqual(5);
    expect(hang("bao_khoi_giap", "STEEL", 3).filter((v) => v > 0.5).length).toBeGreaterThan(0);
    const dot = (() => {
      const J = khop("nam", "down");
      const yW = Math.round(J.waistC.y);
      return Array.from({ length: 9 }, (_, i) => {
        const p = ao("bao_sa_giap", "nam", "down").filter((q) => q[1] === yW + 6 + i);
        return p.filter((q) => dai("MAIN")[3] === q[2]).length / p.length;
      });
    })();
    // rãnh tối của đốt lặp lại (ít nhất hai rãnh, giữa có hàng sáng)
    expect(dot.filter((v) => v > 0.4).length).toBeGreaterThanOrEqual(2);
    expect(dot.filter((v) => v < 0.25).length).toBeGreaterThanOrEqual(2);
    expect(o("giao_lan_bao", "down", "SUB", [-7, 5, 7, 9])).toBeGreaterThan(3);
  });

  it("hiệu ứng: bốn nhịp khác nhau, chín kiểu khác nhau, chừa cột giữa và mặt", () => {
    const J = khop("nam", "down");
    const kieu = new Set<string>();
    for (const id of MA_AO_TB2) {
      const kh = [0, 1, 2, 3].map((f) => (hieuUngAo2 as any)(S, id, f));
      const ma = kh.map((k) => Buffer.from(k.data).toString("base64"));
      expect(new Set(ma).size, id).toBe(4);
      kieu.add(ma[0]!);
      for (const k of kh)
        for (let y = 0; y < k.h; y++)
          for (let x = 0; x < k.w; x++)
            if (k.alpha(x, y)) {
              expect(Math.abs(x - S.W / 2), `${id} ${x},${y}`).toBeGreaterThanOrEqual(9);
              expect(Math.hypot(x - J.headAnchor.x, y - J.headAnchor.y)).toBeGreaterThan(S.headR);
            }
    }
    expect(kieu.size).toBe(9);
  });

  it("thẻ khớp mã nguồn, chín hình khác nhau, giữ nguyên mã khác", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ao-"));
    try {
      fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify({ phien_ban: 1, ma: { "NV-03": 1 } })); // prettier-ignore
      writeAoTuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma;
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      expect(moi["NV-03"]).toBe(1);
      const ma = theAo().map((t) => t.ma);
      expect(ma).toEqual(Array.from({ length: 9 }, (_, i) => `AO-${String(i + 4).padStart(2, "0")}`)); // prettier-ignore
      for (const m of ma) {
        expect(cu[m]).toEqual(moi[m]);
        expect(moi[m].phuong_an[0].chu_thich.length, m).toBeLessThanOrEqual(200);
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${m}/T.png`))
            .equals(fs.readFileSync(path.join(dir, m, "T.png"))),
          `${m} lệch: chạy node client/scripts/avatar/the-ao.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    const hinh = MA_AO_TB2.map((id) =>
      Buffer.from((khungAo2 as any)(id, "nu", "up", "idle", 0).data).toString("base64"),
    );
    expect(new Set(hinh).size).toBe(9);
  });
});
