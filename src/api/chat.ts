import { apiFetch, apiFetchBlob } from './client'

export interface ChatMessageDto {
  id: number
  conversationId: number
  senderType: 'User' | 'Admin'
  senderId: number
  /** Empty when there is only a file */
  text: string
  file?: { name: string; size: number; isPicture: boolean } | null
  sentAt: string
  isRead: boolean
}

export interface ChatConversationListItem {
  id: number
  userId: number
  userFullName: string
  userEmail: string | null
  lastMessage: string | null
  lastMessageAt: string | null
  unreadCount: number
  isClosedByAdmin: boolean
}

export const getConversations = () =>
  apiFetch<ChatConversationListItem[]>('/api/v1/admin/chats')

// The server gives out this many messages at once
export const CHAT_PAGE = 200

export const getConversationMessages = (id: number, before?: number) =>
  apiFetch<ChatMessageDto[]>(`/api/v1/admin/chats/${id}/messages${before ? `?before=${before}` : ''}`)

export const sendChatFile = (conversationId: number, file: File, text: string) => {
  const body = new FormData()
  body.append('file', file)
  body.append('text', text)
  return apiFetch<ChatMessageDto>(`/api/v1/admin/chats/${conversationId}/files`, { method: 'POST', body })
}

export const getChatFile = (message: ChatMessageDto) =>
  apiFetchBlob(`/api/v1/admin/chats/${message.conversationId}/files/${message.id}`)
