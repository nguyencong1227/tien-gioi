import { describe, it, expect } from "vitest";
import {
  TOWER_ELEMENTS,
  TOWER_DAILY_FLOORS,
  TOWER_FLOORS,
  TOWER_FLOORS_PER_RUN,
  TOWER_FLOOR_NAMES,
  TOWER_MAX_MONSTERS,
  TOWER_NAME_MAX,
  TOWER_PARTY_MAX,
  TOWER_ROLES,
  type TowerStateMsg,
} from "@tien-gioi/shared";
import {
  MOCK_TOWER_SAMPLES,
  TOWER_DEADLINE_MAX_MS,
  TOWER_ELEMENT_NAMES,
  TOWER_LEAVE_CONFIRM_TEXT,
  TOWER_LEAVE_LABEL,
  TOWER_MEMBER_NAME_MAX,
  TOWER_NEXT_LABEL,
  isMockTowerEnabled,
  readTowerState,
  towerExtraLines,
  towerFallenDeathText,
  towerFallenToastText,
  towerHudView,
  towerPhaseInfo,
} from "./tower";

/** Một tin hợp lệ giữa trận: tầng 7, hạ 3 trên 5 tinh anh. */
function msg(over: Partial<TowerStateMsg> = {}): TowerStateMsg {
  return {
    floor: 7,
    name: "Thạch Lâm Thâm Xứ",
    element: "kim",
    kind: "tinh_anh",
    phase: "fighting",
    goalRole: "tinh_anh",
    goalLeft: 3,
    goalTotal: 5,
    deadlineInMs: 200_000,
    runFloors: 3,
    best: 12,
    rewarded: false,
    rewardsLeft: 7,
    canNext: false,
    members: [
      { name: "Lâm", alive: true },
      { name: "Phong", alive: false },
    ],
    ...over,
  };
}

describe("readTowerState (bộ đọc không tin)", () => {
  it("tin hợp lệ đi qua nguyên vẹn (không thêm, không mất trường)", () => {
    expect(readTowerState(msg())).toEqual(msg());
  });

  it("không phải object / mảng / null / nguyên thuỷ -> undefined", () => {
    for (const bad of [undefined, null, 0, "x", true, [], [msg()], () => msg()])
      expect(readTowerState(bad)).toBeUndefined();
  });

  it("số tầng sai (thiếu, 0, 41, lẻ, NaN, chuỗi) bỏ cả tin", () => {
    for (const floor of [undefined, 0, TOWER_FLOORS + 1, 1.5, Number.NaN, "7", -1, null])
      expect(readTowerState({ ...msg(), floor })).toBeUndefined();
    const { floor: _floor, ...noFloor } = msg();
    void _floor;
    expect(readTowerState(noFloor)).toBeUndefined();
  });

  it("hệ / loại / mục tiêu / pha ngoài danh sách bỏ cả tin, kể cả khoá thừa kế như constructor", () => {
    for (const k of ["element", "kind", "goalRole", "phase"] as const) {
      for (const v of ["", "xxx", "constructor", "__proto__", "toString", 3, null, undefined])
        expect(readTowerState({ ...msg(), [k]: v })).toBeUndefined();
    }
    // mọi giá trị hợp lệ của từng danh sách đều đọc được
    for (const element of TOWER_ELEMENTS)
      expect(readTowerState(msg({ element }))?.element).toBe(element);
    for (const kind of TOWER_ROLES) {
      expect(readTowerState(msg({ kind }))?.kind).toBe(kind);
      expect(readTowerState(msg({ goalRole: kind }))?.goalRole).toBe(kind);
    }
    for (const phase of ["fighting", "cleared", "failed"] as const)
      expect(readTowerState(msg({ phase }))?.phase).toBe(phase);
  });

  it("trường số thiếu / không hữu hạn / sai kiểu bỏ cả tin", () => {
    for (const k of [
      "goalLeft",
      "goalTotal",
      "deadlineInMs",
      "runFloors",
      "best",
      "rewardsLeft",
    ] as const) {
      for (const v of [undefined, null, "3", Number.NaN, Infinity, -Infinity, {}])
        expect(readTowerState({ ...msg(), [k]: v })).toBeUndefined();
    }
  });

  it("trường số bị kẹp về khoảng hợp lệ và làm tròn xuống", () => {
    const r = readTowerState({
      ...msg(),
      goalTotal: 999,
      goalLeft: 999,
      deadlineInMs: 9e9,
      runFloors: 99,
      best: 99,
      rewardsLeft: 99,
    });
    expect(r?.goalTotal).toBe(TOWER_MAX_MONSTERS);
    expect(r?.goalLeft).toBe(TOWER_MAX_MONSTERS);
    expect(r?.deadlineInMs).toBe(TOWER_DEADLINE_MAX_MS);
    expect(r?.runFloors).toBe(TOWER_FLOORS_PER_RUN);
    expect(r?.best).toBe(TOWER_FLOORS);
    expect(r?.rewardsLeft).toBe(TOWER_DAILY_FLOORS);
    const low = readTowerState({
      ...msg(),
      goalLeft: -4,
      goalTotal: -1,
      deadlineInMs: -50,
      runFloors: -2,
      best: -3,
      rewardsLeft: -1,
    });
    expect(low).toMatchObject({
      goalLeft: 0,
      goalTotal: 0,
      deadlineInMs: 0,
      runFloors: 0,
      best: 0,
      rewardsLeft: 0,
    });
    const frac = readTowerState({ ...msg(), goalLeft: 2.9, goalTotal: 5.9, deadlineInMs: 1234.9 });
    expect(frac).toMatchObject({ goalLeft: 2, goalTotal: 5, deadlineInMs: 1234 });
  });

  it("còn lại không bao giờ vượt tổng", () => {
    expect(readTowerState({ ...msg(), goalLeft: 9, goalTotal: 4 })).toMatchObject({
      goalLeft: 4,
      goalTotal: 4,
    });
  });

  it("tên tầng: cắt gọn theo TOWER_NAME_MAX; thiếu / rỗng / sai kiểu thì lấy bảng của build", () => {
    const long = "A".repeat(TOWER_NAME_MAX + 20);
    expect(readTowerState({ ...msg(), name: `  ${long}  ` })?.name).toBe(
      "A".repeat(TOWER_NAME_MAX),
    );
    for (const name of [undefined, "", "   ", 5, null, {}])
      expect(readTowerState({ ...msg({ floor: 9 }), name })?.name).toBe(TOWER_FLOOR_NAMES[8]);
  });

  it("cờ rewarded / canNext chỉ đúng khi đúng là true", () => {
    for (const v of ["true", 1, "yes", {}, [], null, undefined, 0])
      expect(readTowerState({ ...msg(), rewarded: v, canNext: v })).toMatchObject({
        rewarded: false,
        canNext: false,
      });
    expect(readTowerState(msg({ rewarded: true, canNext: true }))).toMatchObject({
      rewarded: true,
      canNext: true,
    });
  });

  it("danh sách đội: bỏ mục hỏng, cắt tên, tối đa TOWER_PARTY_MAX, không phải mảng thì rỗng", () => {
    const longName = "N".repeat(TOWER_MEMBER_NAME_MAX + 9);
    const r = readTowerState({
      ...msg(),
      members: [
        { name: "A", alive: true },
        null,
        "x",
        { name: "", alive: true },
        { name: 5, alive: true },
        { name: "B", alive: "true" },
        { alive: true },
        { name: longName, alive: true },
        { name: "C", alive: true },
        { name: "D", alive: true },
        { name: "E", alive: true },
      ],
    });
    expect(r?.members).toEqual([
      { name: "A", alive: true },
      { name: "B", alive: false },
      { name: "N".repeat(TOWER_MEMBER_NAME_MAX), alive: true },
      { name: "C", alive: true },
    ]);
    expect(r?.members.length).toBeLessThanOrEqual(TOWER_PARTY_MAX);
    for (const members of [undefined, null, "A", 3, {}, { length: 2, 0: { name: "A" } }])
      expect(readTowerState({ ...msg(), members })?.members).toEqual([]);
  });

  it("mảng mang thuộc tính riêng cũng không phải tin hợp lệ (cả mục đội viên)", () => {
    expect(readTowerState(Object.assign([], msg()))).toBeUndefined();
    const r = readTowerState({
      ...msg(),
      members: [Object.assign([], { name: "Ẩn", alive: true }), { name: "A", alive: true }],
    });
    expect(r?.members).toEqual([{ name: "A", alive: true }]);
  });

  it("thuộc tính thừa kế không được coi là trường của tin (object kế thừa)", () => {
    const proto = msg();
    const child = Object.create(proto) as Record<string, unknown>;
    expect(readTowerState(child)).toBeUndefined();
  });

  it("không giữ trường lạ máy chủ gửi thêm", () => {
    const r = readTowerState({ ...msg(), evil: "<img src=x onerror=alert(1)>", extra: 1 });
    expect(r).toEqual(msg());
    expect(Object.keys(r ?? {})).not.toContain("evil");
  });
});

describe("towerPhaseInfo", () => {
  it("mỗi pha một nhãn + tông riêng", () => {
    expect(towerPhaseInfo("fighting")).toEqual({ label: "Đang chiến đấu", tone: "warn" });
    expect(towerPhaseInfo("cleared").tone).toBe("good");
    expect(towerPhaseInfo("failed").tone).toBe("bad");
    const labels = new Set(
      ["fighting", "cleared", "failed"].map((p) => towerPhaseInfo(p as never).label),
    );
    expect(labels.size).toBe(3);
  });
});

describe("towerHudView", () => {
  it("giữa trận: tiêu đề, tên + hệ, mục tiêu còn / tổng, tiến độ, đồng hồ, lần mở, kỷ lục", () => {
    const v = towerHudView(msg());
    expect(v.title).toBe(`Tầng 7 / ${TOWER_FLOORS}`);
    expect(v.subtitle).toBe("Thạch Lâm Thâm Xứ · Hệ Kim");
    expect(v.goalText).toBe("Hạ Tinh anh: còn 3 / 5");
    expect(v.goalPct).toBe(40);
    expect(v.deadlineMs).toBe(200_000);
    expect(v.timerText).toBe("03:20");
    expect(v.runText).toBe(`Lần mở này: 3 / ${TOWER_FLOORS_PER_RUN} tầng`);
    expect(v.bestText).toBe("Kỷ lục: tầng 12");
    expect(v.rewardText).toBe(`Hôm nay còn 7 / ${TOWER_DAILY_FLOORS} tầng có thưởng.`);
    expect(v.showNext).toBe(false);
    expect(v.showLeave).toBe(true);
    expect(v.phase.tone).toBe("warn");
  });

  it("tên vai trong mục tiêu theo goalRole (lâu la / tinh anh / trùm đoạn)", () => {
    expect(towerHudView(msg({ goalRole: "lau_la" })).goalText).toBe("Hạ Lâu la: còn 3 / 5");
    expect(towerHudView(msg({ goalRole: "trum", goalLeft: 1, goalTotal: 1 })).goalText).toBe(
      "Hạ Trùm đoạn: còn 1 / 1",
    );
  });

  it("tên hệ tiếng Việt đúng từng hệ", () => {
    expect(TOWER_ELEMENT_NAMES).toEqual({
      kim: "Kim",
      moc: "Mộc",
      thuy: "Thủy",
      hoa: "Hỏa",
      tho: "Thổ",
    });
  });

  it("tên hệ đủ cho mọi hệ", () => {
    for (const element of TOWER_ELEMENTS) {
      expect(TOWER_ELEMENT_NAMES[element]).toBeTruthy();
      expect(towerHudView(msg({ element })).subtitle).toContain(
        `Hệ ${TOWER_ELEMENT_NAMES[element]}`,
      );
    }
  });

  it("tiến độ: chưa hạ con nào 0 %, hạ hết 100 %, tổng 0 không chia cho 0", () => {
    expect(towerHudView(msg({ goalLeft: 5, goalTotal: 5 })).goalPct).toBe(0);
    expect(towerHudView(msg({ goalLeft: 0, goalTotal: 5 })).goalPct).toBe(100);
    expect(towerHudView(msg({ goalLeft: 1, goalTotal: 3 })).goalPct).toBe(67);
    expect(towerHudView(msg({ goalLeft: 0, goalTotal: 0 })).goalPct).toBe(0);
    expect(towerHudView(msg({ goalLeft: 0, goalTotal: 0, phase: "cleared" })).goalPct).toBe(100);
  });

  it("pha cleared luôn đầy thanh, kể cả khi goalLeft còn lệch; tiến độ luôn trong 0..100", () => {
    const v = towerHudView(msg({ phase: "cleared", goalLeft: 2, goalTotal: 5 }));
    expect(v.goalPct).toBe(100);
    expect(v.goalText).toBe("Đã hạ đủ mục tiêu");
    // bản dựng tay lệch (goalLeft âm) vẫn không vượt 100 %; goalLeft > tổng không âm
    expect(towerHudView(msg({ goalLeft: -3, goalTotal: 5 })).goalPct).toBe(100);
    expect(towerHudView(msg({ goalLeft: 9, goalTotal: 5 })).goalPct).toBe(0);
  });

  it("qua tầng: báo đã hạ đủ, thanh đầy; nút Lên tầng kế chỉ khi máy chủ cho (canNext)", () => {
    const base = msg({ phase: "cleared", goalLeft: 0, canNext: true });
    const v = towerHudView(base);
    expect(v.goalText).toBe("Đã hạ đủ mục tiêu");
    expect(v.goalPct).toBe(100);
    expect(v.phase.tone).toBe("good");
    expect(v.showNext).toBe(true);
    expect(v.showLeave).toBe(true);
    expect(towerHudView({ ...base, canNext: false }).showNext).toBe(false);
  });

  it("canNext mà không phải pha cleared thì KHÔNG hiện nút (không tin cờ lệch pha)", () => {
    expect(towerHudView(msg({ phase: "fighting", canNext: true })).showNext).toBe(false);
    expect(towerHudView(msg({ phase: "failed", canNext: true })).showNext).toBe(false);
  });

  it("thua: ẩn nút Rời (sắp bị đưa ra), tông đỏ", () => {
    const v = towerHudView(msg({ phase: "failed" }));
    expect(v.showLeave).toBe(false);
    expect(v.phase.tone).toBe("bad");
  });

  it("dòng thưởng theo pha: đang đánh / thua nêu số tầng còn tính thưởng hôm nay", () => {
    for (const phase of ["fighting", "failed"] as const) {
      expect(towerHudView(msg({ phase, rewardsLeft: 7 })).rewardText).toBe(
        `Hôm nay còn 7 / ${TOWER_DAILY_FLOORS} tầng có thưởng.`,
      );
      expect(towerHudView(msg({ phase, rewardsLeft: 0 })).rewardText).toBe(
        `Hôm nay còn 0 / ${TOWER_DAILY_FLOORS} tầng có thưởng.`,
      );
      // cờ rewarded ở pha khác `cleared` không đổi chữ
      expect(towerHudView(msg({ phase, rewarded: true, rewardsLeft: 7 })).rewardText).toContain(
        "còn 7",
      );
    }
  });

  it("qua tầng: đã nhận thưởng nêu số còn lại; không thưởng thì nói ĐÚNG lý do (hết lượt ngày khác chưa mở tầng / chưa ra đòn)", () => {
    expect(towerHudView(msg({ phase: "cleared", rewarded: true, rewardsLeft: 6 })).rewardText).toBe(
      `Đã nhận thưởng · hôm nay còn 6 / ${TOWER_DAILY_FLOORS}.`,
    );
    const noLeft = towerHudView(
      msg({ phase: "cleared", rewarded: false, rewardsLeft: 0 }),
    ).rewardText;
    expect(noLeft).toBe(`Hôm nay đã đủ ${TOWER_DAILY_FLOORS} tầng tính thưởng.`);
    const other = towerHudView(
      msg({ phase: "cleared", rewarded: false, rewardsLeft: 4 }),
    ).rewardText;
    expect(other).toBe("Không có thưởng: chưa mở tới tầng này hoặc chưa ra đòn.");
    expect(other).not.toContain("hôm nay"); // còn lượt ngày: KHÔNG đổ cho "hết lượt"
    expect(noLeft).not.toContain("chưa ra đòn"); // hết lượt: KHÔNG đổ cho "chưa ra đòn"
  });

  it("mẫu ?tower=mock: lượt ngày khớp (đang đánh còn 7, vừa nhận thưởng còn 6)", () => {
    expect(towerHudView(MOCK_TOWER_SAMPLES.fighting()).rewardText).toContain("còn 7");
    expect(towerHudView(MOCK_TOWER_SAMPLES.cleared()).rewardText).toContain("còn 6");
  });

  it("chưa thắng tầng nào (best = 0) thì không hiện kỷ lục", () => {
    expect(towerHudView(msg({ best: 0 })).bestText).toBe("");
  });

  it("đội: còn đứng hiện ●, đã gục hiện ✕ (Đã gục)", () => {
    expect(towerHudView(msg()).members).toEqual([
      { name: "Lâm", alive: true, text: "● Lâm" },
      { name: "Phong", alive: false, text: "✕ Phong (Đã gục)" },
    ]);
  });

  it("đồng hồ MM:SS an toàn với hạn 0", () => {
    expect(towerHudView(msg({ deadlineInMs: 0 })).timerText).toBe("00:00");
    expect(towerHudView(msg({ deadlineInMs: 65_000 })).timerText).toBe("01:05");
  });

  it("đọc rồi dựng: tin máy chủ lạ vẫn ra một HUD hợp lý", () => {
    const r = readTowerState({ ...msg(), goalLeft: 99, deadlineInMs: -1, best: 1e9 });
    expect(r).toBeDefined();
    const v = towerHudView(r!);
    expect(v.goalText).toBe("Hạ Tinh anh: còn 5 / 5");
    expect(v.timerText).toBe("00:00");
    expect(v.bestText).toBe(`Kỷ lục: tầng ${TOWER_FLOORS}`);
  });
});

describe("towerExtraLines", () => {
  it("giữa trận: lần mở + kỷ lục + lượt thưởng còn lại của ngày; bỏ dòng rỗng (chưa có kỷ lục)", () => {
    const reward = `Hôm nay còn 7 / ${TOWER_DAILY_FLOORS} tầng có thưởng.`;
    expect(towerExtraLines(towerHudView(msg()))).toEqual([
      `Lần mở này: 3 / ${TOWER_FLOORS_PER_RUN} tầng`,
      "Kỷ lục: tầng 12",
      reward,
    ]);
    expect(towerExtraLines(towerHudView(msg({ best: 0 })))).toEqual([
      `Lần mở này: 3 / ${TOWER_FLOORS_PER_RUN} tầng`,
      reward,
    ]);
  });

  it("qua tầng: thêm dòng thưởng ở CUỐI", () => {
    const lines = towerExtraLines(towerHudView(msg({ phase: "cleared", rewarded: true })));
    expect(lines).toHaveLength(3);
    expect(lines[2]).toMatch(/Đã nhận/);
  });
});

describe("chữ riêng của tháp", () => {
  it("nhãn nút và câu xác nhận nhắc Vô Nhai Uyên / Tháp, không nhắc bí cảnh", () => {
    expect(TOWER_LEAVE_LABEL).toBe("Rời Tháp");
    expect(TOWER_NEXT_LABEL).toBe("Lên tầng kế");
    expect(TOWER_LEAVE_CONFIRM_TEXT).toMatch(/Vô Nhai Uyên/);
    for (const t of [TOWER_LEAVE_LABEL, TOWER_LEAVE_CONFIRM_TEXT])
      expect(t.toLowerCase()).not.toContain("bí cảnh");
  });

  it("gục trong tháp: đếm giây, trần thưởng NGÀY là TOWER_DAILY_FLOORS (không phải 3 lượt bí cảnh), không nhắc Hoàng Tuyền / mất lượt", () => {
    expect(towerFallenDeathText(2.2, 7)).toBe(
      `Ngươi đã gục! Bị đưa ra khỏi Vô Nhai Uyên sau 3s. Còn 7/${TOWER_DAILY_FLOORS} tầng có thưởng hôm nay.`,
    );
    expect(towerFallenDeathText(-4)).toBe("Ngươi đã gục! Bị đưa ra khỏi Vô Nhai Uyên sau 0s.");
    expect(towerFallenDeathText(1, 99)).toContain(`${TOWER_DAILY_FLOORS}/${TOWER_DAILY_FLOORS}`);
    expect(towerFallenDeathText(1, -5)).toContain(`0/${TOWER_DAILY_FLOORS}`);
    expect(towerFallenToastText(4)).toBe(
      `Ngươi đã bị đưa ra khỏi Vô Nhai Uyên. Hôm nay còn 4/${TOWER_DAILY_FLOORS} tầng có thưởng.`,
    );
    expect(towerFallenToastText()).toBe("Ngươi đã bị đưa ra khỏi Vô Nhai Uyên.");
    for (const t of [towerFallenDeathText(3, 2), towerFallenToastText(2)]) {
      expect(t).not.toMatch(/Hoàng Tuyền|mất một lượt/);
    }
  });
});

describe("?tower=mock", () => {
  it("chỉ bật khi tower=mock VÀ (DEV hoặc ?debug)", () => {
    expect(isMockTowerEnabled("?tower=mock", true)).toBe(true);
    expect(isMockTowerEnabled("?tower=mock&debug=1", false)).toBe(true);
    expect(isMockTowerEnabled("?tower=mock", false)).toBe(false);
    expect(isMockTowerEnabled("?tower=fallen", true)).toBe(false);
    expect(isMockTowerEnabled("", true)).toBe(false);
    expect(isMockTowerEnabled("?dungeon=mock", true)).toBe(false);
  });

  it("tin mẫu đi qua bộ đọc nguyên vẹn (cùng kiểu máy chủ gửi) và mỗi mẫu một pha", () => {
    for (const name of ["fighting", "cleared", "failed"] as const) {
      const sample = MOCK_TOWER_SAMPLES[name]();
      expect(readTowerState(sample)).toEqual(sample);
    }
    expect(MOCK_TOWER_SAMPLES.fighting().phase).toBe("fighting");
    expect(MOCK_TOWER_SAMPLES.cleared()).toMatchObject({
      phase: "cleared",
      canNext: true,
      goalLeft: 0,
    });
    expect(MOCK_TOWER_SAMPLES.failed().phase).toBe("failed");
    // dựng mới mỗi lần: sửa bản này không dính bản kia
    const a = MOCK_TOWER_SAMPLES.fighting();
    a.members.push({ name: "X", alive: true });
    expect(MOCK_TOWER_SAMPLES.fighting().members).toHaveLength(3);
  });
});
