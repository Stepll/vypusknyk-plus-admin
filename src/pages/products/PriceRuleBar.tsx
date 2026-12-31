import { useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Button, Checkbox, InputNumber, Segmented, Select, message } from 'antd'
import { CalculatorOutlined } from '@ant-design/icons'
import { pricesStore } from '../../stores/PricesStore'
import { isPrice } from '../../utils/prices'
import type { PriceAction, PriceRule, Rounding } from '../../utils/prices'
import { plural } from '../../utils/plural'

const ACTIONS: { value: PriceAction; label: string }[] = [
  { value: 'raise', label: 'Підняти' },
  { value: 'lower', label: 'Знизити' },
  { value: 'set', label: 'Однакова ціна' },
  { value: 'round', label: 'Лише округлити' },
]

const ROUNDINGS: { value: Rounding; label: string }[] = [
  { value: '0.01', label: 'Не округлювати' },
  { value: '1', label: 'До 1 грн' },
  { value: '5', label: 'До 5 грн' },
  { value: '10', label: 'До 10 грн' },
  { value: '50', label: 'До 50 грн' },
  { value: '9', label: 'Щоб закінчувалась на 9' },
]

const DIRECTIONS: { value: PriceRule['direction']; label: string }[] = [
  { value: 'nearest', label: 'До найближчої' },
  { value: 'up', label: 'Вгору' },
  { value: 'down', label: 'Вниз' },
]

/** How to count the new prices. Nothing is saved here */
const PriceRuleBar = observer(() => {
  const [rule, setRule] = useState<PriceRule>({ action: 'raise', value: null, unit: 'percent', rounding: '1', direction: 'nearest' })
  const [fromNew, setFromNew] = useState(false)
  const change = (part: Partial<PriceRule>) => setRule(old => ({ ...old, ...part }))

  const { action, value, unit, rounding, direction } = rule
  const relative = action === 'raise' || action === 'lower'
  const count = pricesStore.targets.length
  const ready = count > 0 && (
    action === 'round' ? rounding !== '0.01'
      : action === 'set' ? isPrice(value)
        : !!value && value > 0 && !(action === 'lower' && unit === 'percent' && value >= 100)
  )

  const apply = () => {
    if (!ready) return
    const { changed, same, impossible } = pricesStore.apply(rule, fromNew && action !== 'set')
    const notes = [
      same > 0 && `без змін: ${same}`,
      impossible > 0 && `пропущено, бо ціна вийшла б 0 або менша: ${impossible}`,
    ].filter(Boolean).join(', ')
    const text = `Нових цін: ${changed}${notes && `, ${notes}`}`
    if (impossible > 0 || changed === 0) message.warning(text, 6)
    else message.success(text)
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
      <Segmented value={action} options={ACTIONS} onChange={v => change({ action: v })} aria-label="Що зробити з ціною" style={{ maxWidth: '100%', overflowX: 'auto' }} />
      {action !== 'round' && (
        <InputNumber<number>
          min={0}
          decimalSeparator=","
          controls={false}
          value={value}
          onChange={v => change({ value: v })}
          onPressEnter={apply}
          placeholder={relative ? 'На скільки' : 'Ціна'}
          suffix={action === 'set' ? 'грн' : undefined}
          aria-label={relative ? 'На скільки' : 'Нова ціна'}
          style={{ width: 120 }}
        />
      )}
      {relative && (
        <Segmented
          value={unit}
          options={[{ value: 'percent', label: '%' }, { value: 'uah', label: 'грн' }]}
          onChange={v => change({ unit: v as PriceRule['unit'] })}
          aria-label="Відсотки чи гривні"
        />
      )}
      {action !== 'set' && (
        <>
          <Select value={rounding} options={ROUNDINGS} onChange={v => change({ rounding: v })} aria-label="Округлення" style={{ width: 210 }} />
          {rounding !== '0.01' && (
            <Select value={direction} options={DIRECTIONS} onChange={v => change({ direction: v })} aria-label="Куди округлювати" style={{ width: 150 }} />
          )}
        </>
      )}
      {action !== 'set' && pricesStore.drafts.size > 0 && (
        <Checkbox checked={fromNew} onChange={e => setFromNew(e.target.checked)}>Рахувати від уже нової ціни</Checkbox>
      )}
      <Button type="primary" icon={<CalculatorOutlined />} disabled={!ready} onClick={apply}>
        Порахувати для {count} {plural(count, ['товару', 'товарів', 'товарів'])}
      </Button>
    </div>
  )
})

export default PriceRuleBar
