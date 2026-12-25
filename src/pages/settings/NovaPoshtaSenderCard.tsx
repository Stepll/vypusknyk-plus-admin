import { useState } from 'react'
import { Alert, Button, Card, Radio } from 'antd'
import NovaPoshtaPointSelect, { type NovaPoshtaPoint } from '../../components/nova-poshta/NovaPoshtaPointSelect'
import { getSenders } from '../../api/waybills'

export interface NovaPoshtaConfig {
  sender: Partial<NovaPoshtaPoint> & { counterpartyRef?: string }
  afterpayment: 'money' | 'control'
}

interface Props {
  value: NovaPoshtaConfig
  hasApiKey: boolean
  onChange: (value: NovaPoshtaConfig) => void
}

export default function NovaPoshtaSenderCard({ value, hasApiKey, onChange }: Props) {
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const { sender } = value

  async function check() {
    setChecking(true)
    try {
      const senders = await getSenders()
      setResult(senders.length
        ? { ok: true, text: `Ключ працює. Відправник: ${senders.map(s => `${s.name}, ${s.contactName}, ${s.phone}`).join('; ')}` }
        : { ok: false, text: 'Ключ працює, але в кабінеті немає відправника' })
    } catch (e) {
      setResult({ ok: false, text: e instanceof Error ? e.message : 'Помилка' })
    } finally {
      setChecking(false)
    }
  }

  return (
    <Card title="Накладні" size="small" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}>
        <div>
          <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>Звідки відправляєте</div>
          <NovaPoshtaPointSelect
            id="sender"
            value={{
              cityName: sender.cityName ?? '', cityRef: sender.cityRef ?? '',
              warehouseName: sender.warehouseName ?? '', warehouseRef: sender.warehouseRef ?? '',
            }}
            onChange={point => onChange({ ...value, sender: { ...sender, ...point } })}
          />
        </div>
        <div>
          <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>Накладений платіж</div>
          <Radio.Group
            value={value.afterpayment}
            onChange={e => onChange({ ...value, afterpayment: e.target.value })}
            options={[
              { value: 'money', label: 'Грошовий переказ' },
              { value: 'control', label: 'Контроль оплати (на рахунок ФОП, потрібен договір з НП)' },
            ]}
          />
        </div>
        <div>
          <Button onClick={check} loading={checking} disabled={!hasApiKey}>Перевірити ключ</Button>
          {!hasApiKey && <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 8 }}>Спочатку збережіть API-ключ</span>}
          {result && <Alert type={result.ok ? 'success' : 'error'} title={result.text} style={{ marginTop: 8 }} />}
        </div>
      </div>
    </Card>
  )
}
