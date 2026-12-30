import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Card, Descriptions, Popconfirm, Spin, Tag, Tooltip, message } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import { getAdminSecurity, revokeAssistantToken, type AdminSecurityInfo } from '../../api/admins'
import { resetTwoFactor } from '../../api/twoFactor'

const day = (v: string) => new Date(v).toLocaleDateString('uk-UA')

/** Second factor, devices and assistant links. The server answers only to a super admin and to the admin themselves. */
export default function AdminSecurityCard({ adminId, isOwn }: { adminId: number; isOwn: boolean }) {
  const [info, setInfo] = useState<AdminSecurityInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => getAdminSecurity(adminId)
    .then(res => { setInfo(res); setError(null) })
    .catch(e => setError((e as Error).message)), [adminId])
  useEffect(() => { load() }, [load])

  const run = async (change: Promise<void>, done: string) => {
    try {
      await change
      message.success(done)
      await load()
    } catch (e) {
      message.error((e as Error).message)
    }
  }

  return (
    <Card style={{ borderRadius: 12, marginBottom: 16 }} title={<span style={{ fontSize: 14, fontWeight: 600 }}>Безпека</span>}>
      {error && <Alert type="error" title={error} />}
      {!info && !error && <Spin />}
      {info && (
        <>
          <Descriptions column={1} size="small" styles={{ label: { color: '#8c8c8c' } }}>
            <Descriptions.Item label="Двофакторний вхід">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                <Tag color={info.twoFactorEnabled ? 'green' : 'orange'}>{info.twoFactorEnabled ? 'Увімкнено' : 'Вимкнено'}</Tag>
                {info.twoFactorEnabled && !isOwn && (
                  <Popconfirm
                    title="Скинути двофакторний вхід?"
                    description="Для випадку, коли адмін втратив телефон і резервні коди. Далі для входу вистачить пароля."
                    okText="Скинути"
                    cancelText="Скасувати"
                    onConfirm={() => run(resetTwoFactor(adminId), 'Двофакторний вхід скинуто')}
                  >
                    <Button size="small">Скинути</Button>
                  </Popconfirm>
                )}
              </span>
            </Descriptions.Item>
            {info.twoFactorEnabled && <Descriptions.Item label="Резервних кодів">{info.recoveryCodesLeft}</Descriptions.Item>}
            <Descriptions.Item label="Відомих браузерів">{info.devices}</Descriptions.Item>
            <Descriptions.Item label="Невдалих входів за 30 днів">
              <span style={{ color: info.failedLogins > 0 ? '#d46b08' : undefined }}>{info.failedLogins}</span>
            </Descriptions.Item>
          </Descriptions>

          <div style={{ color: '#8c8c8c', margin: '12px 0 4px' }}>Посилання для Claude і ChatGPT</div>
          {info.tokens.length === 0 && <span>Немає</span>}
          {info.tokens.map(t => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ overflowWrap: 'anywhere' }}>{t.name} {!t.isActive && <Tag>Не діє</Tag>}</div>
                <div style={{ color: '#8c8c8c', fontSize: 12 }}>
                  Створено {day(t.createdAt)}, {t.lastUsedAt ? `востаннє ${day(t.lastUsedAt)}` : 'ще не використано'}
                </div>
              </div>
              <Popconfirm
                title="Відкликати посилання?"
                description="Помічник одразу втратить доступ до адмінки."
                okText="Відкликати"
                cancelText="Скасувати"
                onConfirm={() => run(revokeAssistantToken(adminId, t.id), 'Посилання відкликано')}
              >
                <Tooltip title="Відкликати">
                  <Button danger type="text" size="small" icon={<DeleteOutlined />} aria-label={`Відкликати посилання ${t.name}`} />
                </Tooltip>
              </Popconfirm>
            </div>
          ))}
        </>
      )}
    </Card>
  )
}
