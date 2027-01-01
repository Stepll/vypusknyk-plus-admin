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
  /** The way to an order, in its order: product, cart, checkout, order */
  steps: { step: string; visits: number }[]
  /** The first day of the steps */
  stepsSince?: string
  drafts: { created: number; confirmed: number; paid: number }
  tools: MetricsTool[]
  names: { lists: number; listsWithProblems: number; problems: number }
}

export interface GoogleSearchRow {
  /** The search or the address of the page */
  text: string
  /** Name of the product when it is a product page */
  product?: string
  clicks: number
  impressions: number
  /** Average place in the results, 1 is the top */
  position: number
}

export interface GoogleSearchResponse {
  total: GoogleSearchRow
  queries: GoogleSearchRow[]
  pages: GoogleSearchRow[]
}

export const getGoogleSearch = (from: string, to: string) =>
  apiFetch<GoogleSearchResponse>(`/api/v1/admin/dashboard/search?from=${from}&to=${to}`)

/** Both days included, YYYY-MM-DD in Kyiv */
export function getMetrics(from: string, to: string): Promise<MetricsResponse> {
  return apiFetch(`/api/v1/admin/dashboard/metrics?from=${from}&to=${to}`)
}
