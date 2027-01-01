import { BLOCKING, getMap, T } from "@tien-gioi/shared";
import { beforeAll, describe, expect, it } from "vitest";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { BO_CUC } from "./bo-cuc";
import { LOAI, luoiGame, MUON, xepDo } from "./dat-do-rong";
import type { Do } from "./do-lac-ha-rong";
import { kiemBoCuc } from "./kiem";
import { AM_SUONG_RONG } from "./phac-am-suong-rong";
import { HAC_PHONG_RONG } from "./phac-hac-phong-rong";
import { buocTuTram, luoi } from "./phac-rong";
import { vatKhu } from "./vat-khu";

describe.each([HAC_PHONG_RONG, AM_SUONG_RONG])(
  "đồ cảnh đặt trên bản phác $id (KC-58, KC-59)",
  (p) => {
    const [W] = p.moi;
    const g = luoi(p);
    const { do: ds, chan, hong } = xepDo(p, g);

    it("món nào cũng có chỗ, cách chỗ muốn đặt không quá 6 ô, chạy lại ra y hệt", () => {
      expect(hong).toEqual([]);
      const cuoi = ds.slice(-MUON[p.id]!.length);
      for (const [i, [ten, , [x, y]]] of MUON[p.id]!.entries()) {
        expect(cuoi[i]![0]).toBe(ten);
        expect(Math.hypot(cuoi[i]![2][0] - x, cuoi[i]![2][1] - y), `${ten} ${x},${y}`).toBeLessThanOrEqual(6); // prettier-ignore
      }
      expect(xepDo(p, g).do).toEqual(ds);
    });

    it("không đè lên đường; đồ dưới nước nằm gọn trong nước; chân không đè nhau", () => {
      let o = 0;
      for (const [ten, , [x, y]] of ds)
        for (const [l, r, s] of LOAI[ten].chan)
          for (let b = 1; b <= s; b++)
            for (let a = 0; a < r; a++, o++) {
              const t = g[(y - b) * W + Math.round(x + l) + a];
              expect(t, `${ten} ${x},${y}`).not.toBe(T.Dirt);
              if (LOAI[ten].nen === "nuoc") expect(t, `${ten} ${x},${y}`).toBe(T.Water);
            }
      expect(chan.reduce((n, c) => n + c, 0)).toBe(o);
    });

    it("tính cả chân đồ cảnh: vẫn đi bộ từ trạm tới mọi khu, mọi điểm dịch chuyển; không ngăn ra vùng kín", () => {
      const c = g.slice();
      for (const [i, v] of chan.entries()) if (v) c[i] = T.Rock;
      const buoc = buocTuTram(p, c);
      for (const [ten, [x, y]] of [...p.khu, ...p.dichChuyen])
        expect(buoc[Math.floor(y) * W + Math.floor(x)], ten).toBeGreaterThanOrEqual(0);
      const thoang = [...c.keys()].filter((i) => !BLOCKING.has(c[i]!));
      expect(thoang.filter((i) => buoc[i]! >= 0).length / thoang.length).toBeGreaterThan(0.975);
    });
  },
);

it("Khe Gió Hú: vách ghép cụm hai, ba mảnh sát nhau so le một ô; cụm trên dưới hở ít nhất hai ô; cả hai bên đường đều có", () => {
  const vach = xepDo(HAC_PHONG_RONG)
    .do.filter(([t]) => t.startsWith("vach_"))
    .map(([t, , [x, y]]) => ({ x, y, r: LOAI[t].chan[0]![1] }));
  expect(vach.length).toBeGreaterThan(14);
  for (const a of vach) {
    const khac = vach.filter((b) => b !== a);
    const ke = khac.filter((b) => Math.abs(a.x - b.x) === (a.r + b.r) / 2 && Math.abs(a.y - b.y) === 1); // prettier-ignore
    expect(ke.length, `${a.x},${a.y}`).toBeGreaterThanOrEqual(1);
    for (const b of khac)
      if (Math.abs(a.x - b.x) < (a.r + b.r) / 2) expect(Math.abs(a.y - b.y)).toBeGreaterThanOrEqual(5); // prettier-ignore
  }
  // đường qua khe chạy ở cột 157 tới 163
  expect(vach.filter((v) => v.x < 158).length).toBeGreaterThanOrEqual(6);
  expect(vach.filter((v) => v.x > 164 && v.x < 178).length).toBeGreaterThanOrEqual(6);
});

it("chừa cây: quanh chân mọi món một ô, phía trước hai ô", () => {
  const { do: ds, don } = xepDo(HAC_PHONG_RONG);
  for (const [ten, , [x, y]] of ds)
    for (const [l, r] of LOAI[ten].chan.length ? LOAI[ten].chan : [[0, 1]])
      for (let a = -1; a <= r!; a++)
        for (const b of [-2, 0, 1]) {
          const i = (y + b) * 192 + Math.floor(LOAI[ten].chan.length ? Math.round(x + l!) : x) + a;
          expect(don[i], `${ten} ${x},${y} ô ${a},${b}`).toBe(1);
        }
});

it("Ghềnh Sương: dưới chân thác là nước, sau lưng thác là vách đá", () => {
  const g = luoi(AM_SUONG_RONG);
  const [, , [x, y]] = xepDo(AM_SUONG_RONG, g).do.find(([t]) => t === "thac")!;
  const o = (a: number, b: number) => g[(y + b) * 192 + Math.floor(x) + a];
  for (const a of [-1, 0, 1]) {
    expect(o(a, 1)).toBe(T.Water);
    expect(o(a, -5)).toBe(T.Rock);
  }
});

it("Rừng Đước Ngập: cả hàng rễ của mọi đước tổ nằm trong nước", () => {
  const g = luoi(AM_SUONG_RONG);
  const duoc = xepDo(AM_SUONG_RONG, g).do.filter(([t]) => t === "duoc_to");
  expect(duoc.length).toBe(4);
  for (const [, , [x, y]] of duoc)
    for (let a = -4; a < 4; a++) expect(g[(y - 1) * 192 + x + a], `${x},${y}`).toBe(T.Water);
});

describe.each([HAC_PHONG_RONG, AM_SUONG_RONG].map((p) => [p.id, p] as const))(
  "%s mở rộng trong game (mục 144)",
  (id, p) => {
    beforeAll(() => void adoptTiledMapFiles());
    const bc = BO_CUC.find((b) => b.map === id)!;

    it("tệp của game đúng bằng bản phác đã dọn cây; ô chặn của đồ cảnh có đủ trong `walls`", () => {
      const m = getMap(id)!;
      expect([m.def.w, m.def.h]).toEqual(p.moi);
      const g = luoiGame(p);
      const [cw, ch] = p.cu;
      const lech = [...g.keys()].filter((i) => (i % m.def.w >= cw || i >= ch * m.def.w) && g[i] !== m.tiles[i]); // prettier-ignore
      expect(lech).toEqual([]);
      const { do: ds, chan } = xepDo(p);
      expect(bc.ngoai).toHaveLength(ds.length);
      for (const [i, v] of chan.entries())
      if (v) expect(m.circleBlocked(((i % m.def.w) + 0.5) * 32, (Math.floor(i / m.def.w) + 0.5) * 32, 4), `ô ${i}`).toBe(true); // prettier-ignore
    });

    it("không cây nào che trụ dịch chuyển; qua bộ kiểm bố cục", () => {
      const m = getMap(id)!;
      for (const [ten, [x, y]] of p.dichChuyen.slice(1))
        for (let b = -1; b <= 2; b++)
          for (let a = -2; a <= 2; a++)
            expect(
              m.tiles[(Math.floor(y) + b) * m.def.w + Math.floor(x) + a],
              `${ten} ${a},${b}`,
            ).not.toBe(T.Tree);
      expect(kiemBoCuc(bc)).toEqual([]);
    });
  },
);

describe("Hắc Phong: đồ cảnh đặt đúng chỗ (mục 144)", () => {
  beforeAll(() => void adoptTiledMapFiles());
  const bc = BO_CUC.find((b) => b.map === "hac_phong")!;

  it("bộ kiểm bắt được lau sậy lên cạn và vách gió xuống nước", () => {
    const lau = bc.ngoai!.find(([t]) => t === "kc_lau_say")!;
    const vach = bc.ngoai!.find(([t]) => t === "kc_vach_4")!;
    const sai = { ...bc, ngoai: [["kc_lau_say", vach[1], vach[2]], ["kc_vach_4", lau[1], lau[2]]] as Do[] }; // prettier-ignore
    const loi = kiemBoCuc(sai).filter((l) => l.includes("nước"));
    expect(loi).toEqual([
      expect.stringContaining("không ở dưới nước"),
      expect.stringContaining("rơi xuống nước"),
    ]);
    expect(kiemBoCuc(bc)).toEqual([]);
  });

  it("cửa đá: mỗi chân một bóng, lòng cửa không có bóng", () => {
    const cua = vatKhu(bc).find((v) => v.v === "kc_cua_da")!;
    expect(cua.bong![0] + cua.bong![2]).toBeLessThan(cua.x - 32);
    expect(cua.bong2![0] - cua.bong2![2]).toBeGreaterThan(cua.x + 32);
  });
});
