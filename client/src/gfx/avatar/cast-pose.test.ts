import { describe, expect, it } from "vitest";
import {
  AVATAR_STATES,
  CAST_POSES,
  ELEMENTS,
  LEARNABLE_SKILLS,
  SKILL_BY_ID,
  SKILL_SHAPES,
  castStateOf,
  type CastPose,
  type Element,
  type SkillShape,
} from "@tien-gioi/shared";
import { DEFAULT_CAST_POSE, SKILL_POSE_OVERRIDE, castPoseOf } from "./cast-pose";

const ELEMENT_IDS = ELEMENTS.map((e) => e.id);
const at = (shape: string, element: Element = "none", id = "x") =>
  castPoseOf({ id, shape: shape as SkillShape, element });

describe("tư thế niệm chiêu theo hình + hệ (cast-pose)", () => {
  it("MỌI hình chiêu trong `shared/` đều ra một tư thế hợp lệ, ở mọi hệ", () => {
    for (const shape of SKILL_SHAPES)
      for (const el of ELEMENT_IDS) expect(CAST_POSES, `${shape}/${el}`).toContain(at(shape, el));
  });

  it("MỌI chiêu trong LEARNABLE_SKILLS ra một tư thế hợp lệ, và cả năm tư thế đều có chiêu dùng (không vẽ thừa)", () => {
    const used = new Set<CastPose>();
    for (const s of LEARNABLE_SKILLS) {
      const pose = castPoseOf(s);
      expect(CAST_POSES, s.id).toContain(pose);
      used.add(pose);
    }
    expect([...used].sort()).toEqual([...CAST_POSES].sort());
  });

  it("bảng theo hình (mục 4.5): cone / line -> thrust, fan / chain -> sweep, nova -> raise, ground / zone / trap -> slam, self / aura / totem / dash -> channel", () => {
    const want: Record<string, CastPose> = {
      cone: "thrust",
      line: "thrust",
      fan: "sweep",
      chain: "sweep",
      nova: "raise",
      ground: "slam",
      zone: "slam",
      trap: "slam",
      self: "channel",
      aura: "channel",
      totem: "channel",
      dash: "channel",
    };
    for (const [shape, pose] of Object.entries(want)) expect(at(shape), shape).toBe(pose);
    // bảng phủ hết hình hiện có trừ `bolt` (riêng): thêm hình mới ở shared/ thì ca này nhắc cập nhật cả bảng lẫn tài liệu
    expect(Object.keys(want).sort()).toEqual(SKILL_SHAPES.filter((s) => s !== "bolt").sort());
  });

  it("bolt: hoả / lôi / thuỷ / băng giơ tay (raise), các hệ khác đâm tới (thrust)", () => {
    for (const el of ELEMENT_IDS)
      expect(at("bolt", el), el).toBe(
        ["hoa", "loi", "thuy", "bang"].includes(el) ? "raise" : "thrust",
      );
  });

  it("hệ KHÔNG đổi tư thế của mọi hình khác `bolt`", () => {
    for (const shape of SKILL_SHAPES.filter((s) => s !== "bolt")) {
      const base = at(shape, "none");
      for (const el of ELEMENT_IDS) expect(at(shape, el), `${shape}/${el}`).toBe(base);
    }
  });

  it("ghi đè theo id thắng mọi suy luận (kể cả bolt hoả); khoá lạ như 'constructor' / '__proto__' không bị coi là ghi đè", () => {
    const ov = { chieu_a: "slam" as CastPose, chieu_b: "channel" as CastPose };
    expect(castPoseOf({ id: "chieu_a", shape: "cone", element: "kim" }, ov)).toBe("slam");
    expect(castPoseOf({ id: "chieu_b", shape: "bolt", element: "hoa" }, ov)).toBe("channel");
    expect(castPoseOf({ id: "chieu_c", shape: "cone", element: "kim" }, ov)).toBe("thrust");
    for (const id of ["constructor", "__proto__", "toString", "hasOwnProperty"])
      expect(castPoseOf({ id, shape: "fan", element: "kim" }, ov), id).toBe("sweep");
  });

  it("hình lạ (máy chủ mới hơn client) và khoá lạ ('constructor', '__proto__') về tư thế mặc định, không ném lỗi", () => {
    for (const shape of ["laser", "", "constructor", "__proto__", "toString", "hasOwnProperty"])
      expect(at(shape), shape).toBe(DEFAULT_CAST_POSE);
    expect(DEFAULT_CAST_POSE).toBe("thrust");
  });

  it("bảng ghi đè thật: mọi khoá là id chiêu có thật, mọi giá trị là tư thế hợp lệ", () => {
    for (const [id, pose] of Object.entries(SKILL_POSE_OVERRIDE)) {
      expect(SKILL_BY_ID[id], id).toBeDefined();
      expect(CAST_POSES, id).toContain(pose);
    }
  });

  it("mọi tư thế có hàng hoạt ảnh `cast_<tư thế>` trong bảng của shared (chọn được tư thế mà không có hình để vẽ là lỗi)", () => {
    for (const pose of CAST_POSES) expect(AVATAR_STATES, pose).toContain(castStateOf(pose));
    expect(DEFAULT_CAST_POSE).toBe(CAST_POSES[0]);
  });
});
