import { useMemo, useState } from 'react'
import { Alert, Button, Modal, Progress, Segmented, Switch, Table, Tag, Typography, Upload } from 'antd'
import { PictureOutlined } from '@ant-design/icons'
import { addProductImageByLink, importProducts } from '../../api/productImport'
import { uploadProductImage } from '../../api/adminProducts'
import type { ImportResult, ImportRow, ImportSheet, ImportStatus } from '../../api/productImport'
import { plural } from '../../utils/plural'

interface Props {
  fileName: string
  sheets: ImportSheet[]
  /** What the server said about the file when it was opened */
  first: ImportResult
  onClose: (saved: boolean) => void
}

const STATUSES: { value: ImportStatus; label: string; color: string; tag: string }[] = [
  { value: 'error', label: 'З помилками', color: 'red', tag: 'Помилка' },
  { value: 'new', label: 'Нові', color: 'green', tag: 'Новий' },
  { value: 'changed', label: 'Зміняться', color: 'blue', tag: 'Зміниться' },
  { value: 'same', label: 'Без змін', color: 'default', tag: 'Без змін' },
]

const PRODUCTS: [string, string, string] = ['товар', 'товари', 'товарів']
const AT_ONCE = 3

const isLink = (photo: string) => /^https?:\/\//i.test(photo)
const reason = (error: unknown) => (error instanceof Error ? error.message : 'не вдалося додати')

function Changes({ row }: { row: ImportRow }) {
  return (
    <>
      {row.errors.map(e => <div key={e} style={{ color: '#cf1322' }}>{e}</div>)}
      {row.changes.length > 0 && (
        <Typography.Paragraph style={{ margin: 0 }} ellipsis={{ rows: 8, expandable: true, symbol: 'показати все' }}>
          {row.changes.map(c => (
            <span key={c.field} style={{ display: 'block' }}>
              <span style={{ color: '#8c8c8c' }}>{c.field}: </span>
              {row.productId && <><s style={{ color: '#8c8c8c' }}>{c.old || 'порожньо'}</s> → </>}
              {c.new || 'порожньо'}
            </span>
          ))}
        </Typography.Paragraph>
      )}
      {row.photos.length > 0 && <div><span style={{ color: '#8c8c8c' }}>Нові фото: </span>{row.photos.length}</div>}
    </>
  )
}

/** Shows what the table changes, saves it after a click and then adds the photos one by one */
export default function ProductImportModal({ fileName, sheets, first, onClose }: Props) {
  const [result, setResult] = useState(first)
  const [addUnknown, setAddUnknown] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [files, setFiles] = useState<Map<string, File>>(new Map())
  const [chosen, setChosen] = useState<ImportStatus | null>(null)
  const [photos, setPhotos] = useState<{ total: number; done: number; failed: string[] } | null>(null)
  const [saved, setSaved] = useState<ImportRow[] | null>(null)

  const count = (status: ImportStatus) => result.rows.filter(r => r.status === status).length
  const present = STATUSES.filter(s => count(s.value) > 0)
  const status = present.some(s => s.value === chosen) ? chosen : present[0]?.value
  const toSave = count('new') + count('changed')

  const missing = useMemo(() => {
    const names = result.rows.filter(r => r.status !== 'error').flatMap(r => r.photos.filter(p => !isLink(p)))
    return { all: new Set(names.map(n => n.toLowerCase())).size, left: [...new Set(names)].filter(n => !files.has(n.toLowerCase())) }
  }, [result, files])

  const changeUnknown = async (add: boolean) => {
    setBusy(true)
    setError(null)
    try {
      setResult(await importProducts(sheets, add, false))
      setAddUnknown(add)
    } catch (e) {
      setError(reason(e))
    } finally {
      setBusy(false)
    }
  }

  const addPhotos = async (rows: ImportRow[]) => {
    const waiting = rows.filter(r => r.photos.length > 0)
    if (waiting.length === 0) return
    setPhotos({ total: waiting.reduce((sum, r) => sum + r.photos.length, 0), done: 0, failed: [] })

    const addTo = async ({ productId, name, photos: list }: ImportRow) => {
      for (const photo of list) { // in turn: the first one becomes the main photo
        let failed: string | null = null
        try {
          const file = files.get(photo.toLowerCase())
          if (isLink(photo)) await addProductImageByLink(productId!, photo)
          else if (file) await uploadProductImage(productId!, file, photo)
          else failed = 'файл не вибрано'
        } catch (e) {
          failed = reason(e)
        }
        setPhotos(p => p && { ...p, done: p.done + 1, failed: failed ? [...p.failed, `${name}: ${photo} — ${failed}`] : p.failed })
      }
    }
    const worker = async () => { for (let row = waiting.shift(); row; row = waiting.shift()) await addTo(row) }
    await Promise.all(Array.from({ length: AT_ONCE }, worker))
  }

  const save = async () => {
    setBusy(true)
    setError(null)
    try {
      const { rows } = await importProducts(sheets, addUnknown, true)
      const done = rows.filter(r => r.status === 'new' || r.status === 'changed')
      setSaved(done)
      await addPhotos(done)
    } catch (e) {
      setError(reason(e))
    } finally {
      setBusy(false)
    }
  }

  const savedNew = saved?.filter(r => r.status === 'new').length ?? 0

  return (
    <Modal
      open
      width={960}
      title={saved ? 'Імпорт товарів' : `Перевірте зміни: ${fileName}`}
      closable={!busy}
      keyboard={!busy}
      mask={{ closable: false }}
      onCancel={() => onClose(saved !== null)}
      footer={saved
        ? <Button type="primary" loading={busy} onClick={() => onClose(true)}>Готово</Button>
        : (
          <>
            <Button disabled={busy} onClick={() => onClose(false)}>Скасувати</Button>
            <Button type="primary" loading={busy} disabled={toSave === 0} onClick={save}>
              {toSave === 0 ? 'Немає чого зберігати' : `Зберегти ${toSave} ${plural(toSave, PRODUCTS)}`}
            </Button>
          </>
        )}
    >
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}

      {saved ? (
        <>
          <p>Збережено. Нових товарів: {savedNew}, змінено: {saved.length - savedNew}.</p>
          {photos && (
            <>
              <p style={{ marginBottom: 4 }}>
                {photos.done < photos.total ? 'Додаю фото, не закривайте сторінку' : `Фото додано: ${photos.total - photos.failed.length} з ${photos.total}`}
              </p>
              <Progress
                percent={Math.round((photos.done / photos.total) * 100)}
                status={photos.done < photos.total ? 'active' : photos.failed.length > 0 ? 'normal' : 'success'}
              />
              {photos.failed.length > 0 && (
                <Alert
                  type="warning"
                  style={{ marginTop: 16 }}
                  title="Не всі фото додалися. Виправте їх у таблиці й завантажте файл ще раз: те, що вже є, не повториться."
                  description={photos.failed.map(f => <div key={f} style={{ overflowWrap: 'anywhere' }}>{f}</div>)}
                />
              )}
            </>
          )}
        </>
      ) : (
        <>
          {result.unknownColumns.length > 0 && (
            <Alert
              type="warning"
              style={{ marginBottom: 16 }}
              title={`Незнайомі колонки: ${result.unknownColumns.join(', ')}`}
              description={(
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Switch size="small" checked={addUnknown} loading={busy} onChange={changeUnknown} />
                  Додати їх як характеристики. Інакше вони пропускаються
                </label>
              )}
            />
          )}

          {missing.all > 0 && (
            <Alert
              type={missing.left.length > 0 ? 'info' : 'success'}
              style={{ marginBottom: 16 }}
              title={missing.left.length > 0 ? `Виберіть фото з комп'ютера, бракує: ${missing.left.length}` : 'Усі фото з таблиці вибрано'}
              description={missing.left.length > 0 && (
                <>
                  <div style={{ marginBottom: 8, overflowWrap: 'anywhere' }}>
                    {missing.left.slice(0, 10).join(', ')}{missing.left.length > 10 && ' та інші'}
                  </div>
                  <Upload
                    multiple
                    showUploadList={false}
                    accept="image/jpeg,image/png,image/webp"
                    beforeUpload={file => {
                      setFiles(old => new Map(old).set(file.name.toLowerCase(), file))
                      return false
                    }}
                  >
                    <Button icon={<PictureOutlined />}>Вибрати фото</Button>
                  </Upload>
                </>
              )}
            />
          )}

          {present.length === 0
            ? <p>У файлі немає заповнених рядків.</p>
            : (
              <Segmented
                style={{ marginBottom: 12, maxWidth: '100%', overflowX: 'auto' }}
                value={status}
                onChange={setChosen}
                options={present.map(s => ({ value: s.value, label: `${s.label}: ${count(s.value)}` }))}
              />
            )}
          {status === 'error' && <p style={{ color: '#8c8c8c' }}>Ці рядки не збережуться. Виправте їх у файлі й завантажте його ще раз.</p>}

          {present.length > 0 && (
            <Table
              key={status}
              size="small"
              rowKey={r => `${r.sheet} ${r.row}`}
              dataSource={result.rows.filter(r => r.status === status)}
              pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
              columns={[
                {
                  title: 'Товар',
                  width: '38%',
                  render: (_, r) => {
                    const kind = STATUSES.find(s => s.value === r.status)!
                    return (
                      <div style={{ overflowWrap: 'anywhere' }}>
                        <div style={{ fontWeight: 500 }}>{r.name || 'Без назви'}</div>
                        <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 4 }}>
                          {r.sheet}, рядок {r.row}{r.productId ? `, ID ${r.productId}` : ''}
                        </div>
                        <Tag color={kind.color}>{kind.tag}</Tag>
                        {r.hidden && <Tag>Прихований</Tag>}
                      </div>
                    )
                  },
                },
                { title: 'Що зміниться', render: (_, r) => <div style={{ overflowWrap: 'anywhere' }}><Changes row={r} /></div> },
              ]}
            />
          )}
        </>
      )}
    </Modal>
  )
}
