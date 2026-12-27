import { useState } from 'react'

export const mealNames = { BREAKFAST: 'Завтрак', LUNCH: 'Обед', DINNER: 'Ужин', SNACK: 'Перекус' }

export type DiaryEntry = { time: string; day?: 'today' | 'yesterday'; comment?: string } & (
  | {
      type: 'MEAL'
      mealType: keyof typeof mealNames
      food: string
      context: string[]
      hungerLevelBefore?: number
      fullnessLevelAfter?: number
      photo?: File | string
    }
  | { type: 'HUNGER'; hungerLevel: number; reasons: string[] }
  | { type: 'THOUGHT'; mood?: string; comment: string }
)

const exampleEntries: DiaryEntry[] = [
  {
    type: 'MEAL',
    time: '08:30',
    mealType: 'BREAKFAST',
    food: 'Кофе',
    hungerLevelBefore: 2,
    context: [],
  },
  {
    type: 'MEAL',
    time: '15:40',
    mealType: 'LUNCH',
    food: 'Шаурма у офиса',
    hungerLevelBefore: 3,
    context: [],
  },
  {
    type: 'MEAL',
    time: '21:00',
    mealType: 'DINNER',
    food: 'Макароны с сыром, печенье',
    fullnessLevelAfter: 4,
    context: [],
  },
]

export type DiaryEntries = { entries: DiaryEntry[]; addEntry: (entry: DiaryEntry) => Promise<void> }

export function useDiaryEntries(): DiaryEntries {
  const [entries, setEntries] = useState(exampleEntries)

  async function addEntry(entry: DiaryEntry) {
    setEntries((current) => [...current, entry])
  }

  return { entries, addEntry }
}
