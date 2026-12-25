import { describe, expect, it } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { LEARNABLE_SKILLS } from "@tien-gioi/shared";
import {
  AI_ASSET_DIR,
  aiAssetDirs,
  auditAiImages,
  auditAssets,
  auditContentSources,
  auditImageMetadata,
  auditHashes,
  checkImageFileCjk,
  isAssetCredited,
  isUnderVktt,
  matchExactToken,
  parseContentSourceTable,
  pngChunks,
  scanFiles,
  SDXL_BASE_SHA256,
  sha256File,
  validateAiSource,
  webpChunks,
} from "../scripts/check-credits.mjs";
import robeItems from "./gfx/avatar/robe-items.json";
import { NEGATIVE_PROMPT } from "../scripts/art/prompt-rules.mjs";

describe("Rà soát tài sản và giấy phép (check-credits)", () => {
  const rootDir = path.resolve(__dirname, "../..");
  const creditsPath = path.resolve(rootDir, "CREDITS.md");
  const assetsDir = path.resolve(rootDir, "client/public/assets");
  const iconsDir = path.resolve(rootDir, "client/public/icons");

  it("mọi tệp trong client/public/assets và client/public/icons đều được khai báo trong CREDITS.md", () => {
    const { scanned, missing } = auditAssets(creditsPath, [assetsDir, iconsDir]);
    expect(scanned.length).toBeGreaterThanOrEqual(24);
    expect(missing).toEqual([]);
  });

  it("phát hiện chính xác tệp hợp lệ qua các định dạng khớp trọn token", () => {
    const mockCredits = `
| Tileset | client/public/assets/tileset.png | Dev B | CC0 |
| Atlas | assets/atlas.png | Dev B | CC0 |
| Items | hoi_huyet_dan.png, hoi_linh_dan.png | Dev B | CC0 |
| Icon | icons/icon.svg, icon-512.png | Dev C | CC0 |
    `;

    expect(isAssetCredited("client/public/assets/tileset.png", mockCredits)).toBe(true);
    expect(isAssetCredited("client/public/assets/atlas.png", mockCredits)).toBe(true);
    expect(isAssetCredited("client/public/assets/items/hoi_huyet_dan.png", mockCredits)).toBe(true);
    expect(isAssetCredited("client/public/icons/icon.svg", mockCredits)).toBe(true);
  });

  it("báo đỏ khi có tệp đột biến hoặc chuỗi con giả mạo (chống lọt chuỗi con)", () => {
    const mockCredits = `
| Icon | client/public/icons/icon.svg, client/public/icons/icon-512.png | Dev C | CC0 |
| Items | client/public/assets/items/hoi_huyet_dan.png | Dev B | CC0 |
    `;

    // 1. Tệp lạ hoàn toàn
    expect(isAssetCredited("client/public/assets/unknown_sprite.png", mockCredits)).toBe(false);
    expect(isAssetCredited("client/public/icons/stolen_icon.png", mockCredits)).toBe(false);

    // 2. Chuỗi con của tệp hợp lệ (trước đây bị lọt vì includes)
    expect(isAssetCredited("client/public/icons/con.svg", mockCredits)).toBe(false);
    expect(isAssetCredited("client/public/icons/512.png", mockCredits)).toBe(false);
    expect(isAssetCredited("icons/con.svg", mockCredits)).toBe(false);
    expect(isAssetCredited("icons/512.png", mockCredits)).toBe(false);

    // 3. Tệp mới trong thư mục items không được dùng wildcard để lọt
    expect(isAssetCredited("client/public/assets/items/x.png", mockCredits)).toBe(false);
    expect(isAssetCredited("client/public/assets/items/stolen_pill.png", mockCredits)).toBe(false);
  });

  it("matchExactToken: kiểm tra ranh giới từ độc lập", () => {
    const text = "Dùng icon.svg và icon-512.png cho PWA";
    expect(matchExactToken(text, "icon.svg")).toBe(true);
    expect(matchExactToken(text, "icon-512.png")).toBe(true);

    // Không được khớp chuỗi con dính ký tự tên file
    expect(matchExactToken(text, "con.svg")).toBe(false);
    expect(matchExactToken(text, "512.png")).toBe(false);
    expect(matchExactToken(text, "icon")).toBe(false);
  });

  it("scanFiles đọc đúng danh sách tệp đĩa", () => {
    const files = scanFiles(iconsDir);
    expect(files).toContain("client/public/icons/icon.svg");
    expect(files).toContain("client/public/icons/icon-192.png");
  });

  it("auditAssets mặc định rà cả client/public/fonts (phông tự lưu, #331)", () => {
    const { scanned, missing } = auditAssets(creditsPath);
    expect(
      scanned.filter((f) => f.startsWith("client/public/fonts/")).length,
    ).toBeGreaterThanOrEqual(5);
    expect(missing).toEqual([]);
  });
});

describe("SHA-256 của tài sản bên thứ ba (check-credits, #331)", () => {
  const rootDir = path.resolve(__dirname, "../..");
  const fontsDir = path.resolve(rootDir, "client/public/fonts");

  it("mọi tệp trong client/public/fonts có băm thật cùng dòng với tên tệp trong CREDITS.md", () => {
    const { hashed, wrongHash } = auditHashes();
    expect(hashed).toContain("client/public/fonts/noto-serif-latin-wght-normal.woff2");
    expect(hashed).toContain("client/public/fonts/OFL.txt");
    expect(wrongHash).toEqual([]);
  });

  // Thư mục phông giả + CREDITS.md giả nằm ở HAI thư mục tạm riêng (CREDITS.md không được tính là tệp cần băm)
  function withTempFont(content: Buffer, creditsLine: (name: string, sha: string) => string) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-credits-fonts-"));
    const docDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-credits-doc-"));
    try {
      const file = path.join(dir, "demo.woff2");
      fs.writeFileSync(file, content);
      const credits = path.join(docDir, "CREDITS.md");
      fs.writeFileSync(credits, creditsLine("demo.woff2", sha256File(file)) + "\n");
      return auditHashes(credits, [dir]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(docDir, { recursive: true, force: true });
    }
  }

  it("băm đúng cùng dòng với tên tệp thì qua", () => {
    const r = withTempFont(
      Buffer.from("noi dung phong"),
      (n, h) => `| \`${n}\` | nguồn | tác giả | OFL | ngày | \`${h}\` |`,
    );
    expect(r.wrongHash).toEqual([]);
    expect(r.hashed.length).toBe(1);
  });

  it("đột biến: thiếu băm, băm cũ (tệp đã đổi), băm nằm ở dòng khác, băm của tệp khác -> đỏ", () => {
    // thiếu băm
    expect(
      withTempFont(Buffer.from("a"), (n) => `| \`${n}\` | nguồn | tác giả | OFL | ngày |`)
        .wrongHash,
    ).toHaveLength(1);
    // băm cũ: ghi băm của nội dung khác
    const stale = sha256File(path.join(fontsDir, "OFL.txt"));
    expect(
      withTempFont(
        Buffer.from("b"),
        (n) => `| \`${n}\` | nguồn | tác giả | OFL | ngày | \`${stale}\` |`,
      ).wrongHash,
    ).toHaveLength(1);
    // băm đúng nhưng ở dòng KHÁC với tên tệp
    expect(
      withTempFont(Buffer.from("c"), (n, h) => `| \`${n}\` | nguồn |\n| tệp khác | \`${h}\` |`)
        .wrongHash,
    ).toHaveLength(1);
  });
});

describe("Tài liệu rà soát khớp số tệp thật (M6, #411)", () => {
  const rootDir = path.resolve(__dirname, "../..");
  const { scanned } = auditAssets(path.resolve(rootDir, "CREDITS.md"));
  const doc = (rel: string) => fs.readFileSync(path.resolve(rootDir, rel), "utf8");

  it("CREDITS.md mục 4 và docs/RA_SOAT_TAI_SAN.md ghi ĐÚNG số tệp tĩnh quét được (thêm tài sản mà quên cập nhật tài liệu thì đỏ)", () => {
    expect(doc("CREDITS.md")).toContain(
      `quét qua script tự động (\`npm run check:credits\`):** ${scanned.length} tệp`,
    );
    expect(doc("docs/RA_SOAT_TAI_SAN.md")).toContain(`(${scanned.length} tệp tĩnh`);
    expect(doc("docs/RA_SOAT_TAI_SAN.md")).toContain(`**${scanned.length} tệp**`);
  });

  it("số tệp theo thư mục khớp tài liệu: assets, icons 5, fonts 5; icon vật phẩm tính từ đĩa", () => {
    const under = (d: string) =>
      scanned.filter((f) => f.replace(/\\/g, "/").includes(`client/public/${d}/`));
    const items = under("assets").filter((f) => f.replace(/\\/g, "/").includes("/items/"));
    // `assets/ai/` (ảnh AI, mục 7 CREDITS.md / 2e RA_SOAT) tính trong "assets" nhưng đếm riêng
    const ai = under("assets/ai");
    expect(ai).toHaveLength(6); // login_bg.webp + 5 thẻ bản đồ (#513)
    // `assets/avatar/` = gói hình ngoại hình theo lớp (L0, cỡ U 40x52; #2365 PR 1b), sao byte-giống `docs/art/ngoai-hinh/{l0,y-phuc,hai,ngoai-trang,mu,phu-kien}/<cỡ>/` (`goi-avatar-game.test.ts` canh); tính trong "assets" nhưng đếm riêng
    const avatar = under("assets/avatar");
    expect(avatar).toHaveLength(352 + robeItems.length * 2); // anchors.json + 2 thân + 2 kiểu hài x 2 + 42 mặt + 44 kiểu tóc x 2 + (6 + 34) bộ y phục x 2 + 11 áo choàng x 2 + 20 mũ + 26 phụ kiện x 2 + 41 kiếm; mỗi áo theo tên món đã tick thêm 2
    // `assets/avatar-fx/` = sáu tờ vệt chiêu bám neo (cỡ U; #2365 PR 3), sao byte-giống `docs/art/ngoai-hinh/fx/<cỡ>/` (`goi-vet-game.test.ts` canh): mỗi tờ một `.json` + một `.png`
    const vet = under("assets/avatar-fx");
    expect(vet).toHaveLength(12);
    // `assets/fx-hu/` = 122 tờ hình chiêu HU (HU-01..128 trừ sáu mã đầu rồng / rắn rút lại; #2869) + `manifest.json`, `npm run hu:dong-goi -w server` sinh, test `hu-goi-game.test.ts` canh từng byte
    const hu = under("assets/fx-hu");
    expect(hu).toHaveLength(123);
    // `assets/fx-tr/` = bảy tờ dấu hiệu trạng thái TR-01..07 (#2987) + `manifest.json`, `npm run tr:dong-goi -w client` sinh, test `tr-goi-game.test.ts` canh từng byte
    const tr = under("assets/fx-tr");
    expect(tr).toHaveLength(8);
    // `assets/cursor/` = ba con trỏ chuột kiếm ngọc (UI-05, #2840), `gen-assets.mjs` sinh, test `con-tro-tu-lam.test.ts` canh từng điểm
    const cursor = under("assets/cursor");
    expect(cursor).toHaveLength(3);
    // `assets/cong/` = sáu tờ cổng theo vùng (VT-01..06, #2941), test `gfx/portal/portal.test.ts` canh từng byte
    const cong = under("assets/cong");
    expect(cong).toHaveLength(6);
    // `assets/mon-fx/` = đạn và vệt đòn gần của quái (DQ-01..08, VQ-01..07, #2942), test `gfx/mon-fx/mon-fx.test.ts` canh từng byte
    const monFx = under("assets/mon-fx");
    expect(monFx).toHaveLength(15);
    // `assets/boss-moment/` = xuất hiện / chuyển pha / gục của trùm (KT, #2900), test `scripts/boss-moment.test.ts` canh từng byte
    const bossMoment = under("assets/boss-moment");
    expect(bossMoment).toHaveLength(32);
    // `assets/cua/` = cửa bí cảnh (VT-07, #2941), test `gfx/dungeon-gate/gate.test.ts` canh từng byte
    const cua = under("assets/cua");
    expect(cua).toHaveLength(1);
    // `assets/dau/` = dấu nhiệm vụ + quầng đồ rơi (VT-08..14, #2941), test `gfx/mark/mark.test.ts` canh từng byte
    const dau = under("assets/dau");
    expect(dau).toHaveLength(7);
    // `assets/ky-canh/` = tờ hình + bố cục kỳ cảnh (#2964), `gen-ky-canh.ts` sinh, test `ky-canh.test.ts` canh từng byte
    const kyCanh = under("assets/ky-canh");
    expect(kyCanh).toHaveLength(6); // ba bản đồ x (png + json)
    // 3 tệp tĩnh: tileset.png, atlas.png, atlas.json
    expect(under("assets")).toHaveLength(
      items.length +
        ai.length +
        avatar.length +
        vet.length +
        hu.length +
        tr.length +
        cursor.length +
        bossMoment.length +
        cong.length +
        cua.length +
        monFx.length +
        dau.length +
        kyCanh.length +
        3,
    );
    expect(under("icons")).toHaveLength(5);
    expect(under("fonts")).toHaveLength(5);
    expect(items.length).toBe(
      scanFiles(path.resolve(rootDir, "client/public/assets/items")).length,
    );
    const credits = doc("CREDITS.md");
    expect(credits).toContain(`\`client/public/assets/\`: ${under("assets").length} tệp`);
    expect(credits).toContain(`${items.length} biểu tượng vật phẩm`);
  });

  it("mọi icon vật phẩm có một hàng trong bảng của docs/RA_SOAT_TAI_SAN.md (thiếu hàng thì đỏ)", () => {
    const text = doc("docs/RA_SOAT_TAI_SAN.md");
    const icons = scanned
      .map((f) => f.replace(/\\/g, "/"))
      .filter((f) => f.includes("client/public/assets/items/"));
    const missing = icons.filter((f) => !text.includes(`\`${f}\``));
    expect(missing).toEqual([]);
  });
});

/**
 * Chiêu GỐC của Tiên Giới (soạn riêng, KHÔNG lấy từ Vạn Kiếp Tu Tiên): id trong `LEARNABLE_SKILLS` (18 chiêu gốc + tệp nhóm `skills-*.ts`) nhưng không có dòng ở bảng nguồn `docs/NGUON_NOI_DUNG.md`. Ai thêm chiêu gốc
 * (Dev D, Dev A...) thêm id vào đây; chiêu lấy từ nguồn thì thêm DÒNG ở bảng nguồn thay vì thêm vào đây.
 *
 * 6 chiêu Nguyên Anh đợt 2 (M7.9, #654): do Dev D soạn theo thế giới Tiên Giới, KHÔNG lấy từ nguồn nào.
 */
const ORIGINAL_SKILL_IDS: string[] = [
  "han_quang_tien",
  "bach_kim_trao",
  "van_thach_tran",
  "bang_hoa_loan",
  "liet_hoa_kiem",
  "van_hanh_bo",
  // 6 chiêu DẠNG MỚI (CT9 lát 1 #1054, A): soạn riêng, mỗi chiêu một hình (bẫy, đạn bay, vùng, sét lan, tượng, chiêu vận)
  "doc_dang_phuc",
  "phi_kiem_tam_lien",
  "liet_diem_tran",
  "loi_lien_chau",
  "hon_phien_tuong",
  "pha_son_nhat_kich",
  // 3 chiêu Hợp Thể (#1663 lát 8-B2): nguồn Vạn Kiếp không có công pháp `canh_gioi` 6, nên soạn riêng lấy hệ / hình từ Hạt tộc (vùng độc nở, bão cát, giáp cát)
  "doc_hoa_khai_no",
  "bao_cat_phong_toa",
  "giap_cat_ho_the",
  // 6 chiêu Đại Thừa + Độ Kiếp (#1703 lát 11-A): nguồn Vạn Kiếp không có công pháp `canh_gioi` 7 / 8, nên soạn riêng lấy chủ đề từ quái Kiếm Trạch / Thiên Môn Hạ
  "van_kiem_quy_phong",
  "khoi_loi_ho_phap",
  "am_binh_khoa_tran",
  "xich_phong_an_toa",
  "hao_quang_chieu_the",
  "loi_kiep_giang_the",
  // 6 chiêu Băng + Phong DẠNG MỚI (CT9 lát 2 #1054, G): 5 chiêu GỐC Tiên Giới (han_thi_chuong là nguồn VKTT, khai ở bảng NGUON_NOI_DUNG), mỗi chiêu một hình (vùng, đạn bay, bẫy, chiêu vận)
  "bang_tien_vu",
  "han_tiem_phuc",
  "phong_lam_phuc",
  "cuong_phong_vu",
  "phong_huyen_hao",
  // 3 chiêu none (vô sắc) cảnh giới cao Đợt 10 (#2039): VKTT không có công pháp `canh_gioi` 6-8 nên ô none r7/r8/r9 lấp bằng chiêu GỐC (hư không / hồn ma), hình cone/zone/ground cũ
  "huyen_hon_tru_mo",
  "vong_xuyen_hu_mo",
  "minh_khong_miet_hon",
];

describe("Nguồn nội dung, hình ảnh và âm thanh bên ngoài (M7.16 #517, QUYET_DINH_M3 mục 19-20)", () => {
  const rootDir = path.resolve(__dirname, "../..");
  const contentSourcePath = path.resolve(rootDir, "docs/NGUON_NOI_DUNG.md");
  const creditsPath = path.resolve(rootDir, "CREDITS.md");

  it("docs/NGUON_NOI_DUNG.md tồn tại, bảng nguồn hợp lệ: >= 12 dòng `cong_phap` (12 chiêu M7.1), audit sạch, mỗi chiêu của LEARNABLE_SKILLS khai báo đúng MỘT nơi", () => {
    expect(fs.existsSync(contentSourcePath)).toBe(true);
    const content = fs.readFileSync(contentSourcePath, "utf-8");
    expect(content).toContain("## 3. Bảng nguồn");
    expect(content).toContain("Đã duyệt chữ Hán");

    const audit = auditContentSources(contentSourcePath, creditsPath, rootDir);
    // Bảng đã điền: ít nhất 12 dòng chiêu thức (`cong_phap`, M7.1); dòng sau này (trang bị, hình, âm...) được thêm mà không phải sửa ca này
    expect(audit.entries.length).toBeGreaterThanOrEqual(12);
    expect(audit.entries.filter((e) => e.type === "cong_phap").length).toBeGreaterThanOrEqual(12);
    expect(
      audit.entries
        .filter((e) => e.type === "cong_phap")
        .every((e) => e.cjkChecked === "KHONG_AP_DUNG"),
    ).toBe(true);
    expect(audit.missingInCredits).toEqual([]);
    expect(audit.missingFiles).toEqual([]);
    expect(audit.notInVkttDir).toEqual([]);
    expect(audit.missingCjkCheck).toEqual([]);
    expect(audit.cjkDetectedInFile).toEqual([]);
    expect(audit.unrecordedVkttFiles).toEqual([]);
    expect(audit.unrecordedCreditsVktt).toEqual([]);

    // Hai chiều: mỗi chiêu của LEARNABLE_SKILLS PHẢI được khai báo MỘT trong hai nơi: (1) có đúng một dòng ở bảng nguồn (lấy từ Vạn Kiếp Tu Tiên), hoặc (2) nằm trong
    // `ORIGINAL_SKILL_IDS` bên dưới (chiêu GỐC của Tiên Giới, không lấy từ nguồn). Thêm chiêu mới mà không khai báo thì đỏ; không dòng nào trỏ id không tồn tại.
    const ids = LEARNABLE_SKILLS.map((s) => s.id);
    const rowsOf = (id: string) =>
      audit.entries.filter(
        (e) => e.inRepo.includes(`id \`${id}\``) || e.inRepo.includes(`id ${id}`),
      );
    for (const id of ids) {
      const n = rowsOf(id).length;
      const original = ORIGINAL_SKILL_IDS.includes(id);
      expect(
        n + (original ? 1 : 0),
        `chiêu ${id}: khai báo ĐÚNG MỘT nơi (dòng bảng nguồn nếu lấy từ nguồn, hoặc ORIGINAL_SKILL_IDS nếu là chiêu gốc): ${n} dòng, gốc=${original}`,
      ).toBe(1);
    }
    for (const id of ORIGINAL_SKILL_IDS)
      expect(ids, `ORIGINAL_SKILL_IDS có id lạ ${id}`).toContain(id);
    // Chỉ dòng referencing chiêu (inRepo trỏ `shared/src/skills.ts`) mới bắt buộc chứa MỘT id chiêu hợp lệ.
    // Dòng dữ liệu khác (du_lieu -> items.ts, trang_bi/phap_bao... sau này) KHÔNG chứa id chiêu nên bỏ qua;
    // thêm dòng dữ liệu không phải chiêu mà không muốn sửa test này thì để inRepo KHÔNG có cụm "id <id>".
    for (const e of audit.entries) {
      if (!/skills[a-z-]*\.ts/.test(e.inRepo)) continue; // `skills.ts` và các tệp nhóm `skills-kim-tho.ts`...
      const m = /id `?([a-z_]+)`?/.exec(e.inRepo);
      expect(
        m && ids.includes(m[1]),
        `dòng ${e.lineNum} trỏ id chiêu không tồn tại: ${e.inRepo}`,
      ).toBe(true);
    }
  });

  it("checkImageFileCjk: không có dương tính giả trên toàn bộ ảnh thật hiện có trong client/public", () => {
    const publicDir = path.resolve(rootDir, "client/public");
    const allFiles = scanFiles(publicDir, rootDir);
    const imageFiles = allFiles.filter((f) => /\.(png|webp|svg|ico|jpg|jpeg)$/i.test(f));

    expect(imageFiles.length).toBeGreaterThanOrEqual(30);

    const falsePositives: string[] = [];
    for (const rel of imageFiles) {
      const full = path.resolve(rootDir, rel);
      const res = checkImageFileCjk(full);
      if (res.hasCjk) {
        falsePositives.push(`${rel} (báo ký tự '${res.match}')`);
      }
    }

    // Phép tái hiện từ review: 17/37 ảnh bị báo sai nếu quét binary như UTF-8
    // Với giải pháp mới: 0 dương tính giả!
    expect(falsePositives).toEqual([]);
  });

  it("parseContentSourceTable: trích xuất đúng 7 cột, không bị bỏ lọt dòng có 'trong repo' hoặc '---' ở ghi chú", () => {
    const tmpDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-content-source-"));
    const tmpDocFile = path.join(tmpDocDir, "NGUON_NOI_DUNG.md");

    // Tái hiện lỗi từ review: bảng 6 dòng ảnh, ghi chú có chữ "trong repo" hoặc "---" vẫn phải đọc đủ 6 dòng
    const sampleDoc = `
# Nguồn nội dung
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | site/img/item1.png | client/public/assets/vktt/item1.png | 14/11/2026 | #501 | KHONG_CHU | Đổi kích thước 32x32 |
| hinh_anh | site/img/item2.png | client/public/assets/vktt/item2.png | 14/11/2026 | #501 | KHONG_CHU | Tệp đặt trong repo gốc |
| hinh_anh | site/img/item3.png | client/public/assets/vktt/item3.png | 14/11/2026 | #501 | DA_XOA_CHU_HAN | Cắt viền --- làm mịn |
| am_thanh | site/audio/hit.mp3 | client/public/audio/vktt/hit.mp3 | 14/11/2026 | #501 | KHONG_AP_DUNG | Nén 64kbps |
| cong_phap | /content/cong_phap.yaml | shared/src/skills.ts id kiem_khi | 14/11/2026 | #501 | KHONG_AP_DUNG | Giữ nguyên văn, sửa số |
| du_lieu | /content/items.yaml | shared/src/items.ts id hoa_linh | 14/11/2026 | #501 | KHONG_AP_DUNG | Chỉnh giá trong repo |
## 4. Kiểm tự động
`;
    try {
      fs.writeFileSync(tmpDocFile, sampleDoc);
      const entries = parseContentSourceTable(tmpDocFile);
      expect(entries).toHaveLength(6);

      expect(entries[0].type).toBe("hinh_anh");
      expect(entries[0].inRepo).toBe("client/public/assets/vktt/item1.png");
      expect(entries[0].cjkChecked).toBe("KHONG_CHU");

      expect(entries[1].notes).toBe("Tệp đặt trong repo gốc");
      expect(entries[2].notes).toBe("Cắt viền --- làm mịn");

      expect(entries[4].type).toBe("cong_phap");
      expect(entries[4].inRepo).toBe("shared/src/skills.ts id kiem_khi");
      expect(entries[4].cjkChecked).toBe("KHONG_AP_DUNG");
    } finally {
      fs.rmSync(tmpDocDir, { recursive: true, force: true });
    }
  });

  it("parseContentSourceTable: ném lỗi khi dòng dữ liệu sai số cột hoặc sai Loại", () => {
    const tmpDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-content-err-"));
    const tmpDocFile = path.join(tmpDocDir, "NGUON_NOI_DUNG.md");

    try {
      // Thiếu cột (chỉ có 5 cột)
      fs.writeFileSync(
        tmpDocFile,
        `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR |
|---|---|---|---|---|
| hinh_anh | src/a.png | client/public/assets/vktt/a.png | 14/11/2026 | #501 |
`,
      );
      expect(() => parseContentSourceTable(tmpDocFile)).toThrow(/phải có đúng 7 cột/);

      // Loại không hợp lệ
      fs.writeFileSync(
        tmpDocFile,
        `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| loai_la | src/a.png | client/public/assets/vktt/a.png | 14/11/2026 | #501 | KHONG_CHU | n/a |
`,
      );
      expect(() => parseContentSourceTable(tmpDocFile)).toThrow(/Loại 'loai_la' không hợp lệ/);
    } finally {
      fs.rmSync(tmpDocDir, { recursive: true, force: true });
    }
  });

  it("dòng code dữ liệu (cong_phap, trang_bi, du_lieu) không đòi có trong CREDITS.md, không kiểm đĩa", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-data-audit-"));
    const tmpDoc = path.join(tmpDir, "NGUON_NOI_DUNG.md");
    const tmpCredits = path.join(tmpDir, "CREDITS.md");

    try {
      // Dòng cong_phap trỏ vào code, CREDITS.md hoàn toàn không nhắc tới nó
      fs.writeFileSync(
        tmpDoc,
        `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| cong_phap | /content/he_hoa.yaml id chem | shared/src/skills.ts id kiem_khi_chem | 14/11/2026 | #518 | KHONG_AP_DUNG | 12 chiêu thức |
`,
      );
      fs.writeFileSync(tmpCredits, "# CREDITS\n");

      const audit = auditContentSources(tmpDoc, tmpCredits, tmpDir);
      expect(audit.missingInCredits).toEqual([]);
      expect(audit.missingFiles).toEqual([]);
      expect(audit.notInVkttDir).toEqual([]);
      expect(audit.missingCjkCheck).toEqual([]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("cột 'Đã duyệt chữ Hán': ảnh CHỈ nhận KHONG_CHU hoặc DA_XOA_CHU_HAN; âm thanh/dữ liệu CHỈ nhận KHONG_AP_DUNG", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-cjk-values-"));
    const tmpDoc = path.join(tmpDir, "NGUON_NOI_DUNG.md");
    const tmpCredits = path.join(tmpDir, "CREDITS.md");

    // Tạo các tệp giả trên đĩa trong tmpDir
    const imgDir = path.join(tmpDir, "client/public/assets/vktt");
    fs.mkdirSync(imgDir, { recursive: true });
    fs.writeFileSync(path.join(imgDir, "ok1.png"), "dummy");
    fs.writeFileSync(path.join(imgDir, "ok2.png"), "dummy");
    fs.writeFileSync(path.join(imgDir, "bad_ok.png"), "dummy");
    fs.writeFileSync(path.join(imgDir, "bad_daduyet.png"), "dummy");
    fs.writeFileSync(path.join(imgDir, "bad_na.png"), "dummy");
    fs.writeFileSync(path.join(imgDir, "bad_dash.png"), "dummy");

    fs.writeFileSync(
      tmpDoc,
      `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | src/1 | client/public/assets/vktt/ok1.png | 14/11/2026 | #501 | KHONG_CHU | nén |
| hinh_anh | src/2 | client/public/assets/vktt/ok2.png | 14/11/2026 | #501 | DA_XOA_CHU_HAN | nén |
| hinh_anh | src/3 | client/public/assets/vktt/bad_ok.png | 14/11/2026 | #501 | OK | nén |
| hinh_anh | src/4 | client/public/assets/vktt/bad_daduyet.png | 14/11/2026 | #501 | DA_DUYET | nén |
| hinh_anh | src/5 | client/public/assets/vktt/bad_na.png | 14/11/2026 | #501 | KHONG_AP_DUNG | nén |
| hinh_anh | src/6 | client/public/assets/vktt/bad_dash.png | 14/11/2026 | #501 | - | nén |
| cong_phap | src/7 | shared/src/skills.ts id bad_skill | 14/11/2026 | #501 | KHONG_CHU | n/a |
`,
    );

    fs.writeFileSync(
      tmpCredits,
      `
| All | ok1.png, ok2.png, bad_ok.png, bad_daduyet.png, bad_na.png, bad_dash.png | Vạn Kiếp | phép |
`,
    );

    try {
      const audit = auditContentSources(tmpDoc, tmpCredits, tmpDir);

      // Ảnh hợp lệ: ok1.png và ok2.png không có trong missingCjkCheck
      expect(audit.missingCjkCheck).not.toContain("client/public/assets/vktt/ok1.png");
      expect(audit.missingCjkCheck).not.toContain("client/public/assets/vktt/ok2.png");

      // Ảnh sai giá trị (OK, DA_DUYET, KHONG_AP_DUNG, -): đều BÁO ĐỎ
      expect(audit.missingCjkCheck).toContain("client/public/assets/vktt/bad_ok.png");
      expect(audit.missingCjkCheck).toContain("client/public/assets/vktt/bad_daduyet.png");
      expect(audit.missingCjkCheck).toContain("client/public/assets/vktt/bad_na.png");
      expect(audit.missingCjkCheck).toContain("client/public/assets/vktt/bad_dash.png");

      // Dữ liệu cong_phap nhưng để KHONG_CHU (thay vì KHONG_AP_DUNG) -> BÁO ĐỎ
      expect(audit.missingCjkCheck).toContain("shared/src/skills.ts id bad_skill");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("hình/âm bắt buộc phải có trên đĩa, có trong CREDITS.md và nằm dưới thư mục có đoạn vktt/", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vktt-req-"));
    const tmpDoc = path.join(tmpDir, "NGUON_NOI_DUNG.md");
    const tmpCredits = path.join(tmpDir, "CREDITS.md");

    // Tạo 1 file thật nằm SAI thư mục (không có vktt/)
    const notVkttDir = path.join(tmpDir, "client/public/assets/items");
    fs.mkdirSync(notVkttDir, { recursive: true });
    fs.writeFileSync(path.join(notVkttDir, "outside.png"), "dummy");

    fs.writeFileSync(
      tmpDoc,
      `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | src/out | client/public/assets/items/outside.png | 14/11/2026 | #501 | KHONG_CHU | nén |
| hinh_anh | src/ghost | client/public/assets/vktt/non_existent.png | 14/11/2026 | #501 | KHONG_CHU | nén |
`,
    );

    fs.writeFileSync(
      tmpCredits,
      `
| Asset | client/public/assets/items/outside.png | Vạn Kiếp | CC |
`,
    );

    try {
      const audit = auditContentSources(tmpDoc, tmpCredits, tmpDir);

      // outside.png vi phạm thư mục (không có đoạn vktt/)
      expect(audit.notInVkttDir).toContain("client/public/assets/items/outside.png");

      // non_existent.png vi phạm file thật trên đĩa và thiếu trong CREDITS.md
      expect(audit.missingFiles).toContain("client/public/assets/vktt/non_existent.png");
      expect(audit.missingInCredits).toContain("client/public/assets/vktt/non_existent.png");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("chiều ngược: bắt tệp đĩa dưới vktt/ không có dòng trong bảng và CREDITS nhắc Vạn Kiếp thiếu dòng", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-reverse-check-"));
    const tmpDoc = path.join(tmpDir, "NGUON_NOI_DUNG.md");
    const tmpCredits = path.join(tmpDir, "CREDITS.md");

    const vkttDir = path.join(tmpDir, "client/public/assets/vktt");
    fs.mkdirSync(vkttDir, { recursive: true });

    // Tạo 2 tệp trên đĩa: recorded.png (có trong bảng) và stolen.png (bỏ quên không khai báo)
    fs.writeFileSync(path.join(vkttDir, "recorded.png"), "dummy");
    fs.writeFileSync(path.join(vkttDir, "stolen.png"), "dummy");

    fs.writeFileSync(
      tmpDoc,
      `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | src/rec | client/public/assets/vktt/recorded.png | 14/11/2026 | #501 | KHONG_CHU | nén |
`,
    );

    // CREDITS có recorded.png và một dòng Vạn Kiếp khác không có trong bảng
    fs.writeFileSync(
      tmpCredits,
      `
| Item | client/public/assets/vktt/recorded.png | Vạn Kiếp Tu Tiên | phép |
| Forgotten | client/public/audio/vktt/forgotten.mp3 | Vạn Kiếp Tu Tiên | phép |
`,
    );

    try {
      const audit = auditContentSources(tmpDoc, tmpCredits, tmpDir);

      // stolen.png có trên đĩa nhưng KHÔNG có trong bảng -> BÁO ĐỎ
      expect(audit.unrecordedVkttFiles).toContain("client/public/assets/vktt/stolen.png");
      expect(audit.unrecordedVkttFiles).not.toContain("client/public/assets/vktt/recorded.png");

      // Dòng forgotten.mp3 trong CREDITS nhắc tới Vạn Kiếp nhưng không có trong bảng -> BÁO ĐỎ
      expect(audit.unrecordedCreditsVktt.length).toBe(1);
      expect(audit.unrecordedCreditsVktt[0]).toContain("forgotten.mp3");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("checkImageFileCjk: phát hiện chính xác ký tự CJK trong tệp SVG", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-svg-cjk-"));
    const cleanSvg = path.join(tmpDir, "clean.svg");
    const cjkSvg = path.join(tmpDir, "cjk.svg");

    try {
      fs.writeFileSync(
        cleanSvg,
        `<svg xmlns="http://www.w3.org/2000/svg"><text>Tiên Giới Tu Chân</text></svg>`,
      );
      // Viết bằng mã thoát ký tự chữ Hán để file test không tự chứa chữ Hán
      fs.writeFileSync(
        cjkSvg,
        `<svg xmlns="http://www.w3.org/2000/svg"><text>\u843d\u971e\u93ae</text></svg>`,
      );

      const resClean = checkImageFileCjk(cleanSvg);
      expect(resClean.hasCjk).toBe(false);

      const resCjk = checkImageFileCjk(cjkSvg);
      expect(resCjk.hasCjk).toBe(true);
      expect(resCjk.match).toBe("\u843d");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("isUnderVktt: nhận diện đúng đoạn đường dẫn vktt độc lập và chống lọt path traversal", () => {
    expect(isUnderVktt("client/public/assets/vktt/items/sword.png")).toBe(true);
    expect(isUnderVktt("assets/vktt/sword.png")).toBe(true);
    expect(isUnderVktt("client/public/audio/vktt/skill.mp3")).toBe(true);
    expect(isUnderVktt("vktt/sword.png")).toBe(true);

    // Không được khớp chuỗi con giả
    expect(isUnderVktt("client/public/assets/vktt_item/sword.png")).toBe(false);
    expect(isUnderVktt("client/public/assets/my_vktt/sword.png")).toBe(false);
    expect(isUnderVktt("client/public/assets/items/sword.png")).toBe(false);

    // Chống lọt path traversal (tệp thực chất nằm ngoài vktt/)
    expect(isUnderVktt("client/public/assets/vktt/../items/sword.png")).toBe(false);
  });

  it("isAssetCredited: tệp vktt trùng tên với tệp Tiên Giới không được qua mặt kiểm CREDITS", () => {
    // CREDITS chỉ có dòng ghi nhận cho tệp hoi_huyet_dan.png của Tiên Giới (Dev B, CC0)
    const mockCredits = `
| Items | client/public/assets/items/hoi_huyet_dan.png | Dev B | CC0 |
`;

    // Tệp của Tiên Giới khớp bình thường
    expect(isAssetCredited("client/public/assets/items/hoi_huyet_dan.png", mockCredits)).toBe(true);

    // Tệp cùng tên của Vạn Kiếp Tu Tiên (dưới vktt/) KHÔNG ĐƯỢC coi là đã ghi nhận nếu chưa có dòng riêng cho nó
    expect(isAssetCredited("client/public/assets/vktt/items/hoi_huyet_dan.png", mockCredits)).toBe(
      false,
    );

    // Nếu CREDITS có ghi nhận đúng đường dẫn (đầy đủ hoặc ngắn có vktt/) thì mới qua
    const mockCreditsVktt = `
| Items | client/public/assets/items/hoi_huyet_dan.png | Dev B | CC0 |
| VKTT Items | assets/vktt/items/hoi_huyet_dan.png | Vạn Kiếp Tu Tiên | phép |
`;
    expect(
      isAssetCredited("client/public/assets/vktt/items/hoi_huyet_dan.png", mockCreditsVktt),
    ).toBe(true);
  });

  it("parseContentSourceTable: dòng bảng có ghi chú chứa cụm 'chưa có tệp nào' vẫn được đọc bình thường", () => {
    const tmpDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-content-phrase-"));
    const tmpDocFile = path.join(tmpDocDir, "NGUON_NOI_DUNG.md");

    const sampleDoc = `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | site/img/sword.png | client/public/assets/vktt/sword.png | 14/11/2026 | #501 | KHONG_CHU | chưa có tệp nào đẹp bằng |
`;
    try {
      fs.writeFileSync(tmpDocFile, sampleDoc);
      const entries = parseContentSourceTable(tmpDocFile);
      expect(entries).toHaveLength(1);
      expect(entries[0].notes).toBe("chưa có tệp nào đẹp bằng");
    } finally {
      fs.rmSync(tmpDocDir, { recursive: true, force: true });
    }
  });

  it("parseContentSourceTable: tự động bóc backtick bọc quanh ô markdown và ném lỗi khi trùng đường dẫn", () => {
    const tmpDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-content-ticks-"));
    const tmpDocFile = path.join(tmpDocDir, "NGUON_NOI_DUNG.md");

    // Thử bảng có backtick bọc quanh các ô
    const docWithTicks = `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| \`hinh_anh\` | \`src/a.png\` | \`client/public/assets/vktt/a.png\` | 14/11/2026 | #501 | \`KHONG_CHU\` | nén |
`;

    // Thử bảng có 2 dòng trùng nhau đường dẫn 'Trong repo'
    const docWithDups = `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | src/a.png | client/public/assets/vktt/dup.png | 14/11/2026 | #501 | KHONG_CHU | nén 1 |
| hinh_anh | src/b.png | client/public/assets/vktt/dup.png | 14/11/2026 | #501 | KHONG_CHU | nén 2 |
`;

    try {
      fs.writeFileSync(tmpDocFile, docWithTicks);
      const entries = parseContentSourceTable(tmpDocFile);
      expect(entries).toHaveLength(1);
      expect(entries[0].type).toBe("hinh_anh");
      expect(entries[0].inRepo).toBe("client/public/assets/vktt/a.png");
      expect(entries[0].cjkChecked).toBe("KHONG_CHU");

      fs.writeFileSync(tmpDocFile, docWithDups);
      expect(() => parseContentSourceTable(tmpDocFile)).toThrow(/Trùng đường dẫn 'Trong repo'/);

      // Thử bảng trùng đường dẫn tệp hình qua các biến thể (client/public/... vs assets/... vs ./...)
      const docWithVariantDups = `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| hinh_anh | src/a.png | client/public/assets/vktt/variant.png | 14/11/2026 | #501 | KHONG_CHU | nén 1 |
| hinh_anh | src/b.png | assets/vktt/variant.png | 14/11/2026 | #501 | KHONG_CHU | nén 2 |
`;
      fs.writeFileSync(tmpDocFile, docWithVariantDups);
      expect(() => parseContentSourceTable(tmpDocFile)).toThrow(/Trùng đường dẫn 'Trong repo'/);

      // Dữ liệu code (cong_phap, du_lieu...) cùng tệp trong repo (shared/src/skills.ts) thì ĐƯỢC qua
      const docWithDataMulti = `
## 3. Bảng nguồn
| Loại | Nguồn | Trong repo | Ngày | PR | Đã duyệt chữ Hán | Đã chỉnh gì |
|---|---|---|---|---|---|---|
| cong_phap | /content/a.yaml | shared/src/skills.ts | 14/11/2026 | #518 | KHONG_AP_DUNG | chiêu a |
| cong_phap | /content/b.yaml | shared/src/skills.ts | 14/11/2026 | #518 | KHONG_AP_DUNG | chiêu b |
`;
      fs.writeFileSync(tmpDocFile, docWithDataMulti);
      const dataEntries = parseContentSourceTable(tmpDocFile);
      expect(dataEntries).toHaveLength(2);
      expect(dataEntries[0].inRepo).toBe("shared/src/skills.ts");
      expect(dataEntries[1].inRepo).toBe("shared/src/skills.ts");
    } finally {
      fs.rmSync(tmpDocDir, { recursive: true, force: true });
    }
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Ảnh do AI sinh (docs/KE_HOACH_DO_HOA_AI.md mục 9.4 (a), (b), (d); M7.12 #513): kiểm TRƯỚC khi ảnh AI đầu tiên vào client/public/
// ---------------------------------------------------------------------------------------------------------------

/** Khối PNG / WebP tối thiểu (CRC không được đọc nên để 0): đủ để dò khối, KHÔNG phải ảnh vẽ được. */
const pngChunk = (type: string, data: Buffer = Buffer.alloc(0)) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  return Buffer.concat([len, Buffer.from(type, "latin1"), data, Buffer.alloc(4)]);
};
const makePng = (extra: string[] = [], pad = 0) =>
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", Buffer.alloc(13)),
    ...extra.map((t) => pngChunk(t, Buffer.from("prompt: workflow", "latin1"))),
    pngChunk("IDAT", Buffer.alloc(8 + pad, 7)),
    pngChunk("IEND"),
  ]);
const webpChunk = (type: string, len: number) => {
  const head = Buffer.alloc(8);
  head.write(type, 0, "latin1");
  head.writeUInt32LE(len, 4);
  return Buffer.concat([head, Buffer.alloc(len + (len % 2), 3)]);
};
const makeWebp = (extra: string[] = []) => {
  const body = Buffer.concat([
    Buffer.from("WEBP", "latin1"),
    webpChunk("VP8 ", 10),
    ...extra.map((t) => webpChunk(t, 5)),
  ]);
  const head = Buffer.alloc(8);
  head.write("RIFF", 0, "latin1");
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
};

const sha = (b: Buffer) => crypto.createHash("sha256").update(b).digest("hex");
const HEX = "a".repeat(64);
/** Băm thật của checkpoint SDXL base 1.0 (`SDXL_BASE_SHA256`) */
const SDXL_SHA = [...SDXL_BASE_SHA256][0];
const validSource = (asset: string, finalSha: string, over: Record<string, unknown> = {}) => ({
  asset,
  finalSha256: finalSha,
  rawSha256: HEX,
  model: { name: "sd_xl_base_1.0.safetensors", sha256: SDXL_SHA },
  lora: [],
  comfyui: { comfyui: "0.3.0", pytorch: "2.5.0", driver: "560.35" },
  workflow: { path: "docs/art/workflow/sdxl-base.json", sha256: HEX },
  prompt:
    "misty mountain pass at dawn, painterly ink wash landscape, muted palette, no people, no text",
  negativePrompt: NEGATIVE_PROMPT,
  seed: 12345,
  postProcess: [{ script: "client/scripts/art/to-webp.mjs", params: { maxWidth: 512 } }],
  reviewed: { by: "dev-b", date: "2026-11-15", noText: true, noOtherGameLikeness: true },
  date: "2026-11-15",
  ...over,
});

describe("Ảnh do AI sinh: nguồn, băm, siêu dữ liệu, dòng CREDITS (check-credits, M7.12 #513)", () => {
  const NAME = "nen-dang-nhap";
  const ASSET = `client/public/assets/ai/${NAME}.webp`;

  /** Dựng một kho giả có đúng MỘT ảnh AI hợp lệ; trả đường dẫn + hàm sửa. */
  function fixture(opts: { image?: Buffer; ext?: string } = {}) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ai-audit-"));
    const ext = opts.ext ?? ".webp";
    const rel = `client/public/assets/ai/${NAME}${ext}`;
    const img = opts.image ?? makeWebp();
    fs.mkdirSync(path.join(root, "client/public/assets/ai"), { recursive: true });
    fs.mkdirSync(path.join(root, "docs/art/nguon"), { recursive: true });
    fs.writeFileSync(path.join(root, rel), img);
    fs.writeFileSync(
      path.join(root, `docs/art/nguon/${NAME}.json`),
      JSON.stringify(validSource(rel, sha(img))),
    );
    fs.writeFileSync(
      path.join(root, "CREDITS.md"),
      `# Credits\n\n## 7. Ảnh do AI sinh (SDXL base)\n\n| Ảnh | Mô tả |\n|---|---|\n| \`${rel}\` | nền màn đăng nhập |\n\n## 8. Khác\n`,
    );
    const audit = () =>
      auditAiImages({
        rootDir: root,
        aiDir: path.join(root, "client/public/assets/ai"),
        sourceDir: path.join(root, "docs/art/nguon"),
        creditsPath: path.join(root, "CREDITS.md"),
      });
    const jsonPath = path.join(root, `docs/art/nguon/${NAME}.json`);
    const imgPath = path.join(root, rel);
    const kinds = () => audit().errors.map((e) => e.kind);
    return { root, audit, jsonPath, imgPath, rel, kinds };
  }

  it("kho thật của repo: sạch và thư mục ảnh AI chỉ có đúng ảnh đã khai báo (thêm ảnh AI thì thêm vào danh sách này CÙNG LÚC với JSON nguồn)", () => {
    expect(auditAiImages().errors).toEqual([]);
    expect(scanFiles(AI_ASSET_DIR)).toEqual([
      "client/public/assets/ai/login_bg.webp",
      "client/public/assets/ai/the_am_suong.webp",
      "client/public/assets/ai/the_hac_phong.webp",
      "client/public/assets/ai/the_han_van.webp",
      "client/public/assets/ai/the_lac_ha.webp",
      "client/public/assets/ai/the_linh_hu.webp",
    ]);
  });

  it("một ảnh WebP hợp lệ (JSON cùng tên, băm khớp, có dòng CREDITS, không siêu dữ liệu) thì qua", () => {
    const f = fixture();
    const r = f.audit();
    expect(r.errors).toEqual([]);
    expect(r.files).toEqual([ASSET]);
    expect(r.sources).toEqual([`docs/art/nguon/${NAME}.json`]);
  });

  it("PNG hợp lệ (không khối văn bản) cũng qua", () => {
    const f = fixture({ image: makePng(), ext: ".png" });
    expect(f.audit().errors).toEqual([]);
  });

  it("ĐỘT BIẾN (a): xoá JSON nguồn => noSource", () => {
    const f = fixture();
    fs.rmSync(f.jsonPath);
    expect(f.kinds()).toContain("noSource");
  });

  it("ĐỘT BIẾN (a): đổi 1 byte của ảnh => badHash", () => {
    const f = fixture();
    const img = fs.readFileSync(f.imgPath);
    img[img.length - 2] ^= 0xff; // byte trong khối VP8 (không phá cấu trúc RIFF)
    fs.writeFileSync(f.imgPath, img);
    expect(f.kinds()).toContain("badHash");
  });

  it("ĐỘT BIẾN (a): sửa băm trong JSON => badHash; băm không phải 64 hex => schema", () => {
    const f = fixture();
    const j = JSON.parse(fs.readFileSync(f.jsonPath, "utf8"));
    fs.writeFileSync(f.jsonPath, JSON.stringify({ ...j, finalSha256: "b".repeat(64) }));
    expect(f.kinds()).toContain("badHash");
    fs.writeFileSync(f.jsonPath, JSON.stringify({ ...j, finalSha256: "xyz" }));
    expect(f.kinds()).toContain("schema");
  });

  it("ĐỘT BIẾN (a): thêm ảnh KHÔNG có JSON => noSource; JSON mồ côi (xoá ảnh) => orphanSource", () => {
    const f = fixture();
    fs.writeFileSync(path.join(f.root, "client/public/assets/ai/la.webp"), makeWebp());
    type AiErr = { kind: string; file: string; detail: string };
    const errs = (f.audit().errors as AiErr[]).filter((e) => e.kind === "noSource");
    expect(errs.map((e) => e.file)).toEqual(["client/public/assets/ai/la.webp"]);
    const g = fixture();
    fs.rmSync(g.imgPath);
    expect(g.kinds()).toContain("orphanSource");
  });

  it("ĐỘT BIẾN (a): thiếu dòng ở mục ảnh AI của CREDITS.md, hoặc dòng chỉ nằm ở mục khác => credits", () => {
    const f = fixture();
    fs.writeFileSync(
      path.join(f.root, "CREDITS.md"),
      "# Credits\n\n## 7. Ảnh do AI sinh\n\n(trống)\n",
    );
    expect(f.kinds()).toContain("credits");
    // nhắc tên ảnh ở mục KHÁC (sau tiêu đề mục 8) không tính
    fs.writeFileSync(
      path.join(f.root, "CREDITS.md"),
      `# Credits\n\n## 7. Ảnh do AI sinh\n\n(trống)\n\n## 8. Khác\n\n${f.rel}\n`,
    );
    expect(f.kinds()).toContain("credits");
    // thiếu hẳn mục
    fs.writeFileSync(path.join(f.root, "CREDITS.md"), `# Credits\n\n${f.rel}\n`);
    expect(f.kinds()).toContain("credits");
  });

  it("ĐỘT BIẾN: JSON trỏ sai ảnh / ra ngoài thư mục ảnh AI / sai tên / không đọc được", () => {
    const f = fixture();
    const j = JSON.parse(fs.readFileSync(f.jsonPath, "utf8"));
    fs.writeFileSync(f.jsonPath, JSON.stringify({ ...j, asset: "client/public/assets/atlas.png" }));
    expect(f.kinds()).toContain("assetPath");
    fs.writeFileSync(
      f.jsonPath,
      JSON.stringify({ ...j, asset: "client/public/assets/ai/../atlas.png" }),
    );
    expect(f.kinds()).toContain("assetPath");
    fs.writeFileSync(
      f.jsonPath,
      JSON.stringify({ ...j, asset: "client/public/assets/ai/khac.webp" }),
    );
    expect(f.kinds()).toEqual(expect.arrayContaining(["orphanSource", "nameMismatch"]));
    fs.writeFileSync(f.jsonPath, "{ không phải json");
    expect(f.kinds()).toContain("badJson");
  });

  it("ĐỘT BIẾN (b): PNG còn khối tEXt / iTXt / zTXt / eXIf => metadata", () => {
    for (const chunk of ["tEXt", "iTXt", "zTXt", "eXIf"]) {
      const f = fixture({ image: makePng([chunk]), ext: ".png" });
      const e = f.audit().errors.find((x: { kind: string }) => x.kind === "metadata");
      expect(e, chunk).toBeDefined();
      expect(e!.detail).toContain(chunk);
    }
  });

  it("ĐỘT BIẾN (b): WebP còn khối EXIF / XMP => metadata; ảnh hỏng / cắt cụt => badImage; đuôi lạ => badFormat", () => {
    for (const chunk of ["EXIF", "XMP "]) {
      const f = fixture({ image: makeWebp([chunk]) });
      expect(f.kinds(), chunk).toContain("metadata");
    }
    const cut = fixture({ image: makeWebp().subarray(0, 20) });
    expect(cut.kinds()).toContain("badImage");
    const fake = fixture({ image: Buffer.from("không phải ảnh") });
    expect(fake.kinds()).toContain("badImage");
    const jpg = fixture({ image: makeWebp(), ext: ".jpg" });
    expect(jpg.kinds()).toContain("badFormat");
  });

  it("lược đồ nguồn: chỉ SDXL base, không LoRA, người duyệt xác nhận, không chữ Hán, đủ trường", () => {
    const good = validSource(ASSET, HEX);
    expect(validateAiSource(good)).toEqual([]);
    const bad = (over: Record<string, unknown>) => validateAiSource(validSource(ASSET, HEX, over));
    expect(bad({ model: { name: "dreamshaper_xl.safetensors", sha256: HEX } }).join()).toContain(
      "SDXL base",
    );
    expect(bad({ model: { name: "sd_xl_refiner_1.0.safetensors", sha256: HEX } }).join()).toContain(
      "SDXL base",
    );
    expect(bad({ model: { name: "sd_v1-5.safetensors", sha256: HEX } }).join()).toContain(
      "SDXL base",
    );
    // GHIM BẰNG BĂM, không chỉ bằng tên: tên đúng mà băm của model khác (hoặc băm bừa, hoặc 63 ký tự như bản chép sai ở tài liệu G2) bị từ chối
    // Băm công bố của SDXL base 1.0 viết LẠI ở đây (không suy từ chính tập hằng): sửa nhầm một ký tự của hằng thì đỏ. Đã đối chiếu `sha256sum` của tệp thật
    // (`sd_xl_base_1.0.safetensors`, 6.938.078.334 byte) ở M7.12 #513.
    expect([...SDXL_BASE_SHA256]).toEqual([
      "31e35c80fc4829d14f90153f4c74cd59c90b779f6afe05a74cd6120b893f7e5b",
    ]);
    expect(SDXL_SHA).toMatch(/^[0-9a-f]{64}$/);
    expect(bad({ model: { name: "sd_xl_base_1.0.safetensors", sha256: HEX } }).join()).toContain(
      "model.sha256",
    );
    expect(
      bad({ model: { name: "sd_xl_base_1.0.safetensors", sha256: SDXL_SHA.slice(1) } }).join(),
    ).toContain("model");
    expect(
      bad({ model: { name: "sd_xl_base_1.0.safetensors", sha256: SDXL_SHA.toUpperCase() } }).join(),
    ).toContain("model");
    expect(bad({ model: { name: "model_la.safetensors", sha256: SDXL_SHA } }).join()).toContain(
      "SDXL base",
    );
    expect(bad({ lora: ["style.safetensors"] }).join()).toContain("lora");
    expect(bad({ lora: undefined }).join()).toContain("lora");
    expect(
      bad({
        reviewed: { by: "dev-b", date: "x", noText: false, noOtherGameLikeness: true },
      }).join(),
    ).toContain("noText");
    expect(
      bad({
        reviewed: { by: "dev-b", date: "x", noText: true, noOtherGameLikeness: false },
      }).join(),
    ).toContain("noOtherGameLikeness");
    expect(
      bad({ reviewed: { by: "", date: "x", noText: true, noOtherGameLikeness: true } }).join(),
    ).toContain("reviewed.by");
    expect(bad({ prompt: "núi non \u5c71\u6c34" }).join()).toContain("CJK");
    expect(bad({ prompt: "" }).join()).toContain("prompt");
    expect(bad({ seed: 1.5 }).join()).toContain("seed");
    expect(bad({ seed: "98765" })).toEqual([]);
    expect(bad({ postProcess: [] }).join()).toContain("postProcess");
    expect(bad({ workflow: { path: "x" } }).join()).toContain("workflow");
    expect(bad({ workflow: { path: " ", sha256: HEX } }).join()).toContain("workflow");
    expect(bad({ workflow: { path: "", sha256: HEX } }).join()).toContain("workflow");
    expect(bad({ rawSha256: "abc" }).join()).toContain("rawSha256");
    expect(bad({ date: "" }).join()).toContain("date");
    expect(validateAiSource(null)).toHaveLength(1);
    expect(validateAiSource([])).toHaveLength(1);
    // đủ mười ba trường bắt buộc: bỏ từng trường thì phải có vấn đề
    for (const k of Object.keys(good).filter((k) => k !== "negativePrompt" || true)) {
      const copy: Record<string, unknown> = { ...good };
      delete copy[k];
      expect(validateAiSource(copy).length, `thiếu ${k}`).toBeGreaterThan(0);
    }
  });

  it("pngChunks / webpChunks / auditImageMetadata đọc đúng khối và từ chối ảnh hỏng", () => {
    expect(pngChunks(makePng(["tEXt"]))).toEqual(["IHDR", "tEXt", "IDAT", "IEND"]);
    expect(() => pngChunks(Buffer.from("abc"))).toThrow(/không phải PNG/);
    expect(() => pngChunks(makePng().subarray(0, 30))).toThrow(/cắt cụt/);
    expect(webpChunks(makeWebp(["EXIF"]))).toEqual(["VP8 ", "EXIF"]);
    expect(() => webpChunks(makeWebp().subarray(0, 25))).toThrow();
    // dữ liệu giấu SAU phần cuối của tệp (sau IEND / sau khối RIFF) cũng bị từ chối
    expect(() => pngChunks(Buffer.concat([makePng(), Buffer.from("prompt-giau")]))).toThrow(
      /thừa sau/,
    );
    expect(() => webpChunks(Buffer.concat([makeWebp(), Buffer.from("xx")]))).toThrow(/thừa byte/);
    expect(
      auditImageMetadata(Buffer.concat([makeWebp(), Buffer.from("xx")]), ".webp").error,
    ).toContain("thừa");
    expect(auditImageMetadata(makePng(), ".png").forbidden).toEqual([]);
    expect(auditImageMetadata(makeWebp(["XMP "]), ".webp").forbidden).toEqual(["XMP "]);
    expect(auditImageMetadata(makePng(), ".gif").error).toContain("không được phép");
  });

  it("tài liệu khớp số tệp thật: RA_SOAT_TAI_SAN.md mục 2e và CREDITS.md mục 7 (thêm ảnh AI mà quên cập nhật thì đỏ)", () => {
    const rootDir = path.resolve(__dirname, "../..");
    const n = scanFiles(AI_ASSET_DIR).length;
    const ra = fs.readFileSync(path.resolve(rootDir, "docs/RA_SOAT_TAI_SAN.md"), "utf8");
    expect(ra).toContain(`Số tệp ảnh AI trong \`client/public/assets/ai/\`: **${n} tệp**`);
    const credits = fs.readFileSync(path.resolve(rootDir, "CREDITS.md"), "utf8");
    expect(credits).toMatch(/^## 7\. Ảnh do AI sinh/m);
    expect(credits).toContain("static.aiAssets");
  });
});

describe("Ảnh AI ở gói tải theo nhu cầu `art` chịu CÙNG luật như assets/ai (check-credits, aiAssetDirs)", () => {
  const NAME = "the_xich_mang";
  const REL = `client/public/packs/art-trum/${NAME}.webp`;
  const ROOT = path.resolve(__dirname, "../..");

  /** Kho giả: một ảnh AI hợp lệ ở gói art-trum (JSON nguồn cùng tên, dòng CREDITS); `assets/ai` có thể trống. */
  function artFixture(opts: { image?: Buffer } = {}) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tg-art-audit-"));
    const img = opts.image ?? makeWebp();
    fs.mkdirSync(path.join(root, "client/public/assets/ai"), { recursive: true });
    fs.mkdirSync(path.join(root, "client/public/packs/art-trum"), { recursive: true });
    fs.mkdirSync(path.join(root, "docs/art/nguon"), { recursive: true });
    fs.writeFileSync(path.join(root, REL), img);
    fs.writeFileSync(
      path.join(root, `docs/art/nguon/${NAME}.json`),
      JSON.stringify(validSource(REL, sha(img))),
    );
    fs.writeFileSync(
      path.join(root, "CREDITS.md"),
      `# Credits\n\n## 7. Ảnh do AI sinh (SDXL base)\n\n| Ảnh | Mô tả |\n|---|---|\n| \`${REL}\` | thẻ trùm |\n\n## 8. Khác\n`,
    );
    const dirs = () =>
      aiAssetDirs(
        path.join(root, "client/public/packs"),
        path.join(root, "client/public/assets/ai"),
      );
    // KHÔNG truyền aiDir / aiDirs: dùng đúng đường mặc định (assets/ai + gói art tự dò dưới rootDir)
    const audit = () =>
      auditAiImages({
        rootDir: root,
        sourceDir: path.join(root, "docs/art/nguon"),
        creditsPath: path.join(root, "CREDITS.md"),
      });
    return { root, audit, dirs, kinds: (a = audit()) => a.errors.map((e) => e.kind) };
  }

  it("aiAssetDirs: assets/ai + gói art phẳng (art-trum, art_npc) và lồng (art/boss); KHÔNG lấy icons / audio / map / thư mục ẩn / `artwork`", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tg-art-dirs-"));
    const packs = path.join(root, "packs");
    for (const d of [
      "art-trum",
      "art_npc",
      "art/boss",
      "icons",
      "audio",
      "map-lac_ha",
      "hd-core",
      ".art-an",
      "artwork",
    ])
      fs.mkdirSync(path.join(packs, d), { recursive: true });
    const names = aiAssetDirs(packs).map((d) => path.relative(root, d).replace(/\\/g, "/"));
    expect(names.filter((n) => n.startsWith("packs/"))).toEqual([
      "packs/art-trum",
      "packs/art/boss",
      "packs/art_npc",
    ]);
    expect(aiAssetDirs(packs)).toContain(path.resolve(ROOT, "client/public/assets/ai"));
    // không có thư mục packs: chỉ assets/ai
    expect(aiAssetDirs(path.join(root, "khong-co"))).toEqual([
      path.resolve(ROOT, "client/public/assets/ai"),
    ]);
  });

  it("ảnh hợp lệ ở gói art (JSON cùng tên, băm khớp, dòng CREDITS, WebP sạch) thì qua", () => {
    const f = artFixture();
    expect(
      f
        .dirs()
        .slice(1)
        .map((d) => path.basename(d)),
    ).toEqual(["art-trum"]);
    const a = f.audit();
    expect(a.files).toEqual([REL]);
    expect(a.errors).toEqual([]);
  });

  it("ĐỘT BIẾN: ảnh ở gói art KHÔNG có cửa sau, thiếu JSON / sai băm / còn EXIF / thiếu dòng CREDITS / JSON trỏ chỗ khác đều đỏ", () => {
    const missingJson = artFixture();
    fs.rmSync(path.join(missingJson.root, `docs/art/nguon/${NAME}.json`));
    expect(missingJson.kinds()).toContain("noSource");

    const dirty = artFixture({ image: makeWebp(["EXIF"]) });
    expect(dirty.kinds()).toContain("metadata");

    const badHash = artFixture();
    const jp = path.join(badHash.root, `docs/art/nguon/${NAME}.json`);
    fs.writeFileSync(jp, JSON.stringify(validSource(REL, "0".repeat(64))));
    expect(badHash.kinds()).toContain("badHash");

    const noCredit = artFixture();
    fs.writeFileSync(
      path.join(noCredit.root, "CREDITS.md"),
      "# Credits\n\n## 7. Ảnh do AI sinh\n\n",
    );
    expect(noCredit.kinds()).toContain("credits");

    const elsewhere = artFixture();
    fs.writeFileSync(
      path.join(elsewhere.root, `docs/art/nguon/${NAME}.json`),
      JSON.stringify(validSource("client/public/packs/icons/x.webp", HEX)),
    );
    expect(elsewhere.kinds()).toEqual(expect.arrayContaining(["assetPath"]));
  });

  it("hai ảnh cùng tên ở hai thư mục (assets/ai và gói art) bị từ chối: mỗi ảnh một JSON cùng tên", () => {
    const f = artFixture();
    fs.writeFileSync(path.join(f.root, `client/public/assets/ai/${NAME}.webp`), makeWebp());
    expect(f.kinds()).toContain("dupName");
  });

  it("kho thật: aiAssetDirs mặc định gồm assets/ai; ảnh thật vẫn sạch", () => {
    expect(aiAssetDirs()).toContain(path.resolve(ROOT, "client/public/assets/ai"));
    expect(auditAiImages().errors).toEqual([]);
  });
});
