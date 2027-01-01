import { Alert, Card, Progress } from 'antd'
import dayjs from 'dayjs'
import type { MetricsResponse } from '../../api/metrics'

const STEPS: Record<string, string> = {
  product: 'Відкрили товар або конструктор',
  cart: 'Поклали в кошик',
  checkout: 'Почали оформлення',
  order: 'Замовили',
}

const number = (n: number) => n.toLocaleString('uk-UA')
const percent = (part: number, all: number) => all ? part / all * 100 : 0
const shown = (value: number) => `${value.toLocaleString('uk-UA', { maximumFractionDigits: value < 10 ? 1 : 0 })}%`

export default function StepsCard({ data }: { data: MetricsResponse }) {
  const since = data.stepsSince
  // Visits were counted before the steps, so for an earlier period the two cannot be compared
  const comparable = !!since && since <= data.from
  const visits = data.channels.reduce((sum, c) => sum + c.visits, 0)
  const rows = [
    ...(comparable ? [{ title: 'Зайшли на сайт', visits }] : []),
    ...data.steps.map(s => ({ title: STEPS[s.step] ?? s.step, visits: s.visits })),
  ]
  const first = rows[0]?.visits ?? 0

  return (
    <Card title="Шлях до покупки" style={{ height: '100%' }}>
      {!comparable && (
        <Alert type="info" showIcon style={{ marginBottom: 16 }}
          title={since ? `Рахується з ${dayjs(since).format('DD.MM.YYYY')}. Щоб порівняти з усіма відвідуваннями, виберіть період від цього дня.` : 'Ще не рахувалося: з\'явиться після перших відвідувань.'} />
      )}
      {rows.map((row, i) => (
        <div key={row.title} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <span>{row.title}</span>
            <span>
              <b>{number(row.visits)}</b>
              {i > 0 && rows[i - 1].visits > 0 && <span style={{ color: '#8c8c8c' }}> · {shown(percent(row.visits, rows[i - 1].visits))} від попереднього</span>}
            </span>
          </div>
          <Progress status="normal" percent={Math.min(100, percent(row.visits, first))} showInfo={false} aria-label={`${row.title}: ${number(row.visits)}`} />
        </div>
      ))}
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '12px 0 0' }}>
        Рахуються відвідування, а не люди, кожен крок раз за відвідування. Хто повернувся до вчорашнього кошика, рахується і на попередніх кроках. Замовлення через AI, Telegram і адмінку сюди не входять.
      </p>
    </Card>
  )
}
