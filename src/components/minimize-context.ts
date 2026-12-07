import { createContext } from 'react'

/** 최소화 버튼을 누르면 할 일 (알약으로 접기). App에서 넣어줘요. */
export const MinimizeContext = createContext<() => void>(() => {})
