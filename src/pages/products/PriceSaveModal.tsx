import { useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Alert, Modal, message } from 'antd'
import { Link } from 'react-router-dom'
import { authStore } from '../../stores/AuthStore'
import { pricesStore } from '../../stores/PricesStore'
import type { PriceChange } from '../../api/productPrices'
import { formatDifference, formatPrice, percentOf } from '../../utils/prices'
import { plural } from '../../utils/plural'

/** A change from which it is worth to look once more, in percent */
const BIG = 30
const SHOWN = 5

interface Props {
  onClose: () => void
}

/** The last look before buyers see the new prices */
const PriceSaveModal = observer(({ onClose }: Props) => {
  const [saving, setSaving] = useState(false)
  const { changes, byId } = pricesStore
  const higher = changes.filter(c => c.price > c.was).length
  const hidden = changes.filter(c => byId.get(c.id)?.isDeleted).length
  const size = (c: PriceChange) => Math.abs(percentOf(c.was, c.price))
  const big = changes.filter(c => size(c) >= BIG).sort((a, b) => size(b) - size(a))

  // A ribbon that costs exactly as the common one with a name has the price for many, any other ribbon does not
  const ribbons = changes.flatMap(c => {
    const named = byId.get(c.id)?.namedPrice
    return named === undefined ? [] : [{ ...c, named }]
  })
  const losing = ribbons.filter(c => c.was === c.named).length
  const getting = ribbons.filter(c => c.price === c.named).length
  const RIBBONS: [string, string, string] = ['стрічка', 'стрічки', 'стрічок']

  const save = async () => {
    setSaving(true)
    try {
      const skipped = await pricesStore.save()
      if (skipped > 0) message.warning(`Не збережено цін: ${skipped}. Ці товари тим часом змінили або видалили. Перевірте їх у таблиці`, 8)
      onClose()
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зберегти ціни', 6)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title={`Зберегти ${changes.length} ${plural(changes.length, ['нову ціну', 'нові ціни', 'нових цін'])}?`}
      okText="Зберегти"
      cancelText="Назад"
      confirmLoading={saving}
      closable={!saving}
      cancelButtonProps={{ disabled: saving }}
      mask={{ closable: false }}
      onOk={save}
      onCancel={onClose}
    >
      <p style={{ margin: '0 0 12px' }}>
        Вищих: {higher}, нижчих: {changes.length - higher}{hidden > 0 && `, з них у прихованих товарів: ${hidden}`}.
        Покупці одразу побачать нові ціни. Уже оформлені замовлення не зміняться.
      </p>
      {big.length > 0 && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 12 }}
          title={`Ціна міняється на ${BIG} % або більше: ${big.length}`}
          description={(
            <>
              {big.slice(0, SHOWN).map(c => (
                <div key={c.id} style={{ overflowWrap: 'anywhere' }}>
                  {formatPrice(c.was)} → <strong>{formatPrice(c.price)} грн</strong> ({formatDifference(Math.round(percentOf(c.was, c.price)))} %) {byId.get(c.id)?.name}
                </div>
              ))}
              {big.length > SHOWN && <div>та ще {big.length - SHOWN}</div>}
            </>
          )}
        />
      )}
      {ribbons.length > 0 && (
        <Alert
          type={losing + getting > 0 ? 'warning' : 'info'}
          showIcon
          title="Стрічки з іменем"
          description={(
            <>
              {losing > 0 && (
                <p style={{ margin: '0 0 8px' }}>
                  {losing} {plural(losing, RIBBONS)} зараз {plural(losing, ['коштує', 'коштують', 'коштують'])} рівно стільки, скільки звичайна іменна,
                  тому {plural(losing, ['має', 'мають', 'мають'])} гуртову ціну. З новою ціною гуртової не буде.
                </p>
              )}
              {getting > 0 && (
                <p style={{ margin: '0 0 8px' }}>
                  {getting} {plural(getting, RIBBONS)} {plural(getting, ['коштуватиме', 'коштуватимуть', 'коштуватимуть'])} рівно стільки, скільки звичайна іменна,
                  і {plural(getting, ['матиме', 'матимуть', 'матимуть'])} гуртову ціну.
                </p>
              )}
              Іменну й гуртову ціну тут не змінити. Вони в {authStore.canOpen('settings.app')
                ? <Link to="/settings/app" target="_blank">налаштуваннях магазину</Link>
                : 'налаштуваннях магазину'}, «Ціни на стрічки».
            </>
          )}
        />
      )}
    </Modal>
  )
})

export default PriceSaveModal
