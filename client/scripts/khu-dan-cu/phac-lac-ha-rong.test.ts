/** Bản phác Lạc Hà 160 x 160 (mục 131): phần đang chạy giữ nguyên toạ độ, đất mới đi tới được. */
import { BLOCKING, GameMap, PLAYER_RADIUS, T, TILE, mapDefFromTiled } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { checkTiledMapComplete } from "../../../server/src/systems/map-visual-checks";
import { LAC_HA } from "./bo-cuc";
import { dongTo, TRAN_MB } from "./dong-to";
import { hinhCua, LOAI, NOI } from "./do-lac-ha-rong";
import * as P from "./phac-lac-ha-rong";

const cu = P.tepCu();
const oCu = (cu.layers[0] as { data: number[] }).data;
const g = P.luoi(cu);
const d = P.buocTuTran(g);
const buoc = ([x, y]: readonly [number, number]) => d[Math.floor(y) * P.W + Math.floor(x)]!;

describe("bản phác Lạc Hà 160 x 160", () => {
  it("phần cũ giữ nguyên từng ô tại đúng toạ độ cũ, chỉ mở viền đông, nam và hai mối nối đường", () => {
    const lech: string[] = [];
    for (let y = 0; y < P.CU; y++)
      for (let x = 0; x < P.CU; x++)
        if (g[y * P.W + x] !== oCu[y * P.CU + x]! - 1 && x < P.CU - 3 && y < P.CU - 3) lech.push(`${x},${y}`); // prettier-ignore
    expect(lech).toEqual([]);
  });

  it("tệp Tiled qua bộ kiểm đầy đủ của game; trấn, tường, cổng y như bản cũ", () => {
    const r = checkTiledMapComplete(P.tepBanDo(), { label: "lac_ha", checkReachability: true });
    expect(r.errors).toEqual([]);
    const a = new GameMap(mapDefFromTiled(cu, TILE)).def;
    const b = new GameMap(mapDefFromTiled(P.tepBanDo(), TILE)).def;
    expect([b.w, b.h]).toEqual([160, 160]);
    expect([b.town, b.portals]).toEqual([a.town, a.portals]);
    expect(b.walls!.slice(0, a.walls!.length)).toEqual(a.walls);
    expect(b.walls!.slice(a.walls!.length)).toEqual(P.CHAN.map(([x, y, w, h]) => ({ x, y, w, h })));
  });

  it("hai đường cũ ở rìa đông và nam liền với đường mới: đi hết trên đất hoặc đá, không đứt ô nào", () => {
    const duong = (t: number) => t === T.Dirt || t === T.Stone;
    for (const [ten, dau, dich] of [
      ["đông", [90, 46], [105, 50]],
      ["nam", [45, 91], [42, 108]],
    ] as const) {
      const da = new Set([dau[1] * P.W + dau[0]]);
      for (const k of da)
        for (const m of [k + 1, k - 1, k + P.W, k - P.W])
          // chỉ loang quanh mối nối: đi vòng qua đường kia thì không tính
          if (duong(g[m]!) && Math.hypot((m % P.W) - dau[0], Math.floor(m / P.W) - dau[1]) < 20)
            da.add(m);
      expect(da.has(dich[1] * P.W + dich[0]), ten).toBe(true);
    }
  });

  it("năm khu, điểm dịch chuyển, điểm hái, chỗ kỳ ngộ đều đi bộ tới được; 95% ô trống liền nhau", () => {
    for (const [ten, c] of [...P.KHU, ...P.DICH_CHUYEN]) expect(buoc(c), ten).toBeGreaterThan(0);
    for (const c of [...P.HAI, ...P.KY_NGO]) expect(buoc(c), c.join(",")).toBeGreaterThan(0);
    const thoang = [...g.keys()].filter((i) => !BLOCKING.has(g[i]! as T));
    expect(thoang.filter((i) => d[i]! >= 0).length / thoang.length).toBeGreaterThan(0.95);
  });

  it("`core`, `outerZones`, `waypoints` (mục 131) qua bộ kiểm của `GameMap`; phần cũ giữ nguyên độ nguy hiểm", () => {
    const s = P.soLieu();
    const m = new GameMap({
      ...mapDefFromTiled(P.tepBanDo(), TILE),
      core: s.core,
      outerZones: s.vungQuai.map(({ shape, x, y, w, h }) => ({ monster: "lang", shape, x, y, w, h, count: 1 })), // prettier-ignore
      waypoints: s.dichChuyen,
    });
    const a = new GameMap(mapDefFromTiled(cu, TILE));
    for (let y = 16; y < P.CU * TILE; y += 5 * TILE)
      for (let x = 16; x < P.CU * TILE; x += 5 * TILE)
        expect(m.dangerAt(x, y), `${x},${y}`).toBe(a.dangerAt(x, y));
    expect(m.inSafe(m.waypoint("lac_ha_tran")!.x, m.waypoint("lac_ha_tran")!.y)).toBe(true);
    for (const p of s.dichChuyen) expect(p.id).toMatch(/^lac_ha_[a-z_]+$/);
    for (const c of [...s.diemHai, ...s.kyNgo])
      expect(m.circleBlocked(c.x, c.y, PLAYER_RADIUS), JSON.stringify(c)).toBe(false);
  });

  describe("đồ cảnh năm khu (mục 132)", () => {
    const t = (x: number, y: number) => g[y * P.W + x]! as T;
    const oCua = ([x, y, w, h]: readonly [number, number, number, number]) =>
      Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w)] as const);
    const DIEM = [...P.DICH_CHUYEN.map(([, c]) => c), ...P.HAI, ...P.KY_NGO];

    it("ô chặn là ô nguyên trên đất trống ngoài phần cũ, không đè đường, nước, nhau", () => {
      const da = new Set<number>();
      const loi: string[] = [];
      for (const h of P.CHAN)
        for (const [x, y] of oCua(h)) {
          const k = y * P.W + x;
          const nen = t(x, y);
          const dat = nen === T.Grass || nen === T.TallGrass || (nen === T.Stone && y > 120);
          if (!Number.isInteger(k) || (x < P.CU && y < P.CU) || !dat || da.has(k)) loi.push(`${x},${y}`); // prettier-ignore
          da.add(k);
        }
      expect(loi).toEqual([]);
    });

    it("bề ngang ô chặn khớp chân hình (dư mỗi bên không quá nửa ô)", () => {
      const BONG = new Set([0x5c8244, 0x7c7660, 0x46702e, 0x6a983c, 0x98c058]); // bóng đất và cỏ sát chân
      for (const ten of ["dien_do", "lu_huong", "tuong_gay", "den_da_mieu", "den_da_nga"]) {
        const s = LOAI[ten]!.ve(0, 0).s;
        const xs: number[] = [];
        for (let y = s.h - 6; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y) && !BONG.has(s.rgb(x, y))) xs.push(x); // prettier-ignore
        const nua = (LOAI[ten]!.chan[0] * 16) / 2;
        for (const mep of [s.w / 2 - Math.min(...xs), Math.max(...xs) + 1 - s.w / 2])
          expect(Math.abs(mep - nua), ten).toBeLessThanOrEqual(8);
      }
    });

    it("sen và thuyền nằm trọn trên mặt nước, đồ khác không món nào xuống nước", () => {
      const sen = P.DO.filter(([v]) => v === "sen_ho");
      expect(sen.length).toBeGreaterThan(15);
      for (const d of P.DO) {
        const [ten, x, y] = d;
        const s = hinhCua(d);
        const nua = NOI.includes(ten) ? s.w / 32 - 0.3 : 0.4;
        const cao = ten === "thuyen_sen" ? 1 : NOI.includes(ten) ? s.h / 16 - 0.6 : 0.4;
        for (let b = y - cao; b < y; b += 0.3)
          for (let a = x - nua; a <= x + nua; a += 0.3)
            expect(t(Math.floor(a), Math.floor(b)) === T.Water, `${ten} ${x},${y}`).toBe(NOI.includes(ten)); // prettier-ignore
      }
    });

    it("không món nào che hay chắn điểm dịch chuyển, điểm hái, chỗ kỳ ngộ", () => {
      for (const d of P.DO) {
        const [ten, x, y] = d;
        const s = hinhCua(d);
        for (const [a, b] of DIEM) {
          const che = Math.abs(a - x) < s.w / 32 && b < y && b > y - s.h / 16;
          expect(che, `${ten} ${x},${y} che ${a},${b}`).toBe(false);
        }
      }
      for (const [a, b] of DIEM)
        for (const h of P.CHAN)
          expect(h[0] - 1 < a && a < h[0] + h[2] + 1 && h[1] - 1 < b && b < h[1] + h[3] + 1, `${h} sát ${a},${b}`).toBe(false); // prettier-ignore
    });

    it("Vườn Đào có gần trăm gốc đào, không còn ô cây thường nào lẫn trong hàng", () => {
      const to = P.DO.filter(([v]) => v === "dao_co_thu" || v === "dao_sai_qua").length;
      expect(P.DAO_VUON.length + to).toBeGreaterThanOrEqual(95);
      const lan = [...g.keys()].filter((i) => g[i] === T.Tree && Math.hypot(((i % P.W) - 126) / 24, (Math.floor(i / P.W) - 21) / 14) < 1); // prettier-ignore
      expect(lan).toEqual([]);
    });

    it("thêm vào khu dân cư Lạc Hà vẫn trong trần bộ nhớ hình, đủ mặt mọi món", () => {
      const cay = P.DAO_VUON.map(([x, y]) => ["dao_hoa", x, y] as const);
      const to = dongTo({ ...LAC_HA, ngoai: P.DO, cay: [...LAC_HA.cay, ...cay] });
      expect(to.chinh.mb).toBeLessThanOrEqual(TRAN_MB);
      expect(to.soVat - dongTo(LAC_HA).soVat).toBe(P.DO.length + cay.length);
      const ngoi = to.data.vat.filter((v) => v.v.startsWith("ngoi_vo"));
      expect(ngoi.length).toBe(5);
      for (const v of ngoi) expect(v.z).toBe("dat");
    });
  });
});
