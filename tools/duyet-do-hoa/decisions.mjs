/* global console */
// Quyết định duyệt đồ hoạ của người dùng: tệp `DUYET_DO_HOA.json` (mặc định ~/TT/orchestra/DUYET_DO_HOA.json; test đặt `DUYET_OUT`). Tệp này là QUYẾT ĐỊNH CHÍNH THỨC của người dùng
// (QUYET_DINH_M3 mục 74): các dev chỉ đọc. Người dùng có thể SỬA TAY nên mỗi lần ghi đều ĐỌC LẠI tệp trước, tệp hỏng / thiếu thì bắt đầu rỗng (không sập), ghi NGUYÊN TỬ (tệp tạm cùng
// thư mục rồi rename) và TUẦN TỰ hoá các lần ghi (hàng đợi): hai cú tick gần nhau không ghi đè nhau.
//
// Dạng tệp: { phien_ban, ghi_chu, cap_nhat, duyet: { "NV-01": { phuong_an: "T" | "GIU", ghi_chu, luc } } }; "GIU" = giữ hình hiện tại, T-Z = bản tự làm của Dev I. Trường lạ (người dùng thêm tay) được GIỮ NGUYÊN.
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

export const VARIANT_KEEP = "GIU";
export const NOTE_MAX = 500;
/** `da_xem`: tối đa bấy nhiêu mục "chữ@ngày" (7 chữ T-Z, dư chỗ). */
export const SEEN_MAX = 16;
const SEEN_RE = /^[T-Z]@(\d{4}-\d{2}-\d{2})?$/;
export const FILE_VERSION = "1";
export const FILE_NOTE =
  "Quyết định CHÍNH THỨC của người dùng về đồ hoạ (QUYET_DINH_M3 mục 74 / 77), do trang tools/duyet-do-hoa ghi mỗi lần tick; các dev chỉ ĐỌC. phuong_an: T-Z = bản TỰ LÀM của Dev I (docs/art/tu-lam/manifest.json), GIU = giữ hình hiện tại; A / B / C là phương án gói ngoài đã gỡ (mục 95), không còn hiệu lực.";

const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);

/** Mốc thời gian dạng ISO có múi giờ địa phương (vd 2026-11-29T16:40:12+07:00) cho người đọc tệp. */
export function isoLocal(date = new Date()) {
  const pad = (n, w = 2) => String(Math.trunc(Math.abs(n))).padStart(w, "0");
  const off = -date.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(off / 60)}:${pad(off % 60)}`
  );
}

/** Ghi chú: bỏ ký tự điều khiển (trừ xuống dòng), cắt khoảng trắng hai đầu. */
export function cleanNote(v) {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").trim();
}

/**
 * Kiểm một cú tick từ trình duyệt. `input` = { ma, phuong_an, ghi_chu, da_xem? }:
 *  - `ma` phải là mã CÓ trong danh mục (tra bằng Map: "constructor" / "__proto__" / mã lạ đều bị từ chối);
 *  - `phuong_an`: một chữ cái là phương án CÓ của mã đó, hoặc "GIU" (giữ hình hiện tại), hoặc null (BỎ duyệt);
 *  - `ghi_chu`: chuỗi tuỳ chọn, tối đa NOTE_MAX ký tự (quá dài thì TỪ CHỐI, không cắt lặng lẽ).
 *  - `da_xem`: tuỳ chọn, các bản tự làm đang hiện lúc bấm ("T@2026-12-24"), để trang biết bản nào ra SAU lần duyệt (#2801).
 * Trả `{ ok: true, tick: { ma, phuong_an, ghi_chu, da_xem? } }` hoặc `{ ok: false, loi }`.
 */
export function validateTick(catalog, input) {
  if (!isObj(input)) return { ok: false, loi: "nội dung phải là một đối tượng JSON" };
  const { ma, phuong_an: pa, ghi_chu: note } = input;
  if (typeof ma !== "string" || !catalog.codes.has(ma))
    return { ok: false, loi: "mã không có trong danh mục" };
  let phuong_an;
  if (pa === null || pa === undefined) phuong_an = null;
  else if (typeof pa !== "string")
    return { ok: false, loi: "phương án phải là chữ cái, GIU hoặc null" };
  else if (pa === VARIANT_KEEP) phuong_an = VARIANT_KEEP;
  else {
    const p = catalog.codes.get(ma).phuong_an.find((x) => x.chu === pa);
    if (!p) return { ok: false, loi: "phương án không có ở mã này" };
    // bản tự làm thiếu tệp ảnh: người dùng không được duyệt thứ chưa xem được (trang cũng khoá nút; đây là lớp chặn cuối cho trang cũ / gọi API tay)
    if (p.nguon === "tu-lam" && !p.co_hinh)
      return { ok: false, loi: "phương án tự làm chưa có ảnh nên chưa duyệt được" };
    phuong_an = pa;
  }
  if (note !== undefined && note !== null && typeof note !== "string")
    return { ok: false, loi: "ghi chú phải là chuỗi" };
  const ghi_chu = cleanNote(note);
  if (ghi_chu.length > NOTE_MAX)
    return { ok: false, loi: `ghi chú quá dài (tối đa ${NOTE_MAX} ký tự)` };
  const tick = { ma, phuong_an, ghi_chu };
  const { da_xem } = input;
  if (da_xem !== undefined) {
    if (
      !Array.isArray(da_xem) ||
      da_xem.length > SEEN_MAX ||
      !da_xem.every((s) => typeof s === "string" && SEEN_RE.test(s))
    )
      return { ok: false, loi: "da_xem không hợp lệ" };
    tick.da_xem = [...da_xem];
  }
  return { ok: true, tick };
}

/**
 * Đọc tệp quyết định. Trả `{ data, hong }`: `data` luôn dùng được (`duyet` là Map mã -> mục; `extra` = trường lạ cấp cao nhất cần giữ), `hong` = true khi tệp TỒN TẠI nhưng không đọc / không hiểu
 * được (người gọi quyết định đổi tên tệp hỏng đi rồi ghi mới). Tệp thiếu = rỗng, KHÔNG phải hỏng.
 */
export async function readDecisionFile(file) {
  const empty = () => ({ duyet: new Map(), extra: Object.create(null) });
  let text;
  try {
    text = await fs.readFile(file, "utf8");
  } catch (e) {
    if (e && e.code === "ENOENT") return { data: empty(), hong: false };
    return { data: empty(), hong: true };
  }
  if (text.trim() === "") return { data: empty(), hong: false };
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    return { data: empty(), hong: true };
  }
  if (!isObj(json)) return { data: empty(), hong: true };
  const data = empty();
  for (const [k, v] of Object.entries(json)) {
    if (k === "duyet") continue;
    if (k === "phien_ban" || k === "ghi_chu" || k === "cap_nhat") continue;
    data.extra[k] = v;
  }
  if (json.duyet !== undefined && !isObj(json.duyet)) return { data: empty(), hong: true };
  for (const [ma, entry] of Object.entries(json.duyet ?? {})) {
    if (!isObj(entry) || typeof entry.phuong_an !== "string") continue; // mục hỏng: bỏ qua, không làm sập
    data.duyet.set(ma, entry);
  }
  return { data, hong: false };
}

let tmpCounter = 0;

/** Ghi NGUYÊN TỬ: tệp tạm cùng thư mục rồi rename (người đọc không bao giờ thấy tệp ghi dở). */
export async function writeFileAtomic(file, text) {
  const tmp = `${file}.tmp-${process.pid}-${++tmpCounter}`;
  try {
    await fs.writeFile(tmp, text, { encoding: "utf8", mode: 0o644 });
    await fs.rename(tmp, file);
  } catch (e) {
    await fs.rm(tmp, { force: true });
    throw e;
  }
}

function serialize(data, now) {
  const duyet = Object.fromEntries(data.duyet); // fromEntries tạo thuộc tính riêng (khoá "__proto__" do sửa tay không đổi prototype)
  return (
    JSON.stringify(
      {
        phien_ban: FILE_VERSION,
        ghi_chu: FILE_NOTE,
        ...data.extra,
        cap_nhat: isoLocal(now()),
        duyet,
      },
      null,
      2,
    ) + "\n"
  );
}

/**
 * Kho quyết định gắn với một tệp. `apply(tick)` (đã qua `validateTick`) ghi tuần tự và trả `{ moi, truoc }` (mục mới hoặc null khi bỏ duyệt; mục trước đó hoặc null);
 * `snapshot()` đọc tươi từ tệp (người dùng có thể sửa tay giữa hai lần gọi). `log(msg)` nhận cảnh báo (tệp hỏng đã đổi tên...).
 */
export function createDecisionStore({
  file,
  now = () => new Date(),
  log = (m) => console.warn(m),
}) {
  let chain = Promise.resolve();

  async function load() {
    const r = await readDecisionFile(file);
    if (r.hong) {
      const dest = `${file}.hong-${Date.now()}`;
      try {
        await fs.rename(file, dest);
        log(`Tệp quyết định hỏng, đã đổi tên thành ${path.basename(dest)} và bắt đầu rỗng.`);
      } catch (e) {
        log(`Tệp quyết định hỏng và không đổi tên được (${e?.code ?? e}); bắt đầu rỗng.`);
      }
    }
    return r.data;
  }

  async function doApply(tick) {
    const data = await load();
    const truoc = data.duyet.get(tick.ma) ?? null;
    let moi = null;
    if (tick.phuong_an === null) data.duyet.delete(tick.ma);
    else {
      // giữ trường lạ của mục cũ (người dùng sửa tay), ghi đè các trường của trang
      moi = {
        ...(truoc ?? {}),
        phuong_an: tick.phuong_an,
        ghi_chu: tick.ghi_chu,
        luc: isoLocal(now()),
      };
      // `da_xem` của lần trước KHÔNG được sót lại: không gửi thì bỏ (quay về so ngày theo `luc`)
      delete moi.da_xem;
      if (tick.da_xem) moi.da_xem = tick.da_xem;
      data.duyet.set(tick.ma, moi);
    }
    await writeFileAtomic(file, serialize(data, now));
    return { moi, truoc };
  }

  return {
    apply(tick) {
      const run = chain.then(() => doApply(tick));
      chain = run.then(
        () => undefined,
        () => undefined,
      ); // một lần ghi lỗi không làm hỏng hàng đợi
      return run;
    },
    async snapshot() {
      const r = await readDecisionFile(file);
      return { duyet: Object.fromEntries(r.data.duyet), hong: r.hong };
    },
  };
}
