import { beforeAll, describe, expect, it } from "vitest";
import { adoptTiledMaps, getMap, TILE } from "@tien-gioi/shared";
import {
  GATE_MAP,
  GATE_NPC,
  GATE_SHEET,
  gateHides,
  gatePlace,
} from "../../src/gfx/dungeon-gate/gate-art";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { CLOSED_TILED_MAP_FILES } from "../../../shared/src/map-files-closed";
import { BO_CUC, CHAN_DO, chanDo, LAC_HA, UY_VAN, type BoCuc } from "./bo-cuc";
import { dongTo, TRAN_MB, veTo } from "./dong-to";
import { run } from "./gen-khu-dan-cu";
import { kiemBoCuc } from "./kiem";
import { phoiCanh } from "./phoi-canh";
import { Surface } from "../avatar/surface.mjs";
import { bongDo, khungYen, vatKhu } from "./vat-khu";

beforeAll(() => {
  adoptTiledMapFiles();
  adoptTiledMaps(CLOSED_TILED_MAP_FILES); // Hàn Giao Lĩnh chưa mở cổng nhưng hình đã có
});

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

describe("bóng của đồ trấn (#3363)", () => {
  /** Hình 60 x 40, mặt đất ở hàng 38; mỗi khối [x0, x1, y0] đặc từ `y0` xuống đất. */
  const hinh = (...khoi: [number, number, number, number?][]) => {
    const s = new Surface(60, 40);
    for (const [x0, x1, y0, y1 = 38] of khoi)
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.set(x, y, 0xffffff);
    return s;
  };
  const neo = [30, 38] as const;
  it("hai chân cách xa: mỗi chân một bóng, lật ngang thì bóng lật theo", () => {
    const s = hinh([0, 9, 0], [50, 53, 0]);
    expect(bongDo(s, neo, 1000, 500)).toEqual({
      bong: [950, 500, 16, 6],
      bong2: [1044, 500, 10, 6],
    });
    expect(bongDo(s, neo, 1000, 500, true)).toEqual({
      bong: [1050, 500, 16, 6],
      bong2: [956, 500, 10, 6],
    });
  });
  it("một khối, hai chân sát nhau, hay thân đặc chỉ hở mặt đất một chút: một bóng ở giữa", () => {
    const mot = { bong: [1000, 500, 26, 7] };
    expect(bongDo(hinh([5, 55, 0]), neo, 1000, 500)).toEqual(mot);
    expect(bongDo(hinh([20, 25, 0], [35, 40, 0]), neo, 1000, 500)).toEqual(mot);
    expect(bongDo(hinh([0, 9, 0], [10, 49, 0, 35], [50, 59, 0]), neo, 1000, 500)).toEqual(mot);
  });
  it("không trấn nào còn bóng nằm trơ dưới dây đèn, dây cờ, giàn phơi, giá binh khí", () => {
    const hai = BO_CUC.flatMap((bc) =>
      dongTo(bc)
        .data.vat.filter((v) => v.bong2)
        .map((v) => v.v.replace(/_0$/, "")),
    );
    for (const v of ["day_den", "day_co", "gia_ca", "gia_kiem", "gia_khi", "chuong", "trong_tran"])
      expect(hai, v).toContain(v);
    expect(hai).not.toContain("lo_ren");
  }, 60_000);
});

describe("đồ to chặn đường (#3363)", () => {
  /** Đồ mảnh hoặc treo cao, cố ý đi qua được. */
  const DI_QUA = ["co_phuon", "den_long", "den_chai", "day_den", "day_co", "chong_gio", "bia_ban"];

  it("mọi loại đồ hoặc chặn đúng bề rộng chân hình, hoặc nằm trong danh sách đi qua được", () => {
    for (const bc of BO_CUC)
      for (const m of vatKhu(bc).slice(bc.nha.length, bc.nha.length + bc.do.length)) {
        if (DI_QUA.includes(m.v)) {
          expect(CHAN_DO[m.v], m.v).toBeUndefined();
          continue;
        }
        const s = m.khung[0]!;
        const cot = Array.from({ length: s.w }, (_, i) => i).filter((i) =>
          [0, 1, 2, 3, 4].some((j) => s.alpha(i, m.neo[1] - j) > 0),
        );
        const c = CHAN_DO[m.v];
        expect(c, `${bc.map} ${m.v}`).toBeDefined();
        expect(c![0], m.v).toBeCloseTo((cot[0]! - m.neo[0]) / 16, 1);
        expect(c![1], m.v).toBeCloseTo((cot.at(-1)! + 1 - m.neo[0]) / 16, 1);
      }
  }, 60_000);

  it("chỉ chặn ô bị chân phủ từ nửa ô, lật ngang thì lật theo, bỏ ô nhà đã chặn", () => {
    const nho = (d: BoCuc["do"], nha: BoCuc["nha"] = []) =>
      chanDo({ ...LAC_HA, nha, cay: [], do: d });
    expect(nho([["lo_ren", 45.2, 53.6]])).toEqual([[44, 53, 3, 1]]); // chân 43,57..46,95
    expect(nho([["lo_ren", 45.2, 53.6, true]])).toEqual([[43, 53, 4, 1]]); // chân 43,45..46,83
    expect(nho([["sap_vai", 33.6, 59]])).toEqual([[32, 58, 3, 1]]); // chân chạm mép dưới ô: vẫn hàng 58
    expect(nho([["den_long", 33.6, 58.7]])).toEqual([]);
    const nha = [{ ten: "x", v: "nha", o: [45, 53, 1, 1], chan: [[45, 53, 1, 1]] }] as const;
    expect(nho([["lo_ren", 45.2, 53.6]], nha)).toEqual([
      [44, 53, 1, 1],
      [46, 53, 1, 1],
    ]);
  });

  it("đồ vây kín một NPC thì bộ kiểm bố cục báo lỗi", () => {
    const [x, y] = LAC_HA.npc.tho_ren!;
    const vay = [-1.5, 0, 1.5].flatMap((a) =>
      [-1, 0, 1, 2].filter((b) => a || b).map((b) => ["dinh_huong", x + a, y + b] as const),
    );
    expect(kiemBoCuc({ ...LAC_HA, do: [...LAC_HA.do, ...vay] }).join()).toContain("tho_ren");
  });
});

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
  /** Cửa đá vẽ lệch so với Thủ môn nên phải tự kiểm: dời Thủ môn là dời cả cửa. */
  function loiCua(bc: BoCuc): string[] {
    const [x, y] = bc.npc[GATE_NPC]!;
    const at = gatePlace({ x: x * TILE, y: y * TILE });
    const { w, ax, ay } = GATE_SHEET;
    const loi: string[] = [];
    const truoc = phoiCanh(bc, false).ds.filter((d) => !d.ai && d.z > at.y);
    let n = 0;
    for (let b = 0; b < ay; b++)
      for (let a = 0; a < w; a++) {
        const [px, py] = [at.x - ax + a, at.y - ay + b];
        if (truoc.some((d) => d.s.alpha(Math.floor(px - d.x), Math.floor(py - d.y)) > 200)) n++;
      }
    if (n / (w * ay) > 0.02) loi.push(`cửa bị che ${(n / (w * ay)).toFixed(2)}`);
    for (const [ten, [a, b]] of Object.entries(bc.npc))
      if (gateHides(at, a * TILE, b * TILE)) loi.push(`cửa che ${ten}`);
    for (const c of bc.nha)
      for (const [a, b, r, d] of c.chan ?? [])
        if (
          a * TILE < at.x + ax &&
          (a + r) * TILE > at.x - ax &&
          b * TILE < at.y &&
          (b + d) * TILE > at.y - ay
        )
          loi.push(`cửa đè ${c.ten}`);
    return loi;
  }
  it("cửa bí cảnh đứng trọn ngoài nhà, tường, cây; chỗ cũ sau cổng bắc bị bắt lỗi", () => {
    const bc = BO_CUC.find((b) => b.map === GATE_MAP)!;
    expect(loiCua(bc)).toEqual([]);
    const cu = loiCua({ ...bc, npc: { ...bc.npc, [GATE_NPC]: [49.7, 32.9] } });
    expect(cu.join()).toMatch(/cửa bị che.*cửa đè/);
  }, 60_000);
  it("client/public/assets/khu-dan-cu == bản sinh lại", () => {
    expect(run(true)).toEqual([]);
  }, 60_000);
  it.each(BO_CUC.map((bc) => [bc.map, bc] as const))(
    "%s: hai tờ nhỏ, khung không đè nhau, không ra ngoài tờ, không rỗng",
    (_ten, bc) => {
      const { chinh, phu, soVat } = dongTo(bc);
      expect(chinh.cho.length).toBeLessThan(soVat); // hình trùng chỉ giữ một bản
      for (const to of [chinh, phu]) {
        const { rong, cao, cho, mb } = to;
        expect(mb).toBeLessThanOrEqual(TRAN_MB);
        expect(Math.min(rong, cao)).toBeGreaterThan(0);
        expect(Math.max(rong, cao)).toBeLessThanOrEqual(2048);
        cho.forEach((a, i) => {
          expect(a.x + a.s.w <= rong && a.y + a.s.h <= cao, a.ten).toBe(true);
          expect(
            a.s.data.some((v, k) => k % 4 === 3 && v > 0),
            a.ten,
          ).toBe(true);
          for (const b of cho.slice(i + 1))
            expect(
              a.x < b.x + b.s.w && b.x < a.x + a.s.w && a.y < b.y + b.s.h && b.y < a.y + a.s.h,
              `${a.ten} đè ${b.ten}`,
            ).toBe(false);
        });
      }
    },
  );
  it.each(BO_CUC.map((bc) => [bc.map, bc] as const))(
    "%s: dữ liệu đủ để vẽ; dựng lại từ tờ ra đúng hình của ảnh mẫu",
    (_ten, bc) => {
      const to = dongTo(bc);
      const { data } = to;
      const sheet = veTo(to.chinh);
      const goc = vatKhu(bc);
      expect(data.vat).toHaveLength(goc.length);
      expect(goc.filter((m) => m.theo === undefined)).toHaveLength(
        bc.nha.length + bc.do.length + bc.cay.length + (bc.ngoai?.length ?? 0),
      );
      data.vat.forEach((m, i) => {
        const k = data.khung[m.v]!;
        expect(k.o, m.v).toHaveLength(1);
        const [x, y, w, h] = k.o[0]!;
        const s = khungYen(goc[i]!);
        expect([w, h, ...k.neo], m.v).toEqual([s.w, s.h, ...goc[i]!.neo]);
        let lech = 0;
        for (let b = 0; b < h; b++)
          for (let a = 0; a < w; a++)
            if (
              sheet.alpha(x + a, y + b) !== s.alpha(a, b) ||
              (s.alpha(a, b) && sheet.rgb(x + a, y + b) !== s.rgb(a, b))
            )
              lech++;
        expect(lech, m.v).toBe(0);
        expect([m.x, m.y, m.z === "dat" ? 0 : m.z].every(Number.isInteger), m.v).toBe(true);
        // đồ chuyển động có đủ khung ở tờ thứ hai; hình khác thì không nằm ở đó
        expect(data.dong.khung[m.v]?.o.length ?? 0, m.v).toBe(m.cap ? goc[i]!.khung.length : 0);
      });
      // nhà, cổng cao phải được khai để mờ khi che người; đồ sát đất và tường dọc thì không
      bc.nha.forEach((c, i) => {
        if (c.v === "nha" || c.v.startsWith("cong")) expect(data.vat[i]!.che, c.ten).toBe(true);
        if (c.dat || c.v === "tuong_doc") expect(data.vat[i]!.che, c.ten).toBeUndefined();
      });
    },
  );
  it.each(BO_CUC.map((bc) => [bc.map, bc] as const))(
    "%s: nhà `den` có đúng hai đèn treo, nhà `bep` có một ống khói; dính vào nhà, đủ 8 khung khác nhau",
    (_ten, bc) => {
      const { data } = dongTo(bc);
      const goc = vatKhu(bc);
      let n = 0;
      bc.nha.forEach((c, i) => {
        const gan = data.vat.filter((m) => m.theo === i);
        const dem = (v: string) => gan.filter((m) => m.v.startsWith(v)).length;
        expect([dem("den_treo"), dem("khoi_bep")], c.ten).toEqual([
          c.p?.den ? 2 : 0,
          c.p?.bep ? 1 : 0,
        ]);
        n += gan.length;
        const nha = goc[i]!;
        const s = khungYen(nha);
        for (const m of gan) {
          // chỗ móc / chân ống nằm trên một điểm đặc của nhà, vẽ cùng độ sâu, ngay sau nhà
          const [x, y] = [(m.x - nha.x) / 2 + nha.neo[0], (m.y - nha.y) / 2 + nha.neo[1]];
          expect(s.alpha(Math.round(x), Math.round(y)), `${c.ten} ${m.v}`).toBe(255);
          expect([m.z, m.che, m.bong], m.v).toEqual([data.vat[i]!.z, undefined, undefined]);
        }
      });
      // doanh trại đá của ải quan không có đèn treo, ống khói
      if (!bc.nha.some((c) => c.p?.den || c.p?.bep)) return expect(n).toBe(0);
      expect(n).toBeGreaterThan(5);
      expect(data.vat.filter((m) => m.theo !== undefined)).toHaveLength(n);
      for (const v of ["den_treo", "khoi_bep"]) {
        const k = goc.find((m) => m.v === v)!.khung;
        expect(k).toHaveLength(8);
        // đèn lắc qua lại nên khung giữa hai nhịp lặp lại; khói thì khung nào cũng khác
        const khac = new Set(k.map((s) => Buffer.from(s.data).toString("base64"))).size;
        expect(khac, v).toBeGreaterThanOrEqual(v === "khoi_bep" ? 8 : 3);
      }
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
