// Bố cục nút điện thoại kiểu vòng cung (mục 149.3, #3868): bật / tắt lớp `hud-cung` trên <html> và chỗ của nút Đột phá. Vị trí các nút ở `hud-cung.css`.
import { getDisplay, onDisplayChange } from "./gfx/display";
import { readPref, writePref } from "./ui-util";

const TAY_KEY = "tg_tay";
const CO_KEY = "tg_co_nut";

/** Chưa có tham số `?hud=` thì dùng bố cục này. */
const DEFAULT_ON = true;

/** `?hud=cung` bật, `?hud=cu` về bố cục cũ. */
export function hudCungWanted(search: string): boolean {
  const v = new URLSearchParams(search).get("hud");
  return v === "cung" ? true : v === "cu" ? false : DEFAULT_ON;
}

/** Nút Đột phá: đủ tu vi thì ngay dưới ba thanh, chưa đủ thì là một mục trong menu; bố cục cũ thì về cụm kỹ năng. */
export function placeBreak(doc: Document): void {
  const btn = doc.getElementById("sk-break");
  if (!btn) return;
  const on = doc.documentElement.classList.contains("hud-cung");
  const ready = btn.classList.contains("ready");
  const host = doc.getElementById(!on ? "skills" : ready ? "hud" : "hud-menu-items");
  if (!host || btn.parentElement === host) return;
  const before = !on
    ? doc.getElementById("sk-med")
    : ready
      ? (host.querySelector(".bar.exp")?.nextSibling ?? null)
      : null;
  host.insertBefore(btn, before);
}

export function setupHudCung(doc: Document, search: string): void {
  const wanted = hudCungWanted(search);
  const sync = () => {
    const d = getDisplay();
    doc.documentElement.classList.toggle("hud-cung", wanted && d.form === "phone" && d.touch);
    placeBreak(doc);
  };
  onDisplayChange(sync);
  sync();
  // "Đổi bên nút" (mục 151.7): cả màn lật gương, phần việc nằm ở `hud-cung.css` (`data-tay`)
  const box = doc.getElementById("set-tay-trai") as HTMLInputElement;
  const apply = () => (doc.documentElement.dataset.tay = box.checked ? "trai" : "phai");
  box.checked = readPref(TAY_KEY) === "trai";
  box.onchange = () => writePref(TAY_KEY, apply());
  apply();
  // cỡ nút: hệ số `--k` ở `hud-cung.css`; giá trị lạ thì ô chọn rỗng, quay về Vừa
  const size = doc.getElementById("set-co-nut") as HTMLSelectElement;
  const resize = () => (doc.documentElement.dataset.coNut = size.value ||= "vua");
  size.value = readPref(CO_KEY) ?? "vua";
  size.onchange = () => writePref(CO_KEY, resize());
  resize();
}
