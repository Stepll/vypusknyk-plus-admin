import { useEffect, useState } from 'react'
import { Alert, Card, Table, Tabs, Tag } from 'antd'
import { getAdminLogs, type AdminLogKind } from '../../api/admins'
import { AUDIT_ACTIONS, type AuditLogResponse } from '../../api/auditLogs'
import { ChangesCell, EntityCell } from '../../components/audit/AuditCells'
import { ACTION_COLORS } from '../../constants/auditLog'

const PAGE_SIZE = 20

const time = {
  title: 'Коли',
  dataIndex: 'createdAt',
  key: 'createdAt',
  width: 130,
  render: (v: string) => (
    <span style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
      {new Date(v).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })}
    </span>
  ),
}
const action = {
  title: 'Дія',
  dataIndex: 'action',
  key: 'action',
  width: 120,
  render: (v: string) => <Tag color={ACTION_COLORS[v] ?? 'default'}>{AUDIT_ACTIONS[v] ?? v}</Tag>,
}
const entity = { title: 'Де', key: 'entity', width: 130, render: (_: unknown, row: AuditLogResponse) => <EntityCell log={row} /> }
const author = { title: 'Хто змінив', dataIndex: 'adminName', key: 'adminName', width: 160 }
const changes = (title: string) => ({ title, key: 'changes', render: (_: unknown, row: AuditLogResponse) => <ChangesCell log={row} /> })

const KINDS: { key: AdminLogKind; label: string; empty: string; columns: object[] }[] = [
  { key: 'actions', label: 'Дії', empty: 'Ще нічого не змінював', columns: [time, action, entity, changes('Зміни')] },
  { key: 'logins', label: 'Входи', empty: 'Входів ще не було', columns: [time, action, changes('Звідки')] },
  { key: 'account', label: 'Зміни облікового запису', empty: 'Обліковий запис не змінювали', columns: [time, author, action, changes('Зміни')] },
]

function LogTable({ adminId, kind }: { adminId: number; kind: typeof KINDS[number] }) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<{ items: AuditLogResponse[]; total: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    getAdminLogs(adminId, kind.key, page, PAGE_SIZE)
      .then(res => { if (current) { setData(res); setError(null) } })
      .catch(e => { if (current) setError((e as Error).message) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [adminId, kind.key, page])

  if (error) return <Alert type="error" title={error} />
  return (
    <Table
      rowKey="id"
      size="small"
      loading={loading}
      dataSource={data?.items ?? []}
      columns={kind.columns}
      locale={{ emptyText: loading ? ' ' : kind.empty }}
      pagination={{
        current: page, pageSize: PAGE_SIZE, total: data?.total ?? 0, hideOnSinglePage: true, showSizeChanger: false,
        onChange: p => { setLoading(true); setPage(p) },
      }}
    />
  )
}

/** What the admin did, where they signed in from and what was changed in the account. */
export default function AdminLogsCard({ adminId }: { adminId: number }) {
  return (
    <Card style={{ borderRadius: 12 }} styles={{ body: { paddingTop: 8 } }}>
      <Tabs
        destroyOnHidden
        items={KINDS.map(kind => ({ key: kind.key, label: kind.label, children: <LogTable adminId={adminId} kind={kind} /> }))}
      />
    </Card>
  )
}
