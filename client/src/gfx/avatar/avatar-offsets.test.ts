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

  it("figureHeight lấy khung có đầu CAO NHẤT (đòn chém có thể nâng đầu): hạ đầu của MỘT khung lên 4 px thì chiều cao hình tăng đúng 4", () => {
    const base = load("48x64");
    let minHead = Infinity;
    const lift = load("48x64", (raw) => {
      for (const d of Object.values(raw.khung_hinh) as any[])
        for (const list of Object.values(d) as any[][])
          for (const f of list) minHead = Math.min(minHead, f.head[1]);
      (raw.khung_hinh.right.slash as any[])[2].head[1] = minHead - 4;
    });
    expect(figureHeight(lift) - figureHeight(base)).toBe(4);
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
