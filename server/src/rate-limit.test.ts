import { describe, expect, it } from "vitest";
import { HEARTBEAT_INTERVAL_MS, LOOK_MSG } from "@tien-gioi/shared";
import { ABUSE, DEFAULT_LIMIT, MAX_TRACKED_TYPES, MESSAGE_LIMITS, RateLimiter } from "./rate-limit";

describe("giới hạn tần suất tin nhắn", () => {
  it("cho gửi dồn tới burst, sau đó bỏ; hồi lại theo thời gian", () => {
    const lim = new RateLimiter(0);
    const { burst, perSec } = MESSAGE_LIMITS.attack;
    for (let i = 0; i < burst; i++) expect(lim.check("attack", 0)).toBe("ok");
    expect(lim.check("attack", 0)).toBe("drop");
    expect(lim.check("attack", 1000 / perSec)).toBe("ok"); // hồi đúng 1 lượt
    expect(lim.check("attack", 1000 / perSec)).toBe("drop");
  });

  it("danh hiệu / thành tựu (M9.5) + trùm thế giới (M9.4): titleSet, achievementsGet và worldBossGet chặt hơn mặc định (mỗi tin có thể là một lần ghi tệp), người thật bấm vài lần vẫn qua", () => {
    for (const type of ["titleSet", "achievementsGet", "worldBossGet"]) {
      const l = MESSAGE_LIMITS[type];
      expect(l, type).toBeDefined();
      expect(l.perSec).toBeLessThan(DEFAULT_LIMIT.perSec);
      expect(l.burst).toBeLessThan(DEFAULT_LIMIT.burst);
      const lim = new RateLimiter(0);
      for (let i = 0; i < l.burst; i++) expect(lim.check(type, 0)).toBe("ok");
      expect(lim.check(type, 0)).toBe("drop");
      expect(lim.check(type, 1000 / l.perSec)).toBe("ok"); // hồi lại
    }
  });

  it("ngoại hình (mục 81): lookSet / lookSalon / lookBuy chặt hơn mặc định (mỗi tin đổi thật là một lần ghi hồ sơ, hai tin sau còn đụng ví), người thật bấm vài lần vẫn qua, spam bị bỏ", () => {
    for (const type of [LOOK_MSG.set, LOOK_MSG.salon, LOOK_MSG.buy]) {
      const l = MESSAGE_LIMITS[type];
      expect(l, type).toBeDefined();
      expect(l.perSec).toBeLessThan(DEFAULT_LIMIT.perSec);
      expect(l.burst).toBeLessThan(DEFAULT_LIMIT.burst);
      const lim = new RateLimiter(0);
      for (let i = 0; i < l.burst; i++) expect(lim.check(type, 0)).toBe("ok");
      expect(lim.check(type, 0)).toBe("drop");
      expect(lim.check(type, 1000 / l.perSec)).toBe("ok"); // hồi lại
    }
  });

  it("nhịp tim: client thật (1 ping / 5 giây + 1 lúc quay lại tiền cảnh) không bao giờ bị bỏ; dồn dập thì bị chặn chặt", () => {
    const lim = new RateLimiter(0);
    for (let t = 0; t < 600_000; t += HEARTBEAT_INTERVAL_MS)
      expect(lim.check("ping", t)).toBe("ok");
    expect(lim.check("ping", 600_000)).toBe("ok");
    expect(lim.check("ping", 600_100)).toBe("ok"); // quay lại tiền cảnh ngay sau một nhịp
    const burst = new RateLimiter(0);
    let ok = 0;
    for (let i = 0; i < 50; i++) if (burst.check("ping", 0) === "ok") ok++;
    expect(ok).toBe(MESSAGE_LIMITS.ping.burst); // chặt hơn DEFAULT_LIMIT: mỗi ping tốn một tin trả lời
    expect(MESSAGE_LIMITS.ping.burst).toBeLessThan(DEFAULT_LIMIT.burst);
  });

  it("client bình thường (input 20 lần/giây) không bao giờ bị bỏ", () => {
    const lim = new RateLimiter(0);
    for (let t = 0; t < 60_000; t += 50) expect(lim.check("input", t)).toBe("ok");
  });

  it("MỤC 41: đợt xả dồn sau khi mạng đứng 3 giây (60 input + 3 tin DỪNG) KHÔNG bị bỏ tin nào, kể cả các tin dừng nằm cuối; đứng 5 giây (100 tin) vẫn đủ", () => {
    for (const n of [63, MESSAGE_LIMITS.input.burst]) {
      const lim = new RateLimiter(0);
      // đứng im lâu trước đó (quỹ đã đầy), rồi n tin tới CÙNG MỘT LÚC
      for (let i = 0; i < n; i++) expect(lim.check("input", 60_000)).toBe("ok");
    }
    expect(MESSAGE_LIMITS.input.burst).toBeGreaterThanOrEqual(63); // 3 giây x 20 Hz + 3 tin dừng
    expect(MESSAGE_LIMITS.input.burst).toBeGreaterThanOrEqual(5 * 20); // nhịp tim coi là chết sau 8 giây; 5 giây đầu phải dồn được
  });

  it("spam input bền vững (hàng nghìn tin trong một nhịp) vẫn bị bỏ rồi ngắt kết nối: nới burst không mở cửa cho spam", () => {
    const lim = new RateLimiter(0);
    let ok = 0;
    let kicked = false;
    for (let i = 0; i < 2000 && !kicked; i++) {
      const v = lim.check("input", 1000);
      if (v === "ok") ok++;
      if (v === "kick") kicked = true;
    }
    expect(ok).toBe(MESSAGE_LIMITS.input.burst);
    expect(kicked).toBe(true);
  });

  it("mỗi loại tin nhắn có quỹ riêng; loại không khai báo dùng DEFAULT_LIMIT", () => {
    const lim = new RateLimiter(0);
    for (let i = 0; i < DEFAULT_LIMIT.burst; i++) expect(lim.check("talk", 0)).toBe("ok");
    expect(lim.check("talk", 0)).toBe("drop");
    expect(lim.check("trade", 0)).toBe("ok");
    expect(lim.check("constructor", 0)).toBe("ok"); // không đọc nhầm Object.prototype
  });

  it("spam liên tục thì bị ngắt; bị bỏ lác đác thì không", () => {
    const lim = new RateLimiter(0);
    for (let i = 0; i < ABUSE.burst; i++) expect(lim.reject(0)).toBe("drop");
    expect(lim.reject(0)).toBe("kick");

    const calm = new RateLimiter(0);
    // Bỏ ít hơn tốc độ hồi: không bao giờ bị ngắt
    for (let t = 0; t < 60_000; t += 100) expect(calm.reject(t)).toBe("drop");
  });

  it("giữ một phím (tự lặp 30 lần/giây) suốt 5 phút không bị ngắt", () => {
    const lim = new RateLimiter(0);
    for (let t = 0; t < 300_000; t += 1000 / 30)
      expect(lim.check("breakthrough", t)).not.toBe("kick");
  });

  it("gửi rất nhiều loại tin nhắn khác nhau không làm phình bộ nhớ", () => {
    const lim = new RateLimiter(0);
    let kicked = false;
    for (let i = 0; i < 10_000 && !kicked; i++) kicked = lim.check(`rac_${i}`, 0) === "kick";
    expect(kicked).toBe(true);
  });

  it("#1250: người dùng đủ MAX_TRACKED_TYPES loại tin vẫn được tin ĐẦU của mỗi loại đó (loại thứ 65 không bị bỏ như spam), nhưng loại thứ MAX + 1 thì bị bỏ", () => {
    const lim = new RateLimiter(0);
    // GHIM 100 (> 64 của bản lỗi): hạ MAX_TRACKED_TYPES xuống dưới số này là test đỏ, không chỉ chờ test dư địa ở red-team
    expect(MAX_TRACKED_TYPES).toBeGreaterThanOrEqual(100);
    for (let i = 0; i < MAX_TRACKED_TYPES; i++)
      expect(lim.check(`loai_${i}`, 0), `loại thứ ${i + 1}`).toBe("ok");
    // loại ĐÃ theo dõi vẫn dùng bình thường sau khi đạt trần (quỹ riêng còn nguyên)
    expect(lim.check("loai_0", 0)).toBe("ok");
    expect(lim.check(`loai_${MAX_TRACKED_TYPES}`, 0)).toBe("drop");
  });

  it("#1250: loại thứ MAX + 1 bị bỏ KHÔNG hao quỹ ABUSE hơn một tin spam thường, và bị bỏ lặp lại thì cuối cùng bị ngắt", () => {
    const lim = new RateLimiter(0);
    for (let i = 0; i < MAX_TRACKED_TYPES; i++) lim.check(`loai_${i}`, 0);
    let drops = 0;
    for (; drops < 1000; drops++) if (lim.check(`la_${drops}`, 0) === "kick") break;
    // quỹ ABUSE (burst 200) cạn sau đúng ABUSE.burst tin bị bỏ, tin kế tiếp mới là kick
    expect(drops).toBe(ABUSE.burst);
  });
});
