import { useQuery } from '@tanstack/react-query'
import { todayKst } from '../../lib/date'
import { parseTaskLine } from './parseTask'

// nonce: 미리보기를 열 때마다 새로 분석하게 하는 값. 개발 모드에서 두 번 호출되어도
// 같은 요청으로 묶여서 AI 호출 횟수가 두 번 깎이지 않아요.
export function useAiParse(text: string, nonce: number, typeNames: string[], enabled: boolean) {
  return useQuery({
    queryKey: ['parse-task', text, nonce],
    queryFn: () => parseTaskLine(text, typeNames, todayKst()),
    enabled,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  })
}
