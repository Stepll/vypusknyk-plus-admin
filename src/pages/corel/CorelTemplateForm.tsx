import { useEffect, useMemo, useState } from 'react'
import { Alert, Button, Input, Popconfirm, Select, Space, message } from 'antd'
import { DeleteOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons'
import { deleteCorelTemplate, getCorelExample, saveCorelTemplate } from '../../api/corel'
import type { CorelFields, CorelText, CorelTemplate } from '../../api/corel'
import { getProducts } from '../../api/products'
import CorelButton from '../../components/corel/CorelButton'

export interface CorelDraft extends CorelFields {
  /** null for a new template */
  id: number | null
  name: string
  products: { id: number; name: string }[]
}

interface Props {
  fileId: number
  objectIds: number[]
  texts: CorelText[]
  draft: CorelDraft
  onChange: (draft: CorelDraft) => void
  onSaved: (template: CorelTemplate) => void
  onDeleted: (id: number) => void
}

const FIELDS: { key: keyof CorelFields; label: string }[] = [
  { key: 'nameObjectId', label: "Прізвище та ім'я" },
  { key: 'classObjectId', label: 'Клас' },
  { key: 'schoolObjectId', label: 'Школа' },
]

const label: React.CSSProperties = { display: 'block', fontSize: 13, color: '#595959', margin: '12px 0 4px' }

/** What the chosen ribbon is called, which of its texts change and which products are printed from it */
export default function CorelTemplateForm({ fileId, objectIds, texts, draft, onChange, onSaved, onDeleted }: Props) {
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<{ id: number; name: string }[]>([])
  const [sameNumber, setSameNumber] = useState<{ number: string; products: { id: number; name: string }[] } | null>(null)

  useEffect(() => {
    if (!search.trim()) return
    let left = false
    const timer = setTimeout(() => {
      getProducts(1, 30, { search: search.trim() }).then(page => { if (!left) setFound(page.items) }).catch(() => {})
    }, 300)
    return () => { left = true; clearTimeout(timer) }
  }, [search])

  // «№12» is also in the name of the product, so it can be added with one click
  const number = /^№\s*(\d+)$/.exec(draft.name.trim())?.[1]
  useEffect(() => {
    if (!number) return
    let left = false
    const timer = setTimeout(() => {
      getProducts(1, 50, { search: `№${number}` })
        .then(page => { if (!left) setSameNumber({ number, products: page.items.filter(p => new RegExp(`№\\s*${number}(?!\\d)`).test(p.name)) }) })
        .catch(() => {})
    }, 300)
    return () => { left = true; clearTimeout(timer) }
  }, [number])

  const chosen = new Set(draft.products.map(p => p.id))
  const offered = number && sameNumber?.number === number ? sameNumber.products.filter(p => !chosen.has(p.id)) : []
  const options = useMemo(
    () => texts.map(t => ({ value: t.id, label: t.canChange ? t.text : `${t.text} (повернутий, не можна міняти)`, disabled: !t.canChange })),
    [texts],
  )

  const save = async () => {
    if (!draft.name.trim()) { message.warning('Вкажіть назву шаблону'); return }
    setSaving(true)
    try {
      const { nameObjectId, classObjectId, schoolObjectId } = draft
      onSaved(await saveCorelTemplate(draft.id, { name: draft.name, fileId, objectIds, nameObjectId, classObjectId, schoolObjectId, productIds: draft.products.map(p => p.id) }))
      message.success('Шаблон збережено')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зберегти шаблон')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (draft.id === null) return
    try {
      await deleteCorelTemplate(draft.id)
      onDeleted(draft.id)
      message.success('Шаблон видалено')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося видалити шаблон')
    }
  }

  return (
    <div>
      <label style={{ ...label, marginTop: 0 }} htmlFor="corel-name">Назва шаблону</label>
      <Input id="corel-name" value={draft.name} maxLength={200} onChange={e => onChange({ ...draft, name: e.target.value })} />

      {FIELDS.map(f => (
        <div key={f.key}>
          <label style={label} htmlFor={`corel-${f.key}`}>{f.label}</label>
          <Select<number>
            id={`corel-${f.key}`}
            allowClear
            value={draft[f.key] ?? undefined}
            options={options}
            placeholder="Немає в цьому шаблоні"
            onChange={value => onChange({ ...draft, [f.key]: value ?? null })}
            style={{ width: '100%' }}
          />
        </div>
      ))}
      <p style={{ color: '#8c8c8c', fontSize: 12, margin: '8px 0 0' }}>
        Ці написи заміняться на імена, клас і школу із замовлення. Чого немає в шаблоні, допишеться над написом або під ним.
      </p>

      <label style={label} htmlFor="corel-products">
        Товари ({draft.nameObjectId ? 'для замовлень з іменами' : 'для замовлень без імен'})
      </label>
      <Select
        id="corel-products"
        mode="multiple"
        labelInValue
        showSearch={{ filterOption: false, searchValue: search, onSearch: setSearch }}
        value={draft.products.map(p => ({ value: p.id, label: `${p.id}. ${p.name}` }))}
        options={search.trim() ? found.map(p => ({ value: p.id, label: `${p.id}. ${p.name}` })) : []}
        notFoundContent={search.trim() ? 'Нічого не знайдено' : null}
        placeholder="Назва, артикул або ID"
        onChange={(values: { value: number; label: React.ReactNode }[]) => {
          setSearch('')
          onChange({ ...draft, products: values.map(v => [...draft.products, ...found].find(p => p.id === v.value)!).map(({ id, name }) => ({ id, name })) })
        }}
        style={{ width: '100%' }}
      />
      {offered.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
          {offered.slice(0, 5).map(p => (
            <Button
              key={p.id}
              type="dashed"
              size="small"
              icon={<PlusOutlined />}
              style={{ height: 'auto', whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start' }}
              onClick={() => onChange({ ...draft, products: [...draft.products, { id: p.id, name: p.name }] })}
            >
              {p.id}. {p.name}
            </Button>
          ))}
        </div>
      )}

      {objectIds.length === 0 && <Alert type="warning" style={{ marginTop: 12 }} title="Цих об'єктів уже немає у файлі. Обведіть стрічку знову" />}

      <Space wrap style={{ marginTop: 16 }}>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} disabled={objectIds.length === 0} onClick={save}>Зберегти</Button>
        {draft.id !== null && (
          <>
            <CorelButton load={() => getCorelExample(draft.id!)} fileName={`Приклад ${draft.name}`}>Приклад</CorelButton>
            <Popconfirm title="Видалити шаблон?" description="Товари з ним залишаться без шаблону Corel." okText="Видалити" cancelText="Скасувати" okButtonProps={{ danger: true }} onConfirm={remove}>
              <Button danger icon={<DeleteOutlined />} aria-label="Видалити шаблон" />
            </Popconfirm>
          </>
        )}
      </Space>
    </div>
  )
}
