// Nối cảnh quan (L2 của #2146) vào `WorldScene`: canh nối dây bằng đọc nguồn (đột biến bỏ một dòng nối phải đỏ ở đây hoặc ở E2E `e2e:canh-quan`).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const src = fs.readFileSync(
  fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
  "utf-8",
);
const body = (name: string): string => {
  const i = src.indexOf(`  private ${name}(`);
  expect(i, `thiếu hàm ${name}`).toBeGreaterThan(0);
  return src.slice(i, src.indexOf("\n  }\n", i));
};

describe("nối cảnh quan ở WorldScene", () => {
  it("`startScenery` chạy CUỐI `buildTiledVisual` (sau `buildOccluders`), và chỉ khi cờ `?scenery=1` bật", () => {
    const tiled = src.slice(
      src.indexOf("  private buildTiledVisual(): boolean {"),
      src.indexOf("  private startScenery()"),
    );
    expect(tiled).toMatch(/this\.buildOccluders\(\);\s*this\.startScenery\(\);\s*return true;/);
    expect(body("startScenery")).toMatch(/sceneryMode\(window\.location\.search\)/);
    expect(body("startScenery")).toMatch(/if \(mode === "off"\) return;/);
  });

  it("`update` gọi `stepScenery` sau `stepOcclusion`; mỗi khung có ngân sách thời gian (`SceneryJob.tryStep(SCENERY_BUDGET_MS)`, không bao giờ ném lỗi)", () => {
    const upd = src.slice(src.indexOf("  update(_t: number, deltaMs: number) {"));
    const a = upd.indexOf("this.stepOcclusion(deltaMs);");
    const b = upd.indexOf("this.stepScenery();");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(body("stepScenery")).toMatch(/run\.job\.tryStep\(SCENERY_BUDGET_MS\)/);
    expect(body("stepScenery"), "không gọi `step` trần (sẽ ném lỗi ra vòng cập nhật)").not.toMatch(
      /run\.job\.step\(/,
    );
    expect(src).toMatch(/const SCENERY_BUDGET_MS = 1\.5;/);
  });

  it("`applyScenery` CHỈ thay cây khi các khuôn phủ ĐÚNG số ô `T.Tree` (ô chặn không được trống hình), đọc ô từ `map.tiles` và KHÔNG ghi vào đó", () => {
    const f = body("applyScenery");
    expect(f).toMatch(/covered !== treeCells/);
    expect(f).toMatch(/st\.state = "kept"/);
    expect(f).toMatch(
      /if \(t === T\.Tree\) treeCells\+\+;\s*else if \(t === T\.Rock\) rockCells\+\+;/,
    );
    expect(f, "đồ hoạ KHÔNG đổi va chạm: không ghi vào map.tiles").not.toMatch(
      /map\.tiles\s*(\[[^\]]*\])?\s*=[^=]/,
    );
    expect(f).toMatch(/this\.buildOccluders\(\)/); // cổ thụ vào bộ mờ che người (L3)
  });

  it("cây mặc định đã thay được ẨN rồi huỷ DẦN theo lô (không huỷ một lúc); `destroyTiledVisual` dọn việc dở dang và cây chờ huỷ", () => {
    expect(body("applyScenery")).toMatch(
      /tr\.setVisible\(false\);\s*this\.retiringTrees\.push\(tr\)/,
    );
    expect(body("stepScenery")).toMatch(/SCENERY_RETIRE_PER_FRAME/);
    const d = body("destroyTiledVisual");
    expect(d).toMatch(/this\.sceneryRun = undefined/);
    expect(d).toMatch(/this\.scenery = undefined/);
    expect(d).toMatch(/this\.retiringTrees = \[\]/);
  });

  it("số đo `maxStepMs` (lần gọi bộ rải lâu nhất trong một khung) được chép từ job cả lúc đang rải lẫn lúc thay cây, cho E2E", () => {
    expect(body("stepScenery")).toMatch(/st\.maxStepMs = run\.job\.maxMs;/);
    expect(body("applyScenery")).toMatch(/st\.maxStepMs = job\.maxMs;/);
    expect(body("startScenery")).toMatch(/maxStepMs: 0,/);
  });

  it("rải bị lỗi (`failed`) thì bỏ việc, GIỮ cây mặc định, ghi lý do (điều kiện của A, #2164)", () => {
    const f = body("stepScenery");
    expect(f).toMatch(/r === "failed"/);
    expect(f).toMatch(
      /r === "failed"\) \{\s*(?:\/\/[^\n]*\s*)?this\.sceneryRun = undefined;\s*st\.state = "kept";\s*st\.error = [^;]+;\s*return;\s*\}/,
    );
  });

  it("`startScenery` đọc `scenery.json` của gói `map:<id>`: `?scenery=1` TƯỜNG MINH (thiếu / hỏng / rỗng thì catalog tạm), chế độ `auto` chỉ nhận gói THẬT (mọi cây có khung thật: `looks` rỗng) và ngược lại BỎ HẲN, bỏ lần tải dở khi đã dựng lại", () => {
    const f = body("startScenery");
    expect(f).toMatch(/const explicit = mode === "explicit";/);
    expect(f).toMatch(/packs\(\)\.fileUrl\(mapPackId\(id\), sceneryPackPath\(artId\)\)/);
    expect(f).toMatch(
      /if \(!url\) \{\s*if \(explicit\) this\.beginScenery\(id, tempCatalog\(id\), "temp"\);\s*else drop\(/,
    );
    expect(f).toMatch(/sceneryFromPackJson\(raw, artId\)/);
    expect(f).toMatch(
      /data\.catalog\.kinds\.length > 0 && \(explicit \|\| data\.looks\.size === 0\)\)\s*this\.beginScenery\(id, data, "pack"\)/,
    );
    expect(f).toMatch(
      /else if \(explicit\) this\.beginScenery\(id, tempCatalog\(id\), "temp-fallback"\)/,
    );
    // bỏ hẳn: giữ cây mặc định, ghi `kept` / `none` + lý do, KHÔNG gọi catalog tạm, KHÔNG ném lỗi
    expect(f).toMatch(/st\.state = "kept";\s*st\.source = "none";\s*st\.error = why;/);
    expect(
      (f.match(/tempCatalog\(id\)/g) ?? []).length,
      "chỉ hai chỗ dùng hình tạm, cả hai sau `explicit`",
    ).toBe(2);
    expect(f).toMatch(/seq !== this\.scenerySeq/);
    expect(f, "KHÔNG kéo sanitizeScenery vào gói client (điều kiện của A)").not.toMatch(
      /sanitizeScenery/,
    );
    expect(src, "WorldScene không import sanitizeScenery").not.toMatch(
      /import[^;]*sanitizeScenery/,
    );
    // rời bản đồ cũng vô hiệu lần tải dở
    expect(body("destroyTiledVisual")).toMatch(/this\.scenerySeq\+\+/);
  });

  it("`applyScenery` chỉ vẽ cây và cảnh CHẶN (thảm / cảnh không chặn chưa có đường vẽ) và dựng sprite trong try / catch: lỗi thì huỷ phần đã tạo, giữ hình mặc định", () => {
    const f = body("applyScenery");
    expect(f).toMatch(/p\.kind\.group !== "cay"\) continue/);
    expect(f).toMatch(
      /try \{\s*const made = this\.createSceneryTrees\(\s*set,\s*looks,\s*frames,\s*key,\s*fresh,\s*plan\.images,\s*extra\.jitter,?\s*\);\s*st\.realFrames = made\.real;\s*st\.free = made\.free;\s*st\.rocks = made\.rocks \+ plan\.tiledRocks;\s*st\.rockTiles = plan\.tiledRocks;\s*st\.rockTileCells = plan\.tiles\.length;\s*\} catch \(e\) \{/,
    );
    expect(f).toMatch(
      /\} catch \(e\) \{\s*(?:\/\/[^\n]*\s*)?for \(const im of fresh\) im\.destroy\(\);\s*st\.state = "kept";[\s\S]*?st\.error = [^;]+;\s*return;\s*\}/,
    );
    const c = body("createSceneryTrees");
    expect(c).toMatch(/for \(const p of set\.objects\) if \(p\.kind\.group === "cay"\) make\(p\)/);
    expect(c).toMatch(/for \(const p of rocks\) make\(p\)/);
    // cảnh KHÔNG chặn chỉ vẽ khi gói ghi `free` (bản đồ vẽ riêng, mục 96)
    expect(c).toMatch(
      /for \(const p of set\.floor\)\s*if \(p\.kind\.free === true\) \{\s*make\(p\);/,
    );
    expect(c, "xê dịch hình chỉ khi gói bật jitter").toMatch(
      /const \[dx, dy\] = jitter \? treeJitter\(p\) : \[0, 0\];/,
    );
  });

  it("cảnh chặn (lát 3a): thay ô đá CHỈ khi các khuôn phủ ĐÚNG số ô `T.Rock` (độc lập với cây: đá lệch thì giữ ô đá, cây vẫn thay); gỡ GID 622 SAU khi sprite dựng xong, qua `removeTileAt` ở lớp `decor`, không ghi vào `map.tiles`", () => {
    const f = body("applyScenery");
    expect(f).toMatch(/const rocksOk = rocks\.length > 0 && rockCovered === rockCells;/);
    expect(f).toMatch(/st\.rockState = rocks\.length === 0 \? "none" : rocksOk \? "done" : "kept"/);
    // gỡ ô đá nằm SAU khối try (dựng sprite) và chỉ khi đá phủ đủ
    const iTry = f.indexOf("this.createSceneryTrees(");
    const iRemove = f.indexOf("this.removeRockTiles(plan.images);");
    expect(iTry).toBeGreaterThan(0);
    expect(iRemove).toBeGreaterThan(iTry);
    expect(f).toMatch(/if \(rocksOk\) \{\s*this\.removeRockTiles\(plan\.images\);/);
    const r = body("removeRockTiles");
    expect(r).toMatch(/this\.visualLayers\[1\]/);
    expect(r).toMatch(/decor\.removeTileAt\(p\.x \+ i, p\.y \+ j, true, false\)/);
    expect(r, "đồ hoạ KHÔNG đổi va chạm").not.toMatch(/map\.tiles/);
  });

  it("đá 1x1 trên lưới tileset vẽ bằng Ô của lớp `decor` (lát 3b): chia bằng `planRocks` (chỉ khi đá phủ đủ), ghi gid SAU khi sprite dựng xong, `putTileAt` đúng ô + lật, không đổi `map.tiles`", () => {
    const f = body("applyScenery");
    // chỉ chia khi `rocksOk` (đá lệch phủ thì không đụng gì); sprite `Image` chỉ nhận phần còn lại
    expect(f).toMatch(
      /const grid = this\.tileGrid\(key\);\s*const plan = planRocks\(rocksOk \? rocks : \[\], frames, grid, \(x, y\) =>\s*BLOCKING\.has\(this\.map\.tiles\[y \* this\.map\.def\.w \+ x\] as T\),\s*\);/,
    );
    // ghi ô đá SAU khối try dựng sprite (lỗi ở sprite thì chưa đổi ô nào), cùng điều kiện `rocksOk` với việc gỡ ô mặc định
    expect(f.indexOf("this.putGridTiles(plan.tiles);")).toBeGreaterThan(
      f.indexOf("this.createSceneryTrees("),
    );
    expect(f).toMatch(
      /const tp = performance\.now\(\);\s*if \(rocksOk\) \{\s*this\.removeRockTiles\(plan\.images\);\s*this\.putGridTiles\(plan\.tiles\);\s*\}\s*st\.putMs = performance\.now\(\) - tp;/,
    );
    expect(f).toMatch(
      /this\.pendingGridTiles = extra\.jitter\s*\? nudgeTiles\(\s*soft,[\s\S]*?\)\s*: soft;/,
    );
    expect(f).not.toMatch(/nudgeTiles\([^)]*plan\.tiles/); // đá chặn đường: hình phải đứng đúng ô chặn
    const put = body("putGridTiles");
    expect(put).toMatch(/this\.visualLayers\[1\]/); // lớp `decor`
    expect(put).toMatch(/decor\.putTileAt\(t\.gid, t\.x, t\.y, false\)/);
    expect(put).toMatch(/if \(!tile\) continue;\s*if \(t\.flip\) tile\.setFlip\(true, false\);/);
    // đặt TUYỆT ĐỐI (không cộng dồn: ghi lại cùng một ô không trôi thêm)
    expect(put).toMatch(/tile\.pixelX = tile\.x \* tile\.baseWidth \+ \(t\.dx \?\? 0\);/);
    expect(put).toMatch(/tile\.pixelY = tile\.y \* tile\.baseHeight \+ \(t\.dy \?\? 0\);/);
    expect(put, "đồ hoạ KHÔNG đổi va chạm").not.toMatch(/map\.tiles/);
    // lưới lấy từ tileset của `visual.json` đã kiểm + cỡ ảnh texture THẬT (không suy từ `tilecount`)
    const g = body("tileGrid");
    expect(g).toMatch(/this\.visualMap\?\.tileset/);
    expect(g).toMatch(/firstgid: ts\.firstgid/);
    expect(g).toMatch(/baseRows: Math\.ceil\(ts\.tilecount \/ ts\.columns\)/); // số hàng THẬT của tileset gốc, không suy từ cỡ ảnh
    expect(g).toMatch(/imageW: src\.width,\s*imageH: src\.height/);
    expect(g).toMatch(/if \(!ts \|\| !src\) return null;/);
    // đá nhiều ô (3b-3): ô chặn đọc từ `map.tiles` (BLOCKING), số liệu tách VẬT (`rockTiles`) và Ô (`rockTileCells`)
    expect(f).toMatch(/st\.rockTileCells = 0;/);
    // số liệu cho e2e
    expect(f).toMatch(/st\.rockTiles = 0;/);
  });

  it("thảm 16x16 là Ô của lớp `decor` (lát 3b-2): chỉ thảm của `set.floor`, chỉ vào ô nguồn TRỐNG của `visual.json` (GID 0, không đè cỏ cao / đá / thân cây), ghi SAU khối try dựng sprite, cùng lưới với đá; không ghi `map.tiles`", () => {
    const f = body("applyScenery");
    expect(f).toMatch(
      /const tham = planFloorTiles\(\s*set\.floor\.filter\(\(p\) => p\.kind\.group === "tham"\),\s*frames,\s*grid,\s*\(x, y\) => vm\.decor\[y \* vm\.width \+ x\] === 0,\s*\);/,
    );
    // nguồn trống đọc từ dữ liệu `visual.json` (KHÔNG từ lớp đang vẽ: ô đá đã đổi gid không được tính là trống)
    expect(f).toMatch(/const vm = this\.visualMap!;/);
    // thảm KHÔNG ghi một lúc: xếp hàng chờ, `stepScenery` ghi dần mỗi khung (sau khối try dựng sprite, nên lỗi sprite thì chưa có ô nào bị xếp hàng)
    expect(f.indexOf("const soft = [...tham.tiles, ...tall];")).toBeGreaterThan(
      f.indexOf("this.createSceneryTrees("),
    );
    expect(f, "thảm không được ghi thẳng một lúc ở applyScenery").not.toMatch(
      /putGridTiles\(tham\.tiles\)/,
    );
    // số liệu thảm cho E2E; lỗi dựng sprite thì về 0 (chưa ghi ô nào)
    expect(f).toMatch(
      /st\.thamPending = this\.pendingGridTiles\.length;\s*st\.thamTiles = tham\.tiles\.length;\s*st\.thamOccupied = tham\.occupied;\s*st\.thamUndrawable = tham\.undrawable;/,
    );
    expect(f).toMatch(
      /st\.thamTiles = 0;\s*st\.thamPending = 0;\s*st\.thamOccupied = 0;\s*st\.thamUndrawable = 0;\s*const rocksOk/,
    );
    expect(f.match(/st\.thamTiles = 0;/g)!.length, "đặt 0 ở cả đường lỗi dựng sprite").toBe(2);
    expect(f, "đồ hoạ KHÔNG đổi va chạm").not.toMatch(/map\.tiles\s*(\[[^\]]*\])?\s*=[^=]/);
  });

  it("thảm ghi DẦN vào lớp `decor`: `stepScenery` lấy tối đa `SCENERY_TILES_PER_FRAME` ô mỗi khung (không đột biến thời gian khung), cộng dồn `putMs`, cập nhật `thamPending`; đổi bản đồ / dựng lại thì bỏ hàng chờ (lớp ô cũ đã huỷ)", () => {
    expect(src).toMatch(/const SCENERY_TILES_PER_FRAME = 800;/);
    const f = body("stepScenery");
    expect(f).toMatch(
      /if \(this\.pendingGridTiles\.length > 0\) \{[\s\S]*?const n = Math\.min\(SCENERY_TILES_PER_FRAME, this\.pendingGridTiles\.length\);\s*this\.putGridTiles\(this\.pendingGridTiles\.splice\(this\.pendingGridTiles\.length - n, n\)\);/,
    );
    expect(f).toMatch(/sc\.putMs = \(sc\.putMs \?\? 0\) \+ \(performance\.now\(\) - t\);/);
    expect(f).toMatch(/sc\.thamPending = this\.pendingGridTiles\.length;/);
    // việc ghi thảm chạy TRƯỚC `if (!run) return` (sau khi rải xong `sceneryRun` đã trống nhưng thảm vẫn còn chờ)
    expect(f.indexOf("this.pendingGridTiles.length > 0")).toBeLessThan(
      f.indexOf("if (!run) return;"),
    );
    expect(body("destroyTiledVisual")).toMatch(/this\.pendingGridTiles = \[\];/);
    expect(body("startScenery")).toMatch(/this\.pendingGridTiles = \[\];/);
  });

  it("khung THẬT của tờ cảnh quan (L4): hình lấy từ `treeSpriteOf` (qua bộ nhớ theo loại), khung thật phải nằm TRỌN trong ảnh mới đăng ký (không thì ném lỗi -> giữ cây mặc định), neo theo `ax` / `ay`, không nhuộm", () => {
    const f = body("createSceneryTrees");
    expect(f).toMatch(/new TreeSpriteCache\(frames, looks\)/);
    expect(f).toMatch(/specs\.get\(p\)/);
    expect(f).toMatch(
      /if \(!tex\.has\(frame\)\) \{[\s\S]*?if \(!src \|\| !frameInsideImage\(r, src\.width, src\.height\)\)\s*throw new Error\([^;]*\);\s*tex\.add\(frame, 0, r\.x, r\.y, r\.w, r\.h\);/,
    );
    // gốc: bù khi lật (nit của A ở #2245), lùi gốc theo nhóm (cây 3 px, cảnh 0)
    expect(f).toMatch(/\.setOrigin\(spriteOriginX\(sp\.originX, p\.flip\), sp\.originY\)/);
    expect(f).toMatch(/const y = \(p\.y \+ p\.kind\.d\) \* TILE - sp\.baseInset;/);
    expect(f).toMatch(/if \(sp\.tint !== undefined\) im\.setTint\(sp\.tint\)/);
    // số sprite dùng khung thật đi vào số liệu cho E2E / chẩn đoán
    expect(f).toMatch(/real\+\+;/);
    expect(f).toMatch(/return \{ real, rocks: rocks\.length, free \};/);
    expect(src).toMatch(/realFrames\?: number;/);
    // catalog đưa khung xuống tới `applyScenery`: `beginScenery` giữ `tc.catalog.frames`, `stepScenery` chuyển tiếp
    expect(body("beginScenery")).toMatch(/frames: tc\.catalog\.frames,/);
    expect(body("stepScenery")).toMatch(
      /this\.applyScenery\(run\.job\.result!, run\.looks, run\.frames, run\.job, run\.extra\)/,
    );
  });

  it("bộ mờ che người lấy hộp theo ĐIỂM NEO của sprite (`occluderOfImage`), không giả định neo giữa đáy", () => {
    expect(body("buildOccluders")).toMatch(/occluders\.push\(occluderOfImage\(im\)\)/);
  });

  it("tên cổng nằm TRÊN mọi cảnh vật: độ sâu theo đáy bản đồ, không theo y của cổng (cây đứng trước cổng từng che chữ)", () => {
    const label = src.match(/\.text\(p\.x, p\.y - 32, p\.name,[\s\S]*?\.setDepth\((.*?)\);/);
    expect(label?.[1]).toBe("this.map.worldH + 1");
  });

  it("bỏ việc rải khi đã đổi bản đồ giữa chừng hoặc lớp hình đã gỡ", () => {
    expect(body("stepScenery")).toMatch(/this\.map\.def\.id !== run\.mapId \|\| !this\.visualMap/);
  });
});
