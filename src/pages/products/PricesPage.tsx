import { useEffect, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Alert, Button, Card, Image, InputNumber, Popconfirm, Space, Switch, Table, Tag, message } from 'antd'
import type { TableColumnsType } from 'antd'
import { ArrowLeftOutlined, DollarOutlined, HistoryOutlined, SaveOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { pricesStore } from '../../stores/PricesStore'
import type { PriceChange, ProductPrice } from '../../api/productPrices'
import { PRODUCT_AVAILABILITY } from '../../constants/productAvailability'
import { formatDifference, formatPrice, isPrice, percentOf, toKopecks } from '../../utils/prices'
import PriceFilters from './PriceFilters'
import PriceHistoryDrawer from './PriceHistoryDrawer'
import PriceRuleBar from './PriceRuleBar'
import PriceSaveModal from './PriceSaveModal'

/** Takes the price when the admin leaves the field, so the row does not change while they type */
function PriceInput({ product, draft }: { product: ProductPrice; draft: number | undefined }) {
  const [value, setValue] = useState<number | null>(draft ?? null)

  const commit = () => {
    if (value !== null && !isPrice(value)) {
      message.warning('Ціна має бути більша за 0 і менша за 1 000 000')
      setValue(draft ?? null)
      return
    }
    const price = value === null ? null : toKopecks(value)
    pricesStore.setDraft(product.id, price)
    if (price === product.price) setValue(null)
  }

  return (
    <InputNumber<number>
      decimalSeparator=","
      controls={false}
      value={value}
      placeholder={formatPrice(product.price)}
      onChange={setValue}
      onBlur={commit}
      onPressEnter={commit}
      aria-label={`Нова ціна: ${product.name}`}
      style={{ width: 110, ...(draft !== undefined && { borderColor: '#059669', background: '#f0fdf4' }) }}
    />
  )
}

const draftOf = (p: ProductPrice) => pricesStore.drafts.get(p.id)
const change = (p: ProductPrice) => percentOf(p.price, draftOf(p) ?? p.price)

const buildColumns = (): TableColumnsType<ProductPrice> => [
  { title: 'ID', dataIndex: 'id', width: 70, sorter: (a, b) => a.id - b.id },
  {
    title: 'Товар',
    dataIndex: 'name',
    sorter: (a, b) => a.name.localeCompare(b.name, 'uk'),
    render: (_, p) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {p.imageUrl && <Image src={p.imageUrl} alt="" width={40} height={40} style={{ objectFit: 'cover', borderRadius: 6 }} />}
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <Link to={`/products/${p.id}`} target="_blank">{p.name}</Link>
          {p.sku && <div style={{ color: '#8c8c8c', fontSize: 12 }}>{p.sku}</div>}
          {(p.isDeleted || p.availability === 'out_of_stock') && (
            <div>
              {p.isDeleted && <Tag>Прихований</Tag>}
              {p.availability === 'out_of_stock' && <Tag color="orange">{PRODUCT_AVAILABILITY.out_of_stock}</Tag>}
            </div>
          )}
        </div>
      </div>
    ),
  },
  { title: 'Категорія', key: 'category', render: (_, p) => p.categoryName + (p.subcategoryName ? ` / ${p.subcategoryName}` : '') },
  {
    title: 'Ціна зараз',
    dataIndex: 'price',
    width: 120,
    sorter: (a, b) => a.price - b.price,
    render: (price: number) => <span style={{ whiteSpace: 'nowrap' }}>{formatPrice(price)} грн</span>,
  },
  {
    title: 'Нова ціна',
    key: 'draft',
    width: 140,
    render: (_, p) => <PriceInput key={draftOf(p) ?? 'none'} product={p} draft={draftOf(p)} />,
  },
  {
    title: 'Різниця',
    key: 'difference',
    width: 150,
    sorter: (a, b) => change(a) - change(b),
    render: (_, p) => {
      const draft = draftOf(p)
      if (draft === undefined) return <span style={{ color: '#bfbfbf' }}>—</span>
      const percent = Math.round(change(p) * 10) / 10
      return (
        <span style={{ whiteSpace: 'nowrap', color: draft > p.price ? '#047857' : '#cf1322' }}>
          {formatDifference(draft - p.price)} грн{percent !== 0 && ` (${formatDifference(percent)} %)`}
        </span>
      )
    },
  },
]

const PricesPage = observer(() => {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState(false)
  const { shown, checked, changes, saved } = pricesStore
  const higher = changes.filter(c => c.price > c.was).length
  const unsaved = changes.length > 0

  useEffect(() => { pricesStore.load() }, [])

  useEffect(() => {
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const restore = (items: PriceChange[]) => {
    const { changed, left } = pricesStore.restore(items)
    setHistory(false)
    if (changed === 0) message.info('Повертати нічого: ці ціни вже інші')
    else message.success(`Старі ціни в таблиці: ${changed}${left > 0 ? `, пропущено, бо їх потім ще змінювали: ${left}` : ''}. Перевірте й збережіть`, 6)
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/products')} aria-label="До товарів" />
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
          }}>
            <DollarOutlined />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Ціни товарів</h2>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Змінити одразу багато цін</p>
          </div>
        </div>
        <Button icon={<HistoryOutlined />} onClick={() => setHistory(true)}>Останні зміни</Button>
      </div>

      {pricesStore.error && (
        <Alert type="error" showIcon title={pricesStore.error} action={<Button size="small" onClick={() => pricesStore.load()}>Ще раз</Button>} style={{ marginBottom: 16 }} />
      )}
      {saved.length > 0 && !unsaved && (
        <Alert
          type="success"
          showIcon
          title={`Збережено цін: ${saved.length}`}
          action={<Button size="small" onClick={() => restore(saved)}>Повернути старі</Button>}
          closable={{ onClose: () => pricesStore.forgetSaved() }}
          style={{ marginBottom: 16 }}
        />
      )}

      <Card size="small" title="1. Які товари" style={{ borderRadius: 12, marginBottom: 12 }}>
        <PriceFilters />
      </Card>
      <Card size="small" title="2. Як змінити ціну" style={{ borderRadius: 12, marginBottom: 12 }}>
        <PriceRuleBar />
        <p style={{ color: '#8c8c8c', fontSize: 13, margin: '10px 0 0' }}>
          Нові ціни спершу з'являться в таблиці, там їх можна виправити вручну. Рахуються від ціни на сайті, тож друга спроба замінює першу.
          Для інших товарів виберіть їх і порахуйте окремо, а збережете все разом.
        </p>
      </Card>

      {unsaved && (
        <div className="bulk-bar" role="region" aria-label="Нові ціни">
          <strong>Нових цін: {changes.length}</strong>
          <span>вищих {higher}, нижчих {changes.length - higher}</span>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Switch size="small" checked={pricesStore.onlyChanges} onChange={v => pricesStore.setOnlyChanges(v)} />
            Показати лише їх
          </label>
          <Button type="primary" icon={<SaveOutlined />} onClick={() => setSaving(true)}>Перевірити й зберегти</Button>
          <Popconfirm title="Скинути всі нові ціни?" onConfirm={() => pricesStore.clearDrafts()} okText="Так" cancelText="Ні">
            <Button type="link">Скинути</Button>
          </Popconfirm>
        </div>
      )}

      <Space wrap style={{ marginBottom: 8, minHeight: 32 }}>
        <span>{pricesStore.onlyChanges ? 'З новою ціною' : 'Знайдено'}: <strong>{shown.length}</strong></span>
        {checked.length > 0 && <span>Вибрано: <strong>{checked.length}</strong></span>}
        {checked.length < shown.length && (
          <Button type="link" style={{ padding: 0 }} onClick={() => pricesStore.setChecked(shown.map(p => p.id))}>Вибрати всі</Button>
        )}
        {checked.length > 0 && <Button type="link" style={{ padding: 0 }} onClick={() => pricesStore.setChecked([])}>Зняти вибір</Button>}
      </Space>
      <Table<ProductPrice>
        rowKey="id"
        size="small"
        rowSelection={{
          selectedRowKeys: checked,
          preserveSelectedRowKeys: true,
          onChange: keys => pricesStore.setChecked(keys as number[]),
          getCheckboxProps: p => ({ 'aria-label': `Вибрати товар ${p.name}` }) as object,
        }}
        dataSource={shown}
        columns={buildColumns()}
        loading={pricesStore.loading}
        locale={{ emptyText: 'Нічого не знайдено' }}
        pagination={{ defaultPageSize: 50, showSizeChanger: true, pageSizeOptions: [20, 50, 100, 200] }}
      />

      {saving && <PriceSaveModal onClose={() => setSaving(false)} />}
      {history && <PriceHistoryDrawer onClose={() => setHistory(false)} onRestore={restore} />}
    </div>
  )
})

export default PricesPage
