// Trợ giúp DÙNG CHUNG cho các kịch bản Chrome / CDP chạy hằng đêm (gom từ bốn kịch bản nối ở #2101 / #2107 / #2109; nit của A ở #2109):
//  - `makeFrames(evalJs)` -> `frames(n)`: chờ `n` khung hình ĐÃ VẼ trong trang (không phải thời gian tường: khung chậm / `--slow-frame` / runner chậm vẫn đủ n khung).
//  - `makeSettle({ evalJs, frames })` -> `settleModal(id)`: tấm trượt `id` đã hiện và ĐỨNG YÊN: vị trí `y` không đổi giữa hai lần đo cách nhau vài KHUNG (đo cách nhau vài ms bằng `setTimeout` đã làm `e2e:thu-mon-thap`
//    đỏ ở CI lượt 4 / 5, 17/12: hai lần đo cùng rơi vào lúc tấm CHƯA bắt đầu trượt nên "đứng yên" oan, rồi đo hình học giữa lúc đang trượt: đáy 881 > 844).
//  - `makeCentre({ J, evalJs, frames })` -> `centre(selector)`: tâm của phần tử sau khi cuộn vào giữa màn, ĐỨNG YÊN qua vài khung và điểm giữa trúng ĐÚNG nó (`elementFromPoint`); chạm / bấm theo toạ độ
//    đo MỘT lần dễ trượt khi bố cục còn dịch hoặc tấm đang trượt (CI lượt 2 của `e2e:tu-do`, 17/12: chạm nút Ngoại trang ở điện thoại trượt vì tấm bảng nhân vật còn đang trượt). Hết hạn mà vẫn chưa
//    đứng yên / chưa trúng thì trả toạ độ đo CUỐI (giữ hành vi cũ: ca kiểm báo đỏ ở chỗ nó kiểm, không ném lỗi lạ).
// Ba hàm nhận `evalJs` / `J` của từng kịch bản (mỗi kịch bản có kết nối CDP riêng) nên không giữ trạng thái chung.
import { waitUntilTrue } from "./chrome-wait.mjs";

/** @param {(expression: string) => Promise<unknown>} evalJs */
export function makeFrames(evalJs) {
  return (n) => {
    // `n` lạ (NaN, chuỗi, âm, 0): ít nhất MỘT khung. Với `k = NaN` thì `--k <= 0` luôn sai nên vòng không bao giờ kết thúc (treo tới hết hạn CDP): nit của A ở #2111
    const k = Math.max(1, Math.trunc(Number(n)) || 1);
    return evalJs(
      `new Promise((r) => { let k = ${k}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
  };
}

/**
 * @param {{ J: (js: string) => Promise<any>, evalJs: (expression: string) => Promise<unknown>, frames: (n: number) => Promise<unknown>, timeoutMs?: number }} deps
 */
export function makeCentre({ J, evalJs, frames, timeoutMs = 10000 }) {
  return async (selector) => {
    const sel = JSON.stringify(selector);
    const rectJs = `(() => { const b = document.querySelector(${sel}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`;
    let last = null;
    await waitUntilTrue(
      async () => {
        const c = await J(rectJs);
        await frames(3);
        const same = c && last && c.x === last.x && c.y === last.y;
        last = c;
        if (!same) return false;
        return evalJs(
          `(() => { const b = document.querySelector(${sel}); const e = document.elementFromPoint(${c.x}, ${c.y}); return Boolean(e) && (e === b || b.contains(e)); })()`,
        );
      },
      timeoutMs,
      0,
    );
    return J(rectJs);
  };
}

/**
 * @param {{ evalJs: (expression: string) => Promise<unknown>, frames: (n: number) => Promise<unknown>, timeoutMs?: number }} deps
 * @returns {(id: string) => Promise<boolean>} true nếu tấm đã hiện và đứng yên trước hạn
 */
export function makeSettle({ evalJs, frames, timeoutMs = 20000 }) {
  return async (id) => {
    const yOf = () =>
      evalJs(
        `(() => { const m = document.getElementById(${JSON.stringify(id)}); return m && !m.hidden && m.getBoundingClientRect().height > 0 ? m.getBoundingClientRect().y : -2; })()`,
      );
    return Boolean(
      await waitUntilTrue(
        async () => {
          const a = await yOf();
          await frames(4);
          const b = await yOf();
          return a === b && b !== -2;
        },
        timeoutMs,
        0,
      ),
    );
  };
}
