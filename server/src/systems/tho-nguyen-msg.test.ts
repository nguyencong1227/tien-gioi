// Thọ nguyên lát 2 — tin riêng {age,max,stage} cho CHỦ (mục 2.5, #3349): gửi MỖI lần vào phòng (sendLifeNow, kể cả nối lại) + khi số đổi (sendLifeIfChanged); max=null khi Luyện Hư+.
import { describe, expect, it } from "vitest";
import { DEFAULT_MAP_ID, START_AGE, getMap, thoMaxAgeOf } from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import { lifeFlagFromEnv, lifeInfoOf, sendLifeIfChanged, sendLifeNow } from "./tho-nguyen-msg";

describe("thọ nguyên: tin riêng cho chủ (LifeInfo)", () => {
  it("lifeInfoOf: tuổi từ ageMy, max theo cảnh giới, stage theo tỉ lệ tuổi/thọ", () => {
    expect(lifeInfoOf(0, 0)).toEqual({ age: START_AGE, max: 70, stage: 0 });
    expect(lifeInfoOf(1000, 0)).toEqual({ age: START_AGE + 1, max: 70, stage: 0 }); // floor(ageMy/1000)=1
    // Luyện Hư (realm 6): không thọ tối đa → max null, tóc mức 0 (không bạc)
    expect(lifeInfoOf(0, 6)).toEqual({ age: START_AGE, max: null, stage: 0 });
    expect(thoMaxAgeOf(6)).toBeUndefined(); // hợp đồng: không thọ tối đa
  });

  it("cờ off (mặc định): KHÔNG gửi tin dù tuổi đã trôi nhiều", () => {
    const { w, lifes } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    const { p, c } = addPlayer(w, "A");
    c.life.ageMy = 5000; // tuổi hiển thị đã vượt nhiều mốc
    sendLifeIfChanged(w, p.name, p, c);
    expect(lifes).toHaveLength(0);
  });

  it("cờ show + ngoài trấn: gửi {age,max,stage} cho chủ; Luyện Hư trở lên max=null", () => {
    const { w, lifes } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { p, c } = addPlayer(w, "A"); // realm 0
    sendLifeIfChanged(w, p.name, p, c);
    expect(lifes).toEqual([{ sid: "A", msg: { age: START_AGE, max: thoMaxAgeOf(0), stage: 0 } }]);
    const { p: p2, c: c2 } = addPlayer(w, "B", 6); // realm 6 Luyện Hư
    sendLifeIfChanged(w, p2.name, p2, c2);
    expect(lifes[1].msg.max).toBeNull();
    expect(lifes[1].msg.stage).toBe(0);
  });

  it("chỉ gửi khi ba số đổi: tick lại không đổi thì KHÔNG gửi lại, đổi thì gửi mới", () => {
    const { w, lifes } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "full";
    const { p, c } = addPlayer(w, "A");
    sendLifeIfChanged(w, p.name, p, c); // lần 1: gửi (lifeSent trống)
    sendLifeIfChanged(w, p.name, p, c); // lần 2: không đổi → KHÔNG gửi
    sendLifeIfChanged(w, p.name, p, c); // lần 3: không đổi → KHÔNG gửi
    expect(lifes).toHaveLength(1);
    c.life.ageMy = 3_000_000; // tuổi hiển thị tăng mạnh → đổi → gửi lại
    sendLifeIfChanged(w, p.name, p, c);
    expect(lifes).toHaveLength(2);
    expect(lifes[1].msg.age).toBe(START_AGE + 3000);
  });

  it("lifeFlagFromEnv: off|show|full; viết hoa / lạ / trống → off (mặc định)", () => {
    expect(lifeFlagFromEnv({ THO_NGUYEN: "show" })).toBe("show");
    expect(lifeFlagFromEnv({ THO_NGUYEN: "FULL" })).toBe("full");
    expect(lifeFlagFromEnv({ THO_NGUYEN: " off " })).toBe("off"); // cắt khoảng trắng
    expect(lifeFlagFromEnv({ THO_NGUYEN: "off" })).toBe("off");
    expect(lifeFlagFromEnv({})).toBe("off"); // vắng → off
    expect(lifeFlagFromEnv({ THO_NGUYEN: "bananas" })).toBe("off"); // lạ → off
  });

  it("sendLifeNow: cờ off KHÔNG gửi; show gửi HIỆN TẠI không điều kiện (kể cả khi số KHÔNG đổi — nối lại)", () => {
    // cờ off: KHÔNG gửi
    const { w: w0, lifes: l0 } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    const { p: p0, c: c0 } = addPlayer(w0, "A");
    c0.life.ageMy = 999_000; // tuổi đã trôi nhiều
    sendLifeNow(w0, p0.name, p0, c0);
    expect(l0).toHaveLength(0);
    // cờ show: lifeSent đã có (mô phỏng nối lại — số server KHÔNG đổi) nhưng vẫn PHẢI gửi để client mới có giá trị
    const { w, lifes } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { p, c } = addPlayer(w, "A");
    sendLifeIfChanged(w, p.name, p, c); // lần gửi đầu (tick) → lifeSent đã đặt
    expect(lifes).toHaveLength(1);
    sendLifeNow(w, p.name, p, c); // vào phòng lại (nối lại): số KHÔNG đổi nhưng vẫn gửi
    expect(lifes).toHaveLength(2);
    expect(lifes[1]).toEqual({ sid: "A", msg: { age: START_AGE, max: thoMaxAgeOf(0), stage: 0 } });
  });

  it("sendLifeNow sau đó sendLifeIfChanged cùng giá trị: KHÔNG gửi trùng (lifeSent đã cập nhật)", () => {
    const { w, lifes } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "full";
    const { p, c } = addPlayer(w, "A");
    sendLifeNow(w, p.name, p, c); // vào phòng: gửi 1
    sendLifeIfChanged(w, p.name, p, c); // tick ngay sau, số chưa đổi → KHÔNG gửi trùng
    expect(lifes).toHaveLength(1);
  });
});
