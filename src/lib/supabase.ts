import { createBrowserClient } from '@supabase/ssr'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// 가계부·차계부·노트와 같은 Supabase 프로젝트를 쓴다.
// 환경변수(NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)가 없으면 null 을 돌려주고,
// 화면에서는 "내 데이터 요약" 위젯만 조용히 숨긴다. 값이 있는데 잘못된 경우도 null 을 돌려주고(요청을 보내지 않음),
// 위젯 자리에 "로그인 설정에 문제가 있어요" 안내와 console.error 로 원인을 알려준다.
// (시계·날씨·앱 아이콘은 Supabase 와 상관없이 그대로 동작한다.)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
const PUBLISHABLE_SHAPE = /^sb_publishable_[A-Za-z0-9_-]+$/

// 환경변수 값이 "그럴듯한 값"인지 미리 검사해서, 문제가 있으면 무엇이 잘못됐는지 한 줄로 알려준다.
// (예: 가려진 키 표시 '••••' 를 복사해 붙였거나, .env 파일 내용 전체/줄바꿈/따옴표가 함께 들어간 경우)
// 이런 값을 그대로 쓰면 브라우저가 요청 자체를 보내지 못해서, 서버 로그에는 아무 흔적도 남지 않는다.
function describeKeyProblem(key: string): string | null {
  const reasons: string[] = []
  if (key.includes('=') || /NEXT_PUBLIC_/i.test(key)) reasons.push("'이름=값' 형태(.env 내용)가 통째로 들어 있어요")
  if (key.includes('\u2022') || key.includes('\u25cf')) reasons.push('가려진 키 표시(•••)가 붙여넣어졌어요')
  if (/[\s]/.test(key)) reasons.push('줄바꿈이나 공백이 들어 있어요')
  else if (/[^\x21-\x7e]/.test(key) && reasons.length === 0) reasons.push('한글 등 키에 있을 수 없는 문자가 들어 있어요')
  if (reasons.length) return reasons.join(', ') + '. 키 값만 그대로 넣어야 해요'
  if (key.startsWith('sb_secret_')) return '비밀 키(secret)가 들어 있어요. 브라우저용 공개(anon/publishable) 키만 써야 해요'
  if (PUBLISHABLE_SHAPE.test(key)) return null
  if (!JWT_SHAPE.test(key)) return '올바른 anon/publishable 키 형식이 아니에요(eyJ… 로 시작하는 긴 값이어야 해요)'
  try {
    const payload = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (payload?.role === 'service_role') {
      return '서비스 롤(service_role) 비밀 키가 들어 있어요. 브라우저에는 절대 넣으면 안 되고, anon 키만 써야 해요'
    }
  } catch {
    return '키의 가운데 부분을 해석할 수 없어요. 키가 잘렸거나 다른 값일 수 있어요'
  }
  return null
}

function describeUrlProblem(value: string): string | null {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? null : 'https:// 로 시작하는 주소여야 해요'
  } catch {
    return '올바른 주소 형식이 아니에요(https://프로젝트이름.supabase.co)'
  }
}

/** 환경변수가 둘 다 들어 있는지(값이 올바른지는 따지지 않음) */
export const isSupabaseConfigured = Boolean(url && anonKey)

/** 값이 들어 있지만 잘못된 경우의 설명. 문제가 없으면 null (값이 없는 경우도 null) */
const configProblems: string[] = []
if (url) {
  const problem = describeUrlProblem(url)
  if (problem) configProblems.push(`NEXT_PUBLIC_SUPABASE_URL: ${problem}`)
}
if (anonKey) {
  const problem = describeKeyProblem(anonKey)
  if (problem) configProblems.push(`NEXT_PUBLIC_SUPABASE_ANON_KEY: ${problem}`)
}
export const supabaseConfigProblem: string | null = configProblems.length ? configProblems.join(' / ') : null

if (supabaseConfigProblem) {
  // 값 자체는 찍지 않는다(키가 로그에 남지 않게). 어떤 변수가 왜 잘못됐는지만 알려준다.
  console.error(
    `[SC] Supabase 환경변수 설정 오류 → ${supabaseConfigProblem}. Vercel 환경변수를 고친 뒤 다시 배포(Redeploy)해야 반영돼요.`,
  )
}

let client: SupabaseClient | null = null

// 브라우저에서만 호출한다. 로그인 세션은 쿠키에 저장되어 새로고침/재방문해도 유지된다.
export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey || supabaseConfigProblem) return null
  client ??= createBrowserClient(url, anonKey)
  return client
}

let anonClient: SupabaseClient | null = null

// 로그인 세션이 없는 "익명(anon) 전용" 클라이언트. 차계부 테이블(charging_records 등)은 user_id 가 없고
// 접근 정책이 anon 역할에만 열려 있어서, 로그인 세션 토큰을 실어 보내면 오히려 안 보인다.
// 그래서 세션을 저장하지도, 불러오지도 않고 anon 키만으로 읽는다. (읽기 전용으로만 사용)
export function getAnonSupabase(): SupabaseClient | null {
  if (!url || !anonKey || supabaseConfigProblem) return null
  anonClient ??= createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      // 로그인용 클라이언트와 저장소 이름이 겹쳐서 경고가 나지 않게 따로 둔다.
      storageKey: 'sc-anon-readonly',
    },
  })
  return anonClient
}

export interface AuthErrorLike {
  name?: string
  code?: string
  status?: number
  message?: string
}

// 요청이 서버까지 가지 못한 진짜 네트워크 오류(인터넷 끊김 등)의 브라우저별 문구
const NETWORK_MESSAGE = /failed to fetch|networkerror|network request failed|load failed|network error/i
// 요청 값 자체가 잘못되어 브라우저가 보내기 전에 거부한 경우(예: 키에 ••• 나 줄바꿈이 있음)
const BAD_REQUEST_VALUE_MESSAGE = /invalid value|bytestring|not a valid http|string contains non iso-8859-1|invalid header|invalid url|failed to parse url/i

// Supabase 인증 에러를 오류별로 정확한 한국어 문구로 바꾼다.
// 알 수 없는 오류는 "서버에 연결할 수 없어요" 로 뭉뚱그리지 않고 일반 문구로 안내한다(실제 내용은 console.error 로 확인).
export function toKoreanAuthError(error: AuthErrorLike): string {
  const message = error.message ?? ''
  const status = error.status

  switch (error.code) {
    case 'invalid_credentials':
    case 'user_not_found':
      return '이메일 또는 비밀번호가 맞지 않아요.'
    case 'email_not_confirmed':
      return '아직 이메일 인증이 안 됐어요. 메일함에서 인증 링크를 눌러주세요.'
    case 'email_address_invalid':
    case 'validation_failed':
      return '이메일 형식이 올바르지 않아요.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.'
    case 'user_banned':
      return '이용이 제한된 계정이에요.'
    case 'invalid_api_key':
    case 'no_api_key':
    case 'bad_jwt':
      return '로그인 설정(API 키)이 올바르지 않아요. 사이트 관리자에게 알려주세요.'
  }

  // 브라우저가 요청을 보내기도 전에 거부한 경우 = 우리 쪽 설정/코드 문제
  if (BAD_REQUEST_VALUE_MESSAGE.test(message)) {
    return '로그인 설정(주소나 API 키)에 문제가 있어요. 사이트 관리자에게 알려주세요.'
  }
  // 서버가 "API 키가 틀렸다" 고 답한 경우(코드 없이 메시지로만 오는 경우 포함)
  if ((status === 401 || status === 403) && /api key|apikey|jwt/i.test(message)) {
    return '로그인 설정(API 키)이 올바르지 않아요. 사이트 관리자에게 알려주세요.'
  }
  if (status === 400 && /invalid login credentials/i.test(message)) {
    return '이메일 또는 비밀번호가 맞지 않아요.'
  }
  if (status === 429) return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.'
  if (typeof status === 'number' && status >= 500) return '서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.'

  // 서버까지 가지 못한 진짜 네트워크 오류
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return '인터넷에 연결되어 있지 않아요. 연결을 확인해 주세요.'
  }
  if (NETWORK_MESSAGE.test(message) || (error.name === 'AuthRetryableFetchError' && status === 0)) {
    return '서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.'
  }
  return '로그인 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.'
}
