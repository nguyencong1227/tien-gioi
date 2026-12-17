/**
 * Chạy `placeSceneryGen` theo LÁT (L2 của #2146, `docs/THIET_KE_CANH_DA_DANG.md` mục 6.4): `placeScenery` mất ~17-25 ms ở 1x (~70-100 ms ở CPU 4x) nên KHÔNG dựng trong một khung. `step(budgetMs)` chạy
 * generator tới khi hết ngân sách thời gian của khung (luôn chạy >= 1 lát để không bỏ đói). Đồng hồ do BÊN GỌI đưa vào (mô-đun này không đọc đồng hồ: bộ rải phải thuần và tất định).
 */
import type { Tier } from "../quality";
import type { SceneryMap, SceneryNpc } from "./scenery-grid";
import { placeSceneryGen } from "./scenery-place";
import type { SceneryCatalog, ScenerySet } from "./scenery-types";

export class SceneryJob {
  private readonly gen: Generator<void, ScenerySet, void>;
  private out: ScenerySet | null = null;
  private stepCount = 0;
  private msTotal = 0;
  private msMax = 0;
  private err: string | null = null;

  constructor(
    map: SceneryMap,
    catalog: SceneryCatalog,
    tier: Tier,
    npcs: readonly SceneryNpc[],
    /** Đồng hồ (ms) do cảnh đưa vào, vd `performance.now`. */
    private readonly clock: () => number,
  ) {
    this.gen = placeSceneryGen(map, catalog, tier, npcs);
  }

  /** Kết quả khi đã xong, ngược lại `null`. */
  get result(): ScenerySet | null {
    return this.out;
  }

  get done(): boolean {
    return this.out !== null;
  }

  /** Số lát đã chạy và tổng thời gian chạy (ms): chẩn đoán / E2E. */
  get steps(): number {
    return this.stepCount;
  }
  get ms(): number {
    return this.msTotal;
  }
  /** Thời gian LÂU NHẤT của MỘT lần gọi `step` / `tryStep` (ms): phần việc của bộ rải trong một khung. E2E đo cái này thay cho độ dài khung (khung dài do cả trang, không riêng cảnh quan). */
  get maxMs(): number {
    return this.msMax;
  }

  /** Lý do thất bại của `tryStep` (`null` nếu chưa lỗi). */
  get error(): string | null {
    return this.err;
  }

  /**
   * Như `step` nhưng KHÔNG ném lỗi (dữ liệu `scenery.json` lạ có thể làm bộ rải ném lỗi giữa chừng): trả `"running"` / `"done"` / `"failed"`. `failed` là
   * trạng thái cuối: bên gọi bỏ việc và GIỮ cây mặc định (điều kiện của A, #2164); gọi tiếp không làm gì.
   */
  tryStep(budgetMs: number): "running" | "done" | "failed" {
    if (this.err !== null) return "failed";
    try {
      return this.step(budgetMs) ? "done" : "running";
    } catch (e) {
      this.err = e instanceof Error ? e.message : String(e);
      return "failed";
    }
  }

  /** Chạy tới hết `budgetMs` (>= 1 lát mỗi lần gọi); trả `true` khi đã xong. Gọi tiếp sau khi xong không làm gì. */
  step(budgetMs: number): boolean {
    if (this.out) return true;
    const t0 = this.clock();
    for (;;) {
      const r = this.gen.next();
      this.stepCount++;
      if (r.done) {
        this.out = r.value;
        break;
      }
      if (!(this.clock() - t0 < budgetMs)) break; // `!(a < b)` cũng dừng khi đồng hồ trả NaN
    }
    const dt = Math.max(0, this.clock() - t0);
    this.msTotal += dt;
    if (dt > this.msMax) this.msMax = dt;
    return this.out !== null;
  }
}
