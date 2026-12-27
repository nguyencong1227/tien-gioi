/**
 * Bắn hiệu ứng THẬT trong cửa sổ lấy mẫu của harness hiệu năng (M5.1, #400): chế độ mock (`duel=mock`, `dungeon=mock`) không phát hạt / chữ bay đúng
 * lúc lấy mẫu nên kịch bản "Chiến đấu có hiệu ứng hạt" đo 0 hạt, 0 emitter, 2 draw call và cổng `perf-gate` không kiểm gì cho chiến đấu.
 *
 * KHÔNG sửa mã game: `FX_DRIVER_SOURCE` (chạy trong trang) dùng đúng API sẵn có `window.__fx` (`FxSystem.play` / `floatNumber` / `stats`,
 * lộ ra khi có `?debug` hoặc dev; harness luôn mở trang với `debug=1`) với các CÔNG THỨC THẬT trong `client/src/gfx/fx/recipes*.ts`
 * (test `fx-driver.test.ts` đòi mọi id dùng ở đây có trong sổ công thức và màu chữ trùng `FX_COLOR`), theo nhịp giống người chơi:
 *   - đòn của MÌNH (`hit-spark`, thỉnh thoảng `hit-crit` / `hit-heavy`, ưu tiên 2) kèm chữ sát thương;
 *   - đòn của người khác (ưu tiên 1) kèm chữ;
 *   - mình bị đánh (`hurt-self`, ưu tiên 2) kèm chữ đỏ;
 *   - công pháp lớn: kiếm khí (`sword-qi` rải dọc đường bay + `sword-tip` ở mũi) và `slash-edge`;
 *   - quái gục (`mon-vanish`);
 *   - kế hoạch `burst-cast` / `boss-cast` (#515, đề xuất của B sau #722): thêm HIỆU ỨNG DÙNG CHIÊU M7 của mọi chiêu học được (`FX_CAST_SKILLS`) cứ `castMs` (300 ms:
 *     một đội 3-4 người cùng dùng chiêu) qua ĐÚNG đường của game: tin `fx {kind: "cast"}` phát bằng `window.__scene.room.emit` -> `WorldScene.onFx` -> `planCastFx`
 *     -> `playFxPoints` -> `FxSystem.play` (có bộ chặn ngân sách emitter của bậc). Trước đây kịch bản `burst` / `boss` chỉ bắn Kiếm khí nên các chiêu học được chưa bị
 *     `perf-gate` kiểm; hai lần trong ba là chiêu của MÌNH (ưu tiên 2, ca nặng), một lần là của đồng đội (ưu tiên 1), chiêu và hướng theo chuỗi tất định;
 *   - kế hoạch `boss` (M6 #409, nit của A ở #450): đòn thường lên TRÙM là `boss-hit` (thay `hit-spark`) và trùm gục nổ `boss-vanish` (ưu tiên 2
 *     như `planMonsterDeath`), đo bằng số thật chứ không chỉ bằng test `FxBudget`.
 * Vị trí quanh TÂM KHUNG NHÌN của camera (không phụ thuộc chế độ mock không đối chiếu vị trí). Dùng bộ sinh số giả ngẫu nhiên có hạt giống cố định
 * nên mỗi lần chạy cùng một chuỗi hiệu ứng.
 *
 * ĐO ĐỈNH: hạt / emitter / chữ bay SỐNG chỉ TĂNG lúc xin ngân sách (play / floatNumber), rồi giảm theo thời gian. Vì vậy đọc `fx.stats()` NGAY SAU
 * mỗi lần phát cho ra đúng đỉnh trong cửa sổ (lớp phủ `?perf=1` chỉ cho số sống ở lần vẽ cuối, không phải đỉnh).
 *
 * Hợp đồng (test chạy CHÍNH đoạn tiêm này trong `node:vm` với `__fx` giả):
 *   window.__tgFxDriver.start(tên kế hoạch)  -> { ok: true } | { ok: false, error }
 *   window.__tgFxDriver.stop()               -> báo cáo (xem `parseFxDriverReport`) hoặc null nếu chưa start.
 * Chữ bay: ngân sách `damageNumbers`; hạt / emitter: ưu tiên 2 được vượt trần tới `OWN_OVERSHOOT` lần (docs 7.1) nên trần CỨNG của cổng là
 * trần x `OWN_OVERSHOOT` (xem `perf-gate.mjs`).
 */

/**
 * Mọi chiêu học được (12 đợt 1 + 6 Nguyên Anh đợt 2 #722 + 6 Kim / Thổ CT6 lát 1 + 6 dạng mới CT9 lát 1 + 7 hệ Mộc / Thủy CT7 #1052 + 6 Hỏa / Băng / Âm / Lôi / Phong CT8 lát 1 + 5 Nguyên Anh CT8 lát 2 + 5 vô sắc CT8 lát 3 + 4 Kim / Thổ CT17 lát 1 + 3 Băng Trúc Cơ tồn kho đợt 4 #2039 = 60) của kế hoạch `*-cast`. Test `fx-driver.test.ts` đòi danh sách này TRÙNG đúng các chiêu trong `SKILLS` của `shared/`
 * (thêm chiêu mà quên ở đây là test đỏ), nên hiệu năng của chiêu mới luôn được đo.
 */
export const FX_CAST_SKILLS = [
  "hoa_van_kiem",
  "bon_thach_quyen",
  "ung_trao",
  "trong_nhac_tram",
  "huyen_bang_chi",
  "kim_chung_trao",
  "bich_thuy_hoi_xuan",
  "phieu_phong_bo",
  "thanh_tung_phi_cham",
  "lac_tuyet_phan_phi",
  "cuu_cung_khon_sat",
  "me_tung_bo",
  "han_quang_tien",
  "bach_kim_trao",
  "van_thach_tran",
  "bang_hoa_loan",
  "liet_hoa_kiem",
  "van_hanh_bo",
  // Kim + Thổ (CT6 lát 1)
  "thanh_van_kiem_khi",
  "ban_thach_ho_the",
  "thu_thuy_kiem_anh",
  "liet_dia_nhat_quyen",
  "phan_nhac_tram",
  "van_kiem_quy_tong",
  // Dạng mới (CT9 lát 1)
  "doc_dang_phuc",
  "phi_kiem_tam_lien",
  "liet_diem_tran",
  "loi_lien_chau",
  "hon_phien_tuong",
  "pha_son_nhat_kich",
  // Mộc + Thủy (CT7 #1052)
  "hu_thuy_chuong",
  "trien_xa_thu",
  "hac_sa_doc_chuong",
  "thi_doc_am_chuong",
  "thiem_to_cong",
  "doan_truong_chi_phap",
  "kho_moc_phung_xuan_quyet",
  // Hỏa / Băng / Âm / Lôi / Phong (CT8 lát 1)
  "liet_diem_chuong",
  "xich_tuoc_phu",
  "han_bang_nhat_chuong",
  "minh_anh_phuc_chuong",
  "loi_dinh_nhat_miet",
  "hoi_phong_lien_chuong",
  // Nguyên Anh (CT8 lát 2)
  "thien_la_loi_cam",
  "chuong_tam_loi_bao",
  "bach_thu_khieu_phong",
  "minh_vu_lac_hon",
  "phuong_minh_cau_hoang",
  // Vô sắc (CT8 lát 3)
  "huyet_anh_xuyen_tam",
  "su_tu_hong",
  "cam_long_khau",
  "hoa_huyet_phe_nguyen",
  "long_tuong_ho_the",
  // Kim / Thổ (CT17 lát 1, G)
  "kim_thoa_xuyen_tam",
  "thuc_giap_phi_tan",
  "thiet_sa_chuong",
  "chuong_vu_phong_lam",
  // Mộc (CT17 lát 2, G)
  "me_hon_huong_quyet",
  "man_da_hoa_kinh",
  // Lôi (CT15 đợt 2, #1185, D)
  "loi_hoa_pha_ta_chuong",
  "chan_hon_loi_phap",
  // Lô 1 Âm (#1186, E): 4 chiêu hệ Âm (shared/src/skills-khac.ts), dữ liệu + id này cùng PR
  "thuc_hon_nhat_chi",
  "tich_da_phan_anh",
  "thuc_phat_am_trao",
  "kho_mach_dan_luu",
  // Vô sắc (CT17 lát 3, G)
  "huyet_trao_pha_mach",
  "bach_cot_hong_nhan",
  "niep_hon_doat_phat",
  // Thủy (CT15 đợt 2 lát 2, #1185, D): hình mới aura_water / pull / bolt
  "thai_hoa_bo_nguyen",
  "huyet_co_bi_kinh",
  "toa_long_cam_na",
  "huyet_ti_phuoc_than",
  "no_dao_bai_khong",
  // Băng + Lôi (CT15 đợt 3, #1185, D): bolt / trap / ground (dấu + kích Lôi)
  "giao_can_cung",
  "han_suong_toa",
  "bang_phach_than_cham",
  "loi_am_an",
  "tu_dien_thoa",
  "xich_viem",
  "chu_canh_dao_hong",
  "hoa_duoc_no",
  // Hỏa + Phong lô 2 (#1186, E): cone chém (Hỏa) + self aura / fan khống chế (Phong)
  "quy_hoa_phe_hon",
  "ma_trao_phe_huyet",
  "phat_hoa_hang_ma",
  "huyet_mang_pha_giap",
  "quy_anh_me_tung",
  "am_phong_quyen_hon",
  // Hóa Thần (D1 #1466 lát C): ba chiêu rơi từ sói Lang Hoang (cone chém hỏa, đường kiếm kim, vùng thổ)
  "xich_luyen_doan_hon",
  "tam_kiem_vo_hinh",
  "thai_son_ap_dinh",
  // Hóa Thần (D1 #1466 lát F): ba chiêu rơi từ quái Uy Vân Kinh (cone chưởng hỏa, vùng lửa thi, bẫy lồng máu)
  "huyet_ma_thon_thien",
  "am_hoa_thieu_cot",
  "huyet_lao_khon_thien",
  // Luyện Hư (#1663 lát 7-B2): bốn chiêu rơi từ quái Triều Khư (vùng băng, đạn âm xuyên, giáp thủy, bẫy trăng đen)
  "thai_am_han_vuc",
  "cuu_minh_truy_hon",
  "quy_xa_ho_the",
  "am_nguyet_phuoc_hon",
  // Hợp Thể (#1663 lát 8-B2): ba chiêu gốc rơi từ quái U Hồn Điện (vùng độc nở, vùng bão cát, giáp cát)
  "doc_hoa_khai_no",
  "bao_cat_phong_toa",
  "giap_cat_ho_the",
  // Đại Thừa + Độ Kiếp (#1703 lát 11-A): sáu chiêu gốc rơi từ quái Kiếm Trạch / Thiên Môn Hạ (quạt kiếm, khiên khôi lỗi, vùng khóa, cone kéo, vùng hào quang, sấm đánh đất)
  "van_kiem_quy_phong",
  "khoi_loi_ho_phap",
  "am_binh_khoa_tran",
  "xich_phong_an_toa",
  "hao_quang_chieu_the",
  "loi_kiep_giang_the",
  // Luyện Khí phong / băng tồn kho đợt 5 (#2039, D): ba chiêu tự buff (hộ thể / tăng tốc / hồi) hệ Phong + Băng
  "am_han_quyet",
  "ngu_phong_quyet",
  "phong_nguyet_quyet",
  // Băng Trúc Cơ (tồn kho đợt 4, #2039, D): hộ thể băng (self aura_water) + 2 cone tê cóng (fan_ice)
  "bang_co_ngoc_cot",
  "han_phach_chu",
  "cau_hon_toa",
  // Phong / Băng cao cảnh tồn kho đợt 6 (#2039, D): quạt ba luồng (aura_wind) / vực băng hàn ma (zone) / quạt + haste đồng đội
  "thanh_minh_phong_kinh",
  "cuu_u_han_ma_kinh",
  "cuu_thien_cuong_phong",
  // Tồn kho lấp ô hệ đợt 7 (#2039, D): nón suy yếu (punch_earth) / tia sét gắn dấu (bolt) / vực cháy AoE (zone) / hộ thể (aura)
  "kho_hon_an_than",
  "cuu_tieu_than_loi",
  "phan_thien_liet_diem",
  "huyet_son_bat_dong",
  // Tồn kho lấp ô hệ đợt 8 (#2039, D): nón suy yếu (punch_earth) / quạt lá độc (needle_wood) / luồng rút sinh khí độc (needle_wood) / tia sét gắn dấu (bolt)
  "thi_hong_chan_hon",
  "tu_truc_phi_diep",
  "kho_vinh_nhat_niem",
  "thien_loi_cuu_giang",
  // Băng + Phong CT9 lát 2 (#1054, G): zone / bolt / trap / aura (dạng mới)
  "han_thi_chuong",
  "bang_tien_vu",
  "han_tiem_phuc",
  "phong_lam_phuc",
  "cuong_phong_vu",
  "phong_huyen_hao",
  // Vô sắc tồn kho đợt 9 (#2039, D): nón oán khí độc (claw_metal) / nón quyền phong choáng (punch_earth)
  "van_hon_chu",
  "khai_thien_quyen",
  // Vô sắc GỐC tồn kho đợt 10 (#2039, D): nón hồn ma choáng (claw_metal) / vùng hư mộ suy yếu+sunder (zone) / hố hồn diệt ground (ground_earth)
  "huyen_hon_tru_mo",
  "vong_xuyen_hu_mo",
  "minh_khong_miet_hon",
];

/** Màu chữ (trùng `FX_COLOR` trong `recipes-combat.ts`; test đối chiếu). */
export const FX_DRIVER_COLORS = { hit: 0xffe9a8, crit: 0xffd34d, hurt: 0xff6b5e };

/** Mọi id công thức mà bộ bắn dùng (test đòi có trong sổ công thức thật). */
export const FX_DRIVER_RECIPES = [
  "hit-spark",
  "hit-crit",
  "hit-heavy",
  "hurt-self",
  "sword-qi",
  "sword-tip",
  "slash-edge",
  "mon-vanish",
  "boss-hit",
  "boss-vanish",
];

/**
 * Kế hoạch (ms giữa hai lần): `hitMs` đòn của mình, `otherMs` đòn của người khác, `hurtMs` mình bị đánh, `skillMs` công pháp lớn,
 * `killMs` quái gục. `combat` = nhịp người chơi thường; `burst` = "nhiều chiêu liên tục" (đòn dồn dập + công pháp liên tiếp);
 * `boss` = nhịp `burst` nhưng đánh TRÙM (`boss: true`: đòn thường -> `boss-hit`, gục -> `boss-vanish`): ca xấu nhất của hai công thức trùm
 * (cả đội dồn đòn, trùm "gục" mỗi 1,2 s: thực tế chỉ một lần mỗi trận).
 */
export const FX_PLANS = {
  combat: { hitMs: 200, otherMs: 350, hurtMs: 1200, skillMs: 1500, killMs: 3000 },
  burst: { hitMs: 100, otherMs: 160, hurtMs: 500, skillMs: 600, killMs: 1200 },
  boss: { hitMs: 100, otherMs: 160, hurtMs: 500, skillMs: 600, killMs: 1200, boss: true },
  // `castMs`: cứ chừng đó ms phát một lần dùng chiêu (xoay vòng `FX_CAST_SKILLS`); còn lại giống `burst` / `boss`
  "burst-cast": { hitMs: 100, otherMs: 160, hurtMs: 500, skillMs: 600, killMs: 1200, castMs: 300 },
  "boss-cast": {
    hitMs: 100,
    otherMs: 160,
    hurtMs: 500,
    skillMs: 600,
    killMs: 1200,
    boss: true,
    castMs: 300,
  },
};

export const FX_DRIVER_SOURCE = `(() => {
  if (window.__tgFxDriver) return;
  const PLANS = ${JSON.stringify(FX_PLANS)};
  const COLOR = ${JSON.stringify(FX_DRIVER_COLORS)};
  const CAST_SKILLS = ${JSON.stringify(FX_CAST_SKILLS)};
  const TICK_MS = 20;
  let run = null;

  // Bộ sinh số giả ngẫu nhiên (mulberry32) hạt giống cố định: mỗi lần chạy cùng một chuỗi hiệu ứng
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const center = () => {
    const v = window.__scene && window.__scene.cameras && window.__scene.cameras.main && window.__scene.cameras.main.worldView;
    return v && Number.isFinite(v.centerX) && Number.isFinite(v.centerY) ? { x: v.centerX, y: v.centerY } : { x: 400, y: 300 };
  };

  window.__tgFxDriver = {
    start(planName) {
      const fx = window.__fx;
      const plan = PLANS[planName];
      if (!plan) return { ok: false, error: "kế hoạch lạ: " + planName };
      if (!fx || typeof fx.play !== "function" || typeof fx.floatNumber !== "function" || typeof fx.stats !== "function")
        return { ok: false, error: "không có window.__fx (cần ?debug=1)" };
      if (run) return { ok: false, error: "đang chạy" };
      const scene = window.__scene;
      if (plan.castMs && !(scene && scene.room && typeof scene.room.emit === "function"))
        return { ok: false, error: "không có window.__scene.room.emit (kế hoạch cast cần chế độ mock ?duel=mock&debug=1)" };
      const rand = rng(20261112);
      const s0 = fx.stats();
      run = {
        planName, fx, plan, rand, startedAt: performance.now(),
        next: { hit: 0, other: 0, hurt: 0, skill: 0, kill: 0, cast: 0 },
        played: 0, rejected: 0, floatsPlayed: 0, floatsRejected: 0,
        castIdx: 0, casts: 0, castPlayed: 0, castRejected: 0, origPlay: null,
        peakParticles: 0, peakEmitters: 0, peakFloats: 0,
        admitted0: s0.admitted, dropped0: s0.dropped,
        timer: null,
      };
      const r = run;
      if (plan.castMs) {
        // Đếm lần FxSystem.play của công thức cast-* do CHÍNH game gọi (đường onFx thật): bằng chứng cast thật sự chạy tới hạt, không chỉ tin đã gửi.
        r.origPlay = fx.play;
        const orig = r.origPlay;
        fx.play = function (id) {
          const ok = orig.apply(this, arguments);
          if (typeof id === "string" && id.startsWith("cast-")) {
            if (ok) r.castPlayed++; else r.castRejected++;
            peaks(); // đọc đỉnh NGAY SAU mỗi lần phát của chiêu (điểm phát có trễ nên không do bước tick của bộ bắn gọi)
          }
          return ok;
        };
      }
      const peaks = () => {
        const s = fx.stats();
        if (s.liveParticles > r.peakParticles) r.peakParticles = s.liveParticles;
        if (s.liveEmitters > r.peakEmitters) r.peakEmitters = s.liveEmitters;
        if (s.floatsActive > r.peakFloats) r.peakFloats = s.floatsActive;
      };
      const play = (id, x, y, opts) => {
        const ok = fx.play(id, x, y, opts);
        if (ok) r.played++; else r.rejected++;
        peaks();
      };
      const num = (text, x, y, color, size, priority) => {
        const ok = fx.floatNumber(text, x, y, { color, size, priority });
        if (ok) r.floatsPlayed++; else r.floatsRejected++;
        peaks();
      };
      const near = (spread) => {
        const c = center();
        return { x: c.x + (rand() * 2 - 1) * spread, y: c.y + (rand() * 2 - 1) * spread };
      };
      const tick = () => {
        const now = performance.now() - r.startedAt;
        // #2619: phát cast TRƯỚC hit / other / hurt / skill để các nhịp trùng pha (t = 0, 600, 1200... khi skill bắn 5 emitter kiếm khí một lúc) không ăn kín trần 8 emitter bậc Thấp rồi đẩy cast ra ngoài.
        if (plan.castMs && now >= r.next.cast) {
          r.next.cast = now + plan.castMs;
          const c = center();
          const k = r.castIdx++;
          // hai trong ba lần là chiêu của MÌNH (ưu tiên 2: ca nặng, được vượt trần danh nghĩa), một lần của đồng đội (ưu tiên 1)
          scene.room.emit("fx", { kind: "cast", by: k % 3 === 2 ? "perf-bot" : scene.sid, skill: CAST_SKILLS[k % CAST_SKILLS.length], x: c.x, y: c.y, angle: rand() * Math.PI * 2, range: 150 });
          r.casts++;
          peaks();
        }
        if (now >= r.next.hit) {
          r.next.hit = now + plan.hitMs;
          const p = near(70); const roll = rand();
          const id = roll < 0.06 ? "hit-heavy" : roll < 0.18 ? "hit-crit" : plan.boss ? "boss-hit" : "hit-spark";
          play(id, p.x, p.y, { priority: 2 });
          const crit = id === "hit-heavy" || id === "hit-crit";
          num((crit ? "Bạo! " : "") + Math.round(20 + rand() * 180), p.x, p.y - 8, crit ? COLOR.crit : COLOR.hit, crit ? 20 : 15, 2);
        }
        if (now >= r.next.other) {
          r.next.other = now + plan.otherMs;
          const p = near(130);
          play(plan.boss ? "boss-hit" : "hit-spark", p.x, p.y, { priority: 1 });
          num(String(Math.round(10 + rand() * 90)), p.x, p.y - 8, COLOR.hit, 15, 1);
        }
        if (now >= r.next.hurt) {
          r.next.hurt = now + plan.hurtMs;
          const p = near(30);
          play("hurt-self", p.x, p.y, { priority: 2 });
          num(String(Math.round(15 + rand() * 60)), p.x, p.y - 8, COLOR.hurt, 15, 2);
        }
        if (now >= r.next.skill) {
          r.next.skill = now + plan.skillMs;
          // Kiếm khí: sword-qi rải dọc đường bay (3 điểm) + sword-tip ở mũi; kèm slash-edge và chữ lớn
          const c = center(); const angle = rand() * Math.PI * 2; const range = 180;
          for (let i = 1; i <= 3; i++) {
            const d = (range * i) / 4;
            play("sword-qi", c.x + Math.cos(angle) * d, c.y + Math.sin(angle) * d, { priority: 2, angle });
          }
          play("sword-tip", c.x + Math.cos(angle) * range, c.y + Math.sin(angle) * range, { priority: 2 });
          const q = near(60);
          play("slash-edge", q.x, q.y, { priority: 2 });
          num("Bạo! " + Math.round(150 + rand() * 250), q.x, q.y - 10, COLOR.crit, 20, 2);
        }
        if (now >= r.next.kill) {
          r.next.kill = now + plan.killMs;
          const p = near(110);
          if (plan.boss) play("boss-vanish", p.x, p.y, { priority: 2 });
          else play("mon-vanish", p.x, p.y);
        }
      };
      tick();
      r.timer = setInterval(tick, TICK_MS);
      return { ok: true };
    },
    stop() {
      const r = run;
      if (!r) return null;
      clearInterval(r.timer);
      if (r.origPlay) r.fx.play = r.origPlay;
      run = null;
      const s = r.fx.stats();
      return {
        plan: r.planName,
        durationMs: Math.round(performance.now() - r.startedAt),
        played: r.played, rejected: r.rejected,
        floatsPlayed: r.floatsPlayed, floatsRejected: r.floatsRejected,
        peakParticles: r.peakParticles, peakEmitters: r.peakEmitters, peakFloats: r.peakFloats,
        ...(r.plan.castMs ? { casts: r.casts, castPlayed: r.castPlayed, castRejected: r.castRejected } : {}),
        particleLimit: s.particleLimit,
        fxAdmitted: s.admitted - r.admitted0, fxDropped: s.dropped - r.dropped0,
      };
    },
  };
})();`;

const isCount = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;

/** Số lần phát thành công tối thiểu để tin báo cáo (5 giây ở nhịp `combat` phát vài chục lần). */
export const MIN_FX_PLAYED = 10;
/**
 * Kế hoạch `*-cast`: bằng chứng cast thật sự chạy qua đường onFx. NGƯỠNG HẠ 10 -> 5 (30/11, A): nightly runner chậm (FPS bậc Thấp 41-43 thay 50-60, p95 JS gấp đôi) chỉ phát 7 cast trong 5 s, ĐÚNG 7 ở cả lần chạy lại, bench đỏ `boss-cast-high-4x`; đường cast hỏng thì ra 0 nên 5 vẫn chống xanh giả. (1) `MIN_CASTS_EMITTED`: số tin cast đã gửi (300 ms trong 5 s ~ 17); (2) `MIN_CAST_CALLS`: số lần game thật
 * GỌI `FxSystem.play` cho công thức `cast-*` (được + bị bỏ; ~ 17 ở bậc Thấp vì mỗi chiêu một điểm); (3) `MIN_CAST_PLAYED`: trong đó ít nhất chừng này được ngân sách nhận
 * (bậc Thấp nhận 6-9 trong 17 vì trần 8 emitter, do đó KHÔNG đặt ngưỡng cao hơn: ba lần chạy thật lúc máy tải ra 6, 7, 7, 8, 9). Không phải trần hiệu năng, chỉ chống xanh giả.
 */
export const MIN_CASTS_EMITTED = 5;
export const MIN_CAST_CALLS = 5;
export const MIN_CAST_PLAYED = 3;

/**
 * Đọc báo cáo từ `JSON.stringify(window.__tgFxDriver.stop())`. Sai hình dạng / thiếu số cho `null` (perf-gate đỏ "thiếu số đo",
 * KHÔNG mặc định 0).
 * @param {unknown} raw
 * @returns {{ fxPlan: string, fxPlayed: number, fxRejected: number, floatsPlayed: number, floatsRejected: number,
 *   particlesPeak: number, emittersPeak: number, floatsPeak: number, fxAdmitted: number, fxDropped: number,
 *   castsEmitted?: number, castPlayed?: number, castRejected?: number } | null}
 */
export function parseFxDriverReport(raw) {
  let v = raw;
  if (typeof raw === "string") {
    try {
      v = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!v || typeof v !== "object") return null;
  const need = [
    "played",
    "rejected",
    "floatsPlayed",
    "floatsRejected",
    "peakParticles",
    "peakEmitters",
    "peakFloats",
    "fxAdmitted",
    "fxDropped",
  ];
  for (const k of need) if (!isCount(v[k])) return null;
  if (typeof v.plan !== "string") return null;
  // `casts` / `castPlayed` / `castRejected`: chỉ kế hoạch `*-cast` có; có mặt thì phải là số đếm (rác -> null, không mặc định 0)
  const hasCast =
    v.casts !== undefined || v.castPlayed !== undefined || v.castRejected !== undefined;
  if (hasCast)
    for (const k of ["casts", "castPlayed", "castRejected"]) if (!isCount(v[k])) return null;
  return {
    fxPlan: v.plan,
    fxPlayed: v.played,
    fxRejected: v.rejected,
    floatsPlayed: v.floatsPlayed,
    floatsRejected: v.floatsRejected,
    particlesPeak: v.peakParticles,
    emittersPeak: v.peakEmitters,
    floatsPeak: v.peakFloats,
    fxAdmitted: v.fxAdmitted,
    fxDropped: v.fxDropped,
    // chỉ kế hoạch `*-cast` có ba trường này (vắng thì KHÔNG thêm khoá: báo cáo cũ giữ nguyên hình dạng)
    ...(hasCast
      ? { castsEmitted: v.casts, castPlayed: v.castPlayed, castRejected: v.castRejected }
      : {}),
  };
}
