import { AutoComplete, Button, Card, Input } from 'antd'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import type { AttributeTemplate, ProductAttribute } from '../../api/types'

interface Props {
  /** What to offer for the chosen category */
  templates: AttributeTemplate[]
  value: ProductAttribute[]
  onChange: (value: ProductAttribute[]) => void
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Characteristics of a product. Offered ones wait empty below the filled ones; empty rows are not saved */
export default function AttributesCard({ templates, value, onChange }: Props) {
  const offered = templates.filter(t => !value.some(a => same(a.name, t.name)))
  const change = (index: number, part: Partial<ProductAttribute>) =>
    onChange(value.map((a, i) => (i === index ? { ...a, ...part } : a)))
  const place = (name: string) => templates.findIndex(t => same(t.name, name))
  // The buyer sees the rows in this order, so an offered one goes where it stands in the set
  const add = (name: string) => {
    const before = value.findLastIndex(a => place(a.name) !== -1 && place(a.name) < place(name))
    onChange(value.toSpliced(before + 1, 0, { name, value: '' }))
  }
  const optionsOf = (name: string) =>
    (templates.find(t => same(t.name, name))?.options ?? []).map(o => ({ value: o }))

  return (
    <Card
      style={{ borderRadius: 12, marginBottom: 16 }}
      title={<span style={{ fontSize: 14, fontWeight: 600 }}>Характеристики</span>}
      extra={
        <Button size="small" icon={<PlusOutlined />} onClick={() => onChange([...value, { name: '', value: '' }])}>
          Своя
        </Button>
      }
    >
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '0 0 12px' }}>
        Їх бачать покупець, Google та AI-помічники. Заповнюйте лише те, що знаєте напевно: порожні ніде не показуються.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {value.map((a, i) => (
          // The order of rows changes only by deleting, so the index is a good key while a name is being typed
          <div key={i} style={{ display: 'flex', gap: 8 }}>
            <Input
              value={a.name}
              maxLength={60}
              placeholder="Назва"
              aria-label="Назва характеристики"
              style={{ flex: '2 1 0', minWidth: 0, maxWidth: 220 }}
              onChange={e => change(i, { name: e.target.value })}
            />
            <AutoComplete
              value={a.value}
              options={optionsOf(a.name)}
              placeholder="Значення"
              aria-label={`Значення: ${a.name}`}
              style={{ flex: '3 1 0', minWidth: 0 }}
              onChange={v => change(i, { value: v ?? '' })}
            />
            <Button
              icon={<DeleteOutlined />}
              aria-label={`Прибрати: ${a.name}`}
              onClick={() => onChange(value.filter((_, n) => n !== i))}
            />
          </div>
        ))}
      </div>
      {offered.length > 0 && (
        <>
          <p style={{ fontSize: 13, margin: value.length > 0 ? '16px 0 8px' : '0 0 8px' }}>Додати для цієї категорії:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {offered.map(t => (
              <Button
                key={t.name}
                size="small"
                type="dashed"
                title={t.hint}
                onClick={() => add(t.name)}
              >
                + {t.name}
              </Button>
            ))}
          </div>
        </>
      )}
      {templates.length === 0 && value.length === 0 && (
        <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Виберіть категорію, і тут з'явиться готовий набір.</p>
      )}
    </Card>
  )
}
