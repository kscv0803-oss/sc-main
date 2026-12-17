'use client'

import { useEffect, useState } from 'react'
import { REFRESH_INTERVAL_MS, withTimeout } from '@/lib/weather'

export type PollState<T> = { status: 'loading' } | { status: 'error' } | { status: 'ok'; data: T }

// 처음에 한 번 불러오고, 30분마다(그리고 앱으로 돌아왔을 때 30분이 지났으면) 다시 불러온다.
// 새로고침에 실패하면 이전에 받아둔 값을 그대로 보여주고, 처음부터 실패한 경우만 error.
export function usePolled<T>(fetcher: (signal: AbortSignal) => Promise<T>): PollState<T> {
  const [state, setState] = useState<PollState<T>>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    let controller: AbortController | undefined
    let lastLoaded = 0

    const load = async () => {
      controller?.abort()
      const current = new AbortController()
      controller = current
      try {
        const data = await withTimeout(fetcher, current)
        if (!cancelled) {
          lastLoaded = Date.now()
          setState({ status: 'ok', data })
        }
      } catch {
        if (!cancelled) setState((prev) => (prev.status === 'ok' ? prev : { status: 'error' }))
      }
    }

    void load()
    const interval = setInterval(load, REFRESH_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastLoaded > REFRESH_INTERVAL_MS) {
        void load()
      }
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
      controller?.abort()
    }
  }, [fetcher])

  return state
}

