import { RefObject, useEffect } from "react";

/**
 * 배경을 마우스로 잡고 끌어 가로로 넘기기 — Trello 보드와 같은 동작 (n2414 Athena 주문목록 날짜 칸에서 시작,
 * 2026-12-20 n2696 공용으로 옮김 — 가로 줄 부품 [[Hscroll]] 이 쓴다. 붙이는 곳은 필요할 때마다).
 *
 * - **마우스만**: 터치·펜은 브라우저 기본 스크롤(손가락으로 밀기)이 이미 된다. 섞으면 오히려 끊긴다
 * - **배경에서만 시작**: 카드·버튼·링크·입력 위에서는 지금처럼 클릭·글자 선택이 된다 (주문 key·이름을 끌어 복사하는 동작 보존)
 * - THRESHOLD_PX 이상 움직여야 끌기로 본다 — 그 전엔 평범한 클릭. 끌고 놓았을 때 뒤따르는 click 은 막는다
 */
export class Dragscroll {
  static THRESHOLD_PX = 5;

  /** 끌기를 시작하지 않는 곳 — 카드(MUI Paper)·조작 요소·메뉴 */
  static SELECTOR_NONSTARTABLE =
    '.MuiPaper-root, button, a, input, textarea, select, label, [role="button"], [role="menu"], [contenteditable="true"]';

  /**
   * 칩·탭 줄처럼 **단추 위에서 끌어도 넘겨야 하는** 곳의 비시작 영역 — 글자 입력칸만 뺀다 (n2696 손님 재고 날짜 줄, 2026-12-20).
   *   단추 위에서 끌고 놓으면 뒤따르는 click 은 막으므로(end) 끌다가 날짜가 바뀌지 않는다
   */
  static SELECTOR_NONSTARTABLE_FORMFIELD = 'input, textarea, select, [contenteditable="true"]';

  static target2is_startable = (target: EventTarget | null, selector_nonstartable: string = Dragscroll.SELECTOR_NONSTARTABLE): boolean =>
    target instanceof Element && target.closest(selector_nonstartable) == null;

  /**
   * 왼쪽 버튼이 지금 눌려 있나 (`PointerEvent.buttons` 비트 1). 판 밖에서 놓으면 그 pointerup 은 판에 오지 않는다 —
   * 끌기 문턱(THRESHOLD_PX)을 넘기 전에는 pointer capture 를 잡지 않으므로. 그래서 움직일 때마다 버튼이 아직 눌렸는지 본다
   * (2026-10-15 PR #6241 리뷰: 안 보면 버튼을 뗀 채 움직여도 판이 끌리고, 다음 클릭 하나가 먹혔다).
   */
  static buttons2is_primary_down = (buttons: number): boolean => (buttons & 1) === 1;

  /**
   * 누른 곳이 스크롤 상자 **자신의 스크롤바**인가 — 스크롤바를 잡고 끌 때 끌기 스크롤이 같이 시작되면 둘이 반대로 움직인다.
   * 스크롤바는 content 영역(clientWidth·clientHeight) 바깥에 그려지므로, 상자 자신을 누른 좌표(offset)가 그 밖이면 스크롤바다.
   */
  static offset2is_on_scrollbar = (
    offset: { x: number; y: number },
    client: { width: number; height: number },
  ): boolean => offset.x >= client.width || offset.y >= client.height;

  /**
   * enabled: 스크롤 상자가 실제로 그려졌는가 — 그려진 뒤에 리스너를 단다 (ref 는 바뀌어도 effect 를 다시 부르지 않는다)
   * selector_nonstartable: 끌기를 시작하지 않는 곳 (기본 SELECTOR_NONSTARTABLE — 카드·단추·링크 위는 클릭·글자 선택)
   */
  static useDragscroll = (ref: RefObject<HTMLElement>, enabled: boolean, selector_nonstartable: string = Dragscroll.SELECTOR_NONSTARTABLE) => {
    useEffect(() => {
      const el = ref.current;
      if (!enabled || !el) return;

      let start: { x: number; scrollLeft: number; pointerId: number } | null = null;
      let snaptype_saved: string | null = null;
      let is_dragging = false;
      // cursor 는 자식 전체가 물려받는다 — 같은 값을 다시 써도 스타일 재계산이 날 수 있어 바뀔 때만 쓴다
      let cursor_last = "";
      const set_cursor = (cursor: string) => {
        if (cursor === cursor_last) return;
        cursor_last = cursor;
        el.style.cursor = cursor;
      };

      const suppress_click = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
      };

      const on_down = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        if (!Dragscroll.target2is_startable(e.target, selector_nonstartable)) return;
        if (e.target === el && Dragscroll.offset2is_on_scrollbar({ x: e.offsetX, y: e.offsetY }, { width: el.clientWidth, height: el.clientHeight })) return;
        start = { x: e.clientX, scrollLeft: el.scrollLeft, pointerId: e.pointerId };
        is_dragging = false;
      };

      const on_move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (start == null) {
          // 누르지 않은 채 움직일 때 — 끌 수 있는 곳이면 손바닥 커서로 알린다
          set_cursor(Dragscroll.target2is_startable(e.target, selector_nonstartable) ? "grab" : "");
          return;
        }
        // 판 밖에서 버튼을 놓아 pointerup 을 못 받았다 — 여기서 끝낸다. 끌기 전이었으므로 뒤따를 click 도 없다(막지 않는다)
        if (!Dragscroll.buttons2is_primary_down(e.buttons)) return end(false);
        const dx = e.clientX - start.x;
        if (!is_dragging) {
          if (Math.abs(dx) < Dragscroll.THRESHOLD_PX) return;
          is_dragging = true;
          el.setPointerCapture(start.pointerId);
          set_cursor("grabbing");
          // 칸 맞춤(scroll-snap)이 켜진 상자면 끄는 동안은 끈다 — 켜 두면 손을 따라가지 않고 칸 단위로 툭툭 끊긴다(2026-12-20 n2696). 놓으면 되돌린다
          snaptype_saved = el.style.scrollSnapType;
          el.style.scrollSnapType = "none";
          el.style.userSelect = "none";
          window.getSelection()?.removeAllRanges(); // 누르는 순간 시작된 글자 선택을 지운다
        }
        el.scrollLeft = start.scrollLeft - dx;
        e.preventDefault();
      };

      /** 끌기 끝. is_click_suppressed: 놓을 때 뒤따르는 click 을 막을지 — 실제로 끌었을 때만 */
      const end = (is_click_suppressed: boolean) => {
        start = null;
        is_dragging = false;
        set_cursor("");
        el.style.userSelect = "";
        if (snaptype_saved != null) {
          el.style.scrollSnapType = snaptype_saved;
          snaptype_saved = null;
        }
        if (is_click_suppressed) {
          // 놓을 때 뒤따르는 click 하나만 막는다 (끌기를 클릭으로 오인하지 않게)
          el.addEventListener("click", suppress_click, { capture: true, once: true });
          setTimeout(() => el.removeEventListener("click", suppress_click, { capture: true }), 0);
        }
      };

      const on_up = () => {
        if (start == null) return;
        end(is_dragging);
      };

      el.addEventListener("pointerdown", on_down);
      el.addEventListener("pointermove", on_move);
      el.addEventListener("pointerup", on_up);
      el.addEventListener("pointercancel", on_up);
      return () => {
        el.removeEventListener("pointerdown", on_down);
        el.removeEventListener("pointermove", on_move);
        el.removeEventListener("pointerup", on_up);
        el.removeEventListener("pointercancel", on_up);
        el.style.cursor = "";
        el.style.userSelect = "";
      };
    }, [ref, enabled, selector_nonstartable]);
  };
}
