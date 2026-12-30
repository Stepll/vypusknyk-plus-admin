import { makeAutoObservable, runInAction } from 'mobx'
import * as api from '../api/products'
import type { AdminProduct } from '../api/types'

class ProductsStore {
  products: AdminProduct[] = []
  total = 0
  page = 1
  pageSize = 20
  /** null shows all products, otherwise only the hidden or only the active ones */
  hidden: boolean | null = null
  search = ''
  loading = false
  error: string | null = null

  constructor() {
    makeAutoObservable(this)
  }

  async fetchProducts() {
    this.loading = true
    this.error = null
    try {
      const data = await api.getProducts(this.page, this.pageSize, this.hidden, this.search)
      // The last page may be gone after its products got another status
      const lastPage = Math.max(1, Math.ceil(data.total / this.pageSize))
      if (this.page > lastPage) return this.setPage(lastPage)
      runInAction(() => {
        this.products = data.items
        this.total = data.total
      })
    } catch (e) {
      runInAction(() => { this.error = (e as Error).message })
    } finally {
      runInAction(() => { this.loading = false })
    }
  }

  async deleteProduct(id: number) {
    await api.deleteProduct(id)
    await this.fetchProducts()
  }

  async setHidden(ids: number[], hidden: boolean) {
    const { changed } = await api.setProductsStatus(ids, hidden)
    await this.fetchProducts()
    return changed
  }

  /** Every product that matches the filter, not only this page */
  async allIds() {
    return (await api.getProducts(1, this.total, this.hidden, this.search)).items.map(p => p.id)
  }

  setPage(page: number, pageSize = this.pageSize): Promise<void> {
    this.page = pageSize === this.pageSize ? page : 1
    this.pageSize = pageSize
    return this.fetchProducts()
  }

  setSearch(search: string) {
    this.search = search.trim()
    return this.setPage(1)
  }

  setHiddenFilter(hidden: boolean | null) {
    this.hidden = hidden
    return this.setPage(1)
  }
}

export const productsStore = new ProductsStore()
