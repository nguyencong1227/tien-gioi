/** Huy hiệu thế cục trong góc bản đồ nhỏ (#3495; hình duyệt KC-38..41): thấy từ lúc báo trước tới lúc tan, ở mọi bản đồ. Rê chuột thì hiện tên, nơi và giờ. */
import { getMap, type LoaiTheCuc, type TheCucMsg } from "@tien-gioi/shared";

/** Thứ tự ô trong `assets/the-cuc/bieu.png` (test canh với `BIEU` ở `client/scripts/the-cuc/dong-goi.mjs`). */
export const BIEU_O: readonly LoaiTheCuc[] = ["thu_trieu", "huyet_nguyet", "bao_vat", "le_hoi"];

/** Ô hình và câu chú thích; `null` = không có thế cục (hoặc loại client chưa biết). Giờ tính một lần lúc nhận tin nên không cần đếm lùi. */
export function bieuCua(msg: TheCucMsg, now: Date): { o: number; chu: string } | null {
  const o = msg ? BIEU_O.indexOf(msg.loai) : -1;
  if (!msg || o < 0) return null;
  const d = new Date(now.getTime() + (Number.isFinite(msg.leftMs) ? Math.max(0, msg.leftMs) : 0));
  const gio = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  const noi = getMap(msg.mapId)?.def.name;
  const luc = msg.phase === "bao_truoc" ? `bắt đầu lúc ${gio}` : `đang diễn ra, tới ${gio}`;
  return { o, chu: `${msg.title}${noi ? ` ở ${noi}` : ""}: ${luc}` };
}

/** Vẽ lại huy hiệu theo tin mới nhất; ô dựng lần đầu cần tới. */
export function veBieu(msg: TheCucMsg, now = new Date(), doc: Document = document): void {
  const b = bieuCua(msg, now);
  let el = doc.getElementById("the-cuc-bieu");
  if (!b) return void el?.remove();
  if (!el) {
    const khung = doc.getElementById("minimap-wrap");
    if (!khung) return;
    el = doc.createElement("span");
    el.id = "the-cuc-bieu";
    el.setAttribute("role", "img");
    khung.append(el);
  }
  el.style.setProperty("--o", String(b.o));
  el.title = b.chu;
  el.setAttribute("aria-label", b.chu);
}
