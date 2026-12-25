import type { CertificateZoneKey } from '../api/types'

export const ZONE_LABELS: Record<CertificateZoneKey, string> = {
  title:          'Заголовок',
  name:           "Ім'я",
  bodyText:       'Текст нагороди',
  organization:   'Від кого',
  year:           'Рік',
  signerName:     'Підписант (ім\'я)',
  signerTitle:    'Підписант (посада)',
  signer2Name:    '2-й підписант (ім\'я)',
  signer2Title:   '2-й підписант (посада)',
  additionalText: 'Додатковий текст',
}
