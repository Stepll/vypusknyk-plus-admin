import { useState } from 'react'
import { Button, Popconfirm, message } from 'antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { productsStore } from '../../stores/ProductsStore'

interface Props {
  ids: number[]
  /** Products that match the filter, on all pages */
  total: number
  onChange: (ids: number[]) => void
}

/** Shows or hides all the products chosen in the table */
export default function BulkStatusBar({ ids, total, onChange }: Props) {
  const [busy, setBusy] = useState<'all' | 'show' | 'hide' | null>(null)

  const run = async (what: typeof busy, action: () => Promise<void>) => {
    setBusy(what)
    try {
      await action()
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося змінити статус', 6)
    } finally {
      setBusy(null)
    }
  }

  const setHidden = (hidden: boolean) => run(hidden ? 'hide' : 'show', async () => {
    const changed = await productsStore.setHidden(ids, hidden)
    onChange([])
    if (changed) message.success(`${hidden ? 'Приховано' : 'Зроблено активними'}: ${changed}`)
    else message.info(hidden ? 'Ці товари вже приховані' : 'Ці товари вже активні')
  })

  return (
    <div className="bulk-bar" role="region" aria-label="Дії з вибраними товарами">
      <strong>Вибрано: {ids.length}</strong>
      <Popconfirm
        title={`Зробити активними вибрані товари (${ids.length})?`}
        description="Покупці одразу побачать їх на сайті."
        onConfirm={() => setHidden(false)}
        okText="Так"
        cancelText="Ні"
      >
        <Button icon={<EyeOutlined />} loading={busy === 'show'} disabled={busy !== null}>Зробити активними</Button>
      </Popconfirm>
      <Popconfirm
        title={`Приховати вибрані товари (${ids.length})?`}
        description="Покупці їх більше не побачать. Повернути можна будь-коли."
        onConfirm={() => setHidden(true)}
        okText="Так"
        cancelText="Ні"
      >
        <Button icon={<EyeInvisibleOutlined />} loading={busy === 'hide'} disabled={busy !== null}>Приховати</Button>
      </Popconfirm>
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
