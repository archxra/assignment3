import { useEffect, useRef, useState } from 'react'
import { useDebounce } from './hooks'

type Props = { value: string; placeholder: string; onChange: (value: string) => void }

export function SearchInput({ value, placeholder, onChange }: Props) {
  const [text, setText] = useState(value)
  const debounced = useDebounce(text)
  const lastValue = useRef(value)

  useEffect(() => {
    if (debounced === lastValue.current) return
    lastValue.current = debounced
    onChange(debounced)
  }, [debounced])

  useEffect(() => {
    if (value === lastValue.current) return
    lastValue.current = value
    setText(value)
  }, [value])

  return <input type="search" placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} />
}
