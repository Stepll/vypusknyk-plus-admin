import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  Alert, Button, Card, Col, Row, Select, Tag, Spin, message, Descriptions,
} from 'antd'
import {
  ArrowLeftOutlined, ShoppingOutlined, DownOutlined, RightOutlined,
} from '@ant-design/icons'
import { getOrder, ORDER_SOURCES, updateOrderStatus } from '../../api/orders'
import { getOrderItemCorel } from '../../api/corel'
import { VISIT_CHANNELS } from '../../api/metrics'
import CorelButton from '../../components/corel/CorelButton'
import ConfirmDraftButton from './ConfirmDraftButton'
import PaymentCard from './PaymentCard'
import PickupCard from './PickupCard'
import UkrposhtaCard from './UkrposhtaCard'
import WaybillCard from './WaybillCard'
import { getOrderStatuses } from '../../api/orderStatuses'
import type { AdminOrder, AdminOrderItem, BadgeCustomization, CertificateCustomization, NamesData, RibbonCustomization, OrderStatusResponse } from '../../api/types'
import { PRODUCT_COLORS } from '../../constants/productColors'
import { MATERIALS, PRINT_TYPES } from '../../constants/ribbonRules'
import { useRibbonEmblems } from '../../hooks/useRibbonEmblems'
import { useRibbonFonts } from '../../hooks/useRibbonFonts'
import { authStore } from '../../stores/AuthStore'

const EMAIL_LABELS: Record<string, string> = {
  confirmation: 'Замовлення прийнято',
  production:   'Почали виготовляти',
  shipped:      'Відправлено',
  tracking:     'Номер посилки',
  payment:      'Оплату отримано',
}

const DELIVERY_LABELS: Record<string, string> = {
  'nova-poshta': 'Нова Пошта',
  'ukrposhta':   'Укрпошта',
  'pickup':      'Самовивіз',
}

const TEXT_COLORS: Record<string, string> = { white: 'Білий', black: 'Чорний', gold: 'Золотий', yellow: 'Жовтий' }

const labelOf = (list: { value: string; label: string }[], value: string) => list.find(x => x.value === value)?.label ?? value

function RibbonDetails({ rc }: { rc: RibbonCustomization }) {
  const { emblems, emblemName } = useRibbonEmblems()
  const { fontName } = useRibbonFonts()
  const picture = emblems.find(e => e.sortOrder === rc.emblemKey)?.svgUrlLeft
  const rows = [
    rc.designName   && ['Дизайн',           rc.designName],
    rc.mainText     && ['Основний текст',    rc.mainText],
    rc.school       && ['Школа',             rc.school],
    rc.color        && ['Колір',             PRODUCT_COLORS[rc.color] ?? rc.color],
    rc.material     && ['Матеріал',          labelOf(MATERIALS, rc.material)],
    rc.printType    && ['Тип друку',         labelOf(PRINT_TYPES, rc.printType)],
    rc.textColor    && ['Колір тексту',      TEXT_COLORS[rc.textColor] ?? rc.textColor],
    rc.extraTextColor && ['Колір імені, класу і школи', TEXT_COLORS[rc.extraTextColor] ?? rc.extraTextColor],
    rc.font         && ['Шрифт',             fontName(rc.font)],
    emblems.length > 0 && ['Емблема', (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {emblemName(rc.emblemKey)}
        {picture && <img src={picture} alt="" style={{ width: 36, height: 36, padding: 2, objectFit: 'contain', background: '#b9c6dc', borderRadius: 4 }} />}
      </span>
    )],
    rc.comment      && ['Коментар',          rc.comment],
  ].filter(Boolean) as [string, ReactNode][]

  return <DetailRows rows={rows} />
}

function DetailRows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 16px', padding: '10px 0 4px' }}>
      {rows.filter(([, value]) => value).map(([label, value]) => (
        <Fragment key={label}>
          <span style={{ color: '#8c8c8c', fontSize: 13, whiteSpace: 'nowrap' }}>{label}:</span>
          <span style={{ fontSize: 13, whiteSpace: 'pre-wrap' }}>{value}</span>
        </Fragment>
      ))}
    </div>
  )
}

function BadgeDetails({ bc }: { bc: BadgeCustomization }) {
  return (
    <>
      <DetailRows rows={[
        ['Дизайн', bc.designName],
        ['Розмір', bc.sizeLabel],
        ['Текст зверху', bc.topText],
        ['Текст знизу', bc.bottomText],
        ['Колір тексту', bc.textColorHex],
        ['Шрифт', `${bc.fontSlug}, ${bc.fontSize}`],
        ['Імена', bc.names?.join('\n')],
        ['Місце імені', bc.names?.length ? (bc.namesTextPosition === 'top' ? 'Зверху' : 'Знизу') : ''],
        ['Коментар', bc.comment],
      ]} />
      {bc.photoUrl && (
        <a href={bc.photoUrl} download={`badge-${bc.designName}`}>
          <img src={bc.photoUrl} alt="Фото для значка" style={{ maxWidth: 160, maxHeight: 160, borderRadius: 8, margin: '6px 0' }} />
        </a>
      )}
    </>
  )
}

function CertificateDetails({ cc }: { cc: CertificateCustomization }) {
  return (
    <DetailRows rows={[
      ['Дизайн', cc.designName],
      ['Шаблон', cc.templateName],
      ['Папір', cc.paperTypeName],
      ['Орієнтація', cc.orientation === 'landscape' ? 'Альбомна' : 'Книжкова'],
      ['Заголовок', cc.title],
      ['Текст', cc.bodyText],
      ['Від кого', cc.organization],
      ['Рік', cc.year],
      ['Підписант', [cc.signerName, cc.signerTitle].filter(Boolean).join(', ')],
      ['2-й підписант', [cc.signer2Name, cc.signer2Title].filter(Boolean).join(', ')],
      ['Додатковий текст', cc.additionalText],
      ['Шрифт', cc.fontFamily],
      ['Імена', cc.names?.join('\n')],
      ['Коментар', cc.comment],
    ]} />
  )
}

function NamesDetails({ nd }: { nd: NamesData }) {
  return (
    <div style={{ padding: '10px 0 4px' }}>
      {nd.school && (
        <div style={{ marginBottom: 8, fontSize: 13 }}>
          <span style={{ color: '#8c8c8c' }}>Школа: </span>{nd.school}
        </div>
      )}
      {nd.groups.map((g, i) => (
        <div key={i} style={{ marginBottom: 6 }}>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{g.className}</div>
          <div style={{ fontSize: 12, color: '#595959', whiteSpace: 'pre-wrap', paddingLeft: 8 }}>
            {g.names}
          </div>
        </div>
      ))}
    </div>
  )
}

function OrderItemRow({ item, order }: { item: AdminOrderItem; order: AdminOrder }) {
  const [expanded, setExpanded] = useState(false)
  const hasDetails = !!(item.ribbonCustomization || item.badgeCustomization || item.certificateCustomization || item.namesData)
  const subtotal = item.quantity * item.price

  return (
    <div style={{ borderBottom: '1px solid #f0f0f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0' }}>
        {hasDetails ? (
          <Button
            type="text"
            size="small"
            icon={expanded ? <DownOutlined style={{ fontSize: 10 }} /> : <RightOutlined style={{ fontSize: 10 }} />}
            onClick={() => setExpanded(v => !v)}
            style={{ width: 24, minWidth: 24, padding: 0, color: '#059669' }}
          />
        ) : (
          <div style={{ width: 24 }} />
        )}
        <div style={{ flex: 1, fontSize: 14 }}>
          {item.productId ? <Link to={`/products/${item.productId}`}>{item.name}</Link> : item.name}
          {item.sku && <span style={{ color: '#8c8c8c', fontSize: 12, marginLeft: 8 }}>арт. {item.sku}</span>}
          {(item.ribbonCustomization || item.badgeCustomization || item.certificateCustomization) && (
            <Tag color="green" style={{ marginLeft: 8, fontSize: 11 }}>Конструктор</Tag>
          )}
          {item.namesData && (
            <Tag color="blue" style={{ marginLeft: 4, fontSize: 11 }}>Імена</Tag>
          )}
          {item.hasCorel === true && (
            <div style={{ marginTop: 4 }}>
              <CorelButton
                size="small"
                load={() => getOrderItemCorel(order.id, item.id)}
                fileName={`${order.orderNumber} ${item.ribbonCustomization?.designName || item.name}`}
              />
            </div>
          )}
          {item.hasCorel === false && authStore.canOpen('products') && (
            <div style={{ fontSize: 12 }}>
              <Link to={`/products/${item.productId}`} style={{ color: '#8c8c8c' }}>Виберіть шаблон Corel, щоб мати файл для друку</Link>
            </div>
          )}
        </div>
        <span style={{ color: '#8c8c8c', fontSize: 13, width: 60, textAlign: 'center' }}>
          × {item.quantity}
        </span>
        <span className="phone-hide" style={{ fontSize: 13, width: 80, textAlign: 'right', color: '#8c8c8c' }}>
          {item.price.toFixed(2)} ₴
        </span>
        <span style={{ fontSize: 14, fontWeight: 600, width: 90, textAlign: 'right', whiteSpace: 'nowrap' }}>
          {subtotal.toFixed(2)} ₴
        </span>
      </div>

      {expanded && hasDetails && (
        <div style={{
          marginLeft: 32, marginBottom: 12, background: '#fafafa',
          borderRadius: 8, padding: '4px 12px',
        }}>
          {item.ribbonCustomization && <RibbonDetails rc={item.ribbonCustomization} />}
          {item.badgeCustomization && <BadgeDetails bc={item.badgeCustomization} />}
          {item.certificateCustomization && <CertificateDetails cc={item.certificateCustomization} />}
          {item.namesData && <NamesDetails nd={item.namesData} />}
        </div>
      )}
    </div>
  )
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const back = (useLocation().state as { from?: string } | null)?.from ?? '/orders'
  const [order, setOrder] = useState<AdminOrder | null>(null)
  const [statuses, setStatuses] = useState<OrderStatusResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [statusUpdating, setStatusUpdating] = useState(false)

  useEffect(() => {
    Promise.all([
      getOrder(Number(id)),
      getOrderStatuses(),
    ])
      .then(([o, s]) => { setOrder(o); setStatuses(s) })
      .catch(() => { message.error('Не вдалося завантажити замовлення'); navigate('/orders') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  const statusMap = Object.fromEntries(statuses.map(s => [s.name, s]))

  const handleStatusChange = async (status: string) => {
    if (!order) return
    setStatusUpdating(true)
    try {
      await updateOrderStatus(order.id, status)
      setOrder(o => o ? { ...o, status } : o)
      message.success('Статус оновлено')
    } catch {
      message.error('Помилка оновлення статусу')
    } finally {
      setStatusUpdating(false)
    }
  }

  const reload = async () => setOrder(await getOrder(Number(id)))

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>
  }

  if (!order) return null

  const createdAt = new Date(order.createdAt).toLocaleString('uk-UA', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate(back)} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
          }}>
            <ShoppingOutlined />
          </div>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 8px' }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>
                Замовлення #{order.orderNumber}
              </h2>
              {statusMap[order.status]
                ? <Tag style={{ color: '#fff', background: statusMap[order.status].color, border: 'none', margin: 0 }}>{order.status}</Tag>
                : <Tag style={{ margin: 0 }}>{order.status}</Tag>
              }
            </div>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>{createdAt} · {ORDER_SOURCES[order.source]}{order.channel && order.channel !== 'direct' && ` · прийшли з: ${VISIT_CHANNELS[order.channel] ?? order.channel}`}{order.fromAd && order.channel !== 'google_ads' && ' · раніше натискали на рекламу Google'}</p>
          </div>
        </div>
        {!order.isDraft && <Select
          value={order.status}
          options={statuses.filter(s => !s.isDraft).map(s => ({ value: s.name, label: s.name }))}
          onChange={handleStatusChange}
          loading={statusUpdating}
          style={{ width: 180 }}
          size="large"
        />}
      </div>

      {order.isDraft && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 24 }}
          title="Це чернетка: замовлення зібрав AI-помічник"
          description={(
            <>
              <p style={{ margin: '0 0 12px' }}>
                Покупець ще нічого не підтвердив. Записати оплату, створити накладну або почати виробництво можна після підтвердження.
              </p>
              <ConfirmDraftButton order={order} onDone={reload} />
            </>
          )}
        />
      )}

      <Row gutter={24} align="top">
        {/* Left — items */}
        <Col xs={24} lg={16}>
          <Card
            style={{ borderRadius: 12 }}
            title={<span style={{ fontSize: 14, fontWeight: 600 }}>Позиції замовлення</span>}
          >
            {/* Table header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              paddingBottom: 8, borderBottom: '2px solid #f0f0f0',
              color: '#8c8c8c', fontSize: 12, fontWeight: 600,
            }}>
              <div style={{ width: 24 }} />
              <div style={{ flex: 1 }}>Назва</div>
              <div style={{ width: 60, textAlign: 'center' }}>К-сть</div>
              <div className="phone-hide" style={{ width: 80, textAlign: 'right' }}>Ціна</div>
              <div style={{ width: 90, textAlign: 'right' }}>Сума</div>
            </div>

            {order.items.map(item => (
              <OrderItemRow key={item.id} item={item} order={order} />
            ))}

            {/* Subtotal + discounts + total */}
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12, marginTop: 4 }}>
              {/* Subtotal (before discounts) */}
              {(order.promotionDiscount > 0 || order.promoCodeDiscount > 0) && (() => {
                const subtotal = order.total + order.promotionDiscount + order.promoCodeDiscount
                return (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: '#8c8c8c' }}>Сума без знижок:</span>
                    <span style={{ fontSize: 13, color: '#8c8c8c', width: 110, textAlign: 'right' }}>
                      {subtotal.toFixed(2)} ₴
                    </span>
                  </div>
                )
              })()}

              {/* Promotion discount */}
              {order.promotionDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginBottom: 6 }}>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 13, color: '#059669' }}>
                      Акція «{order.promotionName}»
                    </span>
                    {order.promotionDiscountType && order.promotionDiscountValue != null && (
                      <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 6 }}>
                        ({order.promotionDiscountType === 'Percentage'
                          ? `${order.promotionDiscountValue}%`
                          : `${order.promotionDiscountValue} ₴`})
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 13, color: '#059669', fontWeight: 600, width: 110, textAlign: 'right' }}>
                    −{order.promotionDiscount.toFixed(2)} ₴
                  </span>
                </div>
              )}

              {/* Promo code discount */}
              {order.promoCodeDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginBottom: 6 }}>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 13, color: '#7c3aed' }}>
                      Промокод «{order.promoCodeDisplayName}»
                    </span>
                    {order.promoCodeDiscountType && order.promoCodeDiscountValue != null && (
                      <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 6 }}>
                        ({order.promoCodeDiscountType === 'Percentage'
                          ? `${order.promoCodeDiscountValue}%`
                          : `${order.promoCodeDiscountValue} ₴`})
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: 13, color: '#7c3aed', fontWeight: 600, width: 110, textAlign: 'right' }}>
                    −{order.promoCodeDiscount.toFixed(2)} ₴
                  </span>
                </div>
              )}

              {/* Final total */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, paddingTop: 8 }}>
                <span style={{ fontSize: 15, color: '#8c8c8c' }}>До сплати:</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: '#1a1a2e', width: 110, textAlign: 'right' }}>
                  {order.total.toFixed(2)} ₴
                </span>
              </div>
            </div>
          </Card>
        </Col>

        {/* Right — info */}
        <Col xs={24} lg={8}>
          <Card
            style={{ borderRadius: 12, marginBottom: 16 }}
            title={<span style={{ fontSize: 14, fontWeight: 600 }}>Покупець</span>}
          >
            <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
              <Descriptions.Item label="Імʼя">{order.recipient.fullName || '–'}</Descriptions.Item>
              <Descriptions.Item label="Телефон">{order.recipient.phone || '–'}</Descriptions.Item>
              <Descriptions.Item label="Email">{order.email || '–'}</Descriptions.Item>
              {order.isAnonymous && (
                <Descriptions.Item label="Тип">
                  <Tag>Анонімне</Tag>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Листи">
                {order.customerEmails.length > 0 ? (
                  <div>
                    {order.customerEmails.map(e => (
                      <div key={e.kind}>
                        {EMAIL_LABELS[e.kind.split(':')[0]] ?? e.kind}, {new Date(e.sentAt).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })}
                      </div>
                    ))}
                  </div>
                ) : order.email ? 'ще не надсилали' : 'пошти немає, повідомляйте телефоном'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            style={{ borderRadius: 12, marginBottom: 16 }}
            title={<span style={{ fontSize: 14, fontWeight: 600 }}>Доставка</span>}
          >
            <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
              <Descriptions.Item label="Спосіб">
                {DELIVERY_LABELS[order.delivery.method] ?? order.delivery.method}
              </Descriptions.Item>
              {order.freeDelivery && <Descriptions.Item label="Вартість">Безкоштовно для покупця</Descriptions.Item>}
              {order.delivery.city && (
                <Descriptions.Item label="Місто">{order.delivery.city}</Descriptions.Item>
              )}
              {order.delivery.postalCode && (
                <Descriptions.Item label="Індекс">{order.delivery.postalCode}</Descriptions.Item>
              )}
              {order.delivery.warehouse && (
                <Descriptions.Item label="Відділення">{order.delivery.warehouse}</Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <PaymentCard order={order} onChanged={reload} />

          {!order.isDraft && order.delivery.method === 'nova-poshta' && <WaybillCard order={order} onChanged={reload} />}
          {!order.isDraft && order.delivery.method === 'pickup' && <PickupCard order={order} />}
          {!order.isDraft && order.delivery.method === 'ukrposhta' && <UkrposhtaCard key={order.trackingNumber ?? ''} order={order} onChanged={reload} />}
        </Col>
      </Row>
    </div>
  )
}
