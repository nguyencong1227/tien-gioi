// Trợ giúp DÙNG CHUNG cho các kịch bản Chrome / CDP chạy hằng đêm (gom từ bốn kịch bản nối ở #2101 / #2107 / #2109; nit của A ở #2109):
//  - `makeFrames(evalJs)` -> `frames(n)`: chờ `n` khung hình ĐÃ VẼ trong trang (không phải thời gian tường: khung chậm / `--slow-frame` / runner chậm vẫn đủ n khung).
//  - `makeCentre({ J, evalJs, frames })` -> `centre(selector)`: tâm của phần tử sau khi cuộn vào giữa màn, ĐỨNG YÊN qua vài khung và điểm giữa trúng ĐÚNG nó (`elementFromPoint`); chạm / bấm theo toạ độ
//    đo MỘT lần dễ trượt khi bố cục còn dịch hoặc tấm đang trượt (CI lượt 2 của `e2e:tu-do`, 17/12: chạm nút Ngoại trang ở điện thoại trượt vì tấm bảng nhân vật còn đang trượt). Hết hạn mà vẫn chưa
//    đứng yên / chưa trúng thì trả toạ độ đo CUỐI (giữ hành vi cũ: ca kiểm báo đỏ ở chỗ nó kiểm, không ném lỗi lạ).
// Ba hàm nhận `evalJs` / `J` của từng kịch bản (mỗi kịch bản có kết nối CDP riêng) nên không giữ trạng thái chung.
import { waitUntilTrue } from "./chrome-wait.mjs";

/** @param {(expression: string) => Promise<unknown>} evalJs */
export function makeFrames(evalJs) {
  return (n) =>
    evalJs(
      `new Promise((r) => { let k = ${Number(n)}; const f = () => (--k <= 0 ? r(1) : requestAnimationFrame(f)); requestAnimationFrame(f); })`,
    );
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
