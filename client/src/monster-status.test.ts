import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  AMP_ELEMENTS,
  MONSTER_BOX_PX,
  MONSTER_BY_ID,
  STATUS_BIT,
  markIndexOf,
  statusMask,
  type StatusId,
} from "@tien-gioi/shared";
import { ELEMENT_COLOR } from "./skill-bar";
import {
  PIP_R,
  PIP_STEP,
  PIP_STYLE,
  drawPips,
  pipOffsets,
  pipPolygon,
  pipsLabel,
  pipsOf,
  type PipGraphics,
  type PipPoint,
  type PipShape,
  monsterHeadR,
  pipRowTop,
  targetLabelRise,
  MARK_ICON_R,
  markRow,
} from "./monster-status";

describe("monster-status: pipsOf (mặt nạ -> chấm)", () => {
  it("mỗi bit một chấm, theo thứ tự bit tăng dần, đúng tên", () => {
    const pips = pipsOf(statusMask(["stun", "burn", "chill"]));
    expect(pips.map((p) => p.id)).toEqual(["burn", "chill", "stun"]);
    expect(pips.map((p) => p.name)).toEqual(["Bỏng", "Tê cóng", "Choáng"]);
    expect(pipsLabel(pips)).toBe("Bỏng, Tê cóng, Choáng");
  });

  it("đủ sáu trạng thái có hại: sáu chấm, mỗi cái có HÌNH riêng và MÀU riêng", () => {
    const pips = pipsOf(63);
    expect(pips).toHaveLength(6);
    expect(new Set(pips.map((p) => p.shape)).size).toBe(6);
    expect(new Set(pips.map((p) => p.color)).size).toBe(6);
  });

  it("bảng kiểu phủ kín STATUS_BIT: thêm trạng thái mới vào mặt nạ mà quên kiểu thì test đỏ", () => {
    for (const id of Object.keys(STATUS_BIT) as StatusId[]) expect(PIP_STYLE[id], id).toBeDefined();
    for (const id of Object.keys(PIP_STYLE)) expect(STATUS_BIT[id as StatusId], id).toBeDefined();
  });

  it("mặt nạ rỗng / rác: không chấm nào, không ném lỗi", () => {
    for (const bad of [0, -1, 1.5, NaN, Infinity, "3", null, undefined, {}, [], 128, 256])
      expect(pipsOf(bad as never), String(bad)).toEqual([]);
    // bit lạ lẫn bit thật: giữ bit thật
    expect(pipsOf(128 | 2).map((p) => p.id)).toEqual(["poison"]);
  });
});

describe("monster-status: bố cục hàng chấm", () => {
  it("cân giữa quanh 0, cách đều PIP_STEP", () => {
    expect(pipOffsets(1)).toEqual([0]);
    expect(pipOffsets(2)).toEqual([-PIP_STEP / 2, PIP_STEP / 2]);
    const six = pipOffsets(6);
    expect(six).toHaveLength(6);
    expect(six[0]).toBeCloseTo(-six[5], 9);
    for (let i = 1; i < 6; i++) expect(six[i] - six[i - 1]).toBeCloseTo(PIP_STEP, 9);
  });

  it("rỗng khi n <= 0 / không hữu hạn; tối đa 6", () => {
    for (const n of [0, -3, NaN, Infinity]) expect(pipOffsets(n)).toEqual([]);
    expect(pipOffsets(99)).toHaveLength(6);
  });

  it("hai chấm kề nhau không chồng lên nhau (khoảng cách tâm > 2 x bán kính + quầng)", () => {
    expect(PIP_STEP).toBeGreaterThan(2 * (PIP_R + 2) - 2);
  });
});

describe("monster-status: hình học", () => {
  const shapes: PipShape[] = ["triangle", "diamond", "square", "cross", "star"];
  it("mỗi hình nằm trong hộp [-r, r] quanh tâm và có số đỉnh đúng", () => {
    const want: Record<string, number> = { triangle: 3, diamond: 4, square: 4, cross: 12, star: 8 };
    for (const s of shapes) {
      const poly = pipPolygon(s, 10, 20, 4);
      expect(poly, s).toHaveLength(want[s]);
      for (const p of poly) {
        expect(Math.abs(p.x - 10)).toBeLessThanOrEqual(4 + 1e-9);
        expect(Math.abs(p.y - 20)).toBeLessThanOrEqual(4 + 1e-9);
      }
    }
    expect(pipPolygon("circle", 0, 0, 4)).toEqual([]);
  });

  it("các hình KHÁC nhau thật (không hai hình trùng đỉnh)", () => {
    const sig = shapes.map((s) => JSON.stringify(pipPolygon(s, 0, 0, 4)));
    expect(new Set(sig).size).toBe(shapes.length);
  });

  it("ngôi sao: đỉnh chẵn ở bán kính ngoài, đỉnh lẻ ở bán kính trong (nhọn thật)", () => {
    const poly = pipPolygon("star", 0, 0, 5);
    poly.forEach((p, i) => expect(Math.hypot(p.x, p.y)).toBeCloseTo(i % 2 === 0 ? 5 : 2, 9));
  });
});

class FakeG implements PipGraphics {
  calls: string[] = [];
  styles: Array<[number, number | undefined]> = [];
  polys: PipPoint[][] = [];
  circles: Array<[number, number, number]> = [];
  clear() {
    this.calls.push("clear");
    return this;
  }
  fillStyle(c: number, a?: number) {
    this.styles.push([c, a]);
    return this;
  }
  fillCircle(x: number, y: number, r: number) {
    this.circles.push([x, y, r]);
    return this;
  }
  fillPoints(p: PipPoint[]) {
    this.polys.push(p);
    return this;
  }
}

describe("monster-status: drawPips", () => {
  it("xoá trước, mỗi chấm có quầng tối rồi hình đúng màu, đúng vị trí", () => {
    const g = new FakeG();
    const n = drawPips(g, pipsOf(statusMask(["poison", "burn"])), -30);
    expect(n).toBe(2);
    expect(g.calls[0]).toBe("clear");
    // burn (tam giác) đứng trước poison (tròn) theo bit; hai quầng + một chấm tròn của poison
    const colors = g.styles.map(([c]) => c);
    expect(colors).toEqual([0x000000, PIP_STYLE.burn!.color, 0x000000, PIP_STYLE.poison!.color]);
    expect(g.polys).toHaveLength(1); // tam giác
    expect(g.circles.filter(([, , r]) => r === PIP_R + 2)).toHaveLength(2); // hai quầng
    const xs = pipOffsets(2);
    expect(g.circles[0][0]).toBe(xs[0]);
    expect(g.circles[0][1]).toBe(-30);
    const poisonCircle = g.circles[g.circles.length - 1];
    expect(poisonCircle[0]).toBe(xs[1]);
    expect(poisonCircle[2]).toBeCloseTo(PIP_R * 0.85, 9);
  });

  it("rỗng: chỉ xoá, vẽ 0", () => {
    const g = new FakeG();
    expect(drawPips(g, [], -30)).toBe(0);
    expect(g.calls).toEqual(["clear"]);
    expect(g.styles).toEqual([]);
  });
});

describe("monster-status: tên và thanh máu không đè lên đầu quái", () => {
  /** Đỉnh khung `idle-0` của mọi loài trong các gói nhiều khung, tính như cảnh: nửa chiều cao gốc trừ phần trống phía trên. */
  const dinh = new Map<string, number>();
  const packs = new URL("../public/packs/", import.meta.url);
  for (const d of fs.readdirSync(packs).filter((n) => n.startsWith("atlas-mot_"))) {
    const { frames } = JSON.parse(
      fs.readFileSync(new URL(`${d}/atlas.json`, packs), "utf8"),
    ) as { frames: Record<string, { sourceSize: { h: number }; spriteSourceSize: { y: number } }> }; // prettier-ignore
    for (const [n, f] of Object.entries(frames)) {
      const kind = /^mon-(.+)-idle-0$/.exec(n)?.[1];
      if (kind) dinh.set(kind, f.sourceSize.h / 2 - f.spriteSourceSize.y);
    }
  }

  it("loài nào cũng có đáy thanh máu (-mốc - 6) không thấp hơn đỉnh hình đo thật, và không thấp hơn chỗ cũ", () => {
    for (const [kind, [, up]] of Object.entries(MONSTER_BOX_PX)) {
      const r = MONSTER_BY_ID[kind]!.radius;
      const headR = monsterHeadR(dinh.get(kind)!, r);
      expect(headR + 6, kind).toBeGreaterThanOrEqual(up);
      expect(headR, `${kind}: không nâng thừa`).toBeLessThanOrEqual(Math.max(r, up - 2));
      expect(headR, kind).toBeGreaterThanOrEqual(r);
    }
  });

  it("ca đã thấy trong game: Trấn Uyên Giao cao hơn bán kính 32 hẳn một khúc sừng", () => {
    expect(monsterHeadR(dinh.get("tran_uyen_giao")!, 32)).toBeGreaterThan(44);
  });

  it("cảnh xếp cả tên, thanh máu, hàng chấm và nhãn mục tiêu theo mốc này, cả lúc gắn lẫn lúc bỏ hình nhiều khung", () => {
    const scene = fs.readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
    for (const noi of [
      "this.setHeadR(e, monsterHeadR(height / 2 - frame.y, MONSTER_BY_ID[kind].radius));",
      "    this.setHeadR(e);\n",
      "e.label?.setY(-(r ?? MONSTER_BY_ID[e.monKind!].radius) - 22);",
      "    e.lastBarKey = undefined;\n    e.lastFx = -1;",
      ".text(0, -(e.headR ?? def.radius) - 22, def.name",
      "const headR = e.headR ?? def.radius;",
      "        -headR - 10,\n",
      "this.syncMonsterStatus(e, m.fx, m.mark, headR,",
      ": (e.headR ?? 0) + 10;",
    ])
      expect(scene, noi).toContain(noi);
  });
});

describe("monster-status: nhãn mục tiêu không che hàng chấm (mục 26: Tự động là mặc định, quái gần nhất luôn có nhãn)", () => {
  it("pipRowTop: mép trên = tâm hàng + nửa chấm + quầng 2 px (thường 21, trùm 36)", () => {
    expect(pipRowTop(13, false)).toBe(13 + 21 + PIP_R + 2);
    expect(pipRowTop(24, true)).toBe(24 + 36 + PIP_R + 2);
  });

  it("không có chấm: nhãn ngay trên vòng đánh dấu như cũ (ringR + 6), không dịch", () => {
    for (const r of [13, 16, 24, 40]) expect(targetLabelRise(r + 12, 0)).toBe(r + 12 + 6);
  });

  it("có chấm: đáy nhãn nằm TRÊN mép trên hàng chấm (mọi bán kính quái, thường và trùm), và không nâng thừa quá 2 px", () => {
    for (const boss of [false, true]) {
      for (const r of [8, 13, 16, 20, 24, 30, 40]) {
        const ringR = r + 12;
        const top = pipRowTop(r, boss);
        const rise = targetLabelRise(ringR, top);
        expect(rise, `r=${r} boss=${boss}`).toBeGreaterThanOrEqual(top + 2);
        expect(rise, `r=${r} boss=${boss}: không nâng thừa`).toBeLessThanOrEqual(
          Math.max(ringR + 6, top + 2),
        );
      }
    }
  });

  it("có thanh máu cao hơn vòng (người chơi mặc hình ghép): nhãn cách mép trên thanh 3 px; thanh thấp hơn vòng thì không đổi", () => {
    expect(targetLabelRise(28, 0, 48)).toBe(51);
    expect(targetLabelRise(28, 0, 20)).toBe(34);
    expect(targetLabelRise(28, 60, 48)).toBe(62); // hàng chấm cao hơn nữa thì vẫn theo hàng chấm
  });

  it("trường hợp đã đo (Hôi Lang bán kính 13, 6 chấm): nhãn đáy ở 42 px, hàng chấm lên tới 40 px (trước sửa: nhãn ở 31 px che 9 px của hàng chấm)", () => {
    expect(pipRowTop(13, false)).toBe(40);
    expect(targetLabelRise(13 + 12, 40)).toBe(42);
    expect(13 + 12 + 6).toBe(31);
  });
});

describe("chấm DẤU hệ (Monster.mark, mục 51 CT2)", () => {
  it("dấu thành MỘT chấm vòng rỗng ở CUỐI hàng, màu theo hệ, tên là tên trạng thái dấu", () => {
    const pips = pipsOf(statusMask(["burn"]), markIndexOf("hoa"));
    expect(pips.map((p) => p.id)).toEqual(["burn", "mark_hoa"]);
    const mk = pips[1];
    expect(mk.shape).toBe("ring");
    expect(mk.name).toBe("Dấu Hỏa");
    expect(mk.color).toBe(Number.parseInt(ELEMENT_COLOR.hoa.slice(1), 16));
    // chỉ có dấu, không có trạng thái có hại
    expect(pipsOf(0, markIndexOf("loi")).map((p) => p.id)).toEqual(["mark_loi"]);
  });
  it("mọi hệ có dấu đều ra màu khác nhau (không trùng)", () => {
    const colors = AMP_ELEMENTS.map((el) => pipsOf(0, markIndexOf(el))[0].color);
    expect(new Set(colors).size).toBe(AMP_ELEMENTS.length);
  });
  it("dấu 0 / lạ / sai kiểu: không chấm nào; không thiếu đối số (cũ) vẫn chạy", () => {
    for (const bad of [0, 10, -1, 1.5, NaN, "2", null, undefined, {}])
      expect(pipsOf(0, bad as never), String(bad)).toEqual([]);
    expect(pipsOf(statusMask(["burn"])).map((p) => p.id)).toEqual(["burn"]);
  });
  it("vẽ chấm vòng: đĩa màu hệ rồi đĩa tối nhỏ ở giữa; đếm đúng số chấm", () => {
    const calls: string[] = [];
    const g = {
      clear: () => calls.push("clear"),
      fillStyle: (c: number) => calls.push(`style:${c}`),
      fillCircle: (_x: number, _y: number, r: number) => calls.push(`circle:${r}`),
      fillPoints: () => calls.push("poly"),
    };
    const pips = pipsOf(0, markIndexOf("kim"));
    expect(drawPips(g, pips, -30)).toBe(1);
    const joined = calls.join("|");
    expect(joined).toContain(`style:${pips[0].color}`);
    // quầng tối, đĩa màu (PIP_R), đĩa lõi tối (0,45 PIP_R): ba hình tròn và không đa giác
    expect(calls.filter((c) => c.startsWith("circle:"))).toHaveLength(3);
    expect(calls).not.toContain("poly");
  });
});

describe("hình dấu hệ ở cuối hàng chấm (TR-16)", () => {
  it("cả hàng (chấm + hình) cân giữa và không chấm nào đè lên hình", () => {
    expect(markRow(0)).toEqual({ pipDx: 0, markX: 0 });
    for (const n of [1, 2, 3, 6]) {
      const { pipDx, markX } = markRow(n);
      const xs = pipOffsets(n).map((x) => x + pipDx);
      expect(markX - MARK_ICON_R - (xs.at(-1)! + PIP_R), String(n)).toBeGreaterThanOrEqual(0);
      const trai = xs[0]! - PIP_STEP / 2;
      expect(Math.abs(trai + markX + MARK_ICON_R), String(n)).toBeLessThanOrEqual(1);
    }
  });

  it("`drawPips` dời cả hàng theo `dx`", () => {
    const xs: number[] = [];
    const g = {
      clear() {},
      fillStyle() {},
      fillCircle: (x: number) => xs.push(x),
      fillPoints() {},
    };
    drawPips(g, pipsOf(2), -30, -9);
    expect(xs.length).toBeGreaterThan(0);
    expect(xs.every((x) => x === -9)).toBe(true);
  });
});
