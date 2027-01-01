import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Dropdown, Input, message, Modal, Spin, Tooltip } from 'antd'
import { CommentOutlined, SwapOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { getOrderBoard, updateOrderStatus } from '../../api/orders'
import type { OrderBoardCard, OrderBoardColumn } from '../../api/types'
import OrdersHeader from './OrdersHeader'
import PaymentTag from './PaymentTag'
import './OrderBoardPage.css'

const REFRESH_MS = 60_000
const ITEMS_SHOWN = 3
/** Same names as in CustomerNotifier on the server: moving here writes to the buyer */
const PRODUCTION = 'Виробництво'
const SHIPPED = 'Відправлено'

const errorText = (e: unknown) => e instanceof Error ? e.message : 'Помилка'

/** What the admin should know before the move; empty when there is nothing to warn about */
function warnings(order: OrderBoardCard, to: string): string[] {
  if (to !== PRODUCTION && to !== SHIPPED) return []
  const list: string[] = []
  if (order.paidAmount < order.requiredPrepayment)
    list.push(`Передоплати ще немає: сплачено ${order.paidAmount} з ${order.requiredPrepayment} грн.`)
  if (to === SHIPPED && order.pickup)
    list.push('Самовивіз: це означає, що замовлення готове і його можна забирати.')
  else if (to === SHIPPED && !order.hasParcel)
    list.push('У замовлення немає накладної або номера посилки.')
  if (order.hasEmail && !(to === SHIPPED && order.hasParcel))
    list.push('Покупець отримає про це лист, якщо ще не отримував.')
  return list
}

const matches = (order: OrderBoardCard, query: string) =>
  `${order.orderNumber} ${order.customerName} ${order.city ?? ''} ${order.items.map(i => i.name).join(' ')}`.toLowerCase().includes(query)

export default function OrderBoardPage() {
  const [modal, modalHolder] = Modal.useModal()
  const [columns, setColumns] = useState<OrderBoardColumn[] | null>(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [dragged, setDragged] = useState<OrderBoardCard | null>(null)
  const [over, setOver] = useState<number | null>(null)
  // A list requested before a move must not put the card back
  const request = useRef(0)
  const busy = useRef(false)

  const load = useCallback(async () => {
    const current = ++request.current
    try {
      const data = await getOrderBoard()
      if (current !== request.current) return
      setColumns(data)
      setError('')
    } catch (e) {
      if (current === request.current) setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    const refresh = () => { if (!document.hidden && !busy.current) void load() }
    refresh()
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [load])

  const save = async (order: OrderBoardCard, to: OrderBoardColumn) => {
    busy.current = true
    request.current++
    setColumns(cols => cols && cols.map(c => {
      const rest = c.orders.filter(o => o.id !== order.id)
      return { ...c, orders: c.id === to.id ? [order, ...rest] : rest }
    }))
    try {
      await updateOrderStatus(order.id, to.name)
      message.success(`${order.orderNumber}: ${to.name}`)
    } catch (e) {
      message.error(errorText(e))
    } finally {
      busy.current = false
      await load()
    }
  }

  const move = (order: OrderBoardCard, to: OrderBoardColumn) => {
    if (to.orders.some(o => o.id === order.id)) return
    const notes = warnings(order, to.name)
    if (notes.length === 0) return void save(order, to)
    modal.confirm({
      title: `${order.orderNumber}: перенести у «${to.name}»?`,
      content: notes.map(n => <p key={n} style={{ margin: '4px 0' }}>{n}</p>),
      okText: 'Перенести',
      cancelText: 'Скасувати',
      onOk: () => { void save(order, to) },
    })
  }

  const accept = (e: React.DragEvent, columnId: number) => {
    if (!dragged) return
    e.preventDefault()
    setOver(columnId)
  }

  const drop = (to: OrderBoardColumn) => {
    setOver(null)
    setDragged(null)
    if (dragged) move(dragged, to)
  }

  const query = search.trim().toLowerCase()

  return (
    <div>
      {modalHolder}
      <OrdersHeader view="board">
        <Input.Search allowClear placeholder="Номер, клієнт, місто, товар" style={{ width: 260 }}
          value={search} onChange={e => setSearch(e.target.value)} />
      </OrdersHeader>

      {error && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={`Дошку не оновлено: ${error}`}
        action={<Button size="small" onClick={() => void load()}>Спробувати ще</Button>} />}
      {!columns && !error && <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>}

      {columns && (
        <div className="order-board">
          {columns.map(column => {
            const orders = query ? column.orders.filter(o => matches(o, query)) : column.orders
            return (
              <section
                key={column.id}
                aria-label={column.name}
                className={`order-board__column${over === column.id ? ' order-board__column--over' : ''}`}
                style={{ '--status-color': column.color } as React.CSSProperties}
                // A quick throw may give only "enter" without "over"
                onDragEnter={e => accept(e, column.id)}
                onDragOver={e => accept(e, column.id)}
                onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(o => o === column.id ? null : o) }}
                onDrop={e => { e.preventDefault(); drop(column) }}
              >
                <div className="order-board__head">
                  {column.name}
                  <span className="order-board__count">{orders.length}</span>
                  {column.isFinal && <span className="order-card__muted" style={{ fontWeight: 400, marginLeft: 'auto' }}>за 2 тижні</span>}
                </div>
                <div className="order-board__list">
                  {orders.length === 0 && <div className="order-board__empty">{query ? 'Нічого не знайдено' : 'Немає замовлень'}</div>}
                  {orders.map(order => (
                    <article
                      key={order.id}
                      className={`order-card${dragged?.id === order.id ? ' order-card--dragging' : ''}`}
                      draggable
                      onDragStart={e => {
                        e.dataTransfer.effectAllowed = 'move'
                        e.dataTransfer.setData('text/plain', order.orderNumber)
                        busy.current = true
                        setDragged(order)
                      }}
                      onDragEnd={() => { busy.current = false; setDragged(null); setOver(null) }}
                    >
                      <div className="order-card__row">
                        <Link to={`/orders/${order.id}`} state={{ from: '/orders/board' }} draggable={false}>{order.orderNumber}</Link>
                        <Dropdown
                          trigger={['click']}
                          menu={{
                            items: columns.filter(c => c.id !== column.id).map(c => ({ key: c.id, label: c.name })),
                            onClick: ({ key }) => move(order, columns.find(c => String(c.id) === key)!),
                          }}
                        >
                          <Button size="small" type="text" icon={<SwapOutlined />} aria-label={`Перенести ${order.orderNumber}`} />
                        </Dropdown>
                      </div>
                      <div className="order-card__customer">{order.customerName}</div>
                      <div className="order-card__items">
                        {order.items.slice(0, ITEMS_SHOWN).map((i, n) => <div key={n}>{i.name}, {i.quantity} шт.</div>)}
                        {order.items.length > ITEMS_SHOWN && <div className="order-card__muted">і ще позицій: {order.items.length - ITEMS_SHOWN}</div>}
                      </div>
                      <div className="order-card__row">
                        <strong>{order.total} грн</strong>
                        <PaymentTag order={order} />
                      </div>
                      <div className="order-card__row order-card__muted" style={{ marginTop: 6 }}>
                        <span>{new Date(order.createdAt).toLocaleDateString('uk-UA')} · {order.deliveryMethodName}{order.city ? `, ${order.city}` : ''}</span>
                        {order.comment && <Tooltip title={order.comment}><CommentOutlined aria-label="Коментар покупця" /></Tooltip>}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
