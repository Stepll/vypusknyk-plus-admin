import { useEffect, useState } from 'react'
import { Card, Select, message } from 'antd'
import { Link } from 'react-router-dom'
import { getCorelTemplates, setProductCorel } from '../../api/corel'
import type { CorelTemplate } from '../../api/corel'
import CorelPicture from '../../components/corel/CorelPicture'

interface Chosen {
  plain: number | null
  named: number | null
}

interface Props {
  productId: number
  saved: Chosen
}

/** Which ribbon of a CorelDRAW file the product is printed from. Saved at once, like photos */
export default function CorelCard({ productId, saved }: Props) {
  const [templates, setTemplates] = useState<CorelTemplate[] | null>(null)
  const [chosen, setChosen] = useState(saved)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let left = false
    getCorelTemplates().then(all => { if (!left) setTemplates(all) }).catch(() => { if (!left) setTemplates([]) })
    return () => { left = true }
  }, [])

  const save = async (next: Chosen) => {
    setSaving(true)
    try {
      await setProductCorel(productId, next.plain, next.named)
      setChosen(next)
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зберегти шаблон Corel')
    } finally {
      setSaving(false)
    }
  }

  const files = [...new Set(templates?.map(t => t.fileName))]
  const options = files.map(name => ({
    label: name,
    options: templates!.filter(t => t.fileName === name).map(t => ({ value: t.id, label: t.name })),
  }))

  const field = (key: keyof Chosen, label: string) => {
    const template = templates?.find(t => t.id === chosen[key])
    return (
      <div style={{ flex: 1, minWidth: 240 }}>
        <label htmlFor={`corel-${key}`} style={{ display: 'block', marginBottom: 6 }}>{label}</label>
        <Select<number>
          id={`corel-${key}`}
          allowClear
          showSearch={{ optionFilterProp: 'label' }}
          value={templates ? chosen[key] ?? undefined : undefined}
          options={options}
          loading={!templates || saving}
          disabled={saving}
          placeholder="Не вибрано"
          onChange={id => save({ ...chosen, [key]: id ?? null })}
          style={{ width: '100%' }}
        />
        {template && (
          <Link to={`/products/corel/${template.fileId}?template=${template.id}`}>
            <CorelPicture of="templates" id={template.id} updatedAt={template.updatedAt} alt={`Шаблон ${template.name}`} style={{ display: 'block', width: '100%', height: 70, objectFit: 'contain', marginTop: 8 }} />
          </Link>
        )}
      </div>
    )
  }

  return (
    <Card style={{ borderRadius: 12, marginBottom: 16 }} title={<span style={{ fontSize: 14, fontWeight: 600 }}>Шаблон Corel</span>}>
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '0 0 12px' }}>
        З нього в замовленні робиться файл для друку. Якщо вибрано лише один шаблон, він підійде для всіх замовлень.{' '}
        <Link to="/products/corel">Усі шаблони</Link>
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {field('plain', 'Замовлення без імен')}
        {field('named', 'Замовлення з іменами')}
      </div>
    </Card>
  )
}
