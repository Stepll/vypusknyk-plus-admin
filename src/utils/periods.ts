import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'

export type Period = [Dayjs, Dayjs]

/** Orders come from February to the end of May; from June on the next season is the one to look at */
export function presets(): Record<string, Period> {
  const today = dayjs()
  const year = today.year() + (today.month() > 4 ? 1 : 0)
  return {
    '7 днів': [today.subtract(6, 'day'), today],
    '30 днів': [today.subtract(29, 'day'), today],
    'Рік': [today.subtract(1, 'year').add(1, 'day'), today],
    [`Сезон ${year}`]: [dayjs(`${year}-02-01`), dayjs(`${year}-05-31`)],
  }
}
