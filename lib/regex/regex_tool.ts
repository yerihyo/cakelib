const time2iso = (d:Date) => d?.toISOString()?.split("T")?.[1];

export default class RegexTool{
  static find_all = function(pattern:RegExp, str:string):RegExpExecArray[]{
    let matches:RegExpExecArray[] = [];
    let match:RegExpExecArray;
    while ((match = pattern.exec(str)) != null) {
      matches.push(match)
      // console.log(match.index + ' ' + pattern.lastIndex);
    }
    return matches;
  }

  // static pattern2span = (pattern:RegExp, str:string):[number,number] => {
  //   const callname = `RegexTool.pattern2span @ ${time2iso(new Date())}`;

  //   const match = pattern.exec(str);
  //   console.log({
  //     callname,
  //     'match?.index':match?.index,
  //     'pattern.lastIndex':pattern.lastIndex,
  //     match,
  //   });
  //   return match == null ? undefined : [match.index, pattern.lastIndex];
  // }

  static match2span = (match:RegExpExecArray):[number,number] => {
    const callname = `RegexTool.match2span @ ${time2iso(new Date())}`;

    // console.log({
    //   callname,
    //   // 'match?.index':match?.index,
    //   // 'pattern.lastIndex':pattern.lastIndex,
    //   match,
    // });
    return match == null ? undefined : [match.index, match.index + match[0].length];
  }

  static result2endindex(r:RegExpExecArray){
    return r == null ? undefined : r.index + r[0].length;
  }

  // 이메일 모양 — 느슨한 기준(공백·@ 없는 local @ 점이 하나 이상이고 끝자리 2자 이상인 domain) 하나로 통일 (2026-12-24 사용자 결정).
  //   끝자리(TLD)는 실제로 모두 2자 이상이라 `a@b.c` 는 거절한다(같은 날 사용자 지적). 한글 끝자리(`.한국`)는 받는다.
  //   옛 엄격 기준(RFC local + 영문 TLD 2자 이상)은 직원·거래처 화면이 느슨하게 받아 저장한 주소(`홍@회사.한국` 등)를
  //   매직링크 로그인에서 거절했다. 정규화(trim·소문자)는 EmailTool 몫 — 여기는 모양만 본다(trim 하지 않는다).
  static pattern_email(){
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  }

  // 문자열이 아니면 false — `{$ne:""}` 같은 객체를 질의에 넣지 않게.
  static string2is_email = (x: unknown): boolean => typeof x === "string" && RegexTool.pattern_email().test(x);

  // 사용자 입력을 regex literal 로 안전하게 박을 때. ex) mongo $regex 에 그대로 쓰지 말고 escape.
  static str2escaped = (s: string): string =>
    s == null ? undefined : s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
