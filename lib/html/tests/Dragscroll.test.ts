import { Dragscroll } from "../Dragscroll";

describe("Dragscroll — 끌기 시작·끝 판정 (2026-10-15 PR #6241 리뷰)", () => {
  it("⚠️ 왼쪽 버튼이 떨어졌으면(buttons 비트 1 꺼짐) 끌기를 끝낸다 — 판 밖에서 놓은 경우", () => {
    expect(Dragscroll.buttons2is_primary_down(0)).toBe(false); // 아무 버튼도 안 눌림
    expect(Dragscroll.buttons2is_primary_down(2)).toBe(false); // 오른쪽만
    expect(Dragscroll.buttons2is_primary_down(1)).toBe(true);
    expect(Dragscroll.buttons2is_primary_down(3)).toBe(true); // 왼쪽+오른쪽
  });

  it("스크롤 상자 자신의 스크롤바(content 영역 밖)를 누르면 끌기를 시작하지 않는다", () => {
    const client = { width: 800, height: 600 };
    expect(Dragscroll.offset2is_on_scrollbar({ x: 400, y: 300 }, client)).toBe(false); // 빈 배경
    expect(Dragscroll.offset2is_on_scrollbar({ x: 400, y: 600 }, client)).toBe(true); // 아래 가로 스크롤바
    expect(Dragscroll.offset2is_on_scrollbar({ x: 805, y: 100 }, client)).toBe(true); // 오른쪽 세로 스크롤바
  });
});
