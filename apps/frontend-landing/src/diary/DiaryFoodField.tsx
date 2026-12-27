import { type KeyboardEvent, useId, useRef, useState } from 'react'

import foodDishes from './foodDishes.json'
import foodItems from './foodItems.json'

type Suggestions = { caret: number; start: number; end: number; items: string[] }

function normalizeFood(value: string) {
  return value.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ')
}

const seenFoods = new Set<string>()
const foodDictionary = [...foodItems, ...foodDishes]
  .map((name) => ({ name, normalized: normalizeFood(name) }))
  .filter(({ normalized }) => {
    if (seenFoods.has(normalized)) {
      return false
    }

    seenFoods.add(normalized)
    return true
  })

type SuggestionParams = { text: string; caret: number; maxLength: number }

function findSuggestions({ text, caret, maxLength }: SuggestionParams): Suggestions | null {
  const fragment =
    text
      .slice(0, caret)
      .split(/[,;\n]/)
      .pop()
      ?.trimStart() ?? ''
  const word = fragment.match(/[\p{L}\p{M}-]+$/u)?.[0]

  if (!word) {
    return null
  }

  const end = caret + (text.slice(caret).match(/^[\p{L}\p{M}-]*/u)?.[0].length ?? 0)

  for (const prefix of new Set([fragment, word])) {
    if ((prefix.match(/\p{L}/gu)?.length ?? 0) < 2) {
      continue
    }

    const start = caret - prefix.length
    const query = normalizeFood(prefix)
    const current = normalizeFood(text.slice(start, end))
    const remaining = maxLength - (text.length - (end - start))
    const items = foodDictionary
      .filter(
        ({ name, normalized }) =>
          name.length <= remaining && normalized !== current && normalized.startsWith(query),
      )
      .slice(0, 4)
      .map(({ name }) => name)

    if (items.length) {
      return { caret, start, end, items }
    }
  }

  return null
}

export function DiaryFoodField({ defaultValue }: { defaultValue?: string }) {
  const fieldId = useId()
  const hintId = `${fieldId}-hint`
  const textarea = useRef<HTMLTextAreaElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const composing = useRef(false)
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null)

  function updateSuggestions(field: HTMLTextAreaElement) {
    const { value, selectionStart, selectionEnd, maxLength } = field
    setSuggestions(
      selectionStart === selectionEnd
        ? findSuggestions({ text: value, caret: selectionStart, maxLength })
        : null,
    )
  }

  function chooseSuggestion(item: string) {
    const field = textarea.current

    if (!field || !suggestions) {
      return
    }

    const { start, end } = suggestions
    const hasRoomForSeparator = start + item.length + 2 <= field.maxLength
    const replacement = end === field.value.length && hasRoomForSeparator ? `${item}, ` : item

    field.focus()
    field.setRangeText(replacement, start, end, 'end')
    setSuggestions(null)
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (!suggestions || composing.current) {
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      textarea.current?.focus()
      setSuggestions(null)
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const buttons = Array.from(list.current?.querySelectorAll('button') ?? [])
      const index = buttons.findIndex((button) => button === event.target)
      const next =
        event.key === 'ArrowDown'
          ? buttons[index + 1]
          : (buttons[index - 1] ?? (index === 0 ? textarea.current : null))

      if (next) {
        event.preventDefault()
        next.focus()
      }
    }
  }

  return (
    <div
      className="diary-demo__field"
      onKeyDown={handleKeys}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setSuggestions(null)
        }
      }}
    >
      <label htmlFor={fieldId}>Что вы съели и выпили</label>
      <div className="diary-demo__food-input">
        <textarea
          id={fieldId}
          name="search"
          defaultValue={defaultValue}
          autoComplete="off"
          ref={textarea}
          rows={3}
          maxLength={400}
          required
          aria-describedby={hintId}
          placeholder="Например, запечённая рыба, салат и вода"
          onChange={(event) => {
            if (!composing.current) {
              updateSuggestions(event.currentTarget)
            }
          }}
          onSelect={(event) => {
            const { selectionStart, selectionEnd } = event.currentTarget
            setSuggestions((current) =>
              current?.caret === selectionStart && selectionStart === selectionEnd ? current : null,
            )
          }}
          onCompositionStart={() => {
            composing.current = true
            setSuggestions(null)
          }}
          onCompositionEnd={(event) => {
            composing.current = false
            updateSuggestions(event.currentTarget)
          }}
        />
        {suggestions && (
          <ul
            className="diary-demo__suggestions"
            aria-label="Подсказки продуктов"
            ref={list}
            role="list"
          >
            {suggestions.items.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => chooseSuggestion(item)}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <small id={hintId}>Достаточно описать еду обычными словами.</small>
      <span className="diary-demo__suggestion-status" role="status">
        {suggestions && 'Подсказки доступны. Нажмите стрелку вниз для выбора.'}
      </span>
    </div>
  )
}
