// Đoạt xá X2: mô phỏng THẦN THỨC đạt ngưỡng phong ấn tàn hồn (mục 119, #3406) — CHỈ mô phỏng + tài liệu + ĐỀ XUẤT/ĐÁNH GIÁ, KHÔNG đổi mã trò chơi.
// Test này (1) khoá ngưỡng phong ấn + trần ngày (lấy từ hợp đồng X1 #3405) và các INVARIANT của mô hình (need = max(0, 25−nền X1);
// ngày = ceil(need/cộng mỗi ngày); Kim Đan trở lên nền đã đủ; người chỉ số thấp có thể KHÔNG đạt — vẫn đánh tàn hồn được),
// và (2) buộc `docs/DOAT_XA_MO_PHONG.md` khớp bản sinh (nếu đỏ: chạy `npm run doat-xa-x2 -w server` rồi commit).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DOAT_XA_GAIN_PER_SOURCE, DOAT_XA_GAIN_PER_STAT, thanThucBase } from "@tien-gioi/shared";
import {
  THAN_THUC_SEAL,
  DOAT_XA_REALMS,
  THAN_THUC_SOURCES,
  DAILY_HEAVY,
  sealRows,
  renderDoatXa,
} from "./doat-xa-x2";

const here = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(here, "../..");
const doc = path.resolve(here, "../../../docs/DOAT_XA_MO_PHONG.md");

describe("doat-xa-x2: hằng số (mục 119, #3406)", () => {
  it("ngưỡng phong ấn tàn hồn = 25 (từ nguồn VKTT), trần ngày / mỗi nguồn lấy từ X1", () => {
    expect(THAN_THUC_SEAL).toBe(25);
    // DAILY_CAP / SOURCE_STEP là hợp đồng X1 (#3405), KHÔNG tự đặt lại
    expect(DOAT_XA_GAIN_PER_STAT).toBe(5);
    expect(DOAT_XA_GAIN_PER_SOURCE).toBe(2);
  });

  it("phân tích sáu cảnh giới Phàm Nhân → Hóa Thần, KHÔNG giảm dần (tu tập lâu → thần thức mạnh, theo X1 base)", () => {
    expect(DOAT_XA_REALMS).toEqual([0, 1, 2, 3, 4, 5]);
    for (let i = 1; i < DOAT_XA_REALMS.length; i++) {
      const r = DOAT_XA_REALMS[i]!;
      const prev = DOAT_XA_REALMS[i - 1]!;
      expect(
        thanThucBase(r),
        `nền cảnh giới ${r} (${thanThucBase(r)}) phải >= cảnh giới ${prev} (${thanThucBase(prev)})`,
      ).toBeGreaterThanOrEqual(thanThucBase(prev));
    }
  });

  it("ba nguồn luyện thần (đả tọa / thắng tàn hồn / linh dược); chỉ nguồn tàn hồn (hiếm) là KHÔNG thường xuyên, hai nguồn kia là đề xuất thường xuyên", () => {
    expect(THAN_THUC_SOURCES).toHaveLength(3);
    const ids = THAN_THUC_SOURCES.map((s) => s.id);
    expect(ids).toEqual(["da_zuo", "tan_hon", "linh_duoc"]);
    for (const s of THAN_THUC_SOURCES) {
      expect(typeof s.daily).toBe("boolean");
      expect(s.name.length).toBeGreaterThan(0);
      expect(s.how.length).toBeGreaterThan(0);
    }
    // thắng tàn hồn = nguồn hiếm (daily=false); đả tọa + linh dược = nguồn thường xuyên ĐỀ XUẤT (daily=true, CHƯA nối mã)
    expect(THAN_THUC_SOURCES.find((s) => s.id === "tan_hon")!.daily).toBe(false);
    expect(THAN_THUC_SOURCES.find((s) => s.id === "da_zuo")!.daily).toBe(true);
    expect(THAN_THUC_SOURCES.find((s) => s.id === "linh_duoc")!.daily).toBe(true);
  });
});

describe("doat-xa-x2: trần ngày mô hình (review A #3582)", () => {
  it("DAILY_HEAVY = 2 nguồn thường xuyên × trần nguồn 2, kẹp trần chỉ số 5 → 4/ngày (KHÔNG phải 5: cần nguồn hiếm tàn hồn)", () => {
    expect(DAILY_HEAVY).toBe(4);
  });
});

describe("doat-xa-x2: mô hình sealRows", () => {
  const rows = sealRows();

  it("đủ sáu cảnh giới, tên khớp REALMS", () => {
    expect(rows).toHaveLength(6);
    expect(rows.map((r) => r.name)).toEqual([
      "Phàm Nhân",
      "Luyện Khí",
      "Trúc Cơ",
      "Kim Đan",
      "Nguyên Anh",
      "Hóa Thần",
    ]);
  });

  it("need = max(0, THAN_THUC_SEAL − nền X1); ngày = ceil(need / cày nặng) — khớp lại từ hợp đồng (KHÔNG hard-code)", () => {
    for (const r of rows) {
      const base = thanThucBase(r.realm);
      expect(r.base, r.name).toBe(base);
      const need = Math.max(0, THAN_THUC_SEAL - base);
      expect(r.need, r.name).toBe(need);
      // cày nặng = 2 nguồn thường xuyên × trần nguồn, kẹp trần chỉ số (= DAILY_HEAVY = 4/ngày), KHÔNG phải trần chỉ số 5
      const expectHeavy = need <= 0 ? 0 : Math.ceil(need / DAILY_HEAVY);
      expect(r.daysHeavy, r.name).toBe(expectHeavy);
    }
  });

  it("Kim Đan trở lên (nền >= 25) need = 0, mở khóa phong ấn ngay (KHÔNG cần cày)", () => {
    const kimDan = rows[3]!;
    const nguyenAnh = rows[4]!;
    const hoaThan = rows[5]!;
    expect(kimDan.base).toBe(THAN_THUC_SEAL); // nền X1 đúng bằng ngưỡng
    expect(kimDan.need).toBe(0);
    expect(kimDan.daysHeavy).toBe(0);
    expect(nguyenAnh.need).toBe(0);
    expect(hoaThan.need).toBe(0);
  });

  it("người chỉ số thấp (kịch bản Nhẹ, +1/ngày) cần NHIỀU ngày hơn cày nặng — có cảnh giới KHÔNG bao giờ đạt là BÌNH THƯỜNG (vẫn đánh tàn hồn DX-2)", () => {
    // Phàm Nhân cần +15: cày nặng 4 ngày (DAILY_HEAVY=4), nhẹ 15 ngày — chênh lệch lớn minh hoạ người nhẹ có thể bỏ lỡ lựa chọn phong ấn.
    const phamNhan = rows[0]!;
    expect(phamNhan.base).toBe(thanThucBase(0));
    expect(phamNhan.need).toBe(THAN_THUC_SEAL - thanThucBase(0));
    expect(phamNhan.daysHeavy).toBeLessThan(phamNhan.daysLight);
    // người nhẹ Phàm Nhân cần ~15 ngày — gần như không cày thì KHÔNG đạt, và đó là thiết kế (luật 119 B.3)
    expect(phamNhan.daysLight).toBeGreaterThanOrEqual(phamNhan.daysHeavy * 3);
  });

  it("đối tượng chính chuỗi tàn hồn (Luyện Khí / Trúc Cơ, cảnh giới >= 1) cần cày vừa phải — KHÔNG quá nhanh lẫn quá chậm", () => {
    const luyenKhi = rows[1]!; // Luyện Khí
    const trucCo = rows[2]!; // Trúc Cơ
    expect(luyenKhi.need).toBeGreaterThan(0);
    expect(trucCo.need).toBeGreaterThan(0);
    // cày nặng (DAILY_HEAVY=4/ngày): Luyện Khí need 10 → 3 ngày, Trúc Cơ need 5 → 2 ngày — trong tầm 2-3 ngày hợp lý
    expect(luyenKhi.daysHeavy).toBe(3);
    expect(trucCo.daysHeavy).toBe(2);
  });
});

describe("doat-xa-x2: renderDoatXa", () => {
  it("đủ các mục, không NaN / undefined", () => {
    const md = renderDoatXa();
    for (const marker of [
      "# Đoạt xá X2",
      "## 1. Các hằng số đầu vào",
      "## 2. Kết quả mô phỏng",
      "## 3. Đọc kết quả & đề xuất",
      "## 4. Ghi chú mô hình",
      "| Cảnh giới | Nền | Cần cộng",
      "THAN_THUC_SEAL",
      // bảng giữ dấu tiếng Việt (review A #3582: "3 ngày" chứ KHÔNG "3 ngay")
      "ngày",
      // ghi đúng hiện trạng máy chủ: chỉ thắng tàn hồn nối, đả tọa/linh dược chưa
      "Hiện trạng máy chủ",
      "CHƯA nối mã",
    ])
      expect(md).toContain(marker);
    expect(md).not.toMatch(/NaN|undefined/);
  });
});

describe("docs/DOAT_XA_MO_PHONG.md khớp bản sinh", () => {
  it("chạy doat-xa-x2.ts --out <tạm> sinh ra ĐÚNG nội dung tệp tài liệu (nếu đỏ: chạy `npm run doat-xa-x2 -w server` rồi commit tài liệu)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tien-gioi-doat-xa-x2-"));
    try {
      const out = path.join(dir, "DOAT_XA_MO_PHONG.md");
      execFileSync(
        process.execPath,
        ["--import", "tsx", "src/balance/doat-xa-x2.ts", "--out", out],
        {
          cwd: serverDir,
          stdio: "pipe",
          timeout: 60_000,
        },
      );
      const generated = readFileSync(out, "utf8");
      const committed = readFileSync(doc, "utf8");
      expect(generated.length).toBeGreaterThan(2_000);
      const g = generated.split("\n");
      const c = committed.split("\n");
      const first = g.findIndex((line, i) => line !== c[i]);
      expect(
        first === -1 && g.length === c.length
          ? "khớp"
          : `lệch ở dòng ${(first === -1 ? Math.min(g.length, c.length) : first) + 1}`,
      ).toBe("khớp");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 70_000);
});
