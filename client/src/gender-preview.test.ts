// Ảnh xem trước ở nút Nam / Nữ (#3985): phải là nhân vật đang dùng trong game, không phải thân cũ, và hai nút nhìn ra hai người. Hành vi trong trang thật: e2e:tai-khoan.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COSMETICS, defaultLook, GENDERS } from "@tien-gioi/shared";
// @ts-expect-error mô-đun .mjs của kịch bản không có tệp khai báo kiểu
import { decodePNG } from "../scripts/avatar/surface.mjs";
import { dungGioiTinh, GIOI_TINH_PNG, TIEU_BIEU } from "../scripts/gioi-tinh/gen-gioi-tinh";
import { genderPickHtml } from "./gender-pick";

const css = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const rule = (sel: string) => {
  const m = new RegExp(`\\n${sel.replace(/[.#\\[\]]/g, "\\$&")}\\s*\\{([^}]*)\\}`).exec(css);
  return m ? m[1]! : "";
};

describe("tờ gioi-tinh.png", () => {
  it("là bản mới nhất ghép từ gói nhân vật của game (đổi hình thân / tóc / áo khởi đầu thì chạy lại gen-gioi-tinh.ts)", () => {
    expect(readFileSync(GIOI_TINH_PNG).equals(dungGioiTinh())).toBe(true);
  });

  it("mỗi giới một khung 40x52, có hình, không chạm mép trái / phải, hai khung khác nhau", () => {
    const a = decodePNG(readFileSync(GIOI_TINH_PNG)) as { w: number; h: number; data: Uint8Array };
    expect([a.w, a.h]).toEqual([40 * GENDERS.length, 52]);
    const khung = GENDERS.map((_, i) => {
      const o: string[] = [];
      let dac = 0;
      for (let y = 0; y < 52; y++)
        for (let x = 0; x < 40; x++) {
          const p = (y * a.w + i * 40 + x) * 4;
          if (a.data[p + 3]) {
            dac++;
            expect(x).toBeGreaterThan(0);
            expect(x).toBeLessThan(39);
          }
          o.push([...a.data.subarray(p, p + 4)].join());
        }
      expect(dac).toBeGreaterThan(300);
      return o.join(";");
    });
    expect(new Set(khung).size).toBe(GENDERS.length);
  });
});

describe("ngoại hình tiêu biểu", () => {
  it("chỉ dùng món khởi đầu: người mới chọn được đúng hình thấy ở nút", () => {
    for (const g of GENDERS)
      for (const [slot, code] of Object.entries(TIEU_BIEU[g])) {
        const c = COSMETICS.find((x) => x.slot === slot && x.code === code);
        expect(c?.source.kind, `${g}: ${slot} ${code}`).toBe("start");
      }
  });

  it("nam và nữ khác tóc và khác mặt (khởi đầu của hai giới trùng nhau thì hai nút như một hình)", () => {
    const ma = (g: "nam" | "nu") => ({ ...defaultLook(g), ...TIEU_BIEU[g] });
    expect(ma("nu").hair).not.toBe(ma("nam").hair);
    expect(ma("nu").face).not.toBe(ma("nam").face);
  });
});

describe("nối vào màn tạo nhân vật", () => {
  it("genderPickHtml: mỗi ô có một chỗ xem trước trang trí (aria-hidden), mang data-gender", () => {
    const html = genderPickHtml("g", "nam");
    for (const g of GENDERS)
      expect(html).toContain(
        `<span class="gender-preview" data-gender="${g}" aria-hidden="true"></span>`,
      );
  });

  it("CSS cắt đúng khung theo thứ tự GENDERS, cỡ thật, điểm ảnh vuông", () => {
    const goc = rule(".gender-preview");
    expect(goc).toMatch(/width:\s*40px;/);
    expect(goc).toMatch(/height:\s*52px;/);
    expect(goc).toContain('url("/assets/bieu-tuong/gioi-tinh.png") no-repeat 0 0');
    expect(goc).toMatch(/image-rendering:\s*pixelated;/);
    expect(GENDERS).toEqual(["nam", "nu"]); // thêm giới tính thì thêm khung + luật CSS
    expect(rule('.gender-preview[data-gender="nu"]')).toMatch(/background-position:\s*-40px 0;/);
  });

  it("ô Nam / Nữ cao sẵn bằng khung (+ 2 px viền): ảnh hiện ra không làm nút bên dưới nhảy", () => {
    const minH = Number(/min-height:\s*(\d+)px/.exec(rule("#login .gender-opt"))?.[1]);
    expect(minH).toBeGreaterThanOrEqual(54);
  });

  it("khung thấp (max-height 460px): ẩn ấn + khẩu hiệu, thu tiêu đề để nút Nhập thế lọt khung", () => {
    const m = /@media \(max-height: 460px\)\s*\{(?<body>(?:[^{}]*\{[^}]*\})+)\s*\}/.exec(css);
    expect(m).not.toBeNull();
    const body = m!.groups!.body!;
    expect(body).toMatch(/#login \.seal,\s*#login \.sub\s*\{\s*display:\s*none;/);
    expect(body).toMatch(/#login h1\s*\{[^}]*font-size:\s*26px/);
    // KHÔNG đụng ô giới tính (cảnh báo "không đổi được sau này" và nút bấm phải còn nguyên)
    expect(body).not.toMatch(/gender/);
  });
});
