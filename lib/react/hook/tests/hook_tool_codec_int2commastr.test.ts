import HookTool from "../hook_tool";

describe("HookTool.codec_int2commastr", () => {
  const codec = HookTool.codec_int2commastr();

  test("천 단위 쉼표로 보여 준다", () => {
    expect(codec.decode(500000)).toBe("500,000");
    expect(codec.decode(1234567)).toBe("1,234,567");
    expect(codec.decode(999)).toBe("999");
    expect(codec.decode(0)).toBe("0");
  });

  test("값이 없으면 빈 칸 — 0 으로 채우지 않는다", () => {
    expect(codec.decode(undefined)).toBe("");
    expect(codec.decode(null)).toBe("");
  });

  test("입력의 쉼표·«원»·공백을 버리고 정수로", () => {
    expect(codec.encode("500,000", undefined)).toBe(500000);
    expect(codec.encode("5,0000", undefined)).toBe(50000);   // 쓰는 도중 쉼표 위치가 어긋나도
    expect(codec.encode(" 300,000원", undefined)).toBe(300000);
  });

  test("빈 칸은 undefined — «0원» 과 구분", () => {
    expect(codec.encode("", 500000)).toBeUndefined();
    expect(codec.encode(",", 500000)).toBeUndefined();
    expect(codec.encode("0", undefined)).toBe(0);
  });

  test("같은 수면 이전 값을 그대로", () => {
    expect(codec.encode("500,000", 500000)).toBe(500000);
  });
});
