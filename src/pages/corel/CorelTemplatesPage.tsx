import { useEffect, useState } from 'react'
import { Alert, Button, Card, Empty, Modal, Popconfirm, Space, Spin, Tag, Upload, message } from 'antd'
import { DeleteOutlined, FileOutlined, PrinterOutlined, SelectOutlined, SyncOutlined, UploadOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { addCorelFile, deleteCorelFile, getCorelExample, getCorelFiles, getCorelTemplates, replaceCorelFile } from '../../api/corel'
import type { CorelFile, CorelTemplate } from '../../api/corel'
import { sizeText } from '../../components/chat/chatFiles'
import CorelButton from '../../components/corel/CorelButton'
import CorelPicture from '../../components/corel/CorelPicture'
import { plural } from '../../utils/plural'
import CorelGuide from './CorelGuide'

const title = (text: string) => <span style={{ fontSize: 14, fontWeight: 600 }}>{text}</span>

/** Files with templates that the shop draws in CorelDRAW, and the ribbons chosen in them */
export default function CorelTemplatesPage() {
  const navigate = useNavigate()
  const [files, setFiles] = useState<CorelFile[] | null>(null)
  const [templates, setTemplates] = useState<CorelTemplate[]>([])
  const [busy, setBusy] = useState<number | 'new' | null>(null)
  const [version, setVersion] = useState(0)
  const reload = () => setVersion(v => v + 1)

  useEffect(() => {
    let left = false
    Promise.all([getCorelFiles(), getCorelTemplates()])
      .then(([f, t]) => {
        if (left) return
        setFiles(f)
        setTemplates(t)
      })
      .catch(() => { if (!left) message.error('Не вдалося завантажити шаблони Corel') })
    return () => { left = true }
  }, [version])

  const run = async (what: number | 'new', action: () => Promise<void>) => {
    setBusy(what)
    try {
      await action()
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося виконати дію', 6)
    } finally {
      setBusy(null)
    }
  }

  const add = (file: File) => run('new', async () => {
    const added = await addCorelFile(file)
    navigate(`/products/corel/${added.id}`)
  })

  const replace = (old: CorelFile, file: File) => run(old.id, async () => {
    const { broken } = await replaceCorelFile(old.id, file)
    reload()
    if (broken.length === 0) message.success('Файл замінено, шаблони лишилися на місці')
    else Modal.warning({
      title: 'Файл замінено, але перевірте шаблони',
      content: `У новому файлі немає частини об'єктів. Відкрийте й обведіть знову: ${broken.join(', ')}`,
    })
  })

  const remove = (file: CorelFile) => run(file.id, async () => {
    await deleteCorelFile(file.id)
    reload()
  })

  if (!files) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>

  const upload = (
    <Upload accept=".cdr" showUploadList={false} beforeUpload={file => { add(file); return false }}>
      <Button type="primary" icon={<UploadOutlined />} loading={busy === 'new'}>Додати файл Corel</Button>
    </Upload>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18 }}>
            <PrinterOutlined />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>Шаблони Corel</h2>
            <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>З них робиться файл для друку з іменами із замовлення</p>
          </div>
        </div>
        {files.length > 0 && upload}
      </div>

      <CorelGuide open={files.length === 0} />

      {files.length === 0 ? (
        <Card style={{ borderRadius: 12 }}>
          <Empty description={(
            <div style={{ maxWidth: 480, margin: '0 auto', color: '#595959' }}>
              Додайте файл .cdr, у якому намальовано стрічки. Потім обведіть у ньому кожну стрічку й виберіть, для яких вона товарів.
            </div>
          )}>
            {upload}
          </Empty>
        </Card>
      ) : (
        <Card style={{ borderRadius: 12, marginBottom: 20 }} title={title('Файли')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {files.map(f => (
              <div key={f.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', padding: '10px 12px', border: '1px solid #f0f0f0', borderRadius: 8 }}>
                <FileOutlined style={{ color: '#059669', fontSize: 18 }} />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <Link to={`/products/corel/${f.id}`} style={{ fontWeight: 600 }}>{f.name}</Link>
                  <div style={{ color: '#8c8c8c', fontSize: 12 }}>
                    {f.templates} {plural(f.templates, ['шаблон', 'шаблони', 'шаблонів'])} · {sizeText(f.size)} · {new Date(f.updatedAt).toLocaleDateString('uk-UA')}
                  </div>
                </div>
                <Space wrap>
                  <Button type={f.templates === 0 ? 'primary' : 'default'} icon={<SelectOutlined />} onClick={() => navigate(`/products/corel/${f.id}`)}>Вибрати стрічки</Button>
                  <Upload accept=".cdr" showUploadList={false} beforeUpload={file => { replace(f, file); return false }}>
                    <Button icon={<SyncOutlined />} loading={busy === f.id} title="Завантажити той самий файл після змін у Corel. Вибрані стрічки лишаться">Замінити</Button>
                  </Upload>
                  <Popconfirm title="Видалити файл?" okText="Видалити" cancelText="Скасувати" okButtonProps={{ danger: true }} onConfirm={() => remove(f)}>
                    <Button danger icon={<DeleteOutlined />} aria-label={`Видалити файл ${f.name}`} disabled={f.templates > 0} title={f.templates > 0 ? 'Спершу видаліть шаблони з цього файлу' : undefined} />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        </Card>
      )}

      {files.length > 0 && templates.length === 0 && (
        <Alert type="info" showIcon title="Шаблонів ще немає" description="Натисніть «Вибрати стрічки» біля файлу й обведіть на аркуші кожну стрічку." />
      )}

      {templates.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: 16 }}>
          {templates.map(t => (
            <Card
              key={t.id}
              size="small"
              style={{ borderRadius: 12 }}
              title={<Link to={`/products/corel/${t.fileId}?template=${t.id}`}>{t.name}</Link>}
              extra={<CorelButton size="small" type="text" load={() => getCorelExample(t.id)} fileName={`Приклад ${t.name}`}>Приклад</CorelButton>}
            >
              <Link to={`/products/corel/${t.fileId}?template=${t.id}`} tabIndex={-1} aria-hidden="true">
                <CorelPicture of="templates" id={t.id} updatedAt={t.updatedAt} style={{ display: 'block', width: '100%', height: 90, objectFit: 'contain' }} />
              </Link>
              <div style={{ margin: '8px 0 4px' }}>
                {t.nameObjectId && <Tag color="blue">Ім'я</Tag>}
                {t.classObjectId && <Tag color="blue">Клас</Tag>}
                {t.schoolObjectId && <Tag color="blue">Школа</Tag>}
                {!t.nameObjectId && !t.classObjectId && !t.schoolObjectId && <Tag>Без місць для тексту</Tag>}
              </div>
              <div style={{ color: '#8c8c8c', fontSize: 12 }}>{t.fileName}</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                {t.products.length === 0
                  ? <span style={{ color: '#b45309' }}>Товари не вибрано</span>
                  : t.products.map((p, i) => <span key={p.id}>{i > 0 && ', '}<Link to={`/products/${p.id}`}>{p.name}</Link></span>)}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
