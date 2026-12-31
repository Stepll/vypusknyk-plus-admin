import { useMemo } from 'react'
import { observer } from 'mobx-react-lite'
import { Button, Checkbox, Input, InputNumber, Select, Space, Tag, Tooltip, TreeSelect } from 'antd'
import { pricesStore } from '../../stores/PricesStore'
import type { ProductPrice } from '../../api/productPrices'
import { PRODUCT_AVAILABILITY } from '../../constants/productAvailability'
import { attributeKey, attributeOf, EMPTY_FILTER, findProducts } from '../../utils/prices'

const MARKS = [
  { label: 'Статус', options: [{ value: 'active', label: 'Активні' }, { value: 'hidden', label: 'Приховані' }] },
  { label: 'Наявність', options: Object.entries(PRODUCT_AVAILABILITY).map(([value, label]) => ({ value, label })) },
  { label: 'Позначки', options: [{ value: 'popular', label: 'Популярні' }, { value: 'new', label: 'Новинки' }] },
]

const FIELD = { flex: '1 1 260px', maxWidth: 420, minWidth: 0 }

const byName = (a: string, b: string) => a.localeCompare(b, 'uk', { numeric: true })

/** Categories with their subcategories. Every product is in exactly one leaf, so a ticked category means all its leaves */
function placesTree(products: ProductPrice[]) {
  const categories = new Map<number, { name: string; count: number; leaves: Map<string, { name: string; count: number }> }>()
  for (const p of products) {
    const category = categories.get(p.categoryId) ?? { name: p.categoryName, count: 0, leaves: new Map() }
    categories.set(p.categoryId, category)
    category.count++
    const key = p.subcategoryId === undefined ? `n${p.categoryId}` : `s${p.subcategoryId}`
    const leaf = category.leaves.get(key) ?? { name: p.subcategoryName ?? 'Без підкатегорії', count: 0 }
    category.leaves.set(key, leaf)
    leaf.count++
  }
  return [...categories].sort(([a], [b]) => a - b).map(([id, c]) => ({
    value: `c${id}`,
    title: `${c.name} (${c.count})`,
    children: [...c.leaves].map(([value, leaf]) => ({ value, title: `${leaf.name} (${leaf.count})` })),
  }))
}

function attributesTree(products: ProductPrice[], chosen: string[]) {
  const names = new Map<string, Map<string, number>>()
  const add = (name: string, value: string, count: number) => {
    const values = names.get(name) ?? new Map<string, number>()
    names.set(name, values.set(value, (values.get(value) ?? 0) + count))
  }
  for (const p of products) for (const a of p.attributes) add(a.name, a.value, 1)
  // Something chosen before may be out of the list now, but it must still have its name
  for (const [name, value] of chosen.map(attributeOf)) add(name, value, 0)
  return [...names].map(([name, values]) => ({
    value: name,
    title: name,
    children: [...values].sort(([a], [b]) => byName(a, b)).map(([value, count]) => ({ value: attributeKey(name, value), title: `${value} (${count})` })),
  }))
}

/** Which products are in the table. Fields work together: a product must match all of them */
const PriceFilters = observer(() => {
  const { products, filter } = pricesStore
  const places = useMemo(() => placesTree(products), [products])
  const attributes = useMemo(
    () => attributesTree(findProducts(products, { ...filter, attributes: [], withVariants: false }), filter.attributes),
    [products, filter],
  )
  const empty = filter === EMPTY_FILTER || JSON.stringify(filter) === JSON.stringify(EMPTY_FILTER)

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      <Tooltip title="Знак «-» перед словом прибирає товари з ним: стрічка -сатин">
        <Input
          value={filter.search}
          onChange={e => pricesStore.setFilter({ search: e.target.value })}
          placeholder="Назва, артикул або ID"
          allowClear
          aria-label="Пошук товарів"
          style={FIELD}
        />
      </Tooltip>
      <TreeSelect<string[]>
        treeCheckable
        showCheckedStrategy={TreeSelect.SHOW_PARENT}
        showSearch={{ treeNodeFilterProp: 'title' }}
        allowClear
        maxTagCount="responsive"
        treeData={places}
        value={filter.places}
        onChange={v => pricesStore.setFilter({ places: v })}
        placeholder="Категорії"
        aria-label="Категорії"
        styles={{ popup: { root: { maxHeight: 400 } } }}
        style={FIELD}
      />
      <TreeSelect<string[]>
        treeCheckable
        showCheckedStrategy={TreeSelect.SHOW_CHILD}
        showSearch={{ treeNodeFilterProp: 'title' }}
        allowClear
        maxTagCount="responsive"
        treeData={attributes}
        value={filter.attributes}
        onChange={v => pricesStore.setFilter({ attributes: v })}
        placeholder="Характеристики: матеріал, колір, ширина…"
        aria-label="Характеристики"
        styles={{ popup: { root: { maxHeight: 400 } } }}
        style={FIELD}
      />
      <Select<string[]>
        mode="multiple"
        allowClear
        maxTagCount="responsive"
        options={MARKS}
        value={filter.marks}
        onChange={v => pricesStore.setFilter({ marks: v })}
        placeholder="Статус, наявність, позначки"
        aria-label="Статус, наявність, позначки"
        style={FIELD}
      />
      <Space size={8}>
        <InputNumber<number>
          min={0}
          decimalSeparator=","
          controls={false}
          value={filter.from}
          onChange={v => pricesStore.setFilter({ from: v })}
          placeholder="Ціна від"
          aria-label="Ціна від"
          style={{ width: 100 }}
        />
        <InputNumber<number>
          min={0}
          decimalSeparator=","
          controls={false}
          value={filter.to}
          onChange={v => pricesStore.setFilter({ to: v })}
          placeholder="до"
          aria-label="Ціна до"
          style={{ width: 100 }}
        />
      </Space>
      <Checkbox checked={filter.withVariants} onChange={e => pricesStore.setFilter({ withVariants: e.target.checked })}>
        Разом з усіма варіантами
      </Checkbox>
      {filter.ids && (
        <Tag closable onClose={() => pricesStore.setFilter({ ids: null })} color="green" style={{ margin: 0 }}>
          Вибрані у списку товарів: {filter.ids.length}
        </Tag>
      )}
      {!empty && <Button type="link" onClick={() => pricesStore.setFilter(EMPTY_FILTER)} style={{ padding: 0 }}>Очистити</Button>}
    </div>
  )
})

export default PriceFilters
