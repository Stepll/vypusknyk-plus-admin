import { useEffect, useState } from 'react'
import { getCorelPicture } from '../../api/corel'

interface Props {
  of: 'files' | 'templates'
  id: number
  updatedAt: string
  alt?: string
  style?: React.CSSProperties
}

/** A picture that only admins may see, so the browser can't load it by address alone */
export default function CorelPicture({ of, id, updatedAt, alt = '', style }: Props) {
  const [address, setAddress] = useState<string | null>(null)

  useEffect(() => {
    let left = false
    let made: string | null = null
    getCorelPicture(of, id, updatedAt)
      .then(blob => {
        if (left) return
        made = URL.createObjectURL(blob)
        setAddress(made)
      })
      .catch(() => {})
    return () => {
      left = true
      if (made) URL.revokeObjectURL(made)
    }
  }, [of, id, updatedAt])

  return address
    ? <img src={address} alt={alt} draggable={false} style={style} />
    : <div style={{ background: '#fafafa', ...style }} />
}
