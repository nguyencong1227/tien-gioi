import { describe, expect, it } from "vitest";
import { startupWarnings } from "../startup";
import { featureFlagNotices, featureFlagWarnings } from "./feature-flags";

const NAMES = ["KY_NGO", "DOAT_XA", "THE_CUC", "DONG_PHU", "LINH_THU", "TRAN_PHAP"];

describe("log khởi động của cờ Đợt 5", () => {
  it("không đặt / tắt: không dòng log, không cảnh báo", () => {
    expect(featureFlagNotices({})).toEqual([]);
    expect(featureFlagWarnings({})).toEqual([]);
    for (const name of NAMES) {
      for (const value of ["", "off", "0", "false", " NO "]) {
        expect(featureFlagNotices({ [name]: value })).toEqual([]);
        expect(featureFlagWarnings({ [name]: value })).toEqual([]);
      }
    }
  });

  it.each(NAMES)("%s bật: đúng một dòng nêu tên cờ", (name) => {
    for (const value of ["on", "1", "true", " Yes "]) {
      const lines = featureFlagNotices({ [name]: value });
      expect(lines).toHaveLength(1);
      expect(lines[0]).toContain(`BẬT (${name})`);
    }
  });

  it.each(NAMES)("%s gõ nhầm: cảnh báo đi qua startupWarnings", (name) => {
    const mine = startupWarnings({ [name]: "onn" }).filter((w) => w.startsWith(`${name}=`));
    const gm = ["DOAT_XA", "DONG_PHU", "LINH_THU", "TRAN_PHAP"].includes(name) ? ", gm" : "";
    expect(mine).toEqual([`${name}='onn' không hợp lệ (dùng on${gm} hoặc off): đang TẮT.`]);
    expect(featureFlagNotices({ [name]: "onn" })).toEqual([]);
  });

  it("LINH_THU thiếu DONG_PHU thì cảnh báo, đủ cả hai thì không", () => {
    expect(featureFlagWarnings({ LINH_THU: "on" })).toEqual([expect.stringContaining("DONG_PHU")]);
    expect(featureFlagWarnings({ LINH_THU: "on", DONG_PHU: "on" })).toEqual([]);
    expect(featureFlagWarnings({ DONG_PHU: "on" })).toEqual([]);
  });
});
