// Khung kiểm danh mục cảnh quan theo bản đồ (QUYET_DINH_M3 mục 84, `docs/canh-quan/README.md`).
// Tệp `docs/canh-quan/<id>.md` do D / G điền; test này đọc máy để khung không trôi (cột, giá trị, số lượng, tham chiếu
// cụm, chữ Hán / chữ cấm). Hàm kiểm `canhQuanViolations` là THUẦN (chạy được đột biến bằng chuỗi); ở đây chỉ kiểm khung,
// KHÔNG kiểm "đủ 13 bản đồ" (A thêm khi D và G xong).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { bannedViolations } from "./glossary-banned";
import { CLOSED_MAPS, DUNGEON_MAPS, LINH_HU_MAP_ID, MAPS } from "./map";

const here = dirname(fileURLToPath(import.meta.url));
const DIR = resolve(here, "../../docs/canh-quan");

const CJK = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u3000-\u303F\uFF00-\uFFEF]/;

/** Đầu mục theo đúng thứ tự trong tệp. */
const SECTIONS = [
  "Bảng màu",
  "Cây",
  "Thảm thực vật",
  "Cảnh",
  "Lớp xa và hiệu ứng",
  "Cụm",
  "Cảm hứng",
] as const;

const HEADERS: Record<string, readonly string[]> = {
  "Bảng màu": ["Vai", "Màu", "Dùng cho"],
  Cây: [
    "id",
    "Tên",
    "Dáng",
    "Chân",
    "Cao",
    "Chặn",
    "Biến thể",
    "Mật độ",
    "Mọc ở",
    "Ưu tiên",
    "Ghi chú",
  ],
  "Thảm thực vật": ["id", "Tên", "Loại", "Biến thể", "Mật độ", "Mọc ở", "Ưu tiên", "Ghi chú"],
  Cảnh: ["id", "Tên", "Loại", "Chân", "Cao", "Chặn", "Mật độ", "Mọc ở", "Ưu tiên", "Ghi chú"],
  "Lớp xa và hiệu ứng": ["id", "Tên", "Loại", "Hạt", "Ưu tiên", "Ghi chú"],
  Cụm: ["id", "Tên", "Gồm", "Ở đâu", "Cỡ cụm", "Ghi chú"],
};

/** Nhóm trong `id` ứng với từng bảng. */
const GROUP: Record<string, string> = {
  Cây: "cay",
  "Thảm thực vật": "tham",
  Cảnh: "canh",
  "Lớp xa và hiệu ứng": "",
  Cụm: "cum",
};

const DANG = [
  "co_thu",
  "vua",
  "non",
  "tung_bach",
  "truc",
  "lieu",
  "hoa_no",
  "kho",
  "linh_moc",
  "khac",
];
const LOAI_THAM = [
  "co",
  "bui",
  "hoa",
  "duong_xi",
  "nam",
  "reu",
  "lau_so",
  "sen",
  "linh_thao",
  "khac",
];
const LOAI_CANH = [
  "da_tang",
  "vach",
  "thac_suoi",
  "cau",
  "bia",
  "tuong",
  "dinh_lau",
  "den_da",
  "cong",
  "tan_tich",
  "khac",
];
const LOAI_XA_FX = ["xa", "hieu_ung"];
const CHAN = ["1x1", "2x1", "1x2", "2x2", "3x3"];
const CHAN_BLOCK = ["co", "khong"];
const MAT_DO = ["hiem", "vua", "day"];
const MOC_O = [
  "co",
  "co_cao",
  "dat",
  "cat",
  "ven_nuoc",
  "xa_nuoc",
  "nuoc",
  "can_da",
  "bo_duong",
  "trong_tran",
  "ngoai_tran",
  "gan_cong",
  "moi_noi",
];
const HAT = [
  "petals",
  "ash",
  "spirit",
  "wisp",
  "snow",
  "dust",
  "ember",
  "mist",
  "sand",
  "ashrain",
  "glow",
  "firefly",
  "miasma",
  "moi",
  "-",
];
const O_DAU = ["quanh_tran", "doc_duong", "ven_nuoc", "gan_cong", "gan_hang", "bo_ven", "rai_rac"];

interface Quota {
  cay: number;
  cayDang: number;
  cayRieng: number;
  tham: number;
  thamLoai: number;
  canh: number;
  canhLoai: number;
  xaFx: number;
  xa: number;
  fx: number;
  cum: number;
}
const QUOTA_THUONG: Quota = {
  cay: 6,
  cayDang: 4,
  cayRieng: 3,
  tham: 8,
  thamLoai: 5,
  canh: 6,
  canhLoai: 4,
  xaFx: 4,
  xa: 1,
  fx: 2,
  cum: 3,
};
const QUOTA_BI_CANH: Quota = {
  cay: 4,
  cayDang: 3,
  cayRieng: 2,
  tham: 5,
  thamLoai: 3,
  canh: 4,
  canhLoai: 3,
  xaFx: 3,
  xa: 1,
  fx: 1,
  cum: 2,
};
const TONG_TOI_DA_THUONG = 40;
const TONG_TOI_DA_BI_CANH = 30;

type Row = Record<string, string>;
interface Table {
  header: string[];
  rows: Row[];
  errors: string[];
}

function cells(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim().replace(/^`(.*)`$/, "$1"));
}

/** Tách tệp thành các mục `## <tên>` (nội dung thô, không gồm dòng đầu mục). */
function splitSections(text: string): { names: string[]; body: Map<string, string> } {
  const names: string[] = [];
  const body = new Map<string, string>();
  let cur: string | null = null;
  let buf: string[] = [];
  const flush = () => {
    if (cur !== null) body.set(cur, buf.join("\n"));
  };
  for (const line of text.split("\n")) {
    const m = /^## (.+?)\s*$/.exec(line);
    if (m) {
      flush();
      cur = m[1];
      names.push(cur);
      buf = [];
    } else if (cur !== null) buf.push(line);
  }
  flush();
  return { names, body };
}

function parseTable(name: string, raw: string): Table {
  const lines = raw.split("\n").filter((l) => l.trim().startsWith("|"));
  const errors: string[] = [];
  if (lines.length < 2)
    return { header: [], rows: [], errors: [`${name}: thiếu bảng (cần dòng đầu cột + dòng ngăn)`] };
  const header = cells(lines[0]);
  const want = HEADERS[name];
  if (header.join("|") !== want.join("|"))
    errors.push(
      `${name}: đầu cột phải đúng "${want.join(" | ")}", đang là "${header.join(" | ")}"`,
    );
  if (!/^\|?[\s:|-]+\|?$/.test(lines[1]))
    errors.push(`${name}: dòng thứ hai của bảng phải là dòng ngăn (---)`);
  const rows: Row[] = [];
  for (const l of lines.slice(2)) {
    const c = cells(l);
    if (c.length !== want.length) {
      errors.push(`${name}: dòng "${c[0] ?? ""}" có ${c.length} ô, cần ${want.length}`);
      continue;
    }
    rows.push(Object.fromEntries(want.map((h, i) => [h, c[i]])));
  }
  return { header, rows, errors };
}

function oneOf(
  errors: string[],
  where: string,
  col: string,
  v: string,
  allowed: readonly string[],
): void {
  if (!allowed.includes(v))
    errors.push(`${where}: cột ${col} = "${v}" không hợp lệ (cho phép ${allowed.join(" / ")})`);
}

function checkCommon(
  errors: string[],
  mapId: string,
  name: string,
  r: Row,
  seen: Set<string>,
): void {
  const where = `${name} "${r["id"]}"`;
  const group = GROUP[name];
  const idRe = group
    ? new RegExp(`^${mapId}\\.${group}\\.[a-z0-9_]+$`)
    : new RegExp(`^${mapId}\\.(xa|fx)\\.[a-z0-9_]+$`);
  if (!idRe.test(r["id"]))
    errors.push(`${where}: id phải dạng ${mapId}.${group || "xa|fx"}.<slug>`);
  if (seen.has(r["id"])) errors.push(`${where}: id trùng`);
  seen.add(r["id"]);
  if (r["Tên"] !== undefined) {
    const words = r["Tên"].split(/\s+/).filter(Boolean);
    if (words.length < 1 || words.length > 5) errors.push(`${where}: Tên phải 1-5 từ`);
  }
  if (r["Ghi chú"] !== undefined && r["Ghi chú"].length < 10)
    errors.push(`${where}: Ghi chú phải >= 10 ký tự`);
  if (r["Ưu tiên"] !== undefined) oneOf(errors, where, "Ưu tiên", r["Ưu tiên"], ["1", "2", "3"]);
  if (r["Mật độ"] !== undefined) oneOf(errors, where, "Mật độ", r["Mật độ"], MAT_DO);
  if (r["Biến thể"] !== undefined && !/^[1-4](: .+)?$/.test(r["Biến thể"]))
    errors.push(`${where}: Biến thể phải dạng "N" hoặc "N: tên, tên" với N 1-4`);
  if (r["Mọc ở"] !== undefined) {
    const parts = r["Mọc ở"].split(",").map((s) => s.trim());
    for (const p of parts) oneOf(errors, where, "Mọc ở", p, MOC_O);
    if (new Set(parts).size !== parts.length) errors.push(`${where}: Mọc ở lặp giá trị`);
    // Giá trị loại trừ nhau (cách hiểu ở README, A chốt 17/12): bộ rải đọc HOẶC trong nhóm, VÀ giữa các nhóm, nên các tổ hợp này không bao giờ khớp ô nào hoặc vô nghĩa
    const tileKinds = ["co", "co_cao", "dat", "cat", "nuoc"];
    if (parts.includes("moi_noi") && parts.some((p) => tileKinds.includes(p)))
      errors.push(
        `${where}: Mọc ở không ghép moi_noi với loại ô khác (moi_noi đã là mọi ô đi được)`,
      );
    if (parts.includes("trong_tran") && parts.includes("ngoai_tran"))
      errors.push(`${where}: Mọc ở không ghép trong_tran với ngoai_tran`);
    // lòng trấn toàn T.Stone (shared/src/map.ts): `trong_tran` + loại ô (co / co_cao / dat / cat / nuoc) không bao giờ khớp ô nào; muốn mọi ô trong trấn thì `moi_noi, trong_tran`
    if (parts.includes("trong_tran") && parts.some((p) => tileKinds.includes(p)))
      errors.push(
        `${where}: Mọc ở không ghép trong_tran với loại ô (lòng trấn toàn đá lát): dùng moi_noi, trong_tran`,
      );
  }
  if (r["Chân"] !== undefined) oneOf(errors, where, "Chân", r["Chân"], CHAN);
  if (r["Chặn"] !== undefined) oneOf(errors, where, "Chặn", r["Chặn"], CHAN_BLOCK);
  if (r["Cao"] !== undefined && !/^[1-8]$/.test(r["Cao"]))
    errors.push(`${where}: Cao phải số nguyên 1-8`);
}

export interface CanhQuanDoc {
  /** Tên cây (đã chuẩn hoá thường) để kiểm "tên riêng" xuyên bản đồ. */
  treeNames: string[];
}

/** Kiểm một tệp `<mapId>.md`. Trả danh sách lỗi (rỗng = sạch) và tên cây để kiểm chéo. */
export function canhQuanViolations(
  mapId: string,
  text: string,
  dungeon: boolean,
): { errors: string[]; doc: CanhQuanDoc } {
  const errors: string[] = [];
  const doc: CanhQuanDoc = { treeNames: [] };
  const first = text.split("\n")[0] ?? "";
  if (!new RegExp(`^# Cảnh quan: .+ \\(\`${mapId}\`\\)$`).test(first))
    errors.push(`dòng đầu phải là "# Cảnh quan: <Tên> (\`${mapId}\`)"`);
  if (!/^> Không khí: .{20,}/m.test(text))
    errors.push('thiếu dòng "> Không khí: ..." (>= 20 ký tự)');
  if (CJK.test(text)) errors.push("có chữ Hán / CJK");
  for (const v of bannedViolations(text)) errors.push(`chữ cấm: ${v}`);

  const { names, body } = splitSections(text);
  if (names.join("|") !== SECTIONS.join("|")) {
    errors.push(`các mục phải đúng thứ tự: ${SECTIONS.join(" / ")}; đang là: ${names.join(" / ")}`);
    return { errors, doc };
  }
  const q = dungeon ? QUOTA_BI_CANH : QUOTA_THUONG;
  const tables: Record<string, Table> = {};
  for (const name of SECTIONS) {
    if (name === "Cảm hứng") continue;
    const t = parseTable(name, body.get(name) ?? "");
    tables[name] = t;
    for (const e of t.errors) errors.push(e);
  }
  if ((body.get("Cảm hứng") ?? "").replace(/\s+/g, " ").trim().length < 40)
    errors.push("mục Cảm hứng phải >= 40 ký tự");

  const seen = new Set<string>();
  const sub = (name: string, n: number, what: string) => {
    if (tables[name].rows.length < n)
      errors.push(`${name}: cần >= ${n} dòng ${what}, đang ${tables[name].rows.length}`);
  };

  // Bảng màu
  sub("Bảng màu", 3, "(vai màu)");
  for (const r of tables["Bảng màu"].rows) {
    if (!/^#[0-9a-fA-F]{6}$/.test(r["Màu"]))
      errors.push(`Bảng màu "${r["Vai"]}": Màu phải dạng #rrggbb`);
  }

  // Cây
  for (const r of tables["Cây"].rows) {
    checkCommon(errors, mapId, "Cây", r, seen);
    oneOf(errors, `Cây "${r["id"]}"`, "Dáng", r["Dáng"], DANG);
    if (r["Chặn"] === "khong" && r["Dáng"] === "co_thu")
      errors.push(`Cây "${r["id"]}": cổ thụ phải Chặn=co`);
  }
  sub("Cây", q.cay, "cây");
  const tenCay = new Set<string>();
  for (const r of tables["Cây"].rows) {
    const ten = r["Tên"].toLowerCase();
    if (tenCay.has(ten))
      errors.push(
        `Cây "${r["id"]}": Tên "${r["Tên"]}" trùng một dòng Cây khác (biến thể màu ghi ở cột Biến thể)`,
      );
    tenCay.add(ten);
  }
  const dang = new Set(tables["Cây"].rows.map((r) => r["Dáng"]));
  if (dang.size < q.cayDang)
    errors.push(`Cây: cần >= ${q.cayDang} Dáng khác nhau, đang ${dang.size}`);
  doc.treeNames = tables["Cây"].rows.map((r) => r["Tên"].toLowerCase());

  // Thảm
  for (const r of tables["Thảm thực vật"].rows) {
    checkCommon(errors, mapId, "Thảm thực vật", r, seen);
    oneOf(errors, `Thảm "${r["id"]}"`, "Loại", r["Loại"], LOAI_THAM);
  }
  sub("Thảm thực vật", q.tham, "thảm");
  const loaiTham = new Set(tables["Thảm thực vật"].rows.map((r) => r["Loại"]));
  if (loaiTham.size < q.thamLoai)
    errors.push(`Thảm thực vật: cần >= ${q.thamLoai} Loại khác nhau, đang ${loaiTham.size}`);

  // Cảnh
  for (const r of tables["Cảnh"].rows) {
    checkCommon(errors, mapId, "Cảnh", r, seen);
    oneOf(errors, `Cảnh "${r["id"]}"`, "Loại", r["Loại"], LOAI_CANH);
  }
  sub("Cảnh", q.canh, "cảnh");
  const loaiCanh = new Set(tables["Cảnh"].rows.map((r) => r["Loại"]));
  if (loaiCanh.size < q.canhLoai)
    errors.push(`Cảnh: cần >= ${q.canhLoai} Loại khác nhau, đang ${loaiCanh.size}`);

  // Lớp xa và hiệu ứng
  const xaFx = tables["Lớp xa và hiệu ứng"].rows;
  for (const r of xaFx) {
    checkCommon(errors, mapId, "Lớp xa và hiệu ứng", r, seen);
    const where = `Lớp xa và hiệu ứng "${r["id"]}"`;
    oneOf(errors, where, "Loại", r["Loại"], LOAI_XA_FX);
    oneOf(errors, where, "Hạt", r["Hạt"], HAT);
    const want = r["Loại"] === "xa" ? "xa" : "fx";
    if (!r["id"].startsWith(`${mapId}.${want}.`))
      errors.push(`${where}: Loại=${r["Loại"]} thì id phải ${mapId}.${want}.<slug>`);
    if (r["Loại"] === "xa" && r["Hạt"] !== "-") errors.push(`${where}: lớp xa thì Hạt phải là "-"`);
    if (r["Loại"] === "hieu_ung" && r["Hạt"] === "-")
      errors.push(`${where}: hiệu ứng thì Hạt phải là WeatherKind hoặc "moi"`);
  }
  sub("Lớp xa và hiệu ứng", q.xaFx, "lớp xa / hiệu ứng");
  if (xaFx.filter((r) => r["Loại"] === "xa").length < q.xa)
    errors.push(`Lớp xa và hiệu ứng: cần >= ${q.xa} dòng xa`);
  if (xaFx.filter((r) => r["Loại"] === "hieu_ung").length < q.fx)
    errors.push(`Lớp xa và hiệu ứng: cần >= ${q.fx} dòng hiệu ứng`);

  // Cụm
  const allIds = new Set<string>([
    ...tables["Cây"].rows.map((r) => r["id"]),
    ...tables["Thảm thực vật"].rows.map((r) => r["id"]),
    ...tables["Cảnh"].rows.map((r) => r["id"]),
    ...xaFx.map((r) => r["id"]),
  ]);
  for (const r of tables["Cụm"].rows) {
    checkCommon(errors, mapId, "Cụm", r, seen);
    const where = `Cụm "${r["id"]}"`;
    oneOf(errors, where, "Ở đâu", r["Ở đâu"], O_DAU);
    const m = /^(\d+)-(\d+)$/.exec(r["Cỡ cụm"]);
    if (!m || +m[1] < 1 || +m[1] > +m[2] || +m[2] > 24)
      errors.push(`${where}: Cỡ cụm phải dạng a-b với 1 <= a <= b <= 24`);
    const parts = r["Gồm"].split(";").map((s) => s.trim());
    if (parts.length < 2) errors.push(`${where}: Gồm cần >= 2 id`);
    for (const p of parts)
      if (!allIds.has(p)) errors.push(`${where}: Gồm trỏ tới id không có trong tệp: "${p}"`);
  }
  sub("Cụm", q.cum, "cụm");

  // Ưu tiên 1 và tổng
  for (const name of ["Cây", "Thảm thực vật", "Cảnh"]) {
    const p1 = tables[name].rows.filter((r) => r["Ưu tiên"] === "1").length;
    if (p1 < 2) errors.push(`${name}: cần >= 2 dòng Ưu tiên 1, đang ${p1}`);
  }
  // Chữ ký (loài x biến thể) của vật CHẶN 1x1 ưu tiên 1: ở bậc Thấp chỉ có chúng, và bộ rải chống lặp (không quá 2 giống hệt liền nhau, V6 của #2158) cần >= 3 chữ ký mỗi nhóm.
  const chanMotUuTien = (name: string) =>
    tables[name].rows.filter(
      (r) => r["Chặn"] === "co" && r["Chân"] === "1x1" && r["Ưu tiên"] === "1",
    );
  // Chỉ loài MỌC ĐƯỢC GIỮA RỪNG mới tính (B gặp ở `han_van`, 18/12): cột `Mọc ở` của vật CHẶN có nhóm kề ô (`ven_nuoc` / `can_da` / `bo_duong`) hoặc nhóm vị trí hẹp
  // (`gan_cong` / `trong_tran`) chỉ cho mọc ở chỗ đó (`growsOk`, `client/src/gfx/scenery/scenery-grid.ts`), nên ô cây giữa rừng chỉ còn loài KHÔNG kén; thiếu thì
  // `dung-canh-quan.test.ts` đỏ V6 "vật giống hệt liền nhau" MUỘN, lúc sinh `scenery.json`. Bảng Cảnh giữ luật cũ (mọi dòng chặn 1x1 ưu tiên 1).
  const KEN_O = ["ven_nuoc", "can_da", "bo_duong", "gan_cong", "trong_tran"];
  const mocGiuaRung = (r: Record<string, string>) =>
    !(r["Mọc ở"] ?? "")
      .split(",")
      .map((x) => x.trim())
      .some((x) => KEN_O.includes(x));
  const chuKyCay = chanMotUuTien("Cây")
    .filter(mocGiuaRung)
    .reduce((n, r) => n + Number(/^[1-4]/.exec(r["Biến thể"])?.[0] ?? 1), 0);
  if (chuKyCay < 3)
    errors.push(
      `Cây: cần >= 3 chữ ký (loài x biến thể) Chặn=co, Chân=1x1, Ưu tiên 1 MỌC ĐƯỢC GIỮA RỪNG (Mọc ở không có ${KEN_O.join(" / ")}), đang ${chuKyCay}`,
    );
  const chuKyCanh = chanMotUuTien("Cảnh").length; // bảng Cảnh không có cột Biến thể: mỗi dòng một chữ ký
  if (chuKyCanh > 0 && chuKyCanh < 3)
    errors.push(
      `Cảnh: đá / vật chặn 1x1 Ưu tiên 1 phải không có dòng nào hoặc >= 3 dòng, đang ${chuKyCanh}`,
    );
  // Bốn luật mà bộ dựng `scenery.json` (`client/scripts/canh-quan-md.mjs`, B) canh khi sinh: đưa vào ĐÂY để md của D / G đỏ ngay ở PR của họ thay vì đỏ muộn lúc
  // sinh gói (B báo ở #2173: md THẬT đầu tiên qua test khung mà vẫn dính cả ba lỗi đầu).
  for (const r of tables["Cây"].rows) {
    // cây là vật chặn: vật trang trí thuần hình ghi ở bảng Thảm thực vật
    if (r["Chặn"] !== "co")
      errors.push(`Cây "${r.id}": cây phải Chặn=co (hình thuần ghi ở bảng Thảm thực vật)`);
    // vật chặn Cao 1 vào lớp ô (chưa có hình tới L4): cả bản đồ giữ cây mặc định (E2E `e2e:canh-quan` bắt ở lac_ha)
    if (Number(r["Cao"]) < 2)
      errors.push(`Cây "${r.id}": cây (vật chặn) phải Cao >= 2 tới khi có hình lớp ô (L4)`);
  }
  for (const r of tables["Cảnh"].rows)
    // `sanitizeScenery` cấm vật KHÔNG chặn cao >= 3 (người đi xuyên qua biến mất giữa tán)
    if (r["Chặn"] === "khong" && Number(r["Cao"]) >= 3)
      errors.push(`Cảnh "${r.id}": vật Chặn=khong không được Cao >= 3 (cho Chặn=co hoặc hạ Cao)`);
  // Khuôn chặn (Cây, hoặc Cảnh Chặn=co, theo Chân) cần >= 1 dòng Ưu tiên 1: bậc Thấp chỉ vẽ Ưu tiên 1 mà vị trí khuôn không đổi theo bậc, thiếu thì ô chặn của khuôn đó bỏ trống
  const khuonChan = new Map<string, boolean>();
  for (const name of ["Cây", "Cảnh"] as const)
    for (const r of tables[name].rows) {
      if (r["Chặn"] !== "co") continue;
      const key = `${name} Chân ${r["Chân"]}`;
      khuonChan.set(key, (khuonChan.get(key) ?? false) || r["Ưu tiên"] === "1");
    }
  for (const [key, co] of khuonChan)
    if (!co) errors.push(`${key}: khuôn chặn này chưa có dòng Ưu tiên 1 nào`);
  const tong =
    tables["Cây"].rows.length + tables["Thảm thực vật"].rows.length + tables["Cảnh"].rows.length;
  const tran = dungeon ? TONG_TOI_DA_BI_CANH : TONG_TOI_DA_THUONG;
  if (tong > tran) errors.push(`Cây + Thảm + Cảnh = ${tong} dòng, trần ${tran}`);
  return { errors, doc };
}

/** Tên cây của MỘT bản đồ mà không bản đồ nào khác trong `all` dùng. */
export function treeNamesUnique(mapId: string, all: Map<string, CanhQuanDoc>): string[] {
  const others = new Set<string>();
  for (const [id, d] of all) if (id !== mapId) for (const n of d.treeNames) others.add(n);
  // khử trùng: hai dòng cùng Tên chỉ đếm là MỘT tên riêng (nit của C ở #2143)
  return [...new Set(all.get(mapId)?.treeNames ?? [])].filter((n) => !others.has(n));
}

// ---------------------------------------------------------------------------------------------------------------------
// Mẫu hợp lệ dựng bằng mã (dùng cho test hàm kiểm + đột biến)

function table(head: readonly string[], rows: string[][]): string {
  return [
    `| ${head.join(" | ")} |`,
    `|${head.map(() => "---").join("|")}|`,
    ...rows.map((r) => `| ${r.join(" | ")} |`),
  ].join("\n");
}

const GHI = "Dáng thấp, màu dịu, nhận ra từ xa";

export function sampleDoc(
  id: string,
  dungeon = false,
  tweak: (s: Record<string, string[][]>) => void = () => {},
): string {
  const n = dungeon ? 4 : 6;
  const dang = ["co_thu", "tung_bach", "truc", "kho", "lieu", "non"];
  const cay = Array.from({ length: n }, (_, i) => [
    `${id}.cay.c${i}`,
    `Cây số ${i}`,
    dang[i % dang.length],
    "1x1",
    "3",
    "co",
    "2: sáng, tối",
    "vua",
    "co, dat",
    i < 2 ? "1" : "2",
    GHI,
  ]);
  const loaiTham = ["co", "bui", "hoa", "nam", "reu", "duong_xi", "lau_so", "sen"];
  const m = dungeon ? 5 : 8;
  const tham = Array.from({ length: m }, (_, i) => [
    `${id}.tham.t${i}`,
    `Thảm ${i}`,
    loaiTham[i % loaiTham.length],
    "2",
    "day",
    "co",
    i < 2 ? "1" : "2",
    GHI,
  ]);
  const loaiCanh = ["da_tang", "vach", "bia", "den_da", "cau", "tan_tich"];
  const k = dungeon ? 4 : 6;
  const canh = Array.from({ length: k }, (_, i) => [
    `${id}.canh.k${i}`,
    `Cảnh ${i}`,
    loaiCanh[i % loaiCanh.length],
    "1x1",
    "2",
    "co",
    "hiem",
    "can_da",
    i < 3 ? "1" : "3",
    GHI,
  ]);
  const xaFx = [
    [`${id}.xa.nui`, "Núi mây", "xa", "-", "2", GHI],
    [`${id}.fx.suong`, "Sương mỏng", "hieu_ung", "mist", "1", GHI],
    [`${id}.fx.la`, "Lá bay", "hieu_ung", "petals", "2", GHI],
    [`${id}.fx.sang`, "Linh khí", "hieu_ung", "moi", "3", GHI],
  ];
  const cum = [
    [`${id}.cum.a`, "Cụm A", `${id}.cay.c0; ${id}.tham.t0`, "quanh_tran", "3-6", GHI],
    [`${id}.cum.b`, "Cụm B", `${id}.canh.k0; ${id}.tham.t1`, "gan_cong", "2-4", GHI],
    [`${id}.cum.c`, "Cụm C", `${id}.cay.c1; ${id}.canh.k1`, "rai_rac", "4-8", GHI],
  ];
  const s: Record<string, string[][]> = {
    mau: [
      ["Nền", "#3a5a40", "cỏ"],
      ["Cây", "#2d4a33", "tán"],
      ["Đá", "#8a8d91", "đá"],
    ],
    cay,
    tham,
    canh,
    xaFx,
    cum,
  };
  tweak(s);
  return [
    `# Cảnh quan: Bản đồ thử (\`${id}\`)`,
    "",
    "> Không khí: nền xanh dịu, sương mỏng trôi ngang, cảm giác yên tĩnh khi đi dọc đường.",
    "",
    "## Bảng màu",
    table(HEADERS["Bảng màu"], s.mau),
    "",
    "## Cây",
    table(HEADERS["Cây"], s.cay),
    "",
    "## Thảm thực vật",
    table(HEADERS["Thảm thực vật"], s.tham),
    "",
    "## Cảnh",
    table(HEADERS["Cảnh"], s.canh),
    "",
    "## Lớp xa và hiệu ứng",
    table(HEADERS["Lớp xa và hiệu ứng"], s.xaFx),
    "",
    "## Cụm",
    table(HEADERS["Cụm"], s.cum),
    "",
    "## Cảm hứng",
    "Mô-típ chung của thể loại: núi xa phủ mây, đường đá dẫn lên đình nhỏ, cây cổ thụ bên suối.",
    "",
  ].join("\n");
}

// ---------------------------------------------------------------------------------------------------------------------

// tên nhân vật của truyện khác dựng từ hai nửa: tệp này không được chứa nguyên tên (client/src/no-foreign-names.test.ts quét shared/src)
const FOREIGN = ["Hàn", "Lập"].join(" ");

const KNOWN_IDS = [...MAPS, ...CLOSED_MAPS, ...DUNGEON_MAPS].map((m) => m.id);

describe("khung danh mục cảnh quan: hàm kiểm", () => {
  const sach = (t: string, dungeon = false) => canhQuanViolations("zz", t, dungeon).errors;

  it("mẫu hợp lệ (bản đồ thường và bí cảnh) không có lỗi", () => {
    expect(sach(sampleDoc("zz"))).toEqual([]);
    expect(sach(sampleDoc("zz", true), true)).toEqual([]);
  });

  it("bản đồ thường đòi nhiều hơn bí cảnh (mẫu bí cảnh không qua khung thường)", () => {
    expect(sach(sampleDoc("zz", true)).length).toBeGreaterThan(0);
  });

  it("bắt id sai nhóm / trùng / sai bản đồ", () => {
    expect(sach(sampleDoc("zz", false, (s) => (s.cay[0][0] = "zz.tham.c0"))).join("\n")).toMatch(
      /id phải dạng zz\.cay/,
    );
    expect(sach(sampleDoc("zz", false, (s) => (s.cay[1][0] = s.cay[0][0]))).join("\n")).toMatch(
      /id trùng/,
    );
    expect(sach(sampleDoc("zz", false, (s) => (s.cay[0][0] = "yy.cay.c0"))).join("\n")).toMatch(
      /id phải dạng/,
    );
  });

  it("bắt giá trị ngoài danh sách (dáng, chân, chặn, mật độ, mọc ở, ưu tiên, biến thể, cao)", () => {
    const loi = (tweak: (s: Record<string, string[][]>) => void) =>
      sach(sampleDoc("zz", false, tweak)).join("\n");
    expect(loi((s) => (s.cay[0][2] = "baobab"))).toMatch(/Dáng = "baobab"/);
    expect(loi((s) => (s.cay[0][3] = "4x4"))).toMatch(/Chân = "4x4"/);
    expect(loi((s) => (s.cay[0][5] = "may"))).toMatch(/Chặn = "may"/);
    expect(loi((s) => (s.cay[0][7] = "nhieu"))).toMatch(/Mật độ = "nhieu"/);
    expect(loi((s) => (s.cay[0][8] = "co, sao_hoa"))).toMatch(/Mọc ở = "sao_hoa"/);
    expect(loi((s) => (s.cay[0][9] = "4"))).toMatch(/Ưu tiên = "4"/);
    expect(loi((s) => (s.cay[0][8] = "moi_noi, co"))).toMatch(/không ghép moi_noi/);
    expect(loi((s) => (s.cay[0][8] = "moi_noi, nuoc"))).toMatch(/không ghép moi_noi/);
    expect(loi((s) => (s.cay[0][8] = "trong_tran, ngoai_tran"))).toMatch(
      /không ghép trong_tran với ngoai_tran/,
    );
    expect(loi((s) => (s.cay[0][8] = "co, trong_tran"))).toMatch(
      /không ghép trong_tran với loại ô/,
    );
    expect(loi((s) => (s.cay[0][8] = "trong_tran, nuoc"))).toMatch(
      /không ghép trong_tran với loại ô/,
    );
    expect(loi((s) => (s.cay[0][8] = "moi_noi, trong_tran"))).not.toMatch(/không ghép/); // hợp lệ: mọi ô đi được trong lòng trấn
    expect(loi((s) => (s.cay[0][8] = "co, co_cao, ven_nuoc"))).not.toMatch(/không ghép/);
    expect(loi((s) => (s.cay[0][6] = "9"))).toMatch(/Biến thể phải dạng/);
    expect(loi((s) => (s.cay[0][4] = "12"))).toMatch(/Cao phải số nguyên 1-8/);
    expect(
      loi((s) => {
        s.cay[0][2] = "co_thu";
        s.cay[0][5] = "khong";
      }),
    ).toMatch(/cổ thụ phải Chặn=co/);
  });

  it("chữ ký vật chặn 1x1 ưu tiên 1: Cây >= 3 (loài x biến thể); Cảnh không có dòng nào hoặc >= 3 dòng", () => {
    const loi = (tweak: (s: Record<string, string[][]>) => void) =>
      sach(sampleDoc("zz", false, tweak)).join("\n");
    expect(loi(() => {})).toBe(""); // mẫu: 2 dòng cây x 2 biến thể = 4 chữ ký, 3 cảnh chặn 1x1 ưu tiên 1
    // Cây: hai dòng ưu tiên 1 một biến thể = 2 chữ ký < 3
    expect(
      loi((s) => {
        s.cay[0][6] = "1";
        s.cay[1][6] = "1";
      }),
    ).toMatch(/Cây: cần >= 3 chữ ký/);
    // một dòng 3 biến thể + một dòng 1 biến thể = 4: đủ
    expect(
      loi((s) => {
        s.cay[0][6] = "3: a, b, c";
        s.cay[1][6] = "1";
      }),
    ).toBe("");
    // loài kén ô kề / vị trí hẹp KHÔNG tính (không mọc được giữa rừng; B gặp ở han_van): mẫu có 2 dòng cây ưu tiên 1 x 2 biến thể
    for (const ken of ["ven_nuoc", "can_da", "bo_duong", "gan_cong", "trong_tran"]) {
      expect(
        loi((s) => (s.cay[0][8] = ken)),
        `Mọc ở = ${ken}`,
      ).toMatch(/Cây: cần >= 3 chữ ký .* MỌC ĐƯỢC GIỮA RỪNG .*đang 2/);
      // nhóm loại ô đi cùng nhóm kề ô vẫn kén (VÀ giữa các nhóm: chỉ ô cỏ kề thứ đó)
      expect(
        loi((s) => (s.cay[0][8] = `co, ${ken}`)),
        `Mọc ở = co, ${ken}`,
      ).toMatch(/Cây: cần >= 3 chữ ký/);
    }
    // không kén (nhóm loại ô, `ngoai_tran`, `moi_noi`): vẫn đủ; dòng kén bị loại nhưng còn dòng không kén 2 biến thể + một dòng 1 biến thể = 3
    expect(loi((s) => (s.cay[0][8] = "co, ngoai_tran"))).toBe("");
    expect(loi((s) => (s.cay[0][8] = "moi_noi"))).toBe("");
    expect(
      loi((s) => {
        s.cay[0][8] = "bo_duong"; // kén: 0 chữ ký
        s.cay[2][9] = "1"; // thêm một dòng ưu tiên 1 không kén 2 biến thể ...
      }),
    ).toBe(""); // ... = 2 (cay[1]) + 2 (cay[2]) = 4
    // vật chặn 1x1 ưu tiên 1 chỉ tính Chặn=co, Chân=1x1: đổi Chân hoặc Chặn thì không còn được tính
    expect(loi((s) => (s.cay[0][3] = "2x2"))).toMatch(/Cây: cần >= 3 chữ ký/);
    expect(loi((s) => (s.cay[0][5] = "khong"))).toMatch(/Cây: cần >= 3 chữ ký/);
    // Cảnh: 2 dòng thì sai, 0 dòng thì được (bản đồ không có đá), 3 dòng được
    expect(loi((s) => (s.canh[2][8] = "3"))).toMatch(/Cảnh: đá \/ vật chặn 1x1 Ưu tiên 1/);
    expect(
      loi((s) => {
        for (const r of s.canh) r[8] = "3";
        s.canh[0][8] = "2";
      }),
    ).not.toMatch(/Cảnh: đá/);
  });

  it("luật của bộ dựng scenery.json: cây Chặn=co, Cây Cao >= 2, Cảnh Chặn=khong Cao < 3, mỗi khuôn chặn có Ưu tiên 1", () => {
    const loi = (tweak: (s: Record<string, string[][]>) => void) =>
      sach(sampleDoc("zz", false, tweak)).join("\n");
    expect(loi(() => {})).toBe(""); // mẫu: Cây Cao 3 Chặn=co, mọi khuôn chặn có dòng Ưu tiên 1
    // cây không chặn
    expect(loi((s) => (s.cay[2][5] = "khong"))).toMatch(/Cây "zz\.cay\.c2": cây phải Chặn=co/);
    // cây Cao 1 (chỉ dòng Ưu tiên 2: không đụng luật khác)
    expect(loi((s) => (s.cay[2][4] = "1"))).toMatch(
      /Cây "zz\.cay\.c2": cây \(vật chặn\) phải Cao >= 2/,
    );
    expect(loi((s) => (s.cay[2][4] = "2"))).toBe("");
    // vật KHÔNG chặn cao >= 3 ở bảng Cảnh
    expect(loi((s) => ((s.canh[4][5] = "khong"), (s.canh[4][4] = "3")))).toMatch(
      /Cảnh "zz\.canh\.k4": vật Chặn=khong không được Cao >= 3/,
    );
    expect(loi((s) => ((s.canh[4][5] = "khong"), (s.canh[4][4] = "2")))).toBe("");
    // CA DƯƠNG (nit của B ở #2174): vật CHẶN cao >= 3 (vách đá, tượng) là nội dung hợp lệ; `sanitizeScenery` chỉ cấm vật KHÔNG chặn cao >= 3.
    // k4 là dòng Ưu tiên 3 nên không đụng luật chữ ký 1x1. Khoá điều kiện `Chặn=khong` của luật: bỏ điều kiện thì ca này ĐỎ
    expect(loi((s) => ((s.canh[4][5] = "co"), (s.canh[4][4] = "4")))).toBe("");
    // khuôn chặn thiếu Ưu tiên 1: cổ thụ 2x2 chỉ Ưu tiên 2 (hai cây 1x1 Ưu tiên 1 vẫn đủ chữ ký, nên chỉ luật khuôn đỏ)
    expect(loi((s) => (s.cay[5][3] = "2x2"))).toMatch(
      /Cây Chân 2x2: khuôn chặn này chưa có dòng Ưu tiên 1/,
    );
    expect(
      loi((s) => {
        s.cay[5][3] = "2x2";
        s.cay[5][9] = "1";
      }),
    ).toBe("");
    // Cảnh Chặn=co theo Chân cũng là một khuôn: đá 2x2 chỉ Ưu tiên 3
    expect(loi((s) => (s.canh[5][3] = "2x2"))).toMatch(
      /Cảnh Chân 2x2: khuôn chặn này chưa có dòng Ưu tiên 1/,
    );
  });

  it("bắt hai dòng Cây cùng Tên (không đếm hai lần thành hai tên riêng)", () => {
    const loi = sach(sampleDoc("zz", false, (s) => (s.cay[1][1] = s.cay[0][1]))).join("\n");
    expect(loi).toMatch(/trùng một dòng Cây khác/);
    const doc = { treeNames: ["a", "a", "b"] };
    expect(treeNamesUnique("x", new Map([["x", doc]]))).toEqual(["a", "b"]);
  });

  it("bắt thiếu số lượng tối thiểu (cây, dáng, thảm, cảnh, xa, hiệu ứng, cụm)", () => {
    const loi = (tweak: (s: Record<string, string[][]>) => void) =>
      sach(sampleDoc("zz", false, tweak)).join("\n");
    expect(loi((s) => s.cay.pop())).toMatch(/Cây: cần >= 6 dòng/);
    expect(loi((s) => s.cay.forEach((r) => (r[2] = "vua")))).toMatch(
      /Cây: cần >= 4 Dáng khác nhau/,
    );
    expect(loi((s) => s.tham.pop())).toMatch(/Thảm thực vật: cần >= 8 dòng/);
    expect(loi((s) => s.tham.forEach((r) => (r[2] = "co")))).toMatch(
      /Thảm thực vật: cần >= 5 Loại/,
    );
    expect(loi((s) => s.canh.forEach((r) => (r[2] = "bia")))).toMatch(/Cảnh: cần >= 4 Loại/);
    expect(loi((s) => s.xaFx.splice(0, 1))).toMatch(/cần >= 1 dòng xa/);
    expect(loi((s) => s.xaFx.splice(1, 2))).toMatch(/cần >= 2 dòng hiệu ứng/);
    expect(loi((s) => s.cum.pop())).toMatch(/Cụm: cần >= 3 dòng/);
    expect(loi((s) => s.cay.forEach((r) => (r[9] = "2")))).toMatch(/Cây: cần >= 2 dòng Ưu tiên 1/);
  });

  it("bắt tổng dòng vượt trần", () => {
    const them = (s: Record<string, string[][]>) => {
      for (let i = 0; i < 30; i++)
        s.tham.push([`zz.tham.x${i}`, `Thêm ${i}`, "co", "1", "hiem", "co", "3", GHI]);
    };
    expect(sach(sampleDoc("zz", false, them)).join("\n")).toMatch(/trần 40/);
  });

  it("bắt cụm trỏ id không có, cỡ cụm sai, thiếu thành phần", () => {
    const loi = (tweak: (s: Record<string, string[][]>) => void) =>
      sach(sampleDoc("zz", false, tweak)).join("\n");
    expect(loi((s) => (s.cum[0][2] = "zz.cay.c0; zz.cay.khongco"))).toMatch(
      /Gồm trỏ tới id không có/,
    );
    expect(loi((s) => (s.cum[0][4] = "5-3"))).toMatch(/Cỡ cụm phải dạng/);
    expect(loi((s) => (s.cum[0][2] = "zz.cay.c0"))).toMatch(/Gồm cần >= 2 id/);
    expect(loi((s) => (s.cum[0][3] = "o_dau_do"))).toMatch(/Ở đâu = "o_dau_do"/);
  });

  it("bắt hạt / loại của lớp xa và hiệu ứng sai", () => {
    const loi = (tweak: (s: Record<string, string[][]>) => void) =>
      sach(sampleDoc("zz", false, tweak)).join("\n");
    expect(loi((s) => (s.xaFx[1][3] = "mua_sao"))).toMatch(/Hạt = "mua_sao"/);
    expect(loi((s) => (s.xaFx[0][3] = "mist"))).toMatch(/lớp xa thì Hạt phải là "-"/);
    expect(loi((s) => (s.xaFx[1][3] = "-"))).toMatch(/hiệu ứng thì Hạt phải là/);
    expect(loi((s) => (s.xaFx[1][0] = "zz.xa.suong"))).toMatch(/Loại=hieu_ung thì id phải/);
  });

  it("bắt đầu cột sai, thiếu cột, thiếu mục, mục sai thứ tự", () => {
    const t = sampleDoc("zz");
    expect(sach(t.replace("| Chặn |", "| Chan |")).join("\n")).toMatch(/đầu cột phải đúng/);
    expect(
      sach(t.replace(/\| 3 \| co \| 2: sáng, tối \|/, "| 3 | 2: sáng, tối |")).join("\n"),
    ).toMatch(/có 10 ô, cần 11/);
    expect(sach(t.replace("## Cụm", "## Nhóm")).join("\n")).toMatch(/các mục phải đúng thứ tự/);
    // đổi chỗ hai mục: đúng tên nhưng sai thứ tự
    expect(
      sach(
        t
          .replace("## Cây", "## @@")
          .replace("## Thảm thực vật", "## Cây")
          .replace("## @@", "## Thảm thực vật"),
      ).join("\n"),
    ).toMatch(/các mục phải đúng thứ tự/);
  });

  it("bắt chữ Hán, chữ cấm, bảng màu sai, thiếu dòng đầu / không khí / cảm hứng", () => {
    const t = sampleDoc("zz");
    // dựng chữ Hán bằng mã điểm: không để ký tự CJK nằm trong mã nguồn (server/scripts/no-cjk.test.ts)
    expect(sach(t + "\n" + String.fromCodePoint(0x4ed9)).join("\n")).toMatch(/chữ Hán/);
    expect(
      sach(t.replace("Mô-típ chung của thể loại", `Giống ${FOREIGN} ở chỗ`)).join("\n"),
    ).toMatch(/chữ cấm/);
    expect(sach(t.replace("#3a5a40", "xanh")).join("\n")).toMatch(/Màu phải dạng #rrggbb/);
    expect(sach(t.replace("# Cảnh quan: Bản đồ thử", "# Cảnh vật: Bản đồ thử")).join("\n")).toMatch(
      /dòng đầu phải là/,
    );
    expect(sach(t.replace("> Không khí:", "> Khí:")).join("\n")).toMatch(/thiếu dòng "> Không khí/);
    expect(sach(t.replace(/Mô-típ chung[^\n]*/, "Ngắn.")).join("\n")).toMatch(
      /Cảm hứng phải >= 40/,
    );
  });

  it("tên cây riêng: đếm đúng tên không bản đồ khác dùng", () => {
    const a = canhQuanViolations("aa", sampleDoc("aa"), false).doc;
    const b = canhQuanViolations(
      "bb",
      sampleDoc("bb", false, (s) => (s.cay[0][1] = "Tên của B")),
      false,
    ).doc;
    const all = new Map([
      ["aa", a],
      ["bb", b],
    ]);
    // mẫu dùng cùng "Cây số i" ở hai bản đồ: "Tên của B" là riêng của bb; ở aa chỉ "Cây số 0" riêng (bb đã đổi tên dòng đó)
    expect(treeNamesUnique("bb", all)).toEqual(["tên của b"]);
    expect(treeNamesUnique("aa", all)).toEqual(["cây số 0"]);
  });
});

describe("docs/canh-quan: các tệp thật", () => {
  it("thư mục và README tồn tại", () => {
    expect(existsSync(resolve(DIR, "README.md"))).toBe(true);
  });

  const files = existsSync(DIR)
    ? readdirSync(DIR).filter((f) => f.endsWith(".md") && f !== "README.md")
    : [];

  it("mỗi tệp trùng đúng một id bản đồ thật", () => {
    for (const f of files)
      expect(KNOWN_IDS, `docs/canh-quan/${f} không khớp id bản đồ nào`).toContain(
        f.replace(/\.md$/, ""),
      );
  });

  for (const f of files) {
    const id = f.replace(/\.md$/, "");
    it(`${f}: đúng khung`, () => {
      const dungeon = id === LINH_HU_MAP_ID;
      const { errors } = canhQuanViolations(id, readFileSync(resolve(DIR, f), "utf8"), dungeon);
      expect(errors, `docs/canh-quan/${f}:\n- ${errors.join("\n- ")}`).toEqual([]);
    });
  }

  it("mỗi bản đồ có đủ số tên cây riêng (không bản đồ khác dùng)", () => {
    // đọc lại thay vì dựa thứ tự chạy của các ca trên
    const all = new Map<string, CanhQuanDoc>();
    for (const f of files) {
      const id = f.replace(/\.md$/, "");
      all.set(
        id,
        canhQuanViolations(id, readFileSync(resolve(DIR, f), "utf8"), id === LINH_HU_MAP_ID).doc,
      );
    }
    for (const id of all.keys()) {
      const need = id === LINH_HU_MAP_ID ? QUOTA_BI_CANH.cayRieng : QUOTA_THUONG.cayRieng;
      const rieng = treeNamesUnique(id, all);
      expect(
        rieng.length,
        `${id}: chỉ ${rieng.length} tên cây riêng (${rieng.join(", ")}), cần >= ${need}`,
      ).toBeGreaterThanOrEqual(need);
    }
  });
});
