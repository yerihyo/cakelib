import RegexTool from "../regex/regex_tool";

/**
 * 이메일 주소 정규화·검사. 모양 기준은 `RegexTool.pattern_email`(느슨한 기준) 하나.
 * 빈 값은 undefined — «비었을 때 뭐라고 보일지» 는 호출하는 쪽이 정한다.
 * MIME 헤더(`Name <a@b>`) 꺼내기는 여기 몫이 아니다 (Coaingest.email2normalized).
 */
export default class EmailTool {
  /** 저장·조회 양쪽이 같은 꼴이어야 매칭된다 — trim·소문자. 문자열이 아니거나 비면 undefined (모양은 보지 않는다) */
  static email2norm = (x: unknown): string | undefined => {
    if (typeof x !== "string") return undefined;
    const s = x.trim().toLowerCase();
    return s ? s : undefined;
  };

  /** 정규화 + 모양 검사 → 정규화된 주소. 비었거나 모양이 틀리면 undefined */
  static email2parsed = (x: unknown): string | undefined => {
    const s = EmailTool.email2norm(x);
    return s != null && RegexTool.string2is_email(s) ? s : undefined;
  };

  /** 정규화한 뒤 모양이 맞는가 (앞뒤 공백·대문자는 허용) */
  static email2is_valid = (x: unknown): boolean => EmailTool.email2parsed(x) !== undefined;
}
