// Cảnh điểm nhấn (`free`: cổng, đình, đèn, tượng) của bản đồ VẼ RIÊNG: thảm hoa dày không được chiếm chỗ (QUYET_DINH_M3 mục 100, bãi cỏ trống).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { sceneryFromPackJson } from "./scenery-pack";
import { FREE_SPACING, npcSpotsOf, placeScenery } from "./scenery-place";
import type { ScenerySet } from "./scenery-types";

const doc = (id: string) =>
  JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL(`../../../public/packs/map-${id}/scenery.json`, import.meta.url)),
      "utf8",
    ),
  );
const set = (r: unknown, id: string): ScenerySet =>
  placeScenery(getMap(id)!, sceneryFromPackJson(r, id)!.catalog, "high", npcSpotsOf(id));

// cột cuối: số cảnh ít nhất để ca so sánh không rỗng (Hắc Phong ít chỗ đặt: 12 cảnh; Lạc Hà còn 5 vì khu dân cư không rải gì trong trấn, mục 114)
describe.each([
  ["ho_lam_hai", "ho_lam_hai.canh.cong_da_hoi_coc", 20],
  ["u_hung_linh", "u_hung_linh.canh.cong_hoi_linh", 20],
  ["liet_ho_hoang", "liet_ho_hoang.canh.cong_xa_go", 20],
  ["linh_vien_son", "linh_vien_son.canh.cong_chua", 20],
  ["lac_ha", "lac_ha.canh.cong_go_bac_mon", 4],
  ["hac_phong", "hac_phong.canh.cong_don_gio", 10],
  ["am_suong", "am_suong.canh.cong_ven_dam", 10],
  ["han_van", "han_van.canh.cong_doi_tuyet", 10],
  ["lang_hoang", "lang_hoang.canh.cong_so_soi", 10],
  ["kiem_trach", "kiem_trach.canh.cong_ai_kiem_gay", 10],
  ["trieu_khu", "trieu_khu.canh.cong_phao_chuong", 10],
  ["u_hon_dien", "u_hon_dien.canh.cong_dia_sao", 10],
  ["uy_van", "uy_van.canh.cong_uy_van", 10],
  ["ma_xa_hoang", "ma_xa_hoang.canh.cong_da_hoang", 10],
  ["thien_mon_ha", "thien_mon_ha.canh.cong_bang_cuoi", 10],
  ["bi_canh_linh_hu", "bi_canh_linh_hu.canh.cong_da_ngoc_vao", 5],
])("cảnh điểm nhấn (%s thật)", (id, cong, itNhat) => {
  const nhan = (s: ScenerySet) =>
    s.floor.filter((p) => p.kind.free).map((p) => `${p.kind.id}@${p.x},${p.y}`);

  it("thảm dày tới đâu cũng không lấy chỗ của cổng / đình / tượng", () => {
    expect(nhan(set(doc(id), id)).some((t) => t.startsWith(cong))).toBe(true);
    // bỏ cụm: cụm rải SAU thảm nên chỗ của nó được phép đổi theo thảm
    const rai = (matDo?: string) => {
      const r = doc(id);
      r.clusters = [];
      for (const k of r.kinds) if (matDo && k.id.includes(".tham.")) k.density = matDo;
      return nhan(set(r, id));
    };
    expect(rai().length).toBeGreaterThan(itNhat);
    expect(rai("day")).toEqual(rai());
  });

  it("hai công trình cùng loại rộng từ 2 ô cách nhau ít nhất FREE_SPACING", () => {
    const f = set(doc(id), id).floor.filter((p) => p.kind.free && p.kind.w >= 2);
    for (const [i, a] of f.entries())
      for (const b of f.slice(i + 1))
        if (a.kind.id === b.kind.id)
          expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))).toBeGreaterThanOrEqual(
            FREE_SPACING,
          );
  });
});
