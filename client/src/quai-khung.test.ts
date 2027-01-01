// QUÁI NHIỀU KHUNG (QUYET_DINH_M3 mục 97), CHỜ DUYỆT: `client/scripts/quai-khung/` vẽ, chỉ ra trang duyệt (phương án U). Game KHÔNG đổi.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

interface Mat {
  w: number;
  h: number;
  data: Uint8Array;
  alpha(x: number, y: number): number;
}
interface DongTac {
  id: string;
  khung: number;
  lap: boolean;
}
interface Loai {
  ma: string;
  w: number;
  h: number;
  rieng: string;
  chu_thich: string;
  soDo: { dat: number; saiDi: number; saiChay: number; truDi?: number; truChay?: number };
  /** Loài có xương riêng (rùa, cóc...); vắng thì là bốn chân của `bon-chan.mjs`. */
  xuong?(id: string, k: number): { chan: Chan[]; dau?: [number, number] };
  dinh?: { dung: number; nam: number };
  ve(id: string, k: number): Mat;
}
interface Chan {
  ban: [number, number];
  cham: boolean;
}
// nạp qua biến: tệp `.mjs` không có khai báo kiểu
const nap = async (p: string) =>
  (await import(
    /* @vite-ignore */ new URL(`../scripts/quai-khung/${p}`, import.meta.url).href
  )) as Record<string, unknown>;
const { DONG_TAC, TONG_KHUNG, tuThe } = (await nap("dong-tac.mjs")) as unknown as {
  DONG_TAC: DongTac[];
  TONG_KHUNG: number;
  tuThe(id: string, k: number, sd: unknown): unknown;
};
const { xuong } = (await nap("bon-chan.mjs")) as unknown as {
  xuong(id: string, k: number, sd: unknown): { chan: Chan[] };
};
const { QUAI_KHUNG, dai, ghiTuLam, manifestGame } = (await nap("gen-quai.mjs")) as unknown as {
  QUAI_KHUNG: Record<string, Loai>;
  ghiTuLam(dir: string, o?: { anh?: boolean }): void;
  dai(v: Loai, khung?: Mat[]): { toPNG(): Buffer };
  manifestGame(v: Loai): {
    v: number;
    w: number;
    h: number;
    special: { name: string; everyMs: number };
    attack: { n: number; hit: number };
  } & Record<string, { n: number; ms: number; stride?: number }>;
};
const REPO = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), "tg-quai-khung-"));
afterAll(() => fs.rmSync(tam, { recursive: true, force: true }));

const DU_SO_KHUNG: Record<string, number> = {
  tho: 4,
  di: 6,
  chay: 6,
  danh: 5,
  trung: 2,
  chet: 5,
  rieng: 4,
};

describe("quái nhiều khung", () => {
  it("bộ động tác đủ bảy loại, mỗi loại không ít khung hơn mức người dùng nêu", () => {
    expect(DONG_TAC.map((d) => d.id)).toEqual(Object.keys(DU_SO_KHUNG));
    for (const d of DONG_TAC) expect(d.khung, d.id).toBeGreaterThanOrEqual(DU_SO_KHUNG[d.id]!);
    expect(TONG_KHUNG).toBeLessThanOrEqual(64); // trần `so_khung` của trang duyệt
  });

  // ảnh `U.png` của từng loài so ở ca riêng bên dưới (dùng lại khung đã vẽ)
  it("manifest trong repo đúng là bản bộ sinh ra, và phương án khác của mã được giữ", () => {
    fs.copyFileSync(path.join(REPO, "manifest.json"), path.join(tam, "manifest.json"));
    ghiTuLam(tam, { anh: false });
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const sinh = doc(tam);
    expect(sinh).toEqual(doc(REPO));
    for (const v of Object.values(QUAI_KHUNG)) {
      const chu = (sinh.ma[v.ma].phuong_an as { chu: string }[]).map((x) => x.chu);
      // mã chưa từng có bản tự làm (tự khai `the`) chỉ có U; mã khác phải giữ nguyên T
      expect(chu).toEqual("the" in v ? ["U"] : ["T", "U"]);
      expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    }
  });

  describe.each(Object.entries(QUAI_KHUNG))("%s", (_id, v) => {
    const khung = DONG_TAC.flatMap((d) =>
      Array.from({ length: d.khung }, (_, k) => ({ ten: `${d.id}-${k}`, d, k, f: v.ve(d.id, k) })),
    );

    it("ảnh trong repo đúng từng byte bản bộ sinh ra", () => {
      const anh = dai(
        v,
        khung.map((x) => x.f),
      ).toPNG();
      expect(anh.equals(fs.readFileSync(path.join(REPO, v.ma, "U.png"))), `${v.ma}/U.png`).toBe(
        true,
      );
    });

    it("đúng cỡ khung, không cụt hình ở mép, không chân nào lún dưới mặt đất", () => {
      for (const { ten, d, k, f } of khung) {
        expect([f.w, f.h], ten).toEqual([v.w, v.h]);
        // đầu tụt khỏi khung thì không để lại điểm nào dưới đất cho phép đếm bên dưới thấy
        const dau = v.xuong?.(d.id, k).dau;
        if (dau) expect(dau[1], `${ten}: tâm đầu`).toBeLessThan(v.soDo.dat);
        let cham = 0;
        let lun = 0;
        for (let y = 0; y < f.h; y++)
          for (let x = 0; x < f.w; x++) {
            if (f.alpha(x, y) !== 255) continue;
            if (x === 0 || x === f.w - 1 || y === 0) cham++;
            if (y > v.soDo.dat + 2) lun++;
          }
        expect(cham, `${ten}: điểm ở mép`).toBe(0);
        expect(lun, `${ten}: điểm dưới đất`).toBe(0);
      }
    });

    it("mọi khung trong một động tác khác nhau (không độn khung lặp)", () => {
      for (const d of DONG_TAC) {
        const s = new Set(
          khung.filter((x) => x.d === d).map((x) => Buffer.from(x.f.data).toString("base64")),
        );
        expect(s.size, d.id).toBe(d.khung);
      }
    });

    it("động tác lặp khép kín: khung sau khung cuối trùng khung đầu", () => {
      for (const d of DONG_TAC.filter((x) => x.lap))
        expect(
          Buffer.from(v.ve(d.id, d.khung).data).equals(Buffer.from(v.ve(d.id, 0).data)),
          d.id,
        ).toBe(true);
    });

    it("chân không trượt: lúc chạm đất, bàn chân lùi đều đúng một quãng mỗi khung", () => {
      for (const [id, n, tru, sai] of [
        ["di", 8, v.soDo.truDi ?? 0.62, v.soDo.saiDi],
        ["chay", 6, v.soDo.truChay ?? 0.34, v.soDo.saiChay],
      ] as const) {
        const x = Array.from(
          { length: n + 1 },
          (_, k) => (v.xuong ? v.xuong(id, k) : xuong(id, k, v.soDo)).chan,
        );
        let dem = 0;
        for (let k = 0; k < n; k++)
          for (let c = 0; c < x[k]!.length; c++) {
            const [a, b] = [x[k]![c]!, x[k + 1]![c]!];
            if (!a.cham || !b.cham) continue;
            dem++;
            expect(b.ban[0] - a.ban[0], `${id} khung ${k} chân ${c}`).toBeCloseTo(
              -sai / (n * tru),
              6,
            );
            expect(b.ban[1]).toBeCloseTo(a.ban[1], 6);
          }
        expect(dem, id).toBeGreaterThanOrEqual(4);
      }
    });

    it("chết: nằm hẳn xuống (đỉnh hình thấp hơn nửa khung, loài mai cứng theo số riêng), khung đầu còn đứng", () => {
      const dinh = (f: Mat) => {
        for (let y = 0; y < f.h; y++)
          for (let x = 0; x < f.w; x++) if (f.alpha(x, y) === 255) return y;
        return f.h;
      };
      expect(dinh(v.ve("chet", 0))).toBeLessThan(v.h * (v.dinh?.dung ?? 0.3));
      // nằm xuống chứ không tụt ra ngoài khung: còn ít nhất 55 % số điểm của hình đứng (mang xẹp, lửa tắt thì bớt)
      const dac = (f: Mat) => f.data.filter((a, i) => i % 4 === 3 && a === 255).length;
      expect(dac(v.ve("chet", 5))).toBeGreaterThan(dac(v.ve("tho", 0)) * 0.55);
      expect(dinh(v.ve("chet", 5))).toBeGreaterThan(v.h * (v.dinh?.nam ?? 0.5));
    });
  });

  it("`buoc` trong manifest đúng nhịp chân thật: quãng thân tiến một chu kì khớp bàn chân lùi (client đặt tốc độ khung theo số này)", () => {
    const { ma } = JSON.parse(fs.readFileSync(path.join(REPO, "manifest.json"), "utf-8"));
    for (const [ten, v] of Object.entries(QUAI_KHUNG)) {
      const { buoc } = ma[v.ma].phuong_an.find((p: { chu: string }) => p.chu === "U");
      for (const [id, n] of [
        ["di", 8],
        ["chay", 6],
      ] as const) {
        const x = Array.from(
          { length: n + 1 },
          (_, k) => (v.xuong ? v.xuong(id, k) : xuong(id, k, v.soDo)).chan,
        );
        const lui = x
          .slice(0, n)
          .flatMap((f, k) =>
            f.flatMap((c, i) =>
              c.cham && x[k + 1]![i]!.cham ? [c.ban[0] - x[k + 1]![i]!.ban[0]] : [],
            ),
          );
        const tb = lui.reduce((a, b) => a + b, 0) / lui.length;
        expect(Math.abs(tb * n - buoc[id].quang), `${ten} ${id}`).toBeLessThan(0.06);
      }
    }
  });

  it("manifest GAME của mỗi loài theo hợp đồng client: đủ bảy động tác, quãng chân khớp `buoc`, khung chạm đích có thật", () => {
    const { ma } = JSON.parse(fs.readFileSync(path.join(REPO, "manifest.json"), "utf-8"));
    const THU_TU = ["idle", "walk", "run", "attack", "hurt", "die", "special"];
    for (const [ten, v] of Object.entries(QUAI_KHUNG)) {
      const m = manifestGame(v);
      expect([m.v, m.w, m.h], ten).toEqual([1, v.w, v.h]);
      expect(
        THU_TU.map((d) => m[d]!.n),
        ten,
      ).toEqual(DONG_TAC.map((d) => d.khung));
      const { buoc } = ma[v.ma].phuong_an.find((p: { chu: string }) => p.chu === "U");
      expect([m.walk!.stride, m.run!.stride], ten).toEqual([buoc.di.quang, buoc.chay.quang]);
      expect(m.attack.hit, ten).toBeGreaterThan(0);
      expect(m.attack.hit, ten).toBeLessThan(m.attack.n);
      // đòn chạm khác khung mặc định 3: cóc phóng lưỡi (vươn dài nhất ở khung 2), Linh Viên ném cầu (nổ ở khung 4)
      const lech: Record<string, number> = { doc_thiem: 2, vien_linh: 4 };
      if (ten in lech) expect(m.attack.hit, ten).toBe(lech[ten]);
      // khoảng client nhận (`parseMonMotion`): tên <= 24 ký tự, quãng cách 1 giây..10 phút
      expect(m.special.name.length, ten).toBeLessThanOrEqual(24);
      expect(m.special.name.length, ten).toBeGreaterThan(0);
      expect(m.special.everyMs, ten).toBeGreaterThanOrEqual(1000);
      expect(m.special.everyMs, ten).toBeLessThanOrEqual(600000);
    }
  });

  it("mỗi loài một dáng riêng: bóng hình không trùng nhau (không phải một hình đổi màu)", () => {
    // bóng tám khung đi của mỗi loài chỉ vẽ MỘT lần: vẽ lại theo từng cặp thì chậm theo bình phương số loài
    const loai = Object.entries(QUAI_KHUNG).map(([ten, v]) => ({
      ten,
      co: `${v.w}x${v.h}`,
      bong: Array.from({ length: 8 }, (_, k) => {
        const f = v.ve("di", k);
        return Uint8Array.from({ length: v.w * v.h }, (_, i) =>
          f.alpha(i % v.w, Math.floor(i / v.w)) === 255 ? 1 : 0,
        );
      }),
    }));
    for (const [i, a] of loai.entries())
      for (const b of loai.slice(i + 1)) {
        if (a.co !== b.co) continue;
        let giao = 0;
        let hop = 0;
        for (let k = 0; k < 8; k++) {
          const [fa, fb] = [a.bong[k]!, b.bong[k]!];
          for (let o = 0; o < fa.length; o++) {
            giao += fa[o]! & fb[o]!;
            hop += fa[o]! | fb[o]!;
          }
        }
        expect(giao / hop, `${a.ten} và ${b.ten}`).toBeLessThan(0.85);
      }
  }, 60_000);

  it("tư thế động tác riêng thiếu dữ liệu thì báo lỗi, không vẽ lặng lẽ tư thế đứng", () => {
    expect(() => tuThe("rieng", 0, { saiDi: 1, saiChay: 1, nhac: 1 })).toThrow(/riêng/);
  });
});
