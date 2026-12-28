import { useEffect, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Checkbox, Table, Tag, Select } from 'antd'
import { useNavigate } from 'react-router-dom'
import { ordersStore } from '../../stores/OrdersStore'
import { getOrderStatuses } from '../../api/orderStatuses'
import { ORDER_SOURCES } from '../../api/orders'
import type { AdminOrder, OrderSource, OrderStatusResponse } from '../../api/types'
import ConfirmDraftButton from './ConfirmDraftButton'
import OrdersHeader from './OrdersHeader'
import PaymentTag from './PaymentTag'

function statusColor(hex: string): string {
  return hex
}

const OrdersPage = observer(() => {
  const navigate = useNavigate()
  const [statuses, setStatuses] = useState<OrderStatusResponse[]>([])

  useEffect(() => {
    ordersStore.fetchOrders()
    getOrderStatuses().then(setStatuses).catch(() => {})
  }, [])

  const statusMap = Object.fromEntries(statuses.map(s => [s.name, s]))

  const filterOptions = [
    { value: '', label: 'Всі статуси' },
    ...statuses.map(s => ({ value: s.name, label: s.name })),
  ]

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70, responsive: ['md' as const] },
    { title: '№', dataIndex: 'orderNumber', key: 'orderNumber', width: 80 },
    {
      title: 'Клієнт',
      key: 'client',
      render: (_: unknown, r: AdminOrder) => (
        <>
          {r.isAnonymous ? r.email ?? 'Гість' : r.recipient.fullName}
          {/* These columns are off the screen on a phone */}
          <div className="phone-show" style={{ marginTop: 4 }}>
            <strong style={{ marginRight: 8 }}>{r.total} грн</strong>
            <PaymentTag order={r} />
            <span style={{ color: '#8c8c8c', marginLeft: 8 }}>{r.status}</span>
            {r.source !== 'site' && <Tag style={{ marginLeft: 8 }}>{ORDER_SOURCES[r.source]}</Tag>}
          </div>
        </>
      ),
    },
    {
      title: 'Сума',
      dataIndex: 'total',
      key: 'total',
      render: (v: number) => <strong>{v} грн</strong>,
    },
    {
      title: 'Оплата',
      key: 'payment',
      render: (_: unknown, r: AdminOrder) => <PaymentTag order={r} />,
    },
    {
      title: 'Джерело',
      dataIndex: 'source',
      key: 'source',
      render: (v: OrderSource) => v === 'site' ? ORDER_SOURCES.site : <Tag color="geekblue">{ORDER_SOURCES[v]}</Tag>,
    },
    {
      title: 'Знижка',
      key: 'discount',
      render: (_: unknown, r: AdminOrder) => {
        const tags = []
        if (r.promotionDiscount > 0)
          tags.push(
            <Tag key="promo" color="green" style={{ marginBottom: 2 }}>
              −{r.promotionDiscount} грн
            </Tag>
          )
        if (r.promoCodeDiscount > 0)
          tags.push(
            <Tag key="code" color="purple" style={{ marginBottom: 2 }}>
              −{r.promoCodeDiscount} грн
            </Tag>
          )
        return tags.length > 0 ? <div>{tags}</div> : <span style={{ color: '#d9d9d9' }}>—</span>
      },
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => {
        const st = statusMap[s]
        return st
          ? <Tag style={{ color: '#fff', background: statusColor(st.color), border: 'none' }}>{s}</Tag>
          : <Tag>{s}</Tag>
      },
    },
    {
      title: 'Змінити статус',
      key: 'actions',
      render: (_: unknown, r: AdminOrder) => r.isDraft ? (
        <ConfirmDraftButton order={r} size="small" onDone={() => ordersStore.fetchOrders()} />
      ) : (
        <Select
          size="small"
          value={r.status}
          style={{ width: 160 }}
          options={statuses.filter(s => !s.isDraft).map(s => ({ value: s.name, label: s.name }))}
          onChange={val => ordersStore.updateStatus(r.id, val)}
          onClick={e => e.stopPropagation()}
        />
      ),
    },
    {
      title: 'Дата',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => new Date(v).toLocaleDateString('uk-UA'),
    },
  ]

  return (
    <div>
      <OrdersHeader view="list">
        <Checkbox checked={ordersStore.awaitingPayment} onChange={e => ordersStore.setAwaitingPayment(e.target.checked)}>
          Чекає оплати
        </Checkbox>
        <Select<OrderSource | ''>
          value={ordersStore.sourceFilter}
          options={[{ value: '', label: 'Всі джерела' }, ...Object.entries(ORDER_SOURCES).map(([value, label]) => ({ value: value as OrderSource, label }))]}
          style={{ width: 150 }}
          onChange={val => ordersStore.setSourceFilter(val)}
          aria-label="Джерело замовлення"
        />
        <Select
          value={ordersStore.statusFilter}
          options={filterOptions}
          style={{ width: 180 }}
          onChange={val => ordersStore.setStatusFilter(val)}
          placeholder="Фільтр за статусом"
        />
      </OrdersHeader>
      <Table
        rowKey="id"
        dataSource={ordersStore.orders}
        columns={columns}
        loading={ordersStore.loading}
        pagination={{
          current: ordersStore.page,
          pageSize: ordersStore.pageSize,
          total: ordersStore.total,
          onChange: p => ordersStore.setPage(p),
        }}
        onRow={record => ({ onClick: () => navigate(`/orders/${record.id}`), style: { cursor: 'pointer' } })}
      />
    </div>
  )
})

export default OrdersPage
