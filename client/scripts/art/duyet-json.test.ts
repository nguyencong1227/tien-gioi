// Danh mục trang duyệt đồ hoạ (`docs/art/huong-moi/duyet.json`) và bảng mã ổn định (`ma-co-dinh.json`): người dùng tick THEO MÃ nên mã đã giao không bao giờ đổi nghĩa;
// từ QUYET_DINH_M3 mục 95 danh mục chỉ có hình HIỆN TẠI, không còn phương án gói ngoài nào.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ITEMS, LEARNABLE_SKILLS, MONSTERS, NPCS } from "../../../shared/src/index";
import { type DuyetJson, type MaTable, dongDuyet, themTheTrum } from "./them-the-trum";

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const read = (f: string) => fs.readFileSync(path.join(repo, f), "utf8");
const maTable = () => JSON.parse(read("docs/art/huong-moi/ma-co-dinh.json")) as MaTable;
const RAW = read("docs/art/huong-moi/duyet.json");
const data = JSON.parse(RAW) as DuyetJson;
const items = data.nhom.flatMap((g) => g.ma.map((m) => ({ g, m })));

const DONG_BANG = { vp: 128, hu: 59, t: 4, q: 12, n: 15 };
/** Trùm của tờ 23/11 (T-01..T-04, #1446): đúng thứ tự `MONSTERS` lúc đó; Thanh Xà (#1445) và mọi trùm sau nhận số Ở CUỐI. */
const DONG_BANG_T = { mang: 1, hac_giao: 2, thien_han_vuong: 3, yeu_vuong: 4 };
/**
 * Quái thường của tờ 23/11 (Q-01..Q-12, nhóm 12, A và B chốt đóng băng 28/11): đúng thứ tự quái thường trong `MONSTERS` lúc đó (commit dd32ff1b);
 * sáu sói Hóa Thần của Lang Hoang (D1 #1466) chèn TRƯỚC Rắn Con từng làm Q-11 / Q-12 nhích thành Q-17 / Q-18, nay quái mới nhận số Ở CUỐI.
 */
const DONG_BANG_Q = {
  tho: 1,
  lang: 2,
  ho: 3,
  suong_ho: 4,
  thach_quy: 5,
  doc_thiem: 6,
  han_lang: 7,
  phong_nha: 8,
  cot_tuong: 9,
  doc_tuoc: 10,
  ran_con: 11,
  phan_than_yeu_vuong: 12,
};
/**
 * NPC của tờ 23/11 (NPC-01..NPC-15, nhóm 11, A đóng băng 28/11 cùng đợt với Q): đúng thứ tự trong `NPCS` lúc đó (commit dd32ff1b); thợ rèn Tuyết Đao (D1 #1466 lát A2) chèn TRƯỚC thủ môn bí cảnh
 * làm NPC-13..15 (Huyền Cơ, Mộc Diên, Tô Linh Ấn) nhích, nay NPC mới nhận số Ở CUỐI.
 */
const DONG_BANG_N = {
  truong_tran: 1,
  duoc_su: 2,
  tho_ren: 3,
  cao_thi: 4,
  lai_buon: 5,
  tran_uy: 6,
  tram_truong: 7,
  lai_buon_suong: 8,
  tho_ren_suong: 9,
  tram_truong_han: 10,
  lai_buon_han: 11,
  tho_ren_han: 12,
  thu_mon: 13,
  lao_dan: 14,
  lao_phu: 15,
};
/** sha256 của các dòng `vp:<id>=<số>` rồi `hu:<id>=<số>` (số tăng dần) của phần ĐÃ ĐÓNG BĂNG; sửa một mã đã giao người dùng là đỏ. */
const DONG_BANG_SHA256 = "ac64cbf5272abeeb19a3e75e2a0fd9620a3a2d91a860047b518044b86421a83c";

describe("mã ỔN ĐỊNH của trang duyệt (ma-co-dinh.json)", () => {
  it("phần ĐÃ ĐÓNG BĂNG (tờ 23/11 dd32ff1b: NPC-01..15, Q-01..12, T-01..04, VP-001..128, HU-01..59) giữ nguyên từng id -> số", () => {
    const t = maTable();
    expect(t.dong_bang).toMatchObject({
      commit: "dd32ff1b",
      vp_toi_da: DONG_BANG.vp,
      hu_toi_da: DONG_BANG.hu,
      t_toi_da: DONG_BANG.t,
      q_toi_da: DONG_BANG.q,
      n_toi_da: DONG_BANG.n,
    });
    // trùm: phần <= t_toi_da đúng bốn trùm người dùng đã nhận (Xích Mãng, Hắc Giao, Thiên Hàn Vương, Linh Hư Yêu Vương), từng số
    expect(
      Object.fromEntries(Object.entries(t.t).filter(([, n]) => n <= DONG_BANG.t)),
      "T-01..04 của tờ 23/11",
    ).toEqual(DONG_BANG_T);
    // quái thường: phần <= q_toi_da đúng 12 quái của tờ 23/11, từng số (sáu sói Hóa Thần và mọi quái sau nhận số Ở CUỐI, không chèn giữa)
    expect(
      Object.fromEntries(Object.entries(t.q).filter(([, n]) => n <= DONG_BANG.q)),
      "Q-01..12 của tờ 23/11",
    ).toEqual(DONG_BANG_Q);
    // NPC: phần <= n_toi_da đúng 15 NPC của tờ 23/11, từng số (thợ rèn Tuyết Đao và mọi NPC sau nhận số Ở CUỐI, không chèn giữa)
    expect(
      Object.fromEntries(Object.entries(t.n).filter(([, n]) => n <= DONG_BANG.n)),
      "NPC-01..15 của tờ 23/11",
    ).toEqual(DONG_BANG_N);
    const frozen = (kind: "vp" | "hu", max: number) =>
      Object.entries(t[kind])
        .filter(([, n]) => n <= max)
        .sort((a, b) => a[1] - b[1])
        .map(([id, n]) => `${kind}:${id}=${n}`);
    const lines = [...frozen("vp", DONG_BANG.vp), ...frozen("hu", DONG_BANG.hu)];
    expect(lines).toHaveLength(DONG_BANG.vp + DONG_BANG.hu);
    expect(createHash("sha256").update(lines.join("\n")).digest("hex")).toBe(DONG_BANG_SHA256);
  });

  it("bảng hợp lệ: số liên tục 1..K, không trùng số / id; mọi id còn khớp vật phẩm / chiêu / trùm (id không còn khớp phải khai trong mo_coi)", () => {
    const t = maTable();
    const itemIds = new Set(ITEMS.map((i) => i.id));
    const skillIds = new Set(LEARNABLE_SKILLS.map((k) => k.id));
    const bossIds = new Set(MONSTERS.filter((m) => m.boss).map((m) => m.id));
    const quaiIds = new Set(MONSTERS.filter((m) => !m.boss).map((m) => m.id));
    const npcIds = new Set(NPCS.map((n) => n.id));
    for (const [kind, known] of [
      ["vp", itemIds],
      ["hu", skillIds],
      ["t", bossIds],
      ["q", quaiIds],
      ["n", npcIds],
    ] as const) {
      const nums = Object.values(t[kind]).sort((a, b) => a - b);
      expect(nums, `${kind}: số liên tục từ 1`).toEqual(nums.map((_, i) => i + 1));
      const orphan = Object.keys(t[kind]).filter((id) => !known.has(id));
      for (const id of orphan)
        expect(
          t.mo_coi[`${kind}:${id}`],
          `${kind}:${id} không còn khớp: khai trong mo_coi (số không dùng lại)`,
        ).toBeTruthy();
    }
  });

  // Người dùng tick THEO MÃ, nên mã đã có thẻ / bản tự làm mà chưa ghi bảng thì lần dựng lại trang duyệt sẽ cấp mã đó cho đối tượng KHÁC (24/12: đo được 13 mã NPC-16..28 và 93 mã VP-172..264 lệch).
  it("mã ĐÃ GIAO không đổi chủ: mọi thẻ NPC / Q / T / VP / HU của duyet.json và mọi bản tự làm trong manifest có dòng trong bảng, đúng đối tượng (riêng trùm mới chưa ghi bảng thì số phải ở CUỐI)", () => {
    const t = maTable();
    const nameOf = {
      NPC: ["n", new Map(NPCS.map((n) => [n.id, `${n.name} — ${n.title}`]))],
      Q: ["q", new Map(MONSTERS.filter((m) => !m.boss).map((m) => [m.id, m.name]))],
      T: ["t", new Map(MONSTERS.filter((m) => m.boss).map((m) => [m.id, m.name]))],
      VP: ["vp", new Map(ITEMS.map((i) => [i.id, i.name]))],
      HU: ["hu", new Map(LEARNABLE_SKILLS.map((k) => [k.id, k.name]))],
    } as const;
    const doc = (f: string) => JSON.parse(read(f)) as unknown;
    const the = data.nhom.flatMap((g) =>
      g.ma.map((m) => [m.ma, m.doi_tuong, "duyet.json"] as const),
    );
    const tuLam = Object.entries(
      (doc("docs/art/tu-lam/manifest.json") as { ma: Record<string, { doi_tuong?: string }> }).ma,
    ).map(([ma, m]) => [ma, m.doi_tuong, "manifest"] as const);
    const errs: string[] = [];
    const seen = { NPC: 0, Q: 0, T: 0, VP: 0, HU: 0 };
    for (const [ma, ten, tu] of [...the, ...tuLam]) {
      const m = /^(NPC|Q|T|VP|HU)-(\d+)$/.exec(ma);
      if (!m) continue; // NV, UI, NEN, FX...: không cấp số theo bảng
      const kieu = m[1] as keyof typeof nameOf;
      const [kind, names] = nameOf[kieu];
      seen[kieu]++;
      const id = Object.keys(t[kind]).find((k) => t[kind][k] === Number(m[2]));
      if (id === undefined) {
        const cuoi = Number(m[2]) > Math.max(...Object.values(t[kind]));
        if (!(kieu === "T" && tu === "duyet.json" && cuoi))
          errs.push(`${ma} (${tu}): chưa ghi vào ma-co-dinh.json`);
        continue;
      }
      if (ten === undefined || t.mo_coi[`${kind}:${id}`]) continue;
      const dung = names.get(id);
      // manifest ghi tên không kèm chức danh; thẻ HU kèm "(hệ, hình)"
      const khop =
        kieu === "HU" ? ten.startsWith(`${dung} (`) : ten === dung || ten === dung?.split(" — ")[0];
      if (!khop) errs.push(`${ma} (${tu}): bảng nói ${id} (${dung}), thẻ ghi ${ten}`);
    }
    expect(errs).toEqual([]);
    for (const [kieu, n] of Object.entries(seen))
      expect(n, `${kieu}: có thẻ để kiểm`).toBeGreaterThan(15);
  });
});

describe("duyet.json: danh mục trang duyệt", () => {
  const KIEU: Record<string, string> = {
    "10": "NV",
    "11": "NPC",
    "12": "Q",
    "13": "T",
    "14": "VP",
    "15": "HU",
    "16": "UI",
    "17": "NEN",
  };

  it("hợp lệ: phiên bản 1, đủ 8 nhóm 10..17 đúng kiểu, mã duy nhất mang đúng tiền tố của kiểu nhóm, đúng dạng bản ghi (mỗi mã một dòng)", () => {
    expect(data.phien_ban).toBe(1);
    expect([...new Set(data.nhom.map((g) => g.id))]).toEqual(Object.keys(KIEU));
    for (const g of data.nhom) expect(g.kieu, `nhóm ${g.id}`).toBe(KIEU[g.id]);
    const codes = items.map(({ m }) => m.ma);
    expect(new Set(codes).size, "mã trùng").toBe(codes.length);
    for (const { g, m } of items) {
      expect(m.ma, `mã ${m.ma} ở nhóm ${g.id}`).toMatch(new RegExp(`^${g.kieu}-\\d+$`));
      expect(m.doi_tuong.length, `${m.ma}: thiếu mô tả đối tượng`).toBeGreaterThan(2);
    }
    expect(codes.length).toBeGreaterThanOrEqual(300);
    expect(dongDuyet(data)).toBe(RAW);
  });

  it("mục 95: mỗi mã CHỈ có hình hiện tại, không phương án, không tên gói ngoài, không đường dẫn ngoài repo", () => {
    for (const { m } of items) {
      expect(Object.keys(m), m.ma).toEqual(["ma", "doi_tuong", "moi", "hien_tai"]);
      expect(m.hien_tai.nguon, m.ma).toBe("cur");
      expect(m.hien_tai.rieng, m.ma).toBe(false);
      // thân nữ đang chạy trong game vẫn dựng từ gói CC0 nên thẻ NV-02 phải ghi nguồn
      if (m.ma !== "NV-02")
        expect(JSON.stringify(m), m.ma).not.toMatch(
          /ninja|xianxia|wuxia|sunnyside|cainos|hoantdz|battleback/i,
        );
    }
    expect(RAW).not.toContain("/mnt/data");
  });

  it("hình hiện tại: `hien-tai/<mã>.png` có thật; mã không hình thì anh null; thư mục không có tệp thừa", () => {
    const co = new Set<string>();
    for (const { m } of items) {
      const o = m.hien_tai;
      if (!o.co_hinh) {
        expect(o.anh, m.ma).toBeNull();
        continue;
      }
      expect(o.anh, m.ma).toBe(`hien-tai/${m.ma}.png`);
      expect(o.co_goc?.length, m.ma).toBe(2);
      co.add(`${m.ma}.png`);
    }
    expect(fs.readdirSync(path.join(repo, "docs/art/huong-moi/hien-tai")).sort()).toEqual(
      [...co].sort(),
    );
  });

  it("mỗi TRÙM của game có ĐÚNG MỘT thẻ T-nn (#2099 từng thêm hai trùm mà quên thẻ)", () => {
    const bosses = MONSTERS.filter((m) => m.boss).map((m) => m.name);
    const cards = items.filter(({ g }) => g.kieu === "T").map(({ m }) => m);
    const cardNames = cards.map((m) => m.doi_tuong);
    const fix = "chạy `npx tsx client/scripts/art/them-the-trum.ts` (thêm thẻ + cấp số ở cuối)";
    expect(
      bosses.filter((n) => !cardNames.includes(n)),
      `trùm CHƯA có thẻ T-nn. ${fix}`,
    ).toEqual([]);
    expect(
      cardNames.filter((n) => !bosses.includes(n)),
      "thẻ T-nn không còn trùm tương ứng (đổi tên / xoá trùm?)",
    ).toEqual([]);
    expect(new Set(cardNames).size, "thẻ T-nn trùng tên trùm").toBe(cardNames.length);
    // số mã liên tục từ T-01 (không lỗ): mã cấp theo thứ tự trùm trong `MONSTERS`, hàng mới nối ở CUỐI
    expect(cards.map((m) => m.ma)).toEqual(
      cards.map((_, i) => `T-${String(i + 1).padStart(2, "0")}`),
    );
  });

  it("NV-02 (nữ): hình HIỆN TẠI có thật (game ĐANG chạy thân nữ Xianxia `me-nu`), ghi NHÌN NGANG + xuống = phải / lên = trái; hai khung nguồn có trong gói atlas:than_xianxia; NV-01 ghi chibi nam là bản đang chạy (thư A 05/12)", () => {
    const cur = items.find(({ m }) => m.ma === "NV-02")!.m.hien_tai;
    expect(
      cur.co_hinh,
      "thẻ NV-02 không được ghi 'chưa có nhân vật nữ' khi game đã chạy thân nữ",
    ).toBe(true);
    expect(cur.anh).toBe("hien-tai/NV-02.png");
    expect(cur.so_khung).toBe(2);
    expect(cur.co_goc).toEqual([32, 52]);
    expect(cur.goc_nhin).toMatch(/NGANG/);
    expect(cur.chu_thich).toMatch(/xuống = khung phải, lên = khung trái/);
    expect(cur.giay_phep).toMatch(/^CC0/);
    const atlas = JSON.parse(
      fs.readFileSync(path.join(repo, "client/public/packs/atlas-than_xianxia/atlas.json"), "utf8"),
    ) as { frames: Record<string, { frame: { w: number; h: number } }> };
    for (const f of ["me-nu-idle-right-0", "me-nu-idle-left-0"]) {
      expect(atlas.frames[f], `thiếu khung ${f} trong gói`).toBeTruthy();
      expect([atlas.frames[f].frame.w, atlas.frames[f].frame.h]).toEqual(cur.co_goc);
    }
    const nam = items.find(({ m }) => m.ma === "NV-01")!.m.hien_tai;
    expect(nam.chu_thich).toMatch(/chibi, ĐANG chạy/);
  });
});

describe("them-the-trum.ts: thêm thẻ cho trùm mới", () => {
  const boss = (id: string, name: string) => ({ id, name, boss: true });
  const cu = MONSTERS.filter((m) => m.boss).map((m) => boss(m.id, m.name));

  it("không có trùm mới thì không đổi gì", () => {
    const r = themTheTrum(data, maTable(), cu);
    expect(r.them).toEqual([]);
    expect(dongDuyet(r.duyet)).toBe(RAW);
  });

  it("trùm mới chèn lên ĐẦU danh sách vẫn nhận số ở CUỐI; số cũ giữ nguyên; bản gốc không bị sửa", () => {
    const t = maTable();
    const max = Math.max(...Object.values(t.t));
    const r = themTheTrum(data, t, [boss("trum_x", "Trùm X"), ...cu, boss("trum_y", "Trùm Y")]);
    expect(r.them).toEqual([`T-${max + 1}`, `T-${max + 2}`]);
    expect(r.bang.t).toEqual({ ...t.t, trum_x: max + 1, trum_y: max + 2 });
    const the = r.duyet.nhom.find((g) => g.kieu === "T")!.ma;
    expect(the.slice(0, -2)).toEqual(data.nhom.find((g) => g.kieu === "T")!.ma);
    expect(the.slice(-2).map((m) => [m.ma, m.doi_tuong, m.moi, m.hien_tai.co_hinh])).toEqual([
      [`T-${max + 1}`, "Trùm X", true, false],
      [`T-${max + 2}`, "Trùm Y", true, false],
    ]);
    expect(dongDuyet(data)).toBe(RAW);
  });
});
