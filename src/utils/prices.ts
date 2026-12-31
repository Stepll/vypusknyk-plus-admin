import type { ProductPrice } from '../api/productPrices'

export type PriceAction = 'raise' | 'lower' | 'set' | 'round'

export type Rounding = '0.01' | '1' | '5' | '10' | '50' | '9'

export interface PriceRule {
  action: PriceAction
  /** Not needed to round */
  value: number | null
  unit: 'percent' | 'uah'
  rounding: Rounding
  direction: 'nearest' | 'up' | 'down'
}

export interface PriceFilter {
  /** Products chosen in the list of products, null for all */
  ids: number[] | null
  search: string
  /** `c1` a category, `s5` a subcategory, `n1` products of a category without a subcategory */
  places: string[]
  /** Statuses, availability, «popular» and «new» */
  marks: string[]
  /** Keys made by attributeKey */
  attributes: string[]
  from: number | null
  to: number | null
  /** Adds the other variants of the found products */
  withVariants: boolean
}

export const EMPTY_FILTER: PriceFilter = {
  ids: null, search: '', places: [], marks: [], attributes: [], from: null, to: null, withVariants: false,
}

const MAX_PRICE = 999_999.99

export const formatPrice = (price: number) => price.toLocaleString('uk-UA', { maximumFractionDigits: 2 })

/** +10 or −5,5 */
export const formatDifference = (difference: number) => `${difference > 0 ? '+' : '−'}${formatPrice(Math.abs(difference))}`

export const percentOf = (was: number, price: number) => ((price - was) / was) * 100

export const isPrice = (price: number | null | undefined): price is number => price != null && price >= 0.01 && price <= MAX_PRICE

export const toKopecks = (price: number) => Math.round(price * 100 + 1e-6) / 100

function round(price: number, rounding: Rounding, direction: PriceRule['direction']) {
  // Prices that end in 9 are the round ones minus 1
  const [step, shift] = rounding === '9' ? [10, 1] : [Number(rounding), 0]
  // 90 × 1.1 is 99.00000000000001 here, and rounding up must not make 100 of it
  const steps = Math.round(((price + shift) / step) * 1e6) / 1e6
  const whole = direction === 'up' ? Math.ceil(steps) : direction === 'down' ? Math.floor(steps) : Math.round(steps)
  return toKopecks(whole * step - shift)
}

/** The new price, or null when there can be no such price: zero, less than zero or too big */
export function countPrice(base: number, rule: PriceRule): number | null {
  const value = rule.value ?? 0
  if (rule.action === 'set') return isPrice(value) ? toKopecks(value) : null

  const change = rule.action === 'round' ? 0 : (rule.unit === 'percent' ? (base * value) / 100 : value) * (rule.action === 'raise' ? 1 : -1)
  let price = round(base + change, rule.rounding, rule.direction)
  // Rounding must not turn «raise by 1 %» into a lower price, and the other way round
  if (rule.action === 'raise') price = Math.max(price, base)
  if (rule.action === 'lower') price = Math.min(price, base)
  return isPrice(price) && base + change > 0 ? price : null
}

const SEPARATOR = '\n' // names and values of characteristics are always one line
export const attributeKey = (name: string, value: string) => name + SEPARATOR + value
export const attributeOf = (key: string) => key.split(SEPARATOR) as [name: string, value: string]

const AVAILABILITY = ['in_stock', 'made_to_order', 'out_of_stock']

function matcher(filter: PriceFilter): (p: ProductPrice) => boolean {
  const words = filter.search.toLowerCase().split(/\s+/).filter(Boolean)
  const wanted = words.filter(w => !w.startsWith('-'))
  const unwanted = words.filter(w => w.startsWith('-') && w.length > 1).map(w => w.slice(1))
  const ids = filter.ids && new Set(filter.ids)
  const places = new Set(filter.places)
  const marks = new Set(filter.marks)
  const anyOf = (group: string[]) => group.some(m => marks.has(m))

  const attributes = new Map<string, Set<string>>()
  for (const [name, value] of filter.attributes.map(attributeOf)) attributes.set(name, (attributes.get(name) ?? new Set()).add(value))

  return p => {
    if (ids && !ids.has(p.id)) return false
    if (filter.from !== null && p.price < filter.from) return false
    if (filter.to !== null && p.price > filter.to) return false
    if (places.size > 0 && !places.has(`c${p.categoryId}`) && !places.has(p.subcategoryId === undefined ? `n${p.categoryId}` : `s${p.subcategoryId}`)) return false
    if (anyOf(['active', 'hidden']) && !marks.has(p.isDeleted ? 'hidden' : 'active')) return false
    if (anyOf(AVAILABILITY) && !marks.has(p.availability)) return false
    if (anyOf(['popular', 'new']) && !(marks.has('popular') && p.popular) && !(marks.has('new') && p.isNew)) return false
    for (const [name, values] of attributes) if (!p.attributes.some(a => a.name === name && values.has(a.value))) return false

    const text = `${p.name} ${p.sku ?? ''}`.toLowerCase()
    return wanted.every(w => text.includes(w) || String(p.id) === w) && !unwanted.some(w => text.includes(w))
  }
}

export function findProducts(products: ProductPrice[], filter: PriceFilter): ProductPrice[] {
  const found = products.filter(matcher(filter))
  if (!filter.withVariants) return found
  const [ids, groups] = [new Set(found.map(p => p.id)), new Set(found.map(p => p.variantGroup).filter(Boolean))]
  return products.filter(p => ids.has(p.id) || groups.has(p.variantGroup))
}
