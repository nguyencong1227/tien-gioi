// Kỳ cảnh Thiên Môn Hạ (#2964): tệp khớp mã sinh, đảo không phủ lên chỗ người chơi tới được, lối lên nối liền, công tắc và lớp vẽ.
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { getMap, NPCS, onSkyIsland, SKY_ISLAND_TILES, T, TILE } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { HU_GROUND_DEPTH } from "../../src/gfx/fx/hu-layer";
import { WARN_DEPTH } from "../../src/gfx/fx/telegraph-layer";
import { ISLAND_SHADOW_DEPTH } from "../../src/gfx/ground/sky-island";
import { KY_CANH_APPROVED, KY_CANH_MAPS, kyCanhWanted } from "../../src/gfx/ky-canh/ky-canh-gate";
import {
  DAT_DEPTH,
  dangCua,
  KyCanhLayer,
  type KyCanhVat,
} from "../../src/gfx/ky-canh/ky-canh-layer";
import { oDung } from "./bo-cuc";
import { DA_THAY, TIA_CAY } from "./bo-cuc-kiem-trach";
import { TRAN_DAT } from "./bo-cuc-tran";
import { DAU_CHU_Y, NHAN_HIEU_Y, NHAN_TEN_Y } from "../../src/gfx/npc/npc-nhan";
import { BAN_DO, run, sinh } from "./gen-ky-canh";

adoptTiledMapFiles();
const MAPS = Object.keys(BAN_DO);
const SINH = new Map(MAPS.map((id) => [id, sinh(id)]));
const { data } = SINH.get("thien_mon_ha")!;
const { DAO, VAT_DAT } = BAN_DO.thien_mon_ha!;

/** Ô người chơi tới được: loang từ trấn qua mọi ô đi được. */
function loang(id: string): (x: number, y: number) => boolean {
  const map = getMap(id)!;
  const { w, h, town } = map.def;
  // ô đảo / cầu (#2989) đi được NHỜ đảo: coi như chặn khi loang, để canh hình đảo không che đất liền người chơi vốn đi tới
  const chan = (i: number) =>
    onSkyIsland(id, i % w, Math.floor(i / w)) ||
    [T.Water, T.Tree, T.Rock].includes(map.tiles[i] as never);
  const seen = new Uint8Array(w * h);
  const q = [town.cy * w + town.cx];
  seen[q[0]!] = 1;
  while (q.length) {
    const i = q.pop()!;
    for (const k of [i - 1, i + 1, i - w, i + w])
      if (k >= 0 && k < seen.length && !seen[k] && !chan(k)) {
        seen[k] = 1;
        q.push(k);
      }
  }
  return (x, y) => seen[y * w + x] === 1;
}
const toi = loang("thien_mon_ha");

describe("tệp kỳ cảnh", () => {
  it("client/public/assets/ky-canh == bản sinh lại; công tắc biết đúng các bản đồ đã làm", () => {
    expect(run(true)).toEqual([]);
    expect([...KY_CANH_MAPS].sort()).toEqual([...MAPS].sort());
  });

  it.each(MAPS)(
    "%s: mọi vật có khung nằm trong tờ, khung không rỗng; tờ <= 1,2 MB bộ nhớ hình",
    (id) => {
      const { data, sheet } = SINH.get(id)!;
      expect(data.w * data.h * 4).toBeLessThan(1.2 * 1024 * 1024);
      for (const m of data.vat) {
        const k = data.khung[m.v]!;
        expect(k, m.v).toBeDefined();
        if (m.vong) expect(k.o, "vật bay vòng cần 16 hướng").toHaveLength(16);
        for (const [x, y, w, h] of k.o) {
          expect(x >= 0 && y >= 0 && x + w <= data.w && y + h <= data.h, m.v).toBe(true);
          let dac = 0;
          for (let j = y; j < y + h; j++)
            for (let i = x; i < x + w; i++) if (sheet.alpha(i, j)) dac++;
          expect(dac, m.v).toBeGreaterThan(20);
        }
      }
    },
  );
});

/** Bản đồ của một tờ. */
const banDo = (to: string) => to.replace(/-tran$/, "");

/** Vật được phép vươn ra ô đi được: cầu / kiếm làm lối lên từ bờ, và mây, sương, xích, vầng sáng. */
const NOI_BO = new Set([
  "den_hon",
  "cau",
  "cau_lan",
  "kiem_bay",
  "may_lon",
  "may_nho",
  "suong",
  "vang",
  "xich",
]);

/** Trấn (#2943): đồ nhỏ đặt trong khu đi được, có luật chỗ đặt riêng. */
const TRAN = [
  "lac_ha",
  "hac_phong",
  "am_suong",
  "han_van",
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
  ...Object.keys(TRAN_DAT).map((id) => `${id}-tran`),
];
/** Tờ trấn còn vẽ: nơi đã thành khu dân cư (mục 114) thì thôi. */
const TRAN_CON = TRAN.filter((to) => !getMap(banDo(to))!.def.town.zone);

// mọi trấn đã có khu dân cư thì danh sách rỗng, bỏ qua
describe.skipIf(TRAN_CON.length === 0)("đồ trong trấn (#2943)", () => {
  it.each(TRAN_CON)("%s: chừa đường ra vào, không đứng trước NPC nào, nằm quanh sân trấn", (id) => {
    const map = getMap(banDo(id))!;
    const { town, w } = map.def;
    const npc = NPCS.filter((n) => (n.mapId ?? "lac_ha") === banDo(id));
    expect(npc.length).toBeGreaterThan(1);
    const { data, sheet } = SINH.get(id)!;
    for (const m of data.vat) {
      const ten = `${m.v} ở ${m.x / TILE},${m.y / TILE}`;
      expect(Math.hypot(m.x / TILE - town.cx, m.y / TILE - town.cy), ten).toBeLessThan(town.r + 3);
      const { neo, o } = data.khung[m.v]!;
      const [fx, fy, fw, fh] = o[0]!;
      // chân vật (12 px dưới cùng) không nằm trên đường đất
      for (let j = Math.max(0, neo[1] - 6); j < fh; j++)
        for (let i = 0; i < fw; i++) {
          if (sheet.alpha(fx + (m.lat ? fw - 1 - i : i), fy + j) < 255) continue;
          const tx = Math.floor((m.x + (i - (m.lat ? fw - neo[0] : neo[0])) * 2) / TILE);
          const ty = Math.floor((m.y + (j - neo[1]) * 2) / TILE);
          expect(map.tiles[ty * w + tx], `${ten}: chân trên đường ${tx},${ty}`).not.toBe(T.Dirt);
        }
      // NPC đứng phía sau (hàng nhỏ hơn): không điểm đặc nào của vật phủ lên thân (32 x 72 px) hay tên NPC (88 x 40 px phía trên)
      for (const n of npc) {
        if (n.y > m.y) continue;
        let phu = 0;
        for (let j = 0; j < fh; j++)
          for (let i = 0; i < fw; i++) {
            const x = m.x + (i - (m.lat ? fw - neo[0] : neo[0])) * 2 - n.x;
            const y = m.y + (j - neo[1]) * 2 - n.y;
            if (y < 0 && y > -112 && Math.abs(x) < (y < -72 ? 44 : 16))
              if (sheet.alpha(fx + (m.lat ? fw - 1 - i : i), fy + j) === 255) phu++;
          }
        expect(phu, `${ten} che ${n.id}`).toBe(0);
      }
    }
  });
});

/** Sạp vải / sạp quả đứng ngay sau người bán của chính nó: nhãn nằm trên mặt sạp là chủ ý, chữ có viền vẫn đọc rõ. */
const SAP_CUA_NPC = new Set(["sap_vai", "sap_qua"]);

describe("nhãn NPC đọc được giữa đồ trấn (góp ý của B ở #3092)", () => {
  // khung chữ như `spawnNpcs` vẽ; bề rộng lấy trần đo trong Chrome (tên 8,4 px / chữ, chức danh 6 px / chữ)
  const khung = (n: (typeof NPCS)[number]) =>
    [
      ["tên", n.name.length * 4.2, NHAN_TEN_Y - 9, NHAN_TEN_Y + 9],
      ["chức danh", n.title.length * 3, NHAN_HIEU_Y - 8, NHAN_HIEU_Y + 8],
      ["dấu !", 5, DAU_CHU_Y - 12, DAU_CHU_Y + 12],
    ] as const;
  it("khung giả định trong test khớp chỗ `spawnNpcs` đặt chữ", () => {
    const s = fs.readFileSync(new URL("../../src/scenes/WorldScene.ts", import.meta.url), "utf8");
    const f = s.slice(s.indexOf("private spawnNpcs()"));
    for (const c of ["0, NHAN_TEN_Y, npc.name", "0, NHAN_HIEU_Y, npc.title", '0, DAU_CHU_Y, "!"'])
      expect(f).toContain(c);
  });
  it.each(TRAN_CON)(
    "%s: không vật nào đè lên chữ, vật đứng sau chiếm dưới 12%% khung chữ",
    (id) => {
      const { data, sheet } = SINH.get(id)!;
      for (const n of NPCS.filter((n) => (n.mapId ?? "lac_ha") === banDo(id)))
        for (const m of data.vat) {
          if (SAP_CUA_NPC.has(m.v)) continue;
          const { neo, o } = data.khung[m.v]!;
          for (const [ten, nua, tren, duoi] of khung(n)) {
            let max = 0;
            for (const [fx, fy, fw, fh] of o) {
              let phu = 0;
              for (let j = 0; j < fh; j++)
                for (let i = 0; i < fw; i++) {
                  const x = m.x + (i - (m.lat ? fw - neo[0] : neo[0])) * 2 - n.x;
                  const y = m.y + (j - neo[1]) * 2 - n.y;
                  if (Math.abs(x) < nua && y > tren && y < duoi)
                    if (sheet.alpha(fx + (m.lat ? fw - 1 - i : i), fy + j) > 127) phu++;
                }
              max = Math.max(max, (phu * 4) / (nua * 2 * (duoi - tren)));
            }
            const noi = `${m.v} ở ${m.x / TILE},${m.y / TILE} với ${ten} của ${n.name}`;
            if (typeof m.z === "number" && m.z > n.y) expect(max, `đè lên: ${noi}`).toBe(0);
            else expect(max, `nằm sau: ${noi}`).toBeLessThan(0.12);
          }
        }
    },
  );
});

describe("chỗ đặt", () => {
  it.each(MAPS.filter((id) => !TRAN.includes(id)))(
    "%s: không điểm đặc nào của vật đứng (đảo, cổng, kiếm...) nằm trên ô người chơi tới được",
    (id) => {
      const den = loang(id);
      const { town } = getMap(id)!.def;
      expect(den(town.cx, town.cy - town.r - 2), "phép loang không rỗng").toBe(true);
      const { data, sheet } = SINH.get(id)!;
      let n = 0;
      for (const m of data.vat) {
        if (typeof m.z !== "number" || NOI_BO.has(m.v)) continue;
        n++;
        const { neo, o } = data.khung[m.v]!;
        const [fx, fy, w, h] = o[0]!;
        const sai = new Set<string>();
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (sheet.alpha(fx + (m.lat ? w - 1 - i : i), fy + j) < 255) continue;
            const tx = Math.floor((m.x + (i - (m.lat ? w - neo[0] : neo[0])) * 2) / TILE);
            const ty = Math.floor((m.y + (j - neo[1]) * 2) / TILE);
            if (den(tx, ty)) sai.add(`${tx},${ty}`);
          }
        expect([...sai], `${m.v} ở ${m.x / TILE},${m.y / TILE}`).toEqual([]);
      }
      expect(n).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(MAPS)(
    "%s: bóng và hình sát đất nằm dưới mọi cảnh báo đòn; mọi thứ khác xếp theo hàng như thực thể",
    (id) => {
      const { data } = SINH.get(id)!;
      expect(ISLAND_SHADOW_DEPTH).toBeLessThan(WARN_DEPTH);
      expect(DAT_DEPTH).toBeLessThan(ISLAND_SHADOW_DEPTH);
      expect(data.vat.filter((v) => v.z === "bong")).toHaveLength(BAN_DO[id]!.DAO.length);
      for (const v of data.vat)
        if (typeof v.z === "number" && v.z > 0 && !v.vong)
          expect(Math.abs(v.z - v.y)).toBeLessThanOrEqual(200);
    },
  );
});

describe("dễ đọc khi đang chơi (#3107)", () => {
  it.each(MAPS.filter((id) => !TRAN.includes(id)))(
    "%s: vật nhún, trôi, bay vòng, đổi khung không lúc nào che ô người chơi tới được",
    (id) => {
      const den = loang(id);
      const { w, h } = getMap(id)!.def;
      const { data, sheet } = SINH.get(id)!;
      for (const m of data.vat) {
        if (typeof m.z !== "number") continue;
        const { neo, o } = data.khung[m.v]!;
        const xau = new Set<string>();
        // 40 thời điểm cách 1,37 giây: không trùng nhịp với chu kỳ nào trong bố cục
        for (let k = 0; k < 40; k++) {
          const d = dangCua(m, o.length, k * 1.37);
          const z = m.z + (d.dz ?? 0);
          const [fx, fy, fw, fh] = o[d.khung]!;
          const phu = new Map<number, number>();
          for (let j = 0; j < fh; j += 2)
            for (let i = 0; i < fw; i += 2) {
              const a = (sheet.alpha(fx + (m.lat ? fw - 1 - i : i), fy + j) / 255) * d.mo;
              if (a < 0.3) continue;
              const tx = Math.floor((m.x + d.dx + (i - (m.lat ? fw - neo[0] : neo[0])) * 2) / TILE);
              const ty = Math.floor((m.y + d.dy + (j - neo[1]) * 2) / TILE);
              // chỉ tính khi vẽ đè lên người đứng giữa ô đó
              if (tx < 0 || ty < 0 || tx >= w || ty >= h || z <= (ty + 0.5) * TILE || !den(tx, ty))
                continue;
              phu.set(ty * w + tx, (phu.get(ty * w + tx) ?? 0) + a / 64);
            }
          for (const [i, v] of phu) if (v > 0.4) xau.add(`${i % w},${Math.floor(i / w)}`);
        }
        // kiếm bay nhỏ (lướt qua, hoặc treo sẵn ở bờ hồ Kiếm Đài): cho chạm đúng một ô; vật khác không ô nào
        const ten = `${m.v} ở ${m.x / TILE},${m.y / TILE} che ${[...xau].join(" ")}`;
        expect(xau.size, ten).toBeLessThanOrEqual(m.v === "kiem_bay" ? 1 : 0);
      }
    },
  );

  it("Uy Vân: tâm trận nằm trên đường nên không được giống cổng (cổng của vùng là xoáy vàng): đối xứng gương, không lõi sáng, không quay", () => {
    const { data, sheet } = SINH.get("uy_van")!;
    const m = data.vat.find((v) => v.v === "tam_tran")!;
    expect(loang("uy_van")(Math.floor(m.x / TILE), Math.floor(m.y / TILE))).toBe(true);
    const { o } = data.khung.tam_tran!;
    const dac = ([x, y, w, h]: (typeof o)[number], guong: boolean) =>
      Array.from({ length: w * h }, (_, k) => {
        const i = k % w;
        return sheet.alpha(x + (guong ? w - 1 - i : i), y + Math.floor(k / w)) > 0;
      });
    const lech = (a: boolean[], b: boolean[]) =>
      a.filter((v, k) => v !== b[k]).length / a.filter(Boolean).length;
    for (const k of o) {
      expect(lech(dac(k, false), dac(k, true)), "xoáy thì lật gương ra hình khác").toBeLessThan(
        0.35,
      );
      expect(lech(dac(k, false), dac(o[0]!, false)), "các khung cùng một dáng").toBe(0);
      const [x, y, w, h] = k;
      expect(sheet.alpha(x + (w >> 1), y + (h >> 1)), "giữa ấn để trống").toBe(0);
    }
  });
});

describe("đảo đi lên được (mục 105, docs/THIET_KE_DAO_BAY.md)", () => {
  const { CAU } = BAN_DO.thien_mon_ha!;
  const O = oDung(DAO, CAU!);
  const la = new Set(O.map((o) => `${o.x},${o.y}`));

  it("mọi ô đi được nằm ở chỗ nay CHƯA ai tới được, không trùng nhau; cầu rộng ít nhất 2 ô", () => {
    expect(la.size).toBe(O.length);
    expect(O.length).toBeGreaterThan(50);
    for (const o of O) {
      expect(toi(o.x, o.y), `${o.x},${o.y}`).toBe(false);
      expect([T.Grass, T.Stone, T.Dirt]).toContain(o.t);
    }
    for (const c of CAU!) expect(Math.min(c.w, c.h)).toBeGreaterThanOrEqual(2);
  });

  it("danh sách ô ở `shared` (máy chủ dùng) bằng đúng danh sách của hình, cả loại ô (#2989)", () => {
    const xep = (a: readonly { x: number; y: number; t: number }[]) =>
      a.map((o) => `${o.y},${o.x},${o.t}`).sort();
    expect(xep(SKY_ISLAND_TILES.thien_mon_ha!)).toEqual(xep(O));
  });

  it("đi được từ bờ đông tới MỌI ô của ba đảo, và chỉ nối với bờ qua đầu cầu xích", () => {
    const bo = O.filter((o) =>
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => toi(o.x + a!, o.y + b!)),
    );
    const xich = CAU!.find((c) => c.v === "cau")!;
    expect(bo.map((o) => `${o.x},${o.y}`)).toEqual(
      [0, 1].map((k) => `${xich.x + xich.w - 1},${xich.y + k}`),
    );
    const q = [`${bo[0]!.x},${bo[0]!.y}`];
    const seen = new Set(q);
    while (q.length) {
      const [x, y] = q.pop()!.split(",").map(Number) as [number, number];
      for (const k of [`${x - 1},${y}`, `${x + 1},${y}`, `${x},${y - 1}`, `${x},${y + 1}`])
        if (la.has(k) && !seen.has(k)) {
          seen.add(k);
          q.push(k);
        }
    }
    expect(la.size - seen.size, "ô không tới được").toBe(0);
  });

  it("hình không nói dối: mọi điểm của mọi ô đi được đều nằm trên mặt đảo hoặc mặt cầu đặc", () => {
    const { sheet } = SINH.get("thien_mon_ha")!;
    const mat = data.vat.filter((v) => /^(dao_[ABC]|cau|cau_may)$/.test(v.v));
    expect(mat).toHaveLength(6);
    for (const o of O)
      for (let py = 1; py < TILE; py += 2)
        for (let px = 1; px < TILE; px += 2) {
          const X = o.x * TILE + px;
          const Y = o.y * TILE + py;
          const dac = mat.some((m) => {
            const { neo, o: k } = data.khung[m.v]!;
            const [fx, fy, w, h] = k[0]!;
            const i = Math.floor((X - m.x) / 2 + neo[0]);
            const j = Math.floor((Y - m.y) / 2 + neo[1]);
            return i >= 0 && j >= 0 && i < w && j < h && sheet.alpha(fx + i, fy + j) === 255;
          });
          if (!dac) throw new Error(`ô ${o.x},${o.y} điểm ${px},${py}: không có mặt đứng`);
        }
  });

  it("mặt đảo, vách, thác, cầu nằm trên bóng và dưới mọi hiệu ứng / cảnh báo đòn / thực thể; đảo đứng yên", () => {
    const phang = data.vat.filter((v) => typeof v.z === "number" && v.z < 0);
    expect(phang.length).toBeGreaterThan(10);
    for (const v of phang) {
      expect(v.z as number, v.v).toBeGreaterThan(ISLAND_SHADOW_DEPTH);
      expect(v.z as number, v.v).toBeLessThan(HU_GROUND_DEPTH);
    }
    for (const d of DAO.filter((d) => d.mat !== undefined)) {
      expect(d.nhun[0], d.ten).toBe(0);
      expect(data.vat.find((v) => v.v === `dao_${d.ten}`)!.nhun).toBeUndefined();
    }
  });

  it("vật đứng trên đảo (cổng, cây, đèn, bia) đặt chân ở ô KHÔNG đi được", () => {
    const dung = VAT_DAT.filter(
      (v) => v.mat === undefined && !v.dao && !v.dat && v.v !== "cau_lan",
    );
    expect(dung.length).toBeGreaterThanOrEqual(10);
    for (const v of dung) {
      const [, , w] = data.khung[v.v]!.o[0]!;
      const nua = v.v === "cong" ? w / 16 / 2 - 0.4 : 0;
      for (let x = Math.floor(v.x - nua); x <= Math.floor(v.x + nua); x++)
        expect(la.has(`${x},${Math.floor(v.y - 0.02)}`), `${v.v} ở ô ${x}`).toBe(false);
    }
  });
});

describe("tỉa cây quanh kiếm khổng lồ (mục 108.1)", () => {
  const map = getMap("kiem_trach")!;
  const cay = (x: number, y: number) => map.tiles[y * map.def.w + x] === T.Tree;

  it("mỗi ô cây bị ẩn có đá thay: không để ô chặn đường mà vô hình", () => {
    const da = new Set(
      DA_THAY.flatMap(([, x, y, w, d]) =>
        Array.from({ length: w * d }, (_, i) => `${x + (i % w)},${y + Math.floor(i / w)}`),
      ),
    );
    const an: string[] = [];
    for (let y = TIA_CAY[1]; y < TIA_CAY[3]; y++)
      for (let x = TIA_CAY[0]; x < TIA_CAY[2]; x++) if (cay(x, y)) an.push(`${x},${y}`);
    expect(an.length).toBeGreaterThan(5);
    expect([...da].sort()).toEqual(an.sort());
    expect(SINH.get("kiem_trach")!.data.tia).toEqual(TIA_CAY);
  });

  it("chỉ Kiếm Trạch xin tỉa; cảnh ẩn / hiện cây khi kỳ cảnh hiện, khi gỡ và khi cảnh quan rải xong", () => {
    for (const id of MAPS)
      expect(SINH.get(id)!.data.tia !== undefined, id).toBe(id === "kiem_trach");
    const s = fs.readFileSync(new URL("../../src/scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(s.match(/this\.tiaCayKyCanh\(\);/g)).toHaveLength(3);
  });
});

describe("công tắc", () => {
  it("bản đồ đã duyệt vẽ mặc định, `?kycanh=0` tắt; chưa duyệt chỉ `?kycanh=1` mới vẽ; bậc Thấp và bản đồ khác không bao giờ", () => {
    // mục 107 (Thiên Môn Hạ, bật cùng phần đi lên đảo #2989), mục 108.1 (ba bản đồ kia), mục 116 (Uy Vân, Lang Hoang, Linh Hư)
    expect([...KY_CANH_APPROVED].sort()).toEqual([
      "bi_canh_linh_hu",
      "kiem_trach",
      "lang_hoang",
      "thien_mon_ha",
      "trieu_khu",
      "u_hon_dien",
      "uy_van",
    ]);
    for (const id of MAPS) {
      expect(kyCanhWanted("", id, "mid"), id).toBe(KY_CANH_APPROVED.includes(id));
      expect(kyCanhWanted("?kycanh=0", id, "high"), id).toBe(false);
      // khu dân cư đang hiện thì thay chỗ tờ đồ trấn cũ (`khu-dan-cu-layer.test.ts` canh), nên tắt nó để xét riêng công tắc này
      expect(kyCanhWanted("?kycanh=1&khudancu=0", id, "high"), id).toBe(true);
      expect(kyCanhWanted("?kycanh=1", id, "low"), id).toBe(false);
    }
    for (const id of ["han_mai_lu", "constructor", ""])
      expect(kyCanhWanted("?kycanh=1", id, "high")).toBe(false);
  });

  it("đồ trấn của vùng đã bật kỳ cảnh là tờ riêng: chưa duyệt thì người chơi thấy kỳ cảnh mà không thấy đồ trấn", () => {
    for (const id of Object.keys(TRAN_DAT)) {
      expect(MAPS, id).toContain(id);
      expect(KY_CANH_APPROVED, id).not.toContain(`${id}-tran`);
      expect(kyCanhWanted("", `${id}-tran`, "ultra"), id).toBe(false);
    }
    expect(kyCanhWanted("", "kiem_trach", "ultra")).toBe(true);
    // cảnh: dựng cùng kỳ cảnh, theo đổi bậc, chạy mỗi khung, gỡ khi đổi bản đồ
    const s = fs.readFileSync(new URL("../../src/scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(s).toMatch(/this\.startKyCanh\(id\);\s+this\.syncDoTran\(\);/);
    expect(s.slice(s.indexOf("onQualityChange(() => {"))).toMatch(/^[^}]*this\.syncDoTran\(\);/);
    expect(s).toContain("this.doTran?.step(this.time.now, getQuality().reducedMotion);");
    const go = s.slice(s.indexOf("private destroyTiledVisual()"));
    expect(go.slice(0, go.indexOf("\n  }\n"))).toMatch(
      /this\.doTran\?\.destroy\(\);\s+this\.doTran = undefined;/,
    );
  });

  it("WorldScene: dựng cùng lớp hình, chạy mỗi khung, gỡ khi đổi bản đồ", () => {
    const s = fs.readFileSync(new URL("../../src/scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(s).toContain("this.startKyCanh(id);");
    // đổi bậc giữa chừng: xuống bậc Thấp thì gỡ
    expect(s.slice(s.indexOf("onQualityChange(() => {"))).toMatch(/^[^}]*this\.syncKyCanh\(\);/);
    const doi = s.slice(s.indexOf("private syncKyCanh()"));
    expect(doi.slice(0, doi.indexOf("\n  }\n"))).toMatch(
      /if \(!muon\) \{\s*this\.kyCanh\?\.destroy\(\)/,
    );
    expect(s).toContain("this.kyCanh?.step(this.time.now, getQuality().reducedMotion);");
    const go = s.slice(s.indexOf("private destroyTiledVisual()"));
    expect(go.slice(0, go.indexOf("\n  }\n"))).toMatch(
      /groundSeq\+\+[\s\S]*this\.kyCanh\?\.destroy\(\)/,
    );
  });
});

describe("lớp vẽ", () => {
  const vat = (o: Partial<KyCanhVat>): KyCanhVat => ({ v: "a", x: 0, y: 0, z: 0, ...o });
  it("đảo nhún trong biên độ, bóng đứng yên trên đất, khung lặp vòng", () => {
    for (let t = 0; t < 20; t += 0.37) {
      const d = dangCua(vat({ nhun: [2, 7, 0], cap: 8 }), 6, t);
      expect(Math.abs(d.dy)).toBeLessThanOrEqual(2);
      expect(d.dx).toBe(0);
      expect(d.khung).toBe(Math.floor(t * 8) % 6);
      const b = dangCua(vat({ nhun: [6, 7, 0], z: "bong" }), 1, t);
      expect([b.dx, b.dy]).toEqual([0, 0]);
      expect(b.mo).toBeGreaterThan(0.8);
      expect(b.mo).toBeLessThanOrEqual(1);
    }
    expect(dangCua(vat({ nhun: [2, 8, 0] }), 1, 2).dy).toBeCloseTo(2);
  });

  it("kiếm bay vòng: mũi hướng theo chiều bay, nửa gần nằm trước tâm, nửa xa nằm sau", () => {
    const m = vat({ vong: [100, 40, 16, 0] });
    for (let t = 0; t < 16; t += 0.7) {
      const d = dangCua(m, 16, t);
      const e = dangCua(m, 16, t + 0.01);
      const bay = Math.atan2(e.dy - d.dy, e.dx - d.dx);
      const mui = (d.khung * Math.PI) / 8;
      const lech = Math.abs(Math.atan2(Math.sin(bay - mui), Math.cos(bay - mui)));
      expect(lech, `t=${t}`).toBeLessThan(Math.PI / 16 + 0.02);
      expect(d.dz! > 0).toBe(d.dy > 0);
    }
  });

  function dung() {
    const ims: Record<string, unknown>[] = [];
    const xoa = vi.fn();
    const cam = { worldView: { x: 900, y: 300, right: 1700, bottom: 900 } };
    const tex = { has: () => false, add: vi.fn() };
    const scene = {
      textures: { get: () => tex, remove: xoa },
      cameras: { main: cam },
      add: {
        image: (x: number, y: number) => {
          const im: Record<string, unknown> = {
            x,
            y,
            visible: true,
            getBounds: () => ({ x, y, right: x + 10, bottom: y + 10 }),
          };
          for (const f of [
            "setOrigin",
            "setScale",
            "setFlipX",
            "setDepth",
            "setAlpha",
            "setBlendMode",
            "setFrame",
            "setVisible",
            "destroy",
          ])
            im[f] = vi.fn(() => im);
          im.setVisible = vi.fn((b: boolean) => Object.assign(im, { visible: b }));
          im.setPosition = vi.fn((a: number, b: number) => Object.assign(im, { x: a, y: b }));
          ims.push(im);
          return im;
        },
      },
    };
    return { l: new KyCanhLayer(scene as never, "k", data), ims, cam, xoa };
  }

  it("vật ngoài màn hình bị ẩn và không tính; vào màn hình thì hiện đúng chỗ, kể cả khi đang giảm chuyển động", () => {
    const { l, ims, cam } = dung();
    // khung nhìn hẹp quanh cổng trời
    cam.worldView = { x: 1050, y: 420, right: 1200, bottom: 560 };
    l.step(1000, false);
    const an = ims.filter((im) => !im.visible);
    expect(an.length).toBeGreaterThan(20);
    expect(an.length).toBeLessThan(ims.length);
    for (const im of an) expect(im.setPosition).not.toHaveBeenCalled();
    l.step(1100, true);
    cam.worldView = { x: 0, y: 0, right: 4000, bottom: 4000 };
    l.step(1200, true);
    ims.forEach((im, i) => {
      expect(im.visible).toBe(true);
      expect([im.x, im.y]).toEqual([data.vat[i]!.x, data.vat[i]!.y]);
    });
  });

  it("ngoài khung nhìn không đụng hình nào; giảm chuyển động thì đứng ở dáng gốc; gỡ thì huỷ hết hình và texture", () => {
    const { l, ims, cam, xoa } = dung();
    expect(l.count).toBe(data.vat.length);
    const goi = () =>
      ims.reduce((n, i) => n + (i.setPosition as ReturnType<typeof vi.fn>).mock.calls.length, 0);
    cam.worldView = { x: 3000, y: 2000, right: 3400, bottom: 2400 };
    l.step(1000, false);
    expect(goi()).toBe(0);
    cam.worldView = { x: 900, y: 300, right: 1700, bottom: 900 };
    l.step(1000, false);
    expect(ims.some((im, i) => im.y !== data.vat[i]!.y)).toBe(true);
    l.step(1100, true);
    ims.forEach((im, i) => {
      if (im.visible) expect([im.x, im.y]).toEqual([data.vat[i]!.x, data.vat[i]!.y]);
    });
    const n = goi();
    l.step(1200, true);
    expect(goi()).toBe(n);
    l.destroy();
    for (const im of ims) expect(im.destroy).toHaveBeenCalledTimes(1);
    expect(xoa).toHaveBeenCalledWith("k");
  });
});
