export const ACTION_COLORS: Record<string, string> = {
  Create: 'green',
  Update: 'blue',
  Delete: 'red',
  Login: 'cyan',
  LoginFailed: 'orange',
}

export const ENTITY_ROUTE: Record<string, (id: number) => string> = {
  Order: (id) => `/orders/${id}`,
  Product: (id) => `/products/${id}`,
  User: (id) => `/users/${id}`,
  // Super Admin from the server settings has ID 0 and no page
  Admin: (id) => id ? `/admins/${id}` : '',
  Delivery: (id) => `/deliveries/${id}`,
  Role: (id) => `/settings/roles?openId=${id}`,
  Supplier: (id) => `/settings/suppliers?openId=${id}`,
  ProductCategory: (id) => `/settings/categories?openId=${id}`,
  ProductSubcategory: (id) => `/settings/categories?openSubcatId=${id}`,
  OrderStatus: (id) => `/settings/order-statuses?openId=${id}`,
  DeliveryMethod: (id) => `/settings/delivery/${id}`,
  StockProduct: (id) => `/warehouse?openId=${id}`,
  RibbonColor: (id) => `/settings/constructor/colors?openId=${id}`,
  RibbonMaterial: (id) => `/settings/constructor/materials?openId=${id}`,
  RibbonPrintColor: (id) => `/settings/constructor/print-colors?openId=${id}`,
  RibbonFont: (id) => `/settings/constructor/fonts?openId=${id}`,
  RibbonPrintType: (id) => `/settings/constructor/print-types?openId=${id}`,
  RibbonEmblem: (id) => `/settings/constructor/emblems?openId=${id}`,
  ConstructorIncompatibility: (id) => `/settings/constructor/rules?openId=${id}`,
  ConstructorForcedText: (id) => `/settings/constructor/rules?openForcedId=${id}`,
  Promotion: (id) => `/settings/promotions/${id}`,
  PromoCode: (id) => `/settings/promo-codes/${id}`,
  CorelFile: (id) => `/products/corel/${id}`,
  CorelTemplate: () => '/products/corel',
  // 0 is the monthly limit
  AdCampaign: (id) => id ? `/ads/${id}` : '/ads',
  UserTask: (id) => `/settings/tasks/${id}`,
}
