import type { PreviewCrop } from '../../api/types'
import { aspectOf, cropStyle } from '../../constants/previewShape'
import './preview.css'

interface Props {
  name: string
  imageUrl: string
  wide: boolean
  crop: PreviewCrop | null
}

/** The product as a card of the catalogue: a wide one for the whole row or a usual tile */
export default function PreviewCard({ name, imageUrl, wide, crop }: Props) {
  return (
    <div className={`preview-card${wide ? ' preview-card--wide' : ''}`}>
      <div className="preview-card__photo" style={{ aspectRatio: aspectOf(wide) }}>
        <img
          src={imageUrl}
          alt=""
          style={crop ? cropStyle(crop) : { width: '100%', height: '100%', objectFit: wide ? 'cover' : 'contain' }}
        />
      </div>
      <span className="preview-card__name">{name}</span>
    </div>
  )
}
