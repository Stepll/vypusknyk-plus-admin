import { Card, Typography } from 'antd'
import { Link } from 'react-router-dom'
import type { AdminOrder } from '../../api/types'
import { authStore } from '../../stores/AuthStore'

/** The buyer comes for the order to Vinnytsia: no parcel, the status «Відправлено» means that it is ready. */
export default function PickupCard({ order }: { order: AdminOrder }) {
  const left = Number((order.total - order.paidAmount).toFixed(2))
  return (
    <Card style={{ borderRadius: 12, marginBottom: 16 }} title={<span style={{ fontSize: 14, fontWeight: 600 }}>Самовивіз</span>}>
      <Typography.Paragraph>
        Коли замовлення готове, поставте статус «Відправлено».{' '}
        {order.email ? 'Покупець отримає лист, що його можна забирати.' : 'Пошти покупця немає, тому зателефонуйте.'}{' '}
        Коли забере, поставте «Доставлено».
      </Typography.Paragraph>
      {left > 0 && <Typography.Paragraph>При отриманні має сплатити {left} ₴.</Typography.Paragraph>}
      <Typography.Text type="secondary">
        Адресу й години покупець бачить у замовленні. Їх задають у{' '}
        {authStore.canOpen('settings.app') ? <Link to="/settings/app">налаштуваннях магазину</Link> : 'налаштуваннях магазину'}.
      </Typography.Text>
    </Card>
  )
}
