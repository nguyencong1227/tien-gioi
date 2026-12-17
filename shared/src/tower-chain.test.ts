// Chuỗi 40 tầng của Vô Nhai Uyên: KIỂM CHÉO bảng THẬT (dựng mọi tầng, hệ đúng vòng theo đoạn,
// quái đúng bậc dải, towerRecordWin đi liền 40 tầng không nhảy / thưởng đúng trần ngày,
// sanitizeSoul vòng ghi-đọc `Soul.tower`). Mẫu nền cho bot đi tháp (lát T6, #2057).
//
// KHÁC `tower-rules.test.ts` (canh từng bộ kiểm CẤU TRÚC với đột biến dữ liệu): tệp này dựng MỌI tầng
// 1..40 của bảng thật và kiểm CHÉO sự nhất quán giữa các bảng (`TOWER_PLAN` × `TOWER_POOLS` ×
// `TOWER_FLOOR_NAMES` × `TOWER_BAND_REALM` × `TOWER_ELEMENTS`), rồi chạy một lượt thắng liền 40 tầng
// và vòng ghi-đọc chân linh — những gì bộ kiểm cấu trúc KHÔNG duyệt theo chuỗi.
import { describe, expect, it } from "vitest";
import {
  MONSTER_REALM,
  SUMMON_ONLY_KINDS,
  TOWER_BAND_LAST_FLOOR,
  TOWER_BAND_REALM,
  TOWER_DAILY_FLOORS,
  TOWER_ELEMENTS,
  TOWER_FLOORS,
  TOWER_FLOOR_NAMES,
  TOWER_MAX_MONSTERS,
  TOWER_PLAN,
  TOWER_SEGMENT_FLOORS,
  dayKey,
  newSoul,
  sanitizeSoul,
  towerFloorOf,
  towerRecordWin,
  towerRewardsLeft,
  type SoulTower,
} from "./index";

const FLOORS = Array.from({ length: TOWER_FLOORS }, (_, i) => towerFloorOf(i + 1));

describe("chuỗi 40 tầng — dựng mọi tầng của bảng THẬT (kiểm chéo)", () => {
  it("mọi tầng 1..40 dựng được (không undefined) với đủ trường cơ bản", () => {
    expect(FLOORS).toHaveLength(TOWER_FLOORS);
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      const f = towerFloorOf(n);
      expect(f, `tầng ${n} phải dựng được từ bảng thật`).toBeDefined();
      expect(f!.n).toBe(n);
      expect(f!.name, `tên tầng ${n}`).toBe(TOWER_FLOOR_NAMES[n - 1]);
      expect(f!.segment).toBe(Math.ceil(n / TOWER_SEGMENT_FLOORS));
      expect(f!.pos).toBe(((n - 1) % TOWER_SEGMENT_FLOORS) + 1);
      expect(f!.spawns.length, `tầng ${n} phải có quái`).toBeGreaterThan(0);
      expect(f!.total, `tổng quái tầng ${n}`).toBeGreaterThan(0);
    }
  });

  it("tên tháp đủ 40 tầng khớp `TOWER_FLOORS`", () => {
    expect(TOWER_FLOOR_NAMES).toHaveLength(TOWER_FLOORS);
  });

  it("tổng quái mỗi tầng <= TOWER_MAX_MONSTERS (giữ ngân sách tick < 10 ms)", () => {
    for (const f of FLOORS)
      expect(f!.total, `tầng ${f!.n}: ${f!.total} quái`).toBeLessThanOrEqual(TOWER_MAX_MONSTERS);
  });

  it("hệ đúng vòng theo đoạn: kim → mộc → thuỷ → hoả → thổ, lặp mỗi 5 đoạn", () => {
    for (const f of FLOORS) {
      const expectEl = TOWER_ELEMENTS[(f!.segment - 1) % TOWER_ELEMENTS.length];
      expect(f!.element, `tầng ${f!.n} (đoạn ${f!.segment})`).toBe(expectEl);
    }
    // Cả 5 hệ đều xuất hiện trong chuỗi.
    expect(new Set(FLOORS.map((f) => f!.element))).toEqual(new Set(TOWER_ELEMENTS));
  });

  it("đoạn dưới (1-20) = dải thap, đoạn trên (21-40) = dải cao; realm khớp dải", () => {
    for (const f of FLOORS) {
      const expectBand = f!.n <= TOWER_BAND_LAST_FLOOR.thap ? "thap" : "cao";
      expect(f!.band, `tầng ${f!.n}`).toBe(expectBand);
      expect(f!.realm, `realm tầng ${f!.n}`).toBe(TOWER_BAND_REALM[f!.band]);
    }
  });

  it("mọi quái sinh có thật, đúng bậc cảnh giới của dải, không chỉ-triệu-hồi", () => {
    for (const f of FLOORS) {
      for (const s of f!.spawns) {
        expect(MONSTER_REALM[s.id], `quái ${s.id} tầng ${f!.n} phải có thật`).toBe(f!.realm);
        expect(SUMMON_ONLY_KINDS.includes(s.id), `quái chỉ-triệu-hồi ${s.id} tầng ${f!.n}`).toBe(
          false,
        );
      }
    }
  });

  it("loại tầng = vai đầu của kế hoạch; goalCount = số con của vai đó", () => {
    for (const f of FLOORS) {
      const head = TOWER_PLAN[f!.pos - 1][0];
      expect(f!.kind, `tầng ${f!.n}`).toBe(head.role);
      expect(f!.goalCount, `goalCount tầng ${f!.n}`).toBe(head.count);
    }
  });
});

describe("towerRecordWin — đi liền 40 tầng của tháp thật (#2057 T6)", () => {
  const NOW = Date.UTC(2026, 11, 18, 3, 0, 0); // 10:00 giờ Việt Nam ngày 18/12
  const TODAY = dayKey(NOW);

  it("thắng lần lượt 1..40: best lên 40 KHÔNG nhảy, mọi tầng là lần đầu, đúng 10 thưởng ngày rồi dừng", () => {
    let t: SoulTower | undefined;
    const rewarded: boolean[] = [];
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      const w = towerRecordWin(t, n, NOW);
      expect(w, `thắng tầng ${n}`).toBeDefined();
      expect(w!.first, `tầng ${n} là lần đầu khi đi liền từ best+1`).toBe(true);
      expect(w!.tower.best, `best sau tầng ${n}`).toBe(n); // KHÔNG nhảy tầng
      rewarded.push(w!.rewarded);
      t = w!.tower;
    }
    expect(t!.best).toBe(TOWER_FLOORS);
    // Chỉ 10 tầng đầu trong ngày được thưởng, tầng 11 trở đi KHÔNG (trần ngày).
    expect(rewarded.filter(Boolean)).toHaveLength(TOWER_DAILY_FLOORS);
    expect(rewarded.slice(0, TOWER_DAILY_FLOORS).every(Boolean)).toBe(true);
    expect(rewarded.slice(TOWER_DAILY_FLOORS).every((r) => !r)).toBe(true);
    expect(towerRewardsLeft(t, NOW)).toBe(0);
  });

  it("sang ngày mới: thưởng lại từ đầu (chuỗi dài không bị khoá vĩnh viễn)", () => {
    const TOMORROW = NOW + 24 * 60 * 60 * 1000;
    const t: SoulTower = {
      best: TOWER_FLOORS,
      daily: { day: TODAY, floors: TOWER_DAILY_FLOORS },
    };
    expect(towerRewardsLeft(t, NOW)).toBe(0); // hết lượt hôm nay
    const w = towerRecordWin(t, TOWER_FLOORS, TOMORROW); // thắng lại tầng cao nhất ngày mới
    expect(w?.rewarded, `ngày mới được thưởng lại`).toBe(true);
    expect(w?.tower.best).toBe(TOWER_FLOORS); // best không vượt 40
  });
});

describe("sanitizeSoul — vòng ghi-đọc `Soul.tower` (tiến độ giữ qua kiếp)", () => {
  const TODAY = "2026-12-18";
  const withTower = (soul: ReturnType<typeof newSoul>, tower: unknown) => ({ ...soul, tower });

  it("viết tiến độ tháp thật, sanitizeSoul đọc lại đúng (best + daily)", () => {
    const soul = withTower(newSoul("linh", TODAY), {
      best: 20,
      daily: { day: TODAY, floors: 5 },
    });
    const back = sanitizeSoul(soul, TODAY)!;
    expect(back.tower).toEqual({ best: 20, daily: { day: TODAY, floors: 5 } });
  });

  it("file bẩn: best âm + ngày sai dạng → bỏ khoá tower (giữ tệp chân linh gọn)", () => {
    const soul = withTower(newSoul("linh", TODAY), {
      best: -9,
      daily: { day: "18-12-2026", floors: 99 },
    });
    expect(sanitizeSoul(soul, TODAY)!.tower).toBeUndefined();
  });

  it("file bẩn: best hợp lệ + ngày sai dạng → giữ best, bỏ daily", () => {
    const soul = withTower(newSoul("linh", TODAY), { best: 12, daily: { day: "nope", floors: 3 } });
    expect(sanitizeSoul(soul, TODAY)!.tower).toEqual({ best: 12 });
  });

  it("best 0 + daily hợp lệ → giữ daily (chưa thắng nhưng đang chơi hôm nay)", () => {
    const soul = withTower(newSoul("linh", TODAY), {
      best: 0,
      daily: { day: TODAY, floors: 2 },
    });
    expect(sanitizeSoul(soul, TODAY)!.tower).toEqual({ best: 0, daily: { day: TODAY, floors: 2 } });
  });
});
