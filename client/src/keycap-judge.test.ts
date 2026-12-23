// Hàm THUẦN `judgeKeycap` của `client/scripts/check-keycap.mjs` (#2507): nhãn phím trên nút kỹ năng máy tính không đè ký hiệu / chữ, chữ nằm trong vòng tròn.
// Số đo thật lấy ở 1280 x 720: nút tròn 62 px TRƯỚC khi sửa (nhãn y 5-19,1, ký hiệu từ y 11,3) và SAU khi sửa (nhãn y 3-17,1, ký hiệu từ y 18,3).
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import * as chk from "../scripts/check-keycap.mjs";

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}
interface Btn {
  id: string;
  slot: boolean;
  round: boolean;
  w: number;
  h: number;
  keycap: Box | null;
  icon: Box | null;
  label: Box | null;
}
const judge = chk.judgeKeycap as (b: Btn[]) => string[];
// hợp đồng cố định 2 px (hộp `svg` của ô chiêu có lề trong): KHÔNG đọc từ hằng của mô-đun, để đổi hằng thì ca này đỏ
const SLOT_TOLERANCE_PX = 2;

const box = (top: number, bottom: number, left: number, right: number): Box => ({
  top,
  bottom,
  left,
  right,
});
/** Nút tròn 62 px SAU khi sửa: nhãn y 3-17,1; ký hiệu y 18,3-40; chữ "Kiếm khí" y 38-52, rộng 40 px. */
const tron = (over: Partial<Btn> = {}): Btn => ({
  id: "sk-sword",
  slot: false,
  round: true,
  w: 62,
  h: 62,
  keycap: box(3, 17.1, 23.7, 38.3),
  icon: box(18.3, 40, 19.5, 41.5),
  label: box(38, 52, 11, 51),
  ...over,
});

describe("judgeKeycap: nhãn phím không đè ký hiệu / chữ (#2507)", () => {
  it("nút tròn sau khi sửa: đạt", () => {
    expect(judge([tron()])).toEqual([]);
  });

  it("nút tròn TRƯỚC khi sửa (nhãn y 5-19,1, ký hiệu từ y 11,3): đè 7,8 px", () => {
    const bad = judge([tron({ keycap: box(5, 19.1, 23.7, 38.3), icon: box(11.3, 36.6, 18, 44) })]);
    expect(bad).toHaveLength(1);
    expect(bad[0]).toContain("đè lên ký hiệu 7.8 px");
  });

  it("chỉ tính khi hai hộp giao nhau theo chiều ngang: nhãn lệch hẳn sang bên thì không đè", () => {
    const k = box(5, 19.1, 0, 10);
    expect(judge([tron({ keycap: k, icon: box(11.3, 36.6, 30, 50) })])).toEqual([]);
  });

  it("nhãn đè lên chữ bị bắt", () => {
    const bad = judge([tron({ keycap: box(30, 44, 24, 38), icon: null })]);
    expect(bad.some((m) => m.includes("đè lên chữ"))).toBe(true);
  });

  it("ô chiêu vuông được dung sai, vượt dung sai thì đỏ", () => {
    const slot = (d: number): Btn => ({
      id: "sk-slot3",
      slot: true,
      round: false,
      w: 58,
      h: 58,
      keycap: box(2, 16.1, 22, 36),
      icon: box(16.1 - d, 36.8, 18, 40),
      label: box(35.8, 48.8, 5, 53),
    });
    expect(judge([slot(SLOT_TOLERANCE_PX)])).toEqual([]);
    expect(judge([slot(SLOT_TOLERANCE_PX + 0.5)])).toHaveLength(1);
  });

  it("chữ dài chạm vành tròn bị bắt; chữ ngắn cùng vị trí thì không", () => {
    // đáy nội dung cách mép dưới chỉ 1 px: chữ "Kiếm khí" (rộng 40) ở y 47-61
    const low = { label: box(47, 61, 11, 51), icon: box(26, 47, 19.5, 41.5) };
    expect(judge([tron(low)]).some((m) => m.includes("vành tròn"))).toBe(true);
    expect(judge([tron({ ...low, label: box(47, 61, 25, 37) })])).toEqual([]);
  });

  it("nhãn ra ngoài hộp nút / thiếu nhãn / không đo được nút nào đều đỏ", () => {
    expect(judge([tron({ keycap: box(-1, 13, 24, 38) })])[0]).toContain("ra ngoài hộp");
    expect(judge([tron({ keycap: null })])[0]).toContain("không có nhãn phím");
    expect(judge([])[0]).toContain("không đo được nút nào");
  });

  it("nút Chém 84 px: nhãn top 4 px sau khi sửa đạt; top 12 px (đè 2,9 px) đỏ", () => {
    const chem = (kt: number): Btn => ({
      id: "sk-slash",
      slot: false,
      round: true,
      w: 84,
      h: 84,
      keycap: box(kt, kt + 14.1, 35, 49),
      icon: box(25.2, 62, 22, 62),
      label: box(60, 74, 28, 56),
    });
    expect(judge([chem(6)])).toEqual([]);
    expect(judge([chem(14)])[0]).toContain("đè lên ký hiệu");
  });
});
