import { useEffect, useMemo, useState } from 'react'
import { Button, Card, Modal, Spin, message } from 'antd'
import { ArrowLeftOutlined, PrinterOutlined } from '@ant-design/icons'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getCorelPage, getCorelTemplates } from '../../api/corel'
import type { CorelBox, CorelPage, CorelTemplate } from '../../api/corel'
import { boxAround, guessFields, guessName, textsOf } from '../../utils/corelTemplate'
import CorelSheet from './CorelSheet'
import CorelTemplateForm from './CorelTemplateForm'
import type { CorelDraft } from './CorelTemplateForm'

const EMPTY: CorelDraft = { id: null, name: '', products: [] }

/** One CorelDRAW file: the admin draws a frame around a ribbon, and it becomes a template */
export default function CorelFilePage() {
  const fileId = Number(useParams<{ id: string }>().id)
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState<CorelPage | null>(null)
  const [templates, setTemplates] = useState<CorelTemplate[]>([])
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [draft, setDraft] = useState<CorelDraft>(EMPTY)
  const [focus, setFocus] = useState<CorelBox | null>(null)
  /** Something was typed or chosen in the form and not saved */
  const [dirty, setDirty] = useState(false)

  const objectsOf = (p: CorelPage, ids: Iterable<number>) => {
    const wanted = new Set(ids)
    return p.objects.filter(o => wanted.has(o.id))
  }

  const open = (t: CorelTemplate, p: CorelPage, show: boolean) => {
    const objects = objectsOf(p, t.objectIds)
    setSelected(new Set(objects.map(o => o.id)))
    setDirty(false)
    setDraft({ id: t.id, name: t.name, nameObjectId: t.nameObjectId, classObjectId: t.classObjectId, schoolObjectId: t.schoolObjectId, products: t.products })
    if (show) setFocus(boxAround(objects))
  }

  useEffect(() => {
    let left = false
    Promise.all([getCorelPage(fileId), getCorelTemplates()])
      .then(([p, all]) => {
        if (left) return
        setPage(p)
        setTemplates(all.filter(t => t.fileId === fileId))
        const wanted = all.find(t => t.id === Number(params.get('template')))
        if (wanted?.fileId === fileId) open(wanted, p, true)
      })
      .catch(error => {
        if (left) return
        message.error(error instanceof Error ? error.message : 'Не вдалося відкрити файл Corel')
        navigate('/products/corel')
      })
    return () => { left = true }
  }, [fileId]) // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = useMemo(() => (page ? page.objects.filter(o => selected.has(o.id)) : []), [page, selected])
  const texts = useMemo(() => textsOf(chosen), [chosen])
  const frames = useMemo(() => {
    if (!page) return []
    return templates
      .filter(t => t.id !== draft.id)
      .flatMap(t => {
        const box = boxAround(objectsOf(page, t.objectIds))
        return box ? [{ id: t.id, name: t.name, box }] : []
      })
  }, [page, templates, draft.id])
  const fields = useMemo(() => {
    const at = (label: string, id?: number | null) => {
      const box = id ? chosen.find(o => o.texts?.some(t => t.id === id)) : undefined
      return box ? [{ label, box }] : []
    }
    return [...at("Ім'я", draft.nameObjectId), ...at('Клас', draft.classObjectId), ...at('Школа', draft.schoolObjectId)]
  }, [chosen, draft.nameObjectId, draft.classObjectId, draft.schoolObjectId])

  /** Asks before the changes of this template are lost */
  const leave = (action: () => void) => {
    if (!dirty) { action(); return }
    Modal.confirm({
      title: `Шаблон «${draft.name}» не збережено`,
      content: 'Якщо продовжити, зміни в ньому зникнуть.',
      okText: 'Не зберігати',
      cancelText: 'Повернутися',
      onOk: action,
    })
  }

  const clear = () => {
    setDirty(false)
    setSelected(new Set())
    setDraft(EMPTY)
    setParams({}, { replace: true })
  }

  const select = (ids: number[]) => {
    if (!page) return
    // A frame that touches the chosen ribbon changes what it consists of, any other frame is another template
    const same = selected.size === 0 ? draft.id !== null : ids.some(id => selected.has(id))
    if (!same) leave(() => choose(ids, false))
    else choose(ids, true)
  }

  const choose = (ids: number[], same: boolean) => {
    if (!page) return
    if (ids.length === 0) { clear(); return }
    const objects = objectsOf(page, ids)
    const available = new Set(textsOf(objects).map(t => t.id))
    const keep = (id?: number | null) => (id && available.has(id) ? id : null)
    const guess = guessFields(textsOf(objects))
    setSelected(new Set(ids))
    setDirty(same && draft.id !== null)
    setDraft(d => ({
      id: same ? d.id : null,
      name: same && d.name ? d.name : guessName(page.objects, objects),
      nameObjectId: (same && keep(d.nameObjectId)) || guess.nameObjectId,
      classObjectId: (same && keep(d.classObjectId)) || guess.classObjectId,
      schoolObjectId: (same && keep(d.schoolObjectId)) || guess.schoolObjectId,
      products: same ? d.products : [],
    }))
  }

  if (!page) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spin size="large" /></div>

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <Button icon={<ArrowLeftOutlined />} type="text" aria-label="До шаблонів Corel" onClick={() => leave(() => navigate('/products/corel'))} />
        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18 }}>
          <PrinterOutlined />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1a1a2e', margin: 0 }}>{page.name}</h2>
          <p style={{ color: '#8c8c8c', fontSize: 13, margin: 0 }}>Шрифти на картинці можуть відрізнятися, у файлі для друку вони лишаються з шаблону</p>
        </div>
      </div>

      <div className="phone-stack" style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <CorelSheet
            page={page}
            selected={selected}
            onSelect={select}
            templates={frames}
            onOpen={id => { const t = templates.find(x => x.id === id); if (t) leave(() => open(t, page, false)) }}
            fields={fields}
            focus={focus}
          />
        </div>

        <Card
          style={{ width: 360, flexShrink: 0, borderRadius: 12 }}
          title={<span style={{ fontSize: 14, fontWeight: 600 }}>{draft.id !== null ? 'Шаблон' : 'Новий шаблон'}</span>}
          extra={(selected.size > 0 || draft.id !== null) && <Button type="link" size="small" onClick={() => leave(clear)}>Скасувати вибір</Button>}
        >
          {selected.size === 0 && draft.id === null ? (
            <div style={{ color: '#595959', fontSize: 13 }}>
              <p style={{ marginTop: 0 }}>Наблизьте аркуш і обведіть мишкою одну стрічку, як у Corel: емблему, напис і місця для імені, класу та школи.</p>
              <p>Номер поруч зі стрічкою не обводьте: він сам стане назвою шаблону.</p>
              <p>Натискання на об'єкт додає його до вибору або прибирає. З клавішею Shift рамка додає до вже вибраного. Масштаб: кнопки вгорі або Ctrl і колесо мишки.</p>
              <p className="phone-show" style={{ marginBottom: 0, color: '#b45309' }}>Обводити стрічки можна лише мишкою, на комп'ютері.</p>
            </div>
          ) : (
            <CorelTemplateForm
              fileId={page.id}
              objectIds={chosen.map(o => o.id)}
              texts={texts}
              draft={draft}
              onChange={next => { setDraft(next); setDirty(true) }}
              onSaved={saved => {
                setDirty(false)
                setTemplates(all => [...all.filter(t => t.id !== saved.id), saved])
                setDraft(d => ({ ...d, id: saved.id, name: saved.name, products: saved.products }))
              }}
              onDeleted={id => { setTemplates(all => all.filter(t => t.id !== id)); clear() }}
            />
          )}
        </Card>
      </div>
    </div>
  )
}
