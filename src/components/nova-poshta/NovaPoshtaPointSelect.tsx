import { useEffect, useRef, useState } from 'react'
import { Select } from 'antd'
import { searchCities, searchWarehouses } from '../../api/waybills'

export interface NovaPoshtaPoint {
  cityName: string
  cityRef: string
  warehouseName: string
  warehouseRef: string
}

interface LookupProps<T> {
  id: string
  search: (text: string) => Promise<T[]>
  minLength: number
  text: string
  placeholder: string
  disabled?: boolean
  onSelect: (item: T) => void
}

function Lookup<T extends { ref: string; name: string }>({ id, search, minLength, text, placeholder, disabled, onSelect }: LookupProps<T>) {
  const [items, setItems] = useState<T[]>([])
  const [hint, setHint] = useState('Почніть вводити назву')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const last = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  function load(value: string, delay: number) {
    clearTimeout(timer.current)
    // A slow answer to an older search must not replace a newer one
    const request = ++last.current
    setItems([])
    if (value.trim().length < minLength) { setHint('Почніть вводити назву'); return }
    setHint('Завантаження...')
    timer.current = setTimeout(async () => {
      try {
        const found = await search(value)
        if (request === last.current) { setItems(found); setHint(minLength ? 'Нічого не знайдено. Пишіть назву українською' : 'Нічого не знайдено') }
      } catch (e) {
        if (request === last.current) setHint(e instanceof Error ? e.message : 'Нова Пошта не відповідає')
      }
    }, delay)
  }

  return (
    <Select
      id={id}
      showSearch={{ filterOption: false, onSearch: value => load(value, 350) }}
      style={{ width: '100%' }}
      value={text || undefined}
      options={items.map(i => ({ value: i.ref, label: i.name }))}
      placeholder={placeholder}
      disabled={disabled}
      notFoundContent={hint}
      onOpenChange={open => { if (open && minLength === 0) load('', 0) }}
      onChange={ref => {
        const item = items.find(i => i.ref === ref)
        if (item) onSelect(item)
      }}
    />
  )
}

interface Props {
  id: string
  value: NovaPoshtaPoint
  onChange: (point: NovaPoshtaPoint) => void
}

/** City and branch search. cityRef and warehouseRef are empty until a branch is chosen from the list. */
export default function NovaPoshtaPointSelect({ id, value, onChange }: Props) {
  const [settlementRef, setSettlementRef] = useState('')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Lookup
        id={`${id}-city`}
        search={searchCities}
        minLength={2}
        text={value.cityName}
        placeholder="Місто"
        onSelect={c => {
          setSettlementRef(c.ref)
          onChange({ cityName: c.name, cityRef: '', warehouseName: '', warehouseRef: '' })
        }}
      />
      <Lookup
        key={settlementRef}
        id={`${id}-warehouse`}
        search={text => searchWarehouses(settlementRef, text)}
        minLength={0}
        text={value.warehouseName}
        placeholder="Відділення або поштомат"
        disabled={!settlementRef}
        onSelect={w => onChange({ ...value, cityRef: w.cityRef, warehouseRef: w.ref, warehouseName: w.name })}
      />
      {!settlementRef && value.warehouseName && (
        <span style={{ fontSize: 12, color: '#8c8c8c' }}>Щоб змінити відділення, спочатку знову оберіть місто.</span>
      )}
    </div>
  )
}
