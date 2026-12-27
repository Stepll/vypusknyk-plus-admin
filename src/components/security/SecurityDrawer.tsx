import { useEffect, useState } from 'react'
import { Alert, Button, Drawer, Form, Input, QRCode, Spin, Tag, Typography, message } from 'antd'
import {
  disableTwoFactor, enableTwoFactor, getTwoFactor, setupTwoFactor,
  type TwoFactorSetup, type TwoFactorStatus,
} from '../../api/twoFactor'

const { Paragraph, Text } = Typography

interface Props { open: boolean; onClose: () => void }

/** Two-factor sign-in of the current admin: password -> QR code -> first code -> recovery codes. */
export default function SecurityDrawer({ open, onClose }: Props) {
  return (
    <Drawer title="Двофакторний вхід" open={open} onClose={onClose} size={420} destroyOnHidden mask={{ closable: false }}>
      <TwoFactor />
    </Drawer>
  )
}

function TwoFactor() {
  const [status, setStatus] = useState<TwoFactorStatus | null>(null)
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null)
  const [codes, setCodes] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getTwoFactor().then(setStatus).catch(e => setError((e as Error).message))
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

  const start = ({ password }: { password: string }) => run(async () => setSetup(await setupTwoFactor(password)))
  const enable = ({ code }: { code: string }) => run(async () => {
    setCodes((await enableTwoFactor(code)).codes)
    setSetup(null)
    setStatus(await getTwoFactor())
  })
  const disable = ({ password, code }: { password: string; code: string }) => run(async () => {
    await disableTwoFactor(password, code)
    setStatus(await getTwoFactor())
    message.success('Двофакторний вхід вимкнено')
  })

  const codeField = (label: string) => (
    <Form.Item label={label} name="code" rules={[{ required: true, message: 'Введіть код' }]}>
      <Input autoComplete="one-time-code" placeholder="123456" maxLength={11} autoFocus />
    </Form.Item>
  )
  const passwordField = (
    <Form.Item label="Ваш пароль" name="password" rules={[{ required: true, message: 'Введіть пароль' }]}>
      <Input.Password autoComplete="current-password" />
    </Form.Item>
  )

  if (!status) return error ? <Alert type="error" title={error} /> : <Spin />

  return (
    <>
      {error && <Alert type="error" title={error} style={{ marginBottom: 16 }} />}

      {codes ? (
        <>
          <Alert type="warning" showIcon title="Збережіть резервні коди зараз"
            description="Вони показуються один раз. Кожен код діє один раз і замінює код із застосунку, якщо телефону немає." />
          <Paragraph copyable={{ text: codes.join('\n'), tooltips: ['Скопіювати', 'Скопійовано'] }}
            style={{ marginTop: 16, fontFamily: 'monospace', fontSize: 16, whiteSpace: 'pre-line' }}>
            {codes.join('\n')}
          </Paragraph>
          <Button type="primary" block onClick={() => setCodes(null)}>Коди збережено</Button>
        </>
      ) : setup ? (
        <>
          <Paragraph>Відскануйте код у Google Authenticator, Microsoft Authenticator або менеджері паролів.</Paragraph>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <QRCode value={setup.uri} type="svg" size={200} errorLevel="L" />
          </div>
          <Paragraph type="secondary" style={{ fontSize: 12 }}>
            Або введіть ключ вручну: <Text copyable style={{ fontSize: 12 }}>{setup.secret}</Text>
          </Paragraph>
          <Form key="enable" layout="vertical" onFinish={enable}>
            {codeField('Код із застосунку')}
            <Button type="primary" htmlType="submit" block loading={busy}>Увімкнути</Button>
          </Form>
        </>
      ) : status.isEnabled ? (
        <>
          <Paragraph><Tag color="green">Увімкнено</Tag> Під час входу потрібен код із застосунку.</Paragraph>
          <Paragraph type={status.recoveryCodesLeft < 3 ? 'danger' : 'secondary'}>
            Залишилось резервних кодів: {status.recoveryCodesLeft}. Щоб отримати нові, вимкніть і ввімкніть вхід знову.
          </Paragraph>
          <Form key="disable" layout="vertical" onFinish={disable}>
            {passwordField}
            {codeField('Код із застосунку або резервний код')}
            <Button danger htmlType="submit" block loading={busy}>Вимкнути</Button>
          </Form>
        </>
      ) : (
        <>
          <Paragraph><Tag>Вимкнено</Tag> Зараз для входу досить пароля.</Paragraph>
          <Paragraph type="secondary">
            З двофакторним входом сам пароль нічого не відкриє: потрібен ще код із вашого телефону.
          </Paragraph>
          <Form key="start" layout="vertical" onFinish={start}>
            {passwordField}
            <Button type="primary" htmlType="submit" block loading={busy}>Налаштувати</Button>
          </Form>
        </>
      )}
    </>
  )
}
