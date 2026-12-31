// The same list and size as in ChatFile.cs of the API
export const FILE_TYPES = '.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.tif,.tiff,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.rtf,.odt,.ods,.ppt,.pptx,.cdr,.ai,.eps,.svg,.psd,.zip,.rar,.7z'
const MAX_SIZE = 10 * 1024 * 1024
export const MAX_FILES = 10

/** Why the file cannot be sent, or an empty string */
export function refusal(file: File): string {
  const dot = file.name.lastIndexOf('.')
  if (dot < 0 || !FILE_TYPES.split(',').includes(file.name.slice(dot).toLowerCase())) return `«${file.name}» надіслати не можна. Підійдуть фото, PDF, Word, Excel або архів ZIP.`
  if (file.size > MAX_SIZE) return `«${file.name}» завеликий: можна до 10 МБ.`
  return file.size ? '' : `«${file.name}» порожній.`
}

export function sizeText(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} КБ` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`
}
