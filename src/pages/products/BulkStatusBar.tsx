import { useState } from 'react'
import { Button, Popconfirm, message } from 'antd'
import { DeleteOutlined, DollarOutlined, EyeInvisibleOutlined, EyeOutlined, LinkOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { setProductVariants } from '../../api/adminProducts'
import { pricesStore } from '../../stores/PricesStore'
import { productsStore } from '../../stores/ProductsStore'
import type { ProductStatus } from '../../constants/productStatus'

const DONE: Record<ProductStatus, string> = { active: 'Зроблено активними', hidden: 'Приховано', removed: 'Видалено' }
const ALREADY: Record<ProductStatus, string> = {
  active: 'Ці товари вже активні',
  hidden: 'Ці товари вже приховані',
  removed: 'Ці товари вже видалені',
}

interface Props {
  ids: number[]
  /** Products that match the filter, on all pages */
  total: number
  onChange: (ids: number[]) => void
}

/** What can be done at once with the products chosen in the table */
export default function BulkStatusBar({ ids, total, onChange }: Props) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState<ProductStatus | 'all' | 'variants' | null>(null)

  const run = async (what: typeof busy, action: () => Promise<void>) => {
    setBusy(what)
    try {
      await action()
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зберегти', 6)
    } finally {
      setBusy(null)
    }
  }

  const setStatus = (status: ProductStatus) => run(status, async () => {
    const changed = await productsStore.setStatus(ids, status)
    onChange([])
    if (changed) message.success(`${DONE[status]}: ${changed}`)
    else message.info(ALREADY[status])
  })

  const link = () => run('variants', async () => {
    await setProductVariants(ids[0], ids.slice(1))
    await productsStore.fetchProducts()
    onChange([])
    message.success('Товари стали варіантами одного виробу')
  })

  return (
    <div className="bulk-bar" role="region" aria-label="Дії з вибраними товарами">
      <strong>Вибрано: {ids.length}</strong>
      <Popconfirm
        title={`Зробити активними вибрані товари (${ids.length})?`}
        description="Покупці одразу побачать їх на сайті."
        onConfirm={() => setStatus('active')}
        okText="Так"
        cancelText="Ні"
      >
        <Button icon={<EyeOutlined />} loading={busy === 'active'} disabled={busy !== null}>Зробити активними</Button>
      </Popconfirm>
      <Popconfirm
        title={`Приховати вибрані товари (${ids.length})?`}
        description="Покупці їх більше не побачать. Повернути можна будь-коли."
        onConfirm={() => setStatus('hidden')}
        okText="Так"
        cancelText="Ні"
      >
        <Button icon={<EyeInvisibleOutlined />} loading={busy === 'hidden'} disabled={busy !== null}>Приховати</Button>
      </Popconfirm>
      <Popconfirm
        title={`Видалити вибрані товари (${ids.length})?`}
        description="Їх не буде ні на сайті, ні в цьому списку. Повернути можна через «Показати видалені»."
        onConfirm={() => setStatus('removed')}
        okText="Так"
        cancelText="Ні"
      >
        <Button danger icon={<DeleteOutlined />} loading={busy === 'removed'} disabled={busy !== null}>Видалити</Button>
      </Popconfirm>
      <Button
        icon={<DollarOutlined />}
        disabled={busy !== null}
        onClick={() => {
          pricesStore.choose(ids)
          navigate('/products/prices')
        }}
      >
        Змінити ціни
      </Button>
      {ids.length > 1 && ids.length <= 200 && (
        <Popconfirm
          title={`Об'єднати вибрані товари (${ids.length}) у варіанти?`}
          description="На сайті покупець перемикатиме напис і колір на одній сторінці. Група складеться лише з вибраних товарів."
          onConfirm={link}
          okText="Так"
          cancelText="Ні"
        >
          <Button icon={<LinkOutlined />} loading={busy === 'variants'} disabled={busy !== null}>Об'єднати у варіанти</Button>
        </Popconfirm>
      )}
      {ids.length < total && (
        <Button
          type="link"
          loading={busy === 'all'}
          disabled={busy !== null}
          onClick={() => run('all', async () => onChange(await productsStore.allIds()))}
        >
          Вибрати всі ({total})
        </Button>
      )}
      <Button type="link" disabled={busy !== null} onClick={() => onChange([])}>Зняти вибір</Button>
    </div>
  )
}
