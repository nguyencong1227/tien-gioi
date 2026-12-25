import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  NOTE_MAX,
  VARIANT_KEEP,
  cleanNote,
  createDecisionStore,
  isoLocal,
  readDecisionFile,
  validateTick,
  writeFileAtomic,
  // @ts-expect-error mô-đun .mjs không có kiểu
} from "./decisions.mjs";
import { fixtureCatalog, tmpDir } from "./test-fixture";

const catalog = fixtureCatalog();

describe("validateTick: kiểm cú tick từ trình duyệt", () => {
  it("nhận phương án có thật, GIU và null (bỏ duyệt)", () => {
    expect(validateTick(catalog, { ma: "NV-01", phuong_an: "X", ghi_chu: "đẹp" })).toEqual({
      ok: true,
      tick: { ma: "NV-01", phuong_an: "X", ghi_chu: "đẹp" },
    });
    expect(validateTick(catalog, { ma: "VP-01", phuong_an: VARIANT_KEEP })).toEqual({
      ok: true,
      tick: { ma: "VP-01", phuong_an: "GIU", ghi_chu: "" },
    });
    expect(validateTick(catalog, { ma: "NV-02", phuong_an: null })).toEqual({
      ok: true,
      tick: { ma: "NV-02", phuong_an: null, ghi_chu: "" },
    });
    expect(validateTick(catalog, { ma: "NV-02" }).ok).toBe(true); // thiếu phuong_an = bỏ duyệt
  });

  it("TỪ CHỐI mã lạ và mọi khoá prototype (constructor, __proto__, toString, hasOwnProperty)", () => {
    for (const ma of [
      "",
      "NV-99",
      "nv-01",
      "NV-01 ",
      "constructor",
      "__proto__",
      "toString",
      "hasOwnProperty",
      "prototype",
      "valueOf",
    ])
      expect(validateTick(catalog, { ma, phuong_an: "X" }), ma).toMatchObject({ ok: false });
    for (const ma of [undefined, null, 1, {}, [], ["NV-01"], true])
      expect(validateTick(catalog, { ma, phuong_an: "X" }), String(ma)).toMatchObject({
        ok: false,
      });
  });

  it("TỪ CHỐI phương án lạ, chữ thường, khoá prototype và kiểu sai", () => {
    for (const phuong_an of [
      "D",
      "a",
      "AB",
      "",
      "giu",
      "constructor",
      "__proto__",
      1,
      true,
      {},
      ["X"],
    ])
      expect(validateTick(catalog, { ma: "NV-01", phuong_an }), String(phuong_an)).toMatchObject({
        ok: false,
      });
  });

  it("đầu vào không phải đối tượng JSON bị từ chối", () => {
    for (const input of [null, undefined, "NV-01", 1, [], [{ ma: "NV-01" }], true])
      expect(validateTick(catalog, input), String(input)).toMatchObject({ ok: false });
  });

  it("ghi chú: tối đa NOTE_MAX (vừa đủ nhận, quá thì TỪ CHỐI, không cắt lặng lẽ); kiểu sai bị từ chối; ký tự điều khiển bị bỏ", () => {
    expect(
      validateTick(catalog, { ma: "NV-01", phuong_an: "X", ghi_chu: "x".repeat(NOTE_MAX) }).ok,
    ).toBe(true);
    expect(
      validateTick(catalog, { ma: "NV-01", phuong_an: "X", ghi_chu: "x".repeat(NOTE_MAX + 1) }),
    ).toMatchObject({ ok: false });
    expect(validateTick(catalog, { ma: "NV-01", phuong_an: "X", ghi_chu: 5 })).toMatchObject({
      ok: false,
    });
    expect(validateTick(catalog, { ma: "NV-01", phuong_an: "X", ghi_chu: {} })).toMatchObject({
      ok: false,
    });
    expect(
      validateTick(catalog, {
        ma: "NV-01",
        phuong_an: "X",
        ghi_chu: "  a\u0000b\u0007c\u007fd\ne  ",
      }),
    ).toEqual({
      ok: true,
      tick: { ma: "NV-01", phuong_an: "X", ghi_chu: "abcd\ne" },
    });
  });

  it("cleanNote", () => {
    expect(cleanNote(undefined)).toBe("");
    expect(cleanNote(5 as never)).toBe("");
    expect(cleanNote("  x \t y  ")).toBe("x \t y");
  });
});

describe("kho quyết định (đọc tệp tươi, ghi nguyên tử, hàng đợi)", () => {
  let t: Awaited<ReturnType<typeof tmpDir>>;
  let file: string;
  let logs: string[];
  let n = 0;
  const clock = () => new Date(2026, 10, 29, 16, 40, n++);
  const mk = () => createDecisionStore({ file, now: clock, log: (m: string) => logs.push(m) });
  const tick = (ma: string, phuong_an: string | null, ghi_chu = "") => ({ ma, phuong_an, ghi_chu });

  beforeEach(async () => {
    t = await tmpDir("duyet-dec-");
    file = path.join(t.dir, "DUYET_DO_HOA.json");
    logs = [];
    n = 0;
  });
  afterEach(() => t.cleanup());

  it("tệp thiếu = rỗng, không phải hỏng", async () => {
    expect(await mk().snapshot()).toEqual({ duyet: {}, hong: false });
  });

  it("tick ghi đúng dạng tệp; tick lại cùng mã là ĐỔI ý, null là BỎ", async () => {
    const s = mk();
    const r1 = await s.apply(tick("NV-01", "X", "ổn"));
    expect(r1.truoc).toBeNull();
    expect(r1.moi).toMatchObject({ phuong_an: "X", ghi_chu: "ổn" });
    const json = JSON.parse(await fs.readFile(file, "utf8"));
    expect(json.phien_ban).toBe("1");
    expect(json.ghi_chu).toMatch(/CHÍNH THỨC/);
    expect(json.cap_nhat).toMatch(/^2026-11-29T16:40:\d\d[+-]\d\d:\d\d$/);
    expect(json.duyet["NV-01"]).toMatchObject({ phuong_an: "X", ghi_chu: "ổn" });
    expect(json.duyet["NV-01"].luc).toMatch(/^2026-11-29T16:40:\d\d[+-]\d\d:\d\d$/);

    const r2 = await s.apply(tick("NV-01", "Y", "đổi ý"));
    expect(r2.truoc?.phuong_an).toBe("X");
    expect(r2.moi?.phuong_an).toBe("Y");
    expect((await s.snapshot()).duyet["NV-01"].phuong_an).toBe("Y");

    const r3 = await s.apply(tick("NV-01", null));
    expect(r3.moi).toBeNull();
    expect(r3.truoc?.phuong_an).toBe("Y");
    expect((await s.snapshot()).duyet).toEqual({});
    expect(JSON.parse(await fs.readFile(file, "utf8")).duyet).toEqual({});
  });

  it("ĐỌC LẠI tệp trước mỗi lần ghi: mục + trường lạ do người dùng sửa tay được GIỮ", async () => {
    const s = mk();
    await s.apply(tick("NV-01", "X"));
    // người dùng mở tệp, thêm tay một mã khác, một trường cấp cao và một trường lạ trong mục
    const tay = JSON.parse(await fs.readFile(file, "utf8"));
    tay.duyet["VP-01"] = {
      phuong_an: "GIU",
      ghi_chu: "tay",
      luc: "2026-11-29T10:00:00+07:00",
      dau_sao: true,
    };
    tay.nguoi_dung_ghi = "đừng xoá";
    tay.duyet["NV-01"].ghi_nho = 7;
    await fs.writeFile(file, JSON.stringify(tay));
    await s.apply(tick("NV-02", "Z"));
    const sau = JSON.parse(await fs.readFile(file, "utf8"));
    expect(sau.duyet["VP-01"]).toEqual(tay.duyet["VP-01"]);
    expect(sau.nguoi_dung_ghi).toBe("đừng xoá");
    expect(sau.duyet["NV-01"].ghi_nho).toBe(7);
    expect(sau.duyet["NV-02"].phuong_an).toBe("Z");
    // đổi ý trên mục có trường lạ vẫn giữ trường lạ
    await s.apply(tick("NV-01", "Y"));
    expect(JSON.parse(await fs.readFile(file, "utf8")).duyet["NV-01"]).toMatchObject({
      phuong_an: "Y",
      ghi_nho: 7,
    });
  });

  it("tệp HỎNG (không phải JSON): đổi tên giữ lại, bắt đầu rỗng, KHÔNG ném lỗi", async () => {
    await fs.writeFile(file, '{ "duyet": { "NV-01": ');
    const s = mk();
    const r = await s.apply(tick("NV-02", "X"));
    expect(r.truoc).toBeNull();
    const names = await fs.readdir(t.dir);
    const hong = names.find((x) => x.includes(".hong-"));
    expect(hong).toBeTruthy();
    expect(await fs.readFile(path.join(t.dir, hong as string), "utf8")).toContain('"NV-01"');
    expect(Object.keys(JSON.parse(await fs.readFile(file, "utf8")).duyet)).toEqual(["NV-02"]);
    expect(logs.join("\n")).toMatch(/hỏng/);
  });

  it("tệp là JSON nhưng sai dạng (mảng, `duyet` là mảng / chuỗi) cũng coi là hỏng; tệp rỗng thì không", async () => {
    for (const bad of ["[]", '"x"', "123", '{"duyet": []}', '{"duyet": "x"}', "null"]) {
      await fs.writeFile(file, bad);
      expect((await readDecisionFile(file)).hong, bad).toBe(true);
    }
    await fs.writeFile(file, "  \n");
    expect((await readDecisionFile(file)).hong).toBe(false);
    await fs.writeFile(file, "{}");
    expect((await readDecisionFile(file)).hong).toBe(false);
  });

  it("mục hỏng trong tệp (không có phuong_an chuỗi, không phải đối tượng) bị bỏ qua, không làm sập", async () => {
    await fs.writeFile(
      file,
      JSON.stringify({
        duyet: {
          "NV-01": { phuong_an: "X" },
          "NV-02": 5,
          "VP-01": { ghi_chu: "thiếu phương án" },
          "X-1": null,
        },
      }),
    );
    const snap = await mk().snapshot();
    expect(Object.keys(snap.duyet)).toEqual(["NV-01"]);
    expect(snap.hong).toBe(false);
  });

  it("khoá __proto__ trong tệp sửa tay KHÔNG đổi prototype và không bị nuốt", async () => {
    await fs.writeFile(file, '{ "duyet": { "__proto__": { "phuong_an": "X" } }, "__proto__x": 1 }');
    const snap = await mk().snapshot();
    expect(Object.getPrototypeOf(snap.duyet)).toBe(Object.prototype);
    expect(Object.hasOwn(snap.duyet, "__proto__")).toBe(true);
    expect(({} as Record<string, unknown>).phuong_an).toBeUndefined();
    await mk().apply(tick("NV-01", "X"));
    const sau = JSON.parse(await fs.readFile(file, "utf8"));
    expect(Object.hasOwn(sau.duyet, "__proto__")).toBe(true);
    expect(sau.duyet["NV-01"].phuong_an).toBe("X");
  });

  it("hàng đợi: 30 cú tick song song (mã khác nhau và cùng mã) đều được ghi, tệp luôn là JSON hợp lệ, không còn tệp tạm", async () => {
    const s = mk();
    const codes = ["NV-01", "NV-02", "VP-01"];
    const jobs: Promise<unknown>[] = [];
    for (let i = 0; i < 30; i++)
      jobs.push(s.apply(tick(codes[i % 3], i % 2 ? "X" : "Y", `lần ${i}`)));
    await Promise.all(jobs);
    const json = JSON.parse(await fs.readFile(file, "utf8"));
    expect(Object.keys(json.duyet).sort()).toEqual(codes.slice().sort());
    // lần ghi cuối của từng mã thắng (hàng đợi giữ thứ tự gọi)
    expect(json.duyet["NV-01"].ghi_chu).toBe("lần 27");
    expect(json.duyet["NV-02"].ghi_chu).toBe("lần 28");
    expect(json.duyet["VP-01"].ghi_chu).toBe("lần 29");
    expect((await fs.readdir(t.dir)).filter((x) => x.includes(".tmp-"))).toEqual([]);
  });

  it("hai kho cùng một tệp (hai tiến trình) vẫn không mất mục của nhau khi ghi lần lượt", async () => {
    await mk().apply(tick("NV-01", "X"));
    await mk().apply(tick("NV-02", "Y"));
    expect(Object.keys((await mk().snapshot()).duyet).sort()).toEqual(["NV-01", "NV-02"]);
  });

  it("ghi lỗi (thư mục không tồn tại) ném cho người gọi nhưng KHÔNG làm hỏng hàng đợi", async () => {
    const sai = createDecisionStore({
      file: path.join(t.dir, "khong-co", "x.json"),
      now: clock,
      log: () => undefined,
    });
    await expect(sai.apply(tick("NV-01", "X"))).rejects.toBeTruthy();
    await fs.mkdir(path.join(t.dir, "khong-co"));
    await expect(sai.apply(tick("NV-01", "X"))).resolves.toMatchObject({ moi: { phuong_an: "X" } });
    expect((await fs.readdir(path.join(t.dir, "khong-co"))).sort()).toEqual(["x.json"]);
  });

  it("writeFileAtomic không để lại tệp tạm khi thành công lẫn khi lỗi", async () => {
    await writeFileAtomic(file, "a");
    expect(await fs.readFile(file, "utf8")).toBe("a");
    await expect(writeFileAtomic(path.join(t.dir, "khong-co", "y"), "b")).rejects.toBeTruthy();
    expect((await fs.readdir(t.dir)).filter((x) => x.includes(".tmp-"))).toEqual([]);
  });

  it("isoLocal có múi giờ địa phương dạng ±hh:mm", () => {
    expect(isoLocal(new Date(2026, 0, 2, 3, 4, 5))).toMatch(/^2026-01-02T03:04:05[+-]\d\d:\d\d$/);
  });
});

describe("da_xem: bản đã xem lúc tick (#2801)", () => {
  it("nhận danh sách đúng dạng; từ chối kiểu sai, dạng lạ, quá dài", () => {
    const tick = (da_xem: unknown) =>
      validateTick(catalog, { ma: "NV-01", phuong_an: "GIU", da_xem });
    expect(tick(["T@2026-12-24", "U@"]).tick.da_xem).toEqual(["T@2026-12-24", "U@"]);
    for (const bad of [
      "T@",
      null,
      [1],
      ["A@2026-12-24"],
      ["T@hôm nay"],
      Array.from({ length: 17 }, () => "T@"),
    ])
      expect(tick(bad).ok, String(bad)).toBe(false);
  });

  it("kho ghi da_xem vào mục; tick sau không gửi thì KHÔNG giữ danh sách cũ", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "duyet-xem-"));
    const store = createDecisionStore({ file: path.join(dir, "d.json") });
    const a = await store.apply({ ma: "NV-01", phuong_an: "GIU", ghi_chu: "", da_xem: ["T@"] });
    expect(a.moi.da_xem).toEqual(["T@"]);
    expect((await store.snapshot()).duyet["NV-01"].da_xem).toEqual(["T@"]);
    const b = await store.apply({ ma: "NV-01", phuong_an: "GIU", ghi_chu: "" });
    expect(b.moi).not.toHaveProperty("da_xem");
    await fs.rm(dir, { recursive: true, force: true });
  });
});
