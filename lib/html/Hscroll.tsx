import React from 'react';
import ComponentTool from './ComponentTool';
import { Dragscroll } from './Dragscroll';

/**
 * 가로로 넘기는 줄 (공용 — 2026-12-20 n2696, 사용자 «마우스로 잡고 당기면 넘어가게 — 홈페이지 전체에»).
 *   붙이는 곳은 필요할 때마다 — 가로 스크롤 줄을 이 부품으로 감싸면 된다
 */
export class Hscroll {
  /**
   * 가로 줄 — (1) PC 에서 마우스로 잡고 끌어 넘긴다(단추 위에서 시작해도 — 놓을 때 click 은 막힌다)
   *   (2) 옆에 더 있으면 그쪽 끝을 흐리게 덮어 «더 있음» 을 보인다 (2026-12-20 사용자). 손가락 밀기는 브라우저 기본
   *   끝 판정은 ComponentTool.Scrollinfo.dims2edges 한 곳, 끌기는 Dragscroll (Athena 주문목록과 같은 동작)
   */
  /**
   * snap: 손을 떼면 칸에 맞춰 멈출지 (CSS scroll-snap — 칸마다 scrollSnapAlign 을 둔 자식이 있어야 한다). 기본 false = 손을 따라 부드럽게.
   *   끄는 동안은 snap 이어도 부드럽게 움직이고(Dragscroll 이 잠시 끈다), 놓은 뒤에 맞춘다
   */
  static View = (props: { style: React.CSSProperties; role?: string; color_fade?: string; snap?: boolean; children: React.ReactNode }) => {
    const { style, role, color_fade, snap, children } = props;
    const ref = React.useRef<HTMLDivElement>(null);
    const edges_hook = React.useState<{ is_scrollable_left: boolean; is_scrollable_right: boolean }>();
    Dragscroll.useDragscroll(ref, true, Dragscroll.SELECTOR_NONSTARTABLE_FORMFIELD);
    React.useEffect(() => {
      const el = ref.current;
      if (el == null) return;
      const update = () => {
        const next = ComponentTool.Scrollinfo.dims2edges(el);
        edges_hook[1](prev => prev?.is_scrollable_left === next.is_scrollable_left && prev?.is_scrollable_right === next.is_scrollable_right ? prev : next);
      };
      update();
      el.addEventListener('scroll', update, { passive: true });
      const ro = new ResizeObserver(update); // 상자 폭이 바뀔 때
      ro.observe(el);
      const mo = new MutationObserver(update); // 칸 수가 바뀔 때(매장 바꾸기 등)
      mo.observe(el, { childList: true });
      return () => { el.removeEventListener('scroll', update); ro.disconnect(); mo.disconnect(); };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const color = color_fade ?? 'white';
    const fade = (side: 'left' | 'right', is_shown: boolean) => (
      <div aria-hidden style={{
        position: 'absolute', top: 0, bottom: 0, [side]: 0, width: '36px', pointerEvents: 'none',
        background: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, ${color} 15%, transparent)`,
        opacity: is_shown ? 1 : 0, transition: 'opacity 150ms',
      }} />
    );
    return (
      <div style={{ position: 'relative', }}>
        {/* 글자 선택 막기 — 칩 줄은 고를 글자가 없고, 끌기 문턱 전 움직임에 글자가 파랗게 선택됐다(2026-12-20 확인) */}
        <div ref={ref} role={role} style={{ userSelect: 'none', WebkitUserSelect: 'none', ...style, scrollSnapType: snap ? 'x proximity' : 'none', }}>{children}</div>
        {fade('left', edges_hook[0]?.is_scrollable_left === true)}
        {fade('right', edges_hook[0]?.is_scrollable_right === true)}
      </div>
    );
  };

}
