// Tờ biểu tượng riêng của từng chiêu (#3875): tệp trong repo khớp bản sinh lại, chỉ mục đúng ô, `skillIconSvg` tra đúng và giữ khung phẩm.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LEARNABLE_SKILLS } from "@tien-gioi/shared";
import TO from "./bieu-tuong-chieu.json";
import { ELEMENT_COLOR } from "./skill-bar";
import { GRADE_GOLD, STYLE_PATH, phanNenHe, skillIconSvg } from "./skill-icon";

const nap = (duong: string) => import(/* @vite-ignore */ new URL(duong, import.meta.url).href);
const tep = (duong: string) => new URL(duong, import.meta.url);
const script = await nap("../scripts/dung-bieu-tuong-chieu.mjs");
const { dung, veO, vienSang, khungDucNhat, phanRo, MAU_HE, O } = script;
const { Surface, decodePNG } = await nap("../scripts/avatar/surface.mjs");
const sheets = JSON.parse(readFileSync(tep("../public/assets/fx-hu/manifest.json"), "utf8")).sheets;

describe("kịch bản dựng tờ", () => {
  it("hai lần dựng cho cùng byte, và tệp trong repo là bản mới nhất (`npm run bieu-tuong-chieu -w client`)", () => {
    const [a, b] = [dung(), dung()];
    expect(a.png.equals(b.png)).toBe(true);
    expect(a.png.equals(readFileSync(tep("../public/assets/bieu-tuong/chieu.png")))).toBe(true);
    expect(a.muc).toBe(readFileSync(tep("./bieu-tuong-chieu.json"), "utf8"));
  });

  it("`--check` đạt với tệp trong repo", () => {
    const ra = execFileSync(process.execPath, [
      tep("../scripts/dung-bieu-tuong-chieu.mjs").pathname,
      "--check",
    ]);
    expect(String(ra)).toContain("khớp");
  });

  it("mỗi tờ hiệu ứng một ô, ô nào cũng có hình và chừa lề trong suốt", () => {
    expect(TO.id).toEqual(Object.keys(sheets).sort());
    const anh = decodePNG(readFileSync(tep("../public/assets/bieu-tuong/chieu.png")));
    TO.id.forEach((id, i) => {
      const [ox, oy] = [(i % TO.cot) * TO.o, Math.floor(i / TO.cot) * TO.o];
      let duc = 0;
      for (let y = 0; y < TO.o; y++)
        for (let x = 0; x < TO.o; x++) {
          const a = anh.alpha(ox + x, oy + y);
          if (a >= 128) duc++;
          if (x === 0 || y === 0 || x === TO.o - 1 || y === TO.o - 1)
            expect(a, `${id} chạm mép ô`).toBe(0);
        }
      expect(duc, `${id} gần như trống`).toBeGreaterThan(60);
    });
  });

  it("lấy khung nhiều điểm đục nhất", () => {
    const s = new Surface(30, 10);
    s.set(2, 2, 0xffffff, 255);
    for (let x = 11; x < 16; x++) s.set(x, 4, 0xffffff, 255);
    for (let x = 20; x < 30; x++) s.set(x, 4, 0xffffff, 60); // nhiều điểm nhưng mờ
    expect(khungDucNhat(s, 10, 10, 3)).toBe(1);
  });

  it("hình dài xoay chéo, chỉ sang phải thành lên góc phải; vật đứng (`dung`) giữ thẳng", () => {
    const s = new Surface(60, 10);
    for (let y = 3; y < 7; y++) for (let x = 0; x < 60; x++) s.set(x, y, 0xffffff, 255);
    const cheo = veO(s, 60, 10, 0, false);
    expect(cheo.alpha(O - 6, 6)).toBeGreaterThan(0);
    expect(cheo.alpha(6, O - 6)).toBeGreaterThan(0);
    expect(cheo.alpha(6, 6)).toBe(0);
    const thang = veO(s, 60, 10, 0, true);
    expect(thang.alpha(4, O / 2)).toBeGreaterThan(0);
    expect(thang.alpha(O - 6, 6)).toBe(0);
  });

  it("bảng màu hệ của kịch bản khớp `ELEMENT_COLOR`", () => {
    const hex = Object.fromEntries(
      Object.entries(MAU_HE as Record<string, number>).map(([k, v]) => [k, `#${v.toString(16)}`]),
    );
    expect(hex).toEqual(ELEMENT_COLOR);
  });

  it("nền ô của kịch bản khớp `skillIconSvg`; hệ Thổ tối hơn vì hình cũng nâu (#3919)", () => {
    for (const he of Object.keys(ELEMENT_COLOR)) {
      expect(script.phanNenHe(he), he).toBe(phanNenHe(he));
      const s = skillIconSvg({ id: TO.id[0], shape: "nova", element: he });
      expect(s, he).toContain(`fill-opacity="${phanNenHe(he)}" /><svg`);
    }
    expect(phanNenHe("tho")).toBeLessThan(phanNenHe("moc") / 2);
  });

  it("không ô nào chìm vào nền màu hệ (sáu ô J đo ở #3891 từng dưới 5,5 %)", () => {
    const anh = decodePNG(readFileSync(tep("../public/assets/bieu-tuong/chieu.png")));
    TO.id.forEach((id, i) => {
      const o = new Surface(TO.o, TO.o);
      for (let y = 0; y < TO.o; y++) {
        const d = ((Math.floor(i / TO.cot) * TO.o + y) * anh.w + (i % TO.cot) * TO.o) * 4;
        o.data.set(anh.data.subarray(d, d + TO.o * 4), y * TO.o * 4);
      }
      expect(phanRo(o, sheets[id].element), id).toBeGreaterThan(0.055);
    });
  });

  it("chỉ hình tối hoặc chìm vào nền mới thêm viền sáng", () => {
    const o = (mau: number) => {
      const s = new Surface(9, 9);
      for (let y = 3; y < 6; y++) for (let x = 2; x < 5; x++) s.set(x, y, mau, 255);
      return vienSang(s);
    };
    expect(o(0x100c18).alpha(5, 4)).toBeGreaterThan(100);
    expect(o(0x100c18).rgb(4, 4)).toBe(0x100c18);
    expect(o(0xd0d0d0).alpha(5, 4)).toBe(0);
  });
});

describe("skillIconSvg với chiêu có hình riêng", () => {
  const co = TO.id[13];
  const ve = (id: unknown, grade = 0) =>
    skillIconSvg({ id, shape: "nova", style: "kiem", element: "hoa", grade });

  it("trỏ đúng ô của chiêu trong tờ, kèm băm của tệp", () => {
    const s = ve(co);
    expect(s).toContain(`viewBox="${1 * TO.o} ${1 * TO.o} ${TO.o} ${TO.o}"`);
    expect(s).toContain(`href="/assets/bieu-tuong/chieu.png?v=${TO.v}"`);
    expect(s).not.toContain(STYLE_PATH.kiem);
    // `<svg>` lồng phải có cỡ ở CẢ thuộc tính lẫn style: thiếu thuộc tính thì Chrome vẽ 100 %, hình tràn khỏi khung
    expect(s).toMatch(/<svg x="3" y="3" width="18" height="18" style="width:18px;height:18px"/);
    expect(existsSync(tep("../public/assets/bieu-tuong/chieu.png"))).toBe(true);
    expect(new Set(TO.id.map((id) => ve(id))).size).toBe(TO.id.length);
  });

  it("chiêu chưa có ô, id lạ hoặc độc giữ hình theo phong cách và không lọt vào mã", () => {
    const cu = ve(undefined);
    expect(cu).toContain(STYLE_PATH.kiem);
    for (const id of ["chua_co", "constructor", "__proto__", '"><script>', 5, null])
      expect(ve(id)).toBe(cu);
  });

  it("khung phẩm nằm TRÊN hình, vẫn bốn cấu trúc khác nhau; ẩn với trình đọc màn hình", () => {
    const khung = [0, 1, 2, 3].map((g) => ve(co, g).split("</svg>")[1]);
    expect(new Set(khung).size).toBe(4);
    expect(khung.map((k) => (k.match(/<rect /g) ?? []).length)).toEqual([1, 1, 2, 2]);
    expect(khung[3]).toContain(GRADE_GOLD);
    expect(ve(co)).toContain('aria-hidden="true"');
  });

  it("mọi ô đều thuộc một chiêu học được thật", () => {
    const that = new Set(LEARNABLE_SKILLS.map((d) => d.id));
    expect(TO.id.filter((id) => !that.has(id))).toEqual([]);
  });
});
