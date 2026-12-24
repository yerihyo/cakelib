import EmailTool from "../email_tool";
import RegexTool from "../../regex/regex_tool";

describe("RegexTool.string2is_email — 느슨한 기준", () => {
  test.each(["a@b.com", "first.last+tag@example.co.kr", "홍길동@회사.한국", "a@b..com"])("받는다: %s", (x) => {
    expect(RegexTool.string2is_email(x)).toBe(true);
  });
  test.each([["@ 없음", "abc.com"], ["domain 점 없음", "a@b"], ["local 없음", "@b.co"], ["끝자리 1자", "a@b.c"], ["공백", "a b@c.d"], ["앞 공백(trim 안 함)", " a@b.com"], ["@ 두 개", "a@b@c.d"], ["빈 값", ""], ["undefined", undefined], ["null", null], ["객체", { $ne: "" }], ["숫자", 1]])(
    "거절: %s", (_, x) => {
      expect(RegexTool.string2is_email(x)).toBe(false);
    });
});

describe("EmailTool", () => {
  test("email2norm — trim·소문자, 비면 undefined", () => {
    expect(EmailTool.email2norm(" A@B.Com ")).toBe("a@b.com");
    expect(EmailTool.email2norm("not-an-email")).toBe("not-an-email");
    for (const x of ["", "   ", null, undefined, { $ne: "" }, 1]) expect(EmailTool.email2norm(x)).toBeUndefined();
  });
  test("email2parsed — 정규화 + 모양", () => {
    expect(EmailTool.email2parsed(" A@B.Com ")).toBe("a@b.com");
    for (const x of ["a@b", "a b@c.d", "@b.c", "", "  ", null, undefined, { $ne: "" }]) expect(EmailTool.email2parsed(x)).toBeUndefined();
  });
  test("email2is_valid", () => {
    expect(EmailTool.email2is_valid(" X@Y.kr ")).toBe(true);
    expect(EmailTool.email2is_valid("x@y")).toBe(false);
    expect(EmailTool.email2is_valid(undefined)).toBe(false);
  });
});
