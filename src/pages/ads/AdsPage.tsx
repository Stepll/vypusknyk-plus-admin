import { useEffect, useState } from 'react'
import { Alert, Button, Card, Col, DatePicker, InputNumber, Modal, Progress, Row, Segmented, Spin, Statistic, Switch, Table, Tag, message } from 'antd'
import { CreditCardOutlined, EditOutlined, NotificationOutlined, PlusOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { observer } from 'mobx-react-lite'
import { getAds, setAdState, setAdsLimit } from '../../api/ads'
import type { AdCampaign, AdsOverview } from '../../api/ads'
import { AD_REASONS, AD_STATUSES, BILLING_URL, DAYS_IN_MONTH, money } from '../../constants/ads'
import { authStore } from '../../stores/AuthStore'
import { presets } from '../../utils/periods'
import type { Period } from '../../utils/periods'

const DAY = 'YYYY-MM-DD'
const number = (n: number) => n.toLocaleString('uk-UA')
const each = (cost: number, count: number) => count ? money(Math.round(cost / count * 100) / 100) : '—'
const errorText = (e: unknown) => e instanceof Error ? e.message : 'Помилка'

const AdsPage = observer(() => {
  const navigate = useNavigate()
  const [options] = useState(presets)
  const [period, setPeriod] = useState<Period>(options['30 днів'])
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; data?: AdsOverview; error?: string }>()
  const [limit, setLimit] = useState<number | null>()
  const [savingLimit, setSavingLimit] = useState(false)

  const [from, to] = [period[0].format(DAY), period[1].format(DAY)]
  const key = `${from} ${to} ${attempt}`
  useEffect(() => {
    let current = true
    getAds(from, to)
      .then(data => { if (current) setResult({ key, data }) })
      .catch((e: unknown) => { if (current) setResult(old => ({ key, data: old?.data, error: errorText(e) })) })
    return () => { current = false }
  }, [from, to, key])

  const loading = result?.key !== key
  const { data, error } = result ?? {}
  const reload = () => setAttempt(a => a + 1)
  const preset = Object.keys(options).find(name => options[name][0].isSame(period[0], 'day') && options[name][1].isSame(period[1], 'day'))

  async function changeState(campaign: AdCampaign, isEnabled: boolean) {
    try {
      await setAdState(campaign.id, isEnabled)
      message.success(isEnabled ? 'Кампанію запущено' : 'Кампанію зупинено')
    } catch (e) {
      message.error(errorText(e), 8)
    }
    reload()
  }

  function toggle(campaign: AdCampaign, isEnabled: boolean) {
    if (!isEnabled) return changeState(campaign, false)
    Modal.confirm({
      title: `Запустити «${campaign.name}»?`,
      content: `Google почне списувати гроші з картки: до ${money(Math.round(campaign.dailyBudget * DAYS_IN_MONTH))} на місяць і ПДВ, якщо він є.`,
      okText: 'Запустити', cancelText: 'Скасувати',
      onOk: () => changeState(campaign, true),
    })
  }

  async function saveLimit() {
    if (limit == null) return
    setSavingLimit(true)
    try {
      await setAdsLimit(limit)
      setLimit(undefined)
      reload()
    } catch (e) {
      message.error(errorText(e))
    } finally {
      setSavingLimit(false)
    }
  }

  const totals: [title: string, value: string, note: string][] = data ? [
    ['Витрачено', money(data.results.cost), `без ПДВ, показів: ${number(data.results.impressions)}`],
    ['Натискань', number(data.results.clicks), `одне коштує ${each(data.results.cost, data.results.clicks)}`],
    ['Замовлень', number(data.orders), `на ${money(data.ordersTotal)}`],
    ['Оплачено', number(data.paidOrders), `реклама на одне: ${each(data.results.cost, data.paidOrders)}`],
  ] : []

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <NotificationOutlined style={{ color: '#fff', fontSize: 18 }} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Реклама</h2>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Оголошення в пошуку Google</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Button icon={<CreditCardOutlined />} href={BILLING_URL} target="_blank" rel="noreferrer">Оплата в Google</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/ads/new')}>Нова кампанія</Button>
        </div>
      </div>

      {error && !loading && (
        <Alert type="error" showIcon style={{ marginBottom: 16 }} title={error} action={<Button size="small" onClick={reload}>Спробувати ще</Button>} />
      )}
      {!data && loading && <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>}

      {data && (
        <Spin spinning={loading}>
          <Card title="Місячний ліміт" style={{ marginBottom: 16 }}
            extra={authStore.isSuperAdmin && <Button size="small" icon={<EditOutlined />} onClick={() => setLimit(data.monthlyLimit)}>Змінити</Button>}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <span>Цього місяця витрачено <b>{money(data.spentThisMonth)}</b> з {money(data.monthlyLimit)}</span>
              <span style={{ color: '#8c8c8c' }}>Запущені кампанії можуть витратити до {money(Math.round(data.planned))} на місяць</span>
            </div>
            <Progress showInfo={false} percent={data.monthlyLimit ? Math.min(100, data.spentThisMonth / data.monthlyLimit * 100) : 0} />
            {data.planned > data.monthlyLimit && (
              <Alert type="warning" showIcon style={{ marginTop: 8 }} title="Бюджети запущених кампаній більші за ліміт. Їх могли змінити в самому Google Ads: зменште бюджет або зупиніть кампанію." />
            )}
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: '8px 0 0' }}>
              Адмінка не дасть запустити кампанії, бюджети яких разом більші за ліміт. Суми без ПДВ. Зміни в самому Google Ads вона зупинити не може.
            </p>
          </Card>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            <Segmented options={Object.keys(options)} value={preset ?? ''} onChange={name => setPeriod(options[name])} />
            <DatePicker.RangePicker
              allowClear={false} format="DD.MM.YYYY" value={period} inputReadOnly
              onChange={dates => { if (dates?.[0] && dates[1]) setPeriod([dates[0], dates[1]]) }}
            />
          </div>

          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            {totals.map(([title, value, note]) => (
              <Col key={title} xs={12} xl={6}>
                <Card style={{ height: '100%' }}>
                  <Statistic title={title} value={value} />
                  <div style={{ color: '#8c8c8c', fontSize: 13 }}>{note}</div>
                </Card>
              </Col>
            ))}
          </Row>

          <Card title="Кампанії">
            <Table<AdCampaign>
              rowKey="id" pagination={false} dataSource={data.campaigns}
              locale={{ emptyText: 'Кампаній ще немає' }}
              columns={[
                { title: 'Працює', dataIndex: 'isEnabled', width: 90, render: (on: boolean, c) => <Switch checked={on} aria-label={`Запустити «${c.name}»`} onChange={v => toggle(c, v)} /> },
                { title: 'Назва', dataIndex: 'name', render: (name: string, c) => <Link to={`/ads/${c.id}`}>{name}</Link> },
                {
                  title: 'Стан', dataIndex: 'primaryStatus',
                  render: (s: string, c) => {
                    const reasons = c.isEnabled ? c.reasons.map(r => AD_REASONS[r]).filter(Boolean) : []
                    return (
                      <>
                        <Tag color={AD_STATUSES[s]?.color}>{AD_STATUSES[s]?.label ?? (c.isEnabled ? 'Запущена' : 'Зупинена')}</Tag>
                        {reasons.length > 0 && <div style={{ color: '#8c8c8c', fontSize: 12 }}>{reasons.join(', ')}</div>}
                      </>
                    )
                  },
                },
                { title: 'На день', dataIndex: 'dailyBudget', align: 'right', render: money },
                { title: 'Показів', dataIndex: ['results', 'impressions'], align: 'right', render: number },
                { title: 'Натискань', dataIndex: ['results', 'clicks'], align: 'right', render: number },
                { title: 'Витрачено', dataIndex: ['results', 'cost'], align: 'right', render: money },
              ]}
            />
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: '12px 0 0' }}>
              Google оновлює витрати й натискання із запізненням до кількох годин. Замовлення рахуються за нашим обліком: покупець натискав на рекламу протягом 30 днів до замовлення.
            </p>
          </Card>
        </Spin>
      )}

      <Modal title="Місячний ліміт на рекламу" open={limit !== undefined} onCancel={() => setLimit(undefined)} onOk={saveLimit}
        okText="Зберегти" cancelText="Скасувати" confirmLoading={savingLimit} okButtonProps={{ disabled: limit == null }}>
        <InputNumber min={0} max={1_000_000} value={limit} onChange={setLimit} suffix="грн" style={{ width: 200 }} aria-label="Ліміт на місяць" />
        <p style={{ color: '#8c8c8c', fontSize: 13, margin: '12px 0 0' }}>
          Без ПДВ. Якщо Google додає 20% ПДВ, з картки за місяць спишеться до {money(Math.round((limit ?? 0) * 1.2))}. Уже запущені кампанії новий ліміт не зупинить.
        </p>
      </Modal>
    </div>
  )
})

export default AdsPage
