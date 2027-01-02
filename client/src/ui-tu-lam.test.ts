// HÌNH GIAO DIỆN TỰ LÀM CHỜ DUYỆT (lô 4 của 137 mã GIU, mục 89, #2381): `client/scripts/giao-dien/ui.mjs` + `gen-ui.mjs` chỉ ghi ra
// TRANG DUYỆT. UI-05 con trỏ kiếm, UI-09 huy hiệu trạng thái (cả hai ĐÃ vào game ở #2840 sau khi người dùng duyệt 25/12: xem `con-tro-tu-lam.test.ts`, `huy-hieu-vao-game.test.ts`).
// UI-10 phù / dấu của tám hệ còn lại (#3151) duyệt 27/12, cũng đã vào dải huy hiệu của game.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { AMP_ELEMENTS, STATUSES } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá `Surface.toPNG`). */
function decode(b: Buffer): Img {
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
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}

const SCRIPT = fileURLToPath(new URL("../scripts/giao-dien/gen-ui.mjs", import.meta.url));
const UI = fileURLToPath(new URL("../scripts/giao-dien/ui.mjs", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

/** Mã -> [bề rộng khung, số khung, bề cao nếu không vuông]. */
const CASES: [ma: string, n: number, so: number, cao?: number][] = [
  ["UI-05", 32, 3],
  ["UI-09", 20, 16],
  ["UI-10", 20, 16],
  ["UI-11", 24, 17],
  ["UI-12", 24, 4],
  ["UI-13", 12, 4],
  ["UI-14", 24, 24, 32],
];

let outA: string;
let outB: string;
beforeAll(() => {
  outA = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ui-a-"));
  outB = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ui-b-"));
  for (const d of [outA, outB])
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", d], { stdio: "pipe" });
}, 180_000);
afterAll(() => {
  for (const d of [outA, outB]) fs.rmSync(d, { recursive: true, force: true });
});
type Manifest = { ma: Record<string, { phuong_an: Record<string, unknown>[] }> };
const manifest = (dir: string) =>
  JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as Manifest;
/** Khung thứ `k` (vuông, cạnh `n`) của dải `ma`. */
function khung(ma: string, n: number, k: number): Img {
  const t = decode(fs.readFileSync(path.join(outA, ma, "T.png")));
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    data.set(t.data.subarray((y * t.w + k * n) * 4, (y * t.w + (k + 1) * n) * 4), y * n * 4);
  return { w: n, h: n, data };
}
const px = (p: Img, x: number, y: number) =>
  p.data.subarray((y * p.w + x) * 4, (y * p.w + x) * 4 + 4);
/** Danh sách [id, có hại] đọc từ bảng `TRANG_THAI` của ui.mjs, đúng thứ tự khung. */
const trangThai = () =>
  [...fs.readFileSync(UI, "utf-8").matchAll(/id: "([a-z_]+)",\s*hai: (true|false)/g)].map(
    (m) => [m[1]!, m[2] === "true"] as const,
  );

describe("giao diện tự làm: khung chung (UI-05 / UI-09)", () => {
  it.each(CASES)(
    "%s: dải khung đúng cỡ, tất định, tệp trong repo khớp bản sinh, manifest đúng hợp đồng",
    (ma, n, so, cao = n) => {
      const a = fs.readFileSync(path.join(outA, ma, "T.png"));
      expect(a.equals(fs.readFileSync(path.join(outB, ma, "T.png")))).toBe(true);
      expect(a.equals(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png")))).toBe(true);
      const t = decode(a);
      expect([t.w, t.h]).toEqual([n * so, cao]);
      const e = manifest(outA).ma[ma]!;
      expect(e.phuong_an).toHaveLength(1);
      expect(e.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [n, cao],
        so_khung: so,
      });
      expect(String(e.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      expect(manifest(REPO_TU_LAM).ma[ma]).toEqual(e);
    },
  );
  it("script TRANG DUYỆT không ghi vào tài sản của game (chỉ `gen-assets.mjs` ghi), giữ mã khác của manifest", () => {
    for (const f of [SCRIPT, UI])
      expect(fs.readFileSync(f, "utf-8")).not.toMatch(/client\/public|public\/assets/);
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ui-c-"));
    try {
      fs.writeFileSync(
        path.join(d, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "X-99": { phuong_an: [] } } }),
      );
      execFileSync(process.execPath, [SCRIPT, "--tu-lam", d], { stdio: "pipe" });
      expect(manifest(d).ma["X-99"]).toEqual({ phuong_an: [] });
    } finally {
      fs.rmSync(d, { recursive: true, force: true });
    }
  });
});

describe("UI-05 con trỏ kiếm", () => {
  it("điểm bấm (1, 1) nằm ĐÚNG mũi kiếm ở cả ba trạng thái (đổi trạng thái không lệch chỗ bấm)", () => {
    for (let k = 0; k < 3; k++) {
      const p = khung("UI-05", 32, k);
      expect(px(p, 1, 1)[3]).toBe(255);
      // không có điểm đặc nào khác ở trên / trái mũi quá 1 px viền
      let xMin = 32;
      let yMin = 32;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++)
          if (px(p, x, y)[3]! > 0) {
            xMin = Math.min(xMin, x);
            yMin = Math.min(yMin, y);
          }
      expect([xMin, yMin]).toEqual([0, 0]);
    }
  });
  it("đọc được trên nền sáng LẪN nền tối (có viền sẫm và lõi sáng); ba trạng thái khác nhau: rực vàng / vòng cấm đỏ", () => {
    const dem = (k: number, f: (r: number, g: number, b: number) => boolean) => {
      const p = khung("UI-05", 32, k);
      let n = 0;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          const [r, g, b, a] = px(p, x, y);
          if (a === 255 && f(r!, g!, b!)) n++;
        }
      return n;
    };
    for (let k = 0; k < 3; k++) {
      expect(dem(k, (r, g, b) => r + g + b < 150)).toBeGreaterThanOrEqual(60);
      expect(dem(k, (r, g, b) => r + g + b > 480)).toBeGreaterThanOrEqual(25);
    }
    const vang = (r: number, g: number, b: number) => r > 190 && g > 130 && b < 120;
    expect(dem(1, vang)).toBeGreaterThanOrEqual(dem(0, vang) + 40);
    const cam = (r: number, g: number, b: number) => r > 200 && g < 120 && b < 110;
    expect(dem(2, cam)).toBeGreaterThanOrEqual(60);
    expect(dem(0, cam)).toBeLessThan(10);
  });
});

describe("UI-09 huy hiệu trạng thái", () => {
  it("phủ MỌI trạng thái không theo hệ của shared (thêm trạng thái mới mà quên hình thì đỏ), cờ có hại khớp shared", () => {
    const co = trangThai();
    expect(co).toHaveLength(16);
    const khongHe = STATUSES.filter((s) => !/^(amp|mark)_/.test(s.id)).map((s) => s.id);
    expect(
      co
        .map(([id]) => id)
        .filter((id) => !/^(amp|mark)_/.test(id))
        .sort(),
    ).toEqual(khongHe.sort());
    for (const [id, hai] of co)
      expect([id, STATUSES.find((s) => s.id === id)?.harmful]).toEqual([id, hai]);
  });
  it("có hại / có lợi phân biệt bằng HÌNH ĐẾ (góc vuông vát với mấu dưới / tròn với mấu trên), không chỉ bằng màu", () => {
    trangThai().forEach(([id, hai], k) => {
      const p = khung("UI-09", 20, k);
      const co = (x: number, y: number) => px(p, x, y)[3] === 255;
      expect([id, co(9, 0), co(9, 19)]).toEqual([id, !hai, hai]);
      expect([id, co(3, 2), co(16, 17)]).toEqual([id, hai, hai]);
    });
  });
  it("mỗi hình một DÁNG riêng: mặt nạ hình (khác màu đế) của hai trạng thái bất kỳ lệch >= 25 điểm", () => {
    const mat = trangThai().map(([, hai], k) => {
      const p = khung("UI-09", 20, k);
      const nen = hai ? ["58,22,26", "38,12,18"] : ["20,52,40", "10,32,25"];
      const m: boolean[] = [];
      for (let y = 4; y < 16; y++)
        for (let x = 4; x < 16; x++) m.push(!nen.includes([...px(p, x, y)].slice(0, 3).join()));
      expect(m.filter(Boolean).length).toBeGreaterThanOrEqual(40);
      return m;
    });
    for (let a = 0; a < mat.length; a++)
      for (let b = a + 1; b < mat.length; b++)
        expect(mat[a]!.filter((v, i) => v !== mat[b]![i]).length).toBeGreaterThanOrEqual(25);
  });
  it("khiên và tụ lực (vòng đồng tâm) khác TÔNG chứ không chỉ khác dáng (góp ý B #2498): khiên lam, tụ lực trắng ngà ấm", () => {
    const tong = (id: string) => {
      const p = khung(
        "UI-09",
        20,
        trangThai().findIndex(([x]) => x === id),
      );
      let s = 0;
      let n = 0;
      for (let y = 4; y < 16; y++)
        for (let x = 4; x < 16; x++) {
          const [r, g, b] = px(p, x, y);
          if (r! + g! + b! < 300) continue; // nền đế
          s += r! - b!;
          n++;
        }
      expect(n).toBeGreaterThanOrEqual(30);
      return s / n;
    };
    expect(tong("shield")).toBeLessThan(-40);
    expect(tong("windup")).toBeGreaterThan(20);
  });
});

describe("UI-10 phù hệ / dấu hệ của tám hệ còn thiếu (#3151)", () => {
  /** Thứ tự khung: mỗi hệ một cặp phù, dấu; bỏ Hỏa vì đã có ở UI-09. */
  const HE = AMP_ELEMENTS.filter((h) => h !== "hoa");
  const mau = (p: Img, x: number, y: number) => [...px(p, x, y)].join();
  /** Khung mẫu Hỏa đã duyệt: 14 = phù, 15 = dấu. */
  const hoa = (dau: number) => khung("UI-09", 20, 14 + dau);

  it("cùng thứ tự hệ với shared, đủ phù + dấu cho mọi hệ (cộng Hỏa của UI-09), chú thích nêu đủ tám hệ", () => {
    const nguon = fs.readFileSync(UI.replace("ui.mjs", "huy-hieu-he.mjs"), "utf-8");
    const co = [...nguon.matchAll(/^ {2}([a-z]+): \{$/gm)].map((m) => m[1]);
    expect(co).toEqual(HE);
    const ids = [...trangThai().map(([id]) => id), ...HE.flatMap((h) => [`amp_${h}`, `mark_${h}`])];
    expect(ids.sort()).toEqual(STATUSES.map((s) => s.id).sort());
    const chu = String(manifest(outA).ma["UI-10"]!.phuong_an[0]!.chu_thich);
    for (const t of ["kim", "mộc", "thuỷ", "thổ", "băng", "phong", "lôi", "âm"])
      expect(chu).toContain(t);
  });

  it("đúng khuôn mẫu Hỏa đã duyệt: đế y hệt, viền giấy và mặt giấy của phù y hệt, vòng ấn của dấu cùng chỗ", () => {
    HE.forEach((he, i) => {
      for (const dau of [0, 1]) {
        const [p, q] = [khung("UI-10", 20, i * 2 + dau), hoa(dau)];
        for (let y = 0; y < 20; y++)
          for (let x = 0; x < 20; x++) {
            const trong = x >= 4 && x < 16 && y >= 4 && y < 16;
            const giay = x >= 6 && x < 14 && !(x >= 7 && x < 13 && y >= 8 && y < 14); // ngoài ô 6x6 của hình hệ
            const an = giay && y === 6 && (x === 9 || x === 10); // đầu ấn mang màu của hệ
            if (!trong || (!dau && giay && !an))
              expect([he, dau, x, y, mau(p, x, y)]).toEqual([he, dau, x, y, mau(q, x, y)]);
          }
        const nen = ["58,22,26,255", "38,12,18,255"];
        if (!dau)
          for (const x of [9, 10]) expect(mau(p, x, 6), `${he}: đầu ấn`).not.toBe(mau(p, 8, 6)); // prettier-ignore
        // vòng ấn và bốn mấu: mọi điểm ở rìa của mẫu Hỏa đều có nét
        else {
          let vong = 0;
          for (let y = 4; y < 16; y++)
            for (let x = 4; x < 16; x++) {
              if (Math.hypot(x - 9.5, y - 9.5) < 4.2 || nen.includes(mau(q, x, y))) continue;
              vong++;
              expect(nen, `${he}: vòng ấn hở ở ${x},${y}`).not.toContain(mau(p, x, y));
            }
          expect(vong).toBeGreaterThanOrEqual(32);
        }
      }
    });
  });

  it("phân biệt được bằng HÌNH chứ không chỉ bằng màu: hình hệ của hai hệ bất kỳ (cả Hỏa) lệch nhau đủ nhiều", () => {
    for (const dau of [0, 1]) {
      const [a0, b0, n] = dau ? [6, 6, 8] : [7, 8, 6];
      const nen = dau ? ["58,22,26,255", "38,12,18,255"] : ["255,240,192,255"];
      const hinh = [hoa(dau), ...HE.map((_h, i) => khung("UI-10", 20, i * 2 + dau))].map(
        (p) =>
        Array.from({ length: n * n }, (_, i) => !nen.includes(mau(p, a0 + (i % n), b0 + Math.floor(i / n)))), // prettier-ignore
      );
      for (const h of hinh) expect(h.filter(Boolean).length).toBeGreaterThanOrEqual(12);
      for (let a = 0; a < hinh.length; a++)
        for (let b = a + 1; b < hinh.length; b++)
          expect(
            hinh[a]!.filter((v, i) => v !== hinh[b]![i]).length,
            `${dau ? "dấu" : "phù"} ${["hoa", ...HE][a]} / ${["hoa", ...HE][b]}`,
          ).toBeGreaterThanOrEqual(dau ? 12 : 8);
    }
  });

  it("nét chính đủ tương phản với giấy / nền sẫm (>= 2:1 trên giấy, >= 4:1 trên nền dấu)", () => {
    const sang = (c: Uint8Array) => {
      const [r, g, b] = [...c].slice(0, 3).map((v) => {
        const u = v / 255;
        return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ti = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    HE.forEach((he, i) => {
      const [phu, dau] = [khung("UI-10", 20, i * 2), khung("UI-10", 20, i * 2 + 1)];
      const giay = sang(px(phu, 7, 5));
      const net: number[] = [];
      for (let y = 8; y < 14; y++)
        for (let x = 7; x < 13; x++)
          if (mau(phu, x, y) !== mau(phu, 7, 5)) net.push(ti(sang(px(phu, x, y)), giay));
      expect(Math.min(...net), `phù ${he}`).toBeGreaterThanOrEqual(2);
      const nen = sang(Uint8Array.from([58, 22, 26]));
      let ro = 0;
      for (let y = 6; y < 14; y++)
        for (let x = 6; x < 14; x++) if (ti(sang(px(dau, x, y)), nen) >= 4) ro++;
      expect(ro, `dấu ${he}`).toBeGreaterThanOrEqual(12);
    });
  });
});

describe("UI-11 biểu tượng menu (#3889)", () => {
  const nguon = fs.readFileSync(UI.replace("ui.mjs", "menu.mjs"), "utf-8");
  const MUC = [...nguon.matchAll(/id: "([a-z_]+)", nhan: "([^"]+)"/g)].map((m) => [m[1]!, m[2]!]);
  const N = 24;
  const net = (k: number) => khung("UI-11", N, k);
  /** Điểm đặc không phải viền mực. */
  const ruot = (p: Img) =>
    Array.from({ length: N * N }, (_, i) => {
      const [r, g, b, a] = px(p, i % N, Math.floor(i / N));
      return a === 255 && !(r === 20 && g === 16 && b === 12);
    });

  it("đủ năm thẻ đáy đứng đầu rồi tới các ô Menu, tên không trùng, chú thích nêu đủ nhãn", () => {
    const ids = MUC.map(([id]) => id);
    expect(ids).toHaveLength(17);
    expect(new Set(ids).size).toBe(17);
    expect(ids.slice(0, 5)).toEqual(["dao_the", "cong_phap", "tui_do", "nhiem_vu", "dong"]);
    const chu = String(manifest(outA).ma["UI-11"]!.phuong_an[0]!.chu_thich);
    for (const [, nhan] of MUC) expect(chu).toContain(nhan!.toLowerCase());
  });

  it("vừa khung: hình lấp đủ ô (cạnh dài >= 18) và không chạm mép tới mức viền bị cắt", () => {
    MUC.forEach(([id], k) => {
      const r = ruot(net(k));
      const xs = r.flatMap((v, i) => (v ? [i % N] : []));
      const ys = r.flatMap((v, i) => (v ? [Math.floor(i / N)] : []));
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      expect(Math.max(x1 - x0, y1 - y0) + 1, id).toBeGreaterThanOrEqual(18);
      expect([id, x0 >= 1, y0 >= 1, x1 <= N - 2, y1 <= N - 2]).toEqual([
        id,
        true,
        true,
        true,
        true,
      ]);
    });
  });

  it("nổi trên nền bảng tối: phần sáng (>= 3:1 với #1d1a16) chiếm ít nhất một phần ba hình", () => {
    const sang = (c: Uint8Array | number[]) => {
      const [r, g, b] = [...c].slice(0, 3).map((v) => {
        const u = v / 255;
        return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const nen = sang([0x1d, 0x1a, 0x16]);
    MUC.forEach(([id], k) => {
      const p = net(k);
      const r = ruot(p);
      const ro = r.filter(
        (v, i) => v && (sang(px(p, i % N, Math.floor(i / N))) + 0.05) / (nen + 0.05) >= 3,
      ).length;
      expect(ro / r.filter(Boolean).length, id).toBeGreaterThanOrEqual(1 / 3);
    });
  });

  it("nhận ra bằng DÁNG chứ không chỉ bằng màu: bóng của hai hình bất kỳ lệch >= 60 điểm (có tiếng / tắt tiếng: >= 25)", () => {
    const r = MUC.map((_, k) => ruot(net(k)));
    for (let a = 0; a < r.length; a++)
      for (let b = a + 1; b < r.length; b++) {
        const cap = `${MUC[a]![0]} / ${MUC[b]![0]}`;
        expect(r[a]!.filter((v, i) => v !== r[b]![i]).length, cap).toBeGreaterThanOrEqual(
          cap === "am_thanh / am_thanh_tat" ? 25 : 60,
        );
      }
  });
});

describe("UI-12 ô số liệu và UI-13 dấu nhỏ (#3889 lô 2)", () => {
  const nguon = fs.readFileSync(UI.replace("ui.mjs", "so-lieu.mjs"), "utf-8");
  const TEN = [...nguon.matchAll(/id: "([a-z_]+)",\s*nhan: "([^"]+)"/g)].map((m) => m[2]!);
  const MUC = "20,16,12,255";
  const DAI = [
    ["UI-12", 24, TEN.slice(0, 4)],
    ["UI-13", 12, TEN.slice(4)],
  ] as const;
  /** Điểm đặc không phải viền mực. */
  const ruot = (ma: string, n: number, k: number) => {
    const p = khung(ma, n, k);
    return Array.from({ length: n * n }, (_, i) => {
      const c = px(p, i % n, Math.floor(i / n));
      return c[3] === 255 && [...c].join() !== MUC;
    });
  };

  it("chú thích nêu đủ nhãn của từng khung", () => {
    for (const [ma, , ten] of DAI) {
      expect(ten).toHaveLength(4);
      for (const t of ten)
        expect(String(manifest(outA).ma[ma]!.phuong_an[0]!.chu_thich)).toContain(t.toLowerCase());
    }
  });

  it.each(DAI)(
    "%s: lấp đủ ô, mọi nét đều có viền mực bọc ngoài (không bị mép khung cắt)",
    (ma, n, ten) => {
      ten.forEach((t, k) => {
        const p = khung(ma, n, k);
        const r = ruot(ma, n, k);
        const o = r.flatMap((v, i) => (v ? [[i % n, Math.floor(i / n)] as const] : []));
        const canh = (j: 0 | 1) => Math.max(...o.map((c) => c[j])) - Math.min(...o.map((c) => c[j])) + 1; // prettier-ignore
        expect(Math.max(canh(0), canh(1)), t).toBeGreaterThanOrEqual(n * 0.75);
        const ho = o.filter(([x, y]) =>
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => {
          const [u, v] = [x + a!, y + b!];
          return u < 0 || v < 0 || u >= n || v >= n || px(p, u, v)[3] === 0;
        }),
      ); // prettier-ignore
        expect(ho, `${t}: nét hở viền`).toEqual([]);
      });
    },
  );

  it.each(DAI)("%s: hai hình bất kỳ khác DÁNG, không chỉ khác màu", (ma, n, ten) => {
    const r = ten.map((_, k) => ruot(ma, n, k));
    for (let a = 0; a < r.length; a++)
      for (let b = a + 1; b < r.length; b++)
        expect(
          r[a]!.filter((v, i) => v !== r[b]![i]).length,
          `${ten[a]} / ${ten[b]}`,
        ).toBeGreaterThanOrEqual(n === 24 ? 60 : 24);
  });

  it("tốt hơn chỉ LÊN, kém hơn chỉ XUỐNG: hàng rộng nhất nằm ở nửa trên / nửa dưới", () => {
    const rong = (k: number) => {
      const r = ruot("UI-13", 12, k);
      const hang = Array.from({ length: 12 }, (_, y) => r.slice(y * 12, y * 12 + 12).filter(Boolean).length); // prettier-ignore
      return hang.indexOf(Math.max(...hang));
    };
    expect(TEN.slice(4, 6)).toEqual(["Tốt hơn", "Kém hơn"]);
    expect([rong(0), rong(1)]).toEqual([5, 6]);
  });
});

describe("UI-14 cờ hiệu tông môn (#3889 lô 2)", () => {
  const [W, H, NEN, HINH] = [24, 32, 18, 6];
  let t: Img;
  beforeAll(() => {
    t = decode(fs.readFileSync(path.join(outA, "UI-14", "T.png")));
  });
  const diem = (k: number, x: number, y: number) => [...px(t, k * W + x, y)];
  const dac = (k: number) =>
    Array.from({ length: W * H }, (_, i) => diem(k, i % W, Math.floor(i / W))[3] === 255);
  /** Vải và viền vàng, bỏ viền mực: trên nền tối viền mực chìm mất, đuôi cờ chỉ có mực thì coi như không có. */
  const vai = (k: number) =>
    dac(k).map(
      (v, i) =>
        v &&
        diem(k, i % W, Math.floor(i / W))
          .slice(0, 3)
          .join() !== "20,16,12",
    );
  /** Phần chỉ sáng của hình thêu (bỏ bóng mực: khe giữa các cánh sen là bóng, tính vào thì sen thành một khối). */
  const theu = (h: number) =>
    dac(NEN + h).map((v, i) => v && diem(NEN + h, i % W, Math.floor(i / W))[0]! > 200);
  const sang = (c: number[]) => {
    const [r, g, b] = c.slice(0, 3).map((v) => {
      const u = v / 255;
      return u <= 0.03928 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };

  it("hình thêu nằm trọn trong vải của MỌI nền, tương phản với vải >= 3:1", () => {
    for (let h = 0; h < HINH; h++)
      for (let n = 0; n < NEN; n++) {
        const vai = dac(n);
        dac(NEN + h).forEach((v, i) => {
          if (!v) return;
          const [x, y] = [i % W, Math.floor(i / W)];
          expect(vai[i], `hình ${h} lọt ra ngoài nền ${n} ở ${x},${y}`).toBe(true);
          const c = diem(NEN + h, x, y);
          if (c[0]! > 200)
            expect((sang(c) + 0.05) / (sang(diem(n, x, y)) + 0.05), `${h}/${n}`).toBeGreaterThanOrEqual(3); // prettier-ignore
        });
      }
  });

  it("sáu hình thêu khác DÁNG (phần chỉ sáng lệch >= 40 điểm); ba kiểu đuôi cờ của cùng một màu cũng khác dáng", () => {
    const khac = (a: boolean[], b: boolean[]) => a.filter((v, i) => v !== b[i]).length;
    for (let a = 0; a < HINH; a++)
      for (let b = a + 1; b < HINH; b++)
        expect(khac(theu(a), theu(b)), `${a}/${b}`).toBeGreaterThanOrEqual(40);
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) expect(khac(dac(a!), dac(b!)), `đuôi ${a}/${b}`).toBeGreaterThanOrEqual(20); // prettier-ignore
  });

  it("đuôi cờ lên xuống bằng VẢI chứ không chỉ bằng viền mực: bỏ viền thì mép dưới vẫn chênh >= 4 hàng", () => {
    for (let k = 0; k < NEN; k++) {
      const v = vai(k);
      const day = Array.from({ length: 14 }, (_, x) =>
        Math.max(...v.flatMap((c, i) => (c && i % W === x + 5 ? [Math.floor(i / W)] : []))),
      );
      expect(Math.max(...day) - Math.min(...day), `nền ${k}`).toBeGreaterThanOrEqual(4);
    }
  });

  it("sáu màu vải phân biệt được: màu giữa vải của hai màu bất kỳ lệch >= 60", () => {
    const mau = Array.from({ length: 6 }, (_, i) => diem(i * 3, 11, 5));
    for (let a = 0; a < 6; a++)
      for (let b = a + 1; b < 6; b++)
        expect(
          Math.hypot(...[0, 1, 2].map((k) => mau[a]![k]! - mau[b]![k]!)),
          `${a}/${b}`,
        ).toBeGreaterThanOrEqual(60);
  });
});
