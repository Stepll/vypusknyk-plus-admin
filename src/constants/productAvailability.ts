import type { ProductAvailability } from '../api/types'

export const PRODUCT_AVAILABILITY: Record<ProductAvailability, string> = {
  in_stock: 'В наявності',
  made_to_order: 'Під замовлення',
  out_of_stock: 'Немає в наявності',
}
