import { useState } from 'react'
import { Alert, Button, Card, Descriptions, Form, Input, message, Popconfirm, Typography } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import { setTrackingNumber } from '../../api/orders'
import type { AdminOrder } from '../../api/types'

interface Props {
  order: AdminOrder
  onChanged: () => Promise<void>
}

/** Ukrposhta gives API keys only with a contract, so the parcel is made by hand and its number is typed in here. */
export default function UkrposhtaCard({ order, onChanged }: Props) {
  const [busy, setBusy] = useState(false)
  const number = order.trackingNumber
  // A full prepayment is never collected at the branch
  const afterpayment = order.requiredPrepayment < order.total ? Math.max(order.total - order.paidAmount, 0) : 0
  const awaitingPayment = order.paidAmount < order.requiredPrepayment

  async function save(value: string, done: string) {
    setBusy(true)
    try {
      await setTrackingNumber(order.id, value)
      message.success(done)
      await onChanged()
    } catch (e) {
      message.error(e instanceof Error ? e.message : 'Помилка')
    } finally {
      setBusy(false)
    }
  }

  const rows: [string, string | null][] = [
    ['Отримувач', order.recipient.fullName],
    ['Телефон', order.recipient.phone],
    ['Індекс', order.delivery.postalCode],
    ['Населений пункт', order.delivery.city],
    ['Післяплата, ₴', afterpayment > 0 ? String(Number(afterpayment.toFixed(2))) : null],
  ]

  return (
    <Card
      style={{ borderRadius: 12, marginBottom: 16 }}
      title={<span style={{ fontSize: 14, fontWeight: 600 }}>Посилка Укрпошти</span>}
    >
      {!number && awaitingPayment && (
        <Alert type="warning" style={{ marginBottom: 12 }} title="Передоплату ще не записано. Якщо гроші прийшли, спершу додайте оплату." />
      )}
      <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
        {rows.filter(([, value]) => value).map(([label, value]) => (
          <Descriptions.Item key={label} label={label}>
            <Typography.Text copyable={{ tooltips: ['Скопіювати', 'Скопійовано'] }}>{value!}</Typography.Text>
          </Descriptions.Item>
        ))}
        {afterpayment === 0 && <Descriptions.Item label="Післяплата">немає</Descriptions.Item>}
        <Descriptions.Item label="Доставку платить">{order.freeDelivery ? 'магазин' : 'покупець'}</Descriptions.Item>
        {number && (
          <Descriptions.Item label="Номер посилки">
            <a href={`https://track.ukrposhta.ua/tracking_UA.html?barcode=${number}`} target="_blank" rel="noreferrer">{number}</a>
            <Popconfirm title="Прибрати номер посилки?" okText="Прибрати" cancelText="Ні" onConfirm={() => save('', 'Номер прибрано')}>
              <Button type="text" size="small" danger icon={<DeleteOutlined />} loading={busy} aria-label="Прибрати номер посилки" />
            </Popconfirm>
          </Descriptions.Item>
        )}
      </Descriptions>
      {!number && (
        <Form layout="vertical" style={{ marginTop: 12 }} onFinish={(v: { number: string }) => save(v.number, 'Номер збережено')}>
          <Form.Item
            name="number"
            label="Номер посилки"
            extra={`Після збереження статус стане «Відправлено»${order.email ? ', а покупець отримає лист із номером' : '. Пошти покупця немає, номер повідомте телефоном'}`}
            rules={[{ required: true, whitespace: true, message: 'Впишіть номер із чека Укрпошти' }]}
          >
            <Input placeholder="13 цифр із чека" autoComplete="off" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={busy}>Зберегти номер</Button>
        </Form>
      )}
    </Card>
  )
}
