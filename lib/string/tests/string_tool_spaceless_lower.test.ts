import StringTool from "../string_tool";

describe("StringTool.str2spaceless_lower", () => {
  test("모든 공백을 빼고 소문자로", () => {
    expect(StringTool.str2spaceless_lower(" OO 농원 ")).toBe("oo농원");
    expect(StringTool.str2spaceless_lower("A\tB\nC")).toBe("abc");
    expect(StringTool.str2spaceless_lower("   ")).toBe("");
  });

  test("null/undefined 는 undefined 그대로 — 빈 문자열로 바꿀지는 부르는 쪽", () => {
    expect(StringTool.str2spaceless_lower(undefined)).toBeUndefined();
    expect(StringTool.str2spaceless_lower(null)).toBeUndefined();
  });
});
