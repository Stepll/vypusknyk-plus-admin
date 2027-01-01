import { useEffect, useState } from 'react'
import { Alert, Card, Col, Row, Statistic, Table } from 'antd'
import { getGoogleSearch } from '../../api/metrics'
import type { GoogleSearchResponse, GoogleSearchRow } from '../../api/metrics'

const number = (n: number) => n.toLocaleString('uk-UA')

function pageName({ text, product }: GoogleSearchRow) {
  let path = text
  try { path = decodeURI(new URL(text).pathname) } catch { /* shown as it came */ }
  return <a href={text} target="_blank" rel="noreferrer">{product ?? (path === '/' ? 'Головна' : path)}</a>
}

function Rows({ title, rows, name }: { title: string; rows: GoogleSearchRow[]; name?: (row: GoogleSearchRow) => React.ReactNode }) {
  return (
    <Table<GoogleSearchRow>
      rowKey="text" size="small" dataSource={rows} pagination={{ pageSize: 10, hideOnSinglePage: true, showSizeChanger: false }}
      locale={{ emptyText: 'Даних ще немає' }}
      columns={[
        { title, render: (_, row) => name?.(row) ?? row.text },
        { title: 'Показів', dataIndex: 'impressions', align: 'right', render: number },
        { title: 'Натискань', dataIndex: 'clicks', align: 'right', render: number },
        { title: 'Місце', dataIndex: 'position', align: 'right', render: number },
      ]}
    />
  )
}

/** Loaded apart from the metrics: it waits for Google and may fail */
export default function GoogleSearchCard({ from, to }: { from: string; to: string }) {
  const key = `${from} ${to}`
  const [result, setResult] = useState<{ key: string; data?: GoogleSearchResponse; error?: string }>()

  useEffect(() => {
    let current = true
    getGoogleSearch(from, to)
      .then(data => { if (current) setResult({ key, data }) })
      .catch((e: unknown) => { if (current) setResult({ key, error: e instanceof Error ? e.message : 'Помилка' }) })
    return () => { current = false }
  }, [from, to, key])

  const { data, error } = result ?? {}
  return (
    <Card title="Пошук Google" loading={result?.key !== key} style={{ marginTop: 16 }}>
      {error && <Alert type="warning" showIcon title={error} />}
      {data && (
        <>
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col xs={8}><Statistic title="Показів" value={number(data.total.impressions)} /></Col>
            <Col xs={8}><Statistic title="Натискань" value={number(data.total.clicks)} /></Col>
            <Col xs={8}><Statistic title="Середнє місце" value={data.total.impressions ? number(data.total.position) : '—'} /></Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}><Rows title="Що шукали" rows={data.queries} /></Col>
            <Col xs={24} xl={12}><Rows title="Яку сторінку бачили" rows={data.pages} name={pageName} /></Col>
          </Row>
        </>
      )}
      <p style={{ color: '#8c8c8c', fontSize: 13, margin: '12px 0 0' }}>
        Звичайний пошук, без реклами. Місце 1 найвище. Дані з'являються із запізненням на 2–3 дні, рідкісні запити Google не показує.
      </p>
    </Card>
  )
}
