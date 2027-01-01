import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/login/LoginPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import OrdersPage from './pages/orders/OrdersPage'
import OrderBoardPage from './pages/orders/OrderBoardPage'
import OrderDetailPage from './pages/orders/OrderDetailPage'
import ProductsPage from './pages/products/ProductsPage'
import ProductEditPage from './pages/products/ProductEditPage'
import PricesPage from './pages/products/PricesPage'
import CorelTemplatesPage from './pages/corel/CorelTemplatesPage'
import CorelFilePage from './pages/corel/CorelFilePage'
import UsersPage from './pages/users/UsersPage'
import UserDetailPage from './pages/users/UserDetailPage'
import SavedDesignsPage from './pages/designs/SavedDesignsPage'
import DesignDetailPage from './pages/designs/DesignDetailPage'
import BadgeDesignDetailPage from './pages/designs/BadgeDesignDetailPage'
import CertificateDesignDetailPage from './pages/designs/CertificateDesignDetailPage'
import AdminsPage from './pages/admins/AdminsPage'
import AdminDetailPage from './pages/admins/AdminDetailPage'
import WarehousePage from './pages/warehouse/WarehousePage'
import DeliveriesPage from './pages/deliveries/DeliveriesPage'
import DeliveryDetailPage from './pages/deliveries/DeliveryDetailPage'
import NewDeliveryPage from './pages/deliveries/NewDeliveryPage'
import HistoryPage from './pages/history/HistoryPage'
import CategoriesPage from './pages/settings/CategoriesPage'
import DeliveryMethodsPage from './pages/settings/DeliveryMethodsPage'
import DeliveryMethodDetailPage from './pages/settings/DeliveryMethodDetailPage'
import PaymentMethodsPage from './pages/settings/PaymentMethodsPage'
import PaymentMethodDetailPage from './pages/settings/PaymentMethodDetailPage'
import OrderStatusesPage from './pages/settings/OrderStatusesPage'
import ColorsPage from './pages/settings/constructor/ColorsPage'
import MaterialsPage from './pages/settings/constructor/MaterialsPage'
import PrintColorsPage from './pages/settings/constructor/PrintColorsPage'
import PrintTypesPage from './pages/settings/constructor/PrintTypesPage'
import FontsPage from './pages/settings/constructor/FontsPage'
import EmblemsPage from './pages/settings/constructor/EmblemsPage'
import RulesPage from './pages/settings/constructor/RulesPage'
import BadgeSizesPage from './pages/settings/constructor/badge/BadgeSizesPage'
import BadgeImagesPage from './pages/settings/constructor/badge/BadgeImagesPage'
import BadgeColorsPage from './pages/settings/constructor/badge/BadgeColorsPage'
import BadgeFontsPage from './pages/settings/constructor/badge/BadgeFontsPage'
import BadgeTextSizesPage from './pages/settings/constructor/badge/BadgeTextSizesPage'
import CertificateTemplatesPage from './pages/settings/constructor/certificate/CertificateTemplatesPage'
import CertificatePaperTypesPage from './pages/settings/constructor/certificate/CertificatePaperTypesPage'
import CertificateFontsPage from './pages/settings/constructor/certificate/CertificateFontsPage'
import CertificateTemplateEditPage from './pages/settings/constructor/certificate/CertificateTemplateEditPage'
import RolesPage from './pages/settings/RolesPage'
import SuppliersPage from './pages/settings/SuppliersPage'
import InfoPageEditPage from './pages/settings/InfoPageEditPage'
import NotificationsPage from './pages/settings/NotificationsPage'
import AppSettingsPage from './pages/settings/AppSettingsPage'
import PromotionsPage from './pages/settings/PromotionsPage'
import PromotionEditPage from './pages/settings/PromotionEditPage'
import PromoCodesPage from './pages/settings/PromoCodesPage'
import PromoCodeEditPage from './pages/settings/PromoCodeEditPage'
import TasksPage from './pages/settings/TasksPage'
import TaskEditPage from './pages/settings/TaskEditPage'
import HomeContentPage from './pages/settings/content/HomeContentPage'
import AboutContentPage from './pages/settings/content/AboutContentPage'
import CatalogContentPage from './pages/settings/content/CatalogContentPage'
import ConstructorsContentPage from './pages/settings/content/ConstructorsContentPage'
import EventsContentPage from './pages/settings/content/EventsContentPage'
import ContactsContentPage from './pages/settings/content/ContactsContentPage'
import ChatsPage from './pages/chats/ChatsPage'
import MetricsPage from './pages/metrics/MetricsPage'
import AdsPage from './pages/ads/AdsPage'
import AdCampaignPage from './pages/ads/AdCampaignPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="metrics" element={<MetricsPage />} />
            <Route path="ads" element={<AdsPage />} />
            <Route path="ads/:id" element={<AdCampaignPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/board" element={<OrderBoardPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/prices" element={<PricesPage />} />
            <Route path="products/corel" element={<CorelTemplatesPage />} />
            <Route path="products/corel/:id" element={<CorelFilePage />} />
            <Route path="products/:id" element={<ProductEditPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetailPage />} />
            <Route path="designs" element={<SavedDesignsPage />} />
            <Route path="designs/:id" element={<DesignDetailPage />} />
            <Route path="designs/badge/:id" element={<BadgeDesignDetailPage />} />
            <Route path="designs/certificate/:id" element={<CertificateDesignDetailPage />} />
            <Route path="admins" element={<AdminsPage />} />
            <Route path="admins/:id" element={<AdminDetailPage />} />
            <Route path="warehouse" element={<WarehousePage />} />
            <Route path="deliveries" element={<DeliveriesPage />} />
            <Route path="deliveries/new" element={<NewDeliveryPage />} />
            <Route path="deliveries/:id" element={<DeliveryDetailPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="settings/categories" element={<CategoriesPage />} />
            <Route path="settings/delivery" element={<DeliveryMethodsPage />} />
            <Route path="settings/delivery/:id" element={<DeliveryMethodDetailPage />} />
            <Route path="settings/payment" element={<PaymentMethodsPage />} />
            <Route path="settings/payment/:id" element={<PaymentMethodDetailPage />} />
            <Route path="settings/order-statuses" element={<OrderStatusesPage />} />
            <Route path="settings/constructor/colors" element={<ColorsPage />} />
            <Route path="settings/constructor/materials" element={<MaterialsPage />} />
            <Route path="settings/constructor/print-colors" element={<PrintColorsPage />} />
            <Route path="settings/constructor/print-types" element={<PrintTypesPage />} />
            <Route path="settings/constructor/fonts" element={<FontsPage />} />
            <Route path="settings/constructor/emblems" element={<EmblemsPage />} />
            <Route path="settings/constructor/rules" element={<RulesPage />} />
            <Route path="settings/constructor/badges/sizes" element={<BadgeSizesPage />} />
            <Route path="settings/constructor/badges/images" element={<BadgeImagesPage />} />
            <Route path="settings/constructor/badges/colors" element={<BadgeColorsPage />} />
            <Route path="settings/constructor/badges/fonts" element={<BadgeFontsPage />} />
            <Route path="settings/constructor/badges/text-sizes" element={<BadgeTextSizesPage />} />
            <Route path="settings/constructor/certificates/templates" element={<CertificateTemplatesPage />} />
            <Route path="settings/constructor/certificates/templates/:id" element={<CertificateTemplateEditPage />} />
            <Route path="settings/constructor/certificates/paper-types" element={<CertificatePaperTypesPage />} />
            <Route path="settings/constructor/certificates/fonts" element={<CertificateFontsPage />} />
            <Route path="settings/roles" element={<RolesPage />} />
            <Route path="settings/suppliers" element={<SuppliersPage />} />
            <Route path="settings/notifications" element={<NotificationsPage />} />
            <Route path="settings/app" element={<AppSettingsPage />} />
            <Route path="settings/promotions" element={<PromotionsPage />} />
            <Route path="settings/promotions/:id" element={<PromotionEditPage />} />
            <Route path="settings/promo-codes" element={<PromoCodesPage />} />
            <Route path="settings/promo-codes/:id" element={<PromoCodeEditPage />} />
            <Route path="settings/tasks" element={<TasksPage />} />
            <Route path="settings/tasks/:id" element={<TaskEditPage />} />
            <Route path="settings/content/home" element={<HomeContentPage />} />
            <Route path="settings/content/about" element={<AboutContentPage />} />
            <Route path="settings/content/catalog" element={<CatalogContentPage />} />
            <Route path="settings/content/constructors" element={<ConstructorsContentPage />} />
            <Route path="settings/content/events" element={<EventsContentPage />} />
            <Route path="settings/content/contacts" element={<ContactsContentPage />} />
            <Route path="settings/info-pages/:slug" element={<InfoPageEditPage />} />
            <Route path="chats" element={<ChatsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
