import { useEffect, useMemo, useState } from 'react'
import { Alert, Button, Card, Select, Tag, message } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { setProductVariants } from '../../api/adminProducts'
import { getProducts } from '../../api/products'
import type { AdminProduct, AdminProductDetail, ProductVariant } from '../../api/types'
import { PRODUCT_AVAILABILITY } from '../../constants/productAvailability'
import ProductStatusTag from './ProductStatusTag'

interface Props {
  /** null until the product is saved */
  productId: number | null
  variants: ProductVariant[]
  onSaved: (product: AdminProductDetail) => void
}

const describe = (v: ProductVariant) => Object.entries(v.values).map(([name, value]) => `${name}: ${value}`).join(', ')

/** Other products that a buyer can switch to on the page of this one. Saved at once, like photos */
export default function VariantsCard({ productId, variants, onSaved }: Props) {
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const others = variants.filter(v => v.id !== productId)

  useEffect(() => {
    if (!search.trim()) return
    let left = false
    const timer = setTimeout(() => {
      setLoading(true)
      getProducts(1, 30, { search: search.trim() })
        .then(page => { if (!left) setFound(page.items) })
        .catch(() => { if (!left) setFound([]) })
        .finally(() => { if (!left) setLoading(false) })
    }, 300)
    return () => { left = true; clearTimeout(timer) }
  }, [search])

  // A buyer could not tell such products apart, and only one of them would open
  const same = useMemo(() => {
    const count = new Map<string, number>()
    for (const v of variants) count.set(describe(v), (count.get(describe(v)) ?? 0) + 1)
    return variants.filter(v => count.get(describe(v))! > 1)
  }, [variants])

  const save = async (ids: number[]) => {
    if (productId === null) return
    setSaving(true)
    try {
      onSaved(await setProductVariants(productId, ids))
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зберегти варіанти')
    } finally {
      setSaving(false)
    }
  }

  const options = search.trim()
    ? found.filter(p => p.id !== productId && !others.some(v => v.id === p.id)).map(p => ({
        value: p.id,
        label: `${p.id}. ${p.name}${p.variantGroup ? ' (перейде з іншої групи)' : ''}`,
      }))
    : []

  return (
    <Card
      style={{ borderRadius: 12, marginBottom: 16 }}
      title={<span style={{ fontSize: 14, fontWeight: 600 }}>Варіанти</span>}
    >
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '0 0 12px' }}>
        Той самий виріб з іншим написом або кольором. У каталозі всі варіанти мають одну картку, яка показує їх по черзі, на сторінці
        товару покупець перемикається між ними. Щоб першим на картці був саме цей варіант, позначте його популярним.
        Назви кнопок беруться з характеристик «Напис», «Зображення», «Оздоблення», «Колір», «Матеріал»,
        «Колір напису», «Розмір», «Особливості», «Емблема», «Ширина», «Довжина» й «Діаметр».
        Якщо товари різняться одразу кількома речами, дайте кожному характеристику «Варіант» зі своєю назвою:
        тоді буде один ряд кнопок.
      </p>

      {variants.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
          {variants.map(v => (
            <div
              key={v.id}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px', borderRadius: 8, border: '1px solid #f0f0f0', background: v.id === productId ? '#f0fdf4' : '#fafafa' }}
            >
              {v.imageUrl && <img src={v.imageUrl} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />}
              <div style={{ flex: 1, minWidth: 0 }}>
                {v.id === productId ? <strong>{v.name}</strong> : <Link to={`/products/${v.id}`} target="_blank">{v.name}</Link>}
                <div style={{ color: '#8c8c8c', fontSize: 12 }}>{describe(v)}</div>
                {v.id === productId && <Tag color="green">Цей товар</Tag>}
                {v.isDeleted && <ProductStatusTag product={v} />}
                {v.availability === 'out_of_stock' && <Tag color="orange">{PRODUCT_AVAILABILITY.out_of_stock}</Tag>}
              </div>
              <Button
                type="text"
                icon={<CloseOutlined />}
                disabled={saving}
                aria-label={v.id === productId ? 'Вийти з групи варіантів' : `Прибрати з варіантів: ${v.name}`}
                onClick={() => save(v.id === productId ? [] : others.filter(o => o.id !== v.id).map(o => o.id))}
              />
            </div>
          ))}
        </div>
      )}

      {same.length > 0 && (
        <Alert
          type="warning"
          style={{ marginBottom: 12 }}
          title={`Покупець не розрізнить ці варіанти, бо характеристики однакові: ${same.map(v => v.name).join('; ')}`}
        />
      )}

      {productId === null
        ? <p style={{ color: '#8c8c8c', fontSize: 12, margin: 0 }}>Спочатку збережіть продукт, потім додайте варіанти</p>
        : (
          <Select<number>
            showSearch={{ filterOption: false, searchValue: search, onSearch: setSearch }}
            value={null as unknown as number}
            placeholder="Додати товар: назва, артикул або ID"
            options={options}
            loading={loading || saving}
            disabled={saving}
            notFoundContent={search.trim() && !loading ? 'Нічого не знайдено' : null}
            onChange={id => { setSearch(''); save([...others.map(v => v.id), id]) }}
            style={{ width: '100%' }}
            aria-label="Додати варіант"
          />
        )}
    </Card>
  )
}
