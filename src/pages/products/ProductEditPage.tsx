import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Form, Input, InputNumber, Select, Switch, Button, Card,
  Row, Col, Tag, Upload, message, Popconfirm, Spin,
} from 'antd'
import {
  AppstoreOutlined, ArrowLeftOutlined, SaveOutlined,
  DeleteOutlined, PlusOutlined, ScissorOutlined,
} from '@ant-design/icons'
import {
  getAdminProduct, createAdminProduct, updateAdminProduct,
  uploadProductImage, deleteProductImage, setPreviewImage, getAttributeSets,
} from '../../api/adminProducts'
import { getProductCategories } from '../../api/productCategories'
import { productsStore } from '../../stores/ProductsStore'
import { PRODUCT_COLORS } from '../../constants/productColors'
import { PRODUCT_AVAILABILITY } from '../../constants/productAvailability'
import { PRODUCT_STATUS, flagsOf, statusOf } from '../../constants/productStatus'
import AttributesCard from './AttributesCard'
import CorelCard from './CorelCard'
import PreviewCard from './PreviewCard'
import PreviewEditor from './PreviewEditor'
import ProductNeighbors from './ProductNeighbors'
import ProductStatusTag from './ProductStatusTag'
import VariantsCard from './VariantsCard'
import type { AdminProductDetail, PreviewCrop, ProductAttribute, ProductAttributeSet, ProductCategoryResponse, ProductImageItem, ProductVariant, SaveProductRequest } from '../../api/types'

const COLOR_OPTIONS = Object.entries(PRODUCT_COLORS).map(([value, label]) => ({ value, label }))
const AVAILABILITY_OPTIONS = Object.entries(PRODUCT_AVAILABILITY).map(([value, label]) => ({ value, label }))

const STATUS_OPTIONS = Object.entries(PRODUCT_STATUS).map(([value, label]) => ({ value, label }))

const cardTitle = (text: string) => <span style={{ fontSize: 14, fontWeight: 600 }}>{text}</span>

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'new'

  const [form] = Form.useForm()
  const productName = Form.useWatch<string | undefined>('name', form)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [changed, setChanged] = useState(false)
  const [savedStatus, setSavedStatus] = useState(flagsOf('active'))
  const [images, setImages] = useState<ProductImageItem[]>([])
  const [previewShape, setPreviewShape] = useState<{ wide: boolean; crop: PreviewCrop | null }>({ wide: false, crop: null })
  const [previewOpen, setPreviewOpen] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [attributes, setAttributes] = useState<ProductAttribute[]>([])
  const [attributeSets, setAttributeSets] = useState<ProductAttributeSet[]>([])
  const [variants, setVariants] = useState<ProductVariant[]>([])
  const [savedId, setSavedId] = useState<number | null>(null)
  const [corel, setCorel] = useState<{ plain: number | null; named: number | null }>({ plain: null, named: null })
  const [categories, setCategories] = useState<ProductCategoryResponse[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)

  const showPhotos = (product: AdminProductDetail) => {
    setImages(product.images ?? [])
    setPreviewShape({ wide: product.previewWide, crop: product.previewCrop ?? null })
  }

  useEffect(() => {
    getProductCategories().then(setCategories).catch(() => {})
    getAttributeSets().then(setAttributeSets).catch(() => {})
  }, [])

  useEffect(() => {
    if (isNew) return
    let left = false // another product was opened before this one loaded
    setLoading(true)
    getAdminProduct(Number(id))
      .then(p => {
        if (left) return
        form.setFieldsValue({
          name: p.name,
          description: p.description,
          price: p.price,
          minOrder: p.minOrder,
          categoryId: p.categoryId,
          subcategoryId: p.subcategoryId ?? undefined,
          color: p.color ?? undefined,
          popular: p.popular,
          isNew: p.isNew,
          status: statusOf(p),
          sku: p.sku ?? undefined,
          availability: p.availability,
          // Each one by name: an absent field would keep the number of the previous product
          package: {
            weightGrams: p.package.weightGrams ?? null,
            lengthCm: p.package.lengthCm ?? null,
            widthCm: p.package.widthCm ?? null,
            heightCm: p.package.heightCm ?? null,
          },
        })
        setVariants(p.variants)
        setCorel({ plain: p.corelTemplateId ?? null, named: p.corelNamedTemplateId ?? null })
        setSelectedCategoryId(p.categoryId)
        setTags(p.tags)
        setAttributes(p.attributes)
        showPhotos(p)
        setSavedId(p.id)
        setTagInput('')
        setSavedStatus(p)
        setChanged(false)
      })
      .catch(() => { if (!left) { message.error('Не вдалося завантажити продукт'); navigate('/products') } })
      .finally(() => { if (!left) setLoading(false) })
    return () => { left = true }
  }, [id, isNew, form, navigate])

  const isRibbon = categories.find(c => c.id === selectedCategoryId)?.name === 'Стрічки'
  const subcategoryOptions = categories
    .find(c => c.id === selectedCategoryId)
    ?.subcategories.map(s => ({ value: s.id, label: s.name })) ?? []

  const handleCategoryChange = (val: number) => {
    setSelectedCategoryId(val)
    form.setFieldValue('subcategoryId', undefined)
  }

  const changeTags = (next: string[]) => {
    setTags(next)
    setChanged(true)
  }

  /** Answers whether the product was saved */
  const handleSave = async (): Promise<boolean> => {
    const values = await form.validateFields().catch(() => null)
    if (!values) {
      message.error('Перевірте поля, позначені червоним')
      return false
    }
    const request: SaveProductRequest = {
      name: values.name,
      description: values.description ?? '',
      price: values.price,
      minOrder: values.minOrder,
      categoryId: values.categoryId,
      subcategoryId: values.subcategoryId ?? null,
      color: values.color ?? null,
      tags,
      attributes: attributes.filter(a => a.value.trim()),
      popular: values.popular ?? false,
      isNew: values.isNew ?? false,
      ...flagsOf(values.status),
      sku: values.sku ?? '',
      availability: values.availability,
      package: values.package ?? {},
    }

    setSaving(true)
    try {
      if (isNew) {
        const created = await createAdminProduct(request)
        message.success('Продукт створено')
        productsStore.fetchProducts()
        navigate(`/products/${created.id}`, { replace: true })
      } else {
        const saved = await updateAdminProduct(Number(id), request)
        setAttributes(saved.attributes)
        setSavedStatus(saved)
        setChanged(false)
        setVariants(saved.variants) // their names come from the characteristics
        message.success('Збережено')
        productsStore.fetchProducts()
      }
      return true
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Помилка збереження')
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleUpload = async (options: { file: string | Blob | File }) => {
    const productId = savedId ?? (isNew ? null : Number(id))
    if (!productId) {
      message.warning('Спочатку збережіть продукт')
      return
    }
    setImageUploading(true)
    try {
      const result = await uploadProductImage(productId, options.file as File)
      showPhotos(result)
      message.success('Зображення завантажено')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Помилка завантаження зображення')
    } finally {
      setImageUploading(false)
    }
  }

  const handleDeleteImage = async (imageId: number) => {
    const productId = savedId ?? Number(id)
    try {
      const result = await deleteProductImage(productId, imageId)
      showPhotos(result)
      message.success('Зображення видалено')
    } catch {
      message.error('Помилка видалення зображення')
    }
  }

  const handleSetPreview = async (imageId: number) => {
    const productId = savedId ?? Number(id)
    try {
      const result = await setPreviewImage(productId, imageId)
      showPhotos(result)
    } catch {
      message.error('Помилка зміни превʼю')
    }
  }

  const handleAddTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) changeTags([...tags, t])
    setTagInput('')
  }

  const handleDelete = async () => {
    try {
      await productsStore.setStatus([Number(id)], 'removed')
      message.success('Товар видалено')
      navigate('/products')
    } catch {
      message.error('Помилка видалення')
    }
  }

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate('/products')} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #059669 0%, #0891b2 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18,
          }}>
            <AppstoreOutlined />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>
              {isNew ? 'Новий продукт' : 'Редагування продукту'}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#8c8c8c', fontSize: 13 }}>
              {isNew ? 'Заповніть дані нового товару' : (
                <>
                  ID: {id}
                  <ProductNeighbors productId={Number(id)} changed={changed} onSave={handleSave} />
                  {savedStatus.isDeleted && <ProductStatusTag product={savedStatus} />}
                </>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {!isNew && !savedStatus.isRemoved && (
            <Popconfirm
              title="Видалити товар?"
              description="Його не буде ні на сайті, ні в списку товарів. Повернути можна через «Показати видалені» над списком."
              onConfirm={handleDelete}
              okText="Так"
              cancelText="Ні"
            >
              <Button danger icon={<DeleteOutlined />}>Видалити</Button>
            </Popconfirm>
          )}
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
            style={{ background: 'linear-gradient(135deg, #059669, #0891b2)', border: 'none' }}
          >
            {isNew ? 'Створити продукт' : 'Зберегти зміни'}
          </Button>
        </div>
      </div>

      <Form form={form} layout="vertical" onValuesChange={() => setChanged(true)} initialValues={{ minOrder: 1, popular: false, isNew: false, status: 'active', availability: 'made_to_order' }}>
        <Row gutter={24} align="top">

          {/* Left column — main form + settings */}
          <Col xs={24} lg={16}>
            <Card style={{ borderRadius: 12, marginBottom: 16 }} title={cardTitle('Основне')}>
              <Form.Item label="Назва" name="name" rules={[{ required: true, message: 'Введіть назву' }]}>
                <Input size="large" placeholder="Стрічка «Золотий випускник»" />
              </Form.Item>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Категорія" name="categoryId" rules={[{ required: true, message: 'Виберіть категорію' }]}>
                    <Select
                      size="large"
                      placeholder="Виберіть категорію"
                      options={categories.map(c => ({ value: c.id, label: c.name }))}
                      onChange={handleCategoryChange}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Підкатегорія" name="subcategoryId">
                    <Select
                      size="large"
                      placeholder="Без підкатегорії"
                      options={subcategoryOptions}
                      allowClear
                      disabled={!selectedCategoryId || subcategoryOptions.length === 0}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Колір для фільтра" name="color">
                    <Select size="large" options={COLOR_OPTIONS} allowClear placeholder="Без кольору" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Артикул"
                    name="sku"
                    tooltip="Ваш код товару: за ним його легко знайти, він видно в замовленні й на сайті. У кожного товару свій"
                    rules={[{ max: 40, message: 'До 40 символів' }]}
                  >
                    <Input size="large" placeholder="СТ-016" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="Опис" name="description">
                <Input.TextArea rows={4} placeholder="Детальний опис товару..." />
              </Form.Item>

              {/* Tags */}
              <Form.Item label="Теги">
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  {tags.map(tag => (
                    <Tag
                      key={tag}
                      closable
                      onClose={() => changeTags(tags.filter(t => t !== tag))}
                      style={{ fontSize: 13 }}
                    >
                      {tag}
                    </Tag>
                  ))}
                </div>
                <Input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onPressEnter={handleAddTag}
                  placeholder="Введіть тег і натисніть Enter"
                  suffix={<PlusOutlined onClick={handleAddTag} style={{ cursor: 'pointer', color: '#8c8c8c' }} />}
                  style={{ maxWidth: 320 }}
                />
              </Form.Item>
            </Card>

            <Card style={{ borderRadius: 12, marginBottom: 16 }} title={cardTitle('Ціна й наявність')}>
              <Row gutter={16}>
                <Col xs={24} sm={8}>
                  <Form.Item label="Ціна (грн)" name="price" rules={[{ required: true, message: 'Введіть ціну' }]}>
                    <InputNumber size="large" min={0} style={{ width: '100%' }} placeholder="65" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item label="Мін. замовлення (шт)" name="minOrder" rules={[{ required: true }]}>
                    <InputNumber size="large" min={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Наявність"
                    name="availability"
                    tooltip="«Немає в наявності»: сторінка товару лишається на сайті, але замовити його не можна"
                    rules={[{ required: true }]}
                  >
                    <Select size="large" options={AVAILABILITY_OPTIONS} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <AttributesCard
              templates={attributeSets.find(s => s.categoryId === selectedCategoryId)?.attributes ?? []}
              value={attributes}
              onChange={next => { setAttributes(next); setChanged(true) }}
            />

            <VariantsCard
              key={id}
              productId={savedId}
              variants={variants}
              onSaved={product => setVariants(product.variants)}
            />

            {savedId !== null && (isRibbon || corel.plain !== null || corel.named !== null) && (
              <CorelCard key={`corel-${savedId}`} productId={savedId} saved={corel} />
            )}

            <Card style={{ borderRadius: 12, marginBottom: 16 }} title={cardTitle('Доставка')}>
              <p style={{ color: '#8c8c8c', fontSize: 13, margin: '0 0 12px' }}>
                Одна штука з пакуванням. З цих чисел підставляються вага й розміри в накладній Нової Пошти.
              </p>
              <Row gutter={16}>
                <Col xs={12} sm={6}>
                  <Form.Item label="Вага, г" name={['package', 'weightGrams']}>
                    <InputNumber min={1} max={30000} precision={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6}>
                  <Form.Item label="Довжина, см" name={['package', 'lengthCm']}>
                    <InputNumber min={0.1} max={120} precision={1} decimalSeparator="," style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6}>
                  <Form.Item label="Ширина, см" name={['package', 'widthCm']}>
                    <InputNumber min={0.1} max={120} precision={1} decimalSeparator="," style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={12} sm={6}>
                  <Form.Item label="Висота, см" name={['package', 'heightCm']}>
                    <InputNumber min={0.1} max={120} precision={1} decimalSeparator="," style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            {/* Settings */}
            <Card
              style={{ borderRadius: 12 }}
              title={<span style={{ fontSize: 14, fontWeight: 600 }}>Налаштування</span>}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14 }}>Популярне</span>
                  <Form.Item name="popular" valuePropName="checked" style={{ margin: 0 }}>
                    <Switch />
                  </Form.Item>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14 }}>Новинка</span>
                  <Form.Item name="isNew" valuePropName="checked" style={{ margin: 0 }}>
                    <Switch />
                  </Form.Item>
                </div>
                <Form.Item label="Статус" name="status" style={{ marginBottom: 0 }}>
                  <Select options={STATUS_OPTIONS} />
                </Form.Item>
              </div>
            </Card>
          </Col>

          {/* Right column — images */}
          <Col xs={24} lg={8}>
            {(() => {
              const previewImage = images.find(i => i.isPreview) ?? null
              const canUpload = !isNew || !!savedId
              return (
                <Card
                  style={{ borderRadius: 12 }}
                  title={<span style={{ fontSize: 14, fontWeight: 600 }}>Зображення</span>}
                  extra={
                    <Upload
                      customRequest={handleUpload}
                      showUploadList={false}
                      accept="image/jpeg,image/png,image/webp"
                      disabled={!canUpload}
                    >
                      <Button
                        icon={<PlusOutlined />}
                        size="small"
                        loading={imageUploading}
                        disabled={!canUpload}
                      >
                        Додати фото
                      </Button>
                    </Upload>
                  }
                >
                  {/* Preview */}
                  {previewImage ? (
                    <div style={{ marginBottom: 16 }}>
                      <PreviewCard name={productName ?? ''} imageUrl={previewImage.imageUrl} {...previewShape} />
                      <Button block icon={<ScissorOutlined />} style={{ marginTop: 12 }} onClick={() => setPreviewOpen(true)}>
                        Налаштувати превʼю
                      </Button>
                      {previewOpen && (
                        <PreviewEditor
                          productId={savedId ?? Number(id)}
                          name={productName ?? ''}
                          imageUrl={previewImage.imageUrl}
                          {...previewShape}
                          onClose={() => setPreviewOpen(false)}
                          onSaved={showPhotos}
                        />
                      )}
                    </div>
                  ) : (
                    <div style={{
                      width: '100%', aspectRatio: '3 / 2', borderRadius: 10,
                      background: 'linear-gradient(135deg, #059669, #0891b2)',
                      marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <AppstoreOutlined style={{ fontSize: 48, color: 'rgba(255,255,255,0.4)' }} />
                    </div>
                  )}

                  {/* Image list */}
                  {images.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {images.map(img => (
                        <div key={img.id} style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          padding: '6px 8px', borderRadius: 8,
                          border: img.isPreview ? '1.5px solid #059669' : '1px solid #f0f0f0',
                          background: img.isPreview ? '#f0fdf4' : '#fafafa',
                        }}>
                          <img
                            src={img.imageUrl}
                            style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            {img.isPreview && (
                              <Tag color="green" style={{ fontSize: 11, lineHeight: '18px' }}>Превʼю</Tag>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                            {!img.isPreview && (
                              <Button size="small" onClick={() => handleSetPreview(img.id)}>
                                Превʼю
                              </Button>
                            )}
                            <Popconfirm
                              title="Видалити фото?"
                              onConfirm={() => handleDeleteImage(img.id)}
                              okText="Так"
                              cancelText="Ні"
                            >
                              <Button size="small" danger icon={<DeleteOutlined />} />
                            </Popconfirm>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!canUpload && (
                    <p style={{ color: '#8c8c8c', fontSize: 12, marginTop: 8, marginBottom: 0 }}>
                      Спочатку збережіть продукт, потім завантажте фото
                    </p>
                  )}
                </Card>
              )
            })()}
          </Col>
        </Row>
      </Form>
    </div>
  )
}
