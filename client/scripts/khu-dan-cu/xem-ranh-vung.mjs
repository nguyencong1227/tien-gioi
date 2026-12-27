// Tờ xem rào, tường, cổng theo vùng, cạnh nhân vật thật để so cỡ (x2, đúng cỡ trong game).
// `node client/scripts/khu-dan-cu/xem-ranh-vung.mjs [tệp png]`
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { congVung, RANH, raoDoc, raoNgang } from "./ranh-vung.mjs";

const NEN = {
  am_suong: 0x7f9a90,
  trieu_khu: 0x5f7f86,
  u_hon_dien: 0x4a4a60,
  han_van: 0xd5e2ec,
  lang_hoang: 0xb8b8a0,
  thien_mon_ha: 0xc4dcec,
  hac_phong: 0x9a9468,
  kiem_trach: 0x8c9ca0,
};
const [W, H] = [580, 250];
const ds = Object.keys(RANH);
const to = new Surface(W * 2, H * Math.ceil(ds.length / 2));
ds.forEach((v, i) => {
  const [X, Y] = [(i % 2) * W, (i >> 1) * H];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) to.set(X + x, Y + y, NEN[v]);
  // `x` tâm, `y` chân: rào ngang nối vào hai chân cổng, rào dọc ở mép
  const dat = (t, x, y) => to.blit(t.s.scale(2), X + x - t.w, Y + y - t.h * 2);
  const day = H - 30;
  dat(raoDoc(v, 5), 32, day);
  dat(raoNgang(v, 4), 48 + 64, day);
  dat(congVung(v, 4), 48 + 128 + 96, day);
  dat(raoNgang(v, 5), 48 + 128 + 192 + 80, day);
  to.blit(
    composeFrame(SIZES.S, LOOKS[i % 2 ? "nu" : "nam"], "down", "idle", 0),
    X + 252,
    Y + day - 46,
  );
});
const ra =
  process.argv[2] ??
  fileURLToPath(new URL("../../../docs/screenshots/khu-dan-cu/ranh-vung.png", import.meta.url));
fs.writeFileSync(ra, to.toPNG());
