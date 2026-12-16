import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  decodeLook,
  defaultLook,
  encodeLook,
  type CosmeticDef,
  type Gender,
} from "@tien-gioi/shared";
import { PENDING_LOOK_KEY, type LookStorage } from "./look-pick";
import {
  LOOK_SYNC_EVENT,
  adoptLook,
  esc,
  initialLookView,
  lookPickPanelHtml,
  lookPickRowsHtml,
  persistLookView,
  reduceLookView,
} from "./look-pick-view";

class MemStorage implements LookStorage {
  readonly data = new Map<string, string>();
  getItem(k: string) {
    return this.data.has(k) ? this.data.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

const def = (
  id: string,
  slot: CosmeticDef["slot"],
  code: number,
  name: string,
  forWho: CosmeticDef["for"],
): CosmeticDef => ({
  id,
  slot,
  code,
  name,
  desc: "Mô tả.",
  for: forWho,
  source: { kind: "start" },
});
/** Bảng thử: mặt / tóc cho cả hai giới, tóc riêng nữ, một y phục khởi đầu nữ; tên chứa ký tự HTML để thử thoát. */
const TABLE: readonly CosmeticDef[] = [
  def("face_a", "face", 1, "Mặt <b>A</b>", "chung"),
  def("face_b", "face", 2, 'Mặt "B" & C', "chung"),
  def("hair_nam", "hair", 1, "Tóc nam", "nam"),
  def("hair_nu1", "hair", 2, "Tóc nữ 1", "nu"),
  def("hair_nu2", "hair", 3, "Tóc nữ 2", "nu"),
  def("outfit_nu", "outfit", 5, "Áo nữ", "nu"),
];

describe("initialLookView", () => {
  it("chưa chọn gì: bộ khởi đầu của giới", () => {
    const v = initialLookView(new MemStorage(), "nu", TABLE);
    expect(v.gender).toBe("nu");
    expect(v.look).toEqual(defaultLook("nu", TABLE));
  });

  it("đã có ngoại hình đang chờ: dùng lại (làm sạch theo giới); rác thì về bộ khởi đầu", () => {
    const st = new MemStorage();
    const picked = { ...defaultLook("nu", TABLE), skin: 4, hair: 3 };
    st.setItem(PENDING_LOOK_KEY, encodeLook(picked));
    expect(initialLookView(st, "nu", TABLE).look).toEqual(picked);
    expect(initialLookView(st, "nam", TABLE).look.hair).toBe(1); // tóc nữ không hợp nam
    st.setItem(PENDING_LOOK_KEY, "<script>");
    expect(initialLookView(st, "nam", TABLE).look).toEqual(defaultLook("nam", TABLE));
  });
});

describe("reduceLookView", () => {
  const base = initialLookView(new MemStorage(), "nu", TABLE);

  it("step đổi đúng ô, không sửa trạng thái cũ", () => {
    const before = JSON.stringify(base);
    const next = reduceLookView(base, { type: "step", key: "skin", dir: 1 }, TABLE);
    expect(next.look.skin).toBe(1);
    expect(next.gender).toBe("nu");
    expect(JSON.stringify(base)).toBe(before);
    expect(next).not.toBe(base);
  });

  it("step ở ô chỉ có một lựa chọn: không đổi", () => {
    expect(reduceLookView(base, { type: "step", key: "hat", dir: 1 }, TABLE).look).toEqual(
      base.look,
    );
  });

  it("đổi giới: màu / da giữ, ô không còn hợp giới (tóc nữ, áo nữ) về bộ khởi đầu của giới mới; đổi lại không tự khôi phục", () => {
    let v = reduceLookView(base, { type: "step", key: "hair", dir: 1 }, TABLE); // tóc nữ 2
    v = reduceLookView(v, { type: "step", key: "outfit", dir: 1 }, TABLE); // áo nữ
    v = reduceLookView(v, { type: "step", key: "skin", dir: 1 }, TABLE);
    expect(v.look).toMatchObject({ hair: 3, outfit: 5, skin: 1 });
    const male = reduceLookView(v, { type: "gender", gender: "nam" }, TABLE);
    expect(male.gender).toBe("nam");
    expect(male.look).toMatchObject({ hair: 1, outfit: 0, skin: 1 });
    const back = reduceLookView(male, { type: "gender", gender: "nu" }, TABLE);
    expect(back.look.hair).toBe(defaultLook("nu", TABLE).hair);
  });
});

describe("persistLookView", () => {
  it("trùng bộ khởi đầu: XOÁ khoá (không gửi); khác: ghi chuỗi đã làm sạch", () => {
    const st = new MemStorage();
    st.setItem(PENDING_LOOK_KEY, "stale");
    const v0 = initialLookView(new MemStorage(), "nam", TABLE);
    expect(persistLookView(st, v0, TABLE)).toBeUndefined();
    expect(st.getItem(PENDING_LOOK_KEY)).toBeNull();
    const v1 = reduceLookView(v0, { type: "step", key: "skin", dir: 1 }, TABLE);
    const s = persistLookView(st, v1, TABLE);
    expect(s).toBe(encodeLook(v1.look));
    expect(st.getItem(PENDING_LOOK_KEY)).toBe(s);
    expect(decodeLook(s, "nam", TABLE).skin).toBe(1);
    // quay về bộ khởi đầu thì xoá lại
    const v2 = reduceLookView(v1, { type: "step", key: "skin", dir: -1 }, TABLE);
    expect(persistLookView(st, v2, TABLE)).toBeUndefined();
    expect(st.getItem(PENDING_LOOK_KEY)).toBeNull();
  });
});

describe("adoptLook (bảng ở màn kia vừa chọn)", () => {
  const nu = initialLookView(new MemStorage(), "nu", TABLE);
  const nam = initialLookView(new MemStorage(), "nam", TABLE);

  it("giữ GIỚI của bảng này, nhận ngoại hình (da, màu...) của bảng kia", () => {
    const other = reduceLookView(nu, { type: "step", key: "skin", dir: 1 }, TABLE);
    const adopted = adoptLook(nu, other.look, TABLE);
    expect(adopted.gender).toBe("nu");
    expect(adopted.look.skin).toBe(1);
  });

  it("làm sạch theo giới của bảng này: tóc nữ không lọt sang bảng nam, màu giữ", () => {
    let other = reduceLookView(nu, { type: "step", key: "hair", dir: 1 }, TABLE); // tóc nữ 2
    other = reduceLookView(other, { type: "step", key: "skin", dir: 1 }, TABLE);
    const adopted = adoptLook(nam, other.look, TABLE);
    expect(adopted.gender).toBe("nam");
    expect(adopted.look.hair).toBe(defaultLook("nam", TABLE).hair);
    expect(adopted.look.skin).toBe(1);
  });

  it("rác (null, chuỗi, mảng, số) -> giữ nguyên trạng thái, không ném; không sửa đầu vào", () => {
    for (const bad of [null, undefined, "x", 7, [], true])
      expect(adoptLook(nu, bad, TABLE)).toBe(nu);
    const before = JSON.stringify(nu);
    adoptLook(nu, { ...nu.look, skin: 5 }, TABLE);
    expect(JSON.stringify(nu)).toBe(before);
  });

  it("KHÔNG ghi bộ nhớ (bảng nguồn đã ghi): hàm thuần, không nhận bộ nhớ", () => {
    expect(adoptLook.length).toBeLessThanOrEqual(3);
  });
});

describe("persistLookView theo giới", () => {
  it("nữ ở bộ khởi đầu của NỮ (khác của nam) vẫn là 'không chọn gì': xoá khoá, không ghi", () => {
    const st = new MemStorage();
    st.setItem(PENDING_LOOK_KEY, "stale");
    const nu = initialLookView(new MemStorage(), "nu", TABLE);
    expect(encodeLook(defaultLook("nu", TABLE))).not.toBe(encodeLook(defaultLook("nam", TABLE)));
    expect(persistLookView(st, nu, TABLE)).toBeUndefined();
    expect(st.getItem(PENDING_LOOK_KEY)).toBeNull();
  });
});

describe("HTML của bảng", () => {
  it("esc thoát năm ký tự nguy hiểm", () => {
    expect(esc(`<a href="x" onclick='y'>&</a>`)).toBe(
      "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
    );
  });

  it("mỗi ô chọn được một hàng, theo thứ tự ô; có nhãn, nút lùi / tiến có aria-label, vùng giá trị aria-live", () => {
    const html = lookPickRowsHtml(initialLookView(new MemStorage(), "nu", TABLE), TABLE);
    const keys = [...html.matchAll(/data-look-key="([a-zA-Z]+)"/g)].map((m) => m[1]);
    expect(keys).toEqual([
      "skin",
      "face",
      "eyeColor",
      "hair",
      "hairColor",
      "outfit",
      "dyeA",
      "dyeB",
    ]);
    expect(html).toContain('data-look-step="-1"');
    expect(html).toContain('data-look-step="1"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-label="Tông da: lựa chọn trước"');
    expect(html).toContain('aria-label="Tông da: lựa chọn sau"');
    expect(html).toContain('role="group" aria-label="Tông da"');
    // nam: ô tóc (một kiểu) và y phục (không có mục khởi đầu) không hiện
    const male = lookPickRowsHtml(initialLookView(new MemStorage(), "nam", TABLE), TABLE);
    expect(male).not.toContain('data-look-key="hair"');
    expect(male).not.toContain('data-look-key="outfit"');
  });

  it("tên mục lấy từ dữ liệu bị thoát HTML (không chèn thẻ)", () => {
    const html = lookPickRowsHtml(initialLookView(new MemStorage(), "nam", TABLE), TABLE);
    expect(html).toContain("Mặt &lt;b&gt;A&lt;/b&gt;");
    expect(html).not.toContain("<b>A</b>");
    const step = lookPickRowsHtml(
      reduceLookView(
        initialLookView(new MemStorage(), "nam", TABLE),
        { type: "step", key: "face", dir: 1 },
        TABLE,
      ),
      TABLE,
    );
    expect(step).toContain("Mặt &quot;B&quot; &amp; C");
  });

  it("bảng đủ: canvas xem trước + ba nút xoay / đi + khung các hàng gắn id nhóm", () => {
    const html = lookPickPanelHtml("auth-char-gender", initialLookView(new MemStorage(), "nam"));
    expect(html).toContain('class="look-preview"');
    expect(html).toContain('width="48" height="64"');
    for (const a of ["rot-l", "rot-r", "walk"]) expect(html).toContain(`data-look-act="${a}"`);
    expect(html).toContain('data-look-rows="auth-char-gender"');
    expect(html).toContain('aria-pressed="false"');
    // groupId lạ bị thoát
    expect(
      lookPickPanelHtml('x"><img src=x>', initialLookView(new MemStorage(), "nam")),
    ).not.toContain("<img");
  });

  it("bảng THẬT của game: mỗi giới dựng được ít nhất hàng mặt + tóc, không có 'undefined' / '—' ở giá trị hiện tại", () => {
    for (const g of ["nam", "nu"] as Gender[]) {
      const html = lookPickRowsHtml(initialLookView(new MemStorage(), g));
      expect(html).toContain('data-look-key="face"');
      expect(html).not.toContain("undefined");
      expect(html).not.toContain('<output class="look-value" aria-live="polite">—</output>');
    }
  });
});

describe("nối dây (canh mã nguồn)", () => {
  const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
  const authUi = read("./auth-ui.ts");
  const ui = read("./look-pick-ui.ts");
  const css = read("./style.css");

  it("auth-ui.ts: bảng chọn chỉ dựng khi cờ ?avatar=lop BẬT (cờ tắt: màn không đổi)", () => {
    expect(authUi).toMatch(
      /if \(avatarLayersOn\(\)\)\s*document\s*\.querySelectorAll<HTMLElement>\("\[data-gender-pick\]"\)\s*\.forEach\(\(el\) => mountLookPick\(el, el\.dataset\.genderPick \?\? "gender"\)\)/,
    );
    expect(authUi.match(/mountLookPick\(/g)).toHaveLength(1);
  });

  it("look-pick-ui.ts: xem trước dùng kho ảnh dùng chung + tôn trọng giảm chuyển động; đổi giới lắng nghe đúng nhóm; ghi bộ nhớ qua persistLookView", () => {
    expect(ui).toContain("reducedMotion: isReducedMotion");
    expect(ui).toContain("el.name !== groupId");
    expect(ui).toContain("persistLookView(localStorage, view)");
    expect(ui).toContain("sharedLayerStore()"); // kho ảnh dùng chung với game (gói hình giải mã một lần)
    expect(ui).not.toContain("new AvatarLayerStore");
    // khoá ô lấy từ dữ liệu HTML phải nằm trong bảng nhãn (không tin thuộc tính DOM)
    expect(ui).toContain("hasOwnProperty.call(LOOK_KEY_LABELS, key)");
  });

  it("look-pick-ui.ts: bảng PHÁT sự kiện đồng bộ khi đổi và NHẬN sự kiện của bảng khác (bỏ qua của chính mình, không ghi bộ nhớ khi nhận)", () => {
    expect(LOOK_SYNC_EVENT).toBe("tg-look-changed");
    expect(ui).toMatch(
      /new CustomEvent\(LOOK_SYNC_EVENT, \{ detail: \{ source: groupId, look: view\.look \} \}\)/,
    );
    const onSync = ui.slice(
      ui.indexOf("const onSync = (e: Event) => {"),
      ui.indexOf("document.addEventListener(LOOK_SYNC_EVENT, onSync)"),
    );
    expect(onSync).toContain("d.source === groupId");
    expect(onSync).toContain("adoptLook(view, d.look)");
    expect(onSync).not.toContain("persistLookView");
    expect(ui).toContain("document.removeEventListener(LOOK_SYNC_EVENT, onSync)");
  });

  it("look-preview.ts: vòng vẽ chỉ chạy khi canvas HIỂN THỊ (IntersectionObserver) và hủy rAF khi ẩn", () => {
    const pv = read("./look-preview.ts");
    expect(pv).toContain("new IntersectionObserver(");
    expect(pv).toMatch(/if \(!v\) \{\s*cancelAnimationFrame\(this\.raf\);/);
    expect(pv).toMatch(/if \(!this\.running \|\| !this\.visible\) return;/);
  });

  it("CSS: nút trong bảng >= 40 px; khung xem trước dùng điểm ảnh nét (không làm mờ)", () => {
    const btn = /\.look-preview-btns button,\s*\.look-row button \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-width:\s*(\d+)px/.exec(btn)?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(btn)?.[1])).toBeGreaterThanOrEqual(40);
    expect(/\.look-preview \{[^}]*image-rendering:\s*pixelated/.test(css)).toBe(true);
  });
});
