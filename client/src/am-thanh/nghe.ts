/** Trang nghe thử `?nghe=1` (mục 111.5): liệt kê mọi bản nhạc / tiếng kèm MÃ để người dùng nghe lại rồi báo sửa theo mã. Chunk nạp riêng, người chơi thường không tải. */
import { ambFile, loadWorldData } from "./tieng-quai";
import { SKILL_BY_ID, T } from "@tien-gioi/shared";
import { sound } from "../audio";
import { FIRST_CODE, loadCastLib } from "./tieng-chieu";
import { loadCatalog, type AudioFile, type SampleId } from "./danh-muc";

/** Tiếng tổng hợp bằng mã (không có tệp); tiếng chung theo hệ (AT-40..49) chỉ là bản lùi nên không liệt kê. */
export const SYNTH: ReadonlyArray<{ code: string; play: () => void }> = [
  { code: "AT-20", play: () => sound.slash() },
  { code: "AT-21", play: () => sound.sword() },
  { code: "AT-22", play: () => sound.hit() },
  { code: "AT-23", play: () => sound.hit(true) },
  { code: "AT-24", play: () => sound.warn() },
  { code: "AT-25", play: () => sound.forge() },
  { code: "AT-26", play: () => sound.pickup() },
  { code: "AT-27", play: () => sound.levelup(false) },
  { code: "AT-28", play: () => sound.breakfail() },
  { code: "AT-29", play: () => sound.questDone() },
  { code: "AT-30", play: () => sound.boss("cast") },
  { code: "AT-31", play: () => sound.boss("strike") },
  { code: "AT-32", play: () => sound.boss("phase") },
  { code: "AT-33", play: () => sound.boss("enrage") },
  { code: "AT-34", play: () => sound.boss("armor") },
  { code: "AT-35", play: () => sound.boss("summon") },
  { code: "AT-36", play: () => sound.bolt() },
  ...[T.Grass, T.TallGrass, T.Dirt, T.Stone, T.Sand].map((t, i) => ({
    code: `AT-${371 + i}`,
    play: () => [0, 1, 2, 3].forEach((k) => setTimeout(() => sound.step(t, k % 2 === 0), k * 330)),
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
  const button = (text: string, to: HTMLElement, fn: () => void) => {
    const b = add("button", text, to);
    b.style.cssText = "min-height:44px;padding:8px 12px";
    b.addEventListener("click", fn);
  };
  add("h2", "Nghe thử âm thanh");
  add("p", "Bấm để nghe. Báo sửa bằng mã, ví dụ: NH-02 to quá.");
  const group = (title: string, items: Array<{ code: string; label: string; play(): void }>) => {
    add("h3", title, main);
    const row = add("div", "", main);
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
    for (const it of items) {
      button(`${it.code} ${it.label}`, row, it.play);
    }
  };
  const track = (t: AudioFile) => ({ ...t, play: () => sound.preview(t) });
  const main = add("div", "Đang tải");
  Promise.all([loadWorldData(), loadCatalog()]).then(
    ([d, c]) => {
      main.textContent = "";
      sound.world.data = d;
      sound.catalog.set(c);
      const label = <T extends { code: string }>(t: T) => ({ label: d.ten[t.code] ?? "", ...t });
      group("Nhạc nền", [...sound.catalog.music.values()].map(track).map(label));
      group(
        "Môi trường",
        Object.entries(d.mt).map(([id, m]) => ({ ...track(ambFile(id, m)), label: m.ten })),
      );
      group(
        "Quái, trùm, nghề",
        Object.entries(d.tep).map(([id, t]) => ({
          code: t.ma,
          label: t.ten,
          play: () => void playWhenReady(id),
        })),
      );
      group(
        "Tiếng dạng tệp",
        [...sound.catalog.samples.values()].map((t) =>
          label({ ...t, play: () => void sound.playFile(t.id as SampleId) }),
        ),
      );
      group("Tiếng tổng hợp", SYNTH.map(label));
    },
    () => (main.textContent = "Không tải được danh mục."),
  );
  add("h3", "Tiếng từng chiêu");
  const casts = add("div", "Đang tải");
  loadCastLib().then(
    ({ table }) => {
      casts.textContent = "";
      casts.style.cssText = "display:flex;flex-wrap:wrap;gap:8px";
      for (const c of castEntries(Object.keys(table))) {
        button(`${c.code} ${c.label}`, casts, () => void sound.previewCast(c.def));
      }
    },
    () => (casts.textContent = "Không tải được bảng tiếng chiêu."),
  );
  button("Dừng nhạc", box, () => sound.preview(null));
  button("Đóng", box, () => {
    sound.preview(null);
    box.remove();
  });
  document.body.append(box);
}
