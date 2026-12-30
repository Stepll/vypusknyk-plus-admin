import { Collapse, Space, Typography } from 'antd'
import { Link } from 'react-router-dom'
import { AUDIT_ENTITY_TYPES, AUDIT_FIELD_NAMES, type AuditLogResponse } from '../../api/auditLogs'
import { ENTITY_ROUTE } from '../../constants/auditLog'

const { Text } = Typography

interface FieldChange {
  field: string
  old: string | null
  new: string | null
}

function parseChanges(changesJson: string | null): FieldChange[] | Record<string, string> | null {
  if (!changesJson) return null
  try {
    return JSON.parse(changesJson)
  } catch {
    return null
  }
}

export function ChangesCell({ log }: { log: AuditLogResponse }) {
  const parsed = parseChanges(log.changesJson)
  if (!parsed) return <Text type="secondary">—</Text>

  if (log.action === 'Create') {
    const snapshot = parsed as Record<string, string>
    return (
      <Collapse
        ghost
        size="small"
        items={[{
          key: '1',
          label: <Text type="secondary" style={{ fontSize: 12 }}>Переглянути поля ({Object.keys(snapshot).length})</Text>,
          children: (
            <div style={{ fontSize: 12 }}>
              {Object.entries(snapshot).map(([k, v]) => (
                <div key={k}>
                  <Text type="secondary">{AUDIT_FIELD_NAMES[k] ?? k}:</Text>{' '}
                  <Text>{String(v)}</Text>
                </div>
              ))}
            </div>
          ),
        }]}
      />
    )
  }

  if (!Array.isArray(parsed)) {
    return (
      <div style={{ fontSize: 12 }}>
        {Object.entries(parsed).map(([k, v]) => (
          <div key={k}><Text type="secondary">{AUDIT_FIELD_NAMES[k] ?? k}:</Text> {v}</div>
        ))}
      </div>
    )
  }

  const changes = parsed
  return (
    <div style={{ fontSize: 12 }}>
      {changes.map((c, i) => (
        <div key={i} style={{ marginBottom: 2 }}>
          <Text strong style={{ fontSize: 12 }}>{AUDIT_FIELD_NAMES[c.field] ?? c.field}: </Text>
          <Text delete type="secondary" style={{ fontSize: 12 }}>{c.old ?? '—'}</Text>
          {' → '}
          <Text style={{ fontSize: 12 }}>{c.new ?? '—'}</Text>
        </div>
      ))}
    </div>
  )
}

export function EntityCell({ log }: { log: AuditLogResponse }) {
  const label = AUDIT_ENTITY_TYPES[log.entityType] ?? log.entityType
  const route = ENTITY_ROUTE[log.entityType]?.(log.entityId)
  return (
    <Space size={4}>
      <Text style={{ fontSize: 13 }}>{label}</Text>
      {route ? (
        <Link to={route} style={{ fontSize: 12 }}>#{log.entityId}</Link>
      ) : (
        <Text type="secondary" style={{ fontSize: 12 }}>#{log.entityId}</Text>
      )}
    </Space>
  )
}
