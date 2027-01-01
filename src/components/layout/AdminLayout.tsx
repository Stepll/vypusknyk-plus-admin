import { useState, useEffect } from 'react'
import { Layout, Menu, Button, Avatar, Drawer, Tag, Result } from 'antd'
import {
  DashboardOutlined, ShoppingCartOutlined, AppstoreOutlined, TeamOutlined,
  LogoutOutlined, HeartOutlined, CrownOutlined, InboxOutlined, HistoryOutlined,
  SettingOutlined, BgColorsOutlined, TagsOutlined, CarOutlined, MessageOutlined,
  CreditCardOutlined, CheckCircleOutlined, ToolOutlined, SafetyCertificateOutlined,
  TruckOutlined, ShopOutlined, FileTextOutlined, ExperimentOutlined, FormatPainterOutlined,
  PrinterOutlined, FontSizeOutlined, PictureOutlined, ApartmentOutlined, BellOutlined,
  PercentageOutlined, GiftOutlined, MenuOutlined, TrophyOutlined, SlidersOutlined, RobotOutlined, LineChartOutlined, SendOutlined, NotificationOutlined,
} from '@ant-design/icons'
import { Navigate, useNavigate, useLocation, Outlet } from 'react-router-dom'
import { observer } from 'mobx-react-lite'
import { authStore } from '../../stores/AuthStore'
import { chatStore } from '../../stores/ChatStore'
import { notificationsStore } from '../../stores/NotificationsStore'
import FloatingChat from '../chat/FloatingChat'
import SecurityDrawer from '../security/SecurityDrawer'
import AssistantDrawer from '../security/AssistantDrawer'
import TelegramDrawer from '../security/TelegramDrawer'
import NotificationsPopover from '../notifications/NotificationsPopover'

const { Header, Sider, Content } = Layout

const NAV_BACKGROUND = 'linear-gradient(180deg, #1e1b4b 0%, #312e81 60%, #1e1b4b 100%)'

const ROUTE_KEYS = [
  '/settings/constructor/certificates/templates/',
  '/settings/constructor/certificates/templates',
  '/settings/constructor/certificates/paper-types',
  '/settings/constructor/certificates/fonts',
  '/settings/constructor/certificates',
  '/settings/constructor/badges/text-sizes',
  '/settings/constructor/badges/fonts',
  '/settings/constructor/badges/colors',
  '/settings/constructor/badges/images',
  '/settings/constructor/badges/sizes',
  '/settings/constructor/badges',
  '/settings/constructor/rules',
  '/settings/constructor/emblems',
  '/settings/constructor/fonts',
  '/settings/constructor/print-types',
  '/settings/constructor/print-colors',
  '/settings/constructor/materials',
  '/settings/constructor/colors',
  '/settings/info-pages/privacy',
  '/settings/info-pages/terms',
  '/settings/info-pages/delivery',
  '/settings/info-pages/faq',
  '/settings/info-pages/returns',
  '/settings/info-pages',
  '/settings/notifications',
  '/settings/app',
  '/settings/content/home',
  '/settings/content/about',
  '/settings/content/catalog',
  '/settings/content/constructors',
  '/settings/content/events',
  '/settings/content/contacts',
  '/settings/content',
  '/settings/promotions',
  '/settings/promo-codes',
  '/settings/tasks',
  '/settings/categories',
  '/settings/delivery',
  '/settings/payment',
  '/settings/order-statuses',
  '/settings/roles',
  '/settings/suppliers',
  '/designs', '/admins', '/warehouse', '/deliveries', '/chats', '/history',
  '/orders', '/products/corel', '/products', '/users', '/metrics', '/ads',
]

type MenuItem = {
  key: string
  icon?: React.ReactNode
  label: string
  pageKey?: string
  children?: MenuItem[]
}

const ALL_MENU_ITEMS: MenuItem[] = [
  { key: '/', icon: <DashboardOutlined />, label: 'Дашборд', pageKey: 'dashboard' },
  { key: '/metrics', icon: <LineChartOutlined />, label: 'Метрики', pageKey: 'dashboard' },
  { key: '/ads', icon: <NotificationOutlined />, label: 'Реклама', pageKey: 'ads' },
  { key: '/orders', icon: <ShoppingCartOutlined />, label: 'Замовлення', pageKey: 'orders' },
  { key: '/products', icon: <AppstoreOutlined />, label: 'Продукти', pageKey: 'products' },
  { key: '/products/corel', icon: <PrinterOutlined />, label: 'Шаблони Corel', pageKey: 'products' },
  { key: '/users', icon: <TeamOutlined />, label: 'Користувачі', pageKey: 'users' },
  { key: '/designs', icon: <HeartOutlined />, label: 'Збережені дизайни', pageKey: 'designs' },
  { key: '/admins', icon: <CrownOutlined />, label: 'Адміни', pageKey: 'admins' },
  { key: '/warehouse', icon: <InboxOutlined />, label: 'Складський облік', pageKey: 'warehouse' },
  { key: '/deliveries', icon: <TruckOutlined />, label: 'Поставки', pageKey: 'deliveries' },
  { key: '/chats', icon: <MessageOutlined />, label: 'Чати', pageKey: 'chats' },
  { key: '/history', icon: <HistoryOutlined />, label: 'Історія змін', pageKey: 'history' },
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: 'Налаштування',
    children: [
      { key: '/settings/categories', icon: <TagsOutlined />, label: 'Категорії товарів', pageKey: 'settings.categories' },
      { key: '/settings/delivery', icon: <CarOutlined />, label: 'Методи доставки', pageKey: 'settings.delivery-methods' },
      { key: '/settings/payment', icon: <CreditCardOutlined />, label: 'Методи оплати', pageKey: 'settings.payment-methods' },
      { key: '/settings/order-statuses', icon: <CheckCircleOutlined />, label: 'Статуси замовлень', pageKey: 'settings.order-statuses' },
      { key: '/settings/suppliers', icon: <ShopOutlined />, label: 'Постачальники', pageKey: 'settings.suppliers' },
      { key: '/settings/roles', icon: <SafetyCertificateOutlined />, label: 'Ролі', pageKey: 'settings.roles' },
      { key: '/settings/notifications', icon: <BellOutlined />, label: 'Сповіщення', pageKey: 'settings.notifications' },
      { key: '/settings/app', icon: <SlidersOutlined />, label: 'Налаштування магазину', pageKey: 'settings.app' },
      {
        key: 'discounts',
        icon: <PercentageOutlined />,
        label: 'Знижки та завдання',
        children: [
          { key: '/settings/promotions', icon: <PercentageOutlined />, label: 'Акції', pageKey: 'settings.promotions' },
          { key: '/settings/promo-codes', icon: <GiftOutlined />, label: 'Промокоди', pageKey: 'settings.promotions' },
          { key: '/settings/tasks', icon: <TrophyOutlined />, label: 'Завдання', pageKey: 'settings.promotions' },
        ],
      },
      {
        key: 'content',
        icon: <FileTextOutlined />,
        label: 'Контент сторінок',
        children: [
          { key: '/settings/content/home', icon: <FileTextOutlined />, label: 'Головна', pageKey: 'settings.info-pages' },
          { key: '/settings/content/about', icon: <FileTextOutlined />, label: 'Про нас', pageKey: 'settings.info-pages' },
          { key: '/settings/content/catalog', icon: <FileTextOutlined />, label: 'Каталог', pageKey: 'settings.info-pages' },
          { key: '/settings/content/constructors', icon: <FileTextOutlined />, label: 'Конструктори', pageKey: 'settings.info-pages' },
          { key: '/settings/content/events', icon: <FileTextOutlined />, label: 'Шкільні свята', pageKey: 'settings.info-pages' },
          { key: '/settings/content/contacts', icon: <FileTextOutlined />, label: 'Контакти', pageKey: 'settings.info-pages' },
        ],
      },
      {
        key: 'info-pages',
        icon: <FileTextOutlined />,
        label: 'Інформаційні сторінки',
        pageKey: 'settings.info-pages',
        children: [
          { key: '/settings/info-pages/privacy', icon: <FileTextOutlined />, label: 'Політика конфіденційності', pageKey: 'settings.info-pages' },
          { key: '/settings/info-pages/terms', icon: <FileTextOutlined />, label: 'Умови використання', pageKey: 'settings.info-pages' },
          { key: '/settings/info-pages/delivery', icon: <FileTextOutlined />, label: 'Доставка та оплата', pageKey: 'settings.info-pages' },
          { key: '/settings/info-pages/faq', icon: <FileTextOutlined />, label: 'Питання та відповіді', pageKey: 'settings.info-pages' },
          { key: '/settings/info-pages/returns', icon: <FileTextOutlined />, label: 'Повернення та обмін', pageKey: 'settings.info-pages' },
        ],
      },
      {
        key: 'constructor',
        icon: <ToolOutlined />,
        label: 'Конструктор',
        children: [
          {
            key: 'constructor-ribbons',
            icon: <PrinterOutlined />,
            label: 'Стрічки',
            children: [
              { key: '/settings/constructor/colors',       icon: <BgColorsOutlined />,    label: 'Кольори',       pageKey: 'settings.colors' },
              { key: '/settings/constructor/materials',    icon: <ExperimentOutlined />,  label: 'Матеріали',     pageKey: 'settings.colors' },
              { key: '/settings/constructor/print-colors', icon: <FormatPainterOutlined />, label: 'Кольори друку', pageKey: 'settings.colors' },
              { key: '/settings/constructor/print-types',  icon: <PrinterOutlined />,     label: 'Типи друку',    pageKey: 'settings.colors' },
              { key: '/settings/constructor/fonts',        icon: <FontSizeOutlined />,    label: 'Шрифти',        pageKey: 'settings.colors' },
              { key: '/settings/constructor/emblems',      icon: <PictureOutlined />,     label: 'Емблеми',       pageKey: 'settings.colors' },
              { key: '/settings/constructor/rules',        icon: <ApartmentOutlined />,   label: 'Правила',       pageKey: 'settings.colors' },
            ],
          },
          {
            key: 'constructor-badges',
            icon: <TagsOutlined />,
            label: 'Значки',
            children: [
              { key: '/settings/constructor/badges/sizes',      icon: <AppstoreOutlined />,    label: 'Розміри',        pageKey: 'settings.colors' },
              { key: '/settings/constructor/badges/images',     icon: <PictureOutlined />,     label: 'Готові картинки', pageKey: 'settings.colors' },
              { key: '/settings/constructor/badges/colors',     icon: <BgColorsOutlined />,    label: 'Кольори тексту', pageKey: 'settings.colors' },
              { key: '/settings/constructor/badges/fonts',      icon: <FontSizeOutlined />,    label: 'Шрифти',         pageKey: 'settings.colors' },
              { key: '/settings/constructor/badges/text-sizes', icon: <FormatPainterOutlined />, label: 'Розміри тексту', pageKey: 'settings.colors' },
            ],
          },
          {
            key: 'constructor-certificates',
            icon: <SafetyCertificateOutlined />,
            label: 'Грамоти',
            children: [
              { key: '/settings/constructor/certificates/templates',   icon: <PictureOutlined />,   label: 'Шаблони',      pageKey: 'settings.colors' },
              { key: '/settings/constructor/certificates/paper-types', icon: <FileTextOutlined />,  label: 'Типи паперу',  pageKey: 'settings.colors' },
              { key: '/settings/constructor/certificates/fonts',       icon: <FontSizeOutlined />,  label: 'Шрифти',       pageKey: 'settings.colors' },
            ],
          },
        ],
      },
    ],
  },
]

function filterMenuItems(items: MenuItem[], pages: string[], isSuperAdmin: boolean): MenuItem[] {
  if (isSuperAdmin) return items
  return items.reduce<MenuItem[]>((acc, item) => {
    if (item.children) {
      const filtered = filterMenuItems(item.children, pages, false)
      if (filtered.length > 0) acc.push({ ...item, children: filtered })
    } else if (item.pageKey && pages.includes(item.pageKey)) {
      acc.push(item)
    }
    return acc
  }, [])
}

const flattenMenu = (items: MenuItem[]): MenuItem[] =>
  items.flatMap(item => item.children ? flattenMenu(item.children) : [item])

const PAGES = flattenMenu(ALL_MENU_ITEMS)

// The API enforces the same rules; this only avoids opening a page full of errors
function pageKeyFor(pathname: string): string | undefined {
  return PAGES.find(p => p.key === '/' ? pathname === '/' : pathname === p.key || pathname.startsWith(`${p.key}/`))?.pageKey
}

const AdminLayout = observer(() => {
  const [navOpen, setNavOpen] = useState(false)
  const [securityOpen, setSecurityOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [telegramOpen, setTelegramOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    if (authStore.token) {
      chatStore.connect()
      notificationsStore.load()
    }
    return () => { chatStore.disconnect() }
  }, [])

  const selectedKey = pathname === '/' ? '/' : ROUTE_KEYS.find(k => pathname.startsWith(k)) ?? '/'

  const [openKeys, setOpenKeys] = useState<string[]>(() => {
    if (pathname.startsWith('/settings/constructor/badges')) return ['settings', 'constructor', 'constructor-badges']
    if (pathname.startsWith('/settings/constructor/certificates')) return ['settings', 'constructor', 'constructor-certificates']
    if (pathname.startsWith('/settings/constructor')) return ['settings', 'constructor', 'constructor-ribbons']
    if (pathname.startsWith('/settings/info-pages')) return ['settings', 'info-pages']
    if (pathname.startsWith('/settings/content')) return ['settings', 'content']
    if (pathname.startsWith('/settings/promotions') || pathname.startsWith('/settings/promo-codes') || pathname.startsWith('/settings/tasks')) return ['settings', 'discounts']
    if (pathname.startsWith('/settings')) return ['settings']
    return []
  })

  const initials = authStore.admin?.fullName?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) ?? 'A'

  const menuItems = filterMenuItems(ALL_MENU_ITEMS, authStore.allowedPages, authStore.isSuperAdmin)

  const pageKey = pageKeyFor(pathname)
  const isOwnProfile = pathname === `/admins/${authStore.admin?.id}`
  const canOpen = !pageKey || authStore.canOpen(pageKey) || isOwnProfile
  const firstAllowed = PAGES.find(p => p.pageKey && authStore.canOpen(p.pageKey))
  if (!canOpen && pathname === '/' && firstAllowed) return <Navigate to={firstAllowed.key} replace />

  const nav = (
    <>
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        marginBottom: 8,
      }}>
        <div style={{ fontSize: 26, lineHeight: 1, marginBottom: 6 }}>🎓</div>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: 1.3 }}>Випускник+</div>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 2 }}>Панель адміна</div>
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        openKeys={openKeys}
        onOpenChange={keys => setOpenKeys(keys as string[])}
        items={menuItems}
        onClick={({ key }) => { if (!['settings', 'constructor', 'constructor-ribbons', 'constructor-badges', 'info-pages', 'content', 'discounts'].includes(key)) { setNavOpen(false); navigate(key) } }}
        style={{ background: 'transparent', border: 'none' }}
      />
    </>
  )

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        className="admin-sider"
        width={260}
        style={{
          background: NAV_BACKGROUND,
          boxShadow: '2px 0 8px rgba(0,0,0,0.18)',
          overflowY: 'auto',
        }}
      >
        {nav}
      </Sider>
      {/* The same menu on a phone */}
      <Drawer
        placement="left"
        width={280}
        open={navOpen}
        onClose={() => setNavOpen(false)}
        closable={false}
        styles={{ body: { padding: 0, background: NAV_BACKGROUND } }}
      >
        {nav}
      </Drawer>
      <Layout style={{ background: '#f0f2f5' }}>
        <Header className="admin-header" style={{
          background: '#fff',
          padding: '0 24px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 56,
        }}>
          <Button className="admin-burger" type="text" icon={<MenuOutlined />} aria-label="Меню" onClick={() => setNavOpen(true)} />
          <span className="admin-hello" style={{ color: '#8c8c8c', fontSize: 13 }}>
            Вітаємо, <strong style={{ color: '#262626' }}>{authStore.admin?.fullName}</strong>
            {authStore.admin?.role && (
              <Tag color={authStore.admin.role.color} style={{ marginLeft: 8, fontSize: 11 }}>
                {authStore.admin.role.name}
              </Tag>
            )}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <NotificationsPopover />
            <Button icon={<SendOutlined />} type="text" size="small" title="Telegram"
              aria-label="Telegram" onClick={() => setTelegramOpen(true)} style={{ color: '#8c8c8c' }} />
            <Button icon={<RobotOutlined />} type="text" size="small" title="Claude і ChatGPT"
              aria-label="Claude і ChatGPT" onClick={() => setAssistantOpen(true)} style={{ color: '#8c8c8c' }} />
            <Button icon={<SafetyCertificateOutlined />} type="text" size="small" title="Двофакторний вхід"
              aria-label="Двофакторний вхід" onClick={() => setSecurityOpen(true)} style={{ color: '#8c8c8c' }} />
            <Avatar size={32} style={{ background: '#4f46e5', fontSize: 13, fontWeight: 600, cursor: 'default' }}>
              {initials}
            </Avatar>
            <Button
              icon={<LogoutOutlined />}
              type="text"
              size="small"
              onClick={() => { authStore.logout(); navigate('/login') }}
              style={{ color: '#8c8c8c' }}
              aria-label="Вийти"
            >
              <span className="admin-logout-text">Вийти</span>
            </Button>
          </div>
        </Header>
        <Content className="admin-content">
          <div className="admin-page">
            {canOpen
              ? <Outlet />
              : <Result status="403" title="Немає доступу" subTitle="Ваша роль не має прав на цю сторінку. Зверніться до SuperAdmin." />}
          </div>
        </Content>
      </Layout>
      <FloatingChat />
      <SecurityDrawer open={securityOpen} onClose={() => setSecurityOpen(false)} />
      <AssistantDrawer open={assistantOpen} onClose={() => setAssistantOpen(false)} />
      <TelegramDrawer open={telegramOpen} onClose={() => setTelegramOpen(false)} />
    </Layout>
  )
})

export default AdminLayout
