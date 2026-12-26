import { useEffect, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Checkbox, Table, Tag, Select } from 'antd'
import { ShoppingCartOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { ordersStore } from '../../stores/OrdersStore'
import { getOrderStatuses } from '../../api/orderStatuses'
import type { AdminOrder, OrderStatusResponse } from '../../api/types'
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
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: '№', dataIndex: 'orderNumber', key: 'orderNumber', width: 80 },
    {
      title: 'Клієнт',
      key: 'client',
      render: (_: unknown, r: AdminOrder) =>
        r.isAnonymous ? r.email ?? 'Гість' : r.recipient.fullName,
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
      render: (_: unknown, r: AdminOrder) => (
        <Select
          size="small"
          value={r.status}
          style={{ width: 160 }}
          options={statuses.map(s => ({ value: s.name, label: s.name }))}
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
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
          }}>
            <ShoppingCartOutlined />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Замовлення</h2>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Управління замовленнями клієнтів</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Checkbox checked={ordersStore.awaitingPayment} onChange={e => ordersStore.setAwaitingPayment(e.target.checked)}>
            Чекає оплати
          </Checkbox>
          <Select
            value={ordersStore.statusFilter}
            options={filterOptions}
            style={{ width: 180 }}
            onChange={val => ordersStore.setStatusFilter(val)}
            placeholder="Фільтр за статусом"
          />
        </div>
      </div>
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
