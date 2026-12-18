// Test bộ lọc nhiễu console thuần của bộ chơi thử AI (#1195 — hỗ trợ #1194). Mỗi ca là một răng:
// nếu đột biến `filterConsoleNoise` (bỏ bộ lọc nhiễu / nới matcher bắt mọi dòng / không cắt dòng đầu),
// ca tương ứng chuyển đỏ — chứng minh bộ lọc CÓ loại nhiễu thật (rớt ghế nối lại, bot vào bí cảnh) và
// GIỮ tín hiệu thật, không để nhiễu che mất lỗi game. Đột biến chứng minh ghi ở cuối ghi chú Dev H
// (chạy trên mã thật đã commit).
import { describe, expect, it } from "vitest";
import {
  driftAfterRelease,
  filterConsoleNoise,
  stallWhileHolding,
  stuckWhenIdle,
} from "./detectors";
import type { PlayerSample } from "./manifest";

function s(t: number, x: number, y: number): PlayerSample {
  return { t, x, y };
}

describe("filterConsoleNoise — bỏ nhiễu console quen thuộc", () => {
  it("bỏ dòng `seat reservation expired` (rớt ghế nối lại, KHÔNG phải lỗi game)", () => {
    expect(filterConsoleNoise(["seat reservation expired."])).toEqual([]);
  });

  it("bỏ dòng `reconnection token invalid or expired`", () => {
    expect(filterConsoleNoise(["Error: reconnection token invalid or expired"])).toEqual([]);
  });

  it("bỏ dòng bot vào bí cảnh trực tiếp (kỳ vọng, KHÔNG phải lỗi)", () => {
    expect(
      filterConsoleNoise(["Error: Phòng bí cảnh chỉ do server mở cho một run còn hiệu lực"]),
    ).toEqual([]);
  });

  it("khớp KHÔNG phân biệt hoa/thường và khớp một phần của dòng", () => {
    // "Phòng bí cảnh chỉ do server mở" là chuỗi con của dòng dài hơn, chữ hoa/thường trộn.
    expect(filterConsoleNoise(["[warn] PHÒNG BÍ CẢNH CHỈ DO SERVER MỞ — bot bỏ qua"])).toEqual([]);
  });

  it("GIỮ lỗi game thật (không khớp nhiễu nào)", () => {
    const out = filterConsoleNoise(["Uncaught TypeError: cannot read predX of undefined"]);
    expect(out).toEqual(["Uncaught TypeError: cannot read predX of undefined"]);
  });

  it("một lô hỗn hợp: bỏ nhiễu, giữ lỗi thật, thứ tự giữ nguyên", () => {
    const out = filterConsoleNoise([
      "seat reservation expired.",
      "TypeError: boom",
      "reconnection token invalid or expired",
    ]);
    expect(out).toEqual(["TypeError: boom"]);
  });
});

describe("filterConsoleNoise — gọn mỗi lỗi thành một dòng", () => {
  it("cắt stack trace đa dòng: chỉ giữ dòng đầu", () => {
    const out = filterConsoleNoise(["Error: boom\n    at foo (x.ts:1:2)\n    at bar (y.ts:3:4)"]);
    expect(out).toEqual(["Error: boom"]);
  });

  it("cắt khoảng trắng hai đầu", () => {
    expect(filterConsoleNoise(["   TypeError: boom   "])).toEqual(["TypeError: boom"]);
  });

  it("loại dòng rỗng / chỉ khoảng trắng", () => {
    expect(filterConsoleNoise(["", "   ", "\t"])).toEqual([]);
  });
});

describe("filterConsoleNoise — răng đột biến (đảo chiều bộ lọc)", () => {
  // Truyền bộ nhiễu RỖNG: nếu hàm KHÔNG còn lọc gì nữa (đột biến bỏ `noise.some(...)`), dòng nhiễu
  // sẽ còn lại → ca "bỏ nhiễu" ở trên vẫn xanh nhờ mặc định; ca này chứng minh CHÍNH bộ nhiễu làm việc.
  it("với bộ nhiễu rỗng, dòng nhiễu KHÔNG bị bỏ (chứng minh mặc định mới là thứ lọc)", () => {
    expect(filterConsoleNoise(["seat reservation expired."], [])).toEqual([
      "seat reservation expired.",
    ]);
  });

  // Răng cho việc GIỮ lỗi thật: nếu đột biến matcher thành khớp mọi dòng (vd `includes("")` luôn đúng),
  // lỗi thật bị bỏ → ca này đỏ.
  it("lỗi thật KHÔNG bị bỏ dù có truyền thêm nhiễu riêng (matcher KHÔNG được bắt tràn)", () => {
    const out = filterConsoleNoise(["TypeError: boom"], ["seat"]);
    expect(out).toEqual(["TypeError: boom"]);
  });
});

describe("stallWhileHolding — giữ phím mà pred KHÔNG đổi (dung sai ngữ cảnh)", () => {
  it("giữ phím 2s mà vị trí đứng yên → báo stall", () => {
    const out = stallWhileHolding([s(0, 100, 100), s(1000, 100, 100), s(2000, 100.4, 100.4)]);
    expect(out?.kind).toBe("stall");
  });

  it("vị trí đổi vượt ngưỡng trong lúc giữ → KHÔNG báo (đã di chuyển)", () => {
    const out = stallWhileHolding([s(0, 100, 100), s(1000, 100, 100), s(2000, 200, 100)]);
    expect(out).toBeNull();
  });

  it("cửa sổ quá ngắn (< minHoldMs) → KHÔNG báo (chưa đủ dữ liệu)", () => {
    const out = stallWhileHolding([s(0, 100, 100), s(300, 100, 100)]);
    expect(out).toBeNull();
  });

  it("dung sai: dựa tường / ở biên / trong hộp thoại → KHÔNG báo dù đứng yên", () => {
    const stationary = [s(0, 100, 100), s(1000, 100, 100), s(2000, 100, 100)];
    expect(stallWhileHolding(stationary, 1.5, 1000, { againstWall: true })).toBeNull();
    expect(stallWhileHolding(stationary, 1.5, 1000, { atBoundary: true })).toBeNull();
    expect(stallWhileHolding(stationary, 1.5, 1000, { inDialog: true })).toBeNull();
  });

  // Răng đột biến: nếu bỏ điều kiện dung sai (ctx check), ca dựa tường sẽ báo stall → đỏ.
  it("dung sai againstWall thực sự chặn báo (răng cho ctx)", () => {
    const stationary = [s(0, 0, 0), s(1000, 0, 0), s(2000, 0, 0)];
    expect(stallWhileHolding(stationary)).not.toBeNull(); // KHÔNG dung sai → báo
    expect(stallWhileHolding(stationary, 1.5, 1000, { againstWall: true })).toBeNull(); // có dung sai → im
  });
});

describe("driftAfterRelease — nhả phím rồi pred vẫn nhích (dung sai grace đầu)", () => {
  it("sau grace 150ms vị trí vẫn trôi vượt ngưỡng → báo drift", () => {
    const out = driftAfterRelease([s(0, 100, 100), s(200, 100, 100), s(400, 130, 100)]);
    expect(out?.kind).toBe("drift");
  });

  it("sau grace vị trí đã dừng (trong ngưỡng) → KHÔNG báo", () => {
    const out = driftAfterRelease([s(0, 100, 100), s(200, 130, 100), s(400, 130.4, 100)]);
    expect(out).toBeNull();
  });

  it("chưa có mẫu nào qua graceMs → KHÔNG báo (chưa hết dung sai đầu)", () => {
    const out = driftAfterRelease([s(0, 100, 100), s(50, 200, 100)]); // mọi mẫu < 150ms
    expect(out).toBeNull();
  });

  // Răng đột biến: nếu bỏ grace (dùng mẫu đầu làm reference), quán tính đầu sẽ báo drift oan → đỏ.
  it("graceMs chặn báo drift cho quán tính trong 150ms đầu (răng cho grace)", () => {
    // Quán tính: nhích mạnh trong 100ms đầu rồi dừng hẳn. Nếu bỏ grace → báo oan.
    const out = driftAfterRelease([s(0, 100, 100), s(100, 150, 100), s(300, 150, 100)]);
    expect(out).toBeNull(); // qua grace, vị trí đã dừng → KHÔNG báo
  });
});

describe("stuckWhenIdle — KHÔNG đầu vào mà kẹt (chuỗi mẫu + FPS)", () => {
  it("không đầu vào, pred KHÔNG đổi gì trong cả bước → báo stuck", () => {
    const out = stuckWhenIdle([s(0, 100, 100), s(1000, 100, 100), s(2000, 100.4, 100.4)], 60);
    expect(out?.kind).toBe("stuck");
  });

  it("không đầu vào nhưng pred đổi → KHÔNG báo (nhân vật phản hồi)", () => {
    const out = stuckWhenIdle([s(0, 100, 100), s(1000, 100, 100), s(2000, 200, 100)], 60);
    expect(out).toBeNull();
  });

  it("bước quá ngắn (< minIdleMs) → KHÔNG báo", () => {
    const out = stuckWhenIdle([s(0, 100, 100), s(300, 100, 100)], 60);
    expect(out).toBeNull();
  });

  it("FPS dưới fpsFloor → báo stuck (màn hình đơ) dù pred có đổi", () => {
    const out = stuckWhenIdle([s(0, 100, 100), s(1000, 100, 100), s(2000, 200, 100)], 5);
    expect(out?.kind).toBe("stuck");
    expect(out?.detail).toContain("FPS thấp");
  });

  it("FPS đủ cao và pred đổi → KHÔNG báo", () => {
    const out = stuckWhenIdle([s(0, 100, 100), s(1000, 100, 100), s(2000, 200, 100)], 60);
    expect(out).toBeNull();
  });

  // Răng đột biến: siết fpsFloor xuống 0 (hoặc bỏ so FPS) → ca "FPS thấp" không còn báo → đỏ.
  it("fpsFloor thực sự kích hoạt tín hiệu FPS (răng cho fpsFloor)", () => {
    const moving = [s(0, 100, 100), s(1000, 100, 100), s(2000, 200, 100)];
    expect(stuckWhenIdle(moving, 5, 1000, 1.5, 10)).not.toBeNull(); // FPS thấp → báo
    expect(stuckWhenIdle(moving, 60, 1000, 1.5, 10)).toBeNull(); // FPS cao + đổi → im
  });
});
