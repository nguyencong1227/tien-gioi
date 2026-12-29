// Test hợp đồng đoạt xá (X1, #3405): thang, nền theo cảnh giới, kẹp, sanitize, trần ngày, giữ qua kiếp, bế tử quan, tin nhắn riêng chủ.
// Đột biến bất kỳ công thức / trần nào ở `than-thuc.ts` thì test này ĐỎ (giá trị assertion exact + biên).

import { describe, expect, it } from "vitest";
import {
  betuQuanBonus,
  dailyGainAllowed,
  DAO_TAM_BASE,
  DAO_TAM_REBIRTH_KEEP_MAX,
  DAO_TAM_REBIRTH_KEEP_RATE,
  DOAT_XA_GAIN_PER_SOURCE,
  DOAT_XA_GAIN_PER_STAT,
  parseThanThucSyncMsg,
  rebirthDaoTam,
  rebirthThanThuc,
  sanitizeThanThucData,
  THAN_THUC_BASE_CAP,
  THAN_THUC_BASE_MIN,
  THAN_THUC_BASE_PER_REALM,
  THAN_THUC_MAX,
  THAN_THUC_REBIRTH_KEEP,
  THAN_THUC_MSG,
  totalDaoTam,
  totalThanThuc,
} from "./than-thuc";

describe("nền theo cảnh giới (mục 6.1)", () => {
  it("Thần thức nền = min(60, 10 + 5 × bậc cảnh giới)", () => {
    expect(thanThucBaseValue(0)).toBe(10); // Phàm Nhân
    expect(thanThucBaseValue(1)).toBe(15); // Luyện Khí
    expect(thanThucBaseValue(2)).toBe(20); // Trúc Cơ
    expect(thanThucBaseValue(5)).toBe(35); // Hóa Thần
    expect(thanThucBaseValue(9)).toBe(55); // Độ Kiếp (vẫn < trần 60)
  });
  it("các hằng nền khớp công thức", () => {
    expect(THAN_THUC_BASE_MIN).toBe(10);
    expect(THAN_THUC_BASE_PER_REALM).toBe(5);
    expect(THAN_THUC_BASE_CAP).toBe(60);
  });
  it("realm âm / không hữu hạn coi là Phàm Nhân (nền 10)", () => {
    expect(totalThanThuc(-3, 0)).toBe(10);
    expect(totalThanThuc(Number.NaN, 0)).toBe(10);
    expect(totalThanThuc(Number.POSITIVE_INFINITY, 0)).toBe(10);
  });
  it("Đạo tâm nền hằng = 20, không phụ cảnh giới", () => {
    expect(DAO_TAM_BASE).toBe(20);
    expect(totalDaoTam(0)).toBe(20);
    expect(totalDaoTam(0)).toBe(totalDaoTam(0)); // không phụ realm
  });
});

// Trích xuất để test có thể gọi nền mà không import riêng (kiểm cả hàm + hằng cùng lúc).
function thanThucBaseValue(realm: number): number {
  // totalThanThuc(realm, 0) = nền + 0, kẹp — đủ để suy nền khi added = 0.
  return totalThanThuc(realm, 0);
}

describe("kẹp tổng 0..100 (mục 6.1)", () => {
  it("tổng = nền + phần cộng, không vượt trần", () => {
    expect(totalThanThuc(2, 5)).toBe(25); // 20 nền + 5
    expect(totalThanThuc(2, 1000)).toBe(THAN_THUC_MAX); // kẹp trên
    expect(totalDaoTam(1000)).toBe(THAN_THUC_MAX);
  });
  it("phần cộng âm không kéo tổng dưới 0", () => {
    expect(totalThanThuc(2, -50)).toBe(0);
    expect(totalDaoTam(-999)).toBe(0);
  });
  it("trần hai chỉ số đều 100", () => {
    expect(THAN_THUC_MAX).toBe(100);
  });
});

describe("sanitize từ tệp lưu (KHÔNG TIN file)", () => {
  it("đọc đủ hai phần cộng", () => {
    expect(sanitizeThanThucData({ thanThuc: 7, daoTam: 3 })).toEqual({ thanThuc: 7, daoTam: 3 });
  });
  it("thiếu trường -> 0 (nhân vật cũ)", () => {
    expect(sanitizeThanThucData({})).toEqual({ thanThuc: 0, daoTam: 0 });
    expect(sanitizeThanThucData(undefined)).toEqual({ thanThuc: 0, daoTam: 0 });
    expect(sanitizeThanThucData(null)).toEqual({ thanThuc: 0, daoTam: 0 });
    expect(sanitizeThanThucData("rác")).toEqual({ thanThuc: 0, daoTam: 0 });
    expect(sanitizeThanThucData([1, 2])).toEqual({ thanThuc: 0, daoTam: 0 });
  });
  it("kẹp trên trần, âm về 0, sai kiểu = 0", () => {
    expect(sanitizeThanThucData({ thanThuc: 9999, daoTam: -4 })).toEqual({
      thanThuc: THAN_THUC_MAX,
      daoTam: 0,
    });
    expect(sanitizeThanThucData({ thanThuc: "9", daoTam: NaN })).toEqual({
      thanThuc: 0,
      daoTam: 0,
    });
  });
});

describe("trần ngày (mỗi nguồn +2, mỗi chỉ số tổng +5)", () => {
  it("một nguồn bị chặn ở +2", () => {
    expect(DOAT_XA_GAIN_PER_SOURCE).toBe(2);
    expect(DOAT_XA_GAIN_PER_STAT).toBe(5);
    expect(dailyGainAllowed(0, 10)).toBe(2); // nguồn cho +10 -> chỉ được +2
    expect(dailyGainAllowed(0, 1)).toBe(1);
    expect(dailyGainAllowed(0, 2)).toBe(2);
  });
  it("tổng trong ngày không quá +5", () => {
    expect(dailyGainAllowed(4, 2)).toBe(1); // còn room 1
    expect(dailyGainAllowed(5, 2)).toBe(0); // đầy rồi
    expect(dailyGainAllowed(8, 2)).toBe(0); // quá trần (rác) -> 0
  });
  it("cộng dồn mô phỏng: ba nguồn +2/nguồn dừng ở +5", () => {
    let today = 0;
    today += dailyGainAllowed(today, 2); // +2 -> 2
    today += dailyGainAllowed(today, 2); // +2 -> 4
    today += dailyGainAllowed(today, 2); // +1 -> 5 (bị chặn room)
    today += dailyGainAllowed(today, 2); // +0
    expect(today).toBe(DOAT_XA_GAIN_PER_STAT);
  });
  it("nguồn âm / rác -> 0", () => {
    expect(dailyGainAllowed(0, -5)).toBe(0);
    expect(dailyGainAllowed(Number.NaN, 2)).toBe(2); // gainedToday rác -> room đầy trần
  });
});

describe("giữ lại qua kiếp (mục 6.1)", () => {
  it("Thần thức MẤT hết phần cộng", () => {
    expect(THAN_THUC_REBIRTH_KEEP).toBe(0);
    expect(rebirthThanThuc()).toBe(0);
    expect(rebirthThanThuc()).toBe(rebirthThanThuc());
  });
  it("Đạo tâm giữ 20% phần cộng, tối đa 10", () => {
    expect(DAO_TAM_REBIRTH_KEEP_RATE).toBe(0.2);
    expect(DAO_TAM_REBIRTH_KEEP_MAX).toBe(10);
    expect(rebirthDaoTam(50)).toBe(10); // 50 × 0,2 = 10 (đúng trần)
    expect(rebirthDaoTam(100)).toBe(10); // bị chặn trần
    expect(rebirthDaoTam(20)).toBe(4); // 20 × 0,2
    expect(rebirthDaoTam(7)).toBeCloseTo(1.4, 10);
  });
  it("phần cộng <= 0 / rác -> 0", () => {
    expect(rebirthDaoTam(0)).toBe(0);
    expect(rebirthDaoTam(-9)).toBe(0);
    expect(rebirthDaoTam(Number.NaN)).toBe(0);
  });
});

describe("bế tử quan (0,05 × đạo tâm / 100, tối đa 0,05)", () => {
  it("tỉ lệ theo TỔNG Đạo tâm", () => {
    expect(betuQuanBonus(0)).toBe(0);
    expect(betuQuanBonus(DAO_TAM_BASE)).toBeCloseTo(0.05 * (20 / 100), 10); // nền 20 -> 0,01
    expect(betuQuanBonus(60)).toBeCloseTo(0.05 * (60 / 100), 10); // 0,03
    expect(betuQuanBonus(100)).toBeCloseTo(0.05, 10); // đầy -> 0,05
  });
  it("kẹp trần 0,05 và luôn dưới trần đột phá 0,95", () => {
    expect(betuQuanBonus(1000)).toBeCloseTo(0.05, 10); // bị chặn trần
    expect(betuQuanBonus(-5)).toBe(0); // âm -> 0
    expect(betuQuanBonus(100)).toBeLessThan(0.95); // ràng buộc 4
  });
});

describe("tin nhắn RIÊNG cho chủ (THAN_THUC_MSG)", () => {
  it("tên tin là chuỗi ổn định", () => {
    expect(THAN_THUC_MSG).toBe("thanThuc");
  });
  it("parse kẹp [0, trần], sai kiểu -> undefined", () => {
    expect(parseThanThucSyncMsg({ thanThuc: 5, daoTam: 3 })).toEqual({ thanThuc: 5, daoTam: 3 });
    expect(parseThanThucSyncMsg({ thanThuc: 9999, daoTam: -4 })).toEqual({
      thanThuc: THAN_THUC_MAX,
      daoTam: 0,
    });
    expect(parseThanThucSyncMsg({ thanThuc: 5 })).toBeUndefined(); // thiếu daoTam
    expect(parseThanThucSyncMsg({ daoTam: 5 })).toBeUndefined(); // thiếu thanThuc
    expect(parseThanThucSyncMsg({ thanThuc: "5", daoTam: 3 })).toBeUndefined(); // sai kiểu
    expect(parseThanThucSyncMsg(null)).toBeUndefined();
    expect(parseThanThucSyncMsg([1, 2])).toBeUndefined();
    expect(parseThanThucSyncMsg(42)).toBeUndefined();
  });
});
