export type ProductStatus = 'active' | 'hidden' | 'removed'

/** Hidden: not on the site. Removed: not in the list of products either. Both can be undone */
export const PRODUCT_STATUS: Record<ProductStatus, string> = {
  active: 'Активний',
  hidden: 'Прихований',
  removed: 'Видалений',
}

export interface StatusFlags {
  isDeleted: boolean
  isRemoved: boolean
}

export const statusOf = (p: StatusFlags): ProductStatus => (!p.isDeleted ? 'active' : p.isRemoved ? 'removed' : 'hidden')

export const flagsOf = (status: ProductStatus): StatusFlags => ({
  isDeleted: status !== 'active',
  isRemoved: status === 'removed',
})
