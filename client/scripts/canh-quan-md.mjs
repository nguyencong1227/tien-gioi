/**
 * Bộ dựng `scenery.json` từ danh mục chữ `docs/canh-quan/<id>.md` (L1b của #2146 / #2162, `docs/THIET_KE_CANH_DA_DANG.md` mục 12).
 * THUẦN (không đọc / ghi đĩa; CLI ở `dung-canh-quan.mjs`): `parseCanhQuanMd` đọc các bảng Cây / Thảm thực vật / Cảnh / Lớp xa và hiệu ứng / Cụm theo
 * khung của `docs/canh-quan/README.md`, `buildSceneryJson` ra đúng lược đồ mà `sanitizeScenery` (client/src/gfx/scenery/scenery-data.ts) đọc.
 *
 * Client KHÔNG chứa `sanitizeScenery` (điều kiện của A, #2164): tệp sinh được kiểm ở `dung-canh-quan.test.ts` (đúng bộ kiểm + bộ rải thật), nên ở đây
 * CHỈ chuyển đổi, không kiểm hợp lệ sâu; chỗ nào md làm lược đồ không thể đúng (cây không chặn, vật không chặn cao >= 3...) thì báo lỗi rõ ràng.
 *
 * HÌNH TẠM (mục 82 / 83, chờ Dev I vẽ ở L4): mọi loại dùng MỘT khung có sẵn (`tg_tree`) và `looks` (màu nhuộm theo cột `Dáng`, độ phóng theo `Chân`) là
 * phần thêm CHỈ của giai đoạn tạm; `sanitizeScenery` bỏ qua khoá lạ nên `looks` không làm lược đồ vỡ. Khi có hình thật thì bỏ `looks` và đổi `frames`.
 *
 * HÌNH THẬT (L4 của #2141, Dev I vẽ): bản đồ nào có BẢNG KHUNG của tờ cảnh quan (`docs/art/tu-lam/canh-quan/to-<id>.json`, xem `readSheet`) thì `buildSceneryJson(id, parsed,
 * sheet)` dùng khung thật cho từng loại có trong bảng (`frames`: tên khung thật, y đã cộng `offsetY` của tờ nối dưới tileset) và BỎ `looks` của loại đó; loại md có mà bảng
 * chưa có thì GIỮ hình tạm + `looks` (I vẽ dần từng bản đồ / từng loại, bản đồ chưa có bảng sinh ra đúng như trước).
 */

/** Cột bắt buộc của từng bảng (khớp `HEADERS` ở `shared/src/canh-quan-doc.test.ts`). */
export const HEADERS = {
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

/** Tên khung tạm trong `frames` của tệp sinh = khung cây `VISUAL_TREE_FRAME` (client/src/gfx/map-visual.ts) trong ảnh tileset đã đùn mép. */
export const TEMP_FRAME_NAME = "tg_tree";
export const TEMP_FRAME = { x: 217, y: 1, w: 32, h: 32, ax: 16, ay: 32 };

/** Màu nhuộm tạm theo `Dáng` (vòng theo số biến thể). Khớp tinh thần `scenery-temp.ts`: dáng nào ra màu nấy, cổ thụ để trắng ngà. */
export const DANG_TINTS = {
  co_thu: [0xffffff, 0xd0e8c0],
  vua: [0xd9f0b0, 0xb8d890, 0xe8e0a0],
  non: [0xc8f0a0, 0xdcf5b8],
  tung_bach: [0xa8c8a0, 0x90b890],
  truc: [0xb8e8a8, 0xa0d890],
  lieu: [0xd9f0b0, 0xc8e8a0],
  hoa_no: [0xffc0d0, 0xffd8a0],
  kho: [0xb09880, 0xa08870],
  linh_moc: [0xc0a0ff, 0xa0c0ff],
  khac: [0xe0e0e0],
};

/** Độ phóng tạm theo chân (nhân với `TILE / VISUAL_TILE`): khớp bảng tạm cũ (2x2 = 1,5; 3x3 = 2). */
const FOOT_SCALE = { "1x1": 1, "2x1": 1.25, "1x2": 1.25, "2x2": 1.5, "3x3": 2 };
const FOOTS = Object.keys(FOOT_SCALE);

// Bỏ cặp dấu huyền bao CẢ ô (README viết id dạng `lac_ha.cay.dao_hoa`): khớp `cells` của shared/src/canh-quan-doc.test.ts; thiếu bước này thì md qua test khung
// nhưng id vẫn còn dấu huyền và `sanitizeScenery` từ chối cả tệp. Dấu huyền ở GIỮA ô (vd cột Gồm) KHÔNG được bỏ: test khung cũng coi đó là lỗi.
const cells = (line) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim().replace(/^`(.*)`$/, "$1"));

/** Tách thân tệp thành {tên mục: các dòng}. Chỉ nhận mục `## <tên>` (cấp 2); mục lạ giữ nguyên để kiểm đầu mục nơi khác. */
function sectionsOf(md) {
  const out = new Map();
  let cur = null;
  for (const line of md.split("\n")) {
    const m = /^##\s+(.+?)\s*$/.exec(line);
    if (m) {
      cur = m[1];
      out.set(cur, []);
    } else if (cur !== null) out.get(cur).push(line);
  }
  return out;
}

/** Đọc một bảng: trả danh sách hàng (đối tượng cột -> chữ) + lỗi. Đầu cột sai / số ô sai là lỗi (không đoán). */
function readTable(name, lines, errors) {
  const rows = [];
  const tbl = lines.filter((l) => l.trim().startsWith("|"));
  const want = HEADERS[name];
  if (tbl.length < 2) {
    errors.push(`${name}: thiếu bảng`);
    return rows;
  }
  if (cells(tbl[0]).join("|") !== want.join("|")) {
    errors.push(`${name}: đầu cột phải đúng "${want.join(" | ")}"`);
    return rows;
  }
  for (const l of tbl.slice(2)) {
    const c = cells(l);
    if (c.length !== want.length) {
      errors.push(`${name}: dòng "${c[0] ?? ""}" có ${c.length} ô, cần ${want.length}`);
      continue;
    }
    rows.push(Object.fromEntries(want.map((h, i) => [h, c[i]])));
  }
  return rows;
}

const variantsOf = (v) => {
  const m = /^([1-4])(: .+)?$/.exec(v);
  return m ? Number(m[1]) : null;
};

/**
 * Đọc md của MỘT bản đồ. Trả `{ rows, errors }`: `rows` giữ nguyên chữ từng bảng (để test / công cụ khác dùng lại), `errors` là lỗi khung
 * (đầu cột, số ô). KHÔNG kiểm giá trị từng ô: việc đó là của `canh-quan-doc.test.ts` (md) và `sanitizeScenery` (tệp sinh).
 */
export function parseCanhQuanMd(md) {
  const errors = [];
  const secs = sectionsOf(md);
  const rows = {};
  for (const name of Object.keys(HEADERS)) {
    const lines = secs.get(name);
    if (lines === undefined) {
      errors.push(`thiếu mục "## ${name}"`);
      rows[name] = [];
    } else rows[name] = readTable(name, lines, errors);
  }
  return { rows, errors };
}

/** `"2x2"` -> `[2, 2]`; sai thì `null`. */
const footOf = (s) => (FOOTS.includes(s) ? s.split("x").map(Number) : null);

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/** Lưới của `tileset_world.png` (mẫu `margin 1, spacing 2` của gói bản đồ): ô 16 px, bước 18 px, 22 cột. KHỚP `client/scripts/canh-quan/to-canh-quan.mjs` (`BUOC_LUOI`, `COT_LUOI`) của Dev I. */
const GRID_TILE = 16;
const GRID_STEP = 18;
const GRID_COLS = 22;
const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Tên khung của bảng (`<id loại>#<biến thể>`, vd `lac_ha.cay.dao_hoa#1`) -> tên khung trong `scenery.json`. `sanitizeScenery` chỉ nhận `[a-z0-9_]+` (SLUG), nên `.` và `#`
 * thành `_`: `lac_ha_cay_dao_hoa_1`. Tên có chữ ngoài `[a-z0-9_.#]` bị từ chối ở `readSheet` (đổi lossy sẽ trộn hai tên khác nhau thành một).
 */
export const frameSlug = (name) => name.replace(/[.#]/g, "_");

/**
 * Đọc BẢNG KHUNG của tờ cảnh quan một bản đồ (định dạng của Dev I, `docs/art/tu-lam/canh-quan/to-<id>.json`):
 * `{ mapId, w, h, offsetY, frames: { <tên>: { x, y, w, h, ax, ay } }, kinds: { <id loại>: [<tên khung>, ...] } }`,
 * `x, y` là toạ độ TRONG TỜ; tờ nối dưới ảnh tileset gốc cao `offsetY` px nên ảnh gộp có `y + offsetY`. Trả `{ frames: Map<tên khung scenery.json, khung>, kinds: Map<id loại,
 * [tên khung scenery.json]> }`; mọi sai dạng đẩy vào `errors` (không đoán) và trả `null`.
 */
export function readSheet(mapId, sheet, errors) {
  const err = [];
  const e = (m) => err.push(`bảng khung tờ: ${m}`);
  if (!isObj(sheet)) {
    errors.push("bảng khung tờ: không phải đối tượng");
    return null;
  }
  if (sheet.mapId !== mapId) e(`mapId ${String(sheet.mapId)} khác bản đồ ${mapId}`);
  if (!isInt(sheet.w, 1, 4096) || !isInt(sheet.h, 1, 4096)) e("w / h phải nguyên dương");
  if (!isInt(sheet.offsetY, 0, 4096)) e("offsetY phải nguyên >= 0 (cao ảnh tileset gốc)");
  // `dai` (tuỳ chọn): `h` hàng cuối tờ (từ `tu`) nằm ở `den` của ảnh ô gốc, không nối dưới
  const dai = sheet.dai;
  if (
    dai !== undefined &&
    !(
      isObj(dai) &&
      isInt(dai.tu, 0, 4096) &&
      isInt(dai.h, 1, 4096) &&
      dai.tu + dai.h === sheet.h &&
      isInt(dai.den, 0, 4096) &&
      dai.den + dai.h <= sheet.offsetY
    )
  ) {
    e("dai phải là { tu, den, h } với tu + h = cao tờ, den + h <= offsetY");
    errors.push(...err);
    return null;
  }
  const caoNoi = dai ? dai.tu : sheet.h; // phần tờ nối dưới ảnh ô
  if (!isObj(sheet.frames) || !isObj(sheet.kinds)) {
    e("thiếu frames / kinds");
    errors.push(...err);
    return null;
  }
  const frames = new Map();
  const gridUsed = new Map(); // "col,row" -> tên khung đã chiếm ô lưới đó (khung 16x16 và `cells` của cảnh nhiều ô không được chung ô)
  const slugOf = new Map(); // tên bảng -> tên scenery.json
  for (const [name, f] of Object.entries(sheet.frames)) {
    if (!/^[a-z0-9_.#]+$/.test(name)) {
      e(`tên khung "${name}" có ký tự ngoài [a-z0-9_.#]`);
      continue;
    }
    const slug = frameSlug(name);
    if (frames.has(slug)) {
      e(`tên khung "${name}" trùng "${slug}" sau khi đổi dấu`);
      continue;
    }
    if (
      !isObj(f) ||
      !isInt(f.w, 1, 256) ||
      !isInt(f.h, 1, 256) ||
      !isInt(f.x, 0, 4096) ||
      !isInt(f.y, 0, 4096)
    ) {
      e(`khung "${name}": x / y / w / h phải nguyên (w, h trong 1..256)`);
      continue;
    }
    if (f.x + f.w > sheet.w || f.y + f.h > sheet.h) {
      e(`khung "${name}" tràn ra ngoài tờ ${sheet.w}x${sheet.h}`);
      continue;
    }
    if (f.y < caoNoi && f.y + f.h > caoNoi) {
      e(`khung "${name}" vắt qua ranh giới dải (hàng ${caoNoi})`);
      continue;
    }
    if (
      (f.ax !== undefined && !isInt(f.ax, 0, f.w)) ||
      (f.ay !== undefined && !isInt(f.ay, 0, f.h))
    ) {
      e(`khung "${name}": ax / ay ngoài khung`);
      continue;
    }
    // LƯỚI tileset (#2248 của I, cách (T) của lát 3: khung thảm / đá thấp 16x16 làm ô trong lớp `decor`): `col` / `row` đi CẶP, chỉ ở khung 16x16 nằm đúng lưới (đùn mép 1 px, bước 18:
    // `x = 1 + 18 * col`, y trong ảnh ĐÃ nối `y + offsetY = 1 + 18 * row`; `y >= 0` nên hàng luôn dưới ảnh tileset gốc), `col` trong 22 cột. Lệch một điều nào là LỖI (client sẽ ghi
    // gid = firstgid + row * 22 + col: khung lệch lưới cho ô hình rác, không báo lỗi gì).
    if (f.col !== undefined || f.row !== undefined) {
      const onGrid =
        isInt(f.col, 0, GRID_COLS - 1) &&
        isInt(f.row, 0, 4096) &&
        f.w === GRID_TILE &&
        f.h === GRID_TILE &&
        f.x === 1 + GRID_STEP * f.col &&
        f.y + f.h <= caoNoi &&
        f.y + sheet.offsetY === 1 + GRID_STEP * f.row;
      if (!onGrid) {
        e(
          `khung "${name}": col / row phải đi cặp, ${GRID_TILE}x${GRID_TILE}, đúng lưới tileset (x = 1 + ${GRID_STEP} * col, y + offsetY = 1 + ${GRID_STEP} * row, col 0..${GRID_COLS - 1})`,
        );
        continue;
      }
    }
    // Cảnh NHIỀU Ô (#2259 của I): khung liền (w, h chia hết 16, không phải 16x16) có thêm `cells: [{ col, row }]` dài (w/16) x (h/16), HÀNG TRƯỚC, mỗi ô là bản cắt trên lưới như khung
    // 16x16 (ô trong ảnh ĐÃ nối, trong tờ). Khung đó KHÔNG có `col` / `row` ở cấp khung (khối `col` / `row` ở trên đã bác: khung không phải 16x16 mà có `col` / `row` là lỗi, và khung 16x16 thì không được có `cells`). Mọi ô lưới (khung 16x16 lẫn `cells`) chỉ thuộc MỘT khung (hai khung chung ô là vẽ chồng hình).
    if (f.cells !== undefined) {
      const cells = f.cells;
      const ok =
        f.w % GRID_TILE === 0 &&
        f.h % GRID_TILE === 0 &&
        !(f.w === GRID_TILE && f.h === GRID_TILE) &&
        Array.isArray(cells) &&
        cells.length === (f.w / GRID_TILE) * (f.h / GRID_TILE) &&
        cells.every(
          (c) =>
            isObj(c) &&
            isInt(c.col, 0, GRID_COLS - 1) &&
            isInt(c.row, 0, 4096) &&
            1 + GRID_STEP * c.row >= sheet.offsetY &&
            1 + GRID_STEP * c.row - sheet.offsetY + GRID_TILE <= caoNoi &&
            1 + GRID_STEP * c.col + GRID_TILE <= sheet.w, // biên phải: tờ hẹp hơn 22 cột (nit của C ở #2260)
        );
      if (!ok) {
        e(
          `khung "${name}": cells phải dài (rộng / ${GRID_TILE}) x (cao / ${GRID_TILE}), mỗi ô { col 0..${GRID_COLS - 1}, row } nằm trong tờ, khung chia hết ${GRID_TILE} (không phải ${GRID_TILE}x${GRID_TILE})`,
        );
        continue;
      }
    }
    const taken =
      f.cells !== undefined ? f.cells : f.col !== undefined ? [{ col: f.col, row: f.row }] : [];
    let clash = false;
    const own = new Set(); // ô lưới của CHÍNH khung này: `cells` lặp một ô là vẽ chồng hai phần của hình lên nhau (nit của C ở #2260)
    for (const c of taken) {
      const key = `${c.col},${c.row}`;
      if (own.has(key)) {
        e(`khung "${name}": ô lưới (${c.col}, ${c.row}) lặp trong chính cells của khung`);
        clash = true;
        break;
      }
      own.add(key);
      const other = gridUsed.get(key);
      if (other !== undefined) {
        e(`khung "${name}": ô lưới (${c.col}, ${c.row}) đã thuộc khung "${other}"`);
        clash = true;
        break;
      }
    }
    if (clash) continue;
    for (const c of taken) gridUsed.set(`${c.col},${c.row}`, name);
    const fr = {
      x: f.x,
      y: f.y < caoNoi ? f.y + sheet.offsetY : f.y - caoNoi + dai.den,
      w: f.w,
      h: f.h,
    };
    if (f.ax !== undefined) fr.ax = f.ax;
    if (f.ay !== undefined) fr.ay = f.ay;
    // `cells` của #2259 đổi thành `hàng * 22 + cột` (một số mỗi ô: gói nhẹ); `buildSceneryJson` chỉ giữ cho khung của cảnh CHẶN (client chỉ vẽ ô khi mọi ô che là ô chặn)
    if (f.cells !== undefined) fr.cells = f.cells.map((c) => c.row * GRID_COLS + c.col);
    frames.set(slug, fr);
    slugOf.set(name, slug);
  }
  const kinds = new Map();
  for (const [id, names] of Object.entries(sheet.kinds)) {
    if (!Array.isArray(names) || names.length < 1 || names.length > 16) {
      e(`loại "${id}": danh sách khung phải là mảng 1..16 tên`);
      continue;
    }
    const slugs = names.map((n) => slugOf.get(n));
    const miss = names.filter((_, i) => slugs[i] === undefined);
    if (miss.length > 0) {
      e(`loại "${id}": khung "${miss.join('", "')}" không có (hoặc sai) trong frames`);
      continue;
    }
    kinds.set(id, slugs);
  }
  errors.push(...err);
  // bản đồ vẽ riêng (mục 96): `shapes` = số DÁNG mỗi màu; `tall` = khoá của các khóm cỏ cao trong `kinds`
  const shapes = new Map(Object.entries(isObj(sheet.shapes) ? sheet.shapes : {}));
  for (const [id, k] of shapes)
    if (!isInt(k, 1, 4)) {
      errors.push(`bảng khung tờ: shapes "${id}" phải nguyên 1..4`);
      return null;
    }
  const tall = sheet.tall === undefined ? null : (kinds.get(sheet.tall) ?? null);
  return err.length > 0 ? null : { frames, kinds, shapes, tall, noFlip: sheet.noFlip === true };
}

/**
 * Ra `scenery.json` (đối tượng) cho bản đồ `mapId` từ kết quả `parseCanhQuanMd`. Ném `Error` gom đủ lỗi (không im lặng bỏ hàng): một hàng md mà lược đồ
 * không nhận được là LỖI của md (D / G sửa), không phải thứ để bộ dựng tự chữa.
 */
export function buildSceneryJson(mapId, parsed, sheet = null) {
  const errors = [...parsed.errors];
  const kinds = [];
  const looks = {};
  const where = (name, r) => `${name} "${r.id}"`;
  const real = sheet === null ? null : readSheet(mapId, sheet, errors);
  const usedReal = new Map(); // khung thật đã dùng, theo thứ tự tham chiếu (tất định)
  const blockingFrames = new Set(); // tên khung của loại cảnh CHẶN: chỉ khung này giữ `cells` (lát 3b-3)
  /**
   * Khung của loại `id` cần `n` biến thể: khung thật nếu bảng có loại này (số khung phải ĐÚNG `n`: md và bảng lệch nhau là lỗi, không đoán), nếu không thì `null` (hình tạm).
   * Ghi nhận khung thật đã dùng để `frames` của tệp sinh chỉ mang khung có người tham chiếu.
   */
  const realFrames = (id, n) => {
    const names = real?.kinds.get(id);
    if (!names) return null;
    const can = n * (real.shapes.get(id) ?? 1);
    if (names.length !== can) {
      errors.push(`${id}: md cần ${can} biến thể nhưng bảng khung tờ có ${names.length} khung`);
      return null;
    }
    for (const nm of names) usedReal.set(nm, real.frames.get(nm));
    return names;
  };

  for (const r of parsed.rows["Cây"]) {
    const foot = footOf(r["Chân"]);
    const n = variantsOf(r["Biến thể"]);
    if (!foot || !n) {
      errors.push(`${where("Cây", r)}: Chân / Biến thể không đọc được`);
      continue;
    }
    if (r["Chặn"] !== "co") {
      errors.push(
        `${where("Cây", r)}: cây phải Chặn=co (cây là vật chặn; hình thuần thì ghi ở bảng Thảm thực vật)`,
      );
      continue;
    }
    // Vật chặn Cao 1 vào lớp ô `decor` chứ không phải sprite (`isObjectLayer`, scenery-place.ts), mà `applyScenery` chỉ vẽ + đếm phủ sprite: một cây Cao 1 làm số ô phủ lệch
    // số ô `T.Tree` và CẢ bản đồ giữ cây mặc định (state "kept"; E2E `e2e:canh-quan` bắt ở `lac_ha`). Tới khi L4 (Dev I) có hình cho lớp ô thì cây phải Cao >= 2.
    if (Number(r["Cao"]) < 2) {
      errors.push(
        `${where("Cây", r)}: cây Cao ${r["Cao"]} chưa vẽ được (vật chặn Cao 1 ở lớp ô, chưa có hình tới L4): ghi Cao >= 2`,
      );
      continue;
    }
    const realOf = realFrames(r.id, n);
    const frames = realOf ?? Array(n).fill(TEMP_FRAME_NAME);
    kinds.push({
      id: r.id,
      blocks: true,
      w: foot[0],
      d: foot[1],
      height: Number(r["Cao"]),
      frames,
      density: r["Mật độ"],
      grows: r["Mọc ở"].split(",").map((s) => s.trim()),
      priority: Number(r["Ưu tiên"]),
    });
    // `looks` là của HÌNH TẠM: loại đã có khung thật thì không mang
    if (!realOf) {
      const pal = DANG_TINTS[r["Dáng"]] ?? DANG_TINTS.khac;
      looks[r.id] = {
        scale: FOOT_SCALE[r["Chân"]],
        tints: Array.from({ length: n }, (_, i) => pal[i % pal.length]),
      };
    }
  }

  for (const r of parsed.rows["Thảm thực vật"]) {
    const n = variantsOf(r["Biến thể"]);
    if (!n) {
      errors.push(`${where("Thảm thực vật", r)}: Biến thể không đọc được`);
      continue;
    }
    kinds.push({
      id: r.id,
      blocks: false,
      w: 1,
      d: 1,
      height: 1,
      frames: realFrames(r.id, n) ?? Array(n).fill(TEMP_FRAME_NAME),
      density: r["Mật độ"],
      grows: r["Mọc ở"].split(",").map((s) => s.trim()),
      priority: Number(r["Ưu tiên"]),
    });
  }

  for (const r of parsed.rows["Cảnh"]) {
    const foot = footOf(r["Chân"]);
    if (!foot) {
      errors.push(`${where("Cảnh", r)}: Chân không đọc được`);
      continue;
    }
    const blocks = r["Chặn"] === "co";
    const height = Number(r["Cao"]);
    // `sanitizeScenery` cấm vật KHÔNG chặn cao >= 3 (người đi xuyên qua biến mất giữa tán): báo ở md thay vì để tệp sinh bị bỏ cả
    if (!blocks && height >= 3) {
      errors.push(
        `${where("Cảnh", r)}: vật Chặn=khong cao ${height} >= 3 bị cấm (cho Chặn=co hoặc hạ Cao)`,
      );
      continue;
    }
    const sceneFrames = realFrames(r.id, 1);
    if (blocks && sceneFrames) for (const nm of sceneFrames) blockingFrames.add(nm);
    kinds.push({
      id: r.id,
      blocks,
      w: foot[0],
      d: foot[1],
      height,
      frames: sceneFrames ?? [TEMP_FRAME_NAME],
      density: r["Mật độ"],
      grows: r["Mọc ở"].split(",").map((s) => s.trim()),
      priority: Number(r["Ưu tiên"]),
    });
  }

  const far = [];
  const fx = [];
  for (const r of parsed.rows["Lớp xa và hiệu ứng"]) {
    if (r["Loại"] === "xa")
      far.push({ id: r.id, frame: TEMP_FRAME_NAME, priority: Number(r["Ưu tiên"]) });
    else if (r["Loại"] === "hieu_ung")
      fx.push({ id: r.id, particle: r["Hạt"], priority: Number(r["Ưu tiên"]) });
    else errors.push(`${where("Lớp xa và hiệu ứng", r)}: Loại phải xa hoặc hieu_ung`);
  }

  const clusters = [];
  for (const r of parsed.rows["Cụm"]) {
    const m = /^(\d+)-(\d+)$/.exec(r["Cỡ cụm"]);
    if (!m) {
      errors.push(`${where("Cụm", r)}: Cỡ cụm phải dạng a-b`);
      continue;
    }
    clusters.push({
      id: r.id,
      members: r["Gồm"].split(";").map((s) => s.trim()),
      where: r["Ở đâu"],
      minSize: Number(m[1]),
      maxSize: Number(m[2]),
    });
  }

  // Bản đồ vẽ riêng (mục 96): số dáng mỗi màu, và cảnh KHÔNG chặn được vẽ thật (`free`); bản đồ khác không có hai khoá này nên tệp sinh giữ nguyên từng byte
  const drawnOwn = real !== null && real.shapes.size > 0;
  if (drawnOwn)
    for (const k of kinds) {
      const n = real.shapes.get(k.id) ?? 1;
      if (n > 1) k.shapes = n;
      if (!k.blocks && k.id.split(".")[1] === "canh" && real.kinds.has(k.id)) k.free = true;
    }
  if (real?.tall) for (const nm of real.tall) usedReal.set(nm, real.frames.get(nm));

  // Catalog đóng (V5 của `sceneryViolations`, nói bằng lời của md): bậc Thấp chỉ vẽ loại Ưu tiên 1 mà VỊ TRÍ khuôn chặn không đổi theo bậc, nên mỗi khuôn chặn có trong
  // md (Cây hoặc Cảnh Chặn=co, theo Chân) cần ít nhất MỘT dòng Ưu tiên 1; thiếu thì ô chặn của khuôn đó bị bỏ trống ở bậc Thấp (tường tàng hình, V2). Báo ở đây để md sai
  // đỏ ngay lúc dựng (md thật qua `canh-quan-doc.test.ts` mà vẫn dính lỗi này, bài học khi viết lac_ha.md).
  const shapes = new Map();
  for (const k of kinds) {
    if (!k.blocks) continue;
    const key = `${k.id.split(".")[1] === "cay" ? "Cây" : "Cảnh"} Chân ${k.w}x${k.d}`;
    shapes.set(key, (shapes.get(key) ?? false) || k.priority === 1);
  }
  for (const [key, has] of shapes)
    if (!has)
      errors.push(
        `${key}: khuôn chặn này chưa có dòng Ưu tiên 1 nào (bậc Thấp chỉ vẽ Ưu tiên 1, vị trí khuôn không đổi theo bậc: ô chặn của khuôn này sẽ bị bỏ trống)`,
      );

  // Bảng khung nhắc tới loại md không có = bảng cũ (md đã đổi tên / bỏ loại): báo, đừng im lặng bỏ hình đã vẽ
  if (real) {
    const mdIds = new Set(
      ["Cây", "Thảm thực vật", "Cảnh"].flatMap((name) => parsed.rows[name].map((r) => r.id)),
    );
    for (const id of real.kinds.keys())
      if (!mdIds.has(id) && id !== sheet.tall)
        errors.push(`bảng khung tờ: loại "${id}" không có trong md của ${mapId}`);
  }

  if (errors.length > 0) throw new Error(`canh-quan ${mapId}:\n  - ${errors.join("\n  - ")}`);

  return {
    version: 1,
    mapId,
    frames: {
      [TEMP_FRAME_NAME]: TEMP_FRAME,
      ...Object.fromEntries(
        [...usedReal].map(([nm, fr]) => {
          if (fr.cells === undefined || blockingFrames.has(nm)) return [nm, fr];
          // cảnh KHÔNG chặn nhiều ô (cổng, bia, bến...) vẽ bằng Image: không mang `cells`
          const rest = { ...fr };
          delete rest.cells;
          return [nm, rest];
        }),
      ),
    },
    kinds,
    clusters,
    far,
    fx,
    looks,
    ...(drawnOwn ? { jitter: true } : {}),
    ...(drawnOwn && real.noFlip ? { noFlip: true } : {}),
    ...(real?.tall ? { tall: real.tall } : {}),
  };
}

/** Chuỗi tệp sinh (2 khoảng trắng, xuống dòng cuối): MỘT dạng duy nhất để test đồng bộ so từng byte. */
export const stringifySceneryJson = (obj) => `${JSON.stringify(obj, null, 2)}\n`;
