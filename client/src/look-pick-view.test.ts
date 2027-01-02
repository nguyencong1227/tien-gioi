import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  DYE_COLOR_COUNT,
  SKIN_TONE_COUNT,
  decodeLook,
  defaultLook,
  encodeLook,
  newLook,
  type CosmeticDef,
  type Gender,
} from "@tien-gioi/shared";
import { PENDING_LOOK_KEY, type LookStorage } from "./look-pick";
import { DYE_PALETTE, EYE_COLORS, SKIN_TONES } from "./gfx/avatar/palettes";
import {
  LOOK_SYNC_EVENT,
  adoptLook,
  esc,
  initialLookView,
  lookPickChoicesHtml,
  lookPickPanelHtml,
  lookPickTabsHtml,
  lookSwatchColor,
  persistLookView,
  reduceLookView,
  resolveLookTab,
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

  it("set đổi đúng ô, không sửa trạng thái cũ", () => {
    const before = JSON.stringify(base);
    const next = reduceLookView(base, { type: "set", key: "skin", value: 1 }, TABLE);
    expect(next.look.skin).toBe(1);
    expect(next.gender).toBe("nu");
    expect(JSON.stringify(base)).toBe(before);
    expect(next).not.toBe(base);
  });

  it("set giá trị không hợp lệ (mũ đã gỡ, mã lạ): không đổi", () => {
    expect(reduceLookView(base, { type: "set", key: "hat", value: 7 }, TABLE).look).toEqual(
      base.look,
    );
  });

  it("đổi giới: màu / da giữ, ô không còn hợp giới (tóc nữ, áo nữ) về bộ khởi đầu của giới mới; đổi lại không tự khôi phục", () => {
    let v = reduceLookView(base, { type: "set", key: "hair", value: 3 }, TABLE); // tóc nữ 2
    v = reduceLookView(v, { type: "set", key: "outfit", value: 5 }, TABLE); // áo nữ
    v = reduceLookView(v, { type: "set", key: "skin", value: 1 }, TABLE);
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
    const v1 = reduceLookView(v0, { type: "set", key: "skin", value: 1 }, TABLE);
    const s = persistLookView(st, v1, TABLE);
    expect(s).toBe(encodeLook(v1.look));
    expect(st.getItem(PENDING_LOOK_KEY)).toBe(s);
    expect(decodeLook(s, "nam", TABLE).skin).toBe(1);
    // quay về bộ khởi đầu thì xoá lại
    const v2 = reduceLookView(v1, { type: "set", key: "skin", value: 0 }, TABLE);
    expect(persistLookView(st, v2, TABLE)).toBeUndefined();
    expect(st.getItem(PENDING_LOOK_KEY)).toBeNull();
  });
});

describe("adoptLook (bảng ở màn kia vừa chọn)", () => {
  const nu = initialLookView(new MemStorage(), "nu", TABLE);
  const nam = initialLookView(new MemStorage(), "nam", TABLE);

  it("giữ GIỚI của bảng này, nhận ngoại hình (da, màu...) của bảng kia", () => {
    const other = reduceLookView(nu, { type: "set", key: "skin", value: 1 }, TABLE);
    const adopted = adoptLook(nu, other.look, "nu", TABLE);
    expect(adopted.gender).toBe("nu");
    expect(adopted.look.skin).toBe(1);
  });

  it("làm sạch theo giới của bảng này: tóc nữ không lọt sang bảng nam, màu giữ", () => {
    let other = reduceLookView(nu, { type: "set", key: "hair", value: 3 }, TABLE); // tóc nữ 2
    other = reduceLookView(other, { type: "set", key: "skin", value: 1 }, TABLE);
    const adopted = adoptLook(nam, other.look, "nu", TABLE);
    expect(adopted.gender).toBe("nam");
    expect(adopted.look.hair).toBe(defaultLook("nam", TABLE).hair);
    expect(adopted.look.skin).toBe(1);
  });

  it("rác (null, chuỗi, mảng, số) -> giữ nguyên trạng thái, không ném; không sửa đầu vào", () => {
    for (const bad of [null, undefined, "x", 7, [], true])
      expect(adoptLook(nu, bad, "nu", TABLE)).toBe(nu);
    const before = JSON.stringify(nu);
    adoptLook(nu, { ...nu.look, skin: 5 }, "nu", TABLE);
    expect(JSON.stringify(nu)).toBe(before);
  });

  it("KHÔNG ghi bộ nhớ (bảng nguồn đã ghi): hàm thuần, không nhận bộ nhớ", () => {
    expect(adoptLook.length).toBeLessThanOrEqual(4);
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

describe("bộ mặc định của nhân vật tạo mới (bảng thật, #3985)", () => {
  const goc = (g: Gender) => initialLookView(new MemStorage(), g);

  it("chưa chọn gì: xem trước đúng bộ máy chủ sẽ dùng, không ghi bộ nhớ", () => {
    for (const g of ["nam", "nu"] as const) {
      const st = new MemStorage();
      expect(goc(g).look).toEqual(newLook(g));
      expect(persistLookView(st, goc(g))).toBeUndefined();
      expect(st.data.size).toBe(0);
    }
  });

  it("đổi giới khi chưa chọn gì: sang hẳn bộ của giới kia, hai chiều", () => {
    const nu = reduceLookView(goc("nam"), { type: "gender", gender: "nu" });
    expect(nu.look).toEqual(newLook("nu"));
    expect(reduceLookView(nu, { type: "gender", gender: "nam" }).look).toEqual(newLook("nam"));
  });

  it("đã chọn thì đổi giới giữ lựa chọn", () => {
    const v = reduceLookView(goc("nam"), { type: "set", key: "hair", value: 2 });
    const nu = reduceLookView(v, { type: "gender", gender: "nu" });
    expect(nu.look).toMatchObject({ hair: 2, face: newLook("nu").face }); // mặt chưa chọn thì theo giới mới
  });

  it("chỉnh màu da trước rồi mới đổi giới: da giữ, tóc + mặt theo giới mới, hai chiều", () => {
    const v = reduceLookView(goc("nam"), { type: "set", key: "skin", value: 5 });
    const nu = reduceLookView(v, { type: "gender", gender: "nu" });
    expect(nu.look).toEqual({ ...newLook("nu"), skin: 5 });
    expect(reduceLookView(nu, { type: "gender", gender: "nam" }).look).toEqual(v.look);
  });

  it("nữ chủ động chọn tóc 1 + mặt 1: được ghi để gửi đi và đọc lại nguyên vẹn", () => {
    const st = new MemStorage();
    let v = reduceLookView(goc("nu"), { type: "set", key: "hair", value: 1 });
    v = reduceLookView(v, { type: "set", key: "face", value: 1 });
    expect(persistLookView(st, v)).toBe(encodeLook(v.look));
    expect(initialLookView(st, "nu").look).toMatchObject({ hair: 1, face: 1 });
  });

  it("bảng kia (giới khác) chưa chọn gì: bảng này về bộ của giới mình; đã chọn thì nhận lựa chọn", () => {
    expect(adoptLook(goc("nu"), newLook("nam"), "nam").look).toEqual(newLook("nu"));
    expect(adoptLook(goc("nu"), { ...newLook("nam"), hair: 2 }, "nam").look.hair).toBe(2);
  });
});

describe("lookSwatchColor / resolveLookTab", () => {
  it("ô bảng màu có màu #rrggbb đúng bảng của client; nhuộm 0, chỉ số ngoài bảng, ô mã: không có màu", () => {
    expect(lookSwatchColor("skin", 0)).toBe(`#${SKIN_TONES[0]!.toString(16).padStart(6, "0")}`);
    expect(lookSwatchColor("eyeColor", EYE_COLORS.length - 1)).toMatch(/^#[0-9a-f]{6}$/);
    expect(lookSwatchColor("hairColor", 3)).toMatch(/^#[0-9a-f]{6}$/);
    // nhuộm: chỉ số 1..16 trỏ DYE_PALETTE[mã - 1]; 0 = không nhuộm
    expect(lookSwatchColor("dyeA", 1)).toBe(`#${DYE_PALETTE[0]!.toString(16).padStart(6, "0")}`);
    expect(lookSwatchColor("dyeB", DYE_PALETTE.length)).toMatch(/^#[0-9a-f]{6}$/);
    expect(lookSwatchColor("dyeA", 0)).toBeUndefined();
    expect(lookSwatchColor("skin", SKIN_TONES.length)).toBeUndefined();
    expect(lookSwatchColor("skin", -1)).toBeUndefined();
    expect(lookSwatchColor("skin", Number.NaN)).toBeUndefined();
    expect(lookSwatchColor("face", 1)).toBeUndefined();
    expect(lookSwatchColor("constructor" as never, 1)).toBeUndefined();
  });

  it("resolveLookTab: id hợp lệ giữ, lạ / thiếu về thẻ đầu, không thẻ thì undefined", () => {
    const tabs = [{ id: "than" }, { id: "toc" }];
    expect(resolveLookTab(tabs, "toc")).toBe("toc");
    expect(resolveLookTab(tabs, "nhuom")).toBe("than");
    expect(resolveLookTab(tabs, undefined)).toBe("than");
    expect(resolveLookTab([], "toc")).toBeUndefined();
  });
});

describe("HTML của bảng", () => {
  const nu = () => initialLookView(new MemStorage(), "nu", TABLE);
  const nam = () => initialLookView(new MemStorage(), "nam", TABLE);

  it("esc thoát năm ký tự nguy hiểm", () => {
    expect(esc(`<a href="x" onclick='y'>&</a>`)).toBe(
      "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
    );
  });

  it("dải thẻ: role tablist / tab, đúng MỘT thẻ aria-selected và tabindex=0 (thẻ mở), thẻ rỗng không hiện", () => {
    const html = lookPickTabsHtml("g1", nu(), undefined, TABLE);
    const ids = [...html.matchAll(/data-look-tab="([a-z-]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(["than", "toc", "y-phuc", "nhuom"]);
    expect(html.match(/role="tab"/g)).toHaveLength(4);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html.match(/tabindex="-1"/g)).toHaveLength(3);
    expect(html).toContain('id="lp-tab-g1-than"');
    expect(html).toContain('aria-controls="lp-panel-g1"');
    // chọn thẻ khác: thẻ đó mang aria-selected / tabindex=0; id lạ về thẻ đầu
    const toc = lookPickTabsHtml("g1", nu(), "toc", TABLE);
    expect(/data-look-tab="toc"[^>]*aria-selected="true"/.test(toc)).toBe(true);
    expect(
      /data-look-tab="than"[^>]*aria-selected="true"/.test(
        lookPickTabsHtml("g1", nu(), "xyz", TABLE),
      ),
    ).toBe(true);
    // nam: không có thẻ y phục (chưa có y phục khởi đầu)
    expect(lookPickTabsHtml("g1", nam(), undefined, TABLE)).not.toContain('data-look-tab="y-phuc"');
  });

  it("nội dung thẻ: mỗi ô một nhóm có nhãn + lựa chọn hiện tại (aria-live) + radio thật, chỉ gồm ô của thẻ đang mở", () => {
    const than = lookPickChoicesHtml("g1", nu(), "than", TABLE);
    const keys = [...than.matchAll(/data-look-key="([a-zA-Z]+)"/g)].map((m) => m[1]);
    expect(keys).toEqual(["skin", "face", "eyeColor"]);
    expect(than).toContain('aria-live="polite"');
    expect(than).toContain('<span class="lp-sect-name">Tông da</span>');
    expect(than).toContain('type="radio" name="lp-g1-skin" value="0" checked');
    expect(than.match(/name="lp-g1-skin"/g)).toHaveLength(SKIN_TONE_COUNT);
    // đúng một ô được chọn trong mỗi nhóm
    for (const k of keys) {
      const sect = than.slice(than.indexOf(`data-look-key="${k}"`)).split("</fieldset>")[0]!;
      expect(sect.match(/ checked>/g)).toHaveLength(1);
    }
    const toc = lookPickChoicesHtml("g1", nu(), "toc", TABLE);
    expect([...toc.matchAll(/data-look-key="([a-zA-Z]+)"/g)].map((m) => m[1])).toEqual([
      "hair",
      "hairColor",
    ]);
    const nhuom = lookPickChoicesHtml("g1", nu(), "nhuom", TABLE);
    expect([...nhuom.matchAll(/data-look-key="([a-zA-Z]+)"/g)].map((m) => m[1])).toEqual([
      "dyeA",
      "dyeB",
    ]);
    // nam: thẻ tóc chỉ còn màu tóc (một kiểu tóc không phải lựa chọn)
    expect(lookPickChoicesHtml("g1", nam(), "toc", TABLE)).not.toContain('data-look-key="hair"');
  });

  it("ô màu vẽ thành ô màu (chữ chỉ cho trình đọc màn hình), 'Màu gốc' của nhuộm có dấu gạch, ô mã là nút chữ", () => {
    const html = lookPickChoicesHtml("g1", nu(), "than", TABLE);
    expect(html).toContain('class="lp-sw" style="--sw:#');
    expect(html).toContain('<span class="lp-sr">Tông 3</span>');
    expect(html).toContain('class="lp-txt"');
    const dye = lookPickChoicesHtml("g1", nu(), "nhuom", TABLE);
    expect(dye).toContain("lp-sw lp-sw-none");
    expect(dye.match(/name="lp-g1-dyeA"/g)).toHaveLength(DYE_COLOR_COUNT + 1);
    // giá trị đang chọn của ngoại hình được đánh dấu
    const picked = reduceLookView(nu(), { type: "set", key: "dyeA", value: 4 }, TABLE);
    expect(lookPickChoicesHtml("g1", picked, "nhuom", TABLE)).toContain(
      'name="lp-g1-dyeA" value="4" checked',
    );
  });

  it("tên mục lấy từ dữ liệu bị thoát HTML (không chèn thẻ)", () => {
    const html = lookPickChoicesHtml("g1", nam(), "than", TABLE);
    expect(html).toContain("Mặt &lt;b&gt;A&lt;/b&gt;");
    expect(html).not.toContain("<b>A</b>");
    const picked = reduceLookView(nam(), { type: "set", key: "face", value: 2 }, TABLE);
    expect(lookPickChoicesHtml("g1", picked, "than", TABLE)).toContain("Mặt &quot;B&quot; &amp; C");
  });

  it("groupId lạ bị thoát ở mọi chỗ (id, name, aria)", () => {
    const evil = 'x"><img src=x>';
    for (const html of [
      lookPickPanelHtml(evil, nam()),
      lookPickTabsHtml(evil, nam(), undefined),
      lookPickChoicesHtml(evil, nam(), "than"),
    ])
      expect(html).not.toContain("<img");
  });

  it("bảng đủ: canvas xem trước + ba nút xoay / đi + dải thẻ + vùng nội dung gắn nhãn theo thẻ mở", () => {
    const html = lookPickPanelHtml("auth-char-gender", initialLookView(new MemStorage(), "nam"));
    expect(html).toContain('class="look-preview"');
    expect(html).toContain('width="48" height="64"');
    for (const a of ["rot-l", "rot-r", "walk"]) expect(html).toContain(`data-look-act="${a}"`);
    expect(html).toContain('data-look-rows="auth-char-gender"');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('role="tabpanel" id="lp-panel-auth-char-gender"');
    expect(html).toContain('aria-labelledby="lp-tab-auth-char-gender-than"');
    expect(html).toContain('aria-pressed="false"');
  });

  it("bảng THẬT của game: mỗi giới dựng được thẻ Thân hình (da, mặt, mắt) và Tóc, không có 'undefined' / '—' ở giá trị hiện tại", () => {
    for (const g of ["nam", "nu"] as Gender[]) {
      const view = initialLookView(new MemStorage(), g);
      const tabs = lookPickTabsHtml("g", view, undefined);
      expect(tabs).toContain('data-look-tab="than"');
      expect(tabs).toContain('data-look-tab="toc"');
      for (const id of ["than", "toc", "nhuom"]) {
        const html = lookPickChoicesHtml("g", view, id);
        expect(html).not.toContain("undefined");
        expect(html).not.toContain('<output class="look-value" aria-live="polite">—</output>');
      }
      expect(lookPickChoicesHtml("g", view, "than")).toContain('data-look-key="face"');
    }
  });
});

describe("nối dây (canh mã nguồn)", () => {
  const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
  const authUi = read("./auth-ui.ts");
  const ui = read("./look-pick-ui.ts");
  const css = read("./style.css");

  it("auth-ui.ts: bảng chọn chỉ dựng khi cờ ?avatar=lop BẬT (cờ tắt: màn không đổi); khung giữ chỗ chèn ĐỒNG BỘ, bảng thật nạp LƯỜI qua chunk ui-panels; tải lỗi thì gỡ khung", () => {
    const f = authUi.slice(
      authUi.indexOf("if (avatarLayersOn()) {"),
      authUi.indexOf("// Ảnh xem trước (nit A"),
    );
    expect(f).toContain("reserveLookPick(el, groupId)");
    expect(f).toMatch(/loadUiPanels\(\)\.then\(/);
    expect(f).toContain("m.lookPick.mountLookPick(host, groupId)");
    expect(f).toContain("dropLookPick(host)");
    // gói khởi động KHÔNG import tĩnh cụm bảng (mất ý nghĩa nạp lười): chỉ khung giữ chỗ + bộ nạp
    // mọi dạng nhắc tới module bảng (import tĩnh, import phụ, import động) đều bị cấm ở gói khởi động
    expect(authUi).not.toMatch(/["']\.\/look-pick-ui["']/);
    expect(authUi).not.toMatch(/["']\.\/look-pick-view["']/);
    expect(authUi).toContain('from "./look-pick-host"');
    expect(authUi.match(/reserveLookPick\(/g)).toHaveLength(1);
    expect(authUi).not.toContain("mountLookPick(el");
    // chunk nạp lười có đường vào bảng
    expect(read("./ui-panels.ts")).toContain(
      'export * as lookPick from "./panels/look-pick-panel"',
    );
    expect(read("./panels/look-pick-panel.ts")).toContain(
      'export { mountLookPick } from "../look-pick-ui"',
    );
  });

  it("look-pick-host.ts: khung giữ chỗ nhỏ, KHÔNG import gì (không kéo cụm bảng về gói khởi động), đánh dấu aria-busy tới khi bảng dựng xong", () => {
    const h = read("./look-pick-host.ts");
    expect(h).not.toMatch(/^import /m);
    expect(h).toContain('"look-pick look-pick-pending"');
    expect(h).toContain('setAttribute("aria-busy", "true")');
    expect(ui).toContain('host.removeAttribute("aria-busy")');
    expect(ui).toContain('host.className = "look-pick"'); // bỏ lớp giữ chỗ khi dựng xong
  });

  it("auth-ui.ts: thẻ đăng nhập mang lớp `login-look` khi màn đang hiện có bảng (nới rộng cho xem trước lớn); gọi sau MỖI lần đổi màn, sau khi chèn khung và khi bỏ khung", () => {
    const f = authUi.slice(
      authUi.indexOf("export function syncLoginWide"),
      authUi.indexOf("export function switchAuthView"),
    );
    expect(f).toMatch(/classList\.toggle\(\s*"login-look"/);
    expect(f).toContain(".auth-view:not([hidden]) .look-pick");
    expect(authUi.match(/syncLoginWide\(\);/g)).toHaveLength(3); // switchAuthView + sau reserveLookPick + sau dropLookPick
    const sw = authUi.slice(authUi.indexOf("export function switchAuthView"));
    expect(sw.indexOf("syncLoginWide();")).toBeGreaterThan(sw.indexOf("el.hidden = k !== view"));
  });

  it("look-pick-ui.ts: xem trước dùng kho ảnh dùng chung + tôn trọng giảm chuyển động; đổi giới lắng nghe đúng nhóm; ghi bộ nhớ qua persistLookView", () => {
    expect(ui).toContain("reducedMotion: isReducedMotion");
    expect(ui).toContain("el.name !== groupId");
    expect(ui).toContain("persistLookView(localStorage, view)");
    expect(ui).toContain("previewSource()"); // nguồn hình dùng chung kho với game (gói hình giải mã một lần)
    expect(ui).not.toContain("new AvatarLayerStore");
    // khoá ô lấy từ dữ liệu HTML phải nằm trong bảng nhãn (không tin thuộc tính DOM)
    expect(ui).toContain("hasOwnProperty.call(LOOK_KEY_LABELS, key)");
  });

  it("look-pick-ui.ts: bảng PHÁT sự kiện đồng bộ khi đổi và NHẬN sự kiện của bảng khác (bỏ qua của chính mình, không ghi bộ nhớ khi nhận)", () => {
    expect(LOOK_SYNC_EVENT).toBe("tg-look-changed");
    expect(ui).toMatch(
      /new CustomEvent\(LOOK_SYNC_EVENT, \{\s*detail: \{ source: groupId, gender: view\.gender, look: view\.look \},?\s*\}\)/,
    );
    const onSync = ui.slice(
      ui.indexOf("const onSync = (e: Event) => {"),
      ui.indexOf("document.addEventListener(LOOK_SYNC_EVENT, onSync)"),
    );
    expect(onSync).toContain("d.source === groupId");
    expect(onSync).toContain("adoptLook(view, d.look, sanitizeGender(d.gender))");
    expect(onSync).not.toContain("persistLookView");
    expect(ui).toContain("document.removeEventListener(LOOK_SYNC_EVENT, onSync)");
  });

  it("look-preview.ts: vòng vẽ chỉ chạy khi canvas HIỂN THỊ (IntersectionObserver) và hủy rAF khi ẩn", () => {
    const pv = read("./look-preview.ts");
    expect(pv).toContain("new IntersectionObserver(");
    expect(pv).toMatch(/if \(!v\) \{\s*cancelAnimationFrame\(this\.raf\);/);
    expect(pv).toMatch(/if \(!this\.running \|\| !this\.visible\) return;/);
  });

  it("look-pick-ui.ts: chọn ô = sự kiện `change` của radio thật, KHÔNG vẽ lại lưới khi chọn thành công (giữ tiêu điểm bàn phím); mũi tên đổi thẻ ở dải thẻ", () => {
    expect(ui).toContain('host.addEventListener("change", onPick)');
    expect(ui).toContain('type: "set", key, value: Number(el.value)');
    const onPick = ui.slice(
      ui.indexOf("const onPick"),
      ui.indexOf('host.addEventListener("change", onPick)'),
    );
    expect(onPick.match(/renderEdit\(\)/g)).toHaveLength(1); // chỉ nhánh giá trị bị từ chối
    // đổi giới và nhận ngoại hình từ bảng khác: vẽ lại thẻ + lưới (dữ liệu đổi theo giới sẽ có khi D / E thêm mục riêng nam / nữ)
    const onGender = ui.slice(
      ui.indexOf("const onGender"),
      ui.indexOf('document.addEventListener("change", onGender)'),
    );
    expect(onGender).toContain("renderEdit()");
    const onSync = ui.slice(
      ui.indexOf("const onSync"),
      ui.indexOf("document.addEventListener(LOOK_SYNC_EVENT, onSync)"),
    );
    expect(onSync).toContain("renderEdit()");
    expect(ui).toContain('tabsEl.addEventListener("keydown", onTabKey)');
    expect(ui).toContain('host.removeEventListener("change", onPick)');
    expect(ui).toContain('tabsEl.removeEventListener("keydown", onTabKey)');
    for (const k of ["ArrowRight", "ArrowLeft", "Home", "End"]) expect(ui).toContain(`"${k}"`);
  });

  it("CSS: ô chọn / thẻ >= 40 px; xem trước luôn là NGUYÊN BỘI 48x64 (điểm ảnh vuông, nét): 2x, 3x, 4x, 5x; xem trước dính đầu thẻ ở điện thoại", () => {
    const opt = /\.lp-opt \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-width:\s*(\d+)px/.exec(opt)?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(opt)?.[1])).toBeGreaterThanOrEqual(40);
    const tab = /#login \.lp-tab \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-height:\s*(\d+)px/.exec(tab)?.[1])).toBeGreaterThanOrEqual(40);
    const sizes = [...css.matchAll(/\.look-pick \.look-preview \{([^}]*)\}/g)].map((m) => {
      const w = Number(/width:\s*(\d+)px/.exec(m[1]!)?.[1]);
      const h = Number(/height:\s*(\d+)px/.exec(m[1]!)?.[1]);
      return [w, h];
    });
    expect(sizes.length).toBeGreaterThanOrEqual(4);
    for (const [w, h] of sizes) {
      if (!w || !h) continue; // khối không đặt kích thước (chỉ chỉnh chỗ đặt)
      expect([w! / 48, h! / 64]).toEqual([w! / 48, w! / 48]);
      expect(Number.isInteger(w! / 48)).toBe(true);
    }
    expect(
      /@media \(max-width: 600px\) and \(min-height: 521px\) \{[^@]*position:\s*sticky/.test(css),
    ).toBe(true);
  });

  it("CSS: nút trong bảng >= 40 px; khung xem trước dùng điểm ảnh nét (không làm mờ)", () => {
    const btn = /\.look-preview-btns button,\s*\.look-row button \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-width:\s*(\d+)px/.exec(btn)?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(btn)?.[1])).toBeGreaterThanOrEqual(40);
    expect(/\.look-preview \{[^}]*image-rendering:\s*pixelated/.test(css)).toBe(true);
  });
});
