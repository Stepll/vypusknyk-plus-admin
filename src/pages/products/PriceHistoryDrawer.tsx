import { useEffect, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Alert, Button, Drawer, Empty, Spin, Tooltip } from 'antd'
import { UndoOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getPriceChanges } from '../../api/productPrices'
import type { PriceChange, PricesBatch } from '../../api/productPrices'
import { pricesStore } from '../../stores/PricesStore'
import { formatPrice } from '../../utils/prices'
import { plural } from '../../utils/plural'

const SHOWN = 3

interface Props {
  onClose: () => void
  onRestore: (items: PriceChange[]) => void
}

/** Prices that were changed together lately. The old ones go to the table first and are saved from there */
const PriceHistoryDrawer = observer(({ onClose, onRestore }: Props) => {
  const [batches, setBatches] = useState<PricesBatch[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const unsaved = pricesStore.drafts.size > 0

  useEffect(() => {
    getPriceChanges().then(setBatches).catch((e: Error) => setError(e.message))
  }, [])

  return (
    <Drawer title="Останні зміни цін" open onClose={onClose} size={480}>
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '0 0 12px' }}>
        Зміни, які зачепили кілька товарів одразу. Зміни окремих товарів є в «Історії змін».
      </p>
      {error && <Alert type="error" showIcon title={error} />}
      {!batches && !error && <Spin />}
      {batches?.length === 0 && <Empty description="Ще не було" />}
      {batches?.map(b => (
        <div key={b.at} style={{ padding: '12px 0', borderTop: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <strong>{b.items.length} {plural(b.items.length, ['товар', 'товари', 'товарів'])}</strong>
              <div style={{ color: '#8c8c8c', fontSize: 12 }}>{dayjs(b.at).format('DD.MM.YYYY HH:mm')}, {b.adminName}</div>
            </div>
            <Tooltip title={unsaved ? 'Спершу збережіть або скиньте нові ціни' : undefined}>
              <Button size="small" icon={<UndoOutlined />} disabled={unsaved} onClick={() => onRestore(b.items)}>Повернути старі ціни</Button>
            </Tooltip>
          </div>
          <div style={{ fontSize: 13, marginTop: 6, overflowWrap: 'anywhere' }}>
            {b.items.slice(0, SHOWN).map(i => (
              <div key={i.id}>{formatPrice(i.was)} → {formatPrice(i.price)} грн, {pricesStore.byId.get(i.id)?.name ?? `видалений товар ${i.id}`}</div>
            ))}
            {b.items.length > SHOWN && <div style={{ color: '#8c8c8c' }}>та ще {b.items.length - SHOWN}</div>}
          </div>
        </div>
      ))}
    </Drawer>
  )
})

export default PriceHistoryDrawer
