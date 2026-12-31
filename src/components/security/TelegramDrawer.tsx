import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Drawer, Form, Input, Popconfirm, Result, Spin, Typography, message } from 'antd'
import { SendOutlined } from '@ant-design/icons'
import { createTelegramLink, disconnectTelegram, getTelegram, type TelegramConnection } from '../../api/telegram'

const { Paragraph } = Typography

interface Props { open: boolean; onClose: () => void }

/** Connects the admin's own Telegram: orders, payments and chats from the phone. */
export default function TelegramDrawer({ open, onClose }: Props) {
  return (
    <Drawer title="Telegram" open={open} onClose={onClose} size={460} destroyOnHidden mask={{ closable: false }}>
      <Telegram />
    </Drawer>
  )
}

function Telegram() {
  const [connection, setConnection] = useState<TelegramConnection | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () => getTelegram().then(setConnection).catch(e => setError((e as Error).message)), [])

  // The connection is finished in Telegram, so its result is seen on the way back
  useEffect(() => {
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [load])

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

  const create = ({ password }: { password: string }) => run(async () => setUrl((await createTelegramLink(password)).url))
  const disconnect = () => run(async () => {
    await disconnectTelegram()
    setUrl(null)
    await load()
    message.success('Telegram від\'єднано')
  })

  if (!connection) return error ? <Alert type="error" title={error} /> : <Spin />

  if (!connection.isAvailable) return (
    <Result status="info" title="Бот ще не налаштований"
      subTitle="На сервері потрібно вказати TELEGRAM_BOT_KEY і TELEGRAM_BOT_USERNAME та запустити бота." />
  )

  return (
    <>
      {error && <Alert type="error" title={error} style={{ marginBottom: 16 }} />}
      <Paragraph>
        У боті можна переглянути замовлення, змінити статус, записати оплату, взяти імена для друку й відповісти покупцю.
        Доступно лише те, що дозволяє ваша роль. Паролі, ролі й налаштування боту закриті.
      </Paragraph>

      {connection.isConnected ? (
        <>
          <Alert type="success" showIcon title={`Під'єднано: ${connection.name}${connection.username ? ` (@${connection.username})` : ''}`}
            description="Сповіщення про замовлення й реєстрації вмикаються в «Налаштування» → «Сповіщення». Квитанції й повідомлення в чаті приходять одразу." />
          <Popconfirm title="Від'єднати Telegram?" description="Бот одразу втратить доступ до адмінки." okText="Від'єднати" cancelText="Ні" onConfirm={disconnect}>
            <Button danger block loading={busy} style={{ marginTop: 16 }}>Від'єднати</Button>
          </Popconfirm>
        </>
      ) : url ? (
        <>
          <Alert type="warning" showIcon title="Посилання діє 10 хвилин і лише один раз"
            description="Відкрийте його у своєму Telegram і підтвердьте. Нікому не надсилайте: хто відкриє, той отримає доступ до замовлень." />
          <Button type="primary" block icon={<SendOutlined />} href={url} target="_blank" rel="noopener noreferrer" style={{ marginTop: 16 }}>
            Відкрити бота
          </Button>
          <Paragraph copyable={{ text: url, tooltips: ['Скопіювати', 'Скопійовано'] }} type="secondary" style={{ marginTop: 12, wordBreak: 'break-all' }}>
            {url}
          </Paragraph>
        </>
      ) : (
        <Form layout="vertical" onFinish={create}>
          <Form.Item label="Ваш пароль від адмінки" name="password" rules={[{ required: true, message: 'Введіть пароль' }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={busy}>Під'єднати Telegram</Button>
          <Paragraph type="secondary" style={{ fontSize: 12, marginTop: 12 }}>
            Після зміни вашого пароля чи ролі Telegram від'єднується сам.
          </Paragraph>
        </Form>
      )}
    </>
  )
}
