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

/** Chuỗi mẫu ĐỨNG YÊN lấy mẫu dày (mặc định 16ms ≈ 60 FPS) từ 0 tới tEndMs — mô phỏng idle lành mạnh.
 * Mẫu cuối ĐẢM BẢO đúng tEndMs để cửa số thời gian chính xác (= tEndMs). */
function denseStationary(tEndMs: number, stepMs = 16, x = 100, y = 100): PlayerSample[] {
  const out: PlayerSample[] = [];
  for (let t = 0; t < tEndMs; t += stepMs) out.push(s(t, x, y));
  out.push(s(tEndMs, x, y)); // đảm bảo mẫu cuối đúng tEndMs → cửa sổ = tEndMs
  return out;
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

  // C review #2230: nhiễu rỗng `""` khiến `includes("")` luôn đúng → nuốt sạch MỌI lỗi thật.
  it("nhiễu chứa chuỗi rỗng KHÔNG được nuốt lỗi thật (lọc bỏ nhiễu rỗng)", () => {
    const out = filterConsoleNoise(["TypeError: boom"], ["", "  "]);
    expect(out).toEqual(["TypeError: boom"]);
  });
});

describe("filterConsoleNoise — gọn mỗi lỗi thành một dòng", () => {
  it("cắt stack trace đa dòng: chỉ giữ dòng đầu", () => {
    const out = filterConsoleNoise(["Error: boom\n    at foo (x.ts:1:2)\n    at bar (y.ts:3:4)"]);
    expect(out).toEqual(["Error: boom"]);
  });

  it("cắt đa dòng kể cả xuống dòng Windows (\\r\\n): chỉ giữ dòng đầu", () => {
    const out = filterConsoleNoise(["Error: boom\r\n    at foo (x.ts:1:2)"]);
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

  // C review #2230: so 2 điểm đầu–cuối sẽ báo OAN khi nhân vật chạy đi rồi VÒNG VỀ gần điểm cũ.
  it("chạy đi 100px rồi vòng về gần điểm đầu → KHÔNG báo (đã di chuyển, KHÔNG phải stall)", () => {
    const out = stallWhileHolding([s(0, 100, 100), s(1000, 200, 100), s(2000, 100.4, 100.4)]);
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

  // C review #2230: thời gian TƯƠNG ĐỐI theo samples[0].t — lát cắt sau khi nhả phím ở t>0.
  it("lát bắt đầu ở t=1000: quán tính trong 100ms đầu rồi dừng → KHÔNG báo (grace tương đối)", () => {
    // Nếu so TUYỆT ĐỐI `s.t >= 150` sẽ chọn ngay samples[0] (t=1000) và bỏ qua dung sai → báo oan.
    const out = driftAfterRelease([s(1000, 100, 100), s(1100, 150, 100), s(1300, 150, 100)]);
    expect(out).toBeNull();
  });

  it("lát bắt đầu ở t=1000: sau grace vẫn trôi → báo drift", () => {
    const out = driftAfterRelease([s(1000, 100, 100), s(1200, 100, 100), s(1400, 140, 100)]);
    expect(out?.kind).toBe("drift");
  });

  it("trôi ra xa rồi server giật ngược về chỗ cũ ở mẫu cuối → vẫn báo drift (đo max từ ref)", () => {
    const out = driftAfterRelease([
      s(0, 100, 100),
      s(200, 100, 100),
      s(300, 160, 100),
      s(400, 100, 100),
    ]);
    expect(out?.kind).toBe("drift");
  });
});

describe("stuckWhenIdle — MÀN HÌNH ĐƠ (FPS thấp / không có mẫu mới), KHÔNG phải đứng yên idle", () => {
  // C review #2230: đứng yên ở FPS bình thường là BÌNH THƯỜNG — KHÔNG được báo stuck (dương tính giả).
  it("idle đứng yên ở 60 FPS, mẫu dày → KHÔNG báo (trạng thái bình thường, KHÔNG phải kẹt)", () => {
    const out = stuckWhenIdle(denseStationary(1000), 60);
    expect(out).toBeNull();
  });

  it("idle đứng yên ở 60 FPS nhưng có FPS-min thấp → báo stuck (khung hình đơ)", () => {
    const out = stuckWhenIdle(denseStationary(1000), 5);
    expect(out?.kind).toBe("stuck");
    expect(out?.detail).toContain("FPS thấp");
  });

  it("FPS đủ cao nhưng KHÔNG có mẫu mới trong khoảng quá lâu → báo stuck (màn hình kẹt)", () => {
    // Gap 800ms giữa mẫu 0 và 1 (>= maxGapMs 500) dù FPS-min cao → vòng render ngừng sinh mẫu.
    const out = stuckWhenIdle(
      [s(0, 100, 100), s(800, 100, 100), s(1200, 100, 100)],
      60,
      1000,
      10,
      500,
    );
    expect(out?.kind).toBe("stuck");
    expect(out?.detail).toContain("không nhận mẫu mới");
  });

  it("FPS cao, mẫu đều đặn (gap < maxGapMs) → KHÔNG báo dù đứng yên", () => {
    const out = stuckWhenIdle(denseStationary(1000), 60, 1000, 10, 500);
    expect(out).toBeNull();
  });

  it("bước quá ngắn (< minIdleMs) → KHÔNG báo", () => {
    const out = stuckWhenIdle([s(0, 100, 100), s(300, 100, 100)], 5);
    expect(out).toBeNull();
  });

  // Răng đột biến: bỏ so FPS (fpsFloor) → ca "FPS thấp" không còn báo → đỏ.
  it("fpsFloor thực sự kích hoạt tín hiệu FPS (răng cho fpsFloor)", () => {
    const idle = denseStationary(1000);
    expect(stuckWhenIdle(idle, 5, 1000, 10, 500)).not.toBeNull(); // FPS thấp → báo
    expect(stuckWhenIdle(idle, 60, 1000, 10, 500)).toBeNull(); // FPS cao + đều đặn → im
  });

  // Răng đột biến: bỏ/maxGapMs vô hạn → ca "không có mẫu mới" không còn báo → đỏ.
  it("maxGapMs thực sự kích hoạt tín hiệu thiếu mẫu (răng cho maxGapMs)", () => {
    const gappy = [s(0, 100, 100), s(800, 100, 100), s(1200, 100, 100)];
    expect(stuckWhenIdle(gappy, 60, 1000, 10, 500)).not.toBeNull(); // gap lớn → báo
    expect(stuckWhenIdle(gappy, 60, 1000, 10, 100000)).toBeNull(); // maxGapMs lớn → im
  });
});
