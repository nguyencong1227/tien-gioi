// Thọ nguyên lát 2 — đếm tuổi trong `tickWorld` (mục 118, #3349): tuổi trôi CHỈ khi cờ `show`/`full` VÀ ở NGOÀI trấn
// (`inSafe`); `ageMy` cộng phần nghìn năm theo `thoMinutesPerYear` cảnh giới, `outMs` ghi ms ngoài trấn theo cảnh giới.
// Cờ `off` (mặc định) thì không tốn gì; Luyện Hư trở lên (`thoMinutesPerYear` undefined) không già. World giả, không server.
import { describe, expect, it } from "vitest";
import { DEFAULT_MAP_ID, START_AGE, ageFromMy, getMap, thoMinutesPerYear } from "@tien-gioi/shared";
import { tickWorld } from "./tick";
import { addPlayer, makeWorld } from "./test-helpers";

const TICK = 50; // ms/tick, như `WorldRoom`
const step = (w: ReturnType<typeof makeWorld>["w"], ms: number) => {
  for (let left = ms; left > 0; left -= TICK) {
    w.now += TICK;
    tickWorld(w, TICK);
  }
};

describe("thọ nguyên: đếm tuổi trong tickWorld", () => {
  it("cờ off (mặc định): tuổi KHÔNG trôi dù ở ngoài trấn", () => {
    const { w, sys } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    void sys;
    const { p, c } = addPlayer(w, "A"); // realm 0, vị trí mặc định ngoài trấn
    expect(w.map.inSafe(p.x, p.y)).toBe(false); // xác nhận vị trí thật sự ngoài trấn
    step(w, 60_000); // 1 phút thật
    expect(c.life.ageMy).toBe(0);
    expect(c.life.outMs?.[0]).toBe(0);
  });

  it("cờ show + ngoài trấn: tuổi cộng theo `thoMinutesPerYear` và `outMs` tích luỹ đúng ms", () => {
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { p, c } = addPlayer(w, "A"); // realm 0
    expect(w.map.inSafe(p.x, p.y)).toBe(false);
    const DT = 5_000; // 5 giây thật
    step(w, DT);
    const perYear = thoMinutesPerYear(0)!; // phút / năm ở Phàm Nhân
    // ageMy là phần nghìn năm: dtMs / (60 * phút-năm) (công thức tick.ts)
    expect(c.life.ageMy).toBeCloseTo(DT / (60 * perYear), 6);
    expect(c.life.outMs?.[0]).toBe(DT); // mọi ms ngoài trấn đều ghi
    // tuổi hiển thị vẫn START_AGE (16): `ageFromMy` chỉ cộng 1 tuổi khi ageMy qua 1000, nên tuổi hiển thị chưa đổi
    expect(ageFromMy(c.life.ageMy!)).toBe(START_AGE);
  });

  it("trong trấn (tâm trấn, inSafe): tuổi KHÔNG trôi dù cờ bật", () => {
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "full";
    const { p, c } = addPlayer(w, "A");
    p.x = w.map.townPx.x; // đặt vào tâm trấn → inSafe đúng
    p.y = w.map.townPx.y;
    expect(w.map.inSafe(p.x, p.y)).toBe(true);
    step(w, 60_000);
    expect(c.life.ageMy).toBe(0);
    expect(c.life.outMs?.[0]).toBe(0);
  });

  it("Luyện Hư trở lên (realm = THO_NO_MAX_REALM, không thọ tối đa): tuổi KHÔNG trôi dù cờ bật + ngoài trấn", () => {
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { p, c } = addPlayer(w, "A", 6); // realm 6 = Luyện Hư
    expect(thoMinutesPerYear(6)).toBeUndefined(); // hợp đồng: không tốc độ
    expect(w.map.inSafe(p.x, p.y)).toBe(false);
    step(w, 60_000);
    expect(c.life.ageMy).toBe(0);
    expect(c.life.outMs?.[6]).toBeUndefined(); // outMs chỉ có chỉ số 0..5; realm 6 không slot → không ghi
  });

  it("tích luỹ nhiều cảnh giới: `outMs` ghi riêng theo chỉ số cảnh giới của người chơi", () => {
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { c } = addPlayer(w, "A", 2); // realm 2 Trúc Cơ
    const DT = 3_000;
    step(w, DT);
    const perYear = thoMinutesPerYear(2)!;
    expect(c.life.ageMy).toBeCloseTo(DT / (60 * perYear), 6);
    expect(c.life.outMs?.[2]).toBe(DT);
    expect(c.life.outMs?.[0]).toBe(0); // không ghi nhầm sang cảnh giới khác
  });

  it("hồn lìa xác / rớt mạng (`w.ghosts`): KHÔNG cộng tuổi, KHÔNG ghi outMs, KHÔNG cộng playMs dù cờ bật + ngoài trấn", () => {
    // Return hồn lìa xác ở tickWorld đứng TRƯỚC block đếm tuổi: người chơi rớt mạng / chết do quái chờ đầu thai phải bất tử, không già (A, #3349).
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { p, c } = addPlayer(w, "A"); // realm 0, vị trí mặc định ngoài trấn
    expect(w.map.inSafe(p.x, p.y)).toBe(false);
    w.ghosts.add("A"); // vào trạng thái hồn lìa xác
    step(w, 60_000); // 1 phút thật — tuổi KHÔNG được trôi
    expect(c.life.ageMy).toBe(0);
    expect(c.life.outMs?.[0]).toBe(0);
    expect(c.life.playMs).toBe(0); // return trước cả `playMs += dtMs`
  });
});

// Thọ nguyên lát 2 — `Player.grey` (mức tóc bạc công khai, uint8 0..3) cập nhật trong tickWorld khi cờ bật.
describe("thọ nguyên: mức tóc bạc Player.grey trong tickWorld", () => {
  it("khởi đầu KHÔNG bạc; qua ngưỡng 60% / 90% thọ thì lên stage 1 / 3; lên cảnh giới thì tóc đen lại", () => {
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!);
    w.thoNguyen = "show";
    const { p, c } = addPlayer(w, "A"); // realm 0, tuổi 16 < 60% thọ 70
    expect(p.grey).toBe(0);
    c.life.ageMy = 26_000; // tuổi hiển thị = 16 + 26 = 42 = 60% thọ → stage 1
    step(w, TICK);
    expect(p.grey).toBe(1);
    c.life.ageMy = 47_000; // tuổi = 63 = 90% thọ → stage 3
    step(w, TICK);
    expect(p.grey).toBe(3);
    p.realm = 2; // lên Trúc Cơ: thọ 280, 63/280 = 0,225 < 0,6 → tóc đen lại
    step(w, TICK);
    expect(p.grey).toBe(0);
  });

  it("cờ off (mặc định): Player.grey LUÔN 0 dù tuổi rất cao", () => {
    const { w } = makeWorld(getMap(DEFAULT_MAP_ID)!); // cờ mặc định off
    const { p, c } = addPlayer(w, "A");
    c.life.ageMy = 999_000; // tuổi hiển thị khổng lồ
    step(w, TICK * 10);
    expect(p.grey).toBe(0); // cờ off → KHÔNG tính tóc bạc
  });
});
