import { apiFetch } from './client'

export interface AdsResults {
  cost: number
  clicks: number
  impressions: number
}

export interface AdCampaign {
  id: number
  name: string
  isEnabled: boolean
  /** As Google names them, see constants/ads.ts */
  primaryStatus: string
  reasons: string[]
  dailyBudget: number
  /** One budget for several campaigns, changed only in Google Ads */
  sharedBudget: boolean
  results: AdsResults
}

export interface SaveAdCampaign {
  name: string
  dailyBudget: number
  maxCpc: number
  url: string
  /** A phrase; in [brackets] only this exact search */
  keywords: string[]
  negativeKeywords: string[]
  headlines: string[]
  descriptions: string[]
  /** Empty: all Ukraine */
  regions: number[]
}

export interface AdCampaignDetail extends AdCampaign, SaveAdCampaign {
  /** False: set up in Google Ads in a way this panel cannot show, only the budget and the state are changed here */
  isEditable: boolean
  approval?: string
}

export interface AdsOverview {
  /** Hryvnias a month without VAT */
  monthlyLimit: number
  /** The most the running campaigns can spend in a month */
  planned: number
  spentThisMonth: number
  results: AdsResults
  orders: number
  paidOrders: number
  ordersTotal: number
  campaigns: AdCampaign[]
}

const BASE = '/api/v1/admin/ads'
const send = <T = void>(path: string, method: string, body?: unknown) =>
  apiFetch<T>(BASE + path, { method, body: body === undefined ? undefined : JSON.stringify(body) })

/** Both days included, YYYY-MM-DD in Kyiv */
export const getAds = (from: string, to: string) => apiFetch<AdsOverview>(`${BASE}?from=${from}&to=${to}`)
export const getAdCampaign = (id: number) => apiFetch<AdCampaignDetail>(`${BASE}/${id}`)
/** A new campaign is paused */
export const createAdCampaign = (data: SaveAdCampaign) => send<{ id: number }>('', 'POST', data)
export const updateAdCampaign = (id: number, data: SaveAdCampaign) => send(`/${id}`, 'PUT', data)
export const setAdBudget = (id: number, dailyBudget: number) => send(`/${id}/budget`, 'PATCH', { dailyBudget })
export const setAdState = (id: number, isEnabled: boolean) => send(`/${id}/state`, 'PATCH', { isEnabled })
export const removeAdCampaign = (id: number) => send(`/${id}`, 'DELETE')
export const setAdsLimit = (monthlyLimit: number) => send('/limit', 'PUT', { monthlyLimit })
