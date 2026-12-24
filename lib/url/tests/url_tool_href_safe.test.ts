import UrlTool from "../url_tool";

describe("UrlTool.url2href_safe — 사람이 적은 주소를 링크로 그려도 되나 (2026-12-24)", () => {
  test.each([
    ["https://a.com/x", "https://a.com/x"],
    ["  http://a.com  ", "http://a.com"],
    ["mailto:a@b.com", "mailto:a@b.com"],
    ["tel:+82101234", "tel:+82101234"],
    ["/h/b/napoleon/products?x=1", "/h/b/napoleon/products?x=1"],
  ])("통과: %s", (input, expected) => {
    expect(UrlTool.url2href_safe(input)).toBe(expected);
  });
  test.each([
    "javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "java\tscript:alert(1)",
    "data:text/html,<script>alert(1)</script>", "vbscript:x", "//evil.com", "/\\evil.com", "/\n/evil.com",
    "evil.com", "", undefined, null, 1, { href: "https://a.com" },
  ])("거부: %p", (input) => {
    expect(UrlTool.url2href_safe(input)).toBeUndefined();
  });
});
