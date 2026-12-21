import { useState } from 'react'

export type DiaryEntry = {
  time: string
  exact?: boolean
  day?: 'today' | 'yesterday'
  title: string
  body: string
  detail?: string
  note?: string
  photo?: File
}

const exampleEntries: DiaryEntry[] = [
  {
    time: '08:30',
    exact: true,
    title: 'Завтрак',
    body: 'Кофе',
    detail: 'До еды — Умеренно голоден',
  },
  {
    time: '15:40',
    exact: true,
    title: 'Обед',
    body: 'Шаурма у офиса',
    detail: 'До еды — Очень голоден',
  },
  {
    time: '21:00',
    exact: true,
    title: 'Ужин',
    body: 'Макароны с сыром, печенье',
    detail: 'После еды — Объелся',
  },
]

export function useDiaryEntries() {
  const [entries, setEntries] = useState(exampleEntries)

  function addEntry(entry: DiaryEntry) {
    setEntries((current) => [...current, entry])
  }

  return { entries, addEntry }
}

export type DiaryEntries = ReturnType<typeof useDiaryEntries>
