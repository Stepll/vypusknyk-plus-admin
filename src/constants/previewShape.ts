import type { PreviewCrop } from '../api/types'

/**
 * Width to height of the photo on a card in the shop. The chosen part is cut in these proportions,
 * so the same numbers must stay in ProductPicture.css of the shop.
 */
export const WIDE_ASPECT = 5
export const TILE_ASPECT = 3 / 2

export const aspectOf = (wide: boolean) => wide ? WIDE_ASPECT : TILE_ASPECT

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0))

/** The biggest part of these proportions that fits the photo */
export function biggestCrop(photoAspect: number, aspect: number) {
  return photoAspect > aspect
    ? { width: aspect / photoAspect, height: 1 }
    : { width: 1, height: photoAspect / aspect }
}

/** A part with the given centre. `zoom` 1 is the biggest part, 2 is half of it. Never goes past the edges */
export function cropAt(photoAspect: number, aspect: number, zoom: number, centerX: number, centerY: number): PreviewCrop {
  const biggest = biggestCrop(photoAspect, aspect)
  const width = biggest.width / zoom
  const height = biggest.height / zoom
  return { x: clamp(centerX - width / 2, 1 - width), y: clamp(centerY - height / 2, 1 - height), width, height }
}

/** The styles of a photo inside a frame that shows only its part */
export const cropStyle = ({ x, y, width, height }: PreviewCrop) => ({
  position: 'absolute',
  maxWidth: 'none',
  left: `${-x / width * 100}%`,
  top: `${-y / height * 100}%`,
  width: `${100 / width}%`,
  height: `${100 / height}%`,
}) as const
