import { useState } from 'react'
import { Button, Card, Checkbox, DatePicker, Descriptions, Form, Input, InputNumber, message, Popconfirm } from 'antd'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { addOrderPayment, deleteOrderPayment } from '../../api/orders'
import type { AdminOrder } from '../../api/types'
import PaymentTag from './PaymentTag'

const money = (v: number) => `${v.toFixed(2)} ₴`
const errorText = (e: unknown) => e instanceof Error ? e.message : 'Помилка'

interface FormValues {
  amount: number
  paidOn: Dayjs
  note?: string
  notifyCustomer: boolean
}

interface Props {
  order: AdminOrder
  onChanged: () => Promise<void>
}

export default function PaymentCard({ order, onChanged }: Props) {
  const [adding, setAdding] = useState(false)
  const [busy, setBusy] = useState(false)
  const left = order.total - order.paidAmount
  const prepaymentLeft = order.requiredPrepayment - order.paidAmount

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true)
    try {
      await action()
      setAdding(false)
      message.success(done)
      await onChanged()
    } catch (e) {
      message.error(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  const add = (v: FormValues) => run(
    () => addOrderPayment(order.id, { amount: v.amount, paidOn: v.paidOn.format('YYYY-MM-DD'), note: v.note, notifyCustomer: v.notifyCustomer }),
    'Оплату записано',
  )

  return (
    <Card
      style={{ borderRadius: 12, marginBottom: 16 }}
      title={<span style={{ fontSize: 14, fontWeight: 600 }}>Оплата</span>}
      extra={<PaymentTag order={order} />}
    >
      <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
        <Descriptions.Item label="Метод">{order.paymentMethodName || order.payment}</Descriptions.Item>
        {prepaymentLeft > 0 && prepaymentLeft < left && (
          <Descriptions.Item label="Чекаємо передоплату">{money(prepaymentLeft)}</Descriptions.Item>
        )}
        <Descriptions.Item label="Сплачено">{money(order.paidAmount)} з {money(order.total)}</Descriptions.Item>
        {left > 0 && <Descriptions.Item label="Залишок">{money(left)}</Descriptions.Item>}
        {order.comment && <Descriptions.Item label="Коментар">{order.comment}</Descriptions.Item>}
      </Descriptions>

      {order.payments.map(p => (
        <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid #f0f0f0', padding: '8px 0' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>{money(p.amount)}</strong>, {dayjs(p.paidOn).format('DD.MM.YYYY')}
            <div style={{ color: '#8c8c8c', fontSize: 12, overflowWrap: 'anywhere' }}>
              {[p.note, p.adminName].filter(Boolean).join(' · ')}
            </div>
          </div>
          <Popconfirm
            title="Видалити цю оплату?"
            okText="Видалити"
            cancelText="Ні"
            onConfirm={() => run(() => deleteOrderPayment(order.id, p.id), 'Оплату видалено')}
          >
            <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label="Видалити оплату" />
          </Popconfirm>
        </div>
      ))}

      {adding ? (
        <Form<FormValues>
          layout="vertical"
          style={{ marginTop: 12 }}
          onFinish={add}
          initialValues={{ amount: prepaymentLeft > 0 ? prepaymentLeft : left, paidOn: dayjs(), notifyCustomer: !!order.email }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <Form.Item name="amount" label="Сума, ₴" rules={[{ required: true, message: 'Вкажіть суму' }]} style={{ flex: 1 }}>
              <InputNumber min={0.01} max={left} precision={2} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="paidOn" label="Дата" rules={[{ required: true, message: 'Вкажіть дату' }]} style={{ flex: 1 }}>
              <DatePicker format="DD.MM.YYYY" allowClear={false} disabledDate={d => d.isAfter(dayjs(), 'day')} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="note" label="Нотатка"><Input maxLength={300} placeholder="Від кого, номер платежу" /></Form.Item>
          <Form.Item name="notifyCustomer" valuePropName="checked">
            <Checkbox disabled={!order.email}>{order.email ? 'Надіслати лист покупцю' : 'Покупець не вказав пошту'}</Checkbox>
          </Form.Item>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button type="primary" htmlType="submit" loading={busy}>Записати</Button>
            <Button onClick={() => setAdding(false)}>Скасувати</Button>
          </div>
        </Form>
      ) : left > 0 && !order.isDraft && (
        <Button icon={<PlusOutlined />} style={{ marginTop: 12 }} onClick={() => setAdding(true)}>Додати оплату</Button>
      )}
    </Card>
  )
}
