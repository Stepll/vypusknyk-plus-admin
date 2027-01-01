import type { CorelBox, CorelFields, CorelObject, CorelText } from '../api/corel'

export const boxAround = (boxes: CorelBox[]): CorelBox | null => {
  if (boxes.length === 0) return null
  const x = Math.min(...boxes.map(b => b.x))
  const y = Math.min(...boxes.map(b => b.y))
  return { x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x, height: Math.max(...boxes.map(b => b.y + b.height)) - y }
}

/** As in Corel: only what lies inside the frame as a whole */
export const insideFrame = (objects: CorelObject[], f: CorelBox) =>
  objects.filter(o => o.x >= f.x && o.y >= f.y && o.x + o.width <= f.x + f.width && o.y + o.height <= f.y + f.height)

/** The smallest object under the point: a large one may lie behind it */
export const objectAt = (objects: CorelObject[], x: number, y: number, near: number): CorelObject | undefined =>
  objects
    .filter(o => x >= o.x - near && x <= o.x + o.width + near && y >= o.y - near && y <= o.y + o.height + near)
    .sort((a, b) => a.width * a.height - b.width * b.height)[0]

export const textsOf = (objects: CorelObject[]): CorelText[] => objects.flatMap(o => o.texts ?? []).filter(t => t.text.trim())

/** Which texts change from order to order, by the samples in the templates: «Прізвище ім'я», «11 клас», «Ваш ліцей» */
export const guessFields = (texts: CorelText[]): CorelFields => {
  const find = (pattern: RegExp) => texts.find(t => t.canChange && pattern.test(t.text))?.id ?? null
  return {
    nameObjectId: find(/прізвищ/i),
    classObjectId: find(/(^|\s)клас\s*$/i),
    // «Початкової школи» is a part of the inscription
    schoolObjectId: find(/ліцей|гімназія|школа|заклад|садочок/i),
  }
}

const NUMBER = /^\s*№?\s*(\d{1,3})\s*[.)]?\s*$/

/** The number of the template that stands to the left of it, otherwise its largest text */
export const guessName = (all: CorelObject[], chosen: CorelObject[]): string => {
  const box = boxAround(chosen)
  if (!box) return ''
  const ids = new Set(chosen.map(o => o.id))
  const number = all
    .filter(o => !ids.has(o.id) && o.texts?.length === 1 && NUMBER.test(o.texts[0].text))
    .filter(o => o.x + o.width / 2 < box.x + 10 && box.x - o.x < 250 && o.y + o.height / 2 > box.y && o.y + o.height / 2 < box.y + box.height)
    .sort((a, b) => b.x - a.x)[0]
  if (number) return `№${NUMBER.exec(number.texts![0].text)![1]}`
  // The last digit of the year is often a separate large text
  const fields = Object.values(guessFields(textsOf(chosen)))
  const main = chosen
    .filter(o => o.texts?.length === 1 && /\p{L}{3}/u.test(o.texts[0].text) && !fields.includes(o.texts[0].id))
    .sort((a, b) => b.width * b.height - a.width * a.height)[0]
  return main?.texts?.[0].text.trim().replace(/\s+/g, ' ') ?? ''
}
