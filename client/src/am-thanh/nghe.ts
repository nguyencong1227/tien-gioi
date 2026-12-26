/** Trang nghe thử `?nghe=1` (mục 111.5): liệt kê mọi bản nhạc / tiếng kèm MÃ để người dùng nghe lại rồi báo sửa theo mã. Chunk nạp riêng, người chơi thường không tải. */
import { ambFile, loadWorldData } from "./tieng-quai";
import { ELEMENTS, SKILL_BY_ID } from "@tien-gioi/shared";
import { sound } from "../audio";
import { FIRST_CODE, loadCastLib } from "./tieng-chieu";
import { MUSIC, SAMPLES, type AudioFile, type SampleId } from "./danh-muc";

/** Tiếng tổng hợp bằng mã (không có tệp); tiếng chiêu theo hệ là AT-40 trở đi. */
export const SYNTH: ReadonlyArray<{ code: string; label: string; play: () => void }> = [
  { code: "AT-20", label: "Vung kiếm chém", play: () => sound.slash() },
  { code: "AT-21", label: "Phóng kiếm khí", play: () => sound.sword() },
  { code: "AT-22", label: "Trúng đòn", play: () => sound.hit() },
  { code: "AT-23", label: "Trúng đòn chí mạng", play: () => sound.hit(true) },
  { code: "AT-24", label: "Báo đứng trong vùng nguy hiểm", play: () => sound.warn() },
  { code: "AT-25", label: "Rèn trang bị", play: () => sound.forge() },
  { code: "AT-26", label: "Nhặt đồ", play: () => sound.pickup() },
  { code: "AT-27", label: "Lên tầng", play: () => sound.levelup(false) },
  { code: "AT-28", label: "Đột phá thất bại", play: () => sound.breakfail() },
  { code: "AT-29", label: "Xong nhiệm vụ", play: () => sound.questDone() },
  { code: "AT-30", label: "Trùm gồng chiêu", play: () => sound.boss("cast") },
  { code: "AT-31", label: "Trùm giáng đòn", play: () => sound.boss("strike") },
  { code: "AT-32", label: "Trùm đổi giai đoạn", play: () => sound.boss("phase") },
  { code: "AT-33", label: "Trùm cuồng nộ", play: () => sound.boss("enrage") },
  { code: "AT-34", label: "Trùm dựng giáp", play: () => sound.boss("armor") },
  { code: "AT-35", label: "Trùm gọi quái", play: () => sound.boss("summon") },
  { code: "AT-36", label: "Đạn của quái", play: () => sound.bolt() },
  ...ELEMENTS.map((e, i) => ({
    code: `AT-${40 + i}`,
    label: `Chiêu hệ ${e.name} (bản lùi)`,
    play: () => sound.cast({ id: "", element: e.id, shape: "cone", reqRealm: 1 }, true),
  })),
];

/** Tiếng riêng từng chiêu, theo thứ tự bảng `tieng-chieu.json`. */
export const castEntries = (ids: readonly string[]) =>
  ids.flatMap((id, i) => {
    const def = SKILL_BY_ID[id];
    return def ? [{ code: `AT-${FIRST_CODE + i}`, label: def.name, def }] : [];
  });

/** Lần bấm đầu phải tải tệp: thử lại tối đa 3 giây. */
async function playWhenReady(id: string) {
  sound.preview(null);
  for (let i = 0; i < 60 && !sound.playWorld(id); i++) await new Promise((r) => setTimeout(r, 50));
}

export function openNghe(): void {
  const box = document.createElement("section");
  box.id = "nghe-thu";
  box.setAttribute("aria-label", "Nghe thử âm thanh");
  box.style.cssText =
    "position:fixed;inset:0;z-index:99999;overflow:auto;background:#1d1914;color:#f0e6d2;padding:16px;font:16px/1.5 sans-serif";
  const add = (tag: string, text: string, to: HTMLElement = box) => {
    const el = document.createElement(tag);
    el.textContent = text;
    to.append(el);
    return el;
  };
  add("h2", "Nghe thử âm thanh");
  add("p", "Bấm để nghe. Báo sửa bằng mã, ví dụ: NH-02 to quá.");
  const group = (title: string, items: Array<{ code: string; label: string; play(): void }>) => {
    add("h3", title);
    const row = add("div", "");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    for (const it of items) {
      const b = add("button", `${it.code} ${it.label}`, row);
      b.style.cssText = "min-height:44px;padding:8px 12px";
      b.addEventListener("click", it.play);
    }
  };
  const track = (t: AudioFile) => ({ ...t, play: () => sound.preview(t) });
  group("Nhạc nền", Object.values(MUSIC).map(track));
  loadWorldData().then(
    (d) => {
      sound.world.data = d;
      group(
        "Môi trường",
        Object.entries(d.mt).map(([id, m]) => track(ambFile(id, m))),
      );
      group(
        "Quái, trùm, nghề",
        Object.entries(d.tep).map(([id, t]) => ({
          code: t.ma,
          label: t.ten,
          play: () => void playWhenReady(id),
        })),
      );
    },
    () => add("p", "Không tải được bảng tiếng quái."),
  );
  group("Tiếng dạng tệp", [
    ...Object.values(SAMPLES).map((t) => ({
      ...t,
      play: () => void sound.playFile(t.id as SampleId),
    })),
  ]);
  group("Tiếng tổng hợp", [...SYNTH]);
  add("h3", "Tiếng từng chiêu");
  const casts = add("div", "Đang tải");
  loadCastLib().then(
    ({ table }) => {
      casts.textContent = "";
      casts.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
      for (const c of castEntries(Object.keys(table))) {
        const b = add("button", `${c.code} ${c.label}`, casts);
        b.style.cssText = "min-height:44px;padding:8px 12px";
        b.addEventListener("click", () => void sound.previewCast(c.def));
      }
    },
    () => (casts.textContent = "Không tải được bảng tiếng chiêu."),
  );
  const stop = add("button", "Dừng nhạc");
  const close = add("button", "Đóng");
  for (const b of [stop, close])
    b.style.cssText = "margin:16px 8px 0 0;min-height:44px;padding:8px 12px";
  stop.addEventListener("click", () => sound.preview(null));
  close.addEventListener("click", () => {
    sound.preview(null);
    box.remove();
  });
  document.body.append(box);
}
