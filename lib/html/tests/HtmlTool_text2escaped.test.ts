import HtmlTool from "../HtmlTool";

describe("HtmlTool.text2escaped", () => {
  test("& < > \" ' 다섯 글자를 escape", () => {
    expect(HtmlTool.text2escaped(`<a href="x">'&`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
  });

  test("& 를 두 번 escape 하지 않는다 (한 번에 치환)", () => {
    expect(HtmlTool.text2escaped("&lt;")).toBe("&amp;lt;");
  });

  test("null/undefined 는 빈 문자열 — 템플릿 보간에 «undefined» 가 찍히지 않게", () => {
    expect(HtmlTool.text2escaped(undefined)).toBe("");
    expect(HtmlTool.text2escaped(null)).toBe("");
  });
});
