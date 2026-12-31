import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Alert, Button, Card, Col, DatePicker, Row, Segmented, Spin, Statistic, Table, Tag } from 'antd'
import { LineChartOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { AI_CHANNELS, getMetrics, VISIT_CHANNELS } from '../../api/metrics'
import type { MetricsChannel, MetricsResponse, MetricsTool } from '../../api/metrics'
import { ORDER_SOURCES } from '../../api/orders'

const DAY = 'YYYY-MM-DD'
const SHOWN_DAY = 'DD.MM.YYYY'
type Period = [Dayjs, Dayjs]

const TOOLS: Record<string, string> = {
  catalog: 'Каталог товарів',
  ribbon_options: 'Варіанти стрічки',
  validate_names: 'Перевірка списку імен',
  quote: 'Розрахунок вартості',
  find_delivery_point: 'Відділення Нової Пошти',
  create_order_draft: 'Створення чернетки',
  order_status: 'Стан замовлення',
  orders: 'Список замовлень',
  order_details: 'Деталі замовлення',
  names_for_print: 'Імена для друку',
  change_order_status: 'Зміна статусу',
  stock: 'Залишки на складі',
  products: 'Список товарів',
  product_fields: 'Категорії й характеристики товарів',
  preview_products: 'Перевірка товарів',
  save_products: 'Збереження товарів',
}

/** Orders come from February to the end of May; from June on the next season is the one to look at */
function presets(): Record<string, Period> {
  const today = dayjs()
  const year = today.year() + (today.month() > 4 ? 1 : 0)
  return {
    '7 днів': [today.subtract(6, 'day'), today],
    '30 днів': [today.subtract(29, 'day'), today],
    'Рік': [today.subtract(1, 'year').add(1, 'day'), today],
    [`Сезон ${year}`]: [dayjs(`${year}-02-01`), dayjs(`${year}-05-31`)],
  }
}

const number = (n: number) => n.toLocaleString('uk-UA')
const money = (n: number) => `${number(n)} грн`
const share = (part: number, all: number) => all ? `${Math.round(part / all * 100)}%` : '—'
const sum = <T,>(rows: T[], value: (row: T) => number) => rows.reduce((s, row) => s + value(row), 0)

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <Card title={title} style={{ height: '100%' }}>
      {children}
      {note && <p style={{ color: '#8c8c8c', fontSize: 13, margin: '12px 0 0' }}>{note}</p>}
    </Card>
  )
}

function ToolsTable({ tools }: { tools: MetricsTool[] }) {
  return (
    <Table<MetricsTool>
      rowKey="tool" size="small" pagination={false} dataSource={tools}
      locale={{ emptyText: 'Ще не користувалися' }}
      columns={[
        { title: 'Інструмент', dataIndex: 'tool', render: (t: string) => TOOLS[t] ?? t },
        { title: 'Виконано', dataIndex: 'done', align: 'right', render: number },
        { title: 'Відмов', dataIndex: 'refused', align: 'right', render: number },
      ]}
    />
  )
}

function Metrics({ data }: { data: MetricsResponse }) {
  const { sources, channels, drafts, tools, names } = data
  const orders = sum(sources, s => s.orders)
  const visits = sum(channels, c => c.visits)
  const fromAi = channels.filter(c => AI_CHANNELS.includes(c.channel))
  const shopTools = tools.filter(t => !t.isAdmin)
  const calls = sum(shopTools, t => t.done + t.refused)

  const totals: [title: string, value: number, note: string][] = [
    ['Замовлень', orders, `на ${money(sum(sources, s => s.total))}`],
    ['Відвідувань сайту', visits, `замовлень із сайту: ${number(sum(channels, c => c.orders))}`],
    ['Прийшли з AI-чатів', sum(fromAi, c => c.visits), `замовлень: ${number(sum(fromAi, c => c.orders))}`],
    ['Запитів від AI покупців', calls, `чернеток: ${number(drafts.created)}`],
  ]

  return (
    <Row gutter={[16, 16]}>
      {totals.map(([title, value, note]) => (
        <Col key={title} xs={12} xl={6}>
          <Card style={{ height: '100%' }}>
            <Statistic title={title} value={value} formatter={v => number(Number(v))} />
            <div style={{ color: '#8c8c8c', fontSize: 13 }}>{note}</div>
          </Card>
        </Col>
      ))}

      <Col xs={24} xl={12}>
        <Block title="Замовлення за джерелом" note="Оплачено: надійшла вся потрібна передоплата. Непідтверджені чернетки сюди не входять.">
          <Table
            rowKey="source" size="small" pagination={false} dataSource={sources}
            locale={{ emptyText: 'Замовлень немає' }}
            columns={[
              { title: 'Джерело', dataIndex: 'source', render: (s: MetricsResponse['sources'][number]['source']) => ORDER_SOURCES[s] ?? s },
              { title: 'Замовлень', dataIndex: 'orders', align: 'right', render: number },
              { title: 'Оплачено', dataIndex: 'paid', align: 'right', render: number },
              { title: 'Сума', dataIndex: 'total', align: 'right', render: money },
            ]}
          />
        </Block>
      </Col>

      <Col xs={24} xl={12}>
        <Block title="Чернетки від AI-помічників" note="Скільки замовлень, зібраних у чаті з AI, люди підтвердили й оплатили.">
          <Row gutter={[16, 16]}>
            {([['Створено', drafts.created], ['Підтверджено', drafts.confirmed], ['Оплачено', drafts.paid]] as const).map(([title, value], i) => (
              <Col key={title} xs={8}>
                <Statistic title={title} value={value} />
                {i > 0 && <div style={{ color: '#8c8c8c', fontSize: 13 }}>{share(value, drafts.created)}</div>}
              </Col>
            ))}
          </Row>
        </Block>
      </Col>

      <Col xs={24} xl={12}>
        <Block title="Звідки приходять на сайт" note="Замовлення рахується за тим, хто останнім привів покупця протягом 30 днів. Застосунки часто не кажуть, звідки людина, тоді це «Напряму або невідомо». Оплачено: надійшла вся потрібна передоплата.">
          <Table<MetricsChannel>
            rowKey="channel" size="small" pagination={false} dataSource={channels}
            locale={{ emptyText: 'Відвідувань немає' }}
            columns={[
              {
                title: 'Звідки', dataIndex: 'channel',
                render: (c: string) => <>{VISIT_CHANNELS[c] ?? c} {AI_CHANNELS.includes(c) && <Tag color="purple">AI</Tag>}</>,
              },
              { title: 'Відвідувань', dataIndex: 'visits', align: 'right', render: number },
              { title: 'Замовлень', dataIndex: 'orders', align: 'right', render: number },
              { title: 'Оплачено', dataIndex: 'paid', align: 'right', render: number },
              { title: 'Сума', dataIndex: 'total', align: 'right', render: money },
            ]}
          />
        </Block>
      </Col>

      <Col xs={24} xl={12}>
        <Block title="Перевірка імен через AI" note="Дублікати, латиниця серед кирилиці, задовгі імена. Списки, які вписують на самому сайті, тут не рахуються.">
          <Row gutter={[16, 16]}>
            {([['Списків', names.lists], ['З помилками', names.listsWithProblems], ['Знайдено помилок', names.problems]] as const).map(([title, value]) => (
              <Col key={title} xs={8}><Statistic title={title} value={value} /></Col>
            ))}
          </Row>
        </Block>
      </Col>

      <Col xs={24} xl={12}>
        <Block title="Що AI робить для покупців" note="Відмова: помічник надіслав щось неможливе, наприклад несумісні матеріал і друк, і отримав пояснення.">
          <ToolsTable tools={shopTools} />
        </Block>
      </Col>

      <Col xs={24} xl={12}>
        <Block title="Що AI робить для адмінів">
          <ToolsTable tools={tools.filter(t => t.isAdmin)} />
        </Block>
      </Col>
    </Row>
  )
}

export default function MetricsPage() {
  const [options] = useState(presets)
  const [period, setPeriod] = useState<Period>(options['30 днів'])
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; data?: MetricsResponse; error?: string }>()

  const [from, to] = [period[0].format(DAY), period[1].format(DAY)]
  const key = `${from} ${to} ${attempt}`
  useEffect(() => {
    let current = true
    getMetrics(from, to)
      .then(data => { if (current) setResult({ key, data }) })
      .catch((e: unknown) => { if (current) setResult({ key, error: e instanceof Error ? e.message : 'Помилка' }) })
    return () => { current = false }
  }, [from, to, key])

  const loading = result?.key !== key
  const { data, error } = result ?? {}
  const preset = Object.keys(options).find(name => options[name][0].isSame(period[0], 'day') && options[name][1].isSame(period[1], 'day'))
  const since = data?.countingSince

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LineChartOutlined style={{ color: '#fff', fontSize: 18 }} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Метрики</h2>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Звідки приходять покупці й що дає AI</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Segmented options={Object.keys(options)} value={preset ?? ''} onChange={name => setPeriod(options[name])} />
          <DatePicker.RangePicker
            allowClear={false} format={SHOWN_DAY} value={period} inputReadOnly
            onChange={dates => { if (dates?.[0] && dates[1]) setPeriod([dates[0], dates[1]]) }}
          />
        </div>
      </div>

      {error && !loading && (
        <Alert type="error" showIcon title={`Метрики не завантажились: ${error}`}
          action={<Button size="small" onClick={() => setAttempt(a => a + 1)}>Спробувати ще</Button>} />
      )}
      {data && !loading && (!since || since > data.from) && (
        <Alert type="info" showIcon style={{ marginBottom: 16 }}
          title={since
            ? `Відвідування й запити AI рахуються з ${dayjs(since).format(SHOWN_DAY)}. Замовлення показані за весь період.`
            : 'Відвідування й запити AI ще не рахувалися.'} />
      )}
      {!data && loading && <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>}
      {data && <Spin spinning={loading}><Metrics data={data} /></Spin>}
    </div>
  )
}
