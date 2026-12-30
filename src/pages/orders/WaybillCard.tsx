import { useState } from 'react'
import { Alert, Button, Card, Descriptions, Drawer, Form, Input, InputNumber, message, Popconfirm, Radio, Tag } from 'antd'
import { DeleteOutlined, FileAddOutlined, PrinterOutlined, ReloadOutlined } from '@ant-design/icons'
import NovaPoshtaPointSelect, { type NovaPoshtaPoint } from '../../components/nova-poshta/NovaPoshtaPointSelect'
import { createWaybill, deleteWaybill, getWaybillLabel, refreshWaybill, type CreateWaybillRequest } from '../../api/waybills'
import type { AdminOrder } from '../../api/types'

const REFUSED = [102, 103, 105]
const RECEIVED = [9, 10, 11, 106]

const errorText = (e: unknown) => e instanceof Error ? e.message : 'Помилка'

type FormValues = Omit<CreateWaybillRequest, 'cityRef' | 'warehouseRef' | 'city' | 'warehouse'>

interface Props {
  order: AdminOrder
  /** Reloads the order: tracking can also change its status */
  onChanged: () => Promise<void>
}

export default function WaybillCard({ order, onChanged }: Props) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState('')
  const waybill = order.waybill

  async function run(name: string, action: () => Promise<void>) {
    setBusy(name)
    try { await action() } catch (e) { message.error(errorText(e)) } finally { setBusy('') }
  }

  const print = () => {
    // Opened before the request, otherwise the browser blocks it as a pop-up
    const tab = window.open('', '_blank')
    return run('print', async () => {
      try {
        const url = URL.createObjectURL(await getWaybillLabel(order.id))
        if (tab) tab.location.href = url
        else window.location.href = url
        setTimeout(() => URL.revokeObjectURL(url), 60_000)
      } catch (e) {
        tab?.close()
        throw e
      }
    })
  }

  return (
    <Card
      style={{ borderRadius: 12, marginBottom: 16 }}
      title={<span style={{ fontSize: 14, fontWeight: 600 }}>Накладна Нової Пошти</span>}
    >
      {waybill ? (
        <>
          <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
            <Descriptions.Item label="Номер">
              <a href={`https://novaposhta.ua/tracking/${waybill.number}`} target="_blank" rel="noreferrer">{waybill.number}</a>
            </Descriptions.Item>
            <Descriptions.Item label="Статус">
              <Tag
                color={REFUSED.includes(waybill.statusCode) ? 'red' : RECEIVED.includes(waybill.statusCode) ? 'green' : 'blue'}
                style={{ whiteSpace: 'normal' }}
              >
                {waybill.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Післяплата">
              {waybill.afterpayment > 0 ? `${waybill.afterpayment.toFixed(2)} ₴` : 'немає'}
            </Descriptions.Item>
            <Descriptions.Item label="Доставка">{waybill.deliveryCost.toFixed(2)} ₴, платить {waybill.senderPays ? 'магазин' : 'покупець'}</Descriptions.Item>
            {waybill.customerNotifiedAt && (
              <Descriptions.Item label="Лист покупцю">{new Date(waybill.customerNotifiedAt).toLocaleString('uk-UA')}</Descriptions.Item>
            )}
            {waybill.estimatedDelivery && <Descriptions.Item label="Прибуде">{waybill.estimatedDelivery}</Descriptions.Item>}
          </Descriptions>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <Button type="primary" icon={<PrinterOutlined />} loading={busy === 'print'} onClick={print}>Етикетка</Button>
            <Button
              icon={<ReloadOutlined />}
              loading={busy === 'refresh'}
              onClick={() => run('refresh', async () => { await refreshWaybill(order.id); await onChanged() })}
            >
              Оновити статус
            </Button>
            <Popconfirm
              title="Видалити накладну?"
              description="Вона зникне і в кабінеті Нової Пошти."
              okText="Видалити"
              cancelText="Ні"
              onConfirm={() => run('delete', async () => { await deleteWaybill(order.id); await onChanged() })}
            >
              <Button danger icon={<DeleteOutlined />} loading={busy === 'delete'} aria-label="Видалити накладну" />
            </Popconfirm>
          </div>
        </>
      ) : (
        <Button type="primary" icon={<FileAddOutlined />} onClick={() => setOpen(true)}>Створити накладну</Button>
      )}

      <Drawer title={`Накладна для замовлення ${order.orderNumber}`} open={open} onClose={() => setOpen(false)} size={480} destroyOnHidden>
        <WaybillForm order={order} onCreated={async () => { setOpen(false); await onChanged() }} />
      </Drawer>
    </Card>
  )
}

function WaybillForm({ order, onCreated }: { order: AdminOrder; onCreated: () => Promise<void> }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const { cityRef, warehouseRef } = order.delivery
  const [point, setPoint] = useState<NovaPoshtaPoint>({
    cityName: order.delivery.city ?? '',
    warehouseName: order.delivery.warehouse ?? '',
    cityRef: cityRef ?? '',
    warehouseRef: warehouseRef ?? '',
  })

  // The checkout asks for "Прізвище Ім'я По батькові"
  const [lastName = '', firstName = '', ...rest] = order.recipient.fullName.trim().split(/\s+/)
  const total = Math.ceil(order.total)
  const unpaid = Math.max(order.total - order.paidAmount, 0)
  const parcel = order.parcel
  const missing = [...new Set([...(parcel?.noWeight ?? []), ...(parcel?.noSize ?? [])])]
  const awaitingPayment = order.paidAmount < order.requiredPrepayment

  async function submit(values: FormValues) {
    if (!point.warehouseRef) { setError('Оберіть місто й відділення зі списку'); return }
    setSaving(true)
    setError('')
    try {
      await createWaybill(order.id, {
        ...values,
        city: point.cityName,
        warehouse: point.warehouseName,
        cityRef: point.cityRef,
        warehouseRef: point.warehouseRef,
      })
      message.success('Накладну створено')
      await onCreated()
    } catch (e) {
      setError(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  const required = [{ required: true, message: 'Заповніть поле' }]

  return (
    <Form<FormValues>
      layout="vertical"
      onFinish={submit}
      initialValues={{
        lastName, firstName, middleName: rest.join(' '), phone: order.recipient.phone,
        weight: parcel?.weight ?? 2, length: parcel?.length ?? 30, width: parcel?.width ?? 20, height: parcel?.height ?? 12,
        senderPays: order.freeDelivery,
        // A full prepayment is never collected at the branch
        afterpayment: order.requiredPrepayment < order.total ? unpaid : 0,
        declaredValue: total, description: 'Випускна атрибутика',
      }}
    >
      {awaitingPayment && (
        <Alert
          type="warning"
          style={{ marginBottom: 16 }}
          title="Передоплату ще не записано. Якщо гроші прийшли, спершу додайте оплату в замовленні."
        />
      )}
      <Form.Item name="lastName" label="Прізвище" rules={required}><Input /></Form.Item>
      <Form.Item name="firstName" label="Ім'я" rules={required}><Input /></Form.Item>
      <Form.Item name="middleName" label="По батькові"><Input /></Form.Item>
      <Form.Item name="phone" label="Телефон" rules={[{ required: true, pattern: /^\+380\d{9}$/, message: 'Формат: +380XXXXXXXXX' }]}><Input /></Form.Item>

      <Form.Item label="Куди" required>
        {!warehouseRef && (
          <Alert
            type="warning"
            style={{ marginBottom: 8 }}
            title={`Покупець ввів адресу вручну: ${order.delivery.city ?? ''}, ${order.delivery.warehouse ?? ''}. Знайдіть її у списку.`}
          />
        )}
        <NovaPoshtaPointSelect id="waybill" value={point} onChange={setPoint} />
      </Form.Item>

      {parcel && (
        <Alert
          type="info"
          style={{ marginBottom: 16 }}
          title={missing.length === 0
            ? 'Вагу й розміри пораховано за товарами. Звірте їх із готовою посилкою.'
            : `${parcel.weight || parcel.length ? 'Пораховано не все' : 'Вага й розміри приблизні'}: у товарах їх не вказано (${missing.slice(0, 3).join('; ')}${missing.length > 3 ? ` та ще ${missing.length - 3}` : ''}).`}
        />
      )}
      <Form.Item name="weight" label="Вага, кг" rules={required}><InputNumber min={0.1} max={30} step={0.1} style={{ width: '100%' }} /></Form.Item>
      <div style={{ display: 'flex', gap: 8 }}>
        <Form.Item name="length" label="Довжина, см" rules={required}><InputNumber min={1} max={120} precision={0} /></Form.Item>
        <Form.Item name="width" label="Ширина, см" rules={required}><InputNumber min={1} max={120} precision={0} /></Form.Item>
        <Form.Item name="height" label="Висота, см" rules={required}><InputNumber min={1} max={120} precision={0} /></Form.Item>
      </div>
      <Form.Item name="senderPays" label="Доставку платить" extra={order.freeDelivery ? 'Покупцю обіцяна безкоштовна доставка' : undefined}>
        <Radio.Group
          optionType="button"
          options={[{ value: false, label: 'Покупець' }, { value: true, label: 'Магазин' }]}
        />
      </Form.Item>
      <Form.Item
        name="afterpayment"
        label="Післяплата, ₴"
        extra={`Сплачено ${order.paidAmount} з ${order.total} ₴, залишок ${unpaid} ₴`}
        rules={required}
      >
        <InputNumber min={0} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item name="declaredValue" label="Оголошена вартість, ₴" rules={required}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
      <Form.Item name="description" label="Опис відправлення" rules={required}><Input maxLength={100} /></Form.Item>

      {error && <Alert type="error" title={error} style={{ marginBottom: 16 }} />}
      <Button type="primary" htmlType="submit" loading={saving} block>Створити накладну</Button>
    </Form>
  )
}
