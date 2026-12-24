import { nanoid } from "nanoid";
import NanoidTool from "../nanoid_tool";

describe("NanoidTool.x2is_key / x2key_orundef", () => {
  test("nanoid() 결과는 key", () => {
    for (let i = 0; i < 50; i++) {
      const k = nanoid();
      expect(NanoidTool.x2is_key(k)).toBe(true);
      expect(NanoidTool.x2key_orundef(k)).toBe(k);
    }
  });

  test("길이·글자가 다르면 거부", () => {
    const k = "A".repeat(21);
    expect(NanoidTool.x2is_key(k)).toBe(true);
    expect(NanoidTool.x2is_key("A".repeat(20))).toBe(false);
    expect(NanoidTool.x2is_key("A".repeat(22))).toBe(false);
    expect(NanoidTool.x2is_key("A".repeat(20) + "+")).toBe(false);
    expect(NanoidTool.x2is_key("A".repeat(20) + "/")).toBe(false);
    expect(NanoidTool.x2is_key("A".repeat(20) + " ")).toBe(false);
    expect(NanoidTool.x2is_key(` ${k}`)).toBe(false);
    expect(NanoidTool.x2is_key(`${k}\n`)).toBe(false);
  });

  test("문자열이 아니면 거부 — 질의 객체가 뚫지 못한다", () => {
    for (const x of [null, undefined, 123, {}, { $ne: "" }, ["A".repeat(21)]]) {
      expect(NanoidTool.x2is_key(x)).toBe(false);
      expect(NanoidTool.x2key_orundef(x)).toBeUndefined();
    }
  });

  test("PATTERN_SOURCE 로 조립한 패턴은 PATTERN_KEY 와 같다", () => {
    expect(new RegExp(`^${NanoidTool.PATTERN_SOURCE}$`).source).toBe(NanoidTool.PATTERN_KEY.source);
  });
});
