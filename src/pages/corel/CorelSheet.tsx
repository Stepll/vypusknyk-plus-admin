import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Space } from 'antd'
import { MinusOutlined, PlusOutlined } from '@ant-design/icons'
import type { CorelBox, CorelPage } from '../../api/corel'
import CorelPicture from '../../components/corel/CorelPicture'
import { boxAround, insideFrame, objectAt } from '../../utils/corelTemplate'

interface Props {
  page: CorelPage
  selected: ReadonlySet<number>
  onSelect: (ids: number[]) => void
  /** Ribbons that already are templates */
  templates: { id: number; name: string; box: CorelBox }[]
  onOpen: (templateId: number) => void
  /** Texts of the chosen ribbon that will be replaced */
  fields: { label: string; box: CorelBox }[]
  /** Show this place when it changes */
  focus: CorelBox | null
}

const MAX_ZOOM = 3 // pixels in a millimetre
const EDGE = 24 // empty pixels around the page: a frame must begin outside the ribbon
const CLICK = 4 // a mouse that moved less than this has not drawn a frame

const area = (box: CorelBox, zoom: number, around = 0): React.CSSProperties => ({
  position: 'absolute',
  left: box.x * zoom - around,
  top: box.y * zoom - around,
  width: box.width * zoom + 2 * around,
  height: box.height * zoom + 2 * around,
})

/** The page of a CorelDRAW file. A frame drawn with the mouse takes the objects inside it, a click adds or removes one */
export default function CorelSheet({ page, selected, onSelect, templates, onOpen, fields, focus }: Props) {
  const view = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(0)
  const [zoom, setZoom] = useState(0)
  const [frame, setFrame] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
  /** The point of the page that must stay in this place of the window while the scale changes */
  const anchor = useRef<{ x: number; y: number; left: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const { clientWidth, clientHeight } = view.current!
    const whole = Math.min((clientWidth - 2 * EDGE) / page.width, (clientHeight - 2 * EDGE) / page.height)
    setFit(whole)
    setZoom(whole)
  }, [page.width, page.height])

  useLayoutEffect(() => {
    if (!anchor.current || !view.current) return
    const { x, y, left, top } = anchor.current
    view.current.scrollLeft = EDGE + x * zoom - left
    view.current.scrollTop = EDGE + y * zoom - top
    anchor.current = null
  }, [zoom])

  const scale = (next: number, left?: number, top?: number) => {
    const v = view.current!
    const [l, t] = [left ?? v.clientWidth / 2, top ?? v.clientHeight / 2]
    anchor.current = { x: (v.scrollLeft + l - EDGE) / zoom, y: (v.scrollTop + t - EDGE) / zoom, left: l, top: t }
    setZoom(Math.min(MAX_ZOOM, Math.max(fit, next)))
  }

  // React can't stop the browser from zooming the whole page in onWheel
  const wheel = useRef<(e: WheelEvent) => void>(undefined)
  useLayoutEffect(() => {
    wheel.current = e => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const at = view.current!.getBoundingClientRect()
      scale(zoom * Math.exp(-e.deltaY / 200), e.clientX - at.left, e.clientY - at.top)
    }
  })
  useEffect(() => {
    const v = view.current!
    const listen = (e: WheelEvent) => wheel.current?.(e)
    v.addEventListener('wheel', listen, { passive: false })
    return () => v.removeEventListener('wheel', listen)
  }, [])

  useEffect(() => {
    if (!focus || !view.current || !fit) return
    const v = view.current
    const next = Math.min(MAX_ZOOM, Math.max(fit, Math.min(v.clientWidth / (focus.width * 1.3), v.clientHeight / (focus.height * 1.6))))
    anchor.current = { x: focus.x + focus.width / 2, y: focus.y + focus.height / 2, left: v.clientWidth / 2, top: v.clientHeight / 2 }
    // The same scale would not run the effect that scrolls
    if (next === zoom) setZoom(next * 1.0001)
    else setZoom(next)
  }, [focus, fit]) // eslint-disable-line react-hooks/exhaustive-deps

  const point = (e: React.PointerEvent) => {
    const at = sheet.current!.getBoundingClientRect()
    return { x: (e.clientX - at.left) / zoom, y: (e.clientY - at.top) / zoom }
  }

  const start = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || e.button !== 0) return // a finger scrolls the page
    e.currentTarget.setPointerCapture(e.pointerId)
    const { x, y } = point(e)
    setFrame({ x1: x, y1: y, x2: x, y2: y })
  }
  const move = (e: React.PointerEvent) => {
    if (!frame) return
    const { x, y } = point(e)
    setFrame({ ...frame, x2: x, y2: y })
  }
  const end = (e: React.PointerEvent) => {
    if (!frame) return
    const { x1, y1, x2, y2 } = frame
    setFrame(null)
    if (Math.hypot(x2 - x1, y2 - y1) * zoom < CLICK) {
      const hit = objectAt(page.objects, x1, y1, 2 / zoom)
      if (hit) onSelect(selected.has(hit.id) ? [...selected].filter(id => id !== hit.id) : [...selected, hit.id])
      return
    }
    const box = { x: Math.min(x1, x2), y: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) }
    const ids = insideFrame(page.objects, box).map(o => o.id)
    onSelect(e.shiftKey ? [...new Set([...selected, ...ids])] : ids)
  }

  const chosen = page.objects.filter(o => selected.has(o.id))
  const around = boxAround(chosen)

  return (
    <div>
      <Space style={{ marginBottom: 8 }}>
        <Button icon={<MinusOutlined />} aria-label="Зменшити" disabled={zoom <= fit} onClick={() => scale(zoom / 1.6)} />
        <Button icon={<PlusOutlined />} aria-label="Збільшити" disabled={zoom >= MAX_ZOOM} onClick={() => scale(zoom * 1.6)} />
        <Button onClick={() => scale(fit)} disabled={zoom <= fit}>Увесь аркуш</Button>
      </Space>
      <div ref={view} style={{ height: 'max(420px, calc(100vh - 290px))', overflow: 'auto', border: '1px solid #e5e7eb', borderRadius: 8, background: '#fff' }}>
        <div
          data-testid="corel-sheet"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={() => setFrame(null)}
          style={{ boxSizing: 'border-box', width: 'max-content', minWidth: '100%', minHeight: '100%', padding: EDGE, cursor: 'crosshair', userSelect: 'none' }}
        >
          <div ref={sheet} style={{ position: 'relative', width: page.width * zoom, height: page.height * zoom }}>
            <CorelPicture of="files" id={page.id} updatedAt={page.updatedAt} alt={`Аркуш ${page.name}`} style={{ width: '100%', height: '100%', display: 'block' }} />

            {templates.map(t => (
              <div key={t.id} style={{ ...area(t.box, zoom, 3), border: '1px dashed #059669', borderRadius: 4, pointerEvents: 'none' }}>
                <button
                  type="button"
                  onPointerDown={e => e.stopPropagation()}
                  onClick={() => onOpen(t.id)}
                  style={{ position: 'absolute', right: 0, top: 0, transform: 'translateY(-100%)', pointerEvents: 'auto', border: 0, borderRadius: 4, padding: '0 6px', fontSize: 11, lineHeight: '18px', background: '#059669', color: '#fff', cursor: 'pointer', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {t.name}
                </button>
              </div>
            ))}

            {chosen.length < 400 && chosen.map(o => (
              <div key={o.id} style={{ ...area(o, zoom), background: 'rgba(99, 102, 241, 0.12)', pointerEvents: 'none' }} />
            ))}
            {around && <div style={{ ...area(around, zoom, 3), border: '2px solid #6366f1', borderRadius: 4, pointerEvents: 'none' }} />}
            {fields.map(f => (
              <div key={f.label} style={{ ...area(f.box, zoom, 2), border: '2px solid #f59e0b', borderRadius: 3, pointerEvents: 'none' }}>
                <span style={{ position: 'absolute', left: -2, bottom: '100%', background: '#b45309', color: '#fff', fontSize: 11, lineHeight: '16px', padding: '0 5px', borderRadius: 3, whiteSpace: 'nowrap' }}>{f.label}</span>
              </div>
            ))}
            {frame && (
              <div style={{
                ...area({ x: Math.min(frame.x1, frame.x2), y: Math.min(frame.y1, frame.y2), width: Math.abs(frame.x2 - frame.x1), height: Math.abs(frame.y2 - frame.y1) }, zoom),
                border: '1px solid #6366f1', background: 'rgba(99, 102, 241, 0.08)', pointerEvents: 'none',
              }} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
