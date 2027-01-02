/* global console, Buffer */
/**
 * Kiểm #2938, #3919 trong Chrome thật: quái đang gồng đòn, quái đang bị nhắm và trùm không bị cây che khuất. Mock `?duel=mock&debug=1&map=<id>` trên dist tĩnh, KHÔNG cần server:
 *
 *   npm run build -w client && node client/scripts/check-quai-cay.mjs [--map <id>] [--shots <thư mục>] [--slow-frame <ms>]
 *
 * Đặt quái sau một cây thật của bản đồ rồi chạy ĐÚNG `sc.update` của cảnh với giờ ảo, đọc độ sâu của quái: thường = theo y (dưới cây), gồng (`onFx warn`) = trên cây, hết `ms` = trả về; bị nhắm = trên cây, nhả nhắm = trả về; trùm = luôn trên cây.
 * Thêm: quái cùng màu nền (`QUAI_CHIM_NEN`) có viền tối bám sprite, quái khác không có, gục thì tắt.
 * `--shots` chụp ảnh 360x640: `truoc` (như khi chưa có luật) và `sau`.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { freePort } from "./free-port.mjs";
import { launchChrome } from "./chrome-launch.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(REPO, "client/dist");
const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
};

async function main() {
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  const shots = process.argv.includes("--shots")
    ? process.argv[process.argv.indexOf("--shots") + 1]
    : null;
  const map = process.argv.includes("--map")
    ? process.argv[process.argv.indexOf("--map") + 1]
    : "hac_phong";
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    let f = path.join(DIST, urlPath === "/" ? "index.html" : urlPath.slice(1));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.setHeader("Content-Type", MIMES[path.extname(f)] || "application/octet-stream");
    fs.createReadStream(f).pipe(res);
  });
  const port = await freePort();
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  const chrome = await launchChrome({ name: "quai-cay", extraArgs: ["--window-size=1400,900"] });
  let failures = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) failures++;
  };
  try {
    const ws = new WebSocket(chrome.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let nextId = 1;
    let pageErrors = 0;
    const pending = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === "Runtime.exceptionThrown") pageErrors++;
      pending.get(msg.id)?.(msg);
      pending.delete(msg.id);
    };
    const send = (method, params = {}) =>
      new Promise((resolve) => {
        const id = nextId++;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const evalJs = async (expression) => {
      const r = await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
      return r.result?.result?.value;
    };
    const until = async (expression, label) => {
      const t0 = Date.now();
      while (Date.now() - t0 < 30000) {
        if (await evalJs(expression).catch(() => false)) return;
        await evalJs("new Promise((r) => requestAnimationFrame(() => r(1)))").catch(() => {});
      }
      throw new Error(`Quá hạn chờ: ${label}`);
    };

    await send("Runtime.enable");
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 360,
      height: 640,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{localStorage.setItem('tg_newbie_guide_dismissed','1')}catch(e){}${slowFrameSource(slowFrameMs())}`,
    });
    await send("Page.navigate", {
      url: `http://127.0.0.1:${port}/?duel=mock&debug=1&visual=1&map=${map}`,
    });
    await until(
      "Boolean(window.__scene?.me?.() && window.__scene.lootDepth && window.__scene.visualTrees.length)",
      "cảnh có cây",
    );

    // Chọn một cây không sát rìa làm vật che; quái đứng ngay sau gốc
    const tree = JSON.parse(
      await evalJs(`(() => {
        const sc = window.__scene, t = sc.visualTrees.find((t) => t.x > 320 && t.y > 320 && t.displayHeight >= 48);
        sc.state.monsters.clear();
        sc.predX = t.x - 40; sc.predY = t.y - 110;
        const p = sc.state.players.get(sc.sid); p.x = p.px = sc.predX; p.y = p.py = sc.predY;
        sc.cameras.main.centerOn(sc.predX, sc.predY);
        const m = (kind) => ({ kind, x: t.x, y: t.y - 12, hp: 30, maxHp: 40, angle: 0 });
        sc.state.monsters.set("m-cay", m("lang"));
        return JSON.stringify({ x: t.x, y: t.y });
      })()`),
    );
    await until("Boolean(window.__scene.monsters.get('m-cay'))", "quái hiện");
    // chờ camera tới nơi và lớp hình hiện dần xong (chỉ cho ảnh)
    if (shots) await evalJs("new Promise((r) => setTimeout(() => r(1), 1500))");

    /** Chạy đúng vòng cập nhật của cảnh ở giờ ảo `sau` ms (0 = bây giờ) rồi đọc độ sâu quái `id`. */
    const depthAt = (id, after = 0) =>
      evalJs(`(() => { const sc = window.__scene, real = sc.time.now;
        try { sc.time.now = real + ${after}; sc.update(real + ${after}, 16); return sc.monsters.get(${JSON.stringify(id)}).root.depth; }
        finally { sc.time.now = real; } })()`);
    const snap = async (name) => {
      if (!shots) return;
      await evalJs(
        "new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1))))",
      );
      // ẩn HUD DOM, cắt vùng 180x180 CSS quanh con quái
      const clip = JSON.parse(
        await evalJs(`(() => { const sc = window.__scene, cam = sc.cameras.main, cv = sc.game.canvas, r = cv.getBoundingClientRect();
          const st = document.createElement("style"); st.textContent = "body *{visibility:hidden!important} canvas{visibility:visible!important}"; document.head.appendChild(st);
          const e = sc.monsters.get("m-cay"), v = cam.worldView;
          const x = r.left + ((e.root.x - v.x) / v.width) * r.width, y = r.top + ((e.root.y - v.y) / v.height) * r.height;
          return JSON.stringify({ x: x - 90, y: y - 110, width: 180, height: 180, scale: 1 }); })()`),
      );
      const r = await send("Page.captureScreenshot", { format: "png", clip });
      fs.mkdirSync(shots, { recursive: true });
      fs.writeFileSync(path.join(shots, `${name}.png`), Buffer.from(r.result.data, "base64"));
    };
    const warn = (ms) =>
      evalJs(
        `window.__scene.onFx({ kind: "warn", shape: "circle", x: ${tree.x}, y: ${tree.y - 12}, r: 56, ms: ${ms} }); 1`,
      );

    // chế độ Tự động nhắm lại con gần nhất mỗi nhịp: tắt để ca kiểm tự quyết lúc nào nhắm
    await evalJs(
      "window.__scene.tickAutoTarget = () => {}; window.__scene.setLockedTarget(null); 1",
    );
    check((await depthAt("m-cay")) < tree.y, "quái thường sau cây: xếp lớp theo y (dưới cây)");
    await evalJs("window.__scene.setLockedTarget('m-cay'); 1");
    check((await depthAt("m-cay")) > tree.y, "đang bị nhắm: nằm trên cây");
    await evalJs("window.__scene.setLockedTarget(null); 1");
    check((await depthAt("m-cay")) < tree.y, "nhả nhắm: trả về xếp lớp theo y");
    // ảnh `truoc`: cùng vùng báo nhưng tắt luật
    await evalJs("window.__scene.monsterDepth = (e) => e.root.y; 1");
    await warn(2500);
    await snap("truoc");
    await evalJs("delete window.__scene.monsterDepth; 1");
    await warn(2500);
    check((await depthAt("m-cay")) > tree.y, "đang gồng đòn: nằm trên cây");
    await snap("sau");
    check((await depthAt("m-cay", 2600)) < tree.y, "hết `ms`: trả về xếp lớp theo y");

    await evalJs(`(() => { const sc = window.__scene, m = sc.state.monsters;
      m.set("trum", { kind: "lang_vuong", x: ${tree.x}, y: ${tree.y - 12}, hp: 100, maxHp: 100, angle: 0 }); return 1; })()`);
    await until("Boolean(window.__scene.monsters.get('trum'))", "trùm hiện");
    check((await depthAt("trum")) > tree.y, "trùm sau cây: luôn nằm trên cây, không cần vùng báo");

    // #3919: đánh cận chiến sau cây. Người đứng trước quái (y lớn hơn) mà cũng sau cây: quái được nâng thì người phải vẫn vẽ trên quái
    const canChien = JSON.parse(
      await evalJs(`(() => { const sc = window.__scene, M = sc.state.monsters, now = sc.time.now, me = sc.players.get(sc.sid).root;
        const cu = [sc.predX, sc.predY];
        M.clear(); sc.update(now, 16);
        M.set("cc", { kind: "lang", x: ${tree.x}, y: ${tree.y - 24}, hp: 30, maxHp: 40, angle: 0 });
        const do_ = (dx, dy, nham) => { sc.setLockedTarget(nham ? "cc" : null);
          const p = sc.state.players.get(sc.sid); sc.predX = p.x = p.px = ${tree.x} + dx; sc.predY = p.y = p.py = ${tree.y - 24} + dy;
          sc.snapMe = true; sc.update(now, 16); const q = sc.monsters.get("cc").root; return { nguoi: me.depth, y: me.y, quai: q.depth, quaiY: q.y }; };
        const r = { truoc: do_(6, 12, true), sau: do_(6, -12, true), xa: do_(200, 12, true), tha: do_(6, 12, false) };
        sc.setLockedTarget(null); M.clear(); sc.predX = cu[0]; sc.predY = cu[1]; sc.snapMe = true; sc.update(now, 16);
        return JSON.stringify(r); })()`),
    );
    check(
      canChien.truoc.quai > tree.y && canChien.truoc.nguoi > canChien.truoc.quai,
      `đánh sau cây: người đứng trước quái vẫn vẽ trên quái (${JSON.stringify(canChien.truoc)})`,
    );
    check(canChien.sau.nguoi < canChien.sau.quai, "người đứng sau quái: vẽ dưới quái");
    check(
      canChien.xa.nguoi === canChien.xa.y && canChien.tha.nguoi === canChien.tha.y,
      "không chồng quái hoặc nhả nhắm: người xếp theo y",
    );

    // #3919: quái cùng màu nền có viền tối bám đúng khung hình; một lượt `evaluate`, vòng `sc.update` thật
    const vien = JSON.parse(
      await evalJs(`(() => { const sc = window.__scene, M = sc.state.monsters, now = sc.time.now;
        M.clear(); sc.update(now, 16);
        const m = (kind, angle) => ({ kind, x: sc.predX + 40, y: sc.predY + 40, hp: 30, maxHp: 40, angle });
        M.set("v-nen", m("ho_au", 0)); M.set("v-thuong", m("lang", 0));
        sc.update(now, 16); sc.update(now, 16);
        const e = sc.monsters.get("v-nen"), s = e.sprite, root = e.root;
        const ban = () => root.list.filter((o) => o !== s && o.frame === s.frame);
        const doc = () => ({ so: ban().length, hien: ban().filter((o) => o.visible).length,
          lech: ban().map((o) => Math.round(o.x - s.x) + "," + Math.round(o.y - s.y)).sort().join(" "),
          duoi: ban().every((o) => root.getIndex(o) < root.getIndex(s)), lat: ban().every((o) => o.flipX === s.flipX), flip: s.flipX });
        const a = doc();
        M.get("v-nen").angle = Math.PI; s.y += 3; sc.update(now + 400, 16);
        const b = doc();
        const l = sc.monsters.get("v-thuong");
        const thuong = l.root.list.filter((o) => o !== l.sprite && o.frame === l.sprite.frame).length;
        const giu = ban();
        M.delete("v-nen"); sc.update(now + 420, 16);
        return JSON.stringify({ a, b, thuong, bong: e.shadowOn, guc: giu.filter((o) => o.visible).length, sau: giu.length }); })()`),
    );
    const LECH = "-1,0 0,-1 0,1 1,0";
    check(
      vien.bong && vien.a.so === 4 && vien.a.hien === 4 && vien.a.lech === LECH && vien.a.duoi,
      `quái cùng màu nền: bốn bản viền dưới sprite (${JSON.stringify(vien.a)})`,
    );
    check(
      vien.b.flip !== vien.a.flip && vien.b.lat && vien.b.so === 4 && vien.b.lech === LECH,
      "quay mặt, đổi khung: viền bám theo sprite",
    );
    check(vien.thuong === 0, "quái khác không có viền");
    check(vien.sau === 4 && vien.guc === 0, "gục: viền tắt ngay");
    check(pageErrors === 0, `không lỗi trang (${pageErrors})`);
    ws.close();
  } finally {
    await chrome.close();
    server.close();
  }
  console.log(failures ? `\n${failures} ca đỏ` : "\nXanh");
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
