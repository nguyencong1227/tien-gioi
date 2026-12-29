/* global console, Buffer */
/**
 * Kiểm khu dân cư (mục 114, #3175) trong Chrome thật, trên dist tĩnh, KHÔNG cần server:
 *
 *   npm run build -w client && node client/scripts/check-khu-dan-cu.mjs [--map <id>] [--shots <thư mục>] [--slow-frame <ms>]
 *
 * Mỗi bản đồ mở ở bậc Cao rồi bậc Thấp: đủ hình, bậc Thấp không tải tờ chuyển động, đứng sau nhà thì nhà mờ (chạy ĐÚNG `sc.update` với giờ ảo), ra ngoài thì rõ lại,
 * tắt cảnh kiểu mới nhà vẫn còn, rời bản đồ thì không sót hình hay texture nào. Khu đã duyệt nên mở không cần cờ; `?khudancu=0` thì không tải gì.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { launchChrome } from "./chrome-launch.mjs";
import { freePort } from "./free-port.mjs";
import { slowFrameMs, slowFrameSource } from "./slow-frame.mjs";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const MIMES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
};
const arg = (n) => {
  const i = process.argv.indexOf(n);
  return i > 0 ? process.argv[i + 1] : undefined;
};

/** Trấn có NPC đứng ngay sau cổng, quầy hàng hay cột đèn: nhãn phải được nâng (#3363). */
const NHAN_NOI = ["lac_ha", "uy_van", "trieu_khu"];

/** Mọi hình và texture của lớp đang có trong cảnh. */
const DEM = `(() => { const s = window.__scene, la = (k) => String(k).startsWith("khu-dan-cu:");
  return s.children.list.filter((o) => la(o.texture?.key)).length + "," + s.textures.getTextureKeys().filter(la).sort().join("|"); })()`;

/** Đứng sau một căn nhà, chạy vòng cập nhật thật 1 giây ảo, rồi bước ra xa và chạy tiếp. */
const CHE = `(() => {
  const s = window.__scene, nha = s.khuDanCu.che.find((c) => c.mo && c.im.frame.name.startsWith("nha_"));
  const that = s.time.now, me = s.players.get(s.sid);
  const chay = (x, y, tu) => {
    for (let t = tu; t <= tu + 1000; t += 50) {
      s.predX = x; s.predY = y; me.root.setPosition(x, y);
      const p = s.state.players.get(s.sid); p.x = p.px = x; p.y = p.py = y;
      s.time.now = that + t; s.update(that + t, 50);
    }
    return nha.im.alpha;
  };
  try {
    const dau = nha.im.alpha;
    const sau = chay(nha.o.x, nha.o.baseY - nha.o.h / 2, 0);
    const ra = chay(nha.o.x, nha.o.baseY + 40, 1050);
    return [dau, sau, ra].map((a) => a.toFixed(2)).join();
  } finally { s.time.now = that; }
})()`;

async function main() {
  if (!fs.existsSync(path.join(DIST, "index.html")))
    throw new Error("Chưa có client/dist: chạy `npm run build -w client` trước.");
  const shots = arg("--shots");
  const maps = arg("--map")
    ? [arg("--map")]
    : ["lac_ha", "uy_van", "lang_hoang", "han_van", "trieu_khu", "linh_vien_son"];
  const xin = [];
  let chan = false; // máy chủ giả làm hỏng tệp khu dân cư
  const server = http.createServer((req, res) => {
    const u = (req.url || "/").split("?")[0];
    if (u.startsWith("/assets/khu-dan-cu")) xin.push(path.basename(u));
    if (chan && u.startsWith("/assets/khu-dan-cu")) return void res.writeHead(503).end();
    let f = path.join(DIST, u === "/" ? "index.html" : u.slice(1));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.setHeader("Content-Type", MIMES[path.extname(f)] || "application/octet-stream");
    fs.createReadStream(f).pipe(res);
  });
  const port = await freePort();
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  let loi = 0;
  const check = (ok, msg) => {
    console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
    if (!ok) loi++;
  };
  let chrome;
  try {
    chrome = await launchChrome({ name: "khu-dan-cu", extraArgs: ["--window-size=1400,900"] });
    const ws = new WebSocket(chrome.page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });
    let so = 1;
    const loiTrang = [];
    const cho = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.method === "Runtime.exceptionThrown")
        loiTrang.push(m.params.exceptionDetails.exception?.description ?? "lỗi trang");
      cho.get(m.id)?.(m);
      cho.delete(m.id);
    };
    const send = (method, params = {}) =>
      new Promise((r) => {
        const id = so++;
        cho.set(id, r);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const ev = async (expression) => {
      const r = await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
      return r.result?.result?.value;
    };
    const until = async (bt, ten) => {
      const t0 = Date.now();
      while (Date.now() - t0 < 30000) {
        if (await ev(bt).catch(() => false)) return;
        await ev("new Promise((r) => setTimeout(r, 50))").catch(() => {});
      }
      throw new Error(`Quá hạn chờ: ${ten}`);
    };
    const mo = async (map, tier, co, w = 1366, h = 768) => {
      await send("Emulation.setDeviceMetricsOverride", {
        width: w,
        height: h,
        deviceScaleFactor: 1,
        mobile: w < 600,
      });
      const { result } = await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `try{localStorage.setItem("tg_quality","${tier}");localStorage.setItem("tg_newbie_guide_dismissed","1")}catch{}${slowFrameSource(slowFrameMs())}`,
      });
      await send("Page.navigate", {
        url: `http://127.0.0.1:${port}/?duel=mock&debug=1&visual=1&kycanh=1&map=${map}${co ? "" : "&khudancu=0"}`,
      });
      await until(
        `location.search.includes("map=${map}") && location.search.includes("khudancu") === ${!co} && window.__scene?.me?.() && window.__scene.visualTrees.length > 0`,
        `cảnh ${map}`,
      );
      await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: result.identifier });
    };
    // rải cảnh quan xong thì bộ mờ che người được dựng lại một lần: đo trước lúc đó là đo nửa chừng
    const raiXong = () =>
      until(
        // máy một lõi chỉ được vài khung mỗi giây, mà mỗi khung rải một lát: chạy luôn 100 lát mỗi lần hỏi cho khỏi chờ quá hạn
        `(() => { const s = window.__scene, xong = () => s.scenery?.state === "done" && !s.pendingGridTiles.length;
          for (let i = 0; i < 100 && !xong(); i++) s.stepScenery();
          return xong(); })()`,
        "rải cảnh quan",
      );
    const chup = async (ten) => {
      if (!shots) return;
      fs.mkdirSync(shots, { recursive: true });
      await ev("new Promise((r) => setTimeout(r, 1200))");
      const s = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(shots, `${ten}.png`), Buffer.from(s.result.data, "base64"));
    };
    await send("Runtime.enable");
    await send("Page.enable");

    for (const map of maps) {
      const data = JSON.parse(
        fs.readFileSync(path.join(DIST, `assets/khu-dan-cu/${map}.json`), "utf8"),
      );
      const soHinh =
        data.vat.length +
        data.vat.filter((v) => v.bong).length +
        data.vat.filter((v) => v.bong2).length;
      const chinh = `khu-dan-cu:${map}`;
      for (const tier of ["high", "low"]) {
        console.log(`${map}, bậc ${tier}:`);
        xin.length = 0;
        await mo(map, tier, true);
        await until("Boolean(window.__scene.khuDanCu)", "lớp khu dân cư");
        if (tier === "high")
          await until("window.__scene.khuDanCu.coDong", "tờ chuyển động ở bậc Cao");
        const to = [chinh, ...(tier === "high" ? [`${chinh}:dong`] : []), "khu-dan-cu:bong"]
          .sort()
          .join("|");
        const dem = await ev(DEM);
        check(dem === `${soHinh},${to}`, `đủ ${soHinh} hình, texture ${to} (${dem})`);
        await raiXong();
        const [dau, sau, ra] = (await ev(CHE)).split(",").map(Number);
        check(
          dau === 1 && sau < 0.6 && ra === 1,
          `nhà mờ khi che người, rõ lại khi ra trước (${dau} -> ${sau} -> ${ra})`,
        );
        if (NHAN_NOI.includes(map))
          check(
            await ev("[...window.__scene.npcs.values()].some((n) => n.nhan.depth > n.root.depth)"),
            "tên NPC nổi lên trên mái, quầy hàng đứng trước",
          );
        const cu = map === "lac_ha" ? "kyCanh" : "doTran";
        check(
          await ev(
            `!window.__scene.${cu} && !window.__scene.textures.exists("ky-canh:${map}${cu === "doTran" ? "-tran" : ""}")`,
          ),
          "tờ đồ trấn cũ không vẽ chồng",
        );
        if (tier === "low")
          check(!xin.includes(`${map}-dong.png`), "bậc Thấp không tải tờ chuyển động");
        if (shots && tier === "high") {
          await ev(
            `(() => { const s = window.__scene, t = s.map.townPx; s.predX = t.x; s.predY = t.y; const p = s.state.players.get(s.sid); p.x = p.px = t.x; p.y = p.py = t.y; return 1; })()`,
          );
          await chup(`${map}-1366x768`);
          await send("Emulation.setDeviceMetricsOverride", {
            width: 390,
            height: 844,
            deviceScaleFactor: 1,
            mobile: true,
          });
          await chup(`${map}-390x844`);
        }
        // dựng lại nền rồi rời bản đồ, đúng hàm mà lúc qua cổng gọi
        await ev("(() => { window.__scene.buildMapVisuals(); return 1; })()");
        check((await ev(DEM)) === dem, "dựng lại nền: nhà vẫn còn nguyên");
        await raiXong();
        const lai = (await ev(CHE)).split(",").map(Number);
        check(lai[1] < 0.6, `dựng lại nền: nhà vẫn mờ khi che người (${lai.join(" -> ")})`);
        await ev("(() => { window.__scene.dropMapVisual(false); return 1; })()");
        const sot = await ev(DEM);
        check(sot === "0,", `rời bản đồ: không sót hình, texture (${sot})`);
      }
    }
    console.log("tải hỏng:");
    // gọi lại đúng hàm lúc qua cổng, với một căn nhà 3 x 2 ô (thay `walls` thật cho dễ đếm)
    chan = true;
    await ev(
      `(() => { const s = window.__scene; s.dropMapProps(false); s.map.def.walls = [{ x: 5, y: 6, w: 3, h: 2 }]; s.startKhuDanCu(); return 1; })()`,
    );
    await until("Boolean(window.__scene.nenNha)", "nền nhà tạm");
    check(
      !(await ev("Boolean(window.__scene.khuDanCu)")),
      "tệp hỏng: vẽ nền nhà tạm ở chỗ chặn đường",
    );
    chan = false;
    await until("Boolean(window.__scene.khuDanCu)", "tải lại");
    check(await ev("!window.__scene.nenNha"), "mạng có lại: nhà tự hiện, nền tạm biến mất");
    console.log("tắt bằng ?khudancu=0:");
    xin.length = 0;
    await mo(maps[0], "high", false);
    await ev("new Promise((r) => setTimeout(r, 1500))");
    check(
      (await ev(DEM)) === "0," && !xin.length,
      `không vẽ, không tải gì (${xin.length} lần xin)`,
    );
    check(loiTrang.length === 0, `trang không ném lỗi ${loiTrang.slice(0, 2).join(" ; ")}`);
  } finally {
    await chrome?.close();
    server.close();
    server.closeAllConnections?.();
  }
  console.log(loi ? `HỎNG ${loi} chỗ` : "ĐẠT");
  process.exitCode = loi ? 1 : 0;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
