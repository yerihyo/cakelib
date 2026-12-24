import { customAlphabet, customRandom, urlAlphabet } from 'nanoid';
import { Cipherspace } from '../cipher/cipher_tool';

export default class NanoidTool{
  
  static cipherspace_default():Cipherspace{
    return {
      alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-',
      size: 21, // https://github.com/ai/nanoid
    }
  }

  // 기본 nanoid key(21자, URL-safe 알파벳) 모양 검사. 사용자 입력이 질의에 들어가기 전 원시 문자열인지 확인하는 데 쓴다.
  // 경로·문장 안에 key 를 끼워 조립할 때는 PATTERN_SOURCE(앵커 없음)를 쓴다.
  static PATTERN_SOURCE = "[A-Za-z0-9_-]{21}";
  static PATTERN_KEY = /^[A-Za-z0-9_-]{21}$/;
  static x2is_key = (x: unknown): x is string => typeof x === "string" && NanoidTool.PATTERN_KEY.test(x);
  static x2key_orundef = (x: unknown): string | undefined => (NanoidTool.x2is_key(x) ? x : undefined);

  static alnum_human = () => 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  static alpha_human = () => 'ABCDEFGHJKLMNPQRSTUVWXYZ';

  static alphabet_size2code = (alphabet:string, size:number,) => customAlphabet(alphabet)(size);
  static rng2generator = (
    rng:() => number,
    options?:{
      alphabet?: string,
      size?: number,
    }
  ): (() => string) => {
    return customRandom(
      options?.alphabet ?? urlAlphabet,
      options?.size ?? NanoidTool.cipherspace_default().size,
      size => (new Uint8Array(size)).map(() => 256 * rng()),
    );
  }
}