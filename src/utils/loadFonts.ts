import type { RibbonFontResponse } from '../api/types'

/** Connects the style sheets of web fonts chosen in the admin panel */
export function loadFonts(fonts: RibbonFontResponse[]) {
  fonts.forEach(({ importUrl }) => {
    if (!importUrl || document.querySelector(`link[href="${importUrl}"]`)) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = importUrl
    document.head.appendChild(link)
  })
}
