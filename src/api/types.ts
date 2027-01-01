import type { Waybill } from './waybills'

export interface PagedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ClassGroup {
  className: string
  names: string
}

export interface NamesData {
  school: string
  groups: ClassGroup[]
}

export interface RibbonCustomization {
  mainText: string
  school: string
  comment: string
  printType: string
  color: string
  material: string
  textColor: string
  extraTextColor: string
  font: string
  emblemKey: number
  designName: string
}

export interface BadgeCustomization {
  sizeLabel: string
  topText: string
  bottomText: string
  photoUrl: string | null
  textColorHex: string
  fontSize: number
  fontSlug: string
  comment: string
  designName: string
  namesTextPosition: string
  names: string[]
}

export interface CertificateCustomization {
  templateName: string
  paperTypeName: string
  orientation: string
  title: string
  bodyText: string
  organization: string
  year: string
  signerName: string
  signerTitle: string
  signer2Name: string
  signer2Title: string
  additionalText: string
  fontFamily: string
  comment: string
  designName: string
  names: string[]
}

/** Weight and size by the products. null while some product of the order has none */
export interface Parcel {
  /** Kilograms */
  weight?: number | null
  /** Centimetres */
  length?: number | null
  width?: number | null
  height?: number | null
  /** Names of the items without a weight or a size */
  noWeight: string[]
  noSize: string[]
}

export interface AdminOrderItem {
  id: number
  name: string
  /** null for what a buyer made in the constructor */
  productId?: number | null
  sku?: string | null
  quantity: number
  price: number
  namesData: NamesData | null
  ribbonCustomization: RibbonCustomization | null
  badgeCustomization?: BadgeCustomization | null
  certificateCustomization?: CertificateCustomization | null
  /** Whether a CorelDRAW file can be made: false for a ribbon whose product has no template, nothing for other goods */
  hasCorel?: boolean | null
}

export interface OrderPayment {
  id: number
  amount: number
  /** YYYY-MM-DD */
  paidOn: string
  note?: string
  adminName: string
}

/** Where the order came from. «agent» is an AI assistant */
export type OrderSource = 'site' | 'agent' | 'bot' | 'admin'

export interface AdminOrder {
  id: number
  orderNumber: string
  createdAt: string
  status: string
  source: OrderSource
  /** What brought the buyer to the site, see VISIT_CHANNELS */
  channel?: string
  /** The buyer clicked a Google ad within 30 days before the order */
  fromAd: boolean
  /** Made by an assistant and not confirmed by a person yet */
  isDraft: boolean
  total: number
  freeDelivery: boolean
  isAnonymous: boolean
  userId: number | null
  email: string | null
  comment: string | null
  payment: string
  paymentMethodName: string
  recipient: { fullName: string; phone: string }
  delivery: { method: string; methodName: string; city: string | null; warehouse: string | null; postalCode: string | null; cityRef: string | null; warehouseRef: string | null }
  waybill: Waybill | null
  /** Only in the details of an order */
  parcel?: Parcel | null
  /** Typed in by hand for Ukrposhta */
  trackingNumber?: string | null
  /** What must be paid before production; 0 for cash on delivery */
  requiredPrepayment: number
  paidAmount: number
  payments: OrderPayment[]
  customerEmails: { kind: string; sentAt: string }[]
  items: AdminOrderItem[]
  promotionDiscount: number
  promotionName: string | null
  promotionDiscountType: 'Percentage' | 'FixedAmount' | null
  promotionDiscountValue: number | null
  promoCodeDiscount: number
  promoCodeDisplayName: string | null
  promoCodeDiscountType: 'Percentage' | 'FixedAmount' | null
  promoCodeDiscountValue: number | null
}

export interface OrderBoardCard {
  id: number
  orderNumber: string
  createdAt: string
  customerName: string
  city?: string
  deliveryMethodName: string
  total: number
  requiredPrepayment: number
  paidAmount: number
  comment?: string
  hasEmail: boolean
  /** There is a waybill or a parcel number */
  hasParcel: boolean
  /** The buyer comes for the order, there will be no parcel */
  pickup: boolean
  items: { name: string; quantity: number }[]
}

export interface OrderBoardColumn {
  id: number
  name: string
  color: string
  isFinal: boolean
  orders: OrderBoardCard[]
}

export interface ProductCategoryResponse {
  id: number
  name: string
  order: number
  subcategories: ProductSubcategoryResponse[]
}

export interface ProductSubcategoryResponse {
  id: number
  categoryId: number
  name: string
  order: number
}

export interface SaveProductCategoryRequest {
  name: string
  order: number
}

export interface SaveProductSubcategoryRequest {
  name: string
  order: number
}

export interface DeliveryCheckoutField {
  key: string
  label: string
  type: 'input' | 'select'
  required: boolean
  isEnabled: boolean
  optionsJson: string
}

export interface DeliveryMethodResponse {
  id: number
  name: string
  slug: string
  isEnabled: boolean
  settings: string
  hasApiKey: boolean
  checkoutFields: DeliveryCheckoutField[]
}

export interface UpdateDeliveryMethodRequest {
  isEnabled: boolean
  settings: string
  /** Omit to keep the stored key */
  apiKey?: string
  checkoutFields: DeliveryCheckoutField[]
}

export interface PaymentMethodResponse {
  id: number
  name: string
  slug: string
  isEnabled: boolean
}

export interface UpdatePaymentMethodRequest {
  isEnabled: boolean
}

export interface OrderStatusResponse {
  id: number
  name: string
  color: string
  sortOrder: number
  isFinal: boolean
  isActive: boolean
  /** The built-in status of unconfirmed orders, it cannot be chosen by hand */
  isDraft: boolean
}

export interface SaveOrderStatusRequest {
  name: string
  color: string
  sortOrder: number
  isFinal: boolean
  isActive: boolean
}

/** «out_of_stock» keeps the page of the product, but it can't be ordered */
export type ProductAvailability = 'in_stock' | 'made_to_order' | 'out_of_stock'

/** One piece of a product, packed */
export interface ProductPackage {
  weightGrams?: number | null
  lengthCm?: number | null
  widthCm?: number | null
  heightCm?: number | null
}

/** A separate product that a buyer can switch to on the page of another one */
export interface ProductVariant {
  id: number
  name: string
  imageUrl?: string | null
  availability: ProductAvailability
  isDeleted: boolean
  isRemoved: boolean
  /** Only the characteristics that differ inside the group */
  values: Record<string, string>
}

export interface AdminProduct {
  id: number
  name: string
  description: string
  price: number
  categoryId: number
  categoryName: string
  subcategoryId: number | null
  subcategoryName: string | null
  imageUrl: string | null
  sku: string | null
  availability: ProductAvailability
  variantGroup: string | null
  isDeleted: boolean
  isRemoved: boolean
}

export interface ProductNeighbors {
  previousId: number | null
  nextId: number | null
}

export interface ProductImageItem {
  id: number
  imageUrl: string
  isPreview: boolean
}

/** A part of a photo. All numbers are shares of the photo, from 0 to 1 */
export interface PreviewCrop {
  x: number
  y: number
  width: number
  height: number
}

export interface ProductPreviewRequest {
  /** A card for the whole row of the catalogue instead of a usual tile */
  wide: boolean
  crop: PreviewCrop | null
}

export interface ProductAttribute {
  name: string
  value: string
}

/** A characteristic offered for a category */
export interface AttributeTemplate {
  name: string
  options: string[]
  hint?: string
}

export interface ProductAttributeSet {
  categoryId: number
  attributes: AttributeTemplate[]
}

export interface AdminProductDetail {
  id: number
  name: string
  description: string
  price: number
  minOrder: number
  categoryId: number
  categoryName: string
  subcategoryId: number | null
  subcategoryName: string | null
  color: string | null
  tags: string[]
  attributes: ProductAttribute[]
  popular: boolean
  isNew: boolean
  imageUrl: string | null
  previewWide: boolean
  previewCrop: PreviewCrop | null
  sku: string | null
  availability: ProductAvailability
  variantGroup: string | null
  /** All products of the group with this one, empty without a group */
  variants: ProductVariant[]
  package: ProductPackage
  corelTemplateId?: number | null
  corelNamedTemplateId?: number | null
  isDeleted: boolean
  isRemoved: boolean
  createdAt: string
  updatedAt: string
  images: ProductImageItem[]
}

export interface SaveProductRequest {
  name: string
  description: string
  price: number
  minOrder: number
  categoryId: number
  subcategoryId: number | null
  color: string | null
  tags: string[]
  /** Without it the saved characteristics stay as they are */
  attributes?: ProductAttribute[]
  popular: boolean
  isNew: boolean
  isDeleted: boolean
  isRemoved: boolean
  sku: string
  availability: ProductAvailability
  package: ProductPackage
}

export interface AdminUser {
  id: number
  isGuest: boolean
  email: string | null
  isEmailVerified: boolean
  fullName: string
  isNameVerified: boolean
  phone: string | null
  isPhoneVerified: boolean
  createdAt: string
  ordersCount: number
  hasGoogleId: boolean
}

export interface AdminUserOrderSummary {
  id: number
  orderNumber: string
  status: string
  total: number
  itemsCount: number
  createdAt: string
}

export interface AdminUserSavedDesign {
  id: number
  designName: string
  savedAt: string
}

export interface AdminSavedDesignItem {
  id: number
  designName: string
  savedAt: string
  userId: number
  userFullName: string
  userEmail: string
  state: RibbonState
}

export interface RibbonClassGroup {
  className: string
  names: string
}

export interface RibbonState {
  mainText: string
  school: string
  comment: string
  printType: string
  color: string
  material: string
  textColor: string
  extraTextColor: string
  font: string
  emblemKey: number
  classes: RibbonClassGroup[]
}

export interface AdminSavedDesignDetail extends AdminSavedDesignItem {
  state: RibbonState
}

export interface BadgeDesignState {
  sizeId: number
  topText: string
  bottomText: string
  photoUrl: string | null
  photoTransform: { scale: number; x: number; y: number; rotation: number }
  textColorId: number
  fontSize: number
  fontSlug: string
  comment: string
}

export interface AdminSavedBadgeDesignItem {
  id: number
  designName: string
  savedAt: string
  userId: number
  userFullName: string
  userEmail: string | null
  state: BadgeDesignState
}

export interface AdminUserSavedBadgeDesign {
  id: number
  designName: string
  savedAt: string
  state: BadgeDesignState
}

export interface RoleInfo {
  id: number
  name: string
  color: string
  isSuperAdmin: boolean
  pages: string[]
}

export interface RoleResponse {
  id: number
  name: string
  color: string
  pages: string[]
  isSuperAdmin: boolean
  createdAt: string
}

export interface CreateRoleRequest {
  name: string
  color: string
  pages: string[]
}

export interface UpdateRoleRequest {
  name: string
  color: string
  pages: string[]
}

export interface AdminAdminItem {
  id: number
  email: string
  fullName: string
  createdAt: string
  lastLoginAt: string | null
  isDeleted: boolean
  /** Only a super admin gets it */
  twoFactorEnabled?: boolean | null
  role?: RoleInfo
}

export interface AdminAdminDetail {
  id: number
  email: string
  fullName: string
  createdAt: string
  lastLoginAt: string | null
  isDeleted: boolean
  role?: RoleInfo
}

export interface CreateAdminRequest {
  email: string
  fullName: string
  password: string
  roleId?: number | null
}

export interface AdminUserDetail {
  id: number
  isGuest: boolean
  email: string | null
  isEmailVerified: boolean
  fullName: string
  isNameVerified: boolean
  phone: string | null
  isPhoneVerified: boolean
  createdAt: string
  orders: AdminUserOrderSummary[]
  savedDesigns: AdminUserSavedDesign[]
  hasGoogleId: boolean
}

// Warehouse / Stock types
export type StockMaterial = 'Atlas' | 'Satin' | 'Silk'
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export interface StockCategoryResponse {
  id: number
  name: string
  order: number
}

export interface StockSubcategoryResponse {
  id: number
  categoryId: number
  name: string
  order: number
}

export interface StockProductSummary {
  id: number
  subcategoryId: number
  subcategoryName: string
  categoryId: number
  categoryName: string
  name: string
  hasColor: boolean
  hasMaterial: boolean
  totalStock: number
  variantCount: number
  status: StockStatus
}

export interface StockVariantResponse {
  id: number
  material: StockMaterial
  color: string
  currentStock: number
}

export interface StockTransactionResponse {
  id: number
  variantId: number
  deliveryItemId: number | null
  deliveryId: number | null
  orderId: number | null
  orderNumber: string | null
  orderCreatedAt: string | null
  material: StockMaterial
  color: string
  type: 'income' | 'outcome'
  quantity: number
  date: string
  note: string
  createdAt: string
}

export interface StockProductDetail {
  id: number
  subcategoryId: number
  subcategoryName: string
  categoryId: number
  categoryName: string
  name: string
  hasColor: boolean
  hasMaterial: boolean
  variants: StockVariantResponse[]
  transactions: StockTransactionResponse[]
}

export interface WarehouseStats {
  totalStock: number
  outOfStockCount: number
  lowStockCount: number
  categoryCount: number
  productCount: number
}

export interface CreateStockTransactionRequest {
  productId: number
  material: StockMaterial
  color: string
  type: 'income' | 'outcome'
  quantity: number
  date: string
  note: string
  orderId?: number | null
}

export interface CreateStockProductRequest {
  subcategoryId: number
  name: string
  description?: string
  hasColor: boolean
  hasMaterial: boolean
}

// ─── Delivery / Supplier types ────────────────────────────────────────────────

export interface SupplierResponse {
  id: number
  name: string
  contactPerson: string | null
  phone: string | null
  email: string | null
  taxId: string | null
  address: string | null
  notes: string | null
}

export interface SaveSupplierRequest {
  name: string
  contactPerson: string | null
  phone: string | null
  email: string | null
  taxId: string | null
  address: string | null
  notes: string | null
}

export type DeliveryStatus = 'pending' | 'partial' | 'received'

export interface DeliverySummary {
  id: number
  number: string
  supplierId: number | null
  supplierName: string | null
  expectedDate: string
  status: DeliveryStatus
  note: string | null
  itemCount: number
  totalExpectedQty: number
  totalReceivedQty: number
  createdAt: string
}

export interface ReceiveTransactionInfo {
  id: number
  quantity: number
  date: string
  note: string
  createdAt: string
}

export interface DeliveryItemResponse {
  id: number
  deliveryId: number
  productId: number
  productName: string
  subcategoryName: string
  categoryName: string
  hasColor: boolean
  hasMaterial: boolean
  material: string
  color: string
  expectedQty: number
  receivedQty: number
  receivedAt: string | null
  receiveHistory: ReceiveTransactionInfo[]
}

export interface DeliveryDetail {
  id: number
  number: string
  supplierId: number | null
  supplierName: string | null
  expectedDate: string
  status: DeliveryStatus
  note: string | null
  createdAt: string
  items: DeliveryItemResponse[]
}

export interface CreateDeliveryItemRequest {
  productId: number
  material: string
  color: string
  expectedQty: number
}

export interface CreateDeliveryRequest {
  supplierId: number | null
  expectedDate: string
  note: string | null
  items: CreateDeliveryItemRequest[]
}

export interface ReceiveDeliveryItemRequest {
  quantity: number
  date: string
  note: string | null
}


// ─── Dashboard chart + distributions ─────────────────────────────────────────

export type DashboardChartPeriod = 'month' | 'year'

export interface DashboardChartPoint2 {
  date: string
  orders: number
  revenue: number
}

export interface DashboardChartResponse {
  points: DashboardChartPoint2[]
}

export interface DashboardDistributionItem {
  key: string
  count: number
}

export interface DashboardDistributionsResponse {
  deliveryMethods: DashboardDistributionItem[]
  materials: DashboardDistributionItem[]
  colors: DashboardDistributionItem[]
}

// ─── Dashboard stats (block 1) ────────────────────────────────────────────────

export type DashboardPeriod = 'day' | 'week' | 'month' | 'year'

export interface DashboardStatMetric {
  current: number
  previous: number
  changePercent: number
  sparkline: number[]
}

export interface DashboardStatsResponse {
  revenue: DashboardStatMetric
  ordersCount: DashboardStatMetric
  avgCheck: DashboardStatMetric
}

// ─── Dashboard types ──────────────────────────────────────────────────────────

export interface DashboardRevenueBlock {
  currentMonth: number
  previousMonth: number
  changePercent: number
  avgProductionDays: number
}

export interface DashboardStatusCount {
  statusId: number
  statusName: string
  statusColor: string
  sortOrder: number
  isFinal: boolean
  count: number
}

export interface DashboardOrdersBlock {
  statusCounts: DashboardStatusCount[]
  newThisWeek: number
  stuck: number
}

export interface DashboardRecentOrder {
  id: number
  orderNumber: string
  clientName: string | null
  total: number
  statusName: string
  statusColor: string
  createdAt: string
}

export interface DashboardChartPoint {
  date: string
  orders: number
  visits: number
}

export interface DashboardAwaitingDelivery {
  id: number
  number: string
  supplierName: string | null
  status: string
  totalExpected: number
  totalReceived: number
}

export interface DashboardUpcomingDelivery {
  id: number
  number: string
  supplierName: string | null
  expectedDate: string
}

export interface DashboardDeliveriesBlock {
  awaiting: DashboardAwaitingDelivery[]
  upcoming: DashboardUpcomingDelivery[]
}

export interface DashboardTopItem {
  key: string
  count: number
}

export interface DashboardDesignsBlock {
  savedThisWeek: number
  topColors: DashboardTopItem[]
  topEmblems: DashboardTopItem[]
  topFonts: DashboardTopItem[]
}

export interface DashboardTopProduct {
  name: string
  quantity: number
}

export interface DashboardTopCategoryBlock {
  category: string
  totalSold: number
  products: DashboardTopProduct[]
}

export interface DashboardResponse {
  revenue: DashboardRevenueBlock
  orders: DashboardOrdersBlock
  chart: DashboardChartPoint[]
  deliveries: DashboardDeliveriesBlock
  designs: DashboardDesignsBlock
  topProducts: DashboardTopCategoryBlock[]
  recentOrders: DashboardRecentOrder[]
}

export type DesignsPeriod = 'week' | 'month' | 'year'
export type DashboardTopPeriod = 'week' | 'month' | 'all'
export type DashboardTopMetric = 'orders' | 'quantity'

export interface DashboardTopItemEntry {
  name: string
  value: number
}

export interface DashboardTopItemsResponse {
  activeCount: number
  items: DashboardTopItemEntry[]
}

export interface DashboardLowStockItem {
  name: string
  material: string
  color: string
  stock: number
}

export interface DashboardLowStockResponse {
  items: DashboardLowStockItem[]
}

export interface SalesProductEntry {
  name: string
  quantity: number
}

export interface SalesSubcategoryEntry {
  id: number
  categoryId: number
  name: string
  totalSold: number
  topProducts: SalesProductEntry[]
}

export interface SalesCategoryEntry {
  id: number
  name: string
  totalSold: number
  topProducts: SalesProductEntry[]
  subcategories: SalesSubcategoryEntry[]
}

export interface SalesByCategoryResponse {
  categories: SalesCategoryEntry[]
}

export interface InfoPageResponse {
  id: number
  slug: string
  title: string
  content: string
  order: number
  updatedAt: string
}

export interface UpdateInfoPageRequest {
  title: string
  content: string
}

export interface RibbonColorResponse {
  id: number
  name: string
  slug: string
  hex: string
  secondaryHex: string | null
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface RibbonFontResponse {
  id: number
  name: string
  slug: string
  fontFamily: string
  importUrl: string | null
  isActive: boolean
  sortOrder: number
}

export interface SaveRibbonFontRequest {
  name: string
  slug: string
  fontFamily: string
  importUrl: string | null
  isActive: boolean
  sortOrder: number
}

export interface RibbonPrintColorResponse {
  id: number
  name: string
  slug: string
  hex: string
  priceModifier: number
  isForMainText: boolean
  isForExtraText: boolean
  isActive: boolean
  sortOrder: number
}

export interface SaveRibbonPrintColorRequest {
  name: string
  slug: string
  hex: string
  priceModifier: number
  isForMainText: boolean
  isForExtraText: boolean
  isActive: boolean
  sortOrder: number
}

export interface RibbonMaterialResponse {
  id: number
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveRibbonMaterialRequest {
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface BadgeTextColorResponse {
  id: number
  name: string
  hex: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveBadgeTextColorRequest {
  name: string
  hex: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface BadgeFontResponse {
  id: number
  name: string
  slug: string
  fontFamily: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveBadgeFontRequest {
  name: string
  slug: string
  fontFamily: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface BadgeTextSizeResponse {
  id: number
  label: string
  value: number
  isActive: boolean
  sortOrder: number
}

export interface SaveBadgeTextSizeRequest {
  label: string
  value: number
  isActive: boolean
  sortOrder: number
}

export interface BadgeImageResponse {
  id: number
  name: string
  imageUrl: string | null
  isActive: boolean
  sortOrder: number
}

export interface SaveBadgeImageRequest {
  name: string
  isActive: boolean
  sortOrder: number
}

export interface BadgeSizeResponse {
  id: number
  name: string
  diameter: number
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveBadgeSizeRequest {
  name: string
  diameter: number
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface RibbonEmblemResponse {
  id: number
  name: string
  slug: string
  svgUrlLeft: string | null
  svgUrlRight: string | null
  isActive: boolean
  /** Number of the emblem in orders and designs, never changes */
  sortOrder: number
  /** Place in the list of the constructor */
  position: number
}

export interface SaveRibbonEmblemRequest {
  name: string
  slug: string
  isActive: boolean
  /** Without it a new emblem goes to the end */
  position?: number | null
}

export interface RibbonPrintTypeResponse {
  id: number
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveRibbonPrintTypeRequest {
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveRibbonColorRequest {
  name: string
  slug: string
  hex: string
  secondaryHex: string | null
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface ConstructorIncompatibilityResponse {
  id: number
  typeA: string
  slugA: string
  typeB: string
  isWarning: boolean
  message: string | null
  slugsB: string[]
}

export interface SaveConstructorIncompatibilityRequest {
  typeA: string
  slugA: string
  typeB: string
  isWarning: boolean
  message: string | null
  slugsB: string[]
}

export interface ConstructorForcedTextResponse {
  id: number
  triggerType: string
  triggerSlug: string
  targetField: string
  message: string | null
  values: string[]
}

export interface SaveConstructorForcedTextRequest {
  triggerType: string
  triggerSlug: string
  targetField: string
  message: string | null
  values: string[]
}

export interface ConstructorRulesResponse {
  incompatibilities: ConstructorIncompatibilityResponse[]
  forcedTexts: ConstructorForcedTextResponse[]
}

export interface CertificateZoneRect { x: number; y: number; width: number; height: number }

export type CertificateZoneKey =
  | 'title' | 'name' | 'bodyText' | 'organization' | 'year'
  | 'signerName' | 'signerTitle'
  | 'signer2Name' | 'signer2Title'
  | 'additionalText'

export type CertificateOrientationLayout = Record<CertificateZoneKey, CertificateZoneRect>

export interface CertificateLayoutConfig {
  portrait: CertificateOrientationLayout
  landscape: CertificateOrientationLayout
}

export interface CertificateTemplateResponse {
  id: number
  name: string
  slug: string
  imageUrl: string | null
  priceModifier: number
  isActive: boolean
  sortOrder: number
  nativeOrientation: 'portrait' | 'landscape'
  hasSecondSigner: boolean
  hasAdditionalText: boolean
  layoutJson: string | null
}

export interface SaveCertificateTemplateRequest {
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveCertificateTemplateLayoutRequest {
  nativeOrientation: 'portrait' | 'landscape'
  hasSecondSigner: boolean
  hasAdditionalText: boolean
  layoutJson: string | null
}

export interface CertificatePaperTypeResponse {
  id: number
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveCertificatePaperTypeRequest {
  name: string
  slug: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface CertificateFontResponse {
  id: number
  name: string
  slug: string
  fontFamily: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface SaveCertificateFontRequest {
  name: string
  slug: string
  fontFamily: string
  priceModifier: number
  isActive: boolean
  sortOrder: number
}

export interface CertificateDesignState {
  templateId: number
  paperTypeId: number
  orientation: 'landscape' | 'portrait'
  title: string
  bodyText: string
  organization: string
  year: string
  signerName: string
  signerTitle: string
  signer2Name: string
  signer2Title: string
  additionalText: string
  fontId: number
  comment: string
}

export interface AdminCertificateDesignItem {
  id: number
  designName: string
  savedAt: string
  userId: number
  userFullName: string
  userEmail: string | null
  state: CertificateDesignState
}
