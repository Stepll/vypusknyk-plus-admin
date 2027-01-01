import { useCallback, useEffect, useState } from 'react'
import { getRibbonFonts } from '../api/ribbonFonts'
import type { RibbonFontResponse } from '../api/types'
import { FONTS } from '../constants/ribbonRules'
import { loadFonts } from '../utils/loadFonts'

/** Fonts of the constructor with their style sheets */
export function useRibbonFonts() {
  const [fonts, setFonts] = useState<RibbonFontResponse[]>([])

  useEffect(() => {
    getRibbonFonts().then(list => {
      loadFonts(list)
      setFonts(list)
    }).catch(() => {})
  }, [])

  const fontName = useCallback(
    (slug: string) => fonts.find(f => f.slug === slug)?.name ?? FONTS.find(f => f.value === slug)?.label ?? slug,
    [fonts],
  )
  const fontFamily = useCallback((slug: string) => fonts.find(f => f.slug === slug)?.fontFamily, [fonts])
  return { fontName, fontFamily }
}
