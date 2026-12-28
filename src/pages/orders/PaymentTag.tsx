import { Tag } from 'antd'
import type { AdminOrder } from '../../api/types'

/** How much of the order is paid, in one word */
export default function PaymentTag({ order }: { order: Pick<AdminOrder, 'total' | 'paidAmount' | 'requiredPrepayment'> & { isDraft?: boolean } }) {
  const { total, paidAmount, requiredPrepayment } = order
  if (order.isDraft) return null // nobody is asked to pay for a draft
  if (paidAmount >= total) return <Tag color="green">Оплачено</Tag>
  if (paidAmount < requiredPrepayment) return <Tag color="orange">{paidAmount > 0 ? 'Сплачено частково' : 'Чекає оплати'}</Tag>
  return requiredPrepayment > 0
    ? <Tag color="blue">Передоплата є</Tag>
    : <Tag>При отриманні</Tag>
}
