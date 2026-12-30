import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Button, Modal, Segmented, Slider, message } from 'antd'
import { setProductPreview } from '../../api/adminProducts'
import type { AdminProductDetail, PreviewCrop } from '../../api/types'
import { aspectOf, biggestCrop, cropAt } from '../../constants/previewShape'
import PreviewCard from './PreviewCard'

const MAX_ZOOM = 5
const KEY_STEP = 0.01
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
}

interface Props {
  productId: number
  name: string
  imageUrl: string
  wide: boolean
  crop: PreviewCrop | null
  onClose: () => void
  onSaved: (product: AdminProductDetail) => void
}

/** Chooses the shape of the card in the catalogue and the part of the photo on it */
export default function PreviewEditor({ productId, name, imageUrl, wide: savedWide, crop: savedCrop, onClose, onSaved }: Props) {
  const [wide, setWide] = useState(savedWide)
  // The part is kept as a centre and a zoom: they stay the same when the shape changes
  const [center, setCenter] = useState(savedCrop
    ? { x: savedCrop.x + savedCrop.width / 2, y: savedCrop.y + savedCrop.height / 2 }
    : { x: 0.5, y: 0.5 })
  const [chosenZoom, setZoom] = useState<number>()
  const [photoAspect, setPhotoAspect] = useState<number>()
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const photoRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; crop: PreviewCrop } | null>(null)

  const savedZoom = photoAspect && savedCrop ? biggestCrop(photoAspect, aspectOf(savedWide)).width / savedCrop.width : 1
  const zoom = chosenZoom ?? Math.min(Math.max(savedZoom, 1), MAX_ZOOM)
  const crop = photoAspect ? cropAt(photoAspect, aspectOf(wide), zoom, center.x, center.y) : null

  const moveFrom = (from: PreviewCrop, dx: number, dy: number) => {
    if (!photoAspect) return
    const next = cropAt(photoAspect, aspectOf(wide), zoom, from.x + from.width / 2 + dx, from.y + from.height / 2 + dy)
    setCenter({ x: next.x + next.width / 2, y: next.y + next.height / 2 })
  }

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!crop) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, crop }
  }

  const moveDrag = (e: PointerEvent) => {
    const photo = photoRef.current?.getBoundingClientRect()
    if (!drag.current || !photo) return
    moveFrom(drag.current.crop, (e.clientX - drag.current.x) / photo.width, (e.clientY - drag.current.y) / photo.height)
  }

  const moveByKey = (e: KeyboardEvent) => {
    const arrow = ARROWS[e.key]
    if (!arrow || !crop) return
    e.preventDefault()
    moveFrom(crop, arrow[0] * KEY_STEP, arrow[1] * KEY_STEP)
  }

  const save = async (nextCrop: PreviewCrop | null) => {
    setSaving(true)
    try {
      onSaved(await setProductPreview(productId, { wide, crop: nextCrop }))
      message.success('Превʼю збережено')
      onClose()
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зберегти превʼю')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title="Превʼю в каталозі"
      width={860}
      onCancel={onClose}
      footer={[
        <Button key="whole" disabled={saving} onClick={() => save(null)}>
          {wide ? 'Без вибраної зони' : 'Показувати фото повністю'}
        </Button>,
        <Button key="save" type="primary" loading={saving} disabled={!crop} onClick={() => save(crop)}>Зберегти превʼю</Button>,
      ]}
    >
      <Segmented
        block
        value={wide}
        onChange={setWide}
        options={[
          { value: false, label: 'Стандартна' },
          { value: true, label: 'Широка (для стрічок)' },
        ]}
      />
      <p className="preview-editor__hint">Перетягніть рамку на ту частину фото, яку має бачити покупець.</p>

      {failed && <p>Не вдалося завантажити фото.</p>}
      <div className="preview-editor__stage">
        <div ref={photoRef} className="preview-editor__photo">
          <img
            src={imageUrl}
            alt=""
            draggable={false}
            onLoad={e => setPhotoAspect(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
            onError={() => setFailed(true)}
          />
          {crop && (
            <div
              className="preview-editor__frame"
              role="group"
              tabIndex={0}
              aria-label="Видима частина фото, рухається стрілками"
              style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.width * 100}%`, height: `${crop.height * 100}%` }}
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={() => { drag.current = null }}
              onPointerCancel={() => { drag.current = null }}
              onKeyDown={moveByKey}
            />
          )}
        </div>
      </div>

      <div className="preview-editor__zoom">
        <span>Наближення</span>
        <Slider
          min={1}
          max={MAX_ZOOM}
          step={0.05}
          value={zoom}
          onChange={setZoom}
          tooltip={{ formatter: value => `${Math.round((value ?? 1) * 100)}%` }}
          ariaLabelForHandle="Наближення"
        />
      </div>

      <p className="preview-editor__hint">Так виглядатиме в каталозі:</p>
      <PreviewCard name={name} imageUrl={imageUrl} wide={wide} crop={crop} />
    </Modal>
  )
}
