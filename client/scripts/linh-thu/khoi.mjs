// Khối tròn 3D nhỏ cho linh thú (#3504): con vật là chuỗi cầu nối nhau trong hệ (f tới trước, r sang phải, u lên cao), chiếu ra ba hướng nên hướng nào cũng cùng một con.
// Điểm nào cũng đặc, màu lấy từ dải có sẵn (chỉ viền trong là pha với màu viền), viền sẫm ngoài và viền trong ở chỗ khối trước đè khối sau.
import { Surface } from "../avatar/surface.mjs";
import { tron } from "../canh-quan/net.mjs";

const { cos, floor, hypot, max, min, round, sin, sqrt } = Math;
const NGHIENG = 0.44; // góc nhìn từ trên xuống
const [CP, SP] = [cos(NGHIENG), sin(NGHIENG)];
export const HUONG = ["down", "up", "ngang"];
export const kep = (v, a, b) => max(a, min(b, v));

/** Mặt vẽ một khung: `W` x `H`, chân ở (W/2, `dat`). */
export class Khoi {
  constructor(W, H, dat, huong, vien) {
    Object.assign(this, { W, H, dat, huong, vien });
    this.sau = new Float32Array(W * H).fill(-1e9);
    this.mau = new Int32Array(W * H).fill(-1);
    this.lop = new Int32Array(W * H);
    this.toi = new Int32Array(W * H); // màu viền trong của khối
    this.n = 0;
  }
  /** (f, r, u) -> [x, y, độ gần]. */
  chieu([f, r, u]) {
    const [x, d] = this.huong === "ngang" ? [f, r] : this.huong === "down" ? [-r, f] : [r, -f];
    return [this.W / 2 + x, this.dat - u * CP + d * SP, d * CP + u * SP];
  }
  /** Lệch trên màn hình -> lệch (f, r, u). */
  nguoc(dx, dy, dz) {
    const d = dz * CP + dy * SP;
    const u = dz * SP - dy * CP;
    return this.huong === "ngang" ? [dx, d, u] : this.huong === "down" ? [d, -dx, u] : [-d, dx, u];
  }
  /**
   * Chuỗi cầu qua các nút [f, r, u, bán kính]. `S` dải màu tối -> sáng; `hoa(p, t, n)` trả dải khác, hoặc số bậc cộng thêm, hoặc null (p = điểm trên mặt, t = 0..1 dọc chuỗi).
   * `gop`: cùng lớp với khối vừa vẽ, không có viền trong ở chỗ giáp.
   */
  chuoi(nut, S, { hoa = null, gop = false, nen = 0 } = {}) {
    if (!gop) this.n++;
    const L = nut.length - 1;
    for (let i = 0; i < max(1, L); i++) {
      const a = nut[i];
      const b = nut[i + 1] ?? a;
      const buoc = max(1, round(hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 0.35));
      for (let j = 0; j <= buoc; j++) {
        const q = j / buoc;
        const c = a.map((v, m) => v + (b[m] - v) * q);
        this.cau(c, S, hoa, (i + q) / max(1, L), nen);
      }
    }
    return this;
  }
  cau([f, r, u, R], S, hoa, t, nen) {
    const [x, y, z] = this.chieu([f, r, u]);
    for (let b = floor(y - R); b <= y + R; b++)
      for (let a = floor(x - R); a <= x + R; a++) {
        const [dx, dy] = [a + 0.5 - x, b + 0.5 - y];
        const q = R * R - dx * dx - dy * dy;
        if (q < 0 || a < 0 || b < 0 || a >= this.W || b >= this.H) continue;
        const dz = sqrt(q);
        const i = b * this.W + a;
        if (z + dz <= this.sau[i]) continue;
        const n = [dx / R, dy / R, dz / R];
        const s = -0.42 * n[0] - 0.72 * n[1] + 0.5 * n[2];
        let D = S;
        let v = 1.1 + s * 2.3 + nen;
        if (hoa) {
          const l = this.nguoc(dx, dy, dz);
          const h = hoa([f + l[0], r + l[1], u + l[2]], t, l.map((g) => g / R)); // prettier-ignore
          if (typeof h === "number") v += h;
          else if (h) D = h;
        }
        this.sau[i] = z + dz;
        this.mau[i] = D[kep(floor(v), 0, D.length - 1)];
        this.lop[i] = this.n;
        this.toi[i] = tron(S[0], this.vien, 0.45);
      }
  }
  /** Chấm từng điểm ở (f, r, u) (mắt, mũi, chuông): `mau` là hàng chữ, `bang` chữ -> màu. Bị khối khác che thì thôi. */
  cham(p, mau, bang, { hut = 1.6 } = {}) {
    const [x, y, z] = this.chieu(p);
    const [ox, oy] = [round(x - mau[0].length / 2), round(y - mau.length / 2)];
    const g = this.sau[kep(floor(y), 0, this.H - 1) * this.W + kep(floor(x), 0, this.W - 1)];
    if (g > z + hut) return this;
    mau.forEach((h, b) =>
      [...h].forEach((c, a) => {
        const i = (oy + b) * this.W + ox + a;
        if (c === "." || this.mau[i] === undefined || this.mau[i] < 0) return;
        this.mau[i] = bang[c];
        this.lop[i] = this.n;
        this.toi[i] = bang[c];
      }),
    );
    return this;
  }
  /** Ra mặt vẽ có viền. */
  xong() {
    const { W, H, vien } = this;
    const o = new Surface(W, H);
    const co = (x, y) => x >= 0 && y >= 0 && x < W && y < H && this.mau[y * W + x] >= 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!co(x, y)) {
          if (co(x - 1, y) || co(x + 1, y) || co(x, y - 1) || co(x, y + 1)) o.set(x, y, vien);
          continue;
        }
        // khối ở sau, ngay cạnh khối trước gần hơn hẳn: tối lại
        const che = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => co(x + a, y + b) && this.lop[i + a + b * W] !== this.lop[i] && this.sau[i + a + b * W] > this.sau[i] + 1.3); // prettier-ignore
        o.set(x, y, che ? this.toi[i] : this.mau[i]);
      }
    return o;
  }
}
