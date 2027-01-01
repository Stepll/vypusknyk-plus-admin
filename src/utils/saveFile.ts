/** Gives the browser a file to download. Signs that a name of a file can't have become dashes */
export const saveFile = (file: Blob, name: string) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name.replace(/[\\/:*?"<>|\s]+/g, c => (c.trim() ? '-' : ' ')).trim()
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
