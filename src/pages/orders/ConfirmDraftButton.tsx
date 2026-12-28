import { useState } from 'react'
import { Button, message, Popconfirm } from 'antd'
import type { ButtonProps } from 'antd'
import { confirmOrder } from '../../api/orders'
import type { AdminOrder } from '../../api/types'

interface Props {
  order: AdminOrder
  onDone: () => Promise<void>
  size?: ButtonProps['size']
}

export default function ConfirmDraftButton({ order, onDone, size }: Props) {
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await confirmOrder(order.id)
      message.success('Замовлення прийнято')
      await onDone()
    } catch (e) {
      message.error(e instanceof Error ? e.message : 'Помилка')
    } finally {
      setBusy(false)
    }
  }

  return (
    // The popup is a child of the table row in React, so its clicks would open the order
    <span onClick={e => e.stopPropagation()}>
      <Popconfirm
        title="Підтвердити замовлення?"
        description={(
          <div style={{ maxWidth: 260 }}>
            Спершу звірте з покупцем імена, дизайн і доставку.{' '}
            {order.email ? 'Після підтвердження покупець отримає лист про оплату.' : 'Пошти покупець не вказав, лист не піде.'}
          </div>
        )}
        okText="Підтвердити"
        cancelText="Ні"
        onConfirm={confirm}
      >
        <Button type="primary" size={size} loading={busy}>Підтвердити</Button>
      </Popconfirm>
    </span>
  )
}
