/** Google may spend twice the daily budget on a good day, but in a month no more than this many budgets. The same number is in AdsService */
export const DAYS_IN_MONTH = 30.4
export const SHOP_URL = 'https://vypusk.com.ua/'
export const BILLING_URL = 'https://ads.google.com/aw/billing/summary'

export const money = (n: number) => `${n.toLocaleString('uk-UA', { maximumFractionDigits: 2 })} грн`

export const AD_STATUSES: Record<string, { label: string; color: string }> = {
  ELIGIBLE: { label: 'Показується', color: 'green' },
  LEARNING: { label: 'Показується, Google навчається', color: 'green' },
  LIMITED: { label: 'Показується обмежено', color: 'gold' },
  PENDING: { label: 'Перевіряється', color: 'blue' },
  MISCONFIGURED: { label: 'Помилка в налаштуваннях', color: 'red' },
  NOT_ELIGIBLE: { label: 'Не показується', color: 'red' },
  PAUSED: { label: 'Зупинена', color: 'default' },
  ENDED: { label: 'Завершена', color: 'default' },
}

/** Only those a person can do something about */
export const AD_REASONS: Record<string, string> = {
  BUDGET_CONSTRAINED: 'бюджету вистачає не на всі покази',
  BIDDING_STRATEGY_CONSTRAINED: 'низька ціна за натискання',
  SEARCH_VOLUME_LIMITED: 'ці слова рідко шукають',
  AD_GROUP_ADS_PAUSED: 'оголошення зупинено',
  NO_KEYWORDS: 'немає ключових слів',
  KEYWORDS_PAUSED: 'ключові слова зупинено',
  HAS_ADS_DISAPPROVED: 'Google відхилив оголошення',
  MOST_ADS_UNDER_REVIEW: 'Google перевіряє оголошення',
  HAS_ADS_LIMITED_BY_POLICY: 'оголошення обмежено правилами Google',
}

export const AD_APPROVALS: Record<string, { label: string; type: 'success' | 'warning' | 'error' }> = {
  APPROVED: { label: 'Google схвалив оголошення', type: 'success' },
  APPROVED_LIMITED: { label: 'Google схвалив оголошення з обмеженнями', type: 'warning' },
  AREA_OF_INTEREST_ONLY: { label: 'Google схвалив оголошення з обмеженнями', type: 'warning' },
  DISAPPROVED: { label: 'Google відхилив оголошення. Причину видно в Google Ads, після зміни тексту його перевірять знову', type: 'error' },
}

/** Google's ids of the regions. Crimea, Donetsk and Luhansk oblasts are not in its list */
export const AD_REGIONS: { value: number; label: string }[] = [
  [21118, 'Київ'], [21109, 'Вінницька'], [21110, 'Волинська'], [21112, 'Дніпропетровська'], [21114, 'Житомирська'], [21115, 'Закарпатська'],
  [21116, 'Запорізька'], [21117, 'Івано-Франківська'], [21580, 'Київська'], [21119, 'Кіровоградська'], [21121, 'Львівська'], [21581, 'Миколаївська'],
  [21122, 'Одеська'], [21123, 'Полтавська'], [21582, 'Рівненська'], [21124, 'Сумська'], [21292, 'Тернопільська'], [21125, 'Харківська'],
  [21126, 'Херсонська'], [21127, 'Хмельницька'], [21128, 'Черкаська'], [21130, 'Чернівецька'], [21129, 'Чернігівська'],
].map(([value, label]) => ({ value: value as number, label: label as string }))
