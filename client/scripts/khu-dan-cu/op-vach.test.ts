import { expect, it } from "vitest";
import { opVach } from "./op-vach";

it("dải núi thẳng đứng: các tầng vách không thẳng cột mép trái, hốc hai ô được lấp", () => {
  const [W, H] = [9, 60];
  const con = new Uint8Array(W * H).fill(1);
  const ds: (readonly [number, number, number, number])[] = [];
  const trong = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!con[y * W + x];
  opVach(
    W,
    H,
    trong,
    () => false,
    (o) => {
      for (let j = 0; j < o[3]; j++) con.fill(0, (o[1] + j) * W + o[0], (o[1] + j) * W + o[0] + o[2]);
      ds.push(o);
    },
  ); // prettier-ignore
  const trai = new Map<number, number>();
  for (const [x, y] of ds) trai.set(y, Math.min(x, trai.get(y) ?? W));
  expect(new Set(trai.values()).size).toBeGreaterThan(1);
  // tầng trên cùng của bản đồ được chừa
  for (let y = 3; y < H; y++)
    for (let x = 0; x + 2 <= W; x++) {
      const vua = [0, 1, 2].every((j) => trong(x, y - j) && trong(x + 1, y - j));
      expect(vua, `${x},${y} còn hốc`).toBe(false);
    }
});
