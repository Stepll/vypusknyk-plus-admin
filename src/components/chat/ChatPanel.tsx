import { useEffect, useRef, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Input, Badge, Avatar, Empty, Spin, Button, Tag, message } from 'antd'
import { ArrowLeftOutlined, PaperClipOutlined, SendOutlined, UserOutlined, MessageOutlined } from '@ant-design/icons'
import { chatStore } from '../../stores/ChatStore'
import type { ChatConversationListItem } from '../../api/chat'
import ChatFile from './ChatFile'
import { FILE_TYPES, MAX_FILES, refusal, sizeText } from './chatFiles'

interface Props {
  compact?: boolean
}

const ChatPanel = observer(({ compact = false }: Props) => {
  const [input, setInput] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [sending, setSending] = useState(false)
  const filePicker = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatStore.activeMessages.at(-1)?.id, chatStore.activeConversationId])

  useEffect(() => {
    chatStore.panelShown()
    return () => chatStore.panelHidden()
  }, [])

  // A file chosen for one buyer must not go to another
  useEffect(() => setFiles([]), [chatStore.activeConversationId])

  const canSend = (!!input.trim() || files.length > 0) && chatStore.isConnected && !sending

  const handleSend = async () => {
    const conversationId = chatStore.activeConversationId
    if (!canSend || !conversationId) return
    setSending(true)
    // What has been sent goes away at once, so another attempt sends only the rest
    let text = input.trim()
    try {
      for (const file of files) {
        await chatStore.sendFile(conversationId, file, text)
        text = ''
        setInput('')
        setFiles(rest => rest.filter(f => f !== file))
      }
      if (text) await chatStore.sendMessage(text)
      setInput('')
    } catch (e) {
      message.error(files.length && e instanceof Error ? `Не надіслано: ${e.message}` : 'Повідомлення не надіслано. Спробуйте ще раз.')
    } finally {
      setSending(false)
    }
  }

  const addFiles = (chosen: Iterable<File>) => {
    const all = [...chosen]
    const good = [...files, ...all.filter(f => !refusal(f))]
    const problem = all.map(refusal).find(Boolean) ?? (good.length > MAX_FILES ? `За один раз можна надіслати до ${MAX_FILES} файлів.` : '')
    if (problem) message.warning(problem)
    setFiles(good.slice(0, MAX_FILES))
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    if (!e.clipboardData.files.length) return
    e.preventDefault()
    addFiles(e.clipboardData.files)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (chatStore.activeConversationId && !sending) addFiles(e.dataTransfer.files)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div
      className={`chat-panel${compact ? ' chat-panel--compact' : ''}${chatStore.activeConversationId ? ' chat-panel--open' : ''}`}
      style={{ display: 'flex', overflow: 'hidden' }}
    >
      {/* Список чатів */}
      <div className="chat-panel__list" style={{
        width: compact ? 220 : 280,
        borderRight: '1px solid #f0f0f0',
        overflowY: 'auto',
        flexShrink: 0,
        background: '#fafafa',
      }}>
        {chatStore.loading && <div style={{ padding: 16, textAlign: 'center' }}><Spin size="small" /></div>}
        {!chatStore.loading && chatStore.conversations.length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Немає чатів" style={{ marginTop: 40 }} />
        )}
        {chatStore.conversations.map(conv => (
          <ConversationItem
            key={conv.id}
            conv={conv}
            active={chatStore.activeConversationId === conv.id}
            compact={compact}
            onClick={() => {
              chatStore.openConversation(conv.id).catch(() => message.error('Не вдалося завантажити розмову'))
            }}
          />
        ))}
      </div>

      {/* Вікно повідомлень */}
      <div className="chat-panel__talk" onDragOver={e => e.preventDefault()} onDrop={handleDrop} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {!chatStore.activeConversationId ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bfbfbf' }}>
            <div style={{ textAlign: 'center' }}>
              <MessageOutlined style={{ fontSize: 40, marginBottom: 8 }} />
              <div>Оберіть чат</div>
            </div>
          </div>
        ) : (
          <>
            {/* Заголовок */}
            <div style={{
              padding: compact ? '8px 12px' : '12px 20px',
              borderBottom: '1px solid #f0f0f0',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexShrink: 0,
            }}>
              <Button className="chat-panel__back" type="text" icon={<ArrowLeftOutlined />} aria-label="До списку чатів" onClick={() => chatStore.closeConversation()} />
              <Avatar size={compact ? 28 : 32} icon={<UserOutlined />} style={{ background: '#4f46e5' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: compact ? 13 : 14, lineHeight: 1.2 }}>
                  {chatStore.activeConversation?.userFullName}
                </div>
                {chatStore.activeConversation?.userEmail && (
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>{chatStore.activeConversation.userEmail}</div>
                )}
              </div>
            </div>

            {/* Повідомлення */}
            <div style={{ flex: 1, overflowY: 'auto', padding: compact ? '8px 10px' : '16px 20px' }}>
              {chatStore.activeConversationId !== null && chatStore.hasEarlier.has(chatStore.activeConversationId) && (
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <Button size="small" onClick={() => chatStore.loadEarlier().catch(() => message.error('Не вдалося завантажити повідомлення'))}>
                    Показати попередні
                  </Button>
                </div>
              )}
              {chatStore.activeMessages.map(msg => {
                const isAdmin = msg.senderType === 'Admin'
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      justifyContent: isAdmin ? 'flex-end' : 'flex-start',
                      marginBottom: compact ? 6 : 10,
                    }}
                  >
                    <div style={{
                      maxWidth: '70%',
                      padding: compact ? '6px 10px' : '8px 14px',
                      borderRadius: isAdmin ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: isAdmin ? '#4f46e5' : '#f5f5f5',
                      color: isAdmin ? '#fff' : '#262626',
                      fontSize: compact ? 12 : 13,
                      lineHeight: 1.5,
                    }}>
                      {msg.file && <ChatFile message={msg} compact={compact} />}
                      {msg.text && <div style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{msg.text}</div>}
                      <div style={{
                        fontSize: 10,
                        marginTop: 3,
                        opacity: 0.65,
                        textAlign: 'right',
                      }}>
                        {new Date(msg.sentAt).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {!chatStore.isConnected && (
              <div role="status" style={{ padding: '6px 20px', fontSize: 12, color: '#b45309', background: '#fffbeb', flexShrink: 0 }}>
                Встановлюємо зв'язок…
              </div>
            )}

            {files.length > 0 && (
              <div style={{ padding: compact ? '6px 10px 0' : '8px 20px 0', background: '#fff', maxHeight: 110, overflowY: 'auto', flexShrink: 0 }}>
                {files.map((file, i) => (
                  <Tag
                    key={`${file.name}-${i}`} closable={!sending} onClose={e => { e.preventDefault(); setFiles(files.filter(f => f !== file)) }}
                    style={{ marginBottom: 4, maxWidth: '100%', whiteSpace: 'normal', overflowWrap: 'anywhere' }}
                  >
                    {file.name} ({sizeText(file.size)})
                  </Tag>
                ))}
              </div>
            )}

            {/* Інпут */}
            <div style={{
              padding: compact ? '8px 10px' : '12px 20px',
              borderTop: '1px solid #f0f0f0',
              background: '#fff',
              display: 'flex',
              gap: 8,
              flexShrink: 0,
            }}>
              <input
                ref={filePicker} type="file" hidden multiple accept={`image/*,${FILE_TYPES}`}
                onChange={e => {
                  addFiles(e.target.files ?? [])
                  e.target.value = '' // the same file may be chosen again
                }}
              />
              <Button
                icon={<PaperClipOutlined />} size={compact ? 'small' : 'middle'} shape="circle" disabled={sending}
                aria-label="Додати фото або файл" title="Фото, PDF, Word, Excel, до 10 МБ" onClick={() => filePicker.current?.click()}
              />
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                maxLength={2000}
                placeholder="Написати повідомлення..."
                size={compact ? 'small' : 'middle'}
                style={{ borderRadius: 20 }}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                loading={sending}
                aria-label="Надіслати"
                size={compact ? 'small' : 'middle'}
                onClick={handleSend}
                disabled={!canSend}
                style={{ borderRadius: 20, background: '#4f46e5', border: 'none' }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
})

interface ConvItemProps {
  conv: ChatConversationListItem
  active: boolean
  compact: boolean
  onClick: () => void
}

const ConversationItem = ({ conv, active, compact, onClick }: ConvItemProps) => (
  <div
    onClick={onClick}
    style={{
      padding: compact ? '8px 12px' : '12px 16px',
      cursor: 'pointer',
      background: active ? '#ede9fe' : 'transparent',
      borderLeft: active ? '3px solid #4f46e5' : '3px solid transparent',
      transition: 'background 0.15s',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Avatar size={compact ? 28 : 32} icon={<UserOutlined />} style={{ background: active ? '#4f46e5' : '#8c8c8c', flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: compact ? 12 : 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {conv.userFullName}
          </span>
          <Badge count={conv.unreadCount} size="small" style={{ background: '#4f46e5' }} />
        </div>
        {conv.lastMessage && (
          <div style={{
            fontSize: 11,
            color: '#8c8c8c',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            marginTop: 2,
          }}>
            {conv.lastMessage}
          </div>
        )}
      </div>
    </div>
  </div>
)

export default ChatPanel
