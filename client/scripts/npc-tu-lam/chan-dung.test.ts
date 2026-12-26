// Chân dung hộp thoại NPC tự vẽ (CD-01..27, #2378): 128x128, nhận ra được từng người, đúng tông màu thân NPC cùng người, thẻ khớp mã nguồn.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NPCS } from "../../../shared/src/npcs";
import { CO } from "./chan-dung-khung.mjs";
import { CHAN_DUNG_2 } from "./chan-dung-2.mjs";
import { CHAN_DUNG_3 } from "./chan-dung-3.mjs";
import { CHAN_DUNG_4 } from "./chan-dung-4.mjs";
import { CHAN_DUNG } from "./chan-dung.mjs";
import { writeChanDung } from "./the-chan-dung.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
type Nguoi = {
  ma: string;
  id: string;
  cu?: string;
  than: string;
  ten: string;
  chu_thich: string;
  ve: () => any;
};
const DS = CHAN_DUNG as Nguoi[];
const DS2 = CHAN_DUNG_2 as Nguoi[];
const DS3 = CHAN_DUNG_3 as Nguoi[];
const DS4 = CHAN_DUNG_4 as Nguoi[];
const CA = [...DS, ...DS2, ...DS3, ...DS4];
const TRANH = new Map(CA.map((c) => [c.id, c.ve()]));

/** Màu theo sắc độ, độ bão hoà, độ sáng (0..360, 0..1, 0..1). */
function hsl(c: number): [number, number, number] {
  const [r, g, b] = [(c >> 16) & 255, (c >> 8) & 255, c & 255].map((v) => v / 255) as [
    number,
    number,
    number,
  ];
  const [mx, mn] = [Math.max(r, g, b), Math.min(r, g, b)];
  const d = mx - mn;
  const l = (mx + mn) / 2;
  if (d === 0) return [0, 0, l];
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}
type Loc = (h: number, s: number, l: number) => boolean;
const BAC: Loc = (_h, s, l) => s < 0.2 && l > 0.62;
const DEN: Loc = (_h, s, l) => s < 0.25 && l < 0.45;
const DA: Loc = (h, s, l) => h > 10 && h < 36 && s > 0.3 && l > 0.35 && l < 0.92;
const VANG: Loc = (h, s, l) => h > 34 && h < 56 && s > 0.5 && l > 0.4;
const DO: Loc = (h, s, l) => (h < 14 || h > 350) && s > 0.45 && l > 0.25 && l < 0.6;
/** Tỉ lệ điểm trong ô [x0, y0, x1, y1] thoả điều kiện màu. */
function ti(id: string, [x0, y0, x1, y1]: number[], loc: Loc): number {
  const s = TRANH.get(id)!;
  let n = 0;
  for (let y = y0!; y <= y1!; y++)
    for (let x = x0!; x <= x1!; x++) if (s.alpha(x, y) && loc(...hsl(s.rgb(x, y)))) n++;
  return n / ((x1! - x0! + 1) * (y1! - y0! + 1));
}
const CAM = [62, 72, 78, 84]; // cằm
const TRAN = [58, 31, 74, 36]; // trán

describe("chân dung hộp thoại tự vẽ (CD-01..27)", () => {
  it("đủ đúng bảy NPC từng dùng chân dung Xianxia, tên khớp NPC thật", () => {
    expect(Object.fromEntries(DS.map((c) => [c.id, c.cu]))).toEqual({
      truong_tran: "elder",
      duoc_su: "herbalist",
      tho_ren: "blacksmith",
      lai_buon: "peddler",
      tran_uy: "constable",
      tram_truong: "general",
      lai_buon_suong: "peddler",
    });
    for (const c of CA) expect(NPCS.find((n) => n.id === c.id)?.name, c.ma).toBe(c.ten);
    // từ lô hai: người chưa từng có chân dung cũ nên không khai cột "đang dùng"
    for (const c of [...DS2, ...DS3, ...DS4]) {
      expect(c.cu).toBeUndefined();
    }
    expect(CA.map((c) => c.ma)).toEqual(CA.map((_c, i) => `CD-${String(i + 1).padStart(2, "0")}`));
    expect(new Set(CA.map((c) => c.than)).size).toBe(CA.length);
  });

  it.each(CA.map((c) => [c.ma, c.id]))(
    "%s: 128x128, nền trong ở góc trên, vai chạm đáy, ít màu, hai mắt có tròng trắng + con ngươi",
    (_ma, id) => {
      const s = TRANH.get(id)!;
      expect([s.w, s.h]).toEqual([CO, CO]);
      expect(s.alpha(0, 0) + s.alpha(CO - 1, 0)).toBe(0);
      const mau = new Set<number>();
      let dac = 0;
      let day = 0;
      for (let y = 0; y < CO; y++)
        for (let x = 0; x < CO; x++) {
          if (!s.alpha(x, y)) continue;
          expect(s.alpha(x, y)).toBe(255);
          dac++;
          if (y === CO - 1) day++;
          mau.add(s.rgb(x, y));
        }
      expect(dac / CO / CO).toBeGreaterThan(0.45);
      expect(dac / CO / CO).toBeLessThan(0.85);
      expect(day).toBeGreaterThan(110);
      // dải ít bậc: mảng màu pixel gọn, không phải chuyển sắc mịn
      expect(mau.size).toBeLessThan(90);
      for (const o of [
        [53, 44, 63, 49],
        [75, 44, 82, 49],
      ]) {
        expect(ti(id, o, (_h, _s, l) => l > 0.88)).toBeGreaterThan(0.04);
        expect(ti(id, o, (_h, _s, l) => l < 0.12)).toBeGreaterThan(0.12);
      }
      // mặt thoáng: gò má gần là da, không bị tóc / mũ / đồ cầm che
      // (riêng Thanh Tố đeo mạng che từ sống mũi: có ca nhận dạng riêng)
      if (id !== "dao_co_do_tin") expect(ti(id, [52, 54, 64, 60], DA)).toBeGreaterThan(0.8);
    },
  );

  it("mọi người khác hẳn nhau (hai lái buôn không còn chung một ảnh)", () => {
    for (const a of CA)
      for (const b of CA) {
        if (a.ma >= b.ma) continue;
        const [s, t] = [TRANH.get(a.id)!, TRANH.get(b.id)!];
        let khac = 0;
        for (let y = 0; y < CO; y++)
          for (let x = 0; x < CO; x++)
            if (s.alpha(x, y) !== t.alpha(x, y) || (s.alpha(x, y) && s.rgb(x, y) !== t.rgb(x, y)))
              khac++;
        expect(khac / CO / CO, `${a.ma} ${b.ma}`).toBeGreaterThan(0.4);
      }
  });

  it("áo cùng sắc với thân NPC tự làm của chính người đó", () => {
    // [sắc áo, dung sai]: nâu, lục, đỏ gạch, tím, ô-liu, lam, tím xám
    const AO: Record<string, [number, number]> = {
      truong_tran: [28, 14],
      duoc_su: [138, 25],
      tho_ren: [8, 14],
      lai_buon: [262, 18],
      tran_uy: [84, 22],
      tram_truong: [203, 18],
      lai_buon_suong: [278, 20],
      tho_ren_suong: [16, 12],
      tram_truong_han: [214, 14],
      lai_buon_han: [221, 14],
      thu_mon: [200, 14],
      lao_dan: [30, 12],
      lao_phu: [264, 16],
      quan_uy_tuyet_dao: [218, 14],
      lai_buon_tuyet_dao: [38, 10],
      do_thap_tam_nuong: [108, 20],
      doan_moc_thu: [172, 14],
      lac_thanh_son: [42, 10],
      dam_ba: [16, 10],
      dao_co_do_tin: [255, 14],
      phong_chu: [240, 14],
      tho_ren_uy_van: [326, 16],
      tho_ren_ben_vong_xuyen: [198, 14],
    };
    for (const [id, [h0, sai]] of Object.entries(AO)) {
      const n = ti(id, [0, 88, 127, 127], (h, s) => s > 0.08 && Math.abs(h - h0) <= sai);
      expect(n, id).toBeGreaterThan(id === "tho_ren" || id === "tran_uy" ? 0.1 : 0.3);
    }
  });

  it("Lâm Thanh Tùng: râu bạc phủ ngực, tóc bạc búi đỉnh đầu, trượng đầu ngọc vàng bên phải", () => {
    expect(ti("truong_tran", CAM, BAC)).toBeGreaterThan(0.6);
    expect(ti("truong_tran", [64, 92, 73, 106], BAC)).toBeGreaterThan(0.5);
    expect(ti("truong_tran", [54, 2, 66, 9], BAC)).toBeGreaterThan(0.6);
    expect(ti("truong_tran", [102, 13, 114, 26], VANG)).toBeGreaterThan(0.6);
  });

  it("Hà lão là BÀ lão: cằm KHÔNG râu, tóc bạc vấn, trâm hạt đỏ sau gáy, linh thảo lục", () => {
    expect(ti("duoc_su", CAM, BAC)).toBeLessThan(0.03);
    expect(
      ti("duoc_su", [60, 60, 78, 74], (h, s, l) => DA(h, s, l) || DO(h, s, l)),
    ).toBeGreaterThan(0.6);
    expect(
      ti("duoc_su", [48, 19, 57, 23], (_h, s, l) => (s < 0.2 && l > 0.55) || l > 0.9),
    ).toBeGreaterThan(0.5);
    expect(
      ti("duoc_su", [18, 24, 22, 28], (h, s, l) => (h < 14 || h > 345) && s > 0.45 && l > 0.35),
    ).toBeGreaterThan(0.3);
    expect(
      ti("duoc_su", [86, 56, 124, 92], (h, s, l) => h > 90 && h < 150 && s > 0.3 && l > 0.4),
    ).toBeGreaterThan(0.25);
  });

  it("Thiết Ngưu: mặt nhẵn, khăn trán trắng ngà trên tóc đen, đầu búa thép góc trái, tạp dề sẫm", () => {
    expect(ti("tho_ren", CAM, DEN)).toBeLessThan(0.15);
    expect(
      ti("tho_ren", [58, 22, 76, 30], (h, s, l) => h > 40 && h < 60 && l > 0.6),
    ).toBeGreaterThan(0.5);
    expect(ti("tho_ren", [50, 12, 74, 20], DEN)).toBeGreaterThan(0.7);
    expect(
      ti("tho_ren", [14, 22, 32, 32], (h, _s, l) => h > 195 && h < 230 && l > 0.4),
    ).toBeGreaterThan(0.6);
    expect(ti("tho_ren", [52, 112, 88, 126], (h, _s, l) => h < 35 && l < 0.4)).toBeGreaterThan(0.7);
  });

  it("Mạc Thông: mũ tím đai vàng, ria đen hai bên mép, xâu tiền vàng bên phải; Phó Quang: nón lá vàng rộng hơn vai mặt, râu xám", () => {
    const TIM: Loc = (h, s) => h > 245 && h < 285 && s > 0.2;
    expect(ti("lai_buon", [48, 10, 80, 20], TIM)).toBeGreaterThan(0.8);
    expect(ti("lai_buon", [60, 63, 86, 68], (_h, _s, l) => l < 0.2)).toBeGreaterThan(0.25);
    for (const id of ["lai_buon", "lai_buon_suong"])
      expect(ti(id, [100, 66, 112, 94], VANG), id).toBeGreaterThan(0.4);
    const NON: Loc = (h, s) => h > 34 && h < 52 && s > 0.3;
    expect(ti("lai_buon_suong", [30, 28, 100, 30], NON)).toBeGreaterThan(0.85);
    expect(ti("lai_buon", [30, 28, 100, 30], NON)).toBeLessThan(0.6);
    expect(
      ti("lai_buon_suong", [62, 73, 76, 82], (_h, s, l) => s < 0.2 && l > 0.25 && l < 0.8),
    ).toBeGreaterThan(0.7);
  });

  it("Lôi Báo: râu quai nón đen, đai mũ thép, mũi giáo thép + tua đỏ bên phải", () => {
    const THEP: Loc = (h, _s, l) => h > 200 && h < 225 && l > 0.4;
    expect(ti("tran_uy", CAM, DEN)).toBeGreaterThan(0.6);
    expect(ti("tran_uy", [54, 25, 78, 30], THEP)).toBeGreaterThan(0.5);
    expect(ti("tran_uy", [105, 14, 112, 28], THEP)).toBeGreaterThan(0.6);
    expect(ti("tran_uy", [102, 34, 114, 44], DO)).toBeGreaterThan(0.5);
  });

  it("Tống Vân Hạc: khăn nho đen đai lam, râu bạc ngắn (không tới ngực), đèn lồng vàng sáng bên phải", () => {
    expect(ti("tram_truong", [48, 4, 78, 18], DEN)).toBeGreaterThan(0.8);
    expect(
      ti("tram_truong", [56, 22, 72, 26], (h, s) => h > 205 && h < 225 && s > 0.3),
    ).toBeGreaterThan(0.6);
    expect(ti("tram_truong", CAM, BAC)).toBeGreaterThan(0.6);
    expect(ti("tram_truong", [94, 34, 114, 57], VANG)).toBeGreaterThan(0.6);
    expect(ti("truong_tran", [94, 34, 114, 57], VANG)).toBeLessThan(0.3);
  });

  it("Mạc Thông và Phó Quang khác kiểu áo: chỉ Phó Quang quấn khăn ngọc", () => {
    const KHAN: Loc = (h, s) => h > 170 && h < 200 && s > 0.2;
    expect(ti("lai_buon_suong", [48, 92, 78, 100], KHAN)).toBeGreaterThan(0.6);
    expect(ti("lai_buon", [48, 92, 78, 100], KHAN)).toBeLessThan(0.02);
  });

  it("lô hai, người Vọng Sương + Hàn Vân: khăn đỏ + phôi nung; viền lông xám + đèn lam; tiền kẹp hai ngón; khăn lam trùm vai + búa", () => {
    const LAM: Loc = (h, s) => h > 205 && h < 225 && s > 0.2;
    const LONG: Loc = (h, s, l) => s < 0.25 && l > 0.4 && (h < 60 || l > 0.8);
    expect(ti("tho_ren_suong", [50, 10, 78, 28], DO)).toBeGreaterThan(0.35);
    expect(ti("tho_ren_suong", [104, 8, 112, 40], (h, _s, l) => h < 60 && l > 0.5)).toBeGreaterThan(0.7); // prettier-ignore
    expect(ti("tho_ren_suong", CAM, (h, s, l) => h < 40 && s < 0.5 && l < 0.5)).toBeGreaterThan(0.6); // prettier-ignore
    expect(ti("tram_truong_han", [44, 26, 84, 31], LONG)).toBeGreaterThan(0.6);
    expect(ti("tram_truong_han", [96, 38, 112, 58], (h, _s, l) => (h > 185 && h < 225) || l > 0.95)).toBeGreaterThan(0.8); // prettier-ignore
    expect(ti("tram_truong_han", CAM, BAC)).toBeGreaterThan(0.5);
    // đồng tiền có lỗ vuông tối ở giữa; mặt nhẵn
    expect(ti("lai_buon_han", [100, 66, 115, 81], VANG)).toBeGreaterThan(0.35);
    expect(ti("lai_buon_han", [107, 73, 109, 75], DEN)).toBe(1);
    expect(ti("lai_buon_han", CAM, (_h, s, l) => s < 0.2 && l > 0.3)).toBeLessThan(0.03);
    expect(ti("lai_buon_han", [106, 88, 112, 98], DA)).toBeGreaterThan(0.4);
    for (const o of [[10, 104, 36, 114], [54, 10, 80, 17], [58, 91, 72, 102]]) expect(ti("tho_ren_han", o, LAM), String(o)).toBeGreaterThan(0.8); // prettier-ignore
    expect(ti("tho_ren_han", [98, 12, 120, 30], (h, _s, l) => h > 195 && h < 230 && l > 0.4)).toBeGreaterThan(0.7); // prettier-ignore
  });

  it("lô hai, ba lão nhân: mũ áo che trán + râu dài + đèn vàng; quạt lá + lò đan + râu chẻ; mũ cao + phù vàng nét son", () => {
    // mũ trùm: hai bên đầu là vải lam, trán tối hơn trán lão đan sư
    expect(ti("thu_mon", [38, 28, 44, 60], (h, s) => h > 185 && h < 215 && s > 0.2)).toBeGreaterThan(0.6); // prettier-ignore
    const sang = (_h: number, _s: number, l: number) => l > 0.65;
    expect(ti("thu_mon", [58, 25, 74, 29], sang)).toBeLessThan(0.1);
    expect(ti("lao_dan", [58, 27, 74, 31], sang)).toBeGreaterThan(0.3);
    expect(ti("thu_mon", [64, 100, 73, 112], BAC)).toBeGreaterThan(0.5);
    expect(ti("thu_mon", [95, 32, 106, 50], VANG)).toBeGreaterThan(0.6);
    expect(ti("lao_dan", [96, 34, 124, 64], (h, s) => h > 55 && h < 80 && s > 0.3)).toBeGreaterThan(0.8); // prettier-ignore
    expect(ti("lao_dan", [10, 101, 30, 103], (h, s, l) => h < 60 && s > 0.6 && l > 0.5)).toBeGreaterThan(0.5); // prettier-ignore
    expect(ti("lao_dan", [10, 60, 28, 90], (h, s) => h > 90 && h < 150 && s > 0.3)).toBeGreaterThan(0.12); // prettier-ignore
    // râu chẻ: hai chòm bạc, khe giữa không phải râu
    expect(ti("lao_dan", [56, 92, 63, 98], BAC)).toBeGreaterThan(0.4);
    expect(ti("lao_dan", [78, 92, 85, 98], BAC)).toBeGreaterThan(0.4);
    expect(ti("lao_dan", [70, 98, 74, 104], BAC)).toBeLessThan(0.3);
    expect(ti("lao_phu", [48, 4, 78, 18], (_h, s, l) => s < 0.3 && l < 0.5)).toBeGreaterThan(0.8);
    const phu = [102, 22, 118, 56];
    expect(ti("lao_phu", phu, VANG)).toBeGreaterThan(0.45);
    expect(ti("lao_phu", phu, DO)).toBeGreaterThan(0.12);
    expect(ti("lao_phu", [62, 84, 80, 96], BAC)).toBeLessThan(0.55);
    expect(ti("lao_phu", [108, 60, 113, 72], DA)).toBeGreaterThan(0.4);
  });

  it("lô ba, Tuyết Đao Quan: râu bạc + đao nung đỏ + đầu sói; mũ sắt sống vàng + giáo thép; nón nỉ rộng vành + bàn tính", () => {
    const XAM: Loc = (_h, s, l) => s < 0.25 && l > 0.3;
    expect(ti("tho_ren_tuyet_dao", [62, 84, 80, 104], BAC)).toBeGreaterThan(0.6);
    expect(ti("tho_ren_tuyet_dao", [106, 24, 112, 70], (h, s, l) => h < 60 && s > 0.6 && l > 0.3)).toBeGreaterThan(0.2); // prettier-ignore
    expect(ti("tho_ren_tuyet_dao", [18, 84, 36, 104], XAM)).toBeGreaterThan(0.6);
    expect(ti("quan_uy_tuyet_dao", [46, 14, 62, 24], (h, _s, l) => h > 195 && h < 230 && l > 0.35)).toBeGreaterThan(0.8); // prettier-ignore
    expect(ti("quan_uy_tuyet_dao", [66, 4, 74, 22], VANG)).toBeGreaterThan(0.5);
    expect(ti("quan_uy_tuyet_dao", [106, 14, 112, 30], (h, _s, l) => h > 195 && h < 230 && l > 0.4)).toBeGreaterThan(0.7); // prettier-ignore
    const NAU: Loc = (h, _s, l) => h < 45 && l < 0.45;
    expect(ti("lai_buon_tuyet_dao", [30, 30, 100, 33], NAU)).toBeGreaterThan(0.7);
    expect(ti("lai_buon_tuyet_dao", [97, 56, 124, 90], DO)).toBeGreaterThan(0.06);
    expect(ti("lai_buon_tuyet_dao", [97, 56, 124, 90], (_h, _s, l) => l < 0.35)).toBeGreaterThan(
      0.4,
    );
  });

  it("Đỗ Thập Tam Nương là NỮ trẻ: không râu, môi đỏ, tóc dài hai bên, dây cung LIỀN nét; Đoan Mộc Thu cầm quân cờ trắng", () => {
    const id = "do_thap_tam_nuong";
    expect(ti(id, CAM, DEN)).toBeLessThan(0.05);
    expect(ti(id, CAM, BAC)).toBeLessThan(0.05);
    expect(ti(id, [66, 64, 78, 69], (h, s, l) => (h < 12 || h > 340) && s > 0.4 && l < 0.7)).toBeGreaterThan(0.3); // prettier-ignore
    expect(ti(id, [36, 50, 44, 84], (_h, s, l) => s < 0.35 && l < 0.45)).toBeGreaterThan(0.7);
    // dây cung: hàng nào từ dưới cánh cung tới tay cũng có điểm trắng ngà (nét từng bị đứt thành chấm)
    const s = TRANH.get(id)!;
    for (let y = 12; y <= 88; y++) {
      let co = false;
      for (let x = 100; x <= 109; x++) co ||= !!s.alpha(x, y) && s.rgb(x, y) === 0xe8dcc8;
      expect(co, `hàng ${y}`).toBe(true);
    }
    expect(ti("doan_moc_thu", [105, 66, 113, 74], BAC)).toBeGreaterThan(0.7);
    expect(ti("doan_moc_thu", [106, 78, 112, 90], DA)).toBeGreaterThan(0.4);
    expect(ti("doan_moc_thu", [2, 112, 60, 126], (h, s) => h > 25 && h < 50 && s > 0.4)).toBeGreaterThan(0.5); // prettier-ignore
  });

  it("lô bốn, bốn người: đòn gánh + bó củi + rìu; giáp vảy + đao bản lớn; hai đèn đỏ sáng lõi; đuôi ngựa + dải đỏ + sẹo", () => {
    const TOI: Loc = (_h, s, l) => s < 0.3 && l < 0.45;
    const THEP: Loc = (h, _s, l) => (h > 195 && h < 230 && l > 0.4) || l > 0.9;
    // đòn gánh nhô khỏi hai vai, đầu khúc củi cắt sáng
    for (const o of [[4, 92, 12, 96], [116, 92, 124, 96]]) expect(ti("lac_thanh_son", o, (h, s) => h > 30 && h < 50 && s > 0.35), String(o)).toBeGreaterThan(0.5); // prettier-ignore
    expect(ti("lac_thanh_son", [98, 52, 117, 63], THEP)).toBeGreaterThan(0.7);
    expect(ti("lac_thanh_son", [64, 86, 76, 104], BAC)).toBeGreaterThan(0.6);
    expect(ti("do_uy_uy_van", CAM, DEN)).toBeGreaterThan(0.6);
    expect(ti("do_uy_uy_van", [99, 24, 118, 78], THEP)).toBeGreaterThan(0.8);
    expect(ti("do_uy_uy_van", [50, 2, 80, 12], DO)).toBeGreaterThan(0.3);
    // vảy: mép tối lặp lại đều trên giáp, không phải mảng thép trơn
    const vayToi = ti("do_uy_uy_van", [48, 114, 84, 126], (_h, _s, l) => l < 0.35);
    expect(vayToi).toBeGreaterThan(0.12);
    expect(vayToi).toBeLessThan(0.5);
    // Đàm bà: không râu, hai đèn viền đỏ lõi vàng sáng
    expect(ti("dam_ba", CAM, BAC)).toBeLessThan(0.05);
    for (const y of [28, 72]) {
      expect(ti("dam_ba", [92, y - 8, 114, y + 8], (h, s, l) => h < 50 && s > 0.6 && l > 0.4)).toBeGreaterThan(0.4); // prettier-ignore
      expect(ti("dam_ba", [98, y - 4, 104, y + 4], (_h, _s, l) => l > 0.6)).toBeGreaterThan(0.5);
    }
    expect(ti("co_tan", [16, 8, 34, 26], TOI)).toBeGreaterThan(0.7);
    expect(ti("co_tan", [52, 26, 82, 31], DO)).toBeGreaterThan(0.4);
    expect(ti("co_tan", [48, 50, 60, 65], (h, s, l) => h < 14 && s > 0.3 && l < 0.45)).toBeGreaterThan(0.04); // prettier-ignore
    expect(ti("co_tan", CAM, DEN)).toBeLessThan(0.1);
  });

  it("lô bốn, bốn người: mạng che + sổ xé dính máu; mũ hai cánh + sổ mở; kính + ngọc bội khoét lỗ; khăn vảy + kiếm + chậu lửa xanh", () => {
    const TIM: Loc = (h, s, l) => h > 240 && h < 275 && s > 0.2 && l > 0.5;
    const NGA: Loc = (h, s, l) => h > 35 && h < 60 && s > 0.3 && l > 0.7;
    // mạng che kín từ dưới mắt tới cằm, mắt vẫn lộ (ca chung kiểm tròng trắng + con ngươi)
    expect(ti("dao_co_do_tin", [54, 59, 80, 78], TIM)).toBeGreaterThan(0.9);
    expect(ti("dao_co_do_tin", [54, 59, 80, 78], DO)).toBe(0);
    expect(ti("dao_co_do_tin", [99, 36, 122, 60], NGA)).toBeGreaterThan(0.6);
    expect(ti("dao_co_do_tin", [112, 62, 121, 70], DO)).toBeGreaterThan(0.5);
    expect(ti("dao_co_do_tin", [8, 56, 26, 90], (_h, _s, l) => l > 0.7)).toBeGreaterThan(0.6);
    // hai cánh mũ ngang, mặt tái nhạt hơn người khác
    for (const o of [[6, 18, 40, 20], [88, 18, 122, 20]]) expect(ti("phong_chu", o, (_h, s, l) => s < 0.3 && l < 0.45), String(o)).toBeGreaterThan(0.9); // prettier-ignore
    expect(ti("phong_chu", [2, 110, 56, 126], NGA)).toBeGreaterThan(0.45);
    expect(ti("phong_chu", [98, 44, 112, 74], (h, s, l) => h > 15 && h < 35 && s > 0.3 && l < 0.6)).toBeGreaterThan(0.2); // prettier-ignore
    const KINH: Loc = (h, s, l) => (h > 175 && h < 205 && s > 0.3) || l > 0.95;
    expect(ti("tho_ren_uy_van", [54, 20, 62, 28], KINH)).toBeGreaterThan(0.8);
    expect(ti("tho_ren_uy_van", [74, 21, 81, 27], KINH)).toBeGreaterThan(0.8);
    expect(ti("tho_ren_uy_van", [89, 76, 107, 92], (h, s, l) => (h < 14 || h > 340) && s > 0.5 && l > 0.3)).toBeGreaterThan(0.5); // prettier-ignore
    expect(ti("tho_ren_uy_van", [97, 83, 99, 85], (_h, _s, l) => l < 0.3)).toBe(1);
    // râu chẻ: khe giữa hai chòm không phải râu
    const RAU: Loc = (_h, s, l) => s < 0.15 && l > 0.3;
    expect(ti("tho_ren_uy_van", [56, 90, 62, 98], RAU)).toBeGreaterThan(0.6);
    expect(ti("tho_ren_uy_van", [68, 100, 72, 105], RAU)).toBeLessThan(0.45);
    const XANH: Loc = (h, s, l) => (h > 175 && h < 205 && s > 0.5 && l > 0.4) || l > 0.9;
    expect(ti("tho_ren_ben_vong_xuyen", [102, 20, 118, 80], XANH)).toBeGreaterThan(0.85);
    expect(ti("tho_ren_ben_vong_xuyen", [6, 98, 32, 112], XANH)).toBeGreaterThan(0.8);
    expect(ti("tho_ren_ben_vong_xuyen", [46, 10, 80, 24], (h, s) => h > 180 && h < 205 && s > 0.3)).toBeGreaterThan(0.9); // prettier-ignore
  });

  it("trán người già có nếp nhăn, thợ rèn trẻ thì không", () => {
    const vet = (id: string) => {
      const s = TRANH.get(id)!;
      let n = 0;
      for (let y = TRAN[1]!; y < TRAN[3]!; y++)
        for (let x = TRAN[0]!; x <= TRAN[2]!; x++)
          if (hsl(s.rgb(x, y))[2] < hsl(s.rgb(x, y + 1))[2] - 0.02) n++;
      return n;
    };
    for (const id of ["truong_tran", "duoc_su", "tram_truong"])
      expect(vet(id), id).toBeGreaterThan(10);
    expect(vet("tho_ren")).toBeLessThan(8);
  });

  it("thẻ và ảnh đã commit đúng bằng đầu ra của mã", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "chan-dung-"));
    try {
      writeChanDung(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      expect(Object.keys(moi.ma)).toEqual(CA.map((c) => c.ma));
      for (const c of CA) {
        expect(cu.ma[c.ma]).toEqual(moi.ma[c.ma]);
        expect(c.chu_thich.length).toBeLessThanOrEqual(200);
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${c.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, c.ma, "T.png"))),
          `${c.ma}/T.png lệch: chạy node client/scripts/npc-tu-lam/the-chan-dung.mjs`,
        ).toBe(true);
        // `hien-tai.png` là bản lưu, chép nguyên từ docs: chỉ cần có mặt
        expect(fs.existsSync(path.join(dir, c.ma, "hien-tai.png")), c.ma).toBe(!!c.cu);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
