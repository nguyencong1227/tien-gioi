// Độ lệch sprite / thanh máu / nhãn theo bảng neo (mục 81, L2): chân khớp mặt đất, đầu không đè nhãn tên.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { bodyOffsets, BODY_FOOT_Y } from "../body-pack";
import { parseAnchors, type AvatarAnchors } from "./anchors";
import {
  avatarOffsets,
  CHIBI_TOP_ABOVE_GROUND,
  figureHeight,
  PLAYER_LABEL_Y,
  occlusionSize,
} from "./avatar-offsets";

const load = (size: string, edit?: (raw: any) => void): AvatarAnchors => {
  const raw = JSON.parse(
    fs.readFileSync(
      fileURLToPath(
        new URL(`../../../../docs/art/ngoai-hinh/l0/${size}/anchors.json`, import.meta.url),
      ),
      "utf-8",
    ),
  );
  edit?.(raw);
  const r = parseAnchors(raw);
  if (!r.ok) throw new Error(r.error);
  return r.anchors;
};

describe("avatarOffsets", () => {
  it.each(["48x64", "40x52"])(
    "%s: chân của khung nằm đúng mặt đất (BODY_FOOT_Y) và đầu cao hơn chibi thì thanh máu / nhãn dời lên đúng phần thêm",
    (size) => {
      const a = load(size);
      const o = avatarOffsets(a);
      // đường chân của khung (neo_chan.y) ở trên giữa ô `foot.y - h/2` => sau khi đặt sprite ở baseY, đường chân rơi đúng BODY_FOOT_Y
      expect(o.baseY + (a.foot[1] - a.frame.h / 2)).toBe(BODY_FOOT_Y);
      expect(o.extraH).toBe(Math.max(0, Math.round(figureHeight(a)) - CHIBI_TOP_ABOVE_GROUND));
      expect(o.labelY).toBe(PLAYER_LABEL_Y - o.extraH);
      // đỉnh hình nằm dưới nhãn tên (nhãn có đáy ở labelY; đỉnh = BODY_FOOT_Y - chiều cao hình)
      expect(BODY_FOOT_Y - figureHeight(a)).toBeGreaterThanOrEqual(o.labelY - 22);
    },
  );

  it("số cụ thể của mẫu L0 (48x64): hình cao ~60 px, cao thêm so với chibi ~20 px", () => {
    const o = avatarOffsets(load("48x64"));
    expect(o.baseY).toBe(-22);
    expect(o.extraH).toBeGreaterThanOrEqual(15);
    expect(o.extraH).toBeLessThanOrEqual(25);
  });

  it("khung giả cùng cỡ chibi (32x40, chân ở đáy, đỉnh đầu ở hàng 0) cho ĐÚNG độ lệch của chibi: baseY -12, không cao thêm", () => {
    const a = load("48x64", (raw) => {
      raw.khung = [32, 40];
      raw.neo_chan = [16, 40];
      raw.o_dau.tam = [13, 15];
      for (const d of Object.values(raw.khung_hinh) as any[])
        for (const list of Object.values(d) as any[][]) for (const f of list) f.head = [16, 15];
    });
    expect(avatarOffsets(a)).toEqual({ baseY: -12, extraH: 0, labelY: PLAYER_LABEL_Y });
  });

  it("khớp quy ước thân Xianxia: cùng BODY_FOOT_Y, khung cao như `BODY_CELL_H` đặt chân ở đáy cho cùng baseY", () => {
    const px = bodyOffsets("me-nu"); // một thân Xianxia (nếu tên bộ đổi thì ca này tự bỏ qua kiểm tra số)
    const a = load("48x64", (raw) => {
      raw.khung = [48, 52];
      raw.neo_chan = [24, 52];
    });
    if (px) expect(avatarOffsets(a).baseY).toBe(px.baseY);
    else expect(avatarOffsets(a).baseY).toBe(BODY_FOOT_Y - 26);
  });

  it("figureHeight lấy khung có đầu CAO NHẤT (đòn chém nâng đầu): mọi khung đầu thấp (y=25), một khung y=18 thì cao hình = chân - (18 - tâm ô đầu)", () => {
    const a = load("48x64", (raw) => {
      for (const d of Object.values(raw.khung_hinh) as any[])
        for (const list of Object.values(d) as any[][]) for (const f of list) f.head[1] = 25;
      raw.khung_hinh.right.slash[2].head[1] = 18;
    });
    expect(figureHeight(a)).toBe(a.foot[1] - (18 - a.headTile.cy));
  });

  it("figureHeight không âm và không ném với bảng neo mà đầu cao quá khung", () => {
    const a = load("48x64", (raw) => {
      for (const d of Object.values(raw.khung_hinh) as any[])
        for (const list of Object.values(d) as any[][]) for (const f of list) f.head = [24, 0];
    });
    expect(figureHeight(a)).toBeGreaterThanOrEqual(0);
    expect(() => avatarOffsets(a)).not.toThrow();
  });
});

describe("occlusionSize: cỡ hiệu dụng của hình người để xét che khuất sau cây (ô có lề của gói v2)", () => {
  const V2 = { x: 11, y: 8 };
  it("không lề (hình dựng sẵn / bản 1): giữ nguyên displayWidth và nửa displayHeight", () => {
    expect(occlusionSize(40, 52, 1, 1, { x: 0, y: 0 })).toEqual({ w: 40, halfH: 26 });
  });

  it("ô gói v2 62x68 lề 11 x 8: trả về thân thật 40 px và nửa cao 26 px (= như ô 40x52)", () => {
    expect(occlusionSize(62, 68, 1, 1, V2)).toEqual({ w: 40, halfH: 26 });
  });

  it("theo tỉ lệ phóng hiện tại (cả khi lật ngang: scaleX âm): lề cũng phóng theo", () => {
    expect(occlusionSize(124, 136, 2, 2, V2)).toEqual({ w: 80, halfH: 52 });
    expect(occlusionSize(62, 68, -1, 1, V2)).toEqual({ w: 40, halfH: 26 });
    // tween nén / giãn (sy 0,9): nửa cao = 68 * 0,9 / 2 - 8 * 0,9
    const t = occlusionSize(62 * 1.1, 68 * 0.9, 1.1, 0.9, V2);
    expect(t.w).toBeCloseTo(40 * 1.1, 6);
    expect(t.halfH).toBeCloseTo(26 * 0.9, 6);
  });

  it("không bao giờ âm hay NaN: cỡ nhỏ hơn lề, tỉ lệ hỏng", () => {
    expect(occlusionSize(10, 10, 1, 1, V2)).toEqual({ w: 0, halfH: 0 });
    const r = occlusionSize(62, 68, NaN, Infinity, V2);
    expect(Number.isFinite(r.w) && Number.isFinite(r.halfH)).toBe(true);
    expect(r.w).toBeGreaterThanOrEqual(0);
    expect(r.halfH).toBeGreaterThanOrEqual(0);
  });
});
