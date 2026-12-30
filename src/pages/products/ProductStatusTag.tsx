import { Tag } from 'antd'
import { PRODUCT_STATUS, statusOf } from '../../constants/productStatus'
import type { StatusFlags } from '../../constants/productStatus'

const COLORS = { active: 'green', hidden: undefined, removed: 'red' }

export default function ProductStatusTag({ product }: { product: StatusFlags }) {
  const status = statusOf(product)
  return <Tag color={COLORS[status]}>{PRODUCT_STATUS[status]}</Tag>
}
