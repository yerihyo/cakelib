import SpanTool from "../span_tool";

describe("SpanTool.spans2is_overlapping_numeric", () => {
  test("[a0,a1) 와 [b0,b1) — 끝이 맞닿으면 안 겹친다", () => {
    expect(SpanTool.spans2is_overlapping_numeric([20261223, 20261226], [20261226, 20261227])).toBe(false);
    expect(SpanTool.spans2is_overlapping_numeric([20261223, 20261226], [20261225, 20261227])).toBe(true);
  });

  test("null 경계는 무한", () => {
    expect(SpanTool.spans2is_overlapping_numeric([null, 20261224], [20261223, 20261224])).toBe(true);
    expect(SpanTool.spans2is_overlapping_numeric([20270101, null], [20261223, 20261226])).toBe(false);
    expect(SpanTool.spans2is_overlapping_numeric([null, null], [1, 2])).toBe(true);
    expect(SpanTool.spans2is_overlapping_numeric(undefined, [1, 2])).toBe(true);
  });

  test("빈 구간·뒤집힌 구간은 어떤 구간과도 안 겹친다", () => {
    expect(SpanTool.spans2is_overlapping_numeric([5, 5], [3, 8])).toBe(false);
    expect(SpanTool.spans2is_overlapping_numeric([7, 4], [3, 8])).toBe(false);
  });
});
