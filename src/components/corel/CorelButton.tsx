import { useState } from 'react'
import { Button, message } from 'antd'
import type { ButtonProps } from 'antd'
import { PrinterOutlined } from '@ant-design/icons'
import { saveFile } from '../../utils/saveFile'

interface Props extends Omit<ButtonProps, 'onClick' | 'loading'> {
  load: () => Promise<Blob>
  /** Without the extension */
  fileName: string
}

/** Downloads a CorelDRAW file that the server makes */
export default function CorelButton({ load, fileName, children = 'Файл Corel', ...button }: Props) {
  const [loading, setLoading] = useState(false)

  const download = async () => {
    setLoading(true)
    try {
      saveFile(await load(), `${fileName}.cdr`)
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Не вдалося зробити файл Corel')
    } finally {
      setLoading(false)
    }
  }

  return <Button icon={<PrinterOutlined />} {...button} loading={loading} onClick={download}>{children}</Button>
}
