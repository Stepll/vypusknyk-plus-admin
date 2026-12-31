import { useEffect, useRef, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Table, Button, Checkbox, Input, Popconfirm, Image, Tag, Segmented, Space, message, Tooltip } from 'antd'
import {
  DeleteOutlined, AppstoreOutlined, EditOutlined, PlusOutlined,
  DollarOutlined, DownloadOutlined, UndoOutlined, UploadOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { productsStore } from '../../stores/ProductsStore'
import { getProductsExcel, importProducts } from '../../api/productImport'
import type { ImportResult, ImportSheet } from '../../api/productImport'
import { readSheets } from '../../utils/readSheets'
import type { AdminProduct } from '../../api/types'
import { PRODUCT_AVAILABILITY } from '../../constants/productAvailability'
import BulkStatusBar from './BulkStatusBar'
import ProductImportModal from './ProductImportModal'
import ProductStatusTag from './ProductStatusTag'
import type { ProductStatus } from '../../constants/productStatus'

const setStatus = async (id: number, status: ProductStatus) => {
  try {
    await productsStore.setStatus([id], status)
    message.success(status === 'removed' ? 'Товар видалено' : 'Товар повернуто, він прихований')
  } catch (error) {
    message.error(error instanceof Error ? error.message : 'Не вдалося зберегти')
  }
}

const buildColumns = (navigate: ReturnType<typeof useNavigate>) => [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  {
    title: 'Зображення',
    dataIndex: 'imageUrl',
    key: 'imageUrl',
    width: 80,
    render: (url: string | null) =>
      url
        ? <Image src={url} width={48} height={48} style={{ objectFit: 'cover', borderRadius: 8 }} />
        : <span style={{ color: '#bfbfbf' }}>—</span>,
  },
  { title: 'Назва', dataIndex: 'name', key: 'name' },
  { title: 'Артикул', dataIndex: 'sku', key: 'sku', render: (v: string | null) => v ?? <span style={{ color: '#bfbfbf' }}>—</span> },
  {
    title: 'Категорія',
    key: 'category',
    render: (_: unknown, r: AdminProduct) => (
      <span>{r.categoryName}{r.subcategoryName ? ` / ${r.subcategoryName}` : ''}</span>
    ),
  },
  { title: 'Ціна', dataIndex: 'price', key: 'price', render: (v: number) => <strong>{v} грн</strong> },
  {
    title: 'Статус',
    dataIndex: 'isDeleted',
    key: 'isDeleted',
    render: (_: boolean, r: AdminProduct) => (
      <Space size={4} wrap>
        <ProductStatusTag product={r} />
        {r.availability === 'out_of_stock' && <Tag color="orange">{PRODUCT_AVAILABILITY.out_of_stock}</Tag>}
      </Space>
    ),
  },
  {
    title: 'Дії',
    key: 'actions',
    width: 110,
    render: (_: unknown, r: AdminProduct) => (
      <Space>
        <Button
          icon={<EditOutlined />}
          size="small"
          onClick={() => navigate(`/products/${r.id}`)}
        />
        {r.isRemoved ? (
          <Tooltip title="Повернути в список прихованим">
            <Button
              icon={<UndoOutlined />}
              size="small"
              aria-label={`Повернути товар ${r.name}`}
              onClick={() => setStatus(r.id, 'hidden')}
            />
          </Tooltip>
        ) : (
          <Popconfirm
            title="Видалити товар?"
            description="Його не буде ні на сайті, ні в цьому списку. Повернути можна через «Показати видалені»."
            onConfirm={() => setStatus(r.id, 'removed')}
            okText="Так"
            cancelText="Ні"
          >
            <Button danger icon={<DeleteOutlined />} size="small" aria-label={`Видалити товар ${r.name}`} />
          </Popconfirm>
        )}
      </Space>
    ),
  },
]

const STATUS_FILTER = [
  { value: 'all', label: 'Усі' },
  { value: 'active', label: 'Активні' },
  { value: 'hidden', label: 'Приховані' },
]

const saveFile = (file: Blob, name: string) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

const ProductsPage = observer(() => {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [exporting, setExporting] = useState<'all' | 'empty' | null>(null)
  const [reading, setReading] = useState(false)
  const [selected, setSelected] = useState<number[]>([])
  const [opened, setOpened] = useState<{ fileName: string; sheets: ImportSheet[]; first: ImportResult } | null>(null)

  useEffect(() => { productsStore.fetchProducts() }, [])

  const handleExport = async (what: 'all' | 'empty') => {
    setExporting(what)
    try {
      const file = await getProductsExcel(what === 'empty')
      saveFile(file, what === 'empty' ? 'Шаблон товарів.xlsx' : `Товари ${new Date().toLocaleDateString('uk-UA')}.xlsx`)
    } catch {
      message.error('Не вдалося створити файл')
    } finally {
      setExporting(null)
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setReading(true)
    try {
      const sheets = await readSheets(file).catch(() => { throw new Error('Не вдалося прочитати файл. Збережіть його як .xlsx') })
      setOpened({ fileName: file.name, sheets, first: await importProducts(sheets, false, false) })
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося прочитати файл', 6)
    } finally {
      setReading(false)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
          }}>
            <AppstoreOutlined />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Продукти</h2>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Каталог товарів платформи</p>
          </div>
        </div>
        <Space>
          <Tooltip title="Змінити одразу багато цін">
            <Button icon={<DollarOutlined />} onClick={() => navigate('/products/prices')}>Ціни</Button>
          </Tooltip>
          <Tooltip title="Порожня таблиця Excel для нових товарів">
            <Button icon={<DownloadOutlined />} loading={exporting === 'empty'} onClick={() => handleExport('empty')}>
              Шаблон
            </Button>
          </Tooltip>
          <Tooltip title="Таблиця Excel з усіма товарами">
            <Button icon={<DownloadOutlined />} loading={exporting === 'all'} onClick={() => handleExport('all')}>
              Експорт
            </Button>
          </Tooltip>
          <Tooltip title="Додати або змінити товари з таблиці. Спершу покаже зміни">
            <Button icon={<UploadOutlined />} loading={reading} onClick={() => fileInputRef.current?.click()}>
              Імпорт
            </Button>
          </Tooltip>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.ods"
            style={{ display: 'none' }}
            onChange={handleImport}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/products/new')}
            style={{ background: 'linear-gradient(135deg, #059669, #0891b2)', border: 'none' }}
          >
            Новий продукт
          </Button>
        </Space>
      </div>
      <Space wrap style={{ marginBottom: 16 }}>
        <Segmented
          value={productsStore.hidden === null ? 'all' : productsStore.hidden ? 'hidden' : 'active'}
          options={STATUS_FILTER}
          onChange={v => {
            setSelected([])
            productsStore.setHiddenFilter(v === 'all' ? null : v === 'hidden')
          }}
          aria-label="Статус товарів"
        />
        <Input.Search
          defaultValue={productsStore.search}
          placeholder="Назва, артикул або ID"
          allowClear
          onSearch={v => productsStore.setSearch(v)}
          aria-label="Пошук товарів"
          style={{ width: 280, maxWidth: '100%' }}
        />
        <Checkbox
          checked={productsStore.withRemoved}
          disabled={productsStore.hidden === false}
          onChange={e => {
            setSelected([])
            productsStore.setWithRemoved(e.target.checked)
          }}
        >
          Показати видалені
        </Checkbox>
      </Space>
      {selected.length > 0 && <BulkStatusBar ids={selected} total={productsStore.total} onChange={setSelected} />}
      <Table
        rowKey="id"
        rowSelection={{
          selectedRowKeys: selected,
          preserveSelectedRowKeys: true,
          onChange: keys => setSelected(keys as number[]),
          getCheckboxProps: r => ({ 'aria-label': `Вибрати товар ${r.name}` }) as object,
        }}
        dataSource={productsStore.products}
        columns={buildColumns(navigate)}
        loading={productsStore.loading}
        pagination={{
          current: productsStore.page,
          pageSize: productsStore.pageSize,
          total: productsStore.total,
          showSizeChanger: true,
          pageSizeOptions: [20, 50, 100],
          onChange: (page, pageSize) => productsStore.setPage(page, pageSize),
        }}
      />
      {opened && (
        <ProductImportModal
          {...opened}
          onClose={saved => {
            setOpened(null)
            if (saved) productsStore.fetchProducts()
          }}
        />
      )}
    </div>
  )
})

export default ProductsPage
