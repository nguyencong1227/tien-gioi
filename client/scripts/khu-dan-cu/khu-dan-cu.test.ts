import { beforeAll, describe, expect, it } from "vitest";
import { getMap, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { BO_CUC, LAC_HA, UY_VAN, type BoCuc } from "./bo-cuc";
import { dongTo, TRAN_MB } from "./dong-to";
import { kiemBoCuc } from "./kiem";
import { phoiCanh } from "./phoi-canh";

beforeAll(() => void adoptTiledMapFiles());

/** Phần thân người (28 x 40 px, chân ở `y`) bị các hình đứng TRƯỚC che, 0..1. */
function che(ds: ReturnType<typeof phoiCanh>["ds"], px: number, py: number, boQua?: string) {
  let n = 0;
  const truoc = ds.filter(
    (d) =>
      d.z > py + 18 &&
      d.ai !== boQua &&
      d.x < px + 14 &&
      d.x + d.s.w > px - 14 &&
      d.y < py + 20 &&
      d.y + d.s.h > py - 20,
  );
  for (let y = -20; y < 20; y++)
    for (let x = -14; x < 14; x++)
      if (truoc.some((d) => d.s.alpha(Math.floor(px + x - d.x), Math.floor(py + y - d.y)) > 200))
        n++;
  return n / (28 * 40);
}

describe("bố cục khu dân cư (mục 114)", () => {
  for (const bc of BO_CUC) {
    it(`${bc.map}: đường, cổng, NPC, tường đều đúng trên địa hình thật`, () => {
      expect(kiemBoCuc(bc)).toEqual([]);
    });
    it(`${bc.map}: NPC, điểm hồi sinh và chỗ hiện ra ở cổng không bị nhà, cây che`, () => {
      const { ds } = phoiCanh(bc, false); // chỉ cần các hình, không cần nền
      const cho: [string, number, number][] = Object.entries(bc.npc).map(([id, [x, y]]) => [
        id,
        x * TILE,
        y * TILE,
      ]);
      const m = getMap(bc.map)!;
      cho.push(["hồi sinh", m.townPx.x, m.townPx.y]);
      for (const c of m.portals) {
        const moi = bc.hienRa?.[c.id];
        if (moi) cho.push([c.id, moi[0] * TILE, moi[1] * TILE]);
        else cho.push([c.id, c.spawn.x, c.spawn.y]);
      }
      expect(
        cho
          .filter(([id, x, y]) => che(ds, x, y, id) > 0.1)
          .map(([id, x, y]) => `${id} ${che(ds, x, y, id).toFixed(2)}`),
      ).toEqual([]);
    }, 60_000);
  }
  it.each(BO_CUC.map((bc) => [bc.map, bc] as const))(
    "%s: cả khu vừa một tờ nhỏ, khung không đè nhau, không ra ngoài tờ",
    (_ten, bc) => {
      const { rong, cao, cho, mb, soVat } = dongTo(bc);
      expect(mb).toBeLessThanOrEqual(TRAN_MB);
      expect(Math.max(rong, cao)).toBeLessThanOrEqual(2048);
      expect(cho.length).toBeLessThan(soVat); // hình trùng chỉ giữ một bản
      cho.forEach((a, i) => {
        expect(a.x + a.s.w <= rong && a.y + a.s.h <= cao, a.ten).toBe(true);
        for (const b of cho.slice(i + 1))
          expect(
            a.x < b.x + b.s.w && b.x < a.x + a.s.w && a.y < b.y + b.s.h && b.y < a.y + a.s.h,
            `${a.ten} đè ${b.ten}`,
          ).toBe(false);
      });
    },
  );
  it("bộ kiểm có răng: mỗi lỗi cố ý đều bị bắt", () => {
    const thu = (bc: BoCuc, co: string) => expect(kiemBoCuc(bc).join("\n")).toContain(co);
    thu(
      { ...LAC_HA, npc: { ...LAC_HA.npc, tho_ren: [41, 52] } },
      "tho_ren đứng chỗ không tới được",
    );
    thu(
      { ...LAC_HA, npc: { ...LAC_HA.npc, tho_ren: [38.5, 54.8] } },
      "tên tho_ren chồng tên tong_cam_nhi",
    );
    thu({ ...LAC_HA, nha: LAC_HA.nha.filter((c) => c.v !== "tuong_ngang") }, "ranh giới hở");
    thu({ ...LAC_HA, nha: LAC_HA.nha.filter((c) => c.v !== "cau") }, "bị chặn");
    thu({ ...UY_VAN, hienRa: { uy_van_nam: [64, 90] } }, "chỗ hiện ra");
    thu({ ...LAC_HA, cay: [["dao_hoa", 56.5, 58]] }, "dao_hoa ở 56.5,58 không đứng trên đất");
    thu({ ...UY_VAN, duong: [[61, 84, 2, 5]] }, "hẹp hơn 3 ô");
  });
});
