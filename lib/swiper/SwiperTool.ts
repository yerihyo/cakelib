import { CSSProperties } from "react";

export class CakeaholicSwiper{
  /**
   * 넘기기 화살표 버튼 모양 — 흰 원 + 그림자 + 작은 chevron (쇼핑몰 캐러셀 관례, 2026-12-04).
   *   사진 위에 올라가도 배경과 상관없이 보인다. `.swiper-button-next/prev` 에 건다.
   *   swiper 12: 버튼 크기 = --swiper-navigation-size, 아이콘 svg 는 content box 를 채움 → padding 으로 아이콘을 줄인다
   */
  static cssprop_navibutton_shadow = ():CSSProperties => {
    return {
      boxSizing: 'border-box',
      padding: '9px',
      borderRadius: '50%',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.25)',
    };
  }

  /** 넘기기 화살표 크기·색·위치 — `<Swiper style>` 에 건다. 세로는 swiper 기본(가운데) */
  static cssprop_navibutton = ():CSSProperties => {
    return {
      "--swiper-navigation-color": "#333",
      "--swiper-navigation-size": "32px",
      "--swiper-navigation-sides-offset": "6px",
    } as CSSProperties
  }
}
