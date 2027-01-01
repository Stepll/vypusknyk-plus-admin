import { useCallback, useEffect, useState } from 'react'
import { getRibbonEmblems } from '../api/ribbonEmblems'
import type { RibbonEmblemResponse } from '../api/types'

/** Emblems of the constructor, hidden and deleted ones too: an old order may have any of them. An order keeps the number (sortOrder) */
export function useRibbonEmblems() {
  const [emblems, setEmblems] = useState<RibbonEmblemResponse[]>([])

  useEffect(() => { getRibbonEmblems(true).then(setEmblems).catch(() => {}) }, [])

  const emblemName = useCallback(
    (key: number) => emblems.find(e => e.sortOrder === key)?.name ?? `№ ${key}`,
    [emblems],
  )
  return { emblems, emblemName }
}
