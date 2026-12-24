import lodash from "lodash";
import RegexTool from "../regex_tool";

describe("RegexTool.str2escaped", () => {
  test("특수문자가 글자 그대로 매치된다", () => {
    for (const ch of [".", "*", "+", "?", "^", "$", "{", "}", "(", ")", "|", "[", "]", "\\"]) {
      const s = `a${ch}b`;
      expect(new RegExp(`^${RegexTool.str2escaped(s)}$`).test(s)).toBe(true);
    }
    expect(new RegExp(RegexTool.str2escaped("a.b")).test("axb")).toBe(false);
  });
  test("lodash.escapeRegExp 와 같은 결과", () => {
    for (const s of ["", "plain", "a.b*c", "(02) 123-4567", "[x]{1,2}|^$\\"]) expect(RegexTool.str2escaped(s)).toBe(lodash.escapeRegExp(s));
  });
  test("null·undefined 는 undefined", () => {
    expect(RegexTool.str2escaped(null)).toBeUndefined();
    expect(RegexTool.str2escaped(undefined)).toBeUndefined();
  });
});
