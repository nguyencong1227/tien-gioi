import { readFileSync } from "node:fs";
import { ArraySchema, Encoder, MapSchema, Reflection, Schema, defineTypes } from "@colyseus/schema";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import config, { esmEntry } from "../vite.config";
import { DROPPED_METHODS, dropEncodeMethods } from "./colyseus-decode-only";
import { CAPACITOR_STUB_CODE, webNoCapacitor } from "./web-no-capacitor";

const SCHEMA = readFileSync(esmEntry("@colyseus/schema/build/esm/index.mjs"), "utf8");

/** Mọi chỗ đọc `.name` trong mã (bỏ chú thích / chuỗi), trả đối tượng đứng trước; `this` đổi thành tên lớp đang đứng. */
function reads(code: string, name: string): string[] {
  const sf = ts.createSourceFile("x.mjs", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const out: string[] = [];
  const walk = (n: ts.Node, cls: string): void => {
    if (ts.isClassDeclaration(n) && n.name) cls = n.name.text;
    if (ts.isPropertyAccessExpression(n) && n.name.text === name) {
      const o = n.expression.getText(sf);
      out.push(o === "this" ? cls : o);
    }
    ts.forEachChild(n, (c) => walk(c, cls));
  };
  walk(sf, "");
  return out;
}

describe("colyseus-decode-only: gói client chỉ giữ phần giải mã của schema", () => {
  const out = dropEncodeMethods(SCHEMA);

  it("mã còn lại không gọi tới phương thức đã gỡ, và không còn ai dựng `Encoder`", () => {
    for (const [cls, methods] of Object.entries(DROPPED_METHODS))
      for (const m of methods) {
        expect(reads(out, m), `${cls}.${m}`).not.toContain(cls);
      }
    expect(reads(SCHEMA, "debugRefIds")).toContain("Schema"); // bản gốc có, để chắc phép quét nhìn đúng chỗ
    expect(out).not.toMatch(/new Encoder\(/);
  });

  it("nối vào cấu hình dựng", () => {
    const cfg = (config as unknown as (e: object) => { plugins: { name: string }[] })({
      mode: "production",
      command: "build",
    });
    expect(cfg.plugins.map((p) => p.name)).toContain("tg-colyseus-decode-only");
  });

  it("colyseus.js chỉ dùng `Reflection.decode`", () => {
    const ser = readFileSync(
      esmEntry("colyseus.js/build/esm/serializer/SchemaSerializer.mjs"),
      "utf8",
    );
    expect(ser).toContain("Reflection.decode(");
    for (const m of Object.values(DROPPED_METHODS).flat()) expect(reads(ser, m)).toEqual([]);
  });

  it("thiếu một phương thức (nâng phiên bản) thì ném lỗi, nêu tên", () => {
    expect(() =>
      dropEncodeMethods(SCHEMA.replace("static debugChanges(", "static doiTen(")),
    ).toThrow(/Schema\.debugChanges\b/);
  });

  it("bản đã gỡ giải mã đúng state do máy chủ mã hoá: trọn gói lẫn bản vá", async () => {
    class Con extends Schema {
      declare hp: number;
    }
    defineTypes(Con, { hp: "number" });
    class State extends Schema {
      declare ten: string;
      declare quai: MapSchema<Con>;
      declare ds: ArraySchema<number>;
    }
    defineTypes(State, { ten: "string", quai: { map: Con }, ds: ["number"] });

    const url = `data:text/javascript;base64,${Buffer.from(out).toString("base64")}`;
    const cut = (await import(/* @vite-ignore */ url)) as {
      Reflection: { decode(b: Uint8Array): { state: unknown; decode(b: Uint8Array): unknown } };
    };
    const s = new State();
    s.ten = "Lạc Hà";
    s.quai = new MapSchema<Con>();
    s.ds = new ArraySchema<number>(1, 2);
    s.quai.set("a", new Con().assign({ hp: 7 }));
    const enc = new Encoder(s);
    const dec = cut.Reflection.decode(Reflection.encode(enc));
    const json = () => JSON.parse(JSON.stringify(dec.state)) as unknown;
    dec.decode(enc.encodeAll());
    expect(json()).toEqual({ ten: "Lạc Hà", quai: { a: { hp: 7 } }, ds: [1, 2] });
    enc.discardChanges();
    s.quai.get("a")!.hp = 3;
    s.quai.set("b", new Con().assign({ hp: 9 }));
    s.ds.push(5);
    dec.decode(enc.encode());
    expect(json()).toEqual({
      ten: "Lạc Hà",
      quai: { a: { hp: 3 }, b: { hp: 9 } },
      ds: [1, 2, 5],
    });
    enc.discardChanges();
    s.quai.delete("a");
    dec.decode(enc.encode());
    expect(json()).toMatchObject({ quai: { b: { hp: 9 } } });
  });
});

describe("web-no-capacitor: chỉ bản web bỏ @capacitor/app", () => {
  type Hook = (id: string) => string | null;
  const resolve = (native: boolean) => webNoCapacitor(native).resolveId as unknown as Hook;

  it("web thay bằng mô đun báo lỗi; APK giữ gói thật; gói khác không đụng", () => {
    expect(resolve(false)("@capacitor/app")).toMatch(/web-no-capacitor/);
    expect(resolve(true)("@capacitor/app")).toBeNull();
    expect(resolve(false)("@capacitor/core")).toBeNull();
    expect(CAPACITOR_STUB_CODE).toContain("--mode native");
  });

  it("nối vào cấu hình: `production` bỏ, `native` giữ", () => {
    const pick = (mode: string) => {
      const cfg = (
        config as unknown as (e: object) => { plugins: { name: string; resolveId?: Hook }[] }
      )({ mode, command: "build" });
      return cfg.plugins.find((p) => p.name === "tg-web-no-capacitor")!.resolveId!(
        "@capacitor/app",
      );
    };
    expect(pick("production")).not.toBeNull();
    expect(pick("native")).toBeNull();
  });
});
