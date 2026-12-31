import { apiFetch } from './client'
import type { OrderSource } from './types'

/** Same names as in VisitChannel on the server */
export const VISIT_CHANNELS: Record<string, string> = {
  direct: 'Напряму або невідомо',
  google: 'Google (пошук)',
  google_ads: 'Реклама Google',
  bing: 'Bing',
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  perplexity: 'Perplexity',
  gemini: 'Gemini',
  copilot: 'Copilot',
  facebook: 'Facebook',
  instagram: 'Instagram',
  telegram: 'Telegram',
  viber: 'Viber',
  tiktok: 'TikTok',
  other: 'Інші сайти',
}

export const AI_CHANNELS = ['chatgpt', 'claude', 'perplexity', 'gemini', 'copilot']

export interface MetricsChannel {
  channel: string
  visits: number
  orders: number
  paid: number
  total: number
}

export interface MetricsTool {
  tool: string
  isAdmin: boolean
  done: number
  refused: number
}

export interface MetricsResponse {
  from: string
  to: string
  /** The first day of the counters: visits and tools before it are unknown */
  countingSince?: string
  sources: { source: OrderSource; orders: number; paid: number; total: number }[]
  channels: MetricsChannel[]
  drafts: { created: number; confirmed: number; paid: number }
  tools: MetricsTool[]
  names: { lists: number; listsWithProblems: number; problems: number }
}

/** Both days included, YYYY-MM-DD in Kyiv */
export function getMetrics(from: string, to: string): Promise<MetricsResponse> {
  return apiFetch(`/api/v1/admin/dashboard/metrics?from=${from}&to=${to}`)
}
