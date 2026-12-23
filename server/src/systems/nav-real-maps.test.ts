// Tìm đường trên DỮ LIỆU BẢN ĐỒ THẬT (mục 48, #1012): chỗ sinh trùm đủ rộng, và trùm / quái đuổi được người ở mọi bản đồ có trùm dù đường thẳng bị cây, đá, nước chặn.
// Số liệu tất định: bộ ngẫu nhiên đồng dư tuyến tính có hạt giống riêng (KHÔNG `Math.random`), nên đỏ là đỏ thật, không chập chờn.
import { describe, expect, it, vi } from "vitest";
import {
  DUNGEON_MAPS,
  MAPS,
  MONSTERS,
  MONSTER_BY_ID,
  PLAYER_RADIUS,
  getMap,
  type GameMap,
  type MonsterKind,
} from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import {
  BOSS_SPAWN_MARGIN,
  BOSS_STRICT_TRIES,
  bossSpawnOk,
  placeMonster,
  spawnMonster,
  tickMonsters,
} from "./monsters";
import { inMainRegion, lineClear, squareFree } from "./nav";
import { isEvading } from "./nav-chase";
import { flatMap, paint } from "./nav-test-helpers";
import { measureSyncStepMs } from "../perf/bench";

function lcg(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

/** Mọi (bản đồ, loại trùm) có sinh ngoài hoang (không phải hang cố định của bí cảnh). */
const BOSS_SITES: Array<{ map: GameMap; def: MonsterKind }> = [...MAPS, ...DUNGEON_MAPS].flatMap(
  (md) => {
    const map = getMap(md.id)!;
    return MONSTERS.filter((k) => k.boss && map.monsterCapOf(k.id) > 0 && !map.lairPx).map(
      (def) => ({
        map,
        def,
      }),
    );
  },
);

describe("chỗ sinh trùm trên bản đồ thật", () => {
  it("có trùm ở các bản đồ thường đã có trùm (không bỏ sót bản đồ nào khi dữ liệu đổi): Lang Hoang có hai trùm (D1 #1466 lát B), Uy Vân Kinh có hai trùm (lát E chương 6), Triều Khư ba trùm (#1663 lát 7-A3), U Hồn Điện hai trùm (lát 8-A3), Kiếm Trạch bốn trùm (#1703 lát 9-D), Liệt Hổ Hoang một trùm (#2480), U Hùng Lĩnh một trùm (#2525), Linh Viên Sơn hai trùm (#2486)", () => {
    expect(BOSS_SITES.map((s) => `${s.map.def.id}:${s.def.id}`).sort()).toEqual(
      [
        "am_suong:hac_giao",
        "hac_phong:mang",
        "ho_lam_hai:ngoc_dien_ho_co",
        "ho_lam_hai:van_tuong_ho_vuong",
        "ma_xa_hoang:bach_mieu_xa_vuong",
        "ma_xa_hoang:huyen_lan_xa_quan",
        "linh_vien_son:thinh_phap_vien_vuong",
        "linh_vien_son:vien_lao_to",
        "han_van:thien_han_vuong",
        "u_hung_linh:u_hung_vuong",
        "lac_ha:mang",
        "kiem_trach:co_chien_khoi_tuong",
        "kiem_trach:doan_thien_chien_hon",
        "kiem_trach:ngu_to_tan_tran",
        "kiem_trach:van_kiem_oan_hon",
        "lang_hoang:lang_vuong",
        "lang_hoang:thien_lang_vuong",
        "liet_ho_hoang:bach_sat_ho_vuong",
        "trieu_khu:giao_hoang",
        "trieu_khu:long_huyet_giao_vuong",
        "trieu_khu:tram_uyen_lao_giao",
        "u_hon_dien:hat_hoang_thu_lang",
        "thien_mon_ha:ho_hoang_tan_hon",
        "thien_mon_ha:tan_bang_lao_to",
        "thien_mon_ha:tan_hon_yeu_hoang",
        "u_hon_dien:tu_sa_hat_vuong",
        "uy_van:huyet_hai_lao_ma",
        "uy_van:huyet_ma_ho_phap",
      ].sort(),
    );
  });

  for (const { map, def } of BOSS_SITES) {
    it(`${map.def.id} / ${def.id}: 40 lần sinh đều ra, đều rộng (cách ô chặn >= bán kính + ${BOSS_SPAWN_MARGIN} px) và nằm trong vùng chính`, () => {
      // Hạt giống cố định theo (bản đồ, trùm): đỏ là đỏ thật (trước đây dùng `Math.random` trần: CI main 06cbb364 đỏ ngẫu nhiên ở trieu_khu / giao_hoang)
      const spy = vi
        .spyOn(Math, "random")
        .mockImplementation(lcg((map.def.seed ^ 0x51ed270b ^ def.id.length) >>> 0));
      try {
        for (let i = 0; i < 40; i++) {
          const { w } = makeWorld(map);
          spawnMonster(w, def);
          const bosses = [...w.state.monsters.values()].filter((m) => m.kind === def.id);
          expect(bosses.length, `lần ${i}: trùm phải sinh được`).toBe(1);
          const b = bosses[0];
          expect(squareFree(map, b.x, b.y, def.radius + BOSS_SPAWN_MARGIN)).toBe(true);
          expect(inMainRegion(map, def.radius * 0.8, b.x, b.y)).toBe(true);
          expect(map.dangerAt(b.x, b.y)).toBeGreaterThanOrEqual(def.minDanger);
        }
      } finally {
        spy.mockRestore();
      }
    });

    it(`${map.def.id} / ${def.id}: 3000 lần sinh (hạt giống cố định) KHÔNG lần nào rơi về luật cũ (chỗ chật)`, () => {
      // Hạt giống 7 làm bản 200 lần thử cũ rơi về luật cũ 6 / 3000 lần ở trieu_khu / giao_hoang (đo 30/11)
      expect(BOSS_STRICT_TRIES).toBeGreaterThanOrEqual(600);
      const spy = vi.spyOn(Math, "random").mockImplementation(lcg(7));
      try {
        for (let i = 0; i < 3000; i++) {
          const { w } = makeWorld(map);
          spawnMonster(w, def);
          const b = [...w.state.monsters.values()].find((m) => m.kind === def.id);
          expect(b, `lần ${i}: trùm phải sinh được`).toBeDefined();
          if (!squareFree(map, b!.x, b!.y, def.radius + BOSS_SPAWN_MARGIN))
            throw new Error(`lần ${i}: trùm rơi về luật cũ, đặt ở chỗ chật (${b!.x}, ${b!.y})`);
        }
      } finally {
        spy.mockRestore();
      }
    });

    it(`${map.def.id} / ${def.id}: còn nhiều chỗ sinh hợp lệ (vùng sinh đủ rộng, không chỉ vài điểm)`, () => {
      const { w } = makeWorld(map);
      let ok = 0;
      for (let y = 64; y < map.worldH - 64; y += 32)
        for (let x = 64; x < map.worldW - 64; x += 32) {
          if (map.dangerAt(x, y) < def.minDanger) continue;
          if (map.inSafe(x, y, 160) || map.circleBlocked(x, y, def.radius)) continue;
          if (bossSpawnOk(w, def, x, y)) ok++;
        }
      expect(ok).toBeGreaterThan(300); // đo lúc viết: >= 1000 ô 32 px mỗi bản đồ
    });
  }
});

describe("chỗ sinh trùm: không có chỗ rộng thì quay về luật cũ (không thiếu trùm)", () => {
  it("bản đồ chỉ còn hành lang 3 ô: chỗ rộng (bán kính + 32 px) không có, trùm vẫn sinh được ở hành lang", () => {
    const map = flatMap(60, 20);
    paint(map, 1, 1, 58, 18); // cây phủ kín
    paint(map, 1, 9, 58, 11, 0); // hành lang cỏ 3 ô (96 px): thân Xích Mãng (bán kính 24) lọt, hình vuông bán kính + 32 = 112 px thì không
    const def = MONSTER_BY_ID["mang"];
    const { w } = makeWorld(map);
    const rnd = lcg(4242);
    const spy = vi.spyOn(Math, "random").mockImplementation(rnd); // `rand` của máy chủ dùng Math.random: cố định để không chập chờn
    try {
      spawnMonster(w, def);
    } finally {
      spy.mockRestore();
    }
    const bosses = [...w.state.monsters.values()].filter((m) => m.kind === def.id);
    expect(bosses.length).toBe(1);
    expect(bossSpawnOk(w, def, bosses[0].x, bosses[0].y)).toBe(false); // đúng là đã lùi về luật cũ
    expect(map.circleBlocked(bosses[0].x, bosses[0].y, def.radius)).toBe(false);
  });
});

describe("trùm đuổi người trên bản đồ thật, đường thẳng bị chặn", () => {
  for (const { map, def } of BOSS_SITES) {
    it(`${map.def.id} / ${def.id}: 24 cặp (trùm, người) mà đường thẳng bị chặn: trùm tới tầm đánh trong hạn (30 giây, dài hơn cho trùm chậm), không rút`, () => {
      const rnd = lcg(map.def.seed ^ 0x9e3779b9);
      const move = def.radius * 0.8;
      // Hạn 30 giây cho trùm tốc độ thường (>= 100); trùm CHẬM (Hạt tộc, tốc độ 40-60, "bám chỗ" canh lăng) được hạn dài theo tỉ lệ vì đường vòng quanh vách của bản đồ sa mạc dài ~1.900 px (đo lát 8-A3:
      // Hạt Hoàng 47 giây ở tốc độ 40). Trùm KẸT thật (không nhích tới, như cỡ 36 ở một chỗ hẹp) vẫn đỏ vì hạn chỉ dài thêm, không vô hạn.
      const limitMs = Math.round(30_000 * Math.max(1, 100 / def.speed));
      let tried = 0;
      let guard = 0;
      const bad: string[] = [];
      while (tried < 24 && guard++ < 200_000) {
        const x = 64 + rnd() * (map.worldW - 128);
        const y = 64 + rnd() * (map.worldH - 128);
        if (map.dangerAt(x, y) < def.minDanger) continue;
        if (map.inSafe(x, y, 160) || map.circleBlocked(x, y, def.radius)) continue;
        const a = rnd() * Math.PI * 2;
        const dd = 100 + rnd() * (def.aggro - 120);
        const px = x + Math.cos(a) * dd;
        const py = y + Math.sin(a) * dd;
        if (px < 64 || py < 64 || px > map.worldW - 64 || py > map.worldH - 64) continue;
        if (map.circleBlocked(px, py, 12) || map.inSafe(px, py, 40)) continue;
        if (lineClear(map, x, y, px, py, move)) continue; // chỉ những ca cần đường vòng
        const { w } = makeWorld(map);
        w.now = 10_000;
        if (!bossSpawnOk(w, def, x, y) || !inMainRegion(map, move, px, py)) continue;
        tried++;
        w.bossMoves = true;
        const id = placeMonster(w, def, x, y);
        const m = w.state.monsters.get(id)!;
        const mc = w.mctrl.get(id)!;
        const { p } = addPlayer(w, "p1");
        p.x = px;
        p.y = py;
        p.hp = p.maxHp = 1_000_000_000;
        const reach = def.attackRange + PLAYER_RADIUS;
        let ok = false;
        let evaded = false;
        for (let t = 0; t < limitMs && !ok && !evaded; t += 50) {
          w.now += 50;
          tickMonsters(w, 0.05);
          ok = Math.hypot(m.x - p.x, m.y - p.y) <= reach;
          evaded = isEvading(w, mc);
        }
        if (!ok)
          bad.push(
            `(${Math.round(x)},${Math.round(y)}) -> (${Math.round(px)},${Math.round(py)}) ${evaded ? "rút" : "hết giờ"} ở (${Math.round(m.x)},${Math.round(m.y)})`,
          );
      }
      expect(tried).toBe(24);
      expect(bad).toEqual([]);
    });
  }

  it("quái thường (Hắc Hổ ở Lạc Hà): 24 cặp đường thẳng bị chặn đều tới được người", () => {
    const map = getMap("lac_ha")!;
    const def = MONSTER_BY_ID["ho"];
    const rnd = lcg(777);
    const move = def.radius * 0.8;
    let tried = 0;
    let guard = 0;
    const bad: string[] = [];
    while (tried < 24 && guard++ < 200_000) {
      const x = 64 + rnd() * (map.worldW - 128);
      const y = 64 + rnd() * (map.worldH - 128);
      if (
        map.dangerAt(x, y) < def.minDanger ||
        map.inSafe(x, y, 160) ||
        map.circleBlocked(x, y, def.radius)
      )
        continue;
      const a = rnd() * Math.PI * 2;
      const dd = 80 + rnd() * (def.aggro - 100);
      const px = x + Math.cos(a) * dd;
      const py = y + Math.sin(a) * dd;
      if (px < 64 || py < 64 || px > map.worldW - 64 || py > map.worldH - 64) continue;
      if (map.circleBlocked(px, py, 12) || map.inSafe(px, py, 40)) continue;
      if (lineClear(map, x, y, px, py, move)) continue;
      const { w } = makeWorld(map);
      w.now = 10_000;
      if (!inMainRegion(map, move, x, y) || !inMainRegion(map, move, px, py)) continue;
      tried++;
      const id = placeMonster(w, def, x, y);
      const m = w.state.monsters.get(id)!;
      const { p } = addPlayer(w, "p1");
      p.x = px;
      p.y = py;
      p.hp = p.maxHp = 1_000_000_000;
      let ok = false;
      for (let t = 0; t < 30_000 && !ok; t += 50) {
        w.now += 50;
        tickMonsters(w, 0.05);
        ok = Math.hypot(m.x - p.x, m.y - p.y) <= def.attackRange + PLAYER_RADIUS;
      }
      if (!ok)
        bad.push(`(${Math.round(x)},${Math.round(y)}) -> (${Math.round(px)},${Math.round(py)})`);
    }
    expect(tried).toBe(24);
    expect(bad).toEqual([]);
  });
});

describe("CPU: 8 trùm + 50 người trên bản đồ thật (ngân sách tick < 10 ms)", () => {
  for (const { map, def } of BOSS_SITES) {
    it(`${map.def.id} / ${def.id}: 30 giây mô phỏng, người đi lang thang trong tầm phát hiện: tick quái TB < 1 ms, p95 < 3 ms, p99 < 10 ms`, () => {
      const rnd = lcg(99);
      const { w } = makeWorld(map);
      w.now = 10_000;
      w.bossMoves = true;
      const sites: Array<[number, number]> = [];
      while (sites.length < 8) {
        const x = 64 + rnd() * (map.worldW - 128);
        const y = 64 + rnd() * (map.worldH - 128);
        if (map.dangerAt(x, y) < def.minDanger || map.inSafe(x, y, 160)) continue;
        if (map.circleBlocked(x, y, def.radius) || !bossSpawnOk(w, def, x, y)) continue;
        sites.push([x, y]);
      }
      for (const [x, y] of sites) placeMonster(w, def, x, y);
      const walkers: Array<{ p: ReturnType<typeof addPlayer>["p"]; a: number }> = [];
      for (let i = 0; i < 50; i++) {
        const [bx, by] = sites[i % 8];
        const a = rnd() * Math.PI * 2;
        const d = 100 + rnd() * (def.aggro - 120);
        const { p } = addPlayer(w, `p${i}`);
        p.x = bx + Math.cos(a) * d;
        p.y = by + Math.sin(a) * d;
        if (map.circleBlocked(p.x, p.y, 12) || map.inSafe(p.x, p.y, 40)) {
          p.x = bx;
          p.y = by + 200;
        }
        p.hp = p.maxHp = 1_000_000_000;
        walkers.push({ p, a: rnd() * Math.PI * 2 });
      }
      const ms: number[] = [];
      for (let t = 0; t < 600; t++) {
        w.now += 50;
        for (const o of walkers) {
          o.a += (rnd() - 0.5) * 0.4;
          const nx = o.p.x + Math.cos(o.a) * 4;
          const ny = o.p.y + Math.sin(o.a) * 4;
          if (!map.circleBlocked(nx, ny, 12) && !map.inSafe(nx, ny, 40)) {
            o.p.x = nx;
            o.p.y = ny;
          }
        }
        ms.push(measureSyncStepMs(() => tickMonsters(w, 0.05))); // CPU của luồng, không đồng hồ tường (#1215)
      }
      ms.sort((a, b) => a - b);
      const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
      // Đo lúc viết: TB ~0,04 ms, p95 ~0,1 ms, lớn nhất ~1,7 ms (lần tìm đường đầu tiên)
      expect(avg).toBeLessThan(1);
      expect(ms[Math.floor(ms.length * 0.95)]).toBeLessThan(3);
      // Không ghim giá trị lớn nhất: một nhịp dọn rác / tranh CPU với các tệp test chạy song song làm nó vọt lên mà không do mã (p99 đủ bắt tìm đường quá tay)
      expect(ms[Math.floor(ms.length * 0.99)]).toBeLessThan(10);
    });
  }
});
