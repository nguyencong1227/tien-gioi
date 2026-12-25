// Chọn hướng tám phía theo véc-tơ đi (#2987, mục 108 điểm 4): thuần, chưa nối cảnh.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DIR8,
  DIR8_HALF_DEG,
  DIR8_HYSTERESIS_DEG,
  bakedRowOf8,
  chooseDir,
  dir4FromAngle,
  dir8CenterDeg,
  dir8FromAngle,
  isDir8,
  type Dir4,
  type Dir8,
  avatarDirFor,
  dir4Of8,
  isDiagonal8,
} from "./dir8";

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Bản chép công thức PHASER (`Angle.Wrap` + `RadToDeg` + chuỗi ngưỡng của `dirFromAngle` ở `textures.ts`) để đối chiếu mà không phải nạp Phaser trong Node. */
function phaserDir(angle: number): Dir4 {
  const range = Math.PI * 2;
  const wrapped = -Math.PI + ((((angle + Math.PI) % range) + range) % range);
  const deg = wrapped * (180 / Math.PI);
  if (deg >= -45 && deg <= 45) return "right";
  if (deg > 45 && deg < 135) return "down";
  if (deg >= 135 || deg <= -135) return "left";
  return "up";
}

describe("dir8FromAngle: chia đều tám hướng", () => {
  it("tâm mỗi hướng ra đúng hướng đó (0° sang phải, 90° xuống, 180° trái, -90° lên); lệch ±22° vẫn cùng hướng", () => {
    const want: Record<number, Dir8> = {
      0: "right",
      45: "down_right",
      90: "down",
      135: "down_left",
      180: "left",
      225: "up_left",
      270: "up",
      315: "up_right",
    };
    for (const [deg, d] of Object.entries(want)) {
      for (const off of [-22, -10, 0, 10, 22])
        expect(dir8FromAngle(rad(Number(deg) + off)), `${deg}${off >= 0 ? "+" : ""}${off}`).toBe(d);
    }
    expect(dir8FromAngle(rad(-90))).toBe("up");
    expect(dir8FromAngle(rad(-135))).toBe("up_left");
    expect(dir8FromAngle(-Math.PI)).toBe("left");
    expect(dir8FromAngle(Math.PI)).toBe("left");
  });

  it("ranh giới 22,5° thuộc hướng có tâm LỚN hơn (quy ước ổn định); sát hai bên đổi đúng", () => {
    expect(dir8FromAngle(rad(22.5))).toBe("down_right");
    expect(dir8FromAngle(rad(22.4))).toBe("right");
    expect(dir8FromAngle(rad(337.5))).toBe("right"); // hết một vòng: 337,5° = -22,5° thuộc "right" (tâm 0° = 360°)
    expect(dir8FromAngle(rad(337.4))).toBe("up_right");
  });

  it("góc bất kỳ (âm, > 2π, NaN, vô hạn) không ném, luôn ra một hướng hợp lệ; NaN / vô hạn = sang phải", () => {
    for (const a of [-1e9, -100, -7, 0, 7, 100, 1e9, NaN, Infinity, -Infinity])
      expect(isDir8(dir8FromAngle(a)), String(a)).toBe(true);
    expect(dir8FromAngle(NaN)).toBe("right");
    expect(dir8FromAngle(rad(45 + 360 * 3))).toBe("down_right");
    expect(dir8FromAngle(rad(45 - 360 * 3))).toBe("down_right");
  });

  it("quét kín 0..360° bước 0,25 (lệch 0,125 để khỏi dính ranh giới): mỗi hướng chiếm đúng 180 góc (45° / 0,25), không hướng nào thủng", () => {
    const n = new Map<Dir8, number>();
    for (let deg = 0.125; deg < 360; deg += 0.25)
      n.set(dir8FromAngle(rad(deg)), (n.get(dir8FromAngle(rad(deg))) ?? 0) + 1);
    expect([...n.keys()].sort()).toEqual([...DIR8].sort());
    for (const d of DIR8) expect(n.get(d), d).toBe(180);
  });
});

describe("trễ ở ranh giới", () => {
  it(`đang nhìn một hướng thì giữ tới khi lệch tâm quá ${DIR8_HALF_DEG} + ${DIR8_HYSTERESIS_DEG} độ, đổi hướng KHÔNG nháy khi góc dao động quanh ranh giới`, () => {
    // đang nhìn "right": 28° (sau ranh 22,5° nhưng trong 22,5 + 6 = 28,5) vẫn right; 29° mới đổi
    expect(dir8FromAngle(rad(28), "right")).toBe("right");
    expect(dir8FromAngle(rad(29), "right")).toBe("down_right");
    // đang nhìn "down_right" (tâm 45°): lùi về 17° (cách 28°) vẫn giữ; 16° (cách 29°) mới về right
    expect(dir8FromAngle(rad(17), "down_right")).toBe("down_right");
    expect(dir8FromAngle(rad(16), "down_right")).toBe("right");
    // dao động ±3° quanh ranh giới 22,5°: một khi đã chọn một phía thì không nháy
    let d: Dir8 = dir8FromAngle(rad(20));
    let flips = 0;
    for (let i = 0; i < 200; i++) {
      const next = dir8FromAngle(rad(22.5 + Math.sin(i) * 3), d);
      if (next !== d) flips++;
      d = next;
    }
    expect(flips).toBe(0);
    // KHÔNG có trễ (margin 0) thì dao động đó làm nháy
    let e: Dir8 = "right";
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const next = dir8FromAngle(rad(22.5 + Math.sin(i) * 3), e, 0);
      if (next !== e) n++;
      e = next;
    }
    expect(n).toBeGreaterThan(10);
  });

  it("trễ đi qua mốc 0° / 360° đúng; quay một vòng đều tay đi qua đủ tám hướng đúng thứ tự, mỗi hướng một lần", () => {
    expect(dir8FromAngle(rad(-25), "right")).toBe("right");
    expect(dir8FromAngle(rad(355), "right")).toBe("right");
    expect(dir8FromAngle(rad(-29), "right")).toBe("up_right");
    let d: Dir8 = "right";
    const seen: Dir8[] = [d];
    for (let deg = 0; deg <= 360; deg += 0.5) {
      d = dir8FromAngle(rad(deg), d);
      if (seen[seen.length - 1] !== d) seen.push(d);
    }
    expect(seen).toEqual([...DIR8, "right"]);
  });

  it("`prev` lạ (không phải hướng) bị bỏ qua như không có; margin âm coi như 0", () => {
    expect(dir8FromAngle(rad(40), "constructor" as Dir8)).toBe("down_right");
    expect(dir8FromAngle(rad(28), "right", -50)).toBe("down_right");
  });
});

describe("bốn phía cũ và chọn hướng theo đủ lớp", () => {
  it("dir4FromAngle KHỚP công thức Phaser (dirFromAngle) trên lưới góc dày + mọi bội của π/4, kể cả ±π và ngoài [-π, π]", () => {
    for (let i = -4000; i <= 4000; i++) {
      const a = (i * Math.PI) / 1000;
      expect(dir4FromAngle(a), String(a)).toBe(phaserDir(a));
    }
    for (let k = -40; k <= 40; k++) {
      const a = (k * Math.PI) / 4;
      expect(dir4FromAngle(a), `k=${k}`).toBe(phaserDir(a));
    }
  });

  it("`textures.ts` vẫn dùng ĐÚNG chuỗi ngưỡng bốn phía mà bản chép ở đây dựa vào (đổi ở đó thì phải đổi ở đây)", () => {
    const src = fs.readFileSync(
      fileURLToPath(new URL("../../textures.ts", import.meta.url)),
      "utf8",
    );
    const body = src.slice(
      src.indexOf("export function dirFromAngle"),
      src.indexOf("/** Nạp tileset"),
    );
    for (const frag of [
      "Phaser.Math.RadToDeg(Phaser.Math.Angle.Wrap(angle))",
      "deg >= -45 && deg <= 45",
      'return "right"',
      "deg > 45 && deg < 135",
      'return "down"',
      "deg >= 135 || deg <= -135",
      'return "left"',
      'return "up"',
    ])
      expect(body, frag).toContain(frag);
  });

  it("chooseDir: thiếu lớp góc chéo -> ĐÚNG hướng bốn phía cũ (không trễ, không đường chéo); đủ lớp -> tám phía có trễ", () => {
    for (let deg = -360; deg <= 360; deg += 7) {
      const a = rad(deg);
      expect(chooseDir(a, false), String(deg)).toBe(phaserDir(a));
      expect(chooseDir(a, false, "down_right"), String(deg)).toBe(phaserDir(a)); // `prev` không ảnh hưởng
    }
    expect(chooseDir(rad(45), true)).toBe("down_right");
    expect(chooseDir(rad(28), true, "right")).toBe("right");
    expect(chooseDir(rad(45), false)).toBe(phaserDir(rad(45))); // đúng 45°: theo công thức cũ, kể cả sai số dấu phẩy động
  });
});

describe("hàng hình", () => {
  it("năm hàng có hình; ba hướng trái lật hàng phải tương ứng; hướng bốn phía cũ không lật trừ `left`", () => {
    expect(bakedRowOf8("down")).toEqual({ row: "down", flip: false });
    expect(bakedRowOf8("up")).toEqual({ row: "up", flip: false });
    expect(bakedRowOf8("right")).toEqual({ row: "right", flip: false });
    expect(bakedRowOf8("down_right")).toEqual({ row: "down_right", flip: false });
    expect(bakedRowOf8("up_right")).toEqual({ row: "up_right", flip: false });
    expect(bakedRowOf8("left")).toEqual({ row: "right", flip: true });
    expect(bakedRowOf8("down_left")).toEqual({ row: "down_right", flip: true });
    expect(bakedRowOf8("up_left")).toEqual({ row: "up_right", flip: true });
    // giá trị lạ không ném, không lật (người gọi thấy "không có hàng này")
    expect(bakedRowOf8("constructor" as never)).toEqual({ row: "constructor", flip: false });
    // mọi hướng: hàng + lật là gương đúng: trái <-> phải đối xứng
    for (const d of DIR8) {
      const mirror = DIR8[(8 - DIR8.indexOf(d)) % 8]!; // đối xứng qua trục dọc không phải qua 0°: kiểm bằng góc
      const r = bakedRowOf8(d);
      const c = dir8CenterDeg(d);
      expect(r.flip, d).toBe(c > 90 && c < 270);
      expect(mirror).toBeDefined();
    }
  });
});

describe("tám hướng cho hình ghép (#2987): isDiagonal8, dir4Of8, avatarDirFor", () => {
  it("isDiagonal8: đúng bốn hướng chéo, bốn hướng cũ và giá trị lạ thì không", () => {
    for (const d of ["down_right", "down_left", "up_right", "up_left"])
      expect(isDiagonal8(d), d).toBe(true);
    for (const d of ["down", "up", "left", "right", "", "constructor", null, undefined, 3])
      expect(isDiagonal8(d), String(d)).toBe(false);
  });

  it("dir4Of8: chéo lùi về hướng NGANG (đúng luật `dir4FromAngle`), bốn hướng cũ giữ nguyên; khớp `dir4FromAngle` ở tâm mỗi hướng chéo", () => {
    expect([
      dir4Of8("down_right"),
      dir4Of8("up_right"),
      dir4Of8("down_left"),
      dir4Of8("up_left"),
      dir4Of8("down"),
      dir4Of8("up"),
      dir4Of8("left"),
      dir4Of8("right"),
    ]).toEqual(["right", "right", "left", "left", "down", "up", "left", "right"]);
    // quy ước phòng thủ (khi gói không có hàng chéo mà vẫn bị xin hướng chéo): MỌI hướng tám phía đều ra một hướng bốn phía hợp lệ
    for (const d of DIR8) expect(["down", "up", "left", "right"], d).toContain(dir4Of8(d));
  });

  it("avatarDirFor: không có hàng chéo -> đúng `dir4` của cảnh và KHÔNG ghi nhớ hướng tám phía (hành vi gói bản 1 không đổi)", () => {
    for (let deg = 0; deg < 360; deg += 15) {
      const a = (deg * Math.PI) / 180;
      const d4 = dir4FromAngle(a);
      expect(avatarDirFor(a, d4, false, false, "down_right")).toEqual({ dir: d4, dir8: undefined });
      expect(avatarDirFor(a, d4, true, false)).toEqual({ dir: d4, dir8: undefined });
    }
  });

  it("avatarDirFor: có hàng chéo -> tám phía có trễ cho trạng thái KHÔNG phải đòn; đòn giữ bốn phía nhưng vẫn cập nhật hướng tám phía (độ trễ không mất)", () => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    // 40° = xuống-phải (tám phía), còn bốn phía cũ cho 'ngang' (<= 45°)
    const idle = avatarDirFor(toRad(40), dir4FromAngle(toRad(40)), false, true);
    expect(idle).toEqual({ dir: "down_right", dir8: "down_right" });
    const hit = avatarDirFor(toRad(40), dir4FromAngle(toRad(40)), true, true);
    expect(hit).toEqual({ dir: "right", dir8: "down_right" }); // đòn: bốn phía như cũ, vẫn ghi nhớ hướng tám phía
    // trễ: tâm `down_right` là 45°, đang nhìn nó thì góc 18° (lệch 27° <= 22,5 + 6) vẫn giữ; không có `prev` thì 18° (< 22,5) là `right`
    expect(avatarDirFor(toRad(18), "right", false, true, "down_right").dir).toBe("down_right");
    expect(avatarDirFor(toRad(18), "right", false, true).dir).toBe("right");
    expect(avatarDirFor(toRad(10), "right", false, true, "down_right").dir).toBe("right"); // lệch 35° > 28,5: sang hướng mới
    // trễ tiếp tục qua một khung đánh: hướng tám phía được trả về để cảnh lưu
    expect(avatarDirFor(toRad(20), "right", true, true, "down_right").dir8).toBe("down_right");
  });
});
