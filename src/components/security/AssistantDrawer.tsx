import { useEffect, useState } from 'react'
import { Alert, Button, Drawer, Form, Input, Popconfirm, Spin, Tabs, Tag, Typography, message } from 'antd'
import { createMcpToken, getMcpTokens, mcpLink, revokeMcpToken, type McpToken } from '../../api/mcpTokens'

const { Paragraph, Text, Title } = Typography

interface Props { open: boolean; onClose: () => void }

/** Connects Claude or ChatGPT to the panel with a personal link. */
export default function AssistantDrawer({ open, onClose }: Props) {
  return (
    <Drawer title="Claude і ChatGPT" open={open} onClose={onClose} size={460} destroyOnHidden mask={{ closable: false }}>
      <Assistant />
    </Drawer>
  )
}

const day = (date: string) => new Date(date).toLocaleDateString('uk-UA')

const STEPS = {
  claude: [
    'Відкрийте claude.ai → «Налаштування» → «Конектори».',
    'Натисніть «Додати власний конектор», назвіть його латинкою «Vypusknyk Admin» (кирилицю в назві Claude Code губить) і вставте посилання в поле адреси.',
    'У новому чаті увімкніть цей конектор і спитайте, наприклад: «Які замовлення прийшли сьогодні?»',
  ],
  chatgpt: [
    'Відкрийте chatgpt.com → «Налаштування» → «Застосунки та конектори» → «Розширені налаштування» й увімкніть режим розробника. Потрібна платна підписка.',
    'Натисніть «Створити», вставте посилання в поле адреси, автентифікацію оберіть «Без автентифікації».',
    'У новому чаті натисніть «+», оберіть конектор і поставте запитання.',
  ],
}

function Steps({ items }: { items: string[] }) {
  return <ol style={{ margin: 0, paddingLeft: 20, listStyle: 'decimal' }}>{items.map(s => <li key={s} style={{ marginBottom: 6 }}>{s}</li>)}</ol>
}

function Assistant() {
  const [tokens, setTokens] = useState<McpToken[] | null>(null)
  const [link, setLink] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    getMcpTokens().then(setTokens).catch(e => setError((e as Error).message))
  }, [])

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const create = ({ name, password }: { name: string; password: string }) => run(async () => {
    setLink(mcpLink((await createMcpToken(name, password)).token))
    form.resetFields()
    setTokens(await getMcpTokens())
  })
  const revoke = (id: number) => run(async () => {
    await revokeMcpToken(id)
    setTokens(await getMcpTokens())
    message.success('Посилання відкликано')
  })

  if (!tokens) return error ? <Alert type="error" title={error} /> : <Spin />

  return (
    <>
      {error && <Alert type="error" title={error} style={{ marginBottom: 16 }} />}
      <Paragraph>
        Помічник покаже замовлення, імена для друку й залишки на складі та змінить статус замовлення після вашої згоди.
        Дайте йому прайс або опис, і він підготує товари: спершу покаже зміни, а нові збереже прихованими.
        Він бачить лише те, що дозволяє ваша роль. Паролі, ролі й налаштування йому закриті.
      </Paragraph>

      {link ? (
        <>
          <Alert type="warning" showIcon title="Скопіюйте посилання зараз"
            description="Воно показується один раз і діє як пароль: хто має посилання, той бачить замовлення й телефони покупців. Нікому його не надсилайте." />
          <Paragraph copyable={{ text: link, tooltips: ['Скопіювати', 'Скопійовано'] }}
            style={{ marginTop: 16, fontFamily: 'monospace', wordBreak: 'break-all' }}>
            {link}
          </Paragraph>
          <Tabs items={[
            { key: 'claude', label: 'Claude', children: <Steps items={STEPS.claude} /> },
            { key: 'chatgpt', label: 'ChatGPT', children: <Steps items={STEPS.chatgpt} /> },
          ]} />
          <Button type="primary" block onClick={() => setLink(null)} style={{ marginTop: 16 }}>Готово</Button>
        </>
      ) : (
        <Form form={form} layout="vertical" onFinish={create} initialValues={{ name: 'Claude' }}>
          <Form.Item label="Назва, щоб потім упізнати" name="name" rules={[{ required: true, whitespace: true, message: 'Введіть назву' }]}>
            <Input maxLength={60} autoComplete="off" />
          </Form.Item>
          <Form.Item label="Ваш пароль від адмінки" name="password" rules={[{ required: true, message: 'Введіть пароль' }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={busy}>Створити посилання</Button>
        </Form>
      )}

      {tokens.length > 0 && (
        <>
          <Title level={5} style={{ marginTop: 28 }}>Мої посилання</Title>
          {tokens.map(t => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: '1px solid #f0f0f0' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Text strong style={{ wordBreak: 'break-word' }}>{t.name}</Text> {!t.isActive && <Tag color="red">Не діє</Tag>}
                <div><Text type="secondary" style={{ fontSize: 12 }}>
                  Створено {day(t.createdAt)}, {t.lastUsedAt ? `використано ${day(t.lastUsedAt)}` : 'ще не використано'}
                </Text></div>
              </div>
              <Popconfirm title="Відкликати посилання?" description="Помічник одразу втратить доступ." okText="Відкликати" cancelText="Ні"
                onConfirm={() => revoke(t.id)}>
                <Button danger size="small">Відкликати</Button>
              </Popconfirm>
            </div>
          ))}
          <Paragraph type="secondary" style={{ fontSize: 12, marginTop: 12 }}>
            Посилання перестає діяти після зміни вашого пароля чи ролі або якщо ним не користуватися 90 днів.
          </Paragraph>
        </>
      )}
    </>
  )
}
