import { useEffect, useRef, useState } from 'react'
import { Button, Image, message as toast } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import { getChatFile, type ChatMessageDto } from '../../api/chat'
import { sizeText } from './chatFiles'

/** A file of the chat is given out only with the token, so an ordinary link or <img> cannot open it. */
const ChatFile = ({ message, compact }: { message: ChatMessageDto; compact: boolean }) => {
  const file = message.file!
  const place = useRef<HTMLDivElement>(null)
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)

  // Pictures load when they come into view: a long conversation may have many
  useEffect(() => {
    if (!file.isPicture || !place.current) return
    let address = ''
    let gone = false
    const watcher = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return
      watcher.disconnect()
      getChatFile(message).then(blob => {
        if (gone) return
        address = URL.createObjectURL(blob)
        setUrl(address)
      }).catch(() => { /* the button below still works */ })
    })
    watcher.observe(place.current)
    return () => {
      gone = true
      watcher.disconnect()
      if (address) URL.revokeObjectURL(address)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message.id, file.isPicture])

  const download = async () => {
    setLoading(true)
    try {
      const address = URL.createObjectURL(await getChatFile(message))
      const link = document.createElement('a')
      link.href = address
      link.download = file.name
      link.click()
      setTimeout(() => URL.revokeObjectURL(address), 60_000)
    } catch {
      toast.error('Не вдалося завантажити файл')
    } finally {
      setLoading(false)
    }
  }

  const height = compact ? 110 : 180
  return (
    <div>
      {file.isPicture && (
        <div ref={place} style={{ width: compact ? 150 : 240, maxWidth: '100%', height, background: '#fff', borderRadius: 8, overflow: 'hidden' }}>
          {url && <Image src={url} alt={file.name} width="100%" height={height} style={{ objectFit: 'contain' }} />}
        </div>
      )}
      <Button
        type="link" size="small" icon={<DownloadOutlined />} loading={loading} onClick={download} title={file.name}
        style={{ color: 'inherit', padding: 0, maxWidth: '100%', height: 'auto', whiteSpace: 'normal', textAlign: 'left', overflowWrap: 'anywhere' }}
      >
        {file.name} ({sizeText(file.size)})
      </Button>
    </div>
  )
}

export default ChatFile
