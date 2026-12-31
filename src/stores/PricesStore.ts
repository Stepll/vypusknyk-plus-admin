import { makeAutoObservable, runInAction } from 'mobx'
import { getProductPrices, saveProductPrices } from '../api/productPrices'
import type { PriceChange, ProductPrice } from '../api/productPrices'
import { countPrice, EMPTY_FILTER, findProducts } from '../utils/prices'
import type { PriceFilter, PriceRule } from '../utils/prices'

/** New prices wait here until they are saved, also while the admin looks at other pages */
class PricesStore {
  products: ProductPrice[] = []
  loading = false
  error: string | null = null
  filter: PriceFilter = EMPTY_FILTER
  /** Product ID → its new price. Never the same as the price on the site */
  drafts = new Map<number, number>()
  /** Rows ticked in the table. None means that a rule is for all rows */
  checked: number[] = []
  onlyChanges = false
  /** What was saved last, to return the old prices */
  saved: PriceChange[] = []

  constructor() {
    makeAutoObservable(this)
  }

  get byId() {
    return new Map(this.products.map(p => [p.id, p]))
  }

  get changes(): PriceChange[] {
    return this.products.filter(p => this.drafts.has(p.id)).map(p => ({ id: p.id, was: p.price, price: this.drafts.get(p.id)! }))
  }

  get shown(): ProductPrice[] {
    return this.onlyChanges ? this.products.filter(p => this.drafts.has(p.id)) : findProducts(this.products, this.filter)
  }

  /** Products the rule is for */
  get targets(): ProductPrice[] {
    const checked = new Set(this.checked)
    return checked.size > 0 ? this.products.filter(p => checked.has(p.id)) : this.shown
  }

  async load() {
    this.loading = true
    this.error = null
    try {
      const products = await getProductPrices()
      runInAction(() => {
        this.products = products
        for (const [id, price] of [...this.drafts]) this.setDraft(id, price)
        this.checked = this.checked.filter(id => this.byId.has(id))
      })
    } catch (e) {
      runInAction(() => { this.error = (e as Error).message })
    } finally {
      runInAction(() => { this.loading = false })
    }
  }

  setFilter(change: Partial<PriceFilter>) {
    this.filter = { ...this.filter, ...change }
    this.checked = []
    this.onlyChanges = false
  }

  /** Starts with the products chosen in the list of products */
  choose(ids: number[]) {
    this.setFilter({ ...EMPTY_FILTER, ids })
  }

  setChecked(ids: number[]) {
    this.checked = ids
  }

  setOnlyChanges(only: boolean) {
    this.onlyChanges = only
    this.checked = []
  }

  setDraft(id: number, price: number | null) {
    const product = this.byId.get(id)
    if (!product || price === null || price === product.price) this.drafts.delete(id)
    else this.drafts.set(id, price)
    if (this.drafts.size === 0 && this.onlyChanges) this.setOnlyChanges(false)
  }

  clearDrafts() {
    this.drafts.clear()
    if (this.onlyChanges) this.setOnlyChanges(false)
  }

  /** `fromNew` counts from the new price where there is one, otherwise a repeated rule replaces what it counted before */
  apply(rule: PriceRule, fromNew: boolean) {
    const result = { changed: 0, same: 0, impossible: 0 }
    for (const product of this.targets) {
      const base = (fromNew ? this.drafts.get(product.id) : undefined) ?? product.price
      const price = countPrice(base, rule)
      if (price === null) {
        result.impossible++ // stays as it was
        continue
      }
      if (price === product.price) result.same++
      else result.changed++
      this.setDraft(product.id, price)
    }
    return result
  }

  /** Answers how many products were skipped, because somebody else changed or removed them */
  async save() {
    const changes = this.changes
    const { skipped } = await saveProductPrices(changes)
    const left = new Set(skipped)
    runInAction(() => {
      this.saved = changes.filter(c => !left.has(c.id))
      for (const { id } of this.saved) this.drafts.delete(id)
      this.setOnlyChanges(left.size > 0)
    })
    await this.load()
    return left.size
  }

  /** Offers the old prices as new ones. A product whose price is another one by now stays as it is */
  restore(items: PriceChange[]) {
    this.drafts.clear()
    for (const { id, was, price } of items) if (this.byId.get(id)?.price === price) this.setDraft(id, was)
    this.setOnlyChanges(this.drafts.size > 0)
    return { changed: this.drafts.size, left: items.length - this.drafts.size }
  }

  forgetSaved() {
    this.saved = []
  }
}

export const pricesStore = new PricesStore()
