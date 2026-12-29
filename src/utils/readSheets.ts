import type { CellObject, WorkSheet } from 'xlsx'
import type { Cell, ImportSheet } from '../api/productImport'

const MAX_ROWS = 5000

/** All sheets of an Excel file as rows of cells, starting from the first row and column */
export async function readSheets(file: File): Promise<ImportSheet[]> {
  const { read, utils, SSF } = await import('xlsx') // large, and needed only here

  const valueOf = (cell?: CellObject): Cell => {
    if (!cell || cell.v === undefined) return null
    // Dates and percents are numbers inside: take them as the person sees them
    const seen = cell.t === 'e' || (cell.t === 'n' && cell.z !== undefined && (SSF.is_date(cell.z) || String(cell.z).includes('%')))
    return seen ? cell.w ?? String(cell.v) : (cell.v as Cell)
  }

  const rowsOf = (sheet: WorkSheet): Cell[][] => {
    if (!sheet['!ref']) return []
    const { e: end } = utils.decode_range(sheet['!ref'])
    const rows: Cell[][] = []
    for (let r = 0; r <= Math.min(end.r, MAX_ROWS); r++) {
      rows.push(Array.from({ length: end.c + 1 }, (_, c) => valueOf(sheet[utils.encode_cell({ r, c })])))
    }
    return rows.slice(0, rows.findLastIndex(row => row.some(c => c !== null && c !== '')) + 1)
  }

  const book = read(await file.arrayBuffer(), { cellNF: true })
  return book.SheetNames.map(name => ({ name, rows: rowsOf(book.Sheets[name]) }))
}
