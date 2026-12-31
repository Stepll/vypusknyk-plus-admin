import { makeAutoObservable, runInAction } from 'mobx'
import * as signalR from '@microsoft/signalr'
import * as api from '../api/chat'
import type { ChatConversationListItem, ChatMessageDto } from '../api/chat'
import { authStore } from './AuthStore'
import { notificationsStore } from './NotificationsStore'

const HUB_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:5272'}/hubs/chat`
const MAX_RETRY_DELAY = 30_000

class ChatStore {
  conversations: ChatConversationListItem[] = []
  messages = new Map<number, ChatMessageDto[]>()
  // Conversations with older messages left on the server
  hasEarlier = new Set<number>()
  activeConversationId: number | null = null
  isWidgetOpen = false
  isConnected = false
  loading = false

  private connection: signalR.HubConnection | null = null
  // Mounted chat panels; messages count as read only while one is on screen
  private visiblePanels = 0

  constructor() {
    makeAutoObservable(this)
  }

  get unreadCount() {
    return this.conversations.reduce((sum, c) => sum + c.unreadCount, 0)
  }

  get activeMessages(): ChatMessageDto[] {
    return this.activeConversationId
      ? (this.messages.get(this.activeConversationId) ?? [])
      : []
  }

  get activeConversation(): ChatConversationListItem | null {
    return this.conversations.find(c => c.id === this.activeConversationId) ?? null
  }

  connect() {
    if (this.connection || !authStore.token) return

    const conn = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, { accessTokenFactory: () => authStore.token ?? '' })
      .build()

    conn.on('ReceiveMessage', (msg: ChatMessageDto) => {
      if (this.connection !== conn) return
      this.addMessages(msg.conversationId, [msg])
      if (msg.senderType === 'User' && msg.conversationId === this.activeConversationId && this.visiblePanels > 0) {
        void this.markRead(msg.conversationId)
      }
    })

    conn.on('ConversationUpdated', (conversation: ChatConversationListItem) => {
      if (this.connection !== conn) return
      runInAction(() => {
        this.conversations = [conversation, ...this.conversations.filter(c => c.id !== conversation.id)]
          .sort((a, b) => new Date(b.lastMessageAt ?? 0).getTime() - new Date(a.lastMessageAt ?? 0).getTime())
      })
    })

    conn.on('ReceiveAdminNotification', (notification) => {
      if (this.connection === conn) notificationsStore.handlePush(notification)
    })

    conn.onclose(() => {
      if (this.connection !== conn) return
      runInAction(() => { this.isConnected = false })
      void this.start(conn, true)
    })

    this.connection = conn
    void this.start(conn, false)
  }

  // Runs on the first connect and after every lost connection: the server forgets
  // the joined conversation, and messages may have been missed meanwhile
  private async start(conn: signalR.HubConnection, isReconnect: boolean) {
    for (let delay = 1000; this.connection === conn; delay = Math.min(delay * 2, MAX_RETRY_DELAY)) {
      try {
        if (conn.state === signalR.HubConnectionState.Disconnected) await conn.start()
        if (this.connection !== conn) return
        runInAction(() => { this.isConnected = conn.state === signalR.HubConnectionState.Connected })

        if (isReconnect) void notificationsStore.load()
        // Everyone connects for notifications; only the chat role may read conversations
        if (authStore.canOpen('chats')) {
          await this.loadConversations()
          if (this.activeConversationId) await this.loadConversation(this.activeConversationId)
        }
        return
      } catch {
        if (!authStore.token) return
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }

  disconnect() {
    const conn = this.connection
    this.connection = null
    this.isConnected = false
    this.conversations = []
    this.messages.clear()
    this.hasEarlier.clear()
    this.activeConversationId = null
    conn?.stop().catch(() => {})
  }

  private async loadConversations() {
    this.loading = true
    try {
      const data = await api.getConversations()
      runInAction(() => { this.conversations = data })
    } finally {
      runInAction(() => { this.loading = false })
    }
  }

  async openConversation(id: number) {
    this.activeConversationId = id
    // While offline this happens after the reconnect
    if (this.isConnected) await this.loadConversation(id)
  }

  /** Back to the list on a phone */
  closeConversation() {
    this.activeConversationId = null
  }

  // Always reloads: a conversation opened earlier may have missed messages
  private async loadConversation(id: number) {
    await this.connection?.invoke('JoinConversation', id)
    const latest = await api.getConversationMessages(id)
    runInAction(() => {
      const first = this.messages.get(id)?.[0]?.id
      // More than a page came while offline: start over, otherwise there would be a hole in the middle
      if (first && latest.length === api.CHAT_PAGE && !this.messages.get(id)?.some(m => m.id >= latest[0].id)) this.messages.delete(id)
      if (!this.messages.has(id) && latest.length === api.CHAT_PAGE) this.hasEarlier.add(id)
    })
    this.addMessages(id, latest)
    if (this.visiblePanels > 0) await this.markRead(id)
  }

  async loadEarlier() {
    const id = this.activeConversationId
    const first = this.activeMessages[0]
    if (!id || !first) return
    const page = await api.getConversationMessages(id, first.id)
    runInAction(() => { if (page.length < api.CHAT_PAGE) this.hasEarlier.delete(id) })
    this.addMessages(id, page)
  }

  async sendMessage(text: string) {
    if (!this.connection || !this.activeConversationId || !this.isConnected) {
      throw new Error("Немає зв'язку з чатом")
    }
    await this.connection.invoke('SendMessage', this.activeConversationId, text)
  }

  /** With the text of the message, if there is any. The message itself comes back through the hub too */
  async sendFile(conversationId: number, file: File, text: string) {
    const sent = await api.sendChatFile(conversationId, file, text)
    this.addMessages(conversationId, [sent])
  }

  setWidgetOpen(open: boolean) {
    this.isWidgetOpen = open
  }

  panelShown() {
    this.visiblePanels++
    if (this.activeConversationId && this.isConnected) void this.markRead(this.activeConversationId)
  }

  panelHidden() {
    this.visiblePanels--
  }

  private addMessages(conversationId: number, incoming: ChatMessageDto[]) {
    const byId = new Map((this.messages.get(conversationId) ?? []).map(m => [m.id, m]))
    incoming.forEach(m => byId.set(m.id, m))
    this.messages.set(conversationId, [...byId.values()].sort((a, b) => a.id - b.id))
  }

  // The server answers with ConversationUpdated, which resets the counter
  private async markRead(id: number) {
    try {
      await this.connection?.invoke('MarkRead', id)
    } catch {
      // Stays unread and is marked after the next reconnect
    }
  }
}

export const chatStore = new ChatStore()
