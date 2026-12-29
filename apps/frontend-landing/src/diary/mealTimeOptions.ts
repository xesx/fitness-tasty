export const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'))
const minuteStep = 5
export const minutes = Array.from({ length: 60 / minuteStep }, (_, index) =>
  String(index * minuteStep).padStart(2, '0'),
)

export function getMealTime(date = new Date()) {
  const minuteIndex = Math.floor(date.getMinutes() / minuteStep)
  return `${hours[date.getHours()]}:${minutes[minuteIndex]}`
}
