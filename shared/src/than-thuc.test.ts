// Test hợp đồng đoạt xá (X1, #3405): thang, nền theo cảnh giới, kẹp, sanitize, trần ngày, giữ qua kiếp, bế tử quan, tin nhắn riêng chủ.
// Đột biến bất kỳ công thức / trần nào ở `than-thuc.ts` thì test này ĐỎ (giá trị assertion exact + biên).

import { describe, expect, it } from "vitest";
import {
  betuQuanBonus,
  dailyGainAllowed,
  DAO_TAM_BASE,
  DAO_TAM_MAX,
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
  thanThucBase,
  totalDaoTam,
  totalThanThuc,
} from "./than-thuc";

describe("nền theo cảnh giới (mục 6.1)", () => {
  it("Thần thức nền = min(60, 10 + 5 × bậc cảnh giới)", () => {
    expect(thanThucBase(0)).toBe(10); // Phàm Nhân
    expect(thanThucBase(1)).toBe(15); // Luyện Khí
    expect(thanThucBase(2)).toBe(20); // Trúc Cơ
    expect(thanThucBase(5)).toBe(35); // Hóa Thần
    expect(thanThucBase(9)).toBe(55); // Độ Kiếp (vẫn < trần 60)
  });
  it("nền chạm trần 60 từ bậc >= 10 (bậc 9 = 55, bậc 10 = 60)", () => {
    expect(thanThucBase(10)).toBe(60); // 10 + 5×10 = 60, chạm trần
    expect(thanThucBase(99)).toBe(THAN_THUC_BASE_CAP); // vượt -> kẹp trần 60
    expect(THAN_THUC_BASE_CAP).toBe(60);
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
    expect(DAO_TAM_MAX).toBe(100);
    expect(totalDaoTam(0)).toBe(20);
  });
});

describe("kẹp tổng 0..100 (mục 6.1)", () => {
  it("tổng = nền + phần cộng, không vượt trần", () => {
    expect(totalThanThuc(2, 5)).toBe(25); // 20 nền + 5
    expect(totalThanThuc(2, 1000)).toBe(THAN_THUC_MAX); // kẹp trên
    expect(totalDaoTam(1000)).toBe(DAO_TAM_MAX);
  });
  it("phần cộng âm / NaN giữ nền (coi là 0, KHÔNG tụt dưới nền — sửa lỗi mất nền)", () => {
    expect(totalThanThuc(2, -50)).toBe(20); // nền 20, added âm -> coi 0
    expect(totalDaoTam(-999)).toBe(DAO_TAM_BASE); // nền 20
    expect(totalThanThuc(2, Number.NaN)).toBe(20); // NaN -> coi 0
    expect(totalDaoTam(Number.NaN)).toBe(DAO_TAM_BASE);
  });
  it("trần hai chỉ số đều 100", () => {
    expect(THAN_THUC_MAX).toBe(100);
    expect(DAO_TAM_MAX).toBe(100);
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
  it("floor phần cộng thập phân về SỐ NGUYÊN (A chốt PR #3420: mọi phần cộng là số nguyên)", () => {
    expect(sanitizeThanThucData({ thanThuc: 7.9, daoTam: 3.5 })).toEqual({
      thanThuc: 7,
      daoTam: 3,
    });
    expect(sanitizeThanThucData({ thanThuc: 0.1, daoTam: 0.9 })).toEqual({
      thanThuc: 0,
      daoTam: 0,
    });
  });
  it("KHÔNG đọc thuộc tính thừa kế (hasOwn: chặn prototype pollution)", () => {
    // `thanThuc` / `daoTam` nằm trên prototype, KHÔNG phải thuộc tính chính chủ -> hasOwn bỏ qua, trả 0.
    const proto = { thanThuc: 999, daoTam: 888 };
    const evil = Object.create(proto);
    expect(sanitizeThanThucData(evil)).toEqual({ thanThuc: 0, daoTam: 0 });
  });
});

describe("trần ngày (mỗi nguồn +2, mỗi chỉ số tổng +5)", () => {
  it("hằng trần", () => {
    expect(DOAT_XA_GAIN_PER_SOURCE).toBe(2);
    expect(DOAT_XA_GAIN_PER_STAT).toBe(5);
  });
  it("một lần cộng bị chặn ở amount và trần nguồn +2", () => {
    expect(dailyGainAllowed(0, 0, 10)).toBe(2); // muốn +10 -> chỉ +2 (trần nguồn)
    expect(dailyGainAllowed(0, 0, 1)).toBe(1);
    expect(dailyGainAllowed(0, 0, 2)).toBe(2);
  });
  it("TRẦN NGUỒN: cùng một nguồn cộng hai lần trong ngày dừng ở +2 (mục 6.1)", () => {
    let sourceToday = 0;
    let statToday = 0;
    const a1 = dailyGainAllowed(statToday, sourceToday, 2); // +2 -> source 2, stat 2
    sourceToday += a1;
    statToday += a1;
    const a2 = dailyGainAllowed(statToday, sourceToday, 2); // nguồn đã +2 -> +0
    sourceToday += a2;
    statToday += a2;
    expect(a1).toBe(2);
    expect(a2).toBe(0);
    expect(sourceToday).toBe(2); // nguồn này chỉ được +2 (KHÔNG +4)
    expect(statToday).toBe(2); // KHÔNG phải +4 (lỗi cũ: dailyGainAllowed chỉ kẹp một lần gọi)
  });
  it("TRẦN TỔNG: tổng trong ngày không quá +5 (ba nguồn KHÁC nhau)", () => {
    let statToday = 0;
    const a1 = dailyGainAllowed(statToday, 0, 2); // nguồn mới: +2 -> 2
    statToday += a1;
    const a2 = dailyGainAllowed(statToday, 0, 2); // +2 -> 4
    statToday += a2;
    const a3 = dailyGainAllowed(statToday, 0, 2); // room tổng còn 1 -> +1 -> 5
    statToday += a3;
    const a4 = dailyGainAllowed(statToday, 0, 2); // đầy -> +0
    statToday += a4;
    expect(a1 + a2 + a3 + a4).toBe(DOAT_XA_GAIN_PER_STAT);
    expect(statToday).toBe(5);
  });
  it("trần tổng: còn room 1 khi tổng đã +4", () => {
    expect(dailyGainAllowed(4, 0, 2)).toBe(1); // room tổng 1
    expect(dailyGainAllowed(5, 0, 2)).toBe(0); // tổng đầy
    expect(dailyGainAllowed(8, 0, 2)).toBe(0); // tổng quá trần (rác) -> 0
  });
  it("trần nguồn chặt hơn trần tổng: nguồn đã +2 dù tổng còn room", () => {
    expect(dailyGainAllowed(0, 2, 2)).toBe(0); // statRoom = 5 nhưng sourceRoom = 0
    expect(dailyGainAllowed(3, 2, 5)).toBe(0); // source đầy -> 0 dù tổng còn room 2
  });
  it("amount âm / rác -> 0 (fail-closed, KHÔNG mở lại trần ngày)", () => {
    expect(dailyGainAllowed(0, 0, -5)).toBe(0);
    expect(dailyGainAllowed(Number.NaN, 0, 2)).toBe(0); // statToday rác -> 0 (KHÔNG cho đầy trần)
    expect(dailyGainAllowed(0, Number.NaN, 2)).toBe(0); // sourceToday rác -> 0
    expect(dailyGainAllowed(0, 0, Number.NaN)).toBe(0); // amount rác -> 0
    expect(dailyGainAllowed(0, 0, Number.POSITIVE_INFINITY)).toBe(0); // amount +∞ -> 0
  });
});

describe("giữ lại qua kiếp (mục 6.1)", () => {
  it("Thần thức MẤT hết phần cộng", () => {
    expect(THAN_THUC_REBIRTH_KEEP).toBe(0);
    expect(rebirthThanThuc()).toBe(0);
  });
  it("Đạo tâm giữ 20% phần cộng (làm tròn XUỐNG nguyên), tối đa 10", () => {
    expect(DAO_TAM_REBIRTH_KEEP_RATE).toBe(0.2);
    expect(DAO_TAM_REBIRTH_KEEP_MAX).toBe(10);
    expect(rebirthDaoTam(50)).toBe(10); // 50 × 0,2 = 10 (đúng trần)
    expect(rebirthDaoTam(100)).toBe(10); // bị chặn trần
    expect(rebirthDaoTam(20)).toBe(4); // 20 × 0,2
    expect(rebirthDaoTam(7)).toBe(1); // sàn: floor(1,4) = 1 (mọi phần cộng là số nguyên, A chốt PR #3420; KHÔNG dính đuôi 1,4000000000000001)
    expect(Number.isInteger(rebirthDaoTam(7))).toBe(true); // kết quả luôn là số nguyên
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
