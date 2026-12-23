// Bảng duyệt đồ hoạ từng phần (`dung-bang-duyet.py`, QUYET_DINH_M3 mục 67.2 / 69, issue #1330). Điều QUAN TRỌNG nhất là ranh giới GIẤY PHÉP: tờ ảnh CÔNG KHAI (vào repo) KHÔNG được chứa
// hình của gói cấm phân phối lại (Wuxia RTS, Sunnyside, Cainos). Phần đọc mã chạy ở mọi máy; phần dựng thật cần Pillow + các gói ở /mnt/data (máy chủ chung có, CI không): thiếu thì bỏ qua.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ITEMS, LEARNABLE_SKILLS, MONSTERS, NPCS, RARITY_NAMES } from "../../../shared/src/index";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(here, "dung-bang-duyet.py");
const code = fs.readFileSync(SCRIPT, "utf8");
const hasPillow =
  spawnSync("python3", ["-I", "-c", "import PIL"], { encoding: "utf8" }).status === 0;
const SOURCES = [
  "/mnt/data/assets-src/ninja-adventure/content/character",
  "/mnt/data/assets-work/b-duyet/xianxia/Xianxia_Pixel_Pack/characters",
  "/mnt/data/assets-private/work/wuxia-rts/Wuxia_RTS_Pixel_Lite_v1.0/01_Characters",
  "/mnt/data/assets-private/work/sunnyside/Sunnyside_World_ASSET_PACK_V2.1/Sunnyside_World_Assets/Characters",
  // hai gói HOANTDZ (nhóm 14 ô C icon, nhóm 17 nền): đúng hai tệp chỉ mục mà `Loaders` mở (`HICON` / `BB` ở dung-bang-duyet.py); thiếu thì dựng thật phải BỎ QUA, không đỏ giả
  "/mnt/data/assets-private/work/hoantdz-icons/Wuxia_Pixel_Icons_Mega_FREE_Sample_v1.0.0/_Index/sample_icons.csv",
  "/mnt/data/assets-private/work/hoantdz-battlebacks/Wuxia_Xianxia_Pixel_Battlebacks_100_v1.0.0/_Index/all_battlebacks.csv",
];
const can = hasPillow && SOURCES.every((p) => fs.existsSync(p));

describe("dung-bang-duyet.py: ranh giới giấy phép (đọc mã, chạy mọi máy)", () => {
  /** Dòng của bảng SRC cho một nguồn. */
  const srcRow = (key: string) => {
    const m = new RegExp(`"${key}": \\(([^\\n]*)\\),\\n`).exec(code);
    expect(m, `thiếu nguồn ${key}`).toBeTruthy();
    return m![1];
  };

  it("bốn gói cấm phân phối lại (Wuxia, Sunnyside, HOANTDZ icon, HOANTDZ nền) được đánh dấu RIÊNG (True); hiện tại + Ninja + Xianxia là công khai (False)", () => {
    for (const k of ["wuxia", "sunny", "hicon", "bb"]) expect(srcRow(k), k).toMatch(/, True, /);
    for (const k of ["cur", "ninja", "xian"]) expect(srcRow(k), k).toMatch(/, False, /);
  });

  it("gói CC0 ghi đúng giấy phép CC0; gói riêng ghi 'cấm'", () => {
    expect(srcRow("ninja")).toContain('"CC0"');
    expect(srcRow("xian")).toContain('"CC0"');
    for (const k of ["wuxia", "sunny", "hicon", "bb"]) expect(srcRow(k), k).toContain("cấm");
  });

  it("tờ công khai thay MỌI ô của gói riêng bằng khung trống (điều kiện `public and private`)", () => {
    expect(code).toMatch(/if not c\.frames or \(public and private\):/);
  });

  it("tờ đầy đủ chỉ ghi vào thư mục riêng, mặc định ngoài repo", () => {
    expect(code).toContain('default="/mnt/data/assets-private/preview"');
    expect(code).toContain('f"{code_group}-day-du.png"');
  });
});

describe("dung-bang-duyet.py: nhóm 14 (vật phẩm), phần đọc tài liệu (chạy mọi máy)", () => {
  const repo = path.join(here, "..", "..", "..");

  it("DUYET_TUNG_PHAN.md có khối nhóm 14 với ĐỦ mã VP-001..VP-<số vật phẩm> liên tục, mỗi mã đúng một hàng, và các tờ công khai có thật", () => {
    const doc = fs.readFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), "utf8");
    const blk = /<!-- NHOM 14 -->([\s\S]*?)<!-- \/NHOM 14 -->/.exec(doc);
    expect(blk, "thiếu khối NHOM 14").toBeTruthy();
    const codes = [...blk![1].matchAll(/^\| (VP-\d{3}) \|/gm)].map((m) => m[1]);
    // Mã VP lấy từ bảng ỔN ĐỊNH (ma-co-dinh.json) chứ KHÔNG còn là VP-001.. theo thứ tự ITEMS: tờ có thể THIẾU vật phẩm mới thêm sau lần dựng lại cuối (PR nội dung không dựng
    // lại tờ), nhưng mỗi mã đúng MỘT hàng, các mã liên tục 001..K, và K không vượt số vật phẩm.
    expect(new Set(codes).size, "mã VP lặp").toBe(codes.length);
    expect(codes.length).toBeGreaterThanOrEqual(128);
    expect(codes.length).toBeLessThanOrEqual(ITEMS.length);
    expect([...codes].sort()).toEqual(codes.map((_, i) => `VP-${String(i + 1).padStart(3, "0")}`));
    const sheets = [...blk![1].matchAll(/`(14-vat-pham-[a-z-]+\d?)\.png`/g)].map((m) => m[1]);
    expect(new Set(sheets).size).toBeGreaterThanOrEqual(4);
    for (const f of new Set(sheets))
      expect(fs.statSync(path.join(repo, `docs/art/huong-moi/${f}.png`)).size, f).toBeGreaterThan(
        5_000,
      );
  });

  it("nhóm 14: phương án A / B CHỈ nguồn công khai (xian / ninja); gói riêng chỉ xuất hiện ở ô C (hicon), không wuxia / sunny / bb", () => {
    const body = code.slice(code.indexOf("def vp_row("), code.indexOf("def group_vp("));
    expect(body.length).toBeGreaterThan(500);
    expect(body).not.toMatch(/"wuxia"|"sunny"|"bb"/);
    const ab = [...body.matchAll(/cell\(L, "([AB])", "(\w+)"/g)];
    expect(ab.length).toBeGreaterThan(10);
    for (const m of ab) expect(["xian", "ninja"], `ô ${m[1]} dùng nguồn ${m[2]}`).toContain(m[2]);
    // mọi chỗ nhắc "hicon" đều là ô C (che ở tờ công khai)
    const all = body.match(/"hicon"/g)?.length ?? 0;
    const inC = body.match(/Cell\("C", "hicon"/g)?.length ?? 0;
    expect(all).toBeGreaterThan(2);
    expect(inC).toBe(all);
  });
});

// Mã ỔN ĐỊNH (A chốt 25/11): mã T / VP / HU của tờ người dùng đã nhận ngày 23/11 13:00 +0700 (commit dd32ff1b: T-01..04, VP-001..128, HU-01..59) KHÔNG BAO GIỜ đổi; trùm / vật phẩm / chiêu thêm sau nhận số ở CUỐI.
// Mô-đun `ma-co-dinh.py` thuần (không Pillow) nên chạy ở mọi máy có python3, kể cả CI.
const hasPython = spawnSync("python3", ["-I", "-c", "pass"], { encoding: "utf8" }).status === 0;
const MA_FILE = path.join(here, "ma-co-dinh.py");
const MA_JSON = path.join(here, "..", "..", "..", "docs/art/huong-moi/ma-co-dinh.json");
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

type MaTable = {
  dong_bang: {
    commit: string;
    vp_toi_da: number;
    hu_toi_da: number;
    t_toi_da: number;
    q_toi_da: number;
    n_toi_da: number;
  };
  mo_coi: Record<string, string>;
  vp: Record<string, number>;
  hu: Record<string, number>;
  t: Record<string, number>;
  q: Record<string, number>;
  n: Record<string, number>;
};
const maTable = (): MaTable => JSON.parse(fs.readFileSync(MA_JSON, "utf8")) as MaTable;
/** Chạy một đoạn python với mô-đun mã nạp sẵn là `MA`; nhận / trả JSON. */
function ma(code: string, input: unknown = null) {
  const r = spawnSync(
    "python3",
    [
      "-I",
      "-c",
      `import importlib.util, json, sys
spec = importlib.util.spec_from_file_location("ma", ${JSON.stringify(MA_FILE)})
MA = importlib.util.module_from_spec(spec); spec.loader.exec_module(MA)
inp = json.load(sys.stdin)
${code}`,
    ],
    { input: JSON.stringify(input), encoding: "utf8" },
  );
  return { status: r.status, out: String(r.stdout), err: String(r.stderr) };
}

const MOI_TAG = / · MỚI \(sau 23\/11\)$/;
/**
 * Kiểm các hàng `T-nn` của tài liệu duyệt so với bảng mã ỔN ĐỊNH; trả danh sách lỗi (rỗng = khớp).
 * Hàng có số TRONG bảng: đúng trùm của bảng. Hàng chưa có trong bảng chỉ hợp lệ khi là trùm CHƯA vào bảng, số liền ngay sau số lớn nhất của bảng
 * (đúng cách `assign_codes` cấp: max + 1, max + 2...), mỗi trùm / mỗi số đúng một hàng: PR nội dung dựng lại tờ bằng `--groups 13 --md` KHÔNG `--ghi-ma` (A chốt ở #1445, để hai PR không cùng cấp một số
 * T-nn), nên tờ có thể có hàng MỚI tạm trước khi lần dựng lại có chủ ý ghi bảng. Nhãn "· MỚI (sau 23/11)" có đúng khi và chỉ khi số vượt mốc đóng băng.
 */
function trumDocErrors(
  doc: string,
  table: Record<string, number>,
  frozenMax: number,
  bosses: Map<string, string>,
  prefix: "T" | "Q" | "NPC" = "T", // "Q": cùng luật cho nhóm 12 (quái thường), `bosses` khi đó là Map id -> tên của QUÁI THƯỜNG; "NPC": nhóm 11, Map id -> "tên — chức danh"
): string[] {
  const idOf = new Map(Object.entries(table).map(([id, n]) => [n, id] as const));
  const maxNum = Math.max(0, ...Object.values(table));
  const unregistered = new Set(
    [...bosses].filter(([id]) => !(id in table)).map(([, name]) => name),
  );
  const errs: string[] = [];
  const seenNum = new Set<number>();
  const seenName = new Set<string>();
  for (const m of doc.matchAll(new RegExp(`^\\| ${prefix}-(\\d+) \\| ([^|]*?) \\|`, "gm"))) {
    const n = Number(m[1]);
    const shown = m[2].replace(MOI_TAG, "");
    if (MOI_TAG.test(m[2]) !== n > frozenMax)
      errs.push(`${prefix}-${m[1]}: nhãn MỚI sai (mốc đóng băng ${frozenMax})`);
    if (seenNum.has(n)) errs.push(`${prefix}-${m[1]}: số xuất hiện hai lần`);
    seenNum.add(n);
    const id = idOf.get(n);
    if (id !== undefined) {
      if (shown !== bosses.get(id)) errs.push(`${prefix}-${m[1]}: bảng nói ${id}, tờ ghi ${shown}`);
      continue;
    }
    if (!unregistered.has(shown))
      errs.push(`${prefix}-${m[1]}: ${shown} không phải trùm chưa vào bảng`);
    if (seenName.has(shown)) errs.push(`${prefix}-${m[1]}: ${shown} xuất hiện hai lần`);
    seenName.add(shown);
  }
  [...seenNum]
    .filter((n) => !idOf.has(n))
    .sort((a, b) => a - b)
    .forEach((n, i) => {
      if (n !== maxNum + 1 + i)
        errs.push(
          `${prefix}-${n}: số mới phải liền ngay sau ${prefix}-${maxNum + i} (bảng tới ${prefix}-${maxNum})`,
        );
    });
  return errs;
}

describe("dung-bang-duyet.py: mã ỔN ĐỊNH của tờ duyệt (ma-co-dinh.json)", () => {
  const repo = path.join(here, "..", "..", "..");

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

  it("mã Q / T / VP / HU trong DUYET_TUNG_PHAN.md khớp bảng (cùng số = cùng quái / trùm / vật phẩm / chiêu), nên tờ không bao giờ đổi nghĩa mã", () => {
    const t = maTable();
    const doc = fs.readFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), "utf8");
    const byNum = (kind: "vp" | "hu" | "t") =>
      new Map(Object.entries(t[kind]).map(([id, n]) => [n, id] as const));
    const vpId = byNum("vp");
    const huId = byNum("hu");
    const items = new Map(ITEMS.map((i) => [i.id, i.name] as const));
    const skills = new Map(LEARNABLE_SKILLS.map((k) => [k.id, k.name] as const));
    const bosses = new Map(MONSTERS.filter((m) => m.boss).map((m) => [m.id, m.name] as const));
    const quai = new Map(MONSTERS.filter((m) => !m.boss).map((m) => [m.id, m.name] as const));
    const npcs = new Map(NPCS.map((n) => [n.id, `${n.name} — ${n.title}`] as const));
    let vpRows = 0;
    let huRows = 0;
    for (const m of doc.matchAll(/^\| (VP|HU)-(\d+) \| ([^|]*?) \|/gm)) {
      const n = Number(m[2]);
      const shown = m[3].replace(/ · MỚI \(sau 23\/11\)$/, "");
      if (m[1] === "VP") {
        vpRows++;
        expect(shown, `VP-${m[2]}`).toBe(items.get(vpId.get(n) ?? ""));
      } else {
        huRows++;
        expect(shown.startsWith(`${skills.get(huId.get(n) ?? "")} (`), `HU-${m[2]}: ${shown}`).toBe(
          true,
        );
      }
    }
    expect(vpRows).toBeGreaterThanOrEqual(DONG_BANG.vp);
    expect(huRows).toBeGreaterThanOrEqual(DONG_BANG.hu);
    expect(trumDocErrors(doc, t.t, DONG_BANG.t, bosses)).toEqual([]);
    expect((doc.match(/^\| T-\d+ \|/gm) ?? []).length).toBeGreaterThanOrEqual(DONG_BANG.t);
    expect(trumDocErrors(doc, t.q, DONG_BANG.q, quai, "Q")).toEqual([]);
    expect((doc.match(/^\| Q-\d+ \|/gm) ?? []).length).toBeGreaterThanOrEqual(DONG_BANG.q);
    expect(trumDocErrors(doc, t.n, DONG_BANG.n, npcs, "NPC")).toEqual([]);
    expect((doc.match(/^\| NPC-\d+ \|/gm) ?? []).length).toBeGreaterThanOrEqual(DONG_BANG.n);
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
    const read = (f: string) => JSON.parse(fs.readFileSync(path.join(repo, f), "utf8")) as unknown;
    const the = (read("docs/art/huong-moi/duyet.json") as DuyetJson).nhom.flatMap((g) =>
      g.ma.map((m) => [m.ma, m.doi_tuong, "duyet.json"] as const),
    );
    const tuLam = Object.entries(
      (read("docs/art/tu-lam/manifest.json") as { ma: Record<string, { doi_tuong?: string }> }).ma,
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

  it("trumDocErrors: hàng T MỚI tạm (trùm chưa vào bảng, số CUỐI, ghi MỚI) được chấp nhận; mọi kiểu lệch khác bị bắt", () => {
    const table = { mang: 1, hac_giao: 2 };
    const bosses = new Map([
      ["mang", "Xích Mãng"],
      ["hac_giao", "Hắc Giao"],
      ["thanh_xa", "Thanh Xà"],
      ["trum_b", "Trùm B"],
    ]);
    const row = (n: number, name: string, moi = false) =>
      `| T-${String(n).padStart(2, "0")} | ${name}${moi ? " · MỚI (sau 23/11)" : ""} | hiện tại |\n`;
    const old = row(1, "Xích Mãng") + row(2, "Hắc Giao");
    const check = (doc: string) => trumDocErrors(doc, table, 2, bosses);
    expect(check(old)).toEqual([]); // bảng == tờ
    expect(check(old + row(3, "Thanh Xà", true))).toEqual([]); // trùm mới CHƯA ghi bảng: hợp lệ
    expect(check(old + row(3, "Thanh Xà", true) + row(4, "Trùm B", true))).toEqual([]);
    // mỗi kiểu lệch phải bị bắt (ít nhất một lỗi)
    const bad: [string, string][] = [
      ["tên lệch số đã đóng băng", row(1, "Hắc Giao") + row(2, "Xích Mãng")],
      ["thiếu nhãn MỚI ở số vượt mốc", old + row(3, "Thanh Xà")],
      ["nhãn MỚI ở số đã đóng băng", row(1, "Xích Mãng", true) + row(2, "Hắc Giao")],
      [
        "trùm chưa vào bảng chiếm số đã dùng (chèn giữa)",
        row(1, "Thanh Xà", true) + row(2, "Hắc Giao"),
      ],
      ["trùm mới không phải trùm có thật", old + row(3, "Trùm Ma", true)],
      ["trùm ĐÃ ở bảng mang số mới", old + row(3, "Xích Mãng", true)],
      ["hai hàng cùng số", old + row(3, "Thanh Xà", true) + row(3, "Trùm B", true)],
      ["một trùm hai hàng", old + row(3, "Thanh Xà", true) + row(4, "Thanh Xà", true)],
      ["bỏ cách số (T-04 khi bảng mới tới T-02)", old + row(4, "Thanh Xà", true)],
    ];
    for (const [what, doc] of bad) expect(check(doc), what).not.toEqual([]);
  });

  it.skipIf(!hasPython)(
    "assign_codes: id cũ giữ số, id mới nhận số Ở CUỐI dù chèn GIỮA danh sách",
    () => {
      const r = ma(`print(json.dumps(MA.assign_codes(inp["t"], inp["ids"])))`, {
        t: { a: 1, b: 2 },
        ids: ["x", "a", "y", "b", "z"],
      });
      expect(r.status, r.err).toBe(0);
      expect(JSON.parse(r.out)).toEqual({ x: 3, a: 1, y: 4, b: 2, z: 5 });
    },
  );

  it.skipIf(!hasPython)(
    "assign_codes: số của id MỒ CÔI (đã xoá / đổi id) không bao giờ cấp lại; id lặp là lỗi",
    () => {
      const orphan = ma(
        `print(json.dumps(MA.assign_codes(inp["t"], inp["ids"])))`,
        { t: { a: 1, b: 2, c: 3 }, ids: ["a", "b", "z"] }, // c bị xoá
      );
      expect(orphan.status, orphan.err).toBe(0);
      expect(JSON.parse(orphan.out)).toEqual({ a: 1, b: 2, z: 4 });
      const dup = ma(`MA.assign_codes(inp["t"], inp["ids"])`, { t: { a: 1 }, ids: ["a", "a"] });
      expect(dup.status).not.toBe(0);
    },
  );

  it.skipIf(!hasPython)(
    "is_new / label / extended: mốc đóng băng, định dạng mã, không đổi bảng gốc",
    () => {
      const tbl = {
        dong_bang: { vp_toi_da: 128, hu_toi_da: 59, t_toi_da: 4 },
        vp: { a: 1 },
        hu: { b: 1 },
        t: { c: 1 },
      };
      const r = ma(
        `t = inp
e = MA.extended(t, "vp", {"n": 129})
print(json.dumps([MA.is_new(t, "vp", 128), MA.is_new(t, "vp", 129), MA.is_new(t, "hu", 59), MA.is_new(t, "hu", 60), MA.label("vp", 7), MA.label("hu", 7), e["vp"], t["vp"], MA.is_new(t, "t", 4), MA.is_new(t, "t", 5), MA.label("t", 5)]))`,
        tbl,
      );
      expect(r.status, r.err).toBe(0);
      expect(JSON.parse(r.out)).toEqual([
        false,
        true,
        false,
        true,
        "VP-007",
        "HU-07",
        { a: 1, n: 129 },
        { a: 1 },
        false,
        true,
        "T-05",
      ]);
    },
  );

  it.skipIf(!hasPython)(
    "load: bảng trùng số, số không hợp lệ hay thiếu khoá là lỗi (không nuốt lặng)",
    () => {
      const base = { dong_bang: {}, vp: {}, hu: {} };
      const bad: unknown[] = [
        { ...base, vp: { a: 1, b: 1 } },
        { ...base, hu: { a: 0 } },
        { ...base, hu: { a: "1" } },
        { ...base, t: { a: 1, b: 1 } }, // trùm trùng số (#1446)
        { ...base, t: { a: 0 } },
        { dong_bang: {}, vp: {} },
      ];
      for (const b of bad) {
        const r = ma(
          `import tempfile, os
f = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf8"); json.dump(inp, f); f.close()
try:
    MA.load(f.name)
finally:
    os.unlink(f.name)`,
          b,
        );
        expect(r.status, JSON.stringify(b)).not.toBe(0);
      }
    },
  );

  it.skipIf(!hasPython)(
    "load: bảng CŨ chưa có nhóm trùm `t` vẫn nạp được (t rỗng); `t` có dữ liệu thì giữ nguyên",
    () => {
      const r = ma(
        `import tempfile, os
f = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf8"); json.dump(inp, f); f.close()
try:
    old = MA.load(f.name)
finally:
    os.unlink(f.name)
print(json.dumps([old["t"], MA.assign_codes(old["t"], ["x", "y"])]))`,
        { dong_bang: {}, vp: {}, hu: {} },
      );
      expect(r.status, r.err).toBe(0);
      expect(JSON.parse(r.out)).toEqual([{}, { x: 1, y: 2 }]);
    },
  );

  it("generator CHỈ đọc bảng: group_trum / group_vp / group_hu cấp mã bằng MA.assign_codes, không còn bộ đếm tuần tự", () => {
    const body = (from: string, to: string) => code.slice(code.indexOf(from), code.indexOf(to));
    const quaiFn = body("def group_quai(", "T_MAP = {");
    const trum = body("def group_trum(", "ELEMENT_ORDER = (");
    const vp = body("def group_vp(", "# Nền / màn tải / Hoàng Tuyền (nhóm 17");
    const hu = body("def group_hu(", "def group_ui(");
    const npcFn = body("def group_npc(", "Q_MAP = {");
    expect(npcFn.length).toBeGreaterThan(500);
    expect(npcFn).toMatch(/MA\.assign_codes\(t\["n"\]/);
    expect(npcFn).not.toMatch(/enumerate\(/); // mã NPC từng là `NPC-{i:02d}` theo chỉ số trong `NPCS`: thợ rèn Tuyết Đao chèn trước thủ môn làm NPC-13..15 nhích
    expect(code).not.toMatch(/f"NPC-\{i:02d\}"/);
    expect(quaiFn.length).toBeGreaterThan(500);
    expect(quaiFn).toMatch(/MA\.assign_codes\(t\["q"\]/);
    expect(quaiFn).not.toMatch(/enumerate\(/); // mã Q từng là `Q-{i:02d}` theo chỉ số trong danh sách quái thường: sáu sói chèn trước Rắn Con làm Q-11, Q-12 nhích
    expect(code).not.toMatch(/f"Q-\{i:02d\}"/);
    expect(trum.length).toBeGreaterThan(500);
    expect(vp.length).toBeGreaterThan(500);
    expect(hu.length).toBeGreaterThan(500);
    expect(trum).toMatch(/MA\.assign_codes\(t\["t"\]/);
    expect(trum).not.toMatch(/enumerate\(/); // mã T từng là `T-{i:02d}` theo chỉ số trong danh sách trùm (#1446)
    expect(code).not.toMatch(/f"T-\{i:02d\}"/);
    expect(vp).toMatch(/MA\.assign_codes\(t\["vp"\]/);
    expect(hu).toMatch(/MA\.assign_codes\(t\["hu"\]/);
    for (const b of [vp, hu]) expect(b).not.toMatch(/\bn \+= 1\b/);
    expect(hu).not.toMatch(/enumerate\(/); // group_hu không có lý do dùng chỉ số thứ tự (group_vp có: đánh số tờ chia nhỏ)
    expect(code).not.toMatch(/f"VP-\{n:03d\}"/);
    expect(code).not.toMatch(/f"HU-\{n:02d\}"/);
  });
});

describe("dung-bang-duyet.py: nhóm 17 (nền / màn tải / Hoàng Tuyền), phần đọc mã / tài liệu (chạy mọi máy)", () => {
  const repo = path.join(here, "..", "..", "..");

  it("DUYET_TUNG_PHAN.md có khối nhóm 17 với NEN-01.. liên tục (đủ ít nhất 10 mã, có Hoàng Tuyền) và tờ công khai có thật", () => {
    const doc = fs.readFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), "utf8");
    const blk = /<!-- NHOM 17 -->([\s\S]*?)<!-- \/NHOM 17 -->/.exec(doc);
    expect(blk, "thiếu khối NHOM 17").toBeTruthy();
    const codes = [...blk![1].matchAll(/^\| (NEN-\d{2}) \|/gm)].map((m) => m[1]);
    expect(codes.length).toBeGreaterThanOrEqual(10);
    expect(codes).toEqual(codes.map((_, i) => `NEN-${String(i + 1).padStart(2, "0")}`));
    expect(blk![1]).toMatch(/HOÀNG TUYỀN/);
    expect(fs.statSync(path.join(repo, "docs/art/huong-moi/17-nen.png")).size).toBeGreaterThan(
      10_000,
    );
  });

  it("nhóm 17: MỌI phương án A / B / C là cảnh của gói riêng `bb` (che ở tờ công khai); hình hiện tại là ảnh trong repo / ảnh chụp", () => {
    const body = code.slice(code.indexOf("def group_nen("), code.indexOf("def md_for("));
    expect(body.length).toBeGreaterThan(500);
    expect(body).toContain('cell(L, letter, "bb"');
    expect(body).not.toMatch(/"wuxia"|"sunny"|"hicon"|"xian"|"ninja"/);
    // mọi mã cảnh BBnn-mm trong bảng NEN_ROWS tồn tại trong định dạng của gói
    const rows = code.slice(code.indexOf("NEN_ROWS = ["), code.indexOf("def to_height("));
    const ids = [...rows.matchAll(/"(BB\d{2}-\d{2})"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThanOrEqual(30);
    for (const id of ids) expect(id).toMatch(/^BB(0[1-9]|10)-(0[1-9]|10)$/);
  });
});

describe("dung-bang-duyet.py: nhóm 16 (giao diện), phần đọc mã / tài liệu (chạy mọi máy)", () => {
  const repo = path.join(here, "..", "..", "..");

  it("mọi ảnh chụp dùng làm hình HIỆN TẠI của giao diện có thật trong docs/screenshots (đổi tên / xoá ảnh chụp thì bảng duyệt vỡ)", () => {
    const m = /HUD, CHAR, SET, TT = ([^\n]+)\n/.exec(code);
    expect(m, "thiếu khai báo ảnh chụp giao diện").toBeTruthy();
    const names = [...m![1].matchAll(/"([^"]+\.png)"/g)].map((x) => x[1]);
    expect(names.length).toBe(4);
    for (const n of names)
      expect(fs.existsSync(path.join(repo, "docs/screenshots", n)), n).toBe(true);
  });

  it("DUYET_TUNG_PHAN.md có khối nhóm 16 với đủ UI-01..UI-09 và tờ ảnh công khai có thật", () => {
    const doc = fs.readFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), "utf8");
    const blk = /<!-- NHOM 16 -->([\s\S]*?)<!-- \/NHOM 16 -->/.exec(doc);
    expect(blk, "thiếu khối NHOM 16").toBeTruthy();
    for (let i = 1; i <= 9; i++) expect(blk![1], `UI-0${i}`).toContain(`| UI-0${i} |`);
    expect(blk![1]).not.toMatch(/UI-10/);
    expect(
      fs.statSync(path.join(repo, "docs/art/huong-moi/16-giao-dien.png")).size,
    ).toBeGreaterThan(10_000);
  });

  it('ô giao diện của gói riêng (Sunnyside) KHÔNG bị gắn nhầm sang nguồn công khai: mọi lời gọi `opt("C", ...)` dùng nguồn sunny', () => {
    const calls = [...code.matchAll(/opt\("C", "(\w+)"/g)].map((x) => x[1]);
    expect(calls.length).toBeGreaterThanOrEqual(6);
    for (const src of calls) expect(src).toBe("sunny");
  });
});

describe.skipIf(!hasPillow)("dung-bang-duyet.py: hàm nine() (9-slice) dựng đúng hình học", () => {
  it("góc giữ nguyên điểm ảnh, giữa kéo giãn, đúng kích thước đích; phóng nguyên số khi scale > 1", () => {
    const prog = [
      "import sys; sys.dont_write_bytecode = True  # không để lại __pycache__ cạnh tập lệnh",
      "import importlib.util",
      `spec = importlib.util.spec_from_file_location("m", ${JSON.stringify(SCRIPT)})`,
      "m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)",
      "from PIL import Image",
      "src = Image.new('RGBA', (9, 9), (0, 0, 255, 255))",
      "src.putpixel((0, 0), (255, 0, 0, 255)); src.putpixel((8, 8), (0, 255, 0, 255)); src.putpixel((4, 0), (255, 255, 0, 255))",
      "o = m.nine(src, (3, 3, 3, 3), (40, 30))",
      "assert o.size == (40, 30), o.size",
      "assert o.getpixel((0, 0)) == (255, 0, 0, 255), 'góc trên trái'",
      "assert o.getpixel((39, 29)) == (0, 255, 0, 255), 'góc dưới phải'",
      "assert o.getpixel((20, 15)) == (0, 0, 255, 255), 'giữa'",
      "assert o.getpixel((20, 0)) == (255, 255, 0, 255), 'cạnh trên: phần giữa của cạnh nguồn được kéo giãn'",
      "src2 = Image.new('RGBA', (12, 12), (0, 0, 255, 255))",
      "src2.putpixel((7, 0), (255, 128, 0, 255)); src2.putpixel((11, 11), (0, 255, 0, 255)); src2.putpixel((1, 0), (255, 0, 255, 255))",
      "o3 = m.nine(src2, (2, 3, 5, 1), (40, 30))  # biên bất đối xứng: trái 2, trên 3, phải 5, dưới 1",
      "assert o3.getpixel((35, 0)) == (255, 128, 0, 255), 'biên PHẢI = 5: cột đầu của dải phải nằm ở x = 40 - 5'",
      "assert o3.getpixel((34, 0)) == (0, 0, 255, 255), 'trước dải phải là phần giữa (xanh)'",
      "assert o3.getpixel((1, 0)) == (255, 0, 255, 255), 'biên TRÁI = 2: cột 1 của nguồn giữ nguyên'",
      "assert o3.getpixel((39, 29)) == (0, 255, 0, 255) and o3.getpixel((39, 28)) == (0, 0, 255, 255), 'biên DƯỚI = 1: chỉ một hàng cuối là dải dưới'",
      "o2 = m.nine(src, (3, 3, 3, 3), (60, 60), scale=2)",
      "assert o2.getpixel((0, 0)) == o2.getpixel((1, 1)) == (255, 0, 0, 255), 'phóng nguyên số: 1 điểm ảnh gốc = 2x2'",
      "src3 = Image.new('RGBA', (6, 6), (0, 0, 255, 255)); src3.putpixel((0, 0), (255, 0, 0, 255)); src3.putpixel((2, 0), (255, 255, 0, 255))",
      "o4 = m.nine(src3, (1, 1, 1, 1), (60, 60), scale=3)  # biên 1 nhân 3 = 3 điểm ảnh; điểm ảnh gốc (2, 0) nằm ngoài biên",
      "assert o4.getpixel((2, 0)) == (255, 0, 0, 255), 'biên nhân theo scale: 3 điểm đầu vẫn là góc đỏ'",
      "assert o4.getpixel((3, 0)) != (255, 0, 0, 255), 'điểm thứ 4 đã là phần giữa'",
      "assert o2.getpixel((59, 59)) == (0, 255, 0, 255)",
      "s = m.stack([Image.new('RGBA', (10, 4)), Image.new('RGBA', (6, 5))], gap=3)",
      "assert s.size == (10, 12), s.size",
      "print('OK')",
    ].join("\n");
    const r = spawnSync("python3", ["-I", "-c", prog], { encoding: "utf8" });
    expect(r.status, String(r.stderr)).toBe(0);
    expect(String(r.stdout).trim()).toBe("OK");
  });
});

describe.skipIf(!can)("dung-bang-duyet.py: dựng thật (nhóm 10-17)", () => {
  let dir = "";
  let pub = "";
  let priv = "";
  let namesFile = "";
  let run: ReturnType<typeof spawnSync>;
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-bang-duyet-"));
    pub = path.join(dir, "pub");
    priv = path.join(dir, "priv");
    const names = path.join(dir, "names.json");
    namesFile = names;
    fs.writeFileSync(
      names,
      JSON.stringify({
        npcs: NPCS.map((n) => ({ id: n.id, name: n.name, title: n.title })),
        mons: MONSTERS.map((m) => ({ id: m.id, name: m.name, boss: Boolean(m.boss) })),
        items: ITEMS.map((i) => ({
          id: i.id,
          name: i.name,
          type: i.type,
          rarity: i.rarity,
          rarityName: RARITY_NAMES[i.rarity],
        })),
        skills: LEARNABLE_SKILLS.map((k) => ({
          id: k.id,
          name: k.name,
          element: k.element,
          shape: k.shape,
          style: k.style ?? null,
        })),
      }),
    );
    run = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "10,11,12,13,14,15,16,17",
        "--public",
        pub,
        "--private",
        priv,
        "--names",
        names,
      ],
      { encoding: "utf8" },
    );
  }, 120_000);
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("mã VP / HU của tờ VỪA DỰNG khớp bảng ma-co-dinh.json (đổi ITEMS / chiêu không làm nhích mã; mã mới ở CUỐI, ghi MỚI)", () => {
    const repo = path.join(here, "..", "..", "..");
    const md = path.join(dir, "ma.md");
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md);
    const r = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "14,15",
        "--public",
        pub,
        "--private",
        priv,
        "--names",
        namesFile,
        "--md",
        md,
      ],
      { encoding: "utf8" },
    );
    expect(r.status, String(r.stderr)).toBe(0);
    const t = maTable();
    const items = new Map(ITEMS.map((i) => [i.id, i.name] as const));
    const skills = new Map(LEARNABLE_SKILLS.map((k) => [k.id, k.name] as const));
    const vpId = new Map(Object.entries(t.vp).map(([id, n]) => [n, id] as const));
    const huId = new Map(Object.entries(t.hu).map(([id, n]) => [n, id] as const));
    const maxVp = Math.max(...Object.values(t.vp));
    const maxHu = Math.max(...Object.values(t.hu));
    const unregItems = new Set(ITEMS.filter((i) => !(i.id in t.vp)).map((i) => i.name));
    const unregSkills = new Set(LEARNABLE_SKILLS.filter((k) => !(k.id in t.hu)).map((k) => k.name));
    const text = fs.readFileSync(md, "utf8");
    let vp = 0;
    let hu = 0;
    for (const m of text.matchAll(/^\| (VP|HU)-(\d+) \| ([^|]*?) \|/gm)) {
      const n = Number(m[2]);
      const mới = / · MỚI \(sau 23\/11\)$/.test(m[3]);
      const shown = m[3].replace(/ · MỚI \(sau 23\/11\)$/, "");
      if (m[1] === "VP") {
        vp++;
        if (vpId.has(n)) expect(shown, `VP-${m[2]}`).toBe(items.get(vpId.get(n) ?? ""));
        else {
          // vật phẩm PR nội dung thêm mà CHƯA --ghi-ma: mã tạm ở CUỐI (> số lớn nhất trong bảng), tên là một vật phẩm chưa có trong bảng
          expect(n, `VP-${m[2]} chưa có trong bảng: phải ở CUỐI`).toBeGreaterThan(maxVp);
          expect(unregItems.has(shown), `VP-${m[2]}: ${shown}`).toBe(true);
        }
        expect(mới, `VP-${m[2]} MỚI`).toBe(n > DONG_BANG.vp);
      } else {
        hu++;
        if (huId.has(n))
          expect(
            shown.startsWith(`${skills.get(huId.get(n) ?? "")} (`),
            `HU-${m[2]}: ${shown}`,
          ).toBe(true);
        else {
          expect(n, `HU-${m[2]} chưa có trong bảng: phải ở CUỐI`).toBeGreaterThan(maxHu);
          expect(
            [...unregSkills].some((k) => shown.startsWith(`${k} (`)),
            `HU-${m[2]}: ${shown}`,
          ).toBe(true);
        }
        expect(mới, `HU-${m[2]} MỚI`).toBe(n > DONG_BANG.hu);
      }
    }
    expect(vp).toBe(ITEMS.length);
    expect(hu).toBe(LEARNABLE_SKILLS.length);
  }, 120_000);

  it("--ghi-ma ghi ĐÚNG số đã in trên tờ: 2 trang bị MỚI cùng phẩm ngược thứ tự (phẩm, tên) và 2 chiêu MỚI ngược thứ tự hệ (A review #1423)", () => {
    const repo = path.join(here, "..", "..", "..");
    const tmp = fs.mkdtempSync(path.join(dir, "ghi-ma-"));
    const names = JSON.parse(fs.readFileSync(namesFile, "utf8")) as {
      items: unknown[];
      skills: unknown[];
    };
    // `zz_a` đứng TRƯỚC `aa_b` trong danh sách, nhưng tờ sắp trang bị theo (phẩm, tên): "A Kiếm" trước "Z Kiếm"
    names.items.push(
      { id: "zz_a", name: "Z Kiếm", type: "equip", rarity: 2, rarityName: "Trúc Cơ" },
      { id: "aa_b", name: "A Kiếm", type: "equip", rarity: 2, rarityName: "Trúc Cơ" },
    );
    // chiêu: `zz_moc` (hệ Mộc) đứng TRƯỚC `aa_kim` (hệ Kim) trong danh sách, nhưng tờ đi theo thứ tự hệ (Kim trước Mộc)
    names.skills.push(
      { id: "zz_moc", name: "Z Mộc", element: "moc", shape: "cone", style: null },
      { id: "aa_kim", name: "A Kim", element: "kim", shape: "cone", style: null },
    );
    const fake = path.join(tmp, "names.json");
    const maFile = path.join(tmp, "ma.json");
    const md = path.join(tmp, "doc.md");
    fs.writeFileSync(fake, JSON.stringify(names));
    fs.copyFileSync(MA_JSON, maFile);
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md);
    const r = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "14,15",
        "--public",
        path.join(tmp, "pub"),
        "--private",
        path.join(tmp, "priv"),
        "--names",
        fake,
        "--ma",
        maFile,
        "--md",
        md,
        "--ghi-ma",
      ],
      { encoding: "utf8" },
    );
    expect(r.status, String(r.stderr)).toBe(0);
    const shown = new Map<string, number>(); // tên hiển thị trên tờ -> số mã in ra
    for (const m of fs.readFileSync(md, "utf8").matchAll(/^\| VP-(\d+) \| ([^|]*?) \|/gm))
      shown.set(m[2].replace(/ · MỚI \(sau 23\/11\)$/, ""), Number(m[1]));
    const written = (JSON.parse(fs.readFileSync(maFile, "utf8")) as MaTable).vp;
    expect(written.aa_b, "A Kiếm").toBe(shown.get("A Kiếm"));
    expect(written.zz_a, "Z Kiếm").toBe(shown.get("Z Kiếm"));
    expect(written.aa_b).toBeLessThan(written.zz_a); // sắp theo (phẩm, tên): A trước Z
    const nums = Object.values(written).sort((a, b) => a - b);
    expect(nums).toEqual(nums.map((_, i) => i + 1)); // vẫn liên tục, không số nào bị cấp hai lần
    // nhóm 15 cùng luật: số ghi == số in, và theo thứ tự hệ (Kim trước Mộc) dù danh sách đưa Mộc trước
    const huShown = new Map<string, number>();
    for (const m of fs.readFileSync(md, "utf8").matchAll(/^\| HU-(\d+) \| ([^|(]*?) \(/gm))
      huShown.set(m[2], Number(m[1]));
    const huWritten = (JSON.parse(fs.readFileSync(maFile, "utf8")) as MaTable).hu;
    expect(huWritten.aa_kim, "A Kim").toBe(huShown.get("A Kim"));
    expect(huWritten.zz_moc, "Z Mộc").toBe(huShown.get("Z Mộc"));
    expect(huWritten.aa_kim).toBeLessThan(huWritten.zz_moc);
    const huNums = Object.values(huWritten).sort((a, b) => a - b);
    expect(huNums).toEqual(huNums.map((_, i) => i + 1));
  }, 120_000);

  it("nhóm 13 (trùm): chèn trùm MỚI lên ĐẦU danh sách và đảo thứ tự trùm cũ KHÔNG làm T-01..04 đổi nghĩa; trùm mới ở CUỐI, ghi MỚI; --ghi-ma ghi đúng số đã in (#1446)", () => {
    const repo = path.join(here, "..", "..", "..");
    const bang = maTable().t; // mọi mã đã ghi bảng (tờ 23/11 + các mã đã giao sau đó)
    const cuoi = Math.max(...Object.values(bang)); // số mới nối ngay sau số này
    const tmp = fs.mkdtempSync(path.join(dir, "trum-"));
    const names = JSON.parse(fs.readFileSync(namesFile, "utf8")) as {
      mons: { id: string; name: string; boss: boolean }[];
    };
    const oldBosses = names.mons.filter((m) => m.boss);
    const quai = names.mons.filter((m) => !m.boss);
    // hai trùm mới ở ĐẦU danh sách (trước đây sẽ chiếm T-01, T-02 và đẩy Xích Mãng... xuống), trùm cũ đảo ngược thứ tự
    const fresh = [
      { id: "zz_trum_a", name: "Trùm Z", boss: true },
      { id: "aa_trum_b", name: "Trùm A", boss: true },
    ];
    names.mons = [...quai, ...fresh, ...[...oldBosses].reverse()];
    const fake = path.join(tmp, "names.json");
    const maFile = path.join(tmp, "ma.json");
    const md = path.join(tmp, "doc.md");
    fs.writeFileSync(fake, JSON.stringify(names));
    fs.copyFileSync(MA_JSON, maFile);
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md);
    const r = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "13",
        "--public",
        path.join(tmp, "pub"),
        "--private",
        path.join(tmp, "priv"),
        "--names",
        fake,
        "--ma",
        maFile,
        "--md",
        md,
        "--ghi-ma",
      ],
      { encoding: "utf8" },
    );
    expect(r.status, String(r.stderr)).toBe(0);
    const rows: { n: number; shown: string; mới: boolean }[] = [];
    for (const m of fs.readFileSync(md, "utf8").matchAll(/^\| T-(\d+) \| ([^|]*?) \|/gm))
      rows.push({
        n: Number(m[1]),
        shown: m[2].replace(/ · MỚI \(sau 23\/11\)$/, ""),
        mới: / · MỚI \(sau 23\/11\)$/.test(m[2]),
      });
    const byId = new Map(MONSTERS.map((m) => [m.id, m.name] as const));
    // mọi mã đã ghi bảng: ĐÚNG số, ĐÚNG tên, dù danh sách đảo và có trùm chèn đầu
    for (const [id, n] of Object.entries(bang)) {
      const row = rows.find((x) => x.n === n);
      expect(row?.shown, `T-${n} (${id})`).toBe(byId.get(id));
      expect(row?.mới, `T-${n}: nhãn MỚI đúng khi số vượt mốc 23/11`).toBe(n > DONG_BANG.t);
    }
    // trùm mới: số CUỐI (ngay sau bảng), theo thứ tự xuất hiện trong danh sách, ghi MỚI
    const zz = rows.find((x) => x.shown === "Trùm Z");
    const aa = rows.find((x) => x.shown === "Trùm A");
    expect([zz?.n, zz?.mới, aa?.n, aa?.mới]).toEqual([cuoi + 1, true, cuoi + 2, true]);
    // trùm THẬT chưa ghi bảng (vd Thanh Xà của #1445, CD5 #1065) nhận số sau hai trùm giả, theo thứ tự xuất hiện trong danh sách (đã đảo): test KHÔNG viết cứng số trùm hiện có
    const themThat = [...oldBosses].reverse().filter((m) => !(m.id in bang));
    expect(rows.map((x) => x.n)).toEqual(
      Array.from({ length: cuoi + 2 + themThat.length }, (_, i) => i + 1),
    ); // tờ: hàng cũ theo số trước, hàng MỚI sau
    // --ghi-ma: số ghi vào bảng == số in trên tờ; phần đóng băng không bị đụng
    const written = (JSON.parse(fs.readFileSync(maFile, "utf8")) as MaTable).t;
    expect(written).toEqual({
      ...bang,
      zz_trum_a: cuoi + 1,
      aa_trum_b: cuoi + 2,
      ...Object.fromEntries(themThat.map((m, i) => [m.id, cuoi + 3 + i])),
    });

    // luồng PR nội dung (#1445): dựng lại tờ bằng `--groups 13 --md` KHÔNG `--ghi-ma` => bảng không đổi, tờ có hàng MỚI tạm, và kiểm tài liệu chấp nhận đúng tờ này
    const md2 = path.join(tmp, "doc-khong-ghi.md");
    const ma2 = path.join(tmp, "ma-khong-ghi.json");
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md2);
    fs.copyFileSync(MA_JSON, ma2);
    const r2 = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "13",
        "--public",
        path.join(tmp, "pub2"),
        "--private",
        path.join(tmp, "priv2"),
        "--names",
        fake,
        "--ma",
        ma2,
        "--md",
        md2,
      ],
      { encoding: "utf8" },
    );
    expect(r2.status, String(r2.stderr)).toBe(0);
    expect((JSON.parse(fs.readFileSync(ma2, "utf8")) as MaTable).t).toEqual(bang); // không --ghi-ma: bảng giữ nguyên
    const allBosses = new Map(names.mons.filter((m) => m.boss).map((m) => [m.id, m.name] as const));
    const doc2 = fs.readFileSync(md2, "utf8");
    expect((doc2.match(/^\| T-\d+ \|/gm) ?? []).length).toBe(cuoi + 2 + themThat.length);
    expect(trumDocErrors(doc2, bang, DONG_BANG.t, allBosses)).toEqual([]);
  }, 120_000);

  it("nhóm 12 (quái thường): chèn quái MỚI lên ĐẦU danh sách và đảo thứ tự quái cũ KHÔNG làm Q-01..12 đổi nghĩa; quái mới ở CUỐI, ghi MỚI; --ghi-ma ghi đúng số đã in (A và B chốt 28/11)", () => {
    const repo = path.join(here, "..", "..", "..");
    const bang = maTable().q; // mọi mã đã ghi bảng (tờ 23/11 + các mã đã giao sau đó)
    const cuoi = Math.max(...Object.values(bang)); // số mới nối ngay sau số này
    const tmp = fs.mkdtempSync(path.join(dir, "quai-"));
    const names = JSON.parse(fs.readFileSync(namesFile, "utf8")) as {
      mons: { id: string; name: string; boss: boolean }[];
    };
    const oldQuai = names.mons.filter((m) => !m.boss);
    const bosses = names.mons.filter((m) => m.boss);
    // hai quái mới ở ĐẦU danh sách (trước đây sẽ chiếm Q-01, Q-02 và đẩy Linh Thố... xuống), quái cũ đảo ngược thứ tự
    const fresh = [
      { id: "zz_quai_a", name: "Quái Z", boss: false },
      { id: "aa_quai_b", name: "Quái A", boss: false },
    ];
    names.mons = [...fresh, ...[...oldQuai].reverse(), ...bosses];
    const fake = path.join(tmp, "names.json");
    const maFile = path.join(tmp, "ma.json");
    const md = path.join(tmp, "doc.md");
    fs.writeFileSync(fake, JSON.stringify(names));
    fs.copyFileSync(MA_JSON, maFile);
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md);
    const r = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "12",
        "--public",
        path.join(tmp, "pub"),
        "--private",
        path.join(tmp, "priv"),
        "--names",
        fake,
        "--ma",
        maFile,
        "--md",
        md,
        "--ghi-ma",
      ],
      { encoding: "utf8" },
    );
    expect(r.status, String(r.stderr)).toBe(0);
    const rows: { n: number; shown: string; mới: boolean }[] = [];
    for (const m of fs.readFileSync(md, "utf8").matchAll(/^\| Q-(\d+) \| ([^|]*?) \|/gm))
      rows.push({
        n: Number(m[1]),
        shown: m[2].replace(/ · MỚI \(sau 23\/11\)$/, ""),
        mới: / · MỚI \(sau 23\/11\)$/.test(m[2]),
      });
    const byId = new Map(MONSTERS.map((m) => [m.id, m.name] as const));
    // mọi mã đã ghi bảng: ĐÚNG số, ĐÚNG tên, dù danh sách đảo và có quái chèn đầu
    for (const [id, n] of Object.entries(bang)) {
      const row = rows.find((x) => x.n === n);
      expect(row?.shown, `Q-${n} (${id})`).toBe(byId.get(id));
      expect(row?.mới, `Q-${n}: nhãn MỚI đúng khi số vượt mốc 23/11`).toBe(n > DONG_BANG.q);
    }
    // quái mới: số CUỐI (ngay sau bảng), theo thứ tự xuất hiện trong danh sách, ghi MỚI
    const zz = rows.find((x) => x.shown === "Quái Z");
    const aa = rows.find((x) => x.shown === "Quái A");
    expect([zz?.n, zz?.mới, aa?.n, aa?.mới]).toEqual([cuoi + 1, true, cuoi + 2, true]);
    // quái THẬT chưa ghi bảng (vd sáu sói Hóa Thần của Lang Hoang) nhận số sau hai quái giả, theo thứ tự xuất hiện trong danh sách (đã đảo): test KHÔNG viết cứng số quái hiện có
    const themThat = [...oldQuai].reverse().filter((m) => !(m.id in bang));
    expect(rows.map((x) => x.n)).toEqual(
      Array.from({ length: cuoi + 2 + themThat.length }, (_, i) => i + 1),
    ); // tờ: hàng cũ theo số trước, hàng MỚI sau
    // --ghi-ma: số ghi vào bảng == số in trên tờ; phần đóng băng không bị đụng
    const written = (JSON.parse(fs.readFileSync(maFile, "utf8")) as MaTable).q;
    expect(written).toEqual({
      ...bang,
      zz_quai_a: cuoi + 1,
      aa_quai_b: cuoi + 2,
      ...Object.fromEntries(themThat.map((m, i) => [m.id, cuoi + 3 + i])),
    });

    // luồng PR nội dung: dựng lại tờ bằng `--groups 12 --md` KHÔNG `--ghi-ma` => bảng không đổi, tờ có hàng MỚI tạm, và kiểm tài liệu chấp nhận đúng tờ này
    const md2 = path.join(tmp, "doc-khong-ghi.md");
    const ma2 = path.join(tmp, "ma-khong-ghi.json");
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md2);
    fs.copyFileSync(MA_JSON, ma2);
    const r2 = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "12",
        "--public",
        path.join(tmp, "pub2"),
        "--private",
        path.join(tmp, "priv2"),
        "--names",
        fake,
        "--ma",
        ma2,
        "--md",
        md2,
      ],
      { encoding: "utf8" },
    );
    expect(r2.status, String(r2.stderr)).toBe(0);
    expect((JSON.parse(fs.readFileSync(ma2, "utf8")) as MaTable).q).toEqual(bang); // không --ghi-ma: bảng giữ nguyên
    const allQuai = new Map(names.mons.filter((m) => !m.boss).map((m) => [m.id, m.name] as const));
    const doc2 = fs.readFileSync(md2, "utf8");
    expect((doc2.match(/^\| Q-\d+ \|/gm) ?? []).length).toBe(cuoi + 2 + themThat.length);
    expect(trumDocErrors(doc2, bang, DONG_BANG.q, allQuai, "Q")).toEqual([]);
  }, 120_000);

  it("nhóm 11 (NPC): chèn NPC MỚI lên ĐẦU danh sách và đảo thứ tự NPC cũ KHÔNG làm NPC-01..15 đổi nghĩa; NPC mới ở CUỐI, ghi MỚI; --ghi-ma ghi đúng số đã in (A đóng băng 28/11)", () => {
    const repo = path.join(here, "..", "..", "..");
    const bang = maTable().n; // mọi mã đã ghi bảng (tờ 23/11 + các mã đã giao sau đó)
    const cuoi = Math.max(...Object.values(bang)); // số mới nối ngay sau số này
    const tmp = fs.mkdtempSync(path.join(dir, "npc-"));
    const names = JSON.parse(fs.readFileSync(namesFile, "utf8")) as {
      npcs: { id: string; name: string; title: string }[];
    };
    const oldNpcs = names.npcs;
    // hai NPC mới ở ĐẦU danh sách (trước đây sẽ chiếm NPC-01, NPC-02 và đẩy Trưởng trấn... xuống), NPC cũ đảo ngược thứ tự
    const fresh = [
      { id: "zz_npc_a", name: "Người Z", title: "Khách Z" },
      { id: "aa_npc_b", name: "Người A", title: "Khách A" },
    ];
    names.npcs = [...fresh, ...[...oldNpcs].reverse()];
    const fake = path.join(tmp, "names.json");
    const maFile = path.join(tmp, "ma.json");
    const md = path.join(tmp, "doc.md");
    fs.writeFileSync(fake, JSON.stringify(names));
    fs.copyFileSync(MA_JSON, maFile);
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md);
    const r = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "11",
        "--public",
        path.join(tmp, "pub"),
        "--private",
        path.join(tmp, "priv"),
        "--names",
        fake,
        "--ma",
        maFile,
        "--md",
        md,
        "--ghi-ma",
      ],
      { encoding: "utf8" },
    );
    expect(r.status, String(r.stderr)).toBe(0);
    const rows: { n: number; shown: string; mới: boolean }[] = [];
    for (const m of fs.readFileSync(md, "utf8").matchAll(/^\| NPC-(\d+) \| ([^|]*?) \|/gm))
      rows.push({
        n: Number(m[1]),
        shown: m[2].replace(/ · MỚI \(sau 23\/11\)$/, ""),
        mới: / · MỚI \(sau 23\/11\)$/.test(m[2]),
      });
    const byId = new Map(NPCS.map((n) => [n.id, `${n.name} — ${n.title}`] as const));
    // mọi mã đã ghi bảng: ĐÚNG số, ĐÚNG tên, dù danh sách đảo và có NPC chèn đầu
    for (const [id, n] of Object.entries(bang)) {
      const row = rows.find((x) => x.n === n);
      expect(row?.shown, `NPC-${n} (${id})`).toBe(byId.get(id));
      expect(row?.mới, `NPC-${n}: nhãn MỚI đúng khi số vượt mốc 23/11`).toBe(n > DONG_BANG.n);
    }
    // NPC mới: số CUỐI (ngay sau bảng), theo thứ tự xuất hiện trong danh sách, ghi MỚI
    const zz = rows.find((x) => x.shown === "Người Z — Khách Z");
    const aa = rows.find((x) => x.shown === "Người A — Khách A");
    expect([zz?.n, zz?.mới, aa?.n, aa?.mới]).toEqual([cuoi + 1, true, cuoi + 2, true]);
    // NPC THẬT chưa ghi bảng (vd ba NPC Tuyết Đao Quan) nhận số sau hai NPC giả, theo thứ tự xuất hiện trong danh sách (đã đảo): test KHÔNG viết cứng số NPC hiện có
    const themThat = [...oldNpcs].reverse().filter((n) => !(n.id in bang));
    expect(rows.map((x) => x.n)).toEqual(
      Array.from({ length: cuoi + 2 + themThat.length }, (_, i) => i + 1),
    ); // tờ: hàng cũ theo số trước, hàng MỚI sau
    // --ghi-ma: số ghi vào bảng == số in trên tờ; phần đóng băng không bị đụng
    const written = (JSON.parse(fs.readFileSync(maFile, "utf8")) as MaTable).n;
    expect(written).toEqual({
      ...bang,
      zz_npc_a: cuoi + 1,
      aa_npc_b: cuoi + 2,
      ...Object.fromEntries(themThat.map((n, i) => [n.id, cuoi + 3 + i])),
    });

    // luồng PR nội dung: dựng lại tờ bằng `--groups 11 --md` KHÔNG `--ghi-ma` => bảng không đổi, tờ có hàng MỚI tạm, và kiểm tài liệu chấp nhận đúng tờ này
    const md2 = path.join(tmp, "doc-khong-ghi.md");
    const ma2 = path.join(tmp, "ma-khong-ghi.json");
    fs.copyFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), md2);
    fs.copyFileSync(MA_JSON, ma2);
    const r2 = spawnSync(
      "python3",
      [
        "-I",
        SCRIPT,
        "--groups",
        "11",
        "--public",
        path.join(tmp, "pub2"),
        "--private",
        path.join(tmp, "priv2"),
        "--names",
        fake,
        "--ma",
        ma2,
        "--md",
        md2,
      ],
      { encoding: "utf8" },
    );
    expect(r2.status, String(r2.stderr)).toBe(0);
    expect((JSON.parse(fs.readFileSync(ma2, "utf8")) as MaTable).n).toEqual(bang); // không --ghi-ma: bảng giữ nguyên
    const allNpcs = new Map(names.npcs.map((n) => [n.id, `${n.name} — ${n.title}`] as const));
    const doc2 = fs.readFileSync(md2, "utf8");
    expect((doc2.match(/^\| NPC-\d+ \|/gm) ?? []).length).toBe(cuoi + 2 + themThat.length);
    expect(trumDocErrors(doc2, bang, DONG_BANG.n, allNpcs, "NPC")).toEqual([]);
  }, 120_000);

  it("dựng đủ 4 nhóm: mỗi nhóm một tờ công khai + một tờ đầy đủ, đúng số mã", () => {
    expect(run.status, String(run.stderr)).toBe(0);
    const out = String(run.stdout);
    expect(out).toContain(`10-nguoi-choi 4 mã`);
    expect(out).toContain(`11-npc ${NPCS.length} mã`);
    expect(out).toContain(`12-quai ${MONSTERS.filter((m) => !m.boss).length} mã`);
    expect(out).toContain(`13-trum ${MONSTERS.filter((m) => m.boss).length} mã`);
    for (const g of ["10-nguoi-choi", "11-npc", "12-quai", "13-trum"]) {
      expect(fs.statSync(path.join(pub, `${g}.png`)).size, g).toBeGreaterThan(10_000);
      expect(fs.statSync(path.join(priv, `${g}-day-du.png`)).size, g).toBeGreaterThan(10_000);
    }
  });

  it("nhóm CÓ ô gói riêng (10, 11, 12): tờ công khai KHÁC tờ đầy đủ (ô gói riêng đã bị che)", () => {
    for (const g of ["10-nguoi-choi", "11-npc", "12-quai"]) {
      const a = fs.readFileSync(path.join(pub, `${g}.png`));
      const b = fs.readFileSync(path.join(priv, `${g}-day-du.png`));
      expect(a.equals(b), `${g}: tờ công khai trùng tờ đầy đủ = gói riêng lọt ra`).toBe(false);
    }
  });

  it("nhóm 13 KHÔNG dùng gói riêng: tờ công khai = tờ đầy đủ từng byte (không che nhầm)", () => {
    const a = fs.readFileSync(path.join(pub, "13-trum.png"));
    const b = fs.readFileSync(path.join(priv, "13-trum-day-du.png"));
    expect(a.equals(b)).toBe(true);
  });

  it("nhóm 15 (hiệu ứng chiêu): một tờ MỖI HỆ, tổng đúng số chiêu học được, mỗi hệ có chiêu đều có tờ", () => {
    const out = String(run.stdout);
    const slash = new Set(["cone", "line", "bolt", "dash"]);
    const byEl = new Map<string, number>();
    const privByEl = new Map<string, number>(); // ô C (vệt chém Wuxia, gói riêng) chỉ có ở chiêu chém / tia / lao
    for (const k of LEARNABLE_SKILLS) {
      byEl.set(k.element, (byEl.get(k.element) ?? 0) + 1);
      if (slash.has(k.shape)) privByEl.set(k.element, (privByEl.get(k.element) ?? 0) + 1);
    }
    let total = 0;
    for (const [el, n] of byEl) {
      expect(out, el).toContain(
        `15-hieu-ung-chieu-${el} ${n} mã (ô gói riêng: ${privByEl.get(el) ?? 0})`,
      );
      total += n;
      expect(fs.statSync(path.join(pub, `15-hieu-ung-chieu-${el}.png`)).size, el).toBeGreaterThan(
        5_000,
      );
    }
    expect(total).toBe(LEARNABLE_SKILLS.length);
  });

  it("nhóm 15: tờ có chiêu chém / tia / lao (ô C là Wuxia, gói riêng) thì tờ công khai KHÁC tờ đầy đủ; tờ không có thì GIỐNG", () => {
    const slash = new Set(["cone", "line", "bolt", "dash"]);
    const hasSlash = new Map<string, boolean>();
    for (const k of LEARNABLE_SKILLS)
      hasSlash.set(k.element, hasSlash.get(k.element) || slash.has(k.shape));
    for (const [el, yes] of hasSlash) {
      const a = fs.readFileSync(path.join(pub, `15-hieu-ung-chieu-${el}.png`));
      const b = fs.readFileSync(path.join(priv, `15-hieu-ung-chieu-${el}-day-du.png`));
      expect(a.equals(b), `${el}: ${yes ? "gói riêng lọt ra tờ công khai" : "che nhầm"}`).toBe(
        !yes,
      );
    }
  });

  it("nhóm 16 (giao diện): 9 mã, đúng 7 ô gói riêng (UI-01..05, 07, 08 ô C Sunnyside), tờ công khai KHÁC tờ đầy đủ", () => {
    const out = String(run.stdout);
    expect(out).toContain("16-giao-dien 9 mã (ô gói riêng: 7)");
    const a = fs.readFileSync(path.join(pub, "16-giao-dien.png"));
    const b = fs.readFileSync(path.join(priv, "16-giao-dien-day-du.png"));
    expect(a.length).toBeGreaterThan(10_000);
    expect(a.equals(b), "gói riêng lọt ra tờ công khai").toBe(false);
  });

  // CHỈ chạy khi DUYET_KIEM=1 (A, 25/11): tờ trong repo CỐ Ý đóng băng trong lúc người dùng duyệt (PR nội dung KHÔNG dựng lại tờ; B dựng lại MỘT LẦN lúc duyệt), nên so khớp
  // mặc định sẽ đỏ ở mọi PR thêm vật phẩm / chiêu. Chạy trước khi duyệt / sau khi đổi bố cục công cụ: `DUYET_KIEM=1 npx vitest run client/scripts/art/dung-bang-duyet.test.ts`.
  it.skipIf(process.env.DUYET_KIEM !== "1")(
    "MỌI tờ công khai trong repo (docs/art/huong-moi) == bản dựng lại từ mã (đổi bố cục công cụ mà quên dựng lại tờ cũ thì đỏ; chỉ chạy khi DUYET_KIEM=1)",
    () => {
      const repoDir = path.join(here, "..", "..", "..", "docs/art/huong-moi");
      const sheets = fs.readdirSync(pub).filter((f) => f.endsWith(".png"));
      expect(sheets.length).toBeGreaterThanOrEqual(22); // 4 (nhóm 10-13) + 6 (nhóm 14) + 10 (nhóm 15) + 1 (nhóm 16) + 1 (nhóm 17)
      for (const f of sheets) {
        const inRepo = fs.readFileSync(path.join(repoDir, f));
        expect(
          inRepo.equals(fs.readFileSync(path.join(pub, f))),
          `${f}: tờ trong repo LỆCH bản dựng lại: chạy lại dung-bang-duyet.py --groups 10,11,12,13,14,15,16,17 --md docs/art/huong-moi/DUYET_TUNG_PHAN.md`,
        ).toBe(true);
      }
    },
  );

  it("nhóm 14 (vật phẩm): từ sáu tờ trở lên, mỗi tờ <= 30 hàng, tổng đúng số vật phẩm; ô C (icon HOANTDZ, gói riêng) có ở mọi tờ có món hợp, tờ công khai KHÁC tờ đầy đủ đúng khi có ô riêng", () => {
    const out = String(run.stdout);
    const lines = out.split("\n").filter((l) => l.startsWith("ĐÃ DỰNG 14-vat-pham-"));
    expect(lines.length).toBeGreaterThanOrEqual(6); // số tờ tăng khi một nhóm vượt bội của 30 hàng (kinh quyển 59 -> 61 thành 3 tờ)
    let total = 0;
    let privTotal = 0;
    for (const l of lines) {
      const m = /ĐÃ DỰNG (14-vat-pham-[a-z-]+\d?) (\d+) mã \(ô gói riêng: (\d+)\)/.exec(l);
      expect(m, l).toBeTruthy();
      const rows = Number(m![2]);
      const priv_ = Number(m![3]);
      total += rows;
      privTotal += priv_;
      expect(rows, l).toBeLessThanOrEqual(30); // tờ không quá cao
      // mọi vật phẩm trừ NGUYÊN LIỆU quái có ô C (gói icon có đủ đan, phù, sách, trang bị 5 bậc); nguyên liệu chỉ nanh / xương / ngọc
      if (!m![1].includes("nguyen-lieu")) expect(priv_, l).toBe(rows);
      // tờ "-moi" = nguyên liệu MỚI sau mốc đóng băng 23/11 (vd Hóa Thần của Lang Hoang): gói icon riêng chưa có hình cho chúng nên không có ô C
      else if (!/-moi(-\d+)?$/.test(m![1])) expect(priv_, l).toBeGreaterThan(0);
      const a = fs.readFileSync(path.join(pub, `${m![1]}.png`));
      const b = fs.readFileSync(path.join(priv, `${m![1]}-day-du.png`));
      expect(
        a.equals(b),
        `${m![1]}: ô riêng ${priv_} nên tờ công khai ${priv_ ? "phải KHÁC" : "phải == "} tờ đầy đủ`,
      ).toBe(priv_ === 0);
    }
    expect(total).toBe(ITEMS.length);
    expect(privTotal).toBeGreaterThan(100);
  });

  it("nhóm 17 (nền): 13 mã, 39 ô gói riêng (3 phương án x 13), tờ công khai KHÁC tờ đầy đủ", () => {
    const out = String(run.stdout);
    const m = /ĐÃ DỰNG 17-nen (\d+) mã \(ô gói riêng: (\d+)\)/.exec(out);
    expect(m, "thiếu dòng nhóm 17").toBeTruthy();
    expect(Number(m![1])).toBeGreaterThanOrEqual(10);
    expect(Number(m![2])).toBe(Number(m![1]) * 3);
    const a = fs.readFileSync(path.join(pub, "17-nen.png"));
    const b = fs.readFileSync(path.join(priv, "17-nen-day-du.png"));
    expect(a.length).toBeGreaterThan(10_000);
    expect(a.equals(b), "gói riêng lọt ra tờ công khai").toBe(false);
  });

  it("RÒ RỈ: tờ công khai KHÔNG phụ thuộc điểm ảnh của gói riêng (thay MỌI ảnh dưới /mnt/data/assets-private bằng màu đặc, dựng lại: tờ công khai giữ nguyên từng byte)", () => {
    const pub2 = path.join(dir, "pub-magenta");
    const priv2 = path.join(dir, "priv-magenta");
    const prog = [
      "import importlib.util, sys",
      "sys.dont_write_bytecode = True",
      `spec = importlib.util.spec_from_file_location("m", ${JSON.stringify(SCRIPT)})`,
      "m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)",
      "from PIL import Image",
      "orig = m.load",
      "def fake(p):",
      "    im = orig(p)",
      "    return Image.new('RGBA', im.size, (255, 0, 255, 255)) if str(p).startswith('/mnt/data/assets-private/') else im",
      "m.load = fake",
      `sys.argv = ['x', '--groups', '10,11,12,13,14,15,16,17', '--public', ${JSON.stringify(pub2)}, '--private', ${JSON.stringify(priv2)}, '--names', ${JSON.stringify(namesFile)}]`,
      "m.main()",
    ].join("\n");
    const r = spawnSync("python3", ["-I", "-c", prog], { encoding: "utf8" });
    expect(r.status, String(r.stderr)).toBe(0);
    const sheets = fs.readdirSync(pub).filter((f) => f.endsWith(".png"));
    expect(sheets.length).toBeGreaterThanOrEqual(22);
    for (const f of sheets) {
      expect(
        fs.readFileSync(path.join(pub, f)).equals(fs.readFileSync(path.join(pub2, f))),
        `${f}: tờ công khai THAY ĐỔI khi ảnh gói riêng đổi = điểm ảnh gói riêng đã lọt ra tờ công khai`,
      ).toBe(true);
    }
    // đối chứng: tờ ĐẦY ĐỦ thì CÓ phụ thuộc (phép thử có nghĩa), ít nhất ở một tờ có ô gói riêng
    const fullDiffers = fs
      .readdirSync(priv)
      .filter((f) => f.endsWith("-day-du.png"))
      .some(
        (f) => !fs.readFileSync(path.join(priv, f)).equals(fs.readFileSync(path.join(priv2, f))),
      );
    expect(fullDiffers, "đối chứng: tờ đầy đủ phải đổi khi ảnh gói riêng đổi").toBe(true);
  }, 120_000);
});

// ---- duyet.json (QUYET_DINH_M3 mục 74): dữ liệu cho trang web duyệt đồ hoạ của Dev G ----
interface DuyetOpt {
  chu?: string;
  nguon: string;
  giay_phep?: string;
  goc_nhin?: string | null;
  chu_thich?: string;
  rieng: boolean;
  anh: string | null;
  co_hinh: boolean;
  co_goc: number[] | null;
  so_khung: number;
}
interface DuyetItem {
  ma: string;
  doi_tuong: string;
  moi: boolean;
  khuyen_nghi: string;
  hien_tai: DuyetOpt;
  phuong_an: DuyetOpt[];
}
interface DuyetGroup {
  id: string;
  kieu: string;
  ma: DuyetItem[];
}
interface DuyetJson {
  phien_ban: number;
  nguon: Record<string, { ten: string; giay_phep: string; rieng: boolean }>;
  nhom: DuyetGroup[];
}

describe("dung-bang-duyet.py: duyet.json cho trang web duyệt (mục 74), phần đọc tệp (chạy mọi máy)", () => {
  const repo = path.join(here, "..", "..", "..");
  const data = JSON.parse(
    fs.readFileSync(path.join(repo, "docs/art/huong-moi/duyet.json"), "utf8"),
  ) as DuyetJson;
  const md = fs.readFileSync(path.join(repo, "docs/art/huong-moi/DUYET_TUNG_PHAN.md"), "utf8");
  const items = data.nhom.flatMap((g) => g.ma.map((m) => ({ g, m })));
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

  it("hợp lệ: phiên bản 1, đủ 8 nhóm 10..17 (mỗi tờ ảnh một mục) đúng kiểu, mã duy nhất mang đúng tiền tố của kiểu nhóm", () => {
    expect(data.phien_ban).toBe(1);
    // `nhom` có MỘT mục cho MỖI tờ ảnh (nhóm 14 có 7 tờ, nhóm 15 có 10 tờ): id lặp lại, thứ tự nhóm 10..17
    expect([...new Set(data.nhom.map((g) => g.id))]).toEqual(Object.keys(KIEU));
    for (const g of data.nhom) expect(g.kieu, `nhóm ${g.id}`).toBe(KIEU[g.id]);
    const codes = items.map(({ m }) => m.ma);
    expect(new Set(codes).size, "mã trùng").toBe(codes.length);
    for (const { g, m } of items)
      expect(m.ma, `mã ${m.ma} ở nhóm ${g.id}`).toMatch(new RegExp(`^${g.kieu}-\\d+$`));
    expect(codes.length).toBeGreaterThanOrEqual(300);
  });

  it("mỗi mã có hình HIỆN TẠI và ĐÚNG ba phương án A / B / C theo thứ tự", () => {
    for (const { m } of items) {
      expect(
        m.phuong_an.map((o) => o.chu),
        m.ma,
      ).toEqual(["A", "B", "C"]);
      expect(m.hien_tai, m.ma).toBeTruthy();
      expect(m.doi_tuong.length, `${m.ma}: thiếu mô tả đối tượng`).toBeGreaterThan(2);
    }
  });

  it("mỗi TRÙM của game có ĐÚNG MỘT thẻ T-nn (CI canh: ca dựng thật bên dưới cần Pillow + /mnt/data nên CI bỏ qua; #2099 thêm hai trùm Hồ tộc mà quên thẻ nên ca đó đỏ cục bộ cho cả nhóm)", () => {
    const bosses = MONSTERS.filter((m) => m.boss).map((m) => m.name);
    const cards = items.filter(({ g }) => g.kieu === "T").map(({ m }) => m);
    const cardNames = cards.map((m) => m.doi_tuong);
    const fix =
      "PR thêm trùm phải dựng lại bảng duyệt: xem mẫu commit 38d22f83 và #2119 (dựng nhóm 10 + 13 vào thư mục tạm rồi ghép thẻ mới vào duyet.json, DUYET_TUNG_PHAN.md, 13-trum.png, catalog.test.ts)";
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

  it("tập mã KHỚP đúng tập mã của DUYET_TUNG_PHAN.md (không thừa / thiếu) và cờ `moi` khớp dấu MỚI trong tài liệu", () => {
    const rows = new Map<string, boolean>();
    for (const line of md.split("\n")) {
      const r = /^\| ((?:NV|NPC|Q|T|VP|HU|UI|NEN)-\d+) \|/.exec(line);
      if (r) rows.set(r[1], line.includes("MỚI (sau 23/11)"));
    }
    const jsonCodes = new Map(items.map(({ m }) => [m.ma, m.moi] as const));
    expect([...jsonCodes.keys()].sort()).toEqual([...rows.keys()].sort());
    for (const [ma, moi] of rows)
      expect(jsonCodes.get(ma), `${ma}: cờ moi lệch tài liệu`).toBe(moi);
  });

  it("ranh giới GIẤY PHÉP: bảng `nguon` đúng (bốn gói cấm phân phối lại là riêng, ba nguồn công khai thì không) và MỌI ô mang đúng cờ `rieng` của nguồn nó", () => {
    for (const k of ["wuxia", "sunny", "hicon", "bb"]) expect(data.nguon[k]?.rieng, k).toBe(true);
    for (const k of ["cur", "ninja", "xian"]) expect(data.nguon[k]?.rieng, k).toBe(false);
    for (const { m } of items)
      for (const o of [m.hien_tai, ...m.phuong_an])
        expect(o.rieng, `${m.ma}/${o.chu ?? "hien-tai"} nguồn ${o.nguon}`).toBe(
          data.nguon[o.nguon].rieng,
        );
  });

  it("NV-02 (nữ): hình HIỆN TẠI có thật (game ĐANG chạy thân nữ Xianxia `me-nu`), ghi NHÌN NGANG + xuống = phải / lên = trái; hai khung nguồn có trong gói atlas:than_xianxia; NV-01 ghi chibi nam là bản đang chạy (thư A 05/12)", () => {
    const cur = items.find(({ m }) => m.ma === "NV-02")!.m.hien_tai;
    expect(
      cur.co_hinh,
      "thẻ NV-02 không được ghi 'chưa có nhân vật nữ' khi game đã chạy thân nữ",
    ).toBe(true);
    expect(cur.anh).toBe("duyet/NV-02/hien-tai.png");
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
    expect(nam.chu_thich).toMatch(/ĐANG chạy.*\?than_nam/);
  });

  it("đường dẫn ảnh luôn TƯƠNG ĐỐI thư mục preview riêng (duyet/<mã>/<hien-tai|A|B|C>.png), không bao giờ đường dẫn tuyệt đối hay vào repo; ô không hình có anh null", () => {
    const raw = fs.readFileSync(path.join(repo, "docs/art/huong-moi/duyet.json"), "utf8");
    // `/mnt/data` chỉ được nhắc ở lời ghi chú đầu tệp (nơi để ảnh), KHÔNG ở đường dẫn ảnh nào
    expect(raw.split("\n").filter((l) => l.includes("/mnt/data/")).length).toBe(1);
    for (const { m } of items) {
      for (const [tag, o] of [
        ["hien-tai", m.hien_tai] as const,
        ...m.phuong_an.map((p) => [p.chu as string, p] as const),
      ]) {
        if (o.co_hinh) {
          expect(o.anh, `${m.ma}/${tag}`).toBe(`duyet/${m.ma}/${tag}.png`);
          expect(o.co_goc?.length, `${m.ma}/${tag} co_goc`).toBe(2);
          expect(o.co_goc?.every((n) => n > 0)).toBe(true);
          expect(o.so_khung, `${m.ma}/${tag} so_khung`).toBeGreaterThanOrEqual(1);
        } else {
          expect(o.anh, `${m.ma}/${tag}`).toBeNull();
          expect(o.co_goc).toBeNull();
        }
      }
    }
  });
});

describe("dung-bang-duyet.py: duyet.json DỰNG THẬT (cần Pillow + gói ở /mnt/data)", () => {
  const repo = path.join(here, "..", "..", "..");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-duyet-json-"));
  afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

  it.skipIf(!can)(
    "dựng lại nhóm 10 và 13 ra ĐÚNG các mục trong docs/art/huong-moi/duyet.json (tất định); ảnh cắt riêng có thật, kể cả ô gói riêng, và CHỈ ở thư mục preview",
    () => {
      const jsonOut = path.join(tmp, "duyet.json");
      const pub = path.join(tmp, "pub");
      const priv = path.join(tmp, "priv");
      const preview = path.join(tmp, "preview");
      const ma = path.join(tmp, "ma.json");
      fs.copyFileSync(path.join(repo, "docs/art/huong-moi/ma-co-dinh.json"), ma);
      const r = spawnSync(
        "python3",
        [
          "-I",
          SCRIPT,
          "--groups",
          "10,13",
          "--public",
          pub,
          "--private",
          priv,
          "--ma",
          ma,
          "--json",
          jsonOut,
          "--anh-dir",
          preview,
        ],
        { encoding: "utf8", cwd: repo },
      );
      expect(r.status, r.stderr).toBe(0);
      const fresh = JSON.parse(fs.readFileSync(jsonOut, "utf8")) as DuyetJson;
      const repoData = JSON.parse(
        fs.readFileSync(path.join(repo, "docs/art/huong-moi/duyet.json"), "utf8"),
      ) as DuyetJson;
      const byCode = new Map(repoData.nhom.flatMap((g) => g.ma).map((m) => [m.ma, m] as const));
      const freshItems = fresh.nhom.flatMap((g) => g.ma);
      expect(freshItems.map((m) => m.ma)).toEqual([
        "NV-01",
        "NV-02",
        "NV-03",
        "NV-04",
        // một mã T-nn cho MỖI trùm hiện có (không viết cứng số trùm: Thanh Xà của #1445 là T-05)
        ...MONSTERS.filter((m) => m.boss).map((_, i) => `T-${String(i + 1).padStart(2, "0")}`),
      ]);
      for (const m of freshItems) expect(m, m.ma).toEqual(byCode.get(m.ma));
      // ô của gói riêng (Wuxia RTS ở NV-01 B): CÓ ảnh cắt riêng trong thư mục preview, và KHÔNG có trong tờ / thư mục công khai
      const nv01 = freshItems.find((m) => m.ma === "NV-01")!;
      const b = nv01.phuong_an.find((o) => o.chu === "B")!;
      expect(b.rieng).toBe(true);
      expect(b.co_hinh).toBe(true);
      const png = fs.readFileSync(path.join(preview, b.anh as string));
      expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      const publicFiles = fs.readdirSync(pub, { recursive: true }).map(String);
      expect(
        publicFiles.every((f) => !f.includes("duyet/")),
        "ảnh cắt riêng không được vào thư mục công khai",
      ).toBe(true);
    },
    240_000,
  );
});
