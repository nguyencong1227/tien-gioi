// Bộ đo bố cục DÙNG CHUNG cho hộp / bảng nổi của đợt 5 (hộp Kỳ ngộ, bảng Linh thú; QUYET_DINH_M3 mục 121) trên điện thoại dọc.
// Hai phần: `measurePanelExpr` (biểu thức chạy TRONG trang, một lượt đo đồng bộ: bài học #1577 (1), không ghép nhiều lệnh CDP rời) và
// `findPanelLayoutIssues` (thuần, có test đơn vị `panel-layout-kit.test.ts`): trả danh sách vi phạm, rỗng = đạt.
// Kiểm: hộp không tràn khung, nội dung không tràn ngang, mọi nút đủ lớn + nằm trong hộp + bấm trúng được (`elementFromPoint`),
// và (`controlsFree`) hộp NHỎ không đè nút điều khiển cảm ứng (nút chiêu, Mục tiêu): hộp Kỳ ngộ không khoá di chuyển.
import type { BoxRect, ButtonProbe } from "./e2e-dong-phu";

export interface ControlProbe {
  /** id phần tử điều khiển (vd `skills`, `btn-target`) */
  id: string;
  rect: BoxRect;
}

export interface PanelSample {
  viewport: { w: number; h: number };
  box: BoxRect | null;
  bodyOverflowX: number;
  buttons: ButtonProbe[];
  /** Các nút điều khiển đang HIỆN (không hiện thì không có trong danh sách) */
  controls: ControlProbe[];
}

/** Id các phần tử điều khiển cảm ứng mà hộp nhỏ không được đè. Từng NÚT chứ không phải khung `#skills`: bố cục vòng cung (#3868) để khung đó `display: contents`, không có hộp. */
export const TOUCH_CONTROL_IDS = [
  "sk-slash",
  "sk-sword",
  "sk-slot2",
  "sk-slot3",
  "sk-slot4",
  "sk-slot5",
  "btn-target",
] as const;

const overlaps = (a: BoxRect, b: BoxRect): boolean =>
  a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

export function findPanelLayoutIssues(
  sample: PanelSample,
  label: string,
  opts: { controlsFree?: boolean } = {},
): string[] {
  const issues: string[] = [];
  const { w: W, h: H } = sample.viewport;
  const b = sample.box;
  if (!b || b.w <= 0 || b.h <= 0) return [`${label}: không thấy hộp`];
  if (b.l < -1 || b.r > W + 1)
    issues.push(`${label}: hộp tràn ngang [${Math.round(b.l)}, ${Math.round(b.r)}] ngoài 0..${W}`);
  if (b.t < -1 || b.b > H + 1)
    issues.push(`${label}: hộp tràn dọc [${Math.round(b.t)}, ${Math.round(b.b)}] ngoài 0..${H}`);
  if (sample.bodyOverflowX > 2)
    issues.push(`${label}: nội dung tràn ngang +${Math.round(sample.bodyOverflowX)}px`);
  if (sample.buttons.length === 0) issues.push(`${label}: không đo được nút nào trong hộp`);
  for (const btn of sample.buttons) {
    if (btn.rect.w < 24 || btn.rect.h < 36)
      issues.push(
        `${label}: nút "${btn.label}" quá nhỏ (${Math.round(btn.rect.w)}x${Math.round(btn.rect.h)}px)`,
      );
    if (!btn.inViewport) issues.push(`${label}: nút "${btn.label}" nằm ngoài khung nhìn`);
    if (!btn.inBox) issues.push(`${label}: nút "${btn.label}" tràn ra khỏi hộp`);
    if (!btn.hitOk) issues.push(`${label}: nút "${btn.label}" bị phần tử khác che (${btn.hitTag})`);
  }
  if (opts.controlsFree) {
    for (const c of sample.controls) {
      if (overlaps(b, c.rect))
        issues.push(
          `${label}: hộp đè nút điều khiển #${c.id} [${Math.round(c.rect.l)},${Math.round(c.rect.t)}..${Math.round(c.rect.r)},${Math.round(c.rect.b)}] (hộp ${Math.round(b.t)}..${Math.round(b.b)})`,
        );
    }
  }
  return issues;
}

/**
 * Biểu thức đo DOM thật cho hộp `boxSel` (phần cuộn `bodySel`), kèm vị trí các nút điều khiển `controlIds` đang hiện.
 * Mỗi nút (nút đóng, năm nút đầu, nút cuối) được cuộn vào vùng nhìn của hộp rồi thử `elementFromPoint` ở tâm.
 */
export function measurePanelExpr(
  boxSel: string,
  bodySel: string,
  controlIds: readonly string[] = TOUCH_CONTROL_IDS,
): string {
  return `(() => {
  const rect = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const visible = (el) => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const W = window.innerWidth, H = window.innerHeight;
  const controls = ${JSON.stringify(controlIds)}.map((id) => document.getElementById(id)).filter(visible)
    .map((el) => ({ id: el.id, rect: rect(el) }));
  const box = document.querySelector(${JSON.stringify(boxSel)});
  if (!box || !visible(box)) return { viewport: { w: W, h: H }, box: null, bodyOverflowX: 0, buttons: [], controls };
  const boxRect = rect(box);
  const body = box.querySelector(${JSON.stringify(bodySel)});
  const bodyOverflowX = body ? body.scrollWidth - body.clientWidth : 0;
  const btns = [...box.querySelectorAll('button')].filter(visible);
  const pick = [];
  for (const el of btns) if (pick.length < 6 || el === btns[btns.length - 1]) pick.push(el);
  const buttons = pick.map((el) => {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = rect(el);
    const hit = document.elementFromPoint(r.l + r.w / 2, r.t + r.h / 2);
    const hitOk = !!hit && (hit === el || el.contains(hit));
    const hitTag = hit ? hit.tagName.toLowerCase() + (hit.id ? '#' + hit.id : '') + (hit.className ? '.' + String(hit.className).trim().replace(/\\s+/g, '.') : '') : 'null';
    return {
      label: (el.getAttribute('aria-label') || el.textContent || '').trim(),
      rect: r,
      inViewport: r.l >= -1 && r.r <= W + 1 && r.t >= -1 && r.b <= H + 1,
      inBox: r.l >= boxRect.l - 1 && r.r <= boxRect.r + 1 && r.t >= boxRect.t - 1 && r.b <= boxRect.b + 1,
      hitOk,
      hitTag,
    };
  });
  if (body) body.scrollTop = 0;
  return { viewport: { w: W, h: H }, box: boxRect, bodyOverflowX, buttons, controls };
})()`;
}
