/**
 * toLocaleString format
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#options 
 **/

import lodash from 'lodash';
import CmpTool from '../cmp/CmpTool';
import ArrayTool from '../collection/array/array_tool';
import MinimaxTool from '../collection/array/minimax_tool';
import { FuncAO } from '../function/function_tool';
import { Pair, Triple } from '../native/native_tool';
import MathTool from '../number/math/math_tool';
import NumberTool from '../number/number_tool';

export type Ageometer = (d:Date) => number;

export default class DateTool {
  static SUNDAY = {value: 0};
  static MONDAY = {value: 1};
  static TUESDAY = {value: 2};
  static WEDNESDAY = {value: 3};
  static THURSDAY = {value: 4};
  static FRIDAY = {value: 5};
  static SATURDAY = {value: 6};
  
  
  static dows_sun2sat = ():number[] => [
    DateTool.SUNDAY.value,
    DateTool.MONDAY.value,
    DateTool.TUESDAY.value,
    DateTool.WEDNESDAY.value,
    DateTool.THURSDAY.value,
    DateTool.FRIDAY.value,
    DateTool.SATURDAY.value,
  ]
  static dows_mon2sun = ():number[] => [
    DateTool.MONDAY.value,
    DateTool.TUESDAY.value,
    DateTool.WEDNESDAY.value,
    DateTool.THURSDAY.value,
    DateTool.FRIDAY.value,
    DateTool.SATURDAY.value,
    DateTool.SUNDAY.value,
  ]

  static secoffset_noon():number{ return 12*60*60; }

  static epoch2date = (epoch: number): Date => new Date(epoch * 1000);
  static date2epoch = (d:Date): number => Math.floor(MathTool.div(d.getTime(), 1000));

  static day8time42daytime12(day8:number, time4:number):number{
    return MathTool.plus(MathTool.times(day8, 10000), time4);
  }

  static daytime122day8 = (daytime12:number):number => daytime12 != null ? Math.floor(daytime12 / 10000) : undefined;
  static daytime122time4 = (daytime12:number):number => daytime12 != null ? daytime12 % 10000 : undefined;

  // ─── yearmonth (YYYYMM) helpers ────────────────────────────────
  static yearmonth2year = (yearmonth: number): number => Math.floor((yearmonth ?? 0) / 100);
  static yearmonth2month = (yearmonth: number): number => (yearmonth ?? 0) % 100;
  static year_month2yearmonth = (year: number, month: number): number => year * 100 + month;
  static yearmonth2monthcount = (yearmonth: number): number =>
    DateTool.yearmonth2year(yearmonth) * 12 + (DateTool.yearmonth2month(yearmonth) - 1);
  static monthcount2yearmonth = (monthcount: number): number =>
    Math.floor(monthcount / 12) * 100 + (monthcount % 12) + 1;
  static yearmonth2months_added = (yearmonth: number, months: number): number =>
    DateTool.monthcount2yearmonth(DateTool.yearmonth2monthcount(yearmonth) + months);
  /** YYYYMM + day-of-month → YYYYMMDD */
  static yearmonth_dom2day8 = (yearmonth: number, dom: number): number => yearmonth * 100 + dom;

  /** YYYYMM → half-open day8 span [그 달 1일, 다음 달 1일) */
  static yearmonth2day8span = (yearmonth: number): Pair<number> => [
    DateTool.yearmonth_dom2day8(yearmonth, 1),
    DateTool.yearmonth_dom2day8(DateTool.yearmonth2months_added(yearmonth, 1), 1),
  ];

  /** md4 = month*100 + dom (예: 4월 16일 → 416, 12월 5일 → 1205) */
  static md42exploded = (md4: number): { month: number; dom: number }  => {
    if (md4 == null) return undefined;
    return { month: Math.floor(md4 / 100), dom: md4 % 100 };
  };
  static md42month = (md4: number): number  => DateTool.md42exploded(md4)?.month;
  static md42dom = (md4: number): number  => DateTool.md42exploded(md4)?.dom;

  /**
   * md4 (월/일 4자리) 를 pivot 기준 "가장 가까운 년도" 의 day8 로 변환.
   * 예: pivot=2027/1/1, md4=1231 → 2026/12/31 (1일 전이라 가장 가까움)
   */
  static md42day8_closest = (md4: number, option?:{date_pivot: Date}): number  => {
    if(md4 == null) return undefined;
    const date_pivot = option?.date_pivot ?? new Date();

    const exploded = DateTool.md42exploded(md4);
    if (!exploded) return undefined;

    const { month, dom } = exploded;
    if (month < 1 || month > 12 || dom < 1 || dom > 31) return undefined;
    const y0 = date_pivot.getFullYear();
    const candidates = [y0 - 1, y0, y0 + 1].map((y) => new Date(y, month - 1, dom));
    const closest = MinimaxTool.min(
      candidates,
      CmpTool.f_key2f_cmp<Date>((d) => Math.abs(d.getTime() - date_pivot.getTime())),
    );
    return DateTool._date2day8(closest);
  };

  // static daytime2numeric_pair = (daytime:number, option?:{digitcount?:number}):Pair<number> => {
  //   if (daytime == null) { return undefined; }

  //   const digitcount = option?.digitcount ?? NumberTool.number2digitcount(daytime);
  //   const divider = 10**(digitcount - 8);

  //   // const floor = FunctionTool.func2undef_ifany_nullarg(Math.floor);
  //   const day8 = Math.floor(daytime / divider);
  //   const time = daytime % divider;
  //   return [day8, time]
  // }

  // static daytime122day8time4 = (daytime12:number):{day8:number, time4:number} => {
  //   const cls = DateTool;
  //   const [day8, time4] = cls.daytime2numeric_pair(daytime12, {digitcount:12});
  //   return {day8, time4}
  // }

  // static daytime122day8time4 = (daytime12:number):{day8:number, time4:number} => {
  //   if (daytime12 == null) { return undefined; }

  //   const floor = FunctionTool.func2undef_ifany_nullarg(Math.floor);
  //   const day8 = floor(MathTool.div(daytime12, 10000));
  //   const time4 = MathTool.mod(daytime12, 10000);
  //   return {day8, time4};
  // }

  static time42minoffset(time4: number): number {
    if (time4 == null) { return undefined; }
    return Math.floor(time4 / 100) * 60 + (time4 % 100);
  }

  static time4span2minspan = (time4span:Pair<number>):Pair<number> => {
    return time4span?.map(DateTool.time42minoffset) as Pair<number>;
  }

  static minoffset2time4(minoffset: number): number {
    return minoffset == null ? undefined : Math.floor(minoffset / 60) * 100 + (minoffset % 60);
  }
  
  static time42mins_added = (time4:number, mins:number) => {
    return lodash.flow(
      DateTool.time42minoffset,
      minoffset_ => MathTool.add(minoffset_, mins),
      DateTool.minoffset2time4,
    )(time4)
  }

  static fXX_minoffset2fXX_time4 = (f_minoffset: (minoffset: number) => number): ((time4: number) => number) => {
    return lodash.flow(
      DateTool.time42minoffset,
      f_minoffset,
      DateTool.minoffset2time4,
    )
  }

  // static time42minute(time4: number): number {
  //   if (time4 == null) { return undefined; }
  //   return Math.floor(time4 / 100) + (time4 % 100);
  // }

  static hhmm2time4(hhmm: string): number {
    if (hhmm == null) { return undefined; }

    const [h, m] = hhmm.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) { return undefined; }
    
    return h * 100 + m;
  }

  static time42hhmm(time4: number) {
    const hh = Math.floor(time4 / 100);
    const mm = NumberTool.pad(time4 % 100, 2);

    // const p = time4 < 1200 ? '오전' : '오후';
    return `${NumberTool.pad(hh,2)}:${mm}`
  }

  static time42hhmmp(time4: number) {
    const hh = (Math.floor(time4 / 100) + 11) % 12 + 1;
    const mm = NumberTool.pad(time4 % 100, 2);

    const p = time4 < 1200 ? '오전' : '오후';
    return `${p} ${hh}:${mm}`
  }
  static date2is_maxvalue(date: Date) {
    if (!date) { return date; }
    return date.getFullYear() === 9999;
  }

  static dayindex2str_ko(dayindex: number) {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return days[dayindex];
  }
  static secs_1day(): number { return 60 * 60 * 24; }

  static years2added(d: Date, years: number) {
    const d_out = new Date(d.getTime());
    d_out.setFullYear(d.getFullYear() + years)
    return d_out;
  }

  static is_iso8601(s: string) {
    // 2022-08-10T00:00:00+0900
    return /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:.\d{3}(?:\d{3})?)?(?:Z|(?:\+\d{2}:?\d{2}))/.test(s);

    // return /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3}\d{3}?)?Z/.test(s);
    // return /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3}(?:\d{3})?)?(?:Z|(?:\+\d{2}:?\d{2}))/.test(s);
  }

  static date2future(d_in: Date, d_pivot: Date, date2nextdate: (d: Date) => Date,) {
    if (!d_in) { return undefined; }

    // const now = new Date();
    // if(v >= v_pivot){ return v; }

    let d_out: Date = d_in;
    while (d_out <= d_pivot) {
      d_out = date2nextdate(d_out);
    }
    return d_out;

    // v.setSeconds(v.getSeconds() + secs_unit);
    // return v;
  }

  // static dt2shifted(date:Date, ms_timemachine){
  //     return DateTool.millisecs2added(date, ms_timemachine); 
  // }

  // static is_in(d:Date, interval){
  //     IntervalTool.interval2point_pair
  //     return IntervalTool.is_in(d, interval);
  // }

  static hour242str_hour_ampm(hour24: number): { hour: number, ampm: 'AM' | 'PM' } {
    if (hour24 == 0) {
      return { hour: 12, ampm: 'AM' };
    }

    return {
      hour: hour24 >= 13 ? hour24 - 12 : hour24,
      ampm: hour24 >= 12 ? 'PM' : 'AM',
    }
  }
  static hms2str(hour, minute, second) {
    const tokens = [hour];

    const has_minute = !!minute;
    const has_second = !!second;

    if (has_minute || has_second) {
      tokens.push(minute);
    }
    if (has_second) {
      tokens.push(second);
    }
    return ArrayTool.join(":", tokens);
  }

  static date2is_valid(d: Date): boolean {
    const cls = DateTool;
    // https://stackoverflow.com/a/1353711
    return (d instanceof Date) && !cls.date2is_invalid(d);
  }

  static date2is_invalid(d: Date): boolean {
    // https://stackoverflow.com/a/1353711
    return isNaN(d.getTime());
  }

  static combine(d1: Date, d2?: Date): Date {
    const callname = `DateTool.combine @ ${DateTool.time2iso(new Date())}`;

    // console.log({ callname, d1: DateTool.date2iso(d1), d2: DateTool.date2iso(d2!), });

    const d = new Date(
      d1.getFullYear(),
      d1.getMonth(),
      d1.getDate(),
      d2 ? d2.getHours() : 0,
      d2 ? d2.getMinutes() : 0,
      d2 ? d2.getSeconds() : 0,
      d2 ? d2.getMilliseconds() : 0,
    );
    // console.log({ callname, d: DateTool.date2iso(d), });
    return d;
  }

  static is_date(d: Date): boolean {
    if (d == null) { return undefined; }
    // https://stackoverflow.com/a/643827/1902064
    return typeof d.getMonth === 'function';
  }

  static max(...dates: Date[]) {
    const dates_valid = dates.filter(Boolean);
    if (!ArrayTool.bool(dates_valid)) { return null; }

    return new Date(Math.max.apply(null, dates_valid));
  }

  static min(...dates: Date[]) {
    const dates_valid = dates.filter(Boolean);
    if (!ArrayTool.bool(dates_valid)) { return null; }

    return new Date(Math.min.apply(null, dates_valid));
  }

  static subtract2millisecs = (d1: Date, d2: Date): number => MathTool.minus(d1?.getTime(), d2?.getTime());
  static subtract2ms = DateTool.subtract2millisecs;

  // 소요시간(ms) → 사람이 읽는 문자열. (<1s: "123ms", <1m: "1.2s", 그 이상: "1h 02m 03s" / "2m 03s")
  static millisecs2human = (ms: number): string => {
    if (ms == null) { return ""; }
    if (ms < 1000) { return `${ms}ms`; }
    if (ms < 60000) { return `${(ms / 1000).toFixed(1)}s`; }
    const total_secs = Math.floor(ms / 1000);
    const h = Math.floor(total_secs / 3600);
    const m = Math.floor((total_secs % 3600) / 60);
    const s = total_secs % 60;
    const pad = (n: number): string => String(n).padStart(2, "0");
    return h > 0 ? `${h}h ${pad(m)}m ${pad(s)}s` : `${m}m ${pad(s)}s`;
  };
  static ms2human = DateTool.millisecs2human;

  // 경과시간(ms) → 시계 포맷 "H:MM:SS" (하루 넘으면 "Nd H:MM:SS"). 라이브 타이머용.
  static millisecs2clock = (ms: number): string => {
    const t = Math.max(0, Math.floor((ms ?? 0) / 1000));
    const d = Math.floor(t / 86400);
    const h = Math.floor((t % 86400) / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    const pad = (n: number): string => String(n).padStart(2, "0");
    const hms = `${h}:${pad(m)}:${pad(s)}`;
    return d > 0 ? `${d}d ${hms}` : hms;
  };
  static ms2clock = DateTool.millisecs2clock;
  static subtract2secs = lodash.flow(DateTool.subtract2millisecs, x => MathTool.div(x,1000))
  // static subtract2secs = function (d1: Date, d2: Date): number {
  //   const self = DateTool;
  //   const ms_diff = self.subtract2millisecs(d1, d2);
  //   if (NativeTool.is_null_or_undefined(ms_diff)) { return ms_diff; }

  //   return ms_diff / 1000
  // }
  
  static pivot2ageometer = (pivot: Date):Ageometer => {
    return (d:Date) => DateTool.subtract2secs(d, pivot);
  }

  static x2is_date(x) {
    // https://stackoverflow.com/a/643827/1902064
    // if (!x) { return false; }
    return typeof x?.getMonth === 'function';
  }

  static date2secs(d: Date): number {
    return d.getTime() / 1000;
  }

  // static dt_pivot2secs_passed_data(dt_pivot:Date){
  //     const now = new Date();
  //     const secs_passed = DateTool.subtract2secs(now, dt_pivot);
  //     return {secs_passed, now};
  // }
  static dt2callstr_data(dt_pivot: Date) {
    const now = new Date();
    const secs_passed = DateTool.subtract2secs(now, dt_pivot);
    const callstr = `+${secs_passed}s @ ${DateTool.time2iso(now)}`;
    return { callstr, now, secs_passed };
  }

  static millisecs2added = function (d: Date, millisecs: number): Date {
    const callname = `DateTool.millisecs2added @ ${DateTool.time2iso(new Date())}`;

    if (d == null) { return d; }
    if (millisecs == null) { return undefined; }
    // if (millisecs == Infinity){ return Infinity; }
    // console.log({callname, d});
    // https://stackoverflow.com/a/12795802
    return new Date(d?.getTime() + millisecs);
  }
  static ms2added = DateTool.millisecs2added;

  static secs2added = (d: Date, secs: number): Date  =>  DateTool.ms2added(d, MathTool.times(secs,1000));
  static mins2added = (d: Date, mins: number): Date  =>  DateTool.secs2added(d, MathTool.times(mins,60));
  static hours2added = (d: Date, hours: number): Date  =>  DateTool.mins2added(d, MathTool.times(hours,60));
  static days2added = (d: Date, days: number): Date  =>  DateTool.hours2added(d, MathTool.times(days,24));

  static date2epochmin = (d: Date): number => d != null ? Math.floor(d.getTime() / 60000) : undefined;
  static epochmin2date = (epochmin: number): Date => epochmin != null ? new Date(epochmin * 60000) : undefined;
  static fxx_date2fxx_day8 = <A extends any[]>(f_date:FuncAO<Date, [Date, ...A]>):FuncAO<number, [number, ...A]> => {
    return (day8_in:number, ...args:A) => {
      const d_in = DateTool._day82date_midnight(day8_in);
      const d_out = f_date(d_in, ...args);
      const day8_out = DateTool._date2day8(d_out);
      return day8_out;
    }
  };
  /**
   * **달력 기준** 날짜 더하기 — 24시간 더하기가 아니다.
   *
   * `days2added`(= +24h × n)로 day8 을 옮기면 **서머타임 해제일에 날짜가 안 넘어간다**:
   * 2026-11-01 America/Los_Angeles 는 25시간짜리 날이라 `자정 + 24h = 같은 날 23:00` 이고,
   * 그 값을 day8 로 되돌리면 입력과 같은 날이 나온다. `day8span2day8s` 의 `while (cur < d_to)` 가
   * 영원히 안 끝난다 (2026-08-22: 근태 연차 조회가 이것으로 브라우저를 멈췄다 — 한국은 DST 가 없어
   * 서버·현지에서는 안 보이고 DST 지역 개발기에서만 터진다).
   *
   * `setDate` 는 달력 기준이라 로컬 시각(자정)을 유지한 채 날짜만 넘긴다.
   */
  static days2added_calendar = (d: Date, days: number): Date => {
    if (d == null) return undefined;
    const d_out = new Date(d.getTime());
    d_out.setDate(d_out.getDate() + days);
    return d_out;
  };
  static day82days_added = DateTool.fxx_date2fxx_day8<[number]>(DateTool.days2added_calendar);
  static day82span_1day = (day8:number):Pair<number> => [day8, DateTool.day82days_added(day8, 1)];
  // static day8days2added = DateTool.day82days_added;

  /**
   * half-open day8span [from, to) → from..to-1 의 day8 list.
   * day8span 자체가 falsy 면 undefined 반환. endpoint 가 null/undefined/Infinity 면 throw.
   */
  static day8span2day8s = (day8span: Pair<number>): number[] => {
    if (!day8span) return undefined;
    const [d_from, d_to] = day8span;
    if (!Number.isFinite(d_from) || !Number.isFinite(d_to)) {
      throw new Error(`DateTool.day8span2day8s: endpoint 가 finite 가 아님 — ${JSON.stringify(day8span)}`);
    }
    const out: number[] = [];
    let cur = d_from;
    while (cur < d_to) {
      out.push(cur);
      cur = DateTool.day82days_added(cur, 1);
    }
    return out;
  };


  static _day82epoch = lodash.flow(DateTool._day82date_midnight, DateTool.date2epoch);
  /**
   * 두 day8 사이의 **달력 날짜 수** (to − from). 시간대를 타지 않는다.
   * 구간은 `[from, to)` — 끝 날짜 미포함이라 결과가 곧 구간 안의 날 수다. 양끝 포함이면 호출처가 `+ 1`.
   * from > to 면 **음수**, 한쪽이 null 이면 **Infinity** 다 (0 이상이라고 가정하지 말 것).
   * (2026-11-30 `day8span2days` → `day8span2daycount` — 날짜 배열을 주는 `day8span2day8s` 와 헷갈려서)
   *
   * 예전엔 두 날짜를 **실행 기기의 로컬 자정** epoch 로 바꿔 ÷86400 했다 — 서머타임 지역에서는 그 사이 1시간이 끼어
   * 11월이 30.0416… 일이 됐다 (2026-11-29, 근태표 「유급」 칸). day8 은 이미 달력 날짜라 시간대가 필요 없으므로
   * `Date.UTC` (오프셋·서머타임 없음) 로 날짜끼리 뺀다.
   */
  static day8span2daycount = (day8span:Pair<number>):number => {
    if(day8span[0] == null) return Infinity;
    if(day8span[1] == null) return Infinity;

    const day82utcms = (v: number): number => Date.UTC(Math.floor(v / 10000), Math.floor(v % 10000 / 100) - 1, v % 100);
    return (day82utcms(day8span[1]) - day82utcms(day8span[0])) / 86400000;
  }

  static date2iso = function (d: Date): string {
    return d?.toISOString()
  }

  static date2getTime(d: Date): number {
    return d ? d.getTime() : undefined;
  }

  static time2iso = (d: Date): string => d?.toISOString()?.split("T")?.[1];

  static x2date(x): Date {
    const self = DateTool;
    return self.x2is_date(x) ? x : self.str2date(x);
  }

  static str2date(s: string): Date {
    return s ? (new Date(s)) : undefined;
  }

  static _day82date_midnight(v: number): Date {
    if (v == null) { return undefined; }

    const y = Math.floor(v / 10000);
    const m = Math.floor(v % 10000 / 100) - 1;
    const d = v % 100;
    return new Date(y, m, d);
  }

  static day82dow = lodash.flow(
    DateTool._day82date_midnight,
    d => d?.getDay(),
  )

  static _date2day8(d: Date): number {
    if (d == null) { return undefined; }

    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }


  // static date_tz2dict_ymdhms(d:Date, timeZone?:string){
  //     const callname = `DateTool.date_tz2dict_ymdhms @ ${DateTool.time2iso(new Date())}`;

  //     const str_datetime = d.toLocaleString('en-US', {timeZone:timeZone || 'UTC'}); // "12/19/2012, 7:00:00 PM"

  //     console.log({str_datetime, timeZone, d});
  //     const [str_date, str_time, str_ampm] = str_datetime.split(' ');

  //     const [str_month, str_dom, str_year] = str_date.slice(0,-1).split('/');
  //     const [str_hour, str_minute, str_second] = str_time.split(':');

  //     return {
  //         year:parseInt(str_year),
  //         month:parseInt(str_month),
  //         dom:parseInt(str_dom),
  //         hour:parseInt(str_hour),
  //         minute:parseInt(str_minute),
  //         second:parseInt(str_second),
  //         ampm:str_ampm,
  //     }

  // }

  // static lookup_or_null = function(h:Object, k:string){
  //     const s = DictTool.get(h, k, null)
  //     if(!s){ return null }

  //     const d = new Date(s)
  //     return d
  // }

  static pair2cmp = CmpTool.f_key2f_cmp<Date, number>(
    (d:Date) => d?.getTime(),
    CmpTool.pair2cmp_default,
  );
  static lte = CmpTool.f_cmp2f_lte(DateTool.pair2cmp);
  static lt = CmpTool.f_cmp2f_lt(DateTool.pair2cmp);
  static gte = CmpTool.f_cmp2f_gte(DateTool.pair2cmp);
  static gt = CmpTool.f_cmp2f_gt(DateTool.pair2cmp);

  // static pair2cmp(x: Date, y: Date) {
  //   if (x === y) { return 0; }
  //   if (NativeTool.is_null_or_undefined(x)) { return undefined; }
  //   if (NativeTool.is_null_or_undefined(y)) { return undefined; }

  //   const [a, b] = [x, y].map(d => d.getTime())
  //   if (a > b) { return 1 }
  //   if (a == b) { return 0 }
  //   if (a < b) { return -1 }

  //   return undefined;
  // }

  static isEqual = CmpTool.f_cmp2f_eq(DateTool.pair2cmp);
  static equal = DateTool.isEqual;

  static date2midnight(d: Date) {
    const d_out = new Date(d.getTime());
    d_out.setHours(0, 0, 0, 0);
    return d_out;
  }

  static date2floored(d: Date, secs: number) {
    const cls = DateTool;
    return cls.date2rounded(d, secs * 1000, { f_round: Math.floor });

    // if(!d){ return undefined; }
    // return new Date(Math.floor(d.getTime() / (secs * 1000)) * (secs*1000));
  }

  /**
   * https://stackoverflow.com/a/10789415/1902064
   */
  static date2rounded(
    d: Date,
    millisec: number,
    options?: {
      f_round?: (v: number) => number
    }): Date {
    const f_round = options?.f_round ?? Math.round;
    return d ? new Date(f_round(d.getTime() / millisec) * millisec) : undefined;
  }

  static date2replaceHours(d: Date, h?: number, m?: number, s?: number, ms?: number,) {
    const d_out = new Date(d.getTime());
    if (h !== undefined) { d_out.setHours(h, m, s, ms); }
    else if (m !== undefined) { d_out.setMinutes(m, s, ms); }
    else if (s !== undefined) { d_out.setSeconds(s, ms); }
    else if (ms !== undefined) { d_out.setMilliseconds(ms); }
    else { throw new Error('No hour, minutes, seconds, or milliseconds provided'); }

    return d_out;
  }

  static date2replaceMinutes(d: Date, m?: number, s?: number, ms?: number,) {
    const d_out = new Date(d.getTime());
    d_out.setMinutes(m, s, ms);
    return d_out;
  }

  // static pair2cmp_date = CmpTool.f_key2f_cmp<Date>(d => d?.getTime(),);
  // static pair2is_equal_date(x: Date, y: Date) {
  //   return DateTool.pair2cmp_date(x, y) === 0;
  // }

  static max_value() {
    /**
     * reference: https://stackoverflow.com/a/29142324/1902064
     */
    return new Date(8640000000000000);
  }

  static ms2days(ms: number): number { return ms / 1000 / 60 / 60 / 24; }

  static date2secoffset_utc(d: Date): number {
    return (d.getTime() - DateTool.date2midnight(d).getTime()) / 1000;
  }

  static day82ymd = (day8:number):Triple<number> => {
    return day8 == null
      ? undefined
      : [
        Math.floor(day8 / 10000),
        Math.floor(day8 % 10000 / 100),
        day8 % 100,
      ];
  }
}


export class DayspanTool{
  static day2str_to_dayspan2str(day2str:(day8:number) => string):((dayspan:Pair<number>) => string){
    return (dayspan: Pair<number>) => {
      return dayspan?.map(day2str)?.join('-');
    }
  }

}