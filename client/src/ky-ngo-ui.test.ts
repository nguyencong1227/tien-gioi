import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { KyNgoBox, parseKyNgoOffer } from "./ky-ngo-ui";

/** DOM giả đủ dùng cho hộp. */
class Node {
  className = "";
  textContent = "";
  type = "";
  onclick?: () => void;
  kids: Node[] = [];
  parent?: Node;
  setAttribute() {}
  append(...n: Node[]) {
    for (const k of n) k.parent = this;
    this.kids.push(...n);
  }
  remove() {
    if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this);
  }
  all(cls: string): Node[] {
    return this.kids.flatMap((k) => [...(k.className === cls ? [k] : []), ...k.all(cls)]);
  }
}

const offer = {
  eventId: "e",
  title: "Kỳ ngộ",
  lines: ["a", "b"],
  choices: [{ id: "nhan", label: "Nhận" }],
};

function setup(ok = true) {
  const body = new Node();
  const sent: unknown[] = [];
  const doc = { body, createElement: () => new Node() } as unknown as Document;
  const box = new KyNgoBox((m) => (sent.push(m), ok), doc);
  return { body, sent, box };
}

describe("hộp kỳ ngộ", () => {
  it("tin sai dạng hoặc null -> null", () => {
    for (const bad of [null, 1, {}, { ...offer, choices: [] }, { ...offer, lines: "x" }])
      expect(parseKyNgoOffer(bad)).toBeNull();
    expect(parseKyNgoOffer(offer)).toEqual(offer);
  });

  it("bấm lựa chọn gửi đúng mã rồi đóng; chỉ một hộp; tin null đóng", () => {
    const s = setup();
    s.box.on(offer);
    s.box.on(offer);
    expect(s.body.all("ky-ngo-box")).toHaveLength(1);
    s.body.all("ky-ngo-choice")[0]!.onclick!();
    expect(s.sent).toEqual([{ eventId: "e", choiceId: "nhan" }]);
    expect(s.body.all("ky-ngo-box")).toHaveLength(0);
    s.box.on(offer);
    s.box.on(null);
    expect(s.body.all("ky-ngo-box")).toHaveLength(0);
  });

  it("chưa gửi được thì giữ hộp; 'Để sau' chỉ đóng, không gửi", () => {
    const s = setup(false);
    s.box.on(offer);
    s.body.all("ky-ngo-choice")[0]!.onclick!();
    expect(s.body.all("ky-ngo-box")).toHaveLength(1);
    s.body.all("ky-ngo-later")[0]!.onclick!();
    expect(s.body.all("ky-ngo-box")).toHaveLength(0);
    expect(s.sent).toHaveLength(1);
  });

  it("WorldScene: đóng hộp cũ khi vào phòng mới và nhận tin của máy chủ", () => {
    const src = fs.readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(src).toContain("reg(KY_NGO_MSG.offer, (m: unknown) => this.kyNgoBox.on(m));");
    expect(src).toContain("this.kyNgoBox.hide();");
  });
});
