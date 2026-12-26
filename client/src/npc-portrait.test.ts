// Chân dung NPC ở hộp thoại (npc-portrait.ts, M7.12 / #513). Hành vi thật (ảnh hiện / ẩn, nằm gọn ở sáu khung, gói giả qua mạng thật) do
// `client/scripts/check-npc-portrait.mjs` kiểm trong Chrome thật; ở đây: hàm thuần, ô chân dung (không chớp), bất biến danh sách, canh nối mã.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NPC_BY_ID } from "@tien-gioi/shared";
import { NPC_PORTRAIT_BATCH } from "../scripts/art/prompt-rules.mjs";
import type { PackController } from "./gfx/packs";
import type { CardImg } from "./map-card";
import {
  NPC_PORTRAIT_DIR,
  NPC_PORTRAITS,
  NPC_PORTRAITS_XIANXIA,
  XIANXIA_PORTRAIT_DIR,
  NpcPortraitSlot,
  npcPortraitTarget,
  setNpcPortraitOverride,
} from "./npc-portrait";

const root = path.resolve(__dirname, "../..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8");
const tick = async (n = 6) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};

afterEach(() => {
  setNpcPortraitOverride("duoc_su", null);
  setNpcPortraitOverride("tho_ren", null);
});

describe("npcPortraitTarget", () => {
  const ps = { duoc_su: "npc_duoc_su.webp", rong: "", xau: "a/b.webp" };

  it("có mục => gói art:npc + đường dẫn dưới art-npc/; không có mục => null", () => {
    expect(npcPortraitTarget("duoc_su", ps)).toEqual({
      packId: "art:npc",
      file: "art-npc/npc_duoc_su.webp",
    });
    expect(npcPortraitTarget("tho_ren", ps, {})).toBeNull();
  });

  it("npcId lạ từ máy chủ: không trả thuộc tính của Object.prototype; không phải chuỗi / tên tệp rỗng / có '/' thì null; bảng thừa kế không nhận", () => {
    for (const k of ["constructor", "__proto__", "toString", "hasOwnProperty"])
      expect(npcPortraitTarget(k, ps, {}), k).toBeNull();
    for (const k of [undefined, null, 0, 7, {}, [], true])
      expect(npcPortraitTarget(k, ps, {})).toBeNull();
    expect(npcPortraitTarget("rong", ps, {})).toBeNull();
    expect(npcPortraitTarget("xau", ps, {})).toBeNull();
    const inherited = Object.create({ duoc_su: "evil.webp" }) as Record<string, string>;
    expect(npcPortraitTarget("duoc_su", inherited, {})).toBeNull();
  });

  it("ghi đè (chỉ để thử) thắng bảng; xoá thì về bảng", () => {
    setNpcPortraitOverride("duoc_su", "khac.webp");
    expect(npcPortraitTarget("duoc_su", ps)?.file).toBe("art-npc/khac.webp");
    setNpcPortraitOverride("duoc_su", null);
    expect(npcPortraitTarget("duoc_su", ps)?.file).toBe("art-npc/npc_duoc_su.webp");
  });
});

describe("NPC_PORTRAITS: mỗi chân dung đã khai là của NPC CÓ THẬT, đúng tên trong lô 3", () => {
  it("thư mục khớp lô 3; mỗi mục: NPC có thật (không phải cao_thi), tên tệp = id của lô 3, tệp + JSON nguồn + manifest có thật", () => {
    expect(NPC_PORTRAIT_DIR).toBe(path.basename(NPC_PORTRAIT_BATCH.dir));
    const byNpc = new Map(
      (NPC_PORTRAIT_BATCH.items as Array<{ id: string; npcId: string }>).map((i) => [
        i.npcId,
        i.id,
      ]),
    );
    const manifestPath = path.join(root, "client/public/packs/manifest.json");
    const manifest = fs.existsSync(manifestPath)
      ? (JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
          packs: Array<{ id: string; files: Array<{ path: string }> }>;
        })
      : { packs: [] };
    for (const [npcId, file] of Object.entries(NPC_PORTRAITS)) {
      expect(NPC_BY_ID[npcId], `${npcId} phải là NPC`).toBeDefined();
      expect(npcId).not.toBe("cao_thi");
      expect(file, npcId).toBe(`${byNpc.get(npcId)}.webp`);
      expect(
        fs.existsSync(path.join(root, "client/public/packs", NPC_PORTRAIT_DIR, file)),
        file,
      ).toBe(true);
      const stem = file.replace(/\.webp$/, "");
      expect(fs.existsSync(path.join(root, "docs/art/nguon", `${stem}.json`)), `${stem}.json`).toBe(
        true,
      );
      const pack = manifest.packs.find((p) => p.id === "art:npc");
      expect(
        pack?.files.map((f) => f.path),
        "chạy `npm run build:packs`",
      ).toContain(`${NPC_PORTRAIT_DIR}/${file}`);
    }
  });
});

describe("27 chân dung FLUX (QUYET_DINH_M3 mục 109)", () => {
  it("GHIM bảng thẻ duyệt -> NPC -> tên người: đổi ảnh của ai hoặc đổi tên NPC thì phải xem lại hình", () => {
    const bang: Record<string, [string, string]> = {
      truong_tran: ["CD-01", "Lâm Thanh Tùng"],
      duoc_su: ["CD-02", "Hà lão"],
      tho_ren: ["CD-03", "Thiết Ngưu"],
      lai_buon: ["CD-04", "Mạc Thông"],
      tran_uy: ["CD-05", "Lôi Báo"],
      tram_truong: ["CD-06", "Tống Vân Hạc"],
      lai_buon_suong: ["CD-07", "Phó Quang"],
      tho_ren_suong: ["CD-08", "Hồ Thiết"],
      tram_truong_han: ["CD-09", "Thôi Tuyết Phong"],
      lai_buon_han: ["CD-10", "Kỳ Thiên Lộc"],
      tho_ren_han: ["CD-11", "Lô Băng Thiết"],
      thu_mon: ["CD-12", "Huyền Cơ"],
      lao_dan: ["CD-13", "Mộc Diên"],
      lao_phu: ["CD-14", "Tô Linh Ấn"],
      tho_ren_tuyet_dao: ["CD-15", "Đồng Lão Thiết"],
      quan_uy_tuyet_dao: ["CD-16", "Ngô Cự"],
      lai_buon_tuyet_dao: ["CD-17", "Chu Bách Lượng"],
      do_thap_tam_nuong: ["CD-18", "Đỗ Thập Tam Nương"],
      doan_moc_thu: ["CD-19", "Đoan Mộc Thu"],
      lac_thanh_son: ["CD-20", "Lạc Thanh Sơn"],
      do_uy_uy_van: ["CD-21", "Lỗ Trọng"],
      dam_ba: ["CD-22", "Đàm bà"],
      co_tan: ["CD-23", "Cố Tẫn"],
      dao_co_do_tin: ["CD-24", "Thanh Tố"],
      phong_chu: ["CD-25", "Tạ Hoài Chu"],
      tho_ren_uy_van: ["CD-26", "Mặc Lão Thiết"],
      tho_ren_ben_vong_xuyen: ["CD-27", "Hải Lão Thiết"],
    };
    expect(Object.keys(NPC_PORTRAITS)).toEqual(Object.keys(bang));
    const maCua = new Map(
      (NPC_PORTRAIT_BATCH.items as Array<{ npcId: string; ma: string }>).map((i) => [
        i.npcId,
        i.ma,
      ]),
    );
    for (const [id, [ma, ten]] of Object.entries(bang)) {
      expect(maCua.get(id), id).toBe(ma);
      expect(NPC_BY_ID[id].name, id).toBe(ten);
      expect(npcPortraitTarget(id)).toEqual({ packId: "art:npc", file: `art-npc/npc_${id}.webp` });
    }
  });

  it("CSS: 64 px mặc định (điện thoại), 96 px ở màn máy tính, có nền sau ảnh nền trong", () => {
    const css = read("client/src/style.css");
    const goc = /\.dlg-head\s*>\s*\.dlg-npc-art\s*\{([^}]*)\}/.exec(css)![1];
    expect(goc).toMatch(/width:\s*64px/);
    expect(goc).toMatch(/background:/);
    expect(css).toMatch(
      /@media \(min-width: 900px\) and \(min-height: 600px\) \{\s*\.dlg-head > \.dlg-npc-art \{\s*width: 96px;\s*height: 96px;/,
    );
  });
});

describe("NpcPortraitSlot: cùng NPC không chớp, đổi NPC dọn yêu cầu cũ", () => {
  function fakeImg() {
    const log: string[] = [];
    let src = "";
    const img: CardImg & { log: string[]; readonly srcNow: string } = {
      log,
      hidden: false,
      onload: null,
      onerror: null,
      removeAttribute(name: string) {
        log.push(`remove:${name}`);
        src = "";
      },
      get src() {
        return src;
      },
      set src(v: string) {
        log.push(`src:${v}`);
        src = v;
      },
      get srcNow() {
        return src;
      },
    };
    return img;
  }
  const ctl = {
    ensure: async () => "cached",
    state: () => "ready",
    onReady: () => () => undefined,
    onRelease: () => () => undefined,
    release: () => undefined,
    releaseKind: () => undefined,
    prefetch: () => undefined,
    fileUrl: (_id: string, p: string) => `/packs/${p}?v=aaaaaaaaaaaa`,
    startMapWait: () => undefined,
    takeMapWait: async () => "cached",
    prefetchNeighbors: () => undefined,
  } as unknown as PackController;

  it("có chân dung: ẩn tới khi giải mã xong; gọi show lại cùng NPC KHÔNG đặt lại ảnh (ảnh đang hiện vẫn hiện)", async () => {
    setNpcPortraitOverride("duoc_su", "npc_duoc_su.webp");
    const img = fakeImg();
    const slot = new NpcPortraitSlot(img, ctl);
    slot.show("duoc_su");
    expect(img.hidden).toBe(true);
    await tick();
    expect(img.srcNow).toBe("/packs/art-npc/npc_duoc_su.webp?v=aaaaaaaaaaaa");
    img.onload?.(new Event("load"));
    expect(img.hidden).toBe(false);
    const before = [...img.log];
    slot.show("duoc_su"); // hộp thoại vẽ lại (đổi lời / lựa chọn)
    await tick();
    expect(img.log).toEqual(before); // không remove / src lại
    expect(img.hidden).toBe(false);
  });

  it("đổi sang NPC KHÔNG có chân dung: ảnh ẩn NGAY và bỏ src; đổi qua lại thì hiện lại", async () => {
    setNpcPortraitOverride("duoc_su", "npc_duoc_su.webp");
    const img = fakeImg();
    const slot = new NpcPortraitSlot(img, ctl);
    slot.show("duoc_su");
    await tick();
    img.onload?.(new Event("load"));
    slot.show("cao_thi"); // không có chân dung
    expect(img.hidden).toBe(true);
    expect(img.srcNow).toBe("");
    slot.show("duoc_su");
    await tick();
    expect(img.srcNow).toContain("npc_duoc_su.webp");
  });

  it("clear (đóng hộp thoại): ẩn, bỏ src; mở lại thì tải lại", async () => {
    setNpcPortraitOverride("duoc_su", "npc_duoc_su.webp");
    const img = fakeImg();
    const slot = new NpcPortraitSlot(img, ctl);
    slot.show("duoc_su");
    await tick();
    img.onload?.(new Event("load"));
    slot.clear();
    expect(img.hidden).toBe(true);
    expect(img.srcNow).toBe("");
    slot.show("duoc_su");
    await tick();
    expect(img.srcNow).toContain("npc_duoc_su.webp");
  });

  it("clear NGAY (trước khi gói kịp xong): ảnh về muộn cũng không hiện", async () => {
    setNpcPortraitOverride("duoc_su", "npc_duoc_su.webp");
    const img = fakeImg();
    const slot = new NpcPortraitSlot(img, ctl);
    slot.show("duoc_su");
    slot.clear();
    await tick(10);
    expect(img.srcNow).toBe("");
    expect(img.hidden).toBe(true);
  });
});

describe("canh nối mã: hộp thoại dùng chân dung", () => {
  it("ui.ts: onDialog gọi dlgPortrait.show(m.npcId), closeDialog gọi dlgPortrait?.clear()", () => {
    const ui = read("client/src/ui.ts");
    expect(ui).toMatch(/dlgPortrait\.show\(m\.npcId\)/);
    expect(ui).toMatch(/dlgPortrait\?\.clear\(\)/);
    // dọn TRƯỚC khi ẩn hộp thoại (cùng hàm closeDialog)
    const close = ui.slice(ui.indexOf("  closeDialog() {"), ui.indexOf("  closeAllModals()"));
    expect(close).toMatch(/dlgPortrait\?\.clear\(\)/);
  });

  it("HTML: ảnh là ảnh trang trí, ẩn sẵn, nằm TRƯỚC tên NPC; CSS: [hidden] thắng display, không bắt chuột", () => {
    const html = read("client/index.html");
    const m = /<img\s[^>]*id="dlg-npc-art"[^>]*>/.exec(html);
    expect(m).not.toBeNull();
    expect(m![0]).toMatch(/\salt=""/);
    expect(m![0]).toMatch(/aria-hidden="true"/);
    expect(m![0]).toMatch(/\shidden(\s|\/|>)/);
    expect(html.indexOf('id="dlg-npc-art"')).toBeLessThan(html.indexOf('id="dlg-npc-name"'));
    const css = read("client/src/style.css");
    expect(css).toMatch(/\.dlg-npc-art\[hidden\]\s*\{\s*display:\s*none;?\s*\}/);
    expect(/\.dlg-head\s*>\s*\.dlg-npc-art\s*\{([^}]*)\}/.exec(css)![1]).toMatch(
      /pointer-events:\s*none/,
    );
  });

  it("`__npcPortraitOverride` chỉ gắn trong khối DEV / ?debug", () => {
    const main = read("client/src/main.ts");
    const i = main.indexOf("window as any).__npcPortraitOverride");
    expect(i).toBeGreaterThan(0);
    expect(main.slice(Math.max(0, i - 1100), i)).toMatch(
      /import\.meta\.env\.DEV[^]*has\("debug"\)/,
    );
  });
});

describe("chân dung Xianxia CC0 (NPC-01 / 02 / 03 / 05 / 06 / 07 / 08 phương án A, 1/12)", () => {
  const packDir = path.join(root, "client/public/packs", XIANXIA_PORTRAIT_DIR);
  const credits = fs.readFileSync(path.join(root, "CREDITS.md"), "utf8");
  const sha = (f: string) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");

  it("đúng bảy NPC của bảng duyệt, mỗi id là NPC có thật; Mạc Thông và Phó Quang dùng chung ảnh lái buôn", () => {
    expect(Object.keys(NPC_PORTRAITS_XIANXIA).sort()).toEqual(
      [
        "duoc_su",
        "lai_buon",
        "lai_buon_suong",
        "tho_ren",
        "tram_truong",
        "tran_uy",
        "truong_tran",
      ].sort(),
    );
    for (const id of Object.keys(NPC_PORTRAITS_XIANXIA)) expect(NPC_BY_ID[id], id).toBeDefined();
    expect(NPC_PORTRAITS_XIANXIA.lai_buon).toBe(NPC_PORTRAITS_XIANXIA.lai_buon_suong);
    // tên NPC theo bảng duyệt (đổi tên NPC ở shared/ thì phải xem lại ảnh)
    expect(NPC_BY_ID.truong_tran.name).toBe("Lâm Thanh Tùng");
    expect(NPC_BY_ID.duoc_su.name).toBe("Hà lão");
    expect(NPC_BY_ID.tho_ren.name).toBe("Thiết Ngưu");
    expect(NPC_BY_ID.lai_buon.name).toBe("Mạc Thông");
    expect(NPC_BY_ID.tran_uy.name).toBe("Lôi Báo");
    expect(NPC_BY_ID.tram_truong.name).toBe("Tống Vân Hạc");
    expect(NPC_BY_ID.lai_buon_suong.name).toBe("Phó Quang");
  });

  it("GHIM literal bảng NPC -> ảnh (nit A ở #1790): đổi một NPC sang ảnh của vai khác phải đỏ ở đây, không lọt vì ảnh nào cũng 'có thật'", () => {
    // Các ca khác chỉ kiểm "tệp có thật + PNG vuông 128": đổi tran_uy sang general.png vẫn xanh. Bảng dưới là quyết định ĐÃ DUYỆT (DUYET_DO_HOA.json 1/12):
    // đổi ảnh của NPC nào thì sửa MỘT dòng ở đây CÙNG LÚC với `NPC_PORTRAITS_XIANXIA` và ghi lý do ở PR.
    expect({ ...NPC_PORTRAITS_XIANXIA }).toEqual({
      truong_tran: "elder.png", // NPC-01 Lâm Thanh Tùng: Trưởng trấn
      duoc_su: "herbalist.png", // NPC-02 Hà lão (Lão dược sư): ảnh là BÀ lão trong khi lời thoại xưng NAM (đã ghi questions.md, chờ người dùng)
      tho_ren: "blacksmith.png", // NPC-03 Thiết Ngưu: Thợ rèn
      lai_buon: "peddler.png", // NPC-05 Mạc Thông: Lái buôn Thanh Lộ
      tran_uy: "constable.png", // NPC-06 Lôi Báo: Trạm úy Thanh Lộ (KHÔNG phải general.png: đó là của Trạm trưởng Vọng Sương)
      tram_truong: "general.png", // NPC-07 Tống Vân Hạc: Trạm trưởng Vọng Sương
      lai_buon_suong: "peddler.png", // NPC-08 Phó Quang: Lái buôn Vọng Sương, dùng chung ảnh với Mạc Thông
    });
  });

  it("NPC có ảnh => gói atlas:chan_dung_xianxia + tệp dưới atlas-chan_dung_xianxia/; NPC khác (kể cả bảng cáo thị NPC-04 GIỮ) => null", () => {
    expect(npcPortraitTarget("truong_tran", {})).toEqual({
      packId: "atlas:chan_dung_xianxia",
      file: "atlas-chan_dung_xianxia/elder.png",
    });
    expect(npcPortraitTarget("lai_buon_suong", {})?.file).toBe(
      "atlas-chan_dung_xianxia/peddler.png",
    );
    expect(npcPortraitTarget("cao_thi", {})).toBeNull();
    for (const k of ["constructor", "__proto__", "toString"])
      expect(npcPortraitTarget(k, {}), k).toBeNull();
  });

  it("ảnh AI của nhóm (NPC_PORTRAITS) và ghi đè thắng chân dung Xianxia", () => {
    expect(npcPortraitTarget("truong_tran", { truong_tran: "npc_truong_tran.webp" })).toEqual({
      packId: "art:npc",
      file: "art-npc/npc_truong_tran.webp",
    });
    setNpcPortraitOverride("truong_tran", "thu.webp");
    expect(npcPortraitTarget("truong_tran", {})?.file).toBe("art-npc/thu.webp");
    setNpcPortraitOverride("truong_tran", null);
    expect(npcPortraitTarget("truong_tran", {})?.packId).toBe("atlas:chan_dung_xianxia");
  });

  it("mọi tệp có thật, PNG vuông 128, không khối văn bản / siêu dữ liệu, có trong manifest và có dòng CREDITS với SHA-256 thật", () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(root, "client/public/packs/manifest.json"), "utf8"),
    ) as { packs: Array<{ id: string; kind: string; files: Array<{ path: string }> }> };
    const pack = manifest.packs.find((p) => p.id === "atlas:chan_dung_xianxia");
    expect(pack?.kind).toBe("atlas"); // KHÔNG phải `art` (đó là ảnh AI của nhóm)
    for (const file of new Set(Object.values(NPC_PORTRAITS_XIANXIA))) {
      const f = path.join(packDir, file);
      expect(fs.existsSync(f), file).toBe(true);
      const buf = fs.readFileSync(f);
      expect(buf.readUInt32BE(16), `${file} rộng`).toBe(128);
      expect(buf.readUInt32BE(20), `${file} cao`).toBe(128);
      const chunks: string[] = [];
      for (let o = 8; o < buf.length; o += 12 + buf.readUInt32BE(o))
        chunks.push(buf.subarray(o + 4, o + 8).toString("latin1"));
      for (const bad of ["tEXt", "iTXt", "zTXt", "eXIf"])
        expect(chunks, `${file} có khối ${bad}`).not.toContain(bad);
      expect(
        pack?.files.map((x) => x.path),
        "chạy `node client/scripts/build-packs.mjs`",
      ).toContain(`${XIANXIA_PORTRAIT_DIR}/${file}`);
      const line = credits
        .split("\n")
        .find((l) => l.includes(`client/public/packs/${XIANXIA_PORTRAIT_DIR}/${file}`));
      expect(line, `thiếu dòng CREDITS cho ${file}`).toBeDefined();
      expect(line, `SHA-256 của ${file} lệch`).toContain(sha(f));
    }
  });
});
