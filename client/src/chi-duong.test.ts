// Hình Dẫn đường (#3896): thẻ duyệt khớp bản sinh, hai loại đích khác dáng, nổi trên mọi nền, biển số không đè tên.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import * as C from "./chi-duong";

const nap = (d: string) => import(/* @vite-ignore */ new URL(d, import.meta.url).href);
const { ghiChiDuong, khungChiDuong, toNet } = await nap("../scripts/giao-dien/chi-duong.mjs");
const TU_LAM = new URL("../../docs/art/tu-lam/", import.meta.url);
const tam = fs.mkdtempSync(path.join(os.tmpdir(), "tg-chi-duong-"));
afterAll(() => fs.rmSync(tam, { recursive: true, force: true }));

interface Anh {
  w: number;
  h: number;
  data: Uint8Array;
}
const khung: Anh[] = khungChiDuong();
const CAP = ["mũi tên", "dấu đích", "ghim lớn", "ghim nhỏ"];
const sang = (r: number, g: number, b: number) => r * 0.299 + g * 0.587 + b * 0.114;

describe("thẻ UI-20", () => {
  it("ảnh và dòng manifest trong repo khớp bản sinh lại; mã khác của manifest giữ nguyên thứ tự", () => {
    fs.writeFileSync(
      path.join(tam, "manifest.json"),
      JSON.stringify({ phien_ban: 1, ma: { "UI-10": {}, "CT-9": {}, "A-1": {} } }),
    );
    ghiChiDuong(tam);
    ghiChiDuong(tam);
    const m = JSON.parse(fs.readFileSync(path.join(tam, "manifest.json"), "utf8"));
    expect(Object.keys(m.ma)).toEqual(["UI-10", "UI-20", "CT-9", "A-1"]);
    const repo = JSON.parse(fs.readFileSync(new URL("manifest.json", TU_LAM), "utf8"));
    expect(repo.ma["UI-20"]).toEqual(m.ma["UI-20"]);
    expect(m.ma["UI-20"].phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
    expect(
      fs
        .readFileSync(path.join(tam, "UI-20/T.png"))
        .equals(fs.readFileSync(new URL("UI-20/T.png", TU_LAM))),
    ).toBe(true);
  }, 60_000);
});

describe("hình", () => {
  it("không hình nào bị cắt ở mép khung", () => {
    khung.forEach((a, i) => {
      for (let k = 0; k < a.w; k++)
        for (const [x, y] of [
          [k, 0],
          [k, a.h - 1],
          [0, k],
          [a.w - 1, k],
        ])
          // prettier-ignore
          expect([i, x, y, a.data[(y * a.w + x) * 4 + 3]]).toEqual([i, x, y, 0]);
    });
  });

  it.each(CAP.map((t, i) => [t, i] as const))(
    "%s: tới nơi và qua cổng khác nhau ở DÁNG (mặt nạ lệch >= 15 %), không chỉ ở màu",
    (_, i) => {
      const [a, b] = [khung[2 * i], khung[2 * i + 1]];
      let [khac, hop] = [0, 0];
      for (let p = 3; p < a.data.length; p += 4) {
        const [u, v] = [a.data[p] > 127, b.data[p] > 127];
        if (u || v) hop++;
        if (u !== v) khac++;
      }
      expect(khac / hop).toBeGreaterThanOrEqual(0.15);
    },
  );

  it("nổi trên tuyết, cát, cỏ và đêm: nền nào cũng có >= 25 % điểm của hình lệch sáng trên 70", () => {
    for (const nen of [
      [238, 242, 248],
      [214, 170, 104],
      [110, 140, 80],
      [30, 34, 52],
    ])
      // prettier-ignore
      khung.forEach((a, i) => {
        let [ro, n] = [0, 0];
        for (let p = 0; p < a.data.length; p += 4) {
          const al = a.data[p + 3] / 255;
          if (al < 0.5) continue;
          n++;
          const l = sang(a.data[p], a.data[p + 1], a.data[p + 2]);
          if (Math.abs(l - sang(nen[0], nen[1], nen[2])) * al > 70) ro++;
        }
        expect(ro / n, `khung ${i} trên nền ${nen}`).toBeGreaterThanOrEqual(0.25);
      });
  });

  it("mũi ghim và chân cổng chỉ đúng gốc (0, 0)", () => {
    for (const cong of [false, true]) {
      const than = C.ghim(cong).filter((n) => n.a === 1 && n.mau !== 0x1d1409);
      const y = than.flatMap((n) => n.d.filter((_, i) => i % 2));
      expect(Math.max(...y)).toBeCloseTo(0, 6);
    }
  });

  it("giảm chuyển động thì đứng yên; không thì mũi của dấu đích chụm vào rồi về chỗ cũ", () => {
    expect([0, 300, 999].map((t) => C.nhip(t, true))).toEqual([0, 0, 0]);
    expect(C.nhip(700, false)).toBeCloseTo(0.5);
    for (const cong of [false, true]) {
      expect(C.dauDich(cong, 0.5)).not.toEqual(C.dauDich(cong, 0));
      expect(C.dauDich(cong, 1)).toEqual(C.dauDich(cong, 0));
    }
  });
});

describe("chỗ đặt", () => {
  const GOC = Array.from({ length: 720 }, (_, i) => (i * Math.PI) / 360 - Math.PI);
  it.each([30, 50, 90])(
    "mọi hướng, tên nửa bề ngang %d: mũi tên và biển số không đè người, tên, không đè nhau; xoay thì trượt liền",
    (nua) => {
      let truoc = C.choMuiTen(GOC[GOC.length - 1], nua);
      for (const g of GOC) {
        const m = C.choMuiTen(g, nua);
        expect(Math.atan2(m.y + 20, m.x)).toBeCloseTo(g, 5);
        // hộp người + tên, cách tâm mũi tên ít nhất nửa thân mũi tên (12)
        const cach = (x: number, y: number, w: number, h: number) =>
          Math.max(Math.abs(x) - nua - w, C.HOP_NGUOI.tren - y - h, y - h - C.HOP_NGUOI.duoi);
        expect(cach(m.x, m.y, 0, 0), `mũi tên ở ${g}`).toBeGreaterThanOrEqual(12);
        const b = C.choBienSo(g, 34);
        expect(cach(m.x + b.x, m.y + b.y, 24, 9), `biển số ở ${g}`).toBeGreaterThanOrEqual(0);
        // biển số nằm ngoài mũi nhọn (20 + viền)
        const gan = Math.hypot(Math.max(0, Math.abs(b.x) - 24), Math.max(0, Math.abs(b.y) - 9));
        expect(gan).toBeGreaterThanOrEqual(23);
        expect(Math.hypot(m.x - truoc.x, m.y - truoc.y)).toBeLessThan(6);
        truoc = m;
      }
    },
  );
});

describe("hai bút vẽ cùng một hình", () => {
  it("Phaser và canvas nhận cùng điểm, cùng màu, cùng thứ tự; canvas trả lại độ đục", () => {
    const p: string[] = [];
    const c: string[] = [];
    let mau = "";
    C.veNetPhaser(
      {
        fillStyle: (m, a) => (mau = `#${m.toString(16).padStart(6, "0")} ${a}`),
        fillPoints: (d) => p.push(`${mau} ${d.map((q) => `${q.x},${q.y}`).join(" ")}`),
      },
      C.muiTen(true),
      5,
      7,
      2,
    );
    let d: string[] = [];
    const ctx = {
      fillStyle: "",
      globalAlpha: 1,
      beginPath: () => (d = []),
      moveTo: (x: number, y: number) => d.push(`${x},${y}`),
      lineTo: (x: number, y: number) => d.push(`${x},${y}`),
      closePath: () => {},
      fill: () => c.push(`${ctx.fillStyle} ${ctx.globalAlpha} ${d.join(" ")}`),
    };
    C.veNetCanvas(ctx as never, C.muiTen(true), 5, 7, 2);
    expect(c).toEqual(p);
    expect(ctx.globalAlpha).toBe(1);
  });

  it("nới đa giác: hình vuông nới đều bốn phía dù khai theo chiều nào", () => {
    const v = [0, 0, 10, 0, 10, 10, 0, 10];
    const nguoc = [0, 10, 10, 10, 10, 0, 0, 0];
    for (const d of [v, nguoc]) {
      const r = C.noi(d, 2);
      expect([Math.min(...r), Math.max(...r)]).toEqual([-2, 12]);
    }
    expect(toNet([{ d: v, mau: 0xffffff, a: 1 }], 10, 10, 0, 0, 1).data[3]).toBe(255);
  });
});
