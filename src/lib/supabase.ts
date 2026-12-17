import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

// 가계부·차계부·노트와 같은 Supabase 프로젝트를 쓴다.
// 환경변수(NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)가 없으면
// null 을 돌려주고, 화면에서는 "내 데이터 요약" 위젯만 조용히 숨긴다.
// (시계·날씨·앱 아이콘은 Supabase 와 상관없이 그대로 동작한다.)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(url && anonKey)

let client: SupabaseClient | null = null

// 브라우저에서만 호출한다. 로그인 세션은 쿠키에 저장되어 새로고침/재방문해도 유지된다.
export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null
  client ??= createBrowserClient(url, anonKey)
  return client
}

// Supabase 인증 에러를 쉬운 한국어 문구로 바꾼다.
export function toKoreanAuthError(error: { code?: string; message?: string }): string {
  switch (error.code) {
    case 'invalid_credentials':
      return '이메일 또는 비밀번호가 맞지 않아요.'
    case 'email_not_confirmed':
      return '아직 이메일 인증이 안 됐어요. 메일함에서 인증 링크를 눌러주세요.'
    case 'email_address_invalid':
    case 'validation_failed':
      return '이메일 형식이 올바르지 않아요.'
    case 'over_request_rate_limit':
      return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.'
  }
  if (error.message?.toLowerCase().includes('fetch')) {
    return '서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.'
  }
  return '문제가 생겼어요. 잠시 후 다시 시도해 주세요.'
}
