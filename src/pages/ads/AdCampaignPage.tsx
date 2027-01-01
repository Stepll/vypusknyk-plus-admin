import { useEffect, useState } from 'react'
import { Alert, Button, Card, Form, Input, InputNumber, Popconfirm, Select, Spin, message } from 'antd'
import { ArrowLeftOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import { createAdCampaign, getAdCampaign, removeAdCampaign, setAdBudget, updateAdCampaign } from '../../api/ads'
import type { AdCampaignDetail } from '../../api/ads'
import { AD_APPROVALS, AD_REGIONS, DAYS_IN_MONTH, SHOP_URL, money } from '../../constants/ads'

interface FormValues {
  name: string
  dailyBudget: number
  maxCpc: number
  url: string
  regions: number[]
  keywords: string
  negativeKeywords: string
  headlines: string[]
  descriptions: string[]
}

const lines = (text?: string) => (text ?? '').split('\n').map(t => t.trim()).filter(Boolean)
const filled = (list?: string[]) => (list ?? []).map(t => t?.trim()).filter(Boolean)
const errorText = (e: unknown) => e instanceof Error ? e.message : 'Помилка'

const EMPTY: FormValues = {
  name: '', dailyBudget: 100, maxCpc: 5, url: SHOP_URL, regions: [], keywords: '', negativeKeywords: '', headlines: ['', '', ''], descriptions: ['', ''],
}

const valuesOf = (c: AdCampaignDetail): FormValues => ({
  name: c.name, dailyBudget: c.dailyBudget, maxCpc: c.maxCpc, url: c.url, regions: c.regions, headlines: c.headlines, descriptions: c.descriptions,
  keywords: c.keywords.join('\n'), negativeKeywords: c.negativeKeywords.join('\n'),
})

function TextList({ name, label, min, max, length }: { name: 'headlines' | 'descriptions'; label: string; min: number; max: number; length: number }) {
  return (
    <Form.List name={name}>
      {(fields, { add, remove }) => (
        <div style={{ marginBottom: 16 }}>
          {fields.map((field, i) => (
            <div key={field.key} style={{ display: 'flex', gap: 8 }}>
              <Form.Item name={field.name} style={{ flex: 1, marginBottom: 8 }} rules={i < min ? [{ required: true, whitespace: true, message: 'Заповніть' }] : []}>
                <Input maxLength={length} showCount aria-label={`${label} ${i + 1}`} placeholder={`${label} ${i + 1}`} />
              </Form.Item>
              {fields.length > min && <Button type="text" icon={<DeleteOutlined />} aria-label={`Прибрати: ${label} ${i + 1}`} onClick={() => remove(field.name)} />}
            </div>
          ))}
          {fields.length < max && <Button size="small" icon={<PlusOutlined />} onClick={() => add('')}>Додати</Button>}
        </div>
      )}
    </Form.List>
  )
}

/** Google mixes the texts itself, this is one of the possible ads */
function Preview({ values }: { values?: Partial<FormValues> }) {
  const headlines = filled(values?.headlines).slice(0, 3)
  const descriptions = filled(values?.descriptions).slice(0, 2)
  return (
    <Card title="Як це виглядатиме">
      <div style={{ fontSize: 12, color: '#4d5156' }}><b>Реклама</b> · {values?.url || SHOP_URL}</div>
      <div style={{ fontSize: 18, lineHeight: 1.35, color: '#1a0dab', margin: '4px 0', overflowWrap: 'anywhere' }}>{headlines.join(' | ') || 'Заголовки'}</div>
      <div style={{ color: '#4d5156', overflowWrap: 'anywhere' }}>{descriptions.join(' ') || 'Описи'}</div>
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '12px 0 0' }}>Це приблизний вигляд: Google сам вибирає, які заголовки й описи поєднати.</p>
    </Card>
  )
}

export default function AdCampaignPage() {
  const { id } = useParams<{ id: string }>()
  // Another campaign is another form
  return <Campaign key={id} id={id === 'new' ? null : Number(id)} />
}

function Campaign({ id }: { id: number | null }) {
  const navigate = useNavigate()
  const [form] = Form.useForm<FormValues>()
  const values = Form.useWatch([], form) as Partial<FormValues> | undefined
  const [campaign, setCampaign] = useState<AdCampaignDetail>()
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (id === null) return
    let current = true
    getAdCampaign(id).then(c => { if (current) setCampaign(c) }).catch((e: unknown) => { if (current) setError(errorText(e)) })
    return () => { current = false }
  }, [id])

  async function save(v: FormValues) {
    setSaving(true)
    try {
      if (campaign && !campaign.isEditable) {
        await setAdBudget(campaign.id, v.dailyBudget)
      } else {
        const data = {
          name: v.name, dailyBudget: v.dailyBudget, maxCpc: v.maxCpc, url: v.url, regions: v.regions ?? [],
          keywords: lines(v.keywords), negativeKeywords: lines(v.negativeKeywords), headlines: filled(v.headlines), descriptions: filled(v.descriptions),
        }
        if (id === null) await createAdCampaign(data)
        else await updateAdCampaign(id, data)
      }
      message.success(id === null ? 'Кампанію створено. Вона зупинена, запустіть її перемикачем у списку' : 'Збережено', id === null ? 6 : 3)
      navigate('/ads')
    } catch (e) {
      message.error(errorText(e), 8)
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (id === null) return
    try {
      await removeAdCampaign(id)
      message.success('Кампанію видалено')
      navigate('/ads')
    } catch (e) {
      message.error(errorText(e), 8)
    }
  }

  const full = id === null || campaign?.isEditable
  const approval = campaign?.approval ? AD_APPROVALS[campaign.approval] : undefined
  const budget = values?.dailyBudget ?? 0

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <Button icon={<ArrowLeftOutlined />} aria-label="До списку кампаній" onClick={() => navigate('/ads')} />
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0, flex: 1 }}>{id === null ? 'Нова кампанія' : campaign?.name ?? 'Кампанія'}</h2>
        {campaign && (
          <Popconfirm title="Видалити кампанію?" description="Повернути її не можна. Щоб зупинити на час, вимкніть її в списку." okText="Видалити" cancelText="Скасувати" okButtonProps={{ danger: true }} onConfirm={remove}>
            <Button danger icon={<DeleteOutlined />}>Видалити</Button>
          </Popconfirm>
        )}
      </div>

      {error && <Alert type="error" showIcon title={error} />}
      {id !== null && !campaign && !error && <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>}

      {(id === null || campaign) && (
        <Form form={form} layout="vertical" initialValues={campaign ? valuesOf(campaign) : EMPTY} onFinish={save} scrollToFirstError>
          {approval && <Alert type={approval.type} showIcon style={{ marginBottom: 16 }} title={approval.label} />}
          {campaign?.isEnabled && full && <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Кампанія запущена, тому зміни одразу підуть у рекламу. Змінені тексти Google перевіряє знову." />}
          {campaign && !full && <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Цю кампанію налаштовано в Google Ads так, що тут її повністю не показати. Можна змінити бюджет, запустити або зупинити, решту змінюйте в Google Ads." />}

          <div className="phone-stack" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div style={{ flex: 3, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card title="Основне">
                {full && <Form.Item name="name" label="Назва" extra="Її бачите лише ви" rules={[{ required: true, whitespace: true, message: 'Вкажіть назву' }]}><Input maxLength={100} /></Form.Item>}
                <Form.Item name="dailyBudget" label="Бюджет на день" rules={[{ required: true, message: 'Вкажіть бюджет' }]}
                  extra={campaign?.sharedBudget ? 'Бюджет спільний для кількох кампаній, змініть його в Google Ads' : `До ${money(Math.round(budget * DAYS_IN_MONTH))} на місяць без ПДВ. За один день Google може витратити вдвічі більше, але за місяць не вийде за цю суму`}>
                  <InputNumber min={1} max={100_000} precision={2} suffix="грн" style={{ width: 200 }} disabled={campaign?.sharedBudget} />
                </Form.Item>
                {full && (
                  <>
                    <Form.Item name="maxCpc" label="Найбільша ціна за натискання" extra="Дорожче за одне натискання Google не візьме. Якщо показів мало, підніміть її" rules={[{ required: true, message: 'Вкажіть ціну' }]}>
                      <InputNumber min={1} max={100_000} precision={2} suffix="грн" style={{ width: 200 }} />
                    </Form.Item>
                    <Form.Item name="url" label="Сторінка сайту" extra="Сюди потрапить людина після натискання" rules={[{ required: true, message: 'Вкажіть посилання' }, { pattern: /^https:\/\/vypusk\.com\.ua(\/|$)/, message: `Посилання має починатися з ${SHOP_URL}` }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="regions" label="Де показувати" style={{ marginBottom: 0 }}>
                      <Select mode="multiple" allowClear placeholder="Уся Україна" options={AD_REGIONS} optionFilterProp="label" />
                    </Form.Item>
                  </>
                )}
              </Card>

              {full && (
                <>
                  <Card title="Ключові слова">
                    <Form.Item name="keywords" label="За якими словами показувати" rules={[{ validator: (_, v: string) => lines(v).length ? Promise.resolve() : Promise.reject(new Error('Додайте хоча б одне')) }]} required
                      extra="Кожна фраза з нового рядка. Показується, коли людина шукає цю фразу або схожу за змістом. У [квадратних дужках] лише саме цей запит.">
                      <Input.TextArea autoSize={{ minRows: 5, maxRows: 16 }} placeholder={'іменні стрічки на випускний\n[стрічки випускник]'} />
                    </Form.Item>
                    <Form.Item name="negativeKeywords" label="Слова-винятки" style={{ marginBottom: 0 }} extra="Якщо в запиті є таке слово, реклама не покажеться і гроші не витратяться">
                      <Input.TextArea autoSize={{ minRows: 3, maxRows: 12 }} placeholder={'безкоштовно\nсвоїми руками'} />
                    </Form.Item>
                  </Card>
                  <Card title="Тексти оголошення">
                    <div style={{ marginBottom: 8 }}>Заголовки, від 3 до 15</div>
                    <TextList name="headlines" label="Заголовок" min={3} max={15} length={30} />
                    <div style={{ marginBottom: 8 }}>Описи, від 2 до 4</div>
                    <TextList name="descriptions" label="Опис" min={2} max={4} length={90} />
                  </Card>
                </>
              )}
              <div><Button type="primary" htmlType="submit" loading={saving} disabled={!full && campaign?.sharedBudget}>{id === null ? 'Створити зупиненою' : 'Зберегти'}</Button></div>
            </div>
            {full && <div style={{ flex: 2, minWidth: 0 }}><Preview values={values} /></div>}
          </div>
        </Form>
      )}
    </div>
  )
}
