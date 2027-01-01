# Випускник+ Адмінка

Адмін-панель для управління замовленнями, продуктами, користувачами та іншими ресурсами платформи Випускник+.

## Технології

- **React 19** + **TypeScript** + **Vite**
- **Ant Design 6** — UI компоненти (таблиці, форми, drawer, layout)
- **MobX 6** + **mobx-react-lite** — стейт менеджмент
- **React Router 7** — маршрутизація (BrowserRouter)
- **Tailwind CSS 4** — утилітарні стилі (через `@tailwindcss/vite`)
- **xlsx (SheetJS)** — читання Excel файлів (самі файли складає бекенд)
- **API base URL**: `http://localhost:5272` (env var `VITE_API_URL`)

## Структура проекту

```
src/
├── api/
│   ├── client.ts              # apiFetch (base URL, Content-Type, auth header, 204 guard)
│   │                          # FormData-fix: пропускає Content-Type коли body instanceof FormData
│   ├── types.ts               # Shared TypeScript типи (RoleInfo, Sales*, ProductCategory*, Dashboard*, Ribbon*)
│   ├── auth.ts                # login → AdminAuthResponse (включає role?: RoleInfo)
│   ├── orders.ts              # GET /admin/orders, GET /admin/orders/:id, PATCH status
│   ├── products.ts            # GET /admin/products, CRUD, uploadImage, deleteImage, setPreview
│   ├── productImport.ts       # getProductsExcel(empty), importProducts(sheets, addUnknown, save), addProductImageByLink
│   ├── productPrices.ts       # getProductPrices(), saveProductPrices(items), getPriceChanges()
│   ├── corel.ts               # Файли CorelDRAW, шаблони з них, готовий файл для замовлення й дизайну
│   ├── productCategories.ts   # CRUD /admin/product-categories + subcategories
│   ├── users.ts               # GET /admin/users, GET /admin/users/:id, PATCH info/verification,
│   │                          # sendUserActivationEmail, apiFetch → POST send-email
│   ├── designs.ts             # GET /admin/designs, GET /admin/designs/:id, DELETE /admin/designs/:id
│   ├── badgeDesigns.ts        # getBadgeDesigns(page,size), getBadgeDesign(id), deleteBadgeDesign(id), getBadgeDesignsByUser(userId)
│   ├── badgeTextColors.ts     # getBadgeTextColors() → BadgeTextColorResponse[]
│   ├── badgeFonts.ts          # getBadgeFonts() → BadgeFontResponse[]
│   ├── badgeImages.ts         # getBadgeImages() → BadgeImageResponse[]
│   ├── appSettings.ts         # AppSettingResponse (key, value, group, label, type), UpdateAppSettingRequest
│   │                          # GROUP_LABELS map; getAppSettings() → AppSettingResponse[]; updateAppSettings(requests[])
│   ├── certificateDesigns.ts  # getCertificateDesigns(page,size), getCertificateDesign(id), getCertificateDesignsByUser(userId), deleteCertificateDesign(id)
│   ├── certificateTemplates.ts # CRUD /admin/certificate-templates + uploadCertificateTemplateImage(id, file)
│   │                           # saveCertificateTemplateLayout(id, data) → PUT /{id}/layout
│   │                           # getCertificateTemplateById(id) → GET /{id}
│   ├── certificatePaperTypes.ts # CRUD /admin/certificate-paper-types
│   ├── certificateFonts.ts    # CRUD /admin/certificate-fonts
│   ├── admins.ts              # GET/POST /admin/admins, GET/DELETE/:id, PATCH password/role
│   ├── roles.ts               # GET/POST /admin/roles, PUT/DELETE /admin/roles/:id
│   ├── warehouse.ts           # GET stats/categories/products/products/:id, POST transactions, POST products
│   ├── deliveries.ts          # GET/POST /admin/suppliers, GET/POST /admin/deliveries, receive endpoints
│   ├── deliveryMethods.ts     # GET/PUT /admin/delivery-methods (list + detail + update)
│   ├── dashboard.ts           # getDashboard*, getDashboardSalesByCategory(period); SalesCategoryPeriod type
│   ├── info-pages.ts          # GET /admin/info-pages, PUT /admin/info-pages/:slug
│   ├── ribbonPrintTypes.ts    # CRUD /admin/ribbon-print-types
│   ├── ribbonEmblems.ts       # CRUD /admin/ribbon-emblems + uploadRibbonEmblemSvg(id, side, file)
│   ├── constructorRules.ts    # CRUD /admin/constructor-rules/incompatibilities + /forced-texts
│   ├── chat.ts                # ChatMessageDto, ChatConversationListItem; getConversations(), getConversationMessages(id),
│   │                          # sendChatFile(id, file, text), getChatFile(message) → Blob
│   ├── promotions.ts          # AdminPromotionResponse (scope: Global/Category/Volume/Bundle, targets[], volumeTiers[], bundleItems[]),
│   │                          # AdminPromoCodeResponse (code?: string — nullable для task-only),
│   │                          # SavePromotionRequest (targetCategoryIds[], targetSubcategoryIds[], volumeTiers[], bundleItems[]),
│   │                          # SavePromoCodeRequest (code?: string — optional),
│   │                          # CartItemForDiscount, getAdminPromotions, getAdminPromotion(id), getAdminPromoCodes,
│   │                          # createPromotion/updatePromotion/deletePromotion, createPromoCode/updatePromoCode/deletePromoCode
│   ├── tasks.ts               # AdminTaskResponse, SaveTaskRequest, TASK_TYPE_LABELS, TASK_TYPE_WITH_TARGET,
│   │                          # TASK_TYPE_NEEDS_CATEGORY, getAdminTasks, createTask, updateTask, deleteTask
│   ├── auditLogs.ts           # AuditLogResponse, AUDIT_ENTITY_TYPES/ACTIONS/FIELD_NAMES maps, getAuditLogs(filters)
│   │                          # AUDIT_ENTITY_TYPES включає: Promotion, PromoCode, UserTask (+поля знижок/завдань)
│   └── notifications.ts       # AdminNotificationDto, NotificationTriggerConfigResponse (+emailSubject/emailMessage/
│                              # telegramMessage/systemTitle/systemMessage), UpdateNotificationTriggerConfigRequest,
│                              # NotificationAdminRecipientDto; getMyNotifications, getUnreadCount, markNotificationRead,
│                              # markAllNotificationsRead, getTriggerConfigs, updateTriggerConfig, getNotificationRecipients
├── stores/
│   ├── OrdersStore.ts     # MobX — orders list, pagination, status filter
│   ├── ProductsStore.ts   # MobX — products list, pagination, delete
│   ├── PricesStore.ts     # MobX — нові ціни до збереження (не губляться при переході на іншу сторінку), фільтр, вибір
│   ├── UsersStore.ts      # MobX — users list, pagination
│   ├── AuthStore.ts       # MobX — admin auth (JWT token + role info); getters: isSuperAdmin, allowedPages
│   ├── WarehouseStore.ts  # MobX — warehouse products, stats, categories, transactions
│   ├── DeliveryStore.ts   # MobX — deliveries, suppliers, delivery details Map, filters
│   ├── ChatStore.ts       # MobX singleton — SignalR connection; conversations[], messages Map<id,msgs[]>,
│   │                      # activeConversationId, isWidgetOpen, unreadCount (computed)
│   │                      # connect(), disconnect(), openConversation(id),
│   │                      # sendMessage(text), setWidgetOpen(open)
│   │                      # SignalR також слухає 'ReceiveAdminNotification' → notificationsStore.handlePush(n)
│   └── NotificationsStore.ts  # MobX singleton — unreadCount (observable), notifications[]
│                               # load(), handlePush(dto), markRead(id), markAllRead()
│                           # SignalR token passed via query string (?access_token=); groups: admins + conversation:{id}
├── components/
│   ├── RibbonEditorPreview.tsx  # SVG-превью стрічки (скопійовано з frontend)
│   │                            # Пропси: mainText, school, className, names, color, textColor,
│   │                            # extraTextColor, font, fontFamily?, emblemKey, emblems?: EmblemEntry[]
│   │                            # EmblemEntry = { sortOrder, svgUrlLeft, svgUrlRight }
│   │                            # EmblemFromUrl: auto-scale SVG via viewBox parsing + ref.current.innerHTML
│   ├── RibbonEditorPreview.css
│   ├── BadgeStaticPreview.tsx   # forwardRef canvas-компонент для статичного рендеру значка
│   │                            # Пропси: photoUrl, photoTransform, topText, bottomText, textColor, fontSize, fontFamily, size?
│   │                            # toDataUrl() через useImperativeHandle → offscreen canvas 358×358 (320 + 5mm padding * 2) з білим фоном
│   │                            # renderBadge(ctx, img, transform, ..., cx, cy, withWhiteBg) — shared функція для preview і download
│   │                            # crossOrigin='anonymous' для не-data URL (MinIO CORS)
│   ├── CertificatePreview.tsx   # forwardRef<HTMLCanvasElement, Props> canvas-компонент рендеру грамоти
│   │                            # Пропси: templateUrl, nativeOrientation, orientation, layout, title, bodyText,
│   │                            # organization, year, signerName, signerTitle, signer2Name?, signer2Title?,
│   │                            # additionalText?, fontFamily, previewName?, style?
│   │                            # Ротація фону: needsRotation = orientation !== nativeOrientation (той самий алгоритм що у frontend)
│   │                            # drawWithLayout: кожна зона кліпується через ctx.rect+clip до своїх меж
│   │                            # drawFallback: хардкод Y-позицій без шаблону (золота рамка)
│   │                            # crossOrigin='anonymous' для MinIO CORS; ref → canvas element для toDataURL()
│   ├── notifications/
│   │   └── NotificationsPopover.tsx  # Badge+Bell кнопка в header; Popover зі списком сповіщень
│   │                                  # Клік на сповіщення → navigate до /orders/:id або /users/:id
│   │                                  # "Позначити всі прочитаними" кнопка
│   ├── chat/
│   │   ├── ChatFile.tsx     # Файл у повідомленні: фото з переглядом, решта кнопкою завантаження
│   │   ├── chatFiles.ts     # Дозволені типи й розмір, ті самі в магазині й у ChatFile.cs бекенду
│   │   ├── ChatPanel.tsx    # Shared компонент: ліва панель (список розмов) + права (повідомлення + input)
│   │   │                    # Пропс: compact?: boolean (для floating widget)
│   │   │                    # Auto-scroll на нові повідомлення через useRef + useEffect
│   │   └── FloatingChat.tsx # Floating кнопка + overlay panel справа внизу
│   │                        # useLocation() → якщо pathname === '/chats' → return null (приховується)
│   │                        # Кнопка expand → setWidgetOpen(false) + navigate('/chats')
│   └── layout/
│       └── AdminLayout.tsx  # Sider з вкладеним меню + Header + Content (Outlet)
│                            # Меню фільтрується за role.pages (SuperAdmin бачить все)
│                            # Header показує тег ролі поруч з ім'ям адміна
│                            # useEffect → chatStore.connect() при монтуванні; cleanup disconnect()
│                            # Рендерить <FloatingChat /> перед закриваючим </Layout>
├── constants/
│   ├── ribbonRules.ts       # RibbonColor, Font, RIBBON_COLORS, FONTS, PRINT_TYPES, MATERIALS (без disabled логіки — правила в БД)
│   └── certificateLayout.ts # CANVAS_LANDSCAPE = {w:640,h:453}, CANVAS_PORTRAIT = {w:453,h:640}
└── pages/
    ├── dashboard/DashboardPage.tsx  # 9 блоків: Stats, Статуси+Recent, Distributions, Charts,
    │                                # TopItems+LowStock, Deliveries, Designs, TopProducts, SalesByCategory
    ├── orders/
    │   ├── OrderBoardPage.tsx     # Канбан-дошка: колонки за статусами
    │   ├── OrdersPage.tsx         # Таблиця замовлень (ID + № колонки)
    │   └── OrderDetailPage.tsx
    ├── products/
    │   ├── ProductsPage.tsx       # Таблиця продуктів; кнопки: Шаблон / Експорт / Імпорт / Новий продукт
    │   ├── BulkStatusBar.tsx      # Панель над таблицею, коли вибрано товари: зробити активними / приховати / вибрати всі
    │   ├── PricesPage.tsx         # Масова зміна цін (+ PriceFilters, PriceRuleBar, PriceSaveModal, PriceHistoryDrawer)
    │   ├── VariantsCard.tsx       # Варіанти: інші товари, між якими перемикається покупець
    │   ├── ProductImportModal.tsx # Перегляд змін з Excel перед збереженням, потім фото по одному
    │   ├── AttributesCard.tsx     # Характеристики: рядки «назва: значення» + кнопки з набору категорії
    │   │                          # (GET /admin/products/attribute-sets, набори задає бекенд)
    │   ├── CorelCard.tsx          # Шаблони Corel товару: для замовлень без імен і з іменами
    │   └── ProductEditPage.tsx
    ├── corel/
    │   ├── CorelTemplatesPage.tsx # Файли .cdr і картки шаблонів
    │   ├── CorelGuide.tsx         # Інструкція на цій сторінці: як намалювати шаблон і додати його
    │   ├── CorelFilePage.tsx      # Один файл: обвести стрічку рамкою, ?template=ID відкриває шаблон
    │   ├── CorelSheet.tsx         # Аркуш: масштаб, рамка, вибір об'єктів
    │   └── CorelTemplateForm.tsx  # Назва, написи для імені/класу/школи, товари
    ├── users/
    │   ├── UsersPage.tsx          # Таблиця з колонкою "Тип" (тег Гість/Зареєстрований)
    │   │                          # Зелена галочка (CheckCircleFilled) при verified email/name/phone
    │   │                          # Якщо hasGoogleId=true → замість галочки кольорова SVG іконка Google
    │   └── UserDetailPage.tsx     # Ліва колонка (xl=9): "Зв'язок з клієнтом" card
    │                              # Якщо hasGoogleId=true → тег "Google" (з SVG іконкою) поруч з типом акаунту
    │                              # (в заголовку і в рядку "Тип" info-картки)
    │                              #   Email: Drawer (тема + тіло → POST send-email)
    │                              #   SMS, Telegram бот, Viber бізнес-чат: disabled (Незабаром)
    │                              #   Viber: deep link viber://chat?number=+380...
    │                              #   Telegram: deep link https://t.me/+380...
    │                              # Права колонка (xl=15): Info card
    │                              #   EditableField: inline редагування name/phone (олівець → input)
    │                              #   VerificationTag: Dropdown для зміни isEmailVerified/isNameVerified/isPhoneVerified
    │                              # "Дизайни значків" Card: Promise.all([getUser, getBadgeDesignsByUser, getCertificateDesignsByUser])
    │                              #   badgeDesignColumns: перегляд (link → /designs/badge/:id), навігація до деталей
    │                              # "Дизайни грамот" Card: certDesignColumns → navigate /designs/certificate/:id
    │                              #   Показує designName, title, orientation; лічильник "Дизайнів" включає cert
    ├── designs/
    │   ├── SavedDesignsPage.tsx   # Tabs: Стрічки + Значки (BadgeStaticPreview canvas 80px) + Грамоти
    │   │                          # Вкладка Грамоти: клікабельні рядки → navigate /designs/certificate/:id
    │   ├── DesignDetailPage.tsx   # Превью стрічки, параметри, класи+імена, delete (Popconfirm)
    │   ├── BadgeDesignDetailPage.tsx  # Превью значка (BadgeStaticPreview), фото шаблону + download photo (blob fetch),
    │   │                              # download badge (offscreen canvas 358×358 з 5mm padding), параметри, user link
    │   └── CertificateDesignDetailPage.tsx  # Превью грамоти (CertificatePreview canvas), параметри, підписанти
    │                                        # "Завантажити фон" → blob fetch template.imageUrl → download PNG
    │                                        # "Завантажити дизайн" → canvasRef.current.toDataURL() → download PNG
    │                                        # Завантажує: getCertificateDesign → getCertificateTemplateById + getCertificateFonts
    ├── admins/
    │   ├── AdminsPage.tsx         # Таблиця: роль, двофакторний вхід (лише для SuperAdmin), останній вхід; видалені з позначкою внизу
    │   ├── AdminDetailPage.tsx    # Inline role select (SuperAdmin: іконка олівця → borderless select)
    │                              # «Редагувати»: ім'я (своє або SuperAdmin), email (лише SuperAdmin)
    │                              # Password drawer (SuperAdmin → будь-хто; інші → тільки своя сторінка)
    │   ├── AdminSecurityCard.tsx  # Двофакторний вхід, браузери, невдалі входи, посилання для AI (SuperAdmin або сам адмін)
    │   └── AdminLogsCard.tsx      # Вкладки: Дії / Входи / Зміни облікового запису (право history або сам адмін)
    ├── warehouse/
    │   └── WarehousePage.tsx    # Облік товарів: таблиця продуктів (ID колонка), статистика, прихід/видача
    │                             # Підтримка ?openId=X — відкриває ProductDetailModal для товару після завантаження
    ├── deliveries/
    │   ├── DeliveriesPage.tsx   # Таблиця поставок з фільтрами, прогрес-бар (ID колонка)
    │   ├── DeliveryDetailPage.tsx  # Деталі поставки: позиції, прийом товару, історія прийому (drawer)
    │   └── NewDeliveryPage.tsx  # Повна сторінка створення поставки (dynamic item rows)
    ├── chats/
    │   └── ChatsPage.tsx        # Full-page Telegram-like чат; header з іконкою
    │                             # margin: '0 -28px -24px' для ChatPanel (притискає до країв)
    ├── settings/
    │   ├── PromotionsPage.tsx       # Список акцій → navigate /settings/promotions/:id
    │   ├── PromotionEditPage.tsx    # Редактор: scope (Global/Category/Volume/Bundle), цільові категорії/підкатегорії,
    │   │                            # таблиця volume тирів, bundle items, дати, switches
    │   ├── PromoCodesPage.tsx       # Список промокодів; Code null → "тільки за завдання"
    │   ├── PromoCodeEditPage.tsx    # Редактор з live CardPreview; Code — optional (task-only promo codes)
    │   │                            # Preset кольори + ColorPicker; generate code кнопка
    │   ├── TasksPage.tsx            # Список завдань: тип (Tag), нагорода (кольор.крапка+назва), виконань
    │   └── TaskEditPage.tsx         # Редактор: taskType Select → умовний targetValue input (з одиницями),
    │                                # targetCategoryId для CategoryOrders, reward PromoCode Select (з кольоровим dot),
    │                                # DatePicker дедлайн, switches (isActive, isVisibleToGuests)
    ├── history/
    │   └── HistoryPage.tsx      # Таблиця audit-логів: фільтри (тип сутності multi-select + "Вибрати всі",
    │                             # адмін, дія, діапазон дат)
    │                             # Колонки: Коли / Адмін / Дія (тег) / Сутність (Link) / Зміни
    │                             # Create: collapse зі snapshot полів; Update: old→new по кожному полю
    │                             # ENTITY_ROUTE: Order/Product/User/Admin/Delivery → detail pages;
    │                             #   Role/Supplier/OrderStatus/Categories → ?openId=X;
    │                             #   ProductSubcategory → ?openSubcatId=X; DeliveryMethod → /settings/delivery/:id;
    │                             #   Warehouse/RibbonColors/Materials/PrintColors/Fonts/PrintTypes/Emblems → ?openId=X;
    │                             #   ConstructorIncompatibility/ForcedText → /rules?openId=X/?openForcedId=X
│                             #   Promotion → /settings/promotions/:id; PromoCode → /settings/promo-codes/:id
│                             #   UserTask → /settings/tasks/:id
    └── settings/
        ├── AppSettingsPage.tsx    # Налаштування магазину (/settings/app); групує по group: orders/store/ribbon/badge/certificate/contacts
        │                          # boolean → Switch, number → InputNumber, string → Input
        │                          # Одна кнопка "Зберегти зміни" → updateAppSettings (bulk PUT)
        ├── NotificationsPage.tsx  # Таблиця тригерів: new_order, order_status_changed (expandable з per-status дочірніми),
        │                          # new_user. Drawer: таби System/Email/Telegram + Divider перед шаблоном + MetadataTable
        │                          # System: картки адмінів + Select; Email: теги адрес; Telegram: вибір з адмінів, які під'єднали бота (telegramId)
        │                          # Recipients з /notification-triggers/recipients (Super Admin id=0 першим)
        │                          # ВАЖЛИВО: handleSave використовує form.getFieldsValue(true) — повертає значення
        │                          # незмонтованих Form.Item (вкладки Email/Telegram які не були відкриті)
        ├── CategoriesPage.tsx   # CRUD категорій товарів: ліва панель (категорії ID) + права (підкатегорії ID), drawer форми
        │                        # Підтримка ?openId=X (категорія) та ?openSubcatId=X (підкатегорія + auto-select parent)
        ├── DeliveryMethodsPage.tsx    # Таблиця методів (ID колонка), switch активності + кнопка редагувати
        ├── DeliveryMethodDetailPage.tsx  # Налаштування: isEnabled switch, Settings JSON, CheckoutFields editor (таблиця полів)
        ├── PaymentMethodsPage.tsx      # ID колонка; кнопка "Редагувати" → navigate /settings/payment/:id
        ├── OrderStatusesPage.tsx       # ID колонка; підтримка ?openId=X → відкриває drawer статусу
        ├── RolesPage.tsx        # CRUD ролей: таблиця (ID колонка), drawer з color picker (10 кольорів) + чекбокси сторінок
        │                        # Підтримка ?openId=X → відкриває drawer для ролі
        ├── SuppliersPage.tsx    # CRUD постачальників (ID колонка, drawer форма + popconfirm delete)
        │                        # Підтримка ?openId=X → відкриває drawer для постачальника
        ├── InfoPageEditPage.tsx # Редактор інформаційних сторінок (markdown textarea + save)
        └── constructor/
            ├── ColorsPage.tsx       # ID колонка; підтримка ?openId=X
            ├── MaterialsPage.tsx    # ID колонка; підтримка ?openId=X
            ├── PrintColorsPage.tsx  # ID колонка; підтримка ?openId=X
            ├── FontsPage.tsx        # ID колонка; підтримка ?openId=X
            ├── PrintTypesPage.tsx   # CRUD типів друку (ID колонка; підтримка ?openId=X)
            ├── EmblemsPage.tsx      # CRUD емблем + окремий SVG upload ліва/права (ID колонка; підтримка ?openId=X)
            │                        # «Місце у списку» = position; sortOrder це номер у замовленнях, його дає сервер
            │                        # Превью на білому фоні (56×56), upload тільки в drawer
            │                        # handleUpload(side, file) → uploadRibbonEmblemSvg(id, side, file)
            ├── RulesPage.tsx        # Scratch-подібний UI для правил конструктора
            │                        # Вкладка "Несумісності": блоки [поле][slug]→[недоступні|попередження][поле]: checkboxes
            │                        # Вкладка "Фіксований текст": блоки [поле][slug]→[targetField]: tag chips
            │                        # Slug-дропдауни завантажуються з API (printTypes, materials, fonts, printColors, colors, emblems)
            └── certificate/
                ├── CertificateTemplatesPage.tsx   # CRUD шаблонів грамот + upload PNG + кнопка "Налаштувати зони"
                │                                  # Колонка "Зони": зелений тег "Налаштовано" або сірий "Не задано"
                │                                  # navigate → /settings/constructor/certificates/templates/:id
                ├── CertificateTemplateEditPage.tsx # Редагування зон шаблону
                │                                   # Ліворуч: фіксований контейнер 640×500px; inner div з transform:scale(scale)
                │                                   # scale = min(640/canvasW, 500/canvasH) — не змінює розмір контейнера при перемиканні орієнтації
                │                                   # Перемикач орієнтації (Radio.Group альбомна/книжкова)
                │                                   # CertificateZoneEditor: інтерактивні зони + scale prop для коректних deltas
                │                                   # Праворуч: nativeOrientation, hasSecondSigner, hasAdditionalText + координати зон
                ├── CertificateZoneEditor.tsx       # Інтерактивний редактор зон (canvas фон + absolute div зони)
                │                                   # Props: imageUrl, nativeOrientation, viewOrientation, canvasW, canvasH, scale,
                │                                   #   layout, activeZones, selectedZone, onZoneSelect, onChange
                │                                   # ZONE_LABELS, ZONE_COLORS (10 зон)
                │                                   # DragState: {type: 'move'|'nw'|'ne'|'sw'|'se', key, startX, startY, startRect}
                │                                   # handleMouseMove: dx/dy ділиться на scale для коректних координат
                │                                   # Кутові handles 10×10, колір зони, label над рамкою
                ├── CertificatePaperTypesPage.tsx   # CRUD типів паперу
                └── CertificateFontsPage.tsx        # CRUD шрифтів грамот
```

## Маршрути (App.tsx)

```
/                   → DashboardPage
/metrics            → MetricsPage
/ads                → AdsPage
/ads/:id            → AdCampaignPage (id або new)
/chats              → ChatsPage
/orders             → OrdersPage
/orders/board       → OrderBoardPage
/orders/:id         → OrderDetailPage
/products           → ProductsPage
/products/prices    → PricesPage
/products/:id       → ProductEditPage
/products/corel     → CorelTemplatesPage
/products/corel/:id → CorelFilePage
/users              → UsersPage
/users/:id          → UserDetailPage
/designs                    → SavedDesignsPage
/designs/:id                → DesignDetailPage
/designs/badge/:id          → BadgeDesignDetailPage
/designs/certificate/:id    → CertificateDesignDetailPage
/admins             → AdminsPage
/admins/:id         → AdminDetailPage
/warehouse          → WarehousePage
/deliveries         → DeliveriesPage
/deliveries/new     → NewDeliveryPage
/deliveries/:id     → DeliveryDetailPage
/settings/promotions         → PromotionsPage
/settings/promotions/:id     → PromotionEditPage
/settings/promo-codes        → PromoCodesPage
/settings/promo-codes/:id    → PromoCodeEditPage
/settings/tasks              → TasksPage
/settings/tasks/:id          → TaskEditPage
/settings/delivery           → DeliveryMethodsPage
/settings/delivery/:id       → DeliveryMethodDetailPage
/settings/suppliers          → SuppliersPage
/settings/roles              → RolesPage
/settings/info-pages/:slug   → InfoPageEditPage  (slug: privacy | terms | delivery | faq | returns)
/settings/constructor/colors        → ColorsPage
/settings/constructor/materials     → MaterialsPage
/settings/constructor/print-colors  → PrintColorsPage
/settings/constructor/fonts         → FontsPage
/settings/constructor/print-types   → PrintTypesPage
/settings/constructor/emblems       → EmblemsPage
/settings/constructor/rules         → RulesPage
/settings/app                                        → AppSettingsPage
/settings/notifications                              → NotificationsPage
/settings/constructor/certificates/templates         → CertificateTemplatesPage
/settings/constructor/certificates/templates/:id     → CertificateTemplateEditPage
/settings/constructor/certificates/paper-types       → CertificatePaperTypesPage
/settings/constructor/certificates/fonts             → CertificateFontsPage
```

## Меню (AdminLayout)

```
Дашборд
Замовлення
Продукти
Користувачі
Збережені дизайни
Чати               (/chats)
Історія змін
Маркетинг ▶
  Метрики          (/metrics)
  Реклама          (/ads)
Склад ▶
  Складський облік (/warehouse)
  Поставки         (/deliveries)
Налаштування ▶
  Категорії товарів
  Методи доставки
  Методи оплати
  Статуси замовлень
  Постачальники           (/settings/suppliers)
  Адміни                  (/admins)
  Ролі
  Інформаційні сторінки ▶
    Політика конфіденційності  (/settings/info-pages/privacy)
    Умови використання          (/settings/info-pages/terms)
    Доставка та оплата          (/settings/info-pages/delivery)
    Питання та відповіді        (/settings/info-pages/faq)
    Повернення та обмін         (/settings/info-pages/returns)
  Шаблони Corel           (/products/corel)
  Конструктор ▶
    Кольори          (/settings/constructor/colors)
    Матеріали        (/settings/constructor/materials)
    Кольори друку    (/settings/constructor/print-colors)
    Шрифти           (/settings/constructor/fonts)
    Типи друку       (/settings/constructor/print-types)
    Емблеми          (/settings/constructor/emblems)
    Правила          (/settings/constructor/rules)
    Грамоти ▶
      Шаблони        (/settings/constructor/certificates/templates)
      Типи паперу    (/settings/constructor/certificates/paper-types)
      Шрифти         (/settings/constructor/certificates/fonts)
  Сповіщення             (/settings/notifications)
  Налаштування магазину  (/settings/app)
  Знижки та завдання ▶   (підменю)
    Акції                (/settings/promotions)
    Промокоди            (/settings/promo-codes)
    Завдання             (/settings/tasks)
```

## API ендпоінти (бекенд)

### Замовлення / Продукти / Юзери / Адміни
| Метод  | Шлях                                                  | Опис                                     |
|--------|-------------------------------------------------------|------------------------------------------|
| GET    | /api/v1/admin/orders                                  | Всі замовлення (paginated, фільтри status, source)|
| GET    | /api/v1/admin/orders/board                            | Дошка: колонки статусів із картками      |
| GET    | /api/v1/admin/orders/{id}                             | Деталі замовлення                        |
| PATCH  | /api/v1/admin/orders/{id}/status                      | Оновити статус                           |
| POST   | /api/v1/admin/orders/{id}/confirm                     | Підтвердити чернетку → 204               |
| GET    | /api/v1/admin/products                                | Всі продукти (фільтр hidden, пошук search)|
| PUT    | /api/v1/admin/products/{id}/variants                  | Група варіантів (productIds)             |
| PATCH  | /api/v1/admin/products/status                         | Статус багатьох товарів (ids, isDeleted) |
| GET    | /api/v1/admin/products/prices                         | Усі товари для сторінки цін              |
| PATCH  | /api/v1/admin/products/prices                         | Зберегти нові ціни (items: id, was, price)|
| GET    | /api/v1/admin/products/prices/changes                 | Останні масові зміни цін                 |
| GET    | /api/v1/admin/products/{id}                           | Деталі + images[]                        |
| POST   | /api/v1/admin/products                                | Створити продукт                         |
| PUT    | /api/v1/admin/products/{id}                           | Оновити продукт                          |
| DELETE | /api/v1/admin/products/{id}                           | Soft delete                              |
| POST   | /api/v1/admin/products/{id}/images                    | Завантажити фото (multipart, 10MB)       |
| DELETE | /api/v1/admin/products/{id}/images/{imageId}          | Видалити фото                            |
| PATCH  | /api/v1/admin/products/{id}/images/{imageId}/preview  | Встановити превʼю                        |
| GET    | /api/v1/admin/users                                   | Всі юзери (paginated)                    |
| GET    | /api/v1/admin/users/{id}                              | Деталі + orders[] + savedDesigns[]       |
| PATCH  | /api/v1/admin/users/{id}/info                         | Оновити fullName/phone                   |
| PATCH  | /api/v1/admin/users/{id}/verification                 | Оновити isEmailVerified/isNameVerified/isPhoneVerified |
| POST   | /api/v1/admin/users/{id}/send-activation-email        | Надіслати лист активації → 204           |
| POST   | /api/v1/admin/users/{id}/send-email                   | Надіслати кастомний лист (subject, body) → 204 |
| GET    | /api/v1/admin/designs                                 | Всі збережені дизайни (paginated, з state) |
| GET    | /api/v1/admin/designs/{id}                            | Деталі дизайну (з state + classes)       |
| DELETE | /api/v1/admin/designs/{id}                            | Soft delete дизайну → 204               |
| GET    | /api/v1/admin/badge-designs                           | Всі дизайни значків (paginated)          |
| GET    | /api/v1/admin/badge-designs/{id}                      | Деталі дизайну значка                    |
| DELETE | /api/v1/admin/badge-designs/{id}                      | Soft delete → 204                        |
| GET    | /api/v1/admin/badge-designs/by-user/{userId}          | Дизайни значків конкретного юзера        |
| GET    | /api/v1/admin/certificate-designs                     | Всі дизайни грамот (paginated)           |
| GET    | /api/v1/admin/certificate-designs/{id}                | Деталі дизайну грамоти                   |
| DELETE | /api/v1/admin/certificate-designs/{id}                | Soft delete → 204                        |
| GET    | /api/v1/admin/certificate-designs/by-user/{userId}    | Дизайни грамот конкретного юзера         |
| GET    | /api/v1/admin/admins                                  | Список адмінів (paginated, з role)       |
| GET    | /api/v1/admin/admins/{id}                             | Деталі адміна (з lastLoginAt + role)     |
| POST   | /api/v1/admin/admins                                  | Створити адміна (з roleId?)              |
| DELETE | /api/v1/admin/admins/{id}                             | Soft delete адміна                       |
| PATCH  | /api/v1/admin/admins/{id}/password                    | Змінити пароль → 204                     |
| PATCH  | /api/v1/admin/admins/{id}/info                        | Змінити fullName/email                   |
| GET    | /api/v1/admin/admins/{id}/security                    | 2FA, браузери, невдалі входи, посилання AI |
| GET    | /api/v1/admin/admins/{id}/logs?kind=                  | Журнал адміна: actions / logins / account |
| DELETE | /api/v1/admin/admins/{id}/assistant-tokens/{tokenId}  | Відкликати посилання AI → 204            |
| PATCH  | /api/v1/admin/admins/{id}/role                        | Змінити роль → AdminAdminDetailResponse  |
| GET    | /api/v1/admin/roles                                   | Список ролей                             |
| POST   | /api/v1/admin/roles                                   | Створити роль                            |
| PUT    | /api/v1/admin/roles/{id}                              | Оновити роль (SuperAdmin — заборонено)   |
| DELETE | /api/v1/admin/roles/{id}                              | Soft delete ролі (SuperAdmin — заборонено)|

### Категорії продуктів (новий модуль)
| Метод  | Шлях                                                            | Опис                                   |
|--------|-----------------------------------------------------------------|----------------------------------------|
| GET    | /api/v1/product-categories                                      | Публічний список категорій + підкатегорій |
| GET    | /api/v1/admin/product-categories                                | Адмін список                           |
| POST   | /api/v1/admin/product-categories                                | Створити категорію                     |
| PUT    | /api/v1/admin/product-categories/{id}                           | Оновити категорію                      |
| DELETE | /api/v1/admin/product-categories/{id}                           | Видалити категорію                     |
| POST   | /api/v1/admin/product-categories/{id}/subcategories             | Створити підкатегорію                  |
| PUT    | /api/v1/admin/product-categories/{catId}/subcategories/{id}     | Оновити підкатегорію                   |
| DELETE | /api/v1/admin/product-categories/{catId}/subcategories/{id}     | Видалити підкатегорію                  |

### Складський облік
| Метод  | Шлях                                        | Опис                                        |
|--------|---------------------------------------------|---------------------------------------------|
| GET    | /api/v1/admin/warehouse/stats               | Загальна статистика складу                  |
| GET    | /api/v1/admin/warehouse/categories          | Категорії складських товарів                |
| GET    | /api/v1/admin/warehouse/subcategories       | Підкатегорії складських товарів             |
| GET    | /api/v1/admin/warehouse/products            | Список товарів (paginated, фільтри)         |
| GET    | /api/v1/admin/warehouse/products/{id}       | Деталі: варіанти + транзакції               |
| POST   | /api/v1/admin/warehouse/products            | Створити складський товар                   |
| POST   | /api/v1/admin/warehouse/transactions        | Додати транзакцію (прихід/видача)           |

### Інформаційні сторінки
| Метод  | Шлях                                   | Опис                                          |
|--------|----------------------------------------|-----------------------------------------------|
| GET    | /api/v1/info/{slug}                    | Публічний — отримати сторінку за slug         |
| GET    | /api/v1/admin/info-pages               | Список всіх сторінок (адмін)                  |
| PUT    | /api/v1/admin/info-pages/{slug}        | Оновити вміст сторінки (адмін)                |

### Поставки та Постачальники
| Метод  | Шлях                                                          | Опис                                   |
|--------|---------------------------------------------------------------|----------------------------------------|
| GET    | /api/v1/admin/suppliers                                       | Список постачальників                  |
| POST   | /api/v1/admin/suppliers                                       | Створити постачальника                 |
| PUT    | /api/v1/admin/suppliers/{id}                                  | Оновити постачальника                  |
| DELETE | /api/v1/admin/suppliers/{id}                                  | Soft delete постачальника              |
| GET    | /api/v1/admin/deliveries                                      | Список поставок (paginated, фільтри)   |
| GET    | /api/v1/admin/deliveries/{id}                                 | Деталі поставки (з позиціями + історією прийому) |
| POST   | /api/v1/admin/deliveries                                      | Створити поставку                      |
| POST   | /api/v1/admin/deliveries/{id}/items/{itemId}/receive          | Прийняти позицію (часткове)            |
| POST   | /api/v1/admin/deliveries/{id}/receive-all                     | Прийняти всі позиції → 204             |

### Методи доставки
| Метод  | Шлях                                               | Опис                                          |
|--------|----------------------------------------------------|-----------------------------------------------|
| GET    | /api/v1/delivery-methods                           | Публічний список активних методів             |
| GET    | /api/v1/admin/delivery-methods                     | Адмін список усіх методів                    |
| GET    | /api/v1/admin/delivery-methods/{id}                | Деталі методу                                 |
| PUT    | /api/v1/admin/delivery-methods/{id}                | Оновити (isEnabled, settings, checkoutFields) |

### Дашборд
| Метод  | Шлях                                               | Опис                                          |
|--------|----------------------------------------------------|-----------------------------------------------|
| GET    | /api/v1/admin/dashboard/sales-by-category?period=  | Продажі за категоріями (week/month/year/all)  |
| GET    | /api/v1/admin/dashboard/metrics?from=&to=          | Метрики за дні (Київ, обидва включно)         |

### Конструктор — типи друку
| Метод  | Шлях                                          | Опис                              |
|--------|-----------------------------------------------|-----------------------------------|
| GET    | /api/v1/ribbon-print-types                    | Публічний список                  |
| GET    | /api/v1/admin/ribbon-print-types              | Адмін список                      |
| POST   | /api/v1/admin/ribbon-print-types              | Створити                          |
| PUT    | /api/v1/admin/ribbon-print-types/{id}         | Оновити                           |
| DELETE | /api/v1/admin/ribbon-print-types/{id}         | Soft delete                       |

### Конструктор — емблеми
| Метод  | Шлях                                          | Опис                              |
|--------|-----------------------------------------------|-----------------------------------|
| GET    | /api/v1/ribbon-emblems                        | Публічний список                  |
| GET    | /api/v1/admin/ribbon-emblems                  | Адмін список                      |
| POST   | /api/v1/admin/ribbon-emblems                  | Створити                          |
| PUT    | /api/v1/admin/ribbon-emblems/{id}             | Оновити                           |
| DELETE | /api/v1/admin/ribbon-emblems/{id}             | Soft delete                       |
| POST   | /api/v1/admin/ribbon-emblems/{id}/svg/left    | Upload SVG ліва (multipart)       |
| POST   | /api/v1/admin/ribbon-emblems/{id}/svg/right   | Upload SVG права (multipart)      |

### Контент сторінок
| Метод  | Шлях | Опис |
|--------|------|------|
| GET    | /api/v1/page-content/{slug} | Публічний — JSON контент сторінки |
| GET    | /api/v1/admin/page-content/{slug} | Адмін — читати контент |
| PUT    | /api/v1/admin/page-content/{slug} | Адмін — зберегти контент (JSON body) |
| POST   | /api/v1/admin/page-content/{slug}/images?field={key} | Завантажити фото → { url } |

**Slugs:** `home`, `about`, `catalog`, `constructors`, `events`, `contacts`
**Seeder:** `PageContentSeeder` ініціалізує дефолтний контент при старті бекенду

### Акції та Промокоди
| Метод  | Шлях | Опис |
|--------|------|------|
| GET    | /api/v1/admin/promotions | Список акцій |
| GET    | /api/v1/admin/promotions/{id} | Деталі акції |
| POST   | /api/v1/admin/promotions | Створити |
| PUT    | /api/v1/admin/promotions/{id} | Оновити |
| DELETE | /api/v1/admin/promotions/{id} | Soft delete |
| GET    | /api/v1/admin/promo-codes | Список промокодів |
| POST   | /api/v1/admin/promo-codes | Створити (Code — optional, null для task-only) |
| PUT    | /api/v1/admin/promo-codes/{id} | Оновити |
| DELETE | /api/v1/admin/promo-codes/{id} | Soft delete |

### Завдання
| Метод  | Шлях | Опис |
|--------|------|------|
| GET    | /api/v1/admin/tasks | Список завдань |
| POST   | /api/v1/admin/tasks | Створити |
| PUT    | /api/v1/admin/tasks/{id} | Оновити |
| DELETE | /api/v1/admin/tasks/{id} | Soft delete |
| GET    | /api/v1/tasks | Публічний список (авторизований — з прогресом, фільтрує виконані) |

### Аудит-лог
| Метод  | Шлях | Опис |
|--------|------|------|
| GET    | /api/v1/admin/audit-logs | Журнал дій (?entityType, entityId, adminId, action, from, to, page, pageSize) |

**Трековані сутності (27):** Order, Product, User, Admin, Role, Delivery, Supplier, ProductCategory, ProductSubcategory, StockProduct, DeliveryMethod, PaymentMethod, OrderStatus, NotificationTriggerConfig, RibbonColor, RibbonMaterial, RibbonPrintColor, RibbonFont, RibbonPrintType, RibbonEmblem, ConstructorIncompatibility, ConstructorForcedText, Promotion, PromoCode, UserTask, CorelFile, CorelTemplate
**Дії:** Create (snapshot scalar полів), Update (old→new змінених полів), Delete (soft-delete через IsDeleted flag)
**adminId=null** → "Система" (seeder/background); **adminId=0** → Super Admin
**Виключені поля:** PasswordHash, IsDeleted (повернення прихованого запису пишеться як «Статус: Прихований → Активний»), CreatedAt, UpdatedAt
**Constructor rule children**: ConstructorIncompatibilityTarget та ConstructorForcedTextValue мерджаться в parent-запис (SlugsB / Values: old→new) через `MergeChildChanges<T>` в AuditInterceptor
**NotificationTriggerConfig**: рядковий PK (TriggerType), entityId зберігається як 0 в audit logs

### Сповіщення адмінів
| Метод  | Шлях | Опис |
|--------|------|------|
| GET    | /api/v1/admin/notification-triggers | Конфіги тригерів |
| PUT    | /api/v1/admin/notification-triggers/{triggerType} | Оновити конфіг |
| GET    | /api/v1/admin/notification-triggers/recipients | Адміни + Super Admin (id=0) для вибору отримувачів |
| GET    | /api/v1/admin/notifications | Мої сповіщення (?limit=50) |
| GET    | /api/v1/admin/notifications/unread-count | Кількість непрочитаних |
| POST   | /api/v1/admin/notifications/{id}/read | Позначити прочитаним |
| POST   | /api/v1/admin/notifications/read-all | Позначити всі прочитаними |

### Чат (SignalR + REST)
| Метод  | Шлях                                            | Опис                                              |
|--------|-------------------------------------------------|---------------------------------------------------|
| GET    | /api/v1/admin/chats                             | Список розмов (ChatConversationListItem[])        |
| GET    | /api/v1/admin/chats/{id}/messages               | Повідомлення розмови (ChatMessageDto[])           |
| GET    | /api/v1/chat/my                                 | Розмова поточного юзера (GET або CREATE)          |
| GET    | /api/v1/chat/my/messages                        | Повідомлення поточного юзера                      |
| WS     | /hubs/chat?access_token=...                     | SignalR Hub (JWT via query string)                |

**SignalR Hub методи (клієнт → сервер):**
- `JoinConversation(conversationId)` — підписатись на групу `conversation:{id}`
- `SendMessage(conversationId, text)` — відправити повідомлення
- `MarkRead(conversationId)` — позначити прочитаними (тільки повідомлення від ІНШОЇ сторони)

**SignalR Hub події (сервер → клієнт):**
- `ReceiveMessage(ChatMessageDto)` — нове повідомлення в розмові
- `ConversationUpdated(ChatConversationListItem)` — оновлення розмови (для admin-групи)

**SignalR групи:**
- `admins` — всі підключені адміни (для `ConversationUpdated`)
- `conversation:{id}` — учасники конкретної розмови

### Конструктор — грамоти
| Метод  | Шлях                                                        | Опис                                          |
|--------|-------------------------------------------------------------|-----------------------------------------------|
| GET    | /api/v1/admin/certificate-templates                         | Список шаблонів                               |
| GET    | /api/v1/admin/certificate-templates/{id}                    | Деталі шаблону                                |
| POST   | /api/v1/admin/certificate-templates                         | Створити шаблон                               |
| PUT    | /api/v1/admin/certificate-templates/{id}                    | Оновити шаблон                                |
| DELETE | /api/v1/admin/certificate-templates/{id}                    | Soft delete                                   |
| POST   | /api/v1/admin/certificate-templates/{id}/image              | Upload PNG фону (multipart) → оновлений шаблон |
| PUT    | /api/v1/admin/certificate-templates/{id}/layout             | Зберегти конфіг зон (nativeOrientation, hasSecondSigner, hasAdditionalText, layoutJson) |
| GET    | /api/v1/admin/certificate-paper-types                       | Список типів паперу                           |
| POST   | /api/v1/admin/certificate-paper-types                       | Створити                                      |
| PUT    | /api/v1/admin/certificate-paper-types/{id}                  | Оновити                                       |
| DELETE | /api/v1/admin/certificate-paper-types/{id}                  | Soft delete                                   |
| GET    | /api/v1/admin/certificate-fonts                             | Список шрифтів                                |
| POST   | /api/v1/admin/certificate-fonts                             | Створити                                      |
| PUT    | /api/v1/admin/certificate-fonts/{id}                        | Оновити                                       |
| DELETE | /api/v1/admin/certificate-fonts/{id}                        | Soft delete                                   |

### Конструктор — правила
| Метод  | Шлях                                                        | Опис                                          |
|--------|-------------------------------------------------------------|-----------------------------------------------|
| GET    | /api/v1/constructor/rules                                   | Публічний — всі правила одним запитом         |
| GET    | /api/v1/admin/constructor-rules/incompatibilities           | Список несумісностей                          |
| POST   | /api/v1/admin/constructor-rules/incompatibilities           | Створити несумісність                         |
| PUT    | /api/v1/admin/constructor-rules/incompatibilities/{id}      | Оновити                                       |
| DELETE | /api/v1/admin/constructor-rules/incompatibilities/{id}      | Soft delete                                   |
| GET    | /api/v1/admin/constructor-rules/forced-texts                | Список правил фіксованого тексту              |
| POST   | /api/v1/admin/constructor-rules/forced-texts                | Створити                                      |
| PUT    | /api/v1/admin/constructor-rules/forced-texts/{id}           | Оновити                                       |
| DELETE | /api/v1/admin/constructor-rules/forced-texts/{id}           | Soft delete                                   |

## Типи даних (api/types.ts)

**Roles:**
- `RoleInfo` — id, name, color, isSuperAdmin, pages[]
- `RoleResponse` — + createdAt
- `CreateRoleRequest` / `UpdateRoleRequest` — name, color, pages[]
- `AdminAdminItem` / `AdminAdminDetail` — тепер мають `role?: RoleInfo`
- `CreateAdminRequest` — тепер має `roleId?: number | null`

**Система ролей:**
- 3 дефолтних ролі: **SuperAdmin** (isSuperAdmin=true, повний доступ), **Manager**, **Warehouse**
- `pages[]` — масив ключів сторінок: `dashboard`, `orders`, `products`, `users`, `designs`, `admins`, `warehouse`, `deliveries`, `history`, `settings.categories`, `settings.delivery-methods`, `settings.payment-methods`, `settings.order-statuses`, `settings.suppliers`, `settings.roles`, `settings.info-pages`, `settings.colors`
- SuperAdmin захищений від зміни/видалення на бекенді
- JWT містить claims: `roleId`, `roleName`, `roleColor`, `isSuperAdmin`, `pages` (JSON)
- `AuthStore` зберігає role в localStorage разом з JWT

**OrderStatus**: `Accepted | Production | Shipped | Delivered`

**Warehouse:**
- `StockMaterial`: `'Atlas' | 'Satin' | 'Silk'`
- `StockStatus`: `'in_stock' | 'low_stock' | 'out_of_stock'`
- `StockProductSummary` — subcategoryId/Name, categoryId/Name, hasColor, hasMaterial, totalStock, variantCount, status
- `StockProductDetail` — variants[], transactions[]
- `StockVariantResponse` — id, material, color, currentStock (обчислений)
- `StockTransactionResponse` — deliveryItemId?, deliveryId?, orderId?, orderNumber?, orderCreatedAt?, type, quantity, date, note
- `CreateStockTransactionRequest` — productId, material, color, type, quantity, date, note, orderId?

**Deliveries:**
- `DeliveryStatus`: `'pending' | 'partial' | 'received'`
- `DeliverySummary` — number, supplierName?, expectedDate, status, itemCount, totalExpectedQty, totalReceivedQty
- `DeliveryDetail` — + items: DeliveryItemResponse[]
- `DeliveryItemResponse` — productName, subcategoryName, categoryName, hasColor, hasMaterial, material, color, expectedQty, receivedQty, receivedAt?, **receiveHistory: ReceiveTransactionInfo[]**
- `ReceiveTransactionInfo` — id, quantity, date, note, createdAt
- `SupplierResponse` — name, contactPerson?, phone?, email?, taxId?, address?, notes?

**Designs:**
- `RibbonClassGroup` — className, names (імена через `\n`)
- `RibbonState` — mainText, school, comment, printType, color, material, textColor, extraTextColor, font, emblemKey, **classes: RibbonClassGroup[]**
- `AdminSavedDesignItem` — id, designName, savedAt, userId, userFullName, userEmail?, **state: RibbonState**
- `AdminSavedDesignDetail` extends Item (повертається з GET /:id)
- `RibbonState.classes` зберігається як JSON-масив у полі `State` таблиці `SavedDesigns`
- Відображення: `RibbonEditorPreview` отримує `names` як `string[]` (flatMap по classes)
- `BadgeDesignState` — sizeId, photoUrl, photoTransform {scale,x,y,rotation}, topText, bottomText, textColorId, fontSlug, fontSize, comment
- `AdminSavedBadgeDesignItem` — id, designName, savedAt, userId, userFullName, userEmail?, state: BadgeDesignState
- `BadgeTextColorResponse` — id, name, hex, priceModifier
- `BadgeFontResponse` — id, name, slug, fontFamily
- `BadgeImageResponse` — id, name, imageUrl

**Certificate Constructor:**
- `CertificateZoneRect` — x, y, width, height
- `CertificateZoneKey` — 'title'|'name'|'bodyText'|'organization'|'year'|'signerName'|'signerTitle'|'signer2Name'|'signer2Title'|'additionalText'
- `CertificateOrientationLayout` — Record<CertificateZoneKey, CertificateZoneRect>
- `CertificateLayoutConfig` — { portrait: CertificateOrientationLayout, landscape: CertificateOrientationLayout }
- `CertificateTemplateResponse` — id, name, slug, imageUrl, priceModifier, isActive, sortOrder, nativeOrientation, hasSecondSigner, hasAdditionalText, layoutJson
- `SaveCertificateTemplateLayoutRequest` — nativeOrientation, hasSecondSigner, hasAdditionalText, layoutJson
- `CertificatePaperTypeResponse` — id, name, slug, priceModifier, isActive, sortOrder
- `CertificateFontResponse` — id, name, slug, fontFamily, priceModifier, isActive, sortOrder
- `CertificateDesignState` — templateId, paperTypeId, orientation, title, bodyText, organization, year, signerName, signerTitle, signer2Name, signer2Title, additionalText, fontId, comment
- `AdminCertificateDesignItem` — id, designName, savedAt, userId, userFullName, userEmail?, state: CertificateDesignState
- `layoutJson` зберігається в БД як JSON-рядок `{ portrait: {...zones}, landscape: {...zones} }`; парситься на клієнті через `JSON.parse` з fallback на дефолтні значення
- Дефолтні позиції зон задані в `CertificateTemplateEditPage` як `DEFAULT_LANDSCAPE` / `DEFAULT_PORTRAIT` константи

**Users (гостьові користувачі + верифікація):**
- `AdminUser` — id, isGuest, email: string | null, fullName, phone?, createdAt, ordersCount, **isEmailVerified, isNameVerified, isPhoneVerified**, **hasGoogleId**
- `AdminUserDetail` — + orders[], savedDesigns[], + всі verification поля, **hasGoogleId**
- `PatchUserInfoRequest` — fullName?, phone?
- `PatchUserVerificationRequest` — isEmailVerified?, isNameVerified?, isPhoneVerified?
- `SendUserEmailRequest` — subject, body
- Гостьовий юзер: `isGuest=true`, `email=null`, `passwordHash=null` — створюється автоматично при замовленні без акаунту
- Реєстрація завжди створює новий акаунт і забирає номер телефону в гостя. Замовлення гостя переходять лише за токеном пристрою або підтвердженим email
- `FindOrCreateGuestUserAsync(phone, fullName)` — логіка в `OrderService`: знаходить або створює гостя за телефоном
- Унікальний індекс на `Phone` (partial: `WHERE Phone IS NOT NULL`) — гарантує один запис на номер

**Product Categories (нова система):**
- `ProductCategoryResponse` — id, name, order, subcategories[]
- `ProductSubcategoryResponse` — id, categoryId, name, order
- `SaveProductCategoryRequest` / `SaveProductSubcategoryRequest` — name, order
- `AdminProduct.categoryId/categoryName/subcategoryId?/subcategoryName?` — замінили старий enum `Category`
- `SaveProductRequest.categoryId` + `subcategoryId?` (замість string category)
- Категорії: Стрічки (1), Медалі (2), Грамоти (3), Аксесуари (4), Значки, Дзвоники, Прапорці та прапори, Кубки. Назви «Стрічки», «Медалі», «Грамоти», «Значки» не змінювати: від них залежать іменна ціна, малюнки товарів на сайті й набори характеристик
- Категорії й підкатегорії без товарів на сайті не показуються
- Підкатегорія «Інші стрічки» має ID 0: порівнювати з `null`, а не перевіряти на «порожньо»

**Sales by Category (дашборд):**
- `SalesByCategoryResponse` — categories: SalesCategoryEntry[]
- `SalesCategoryEntry` — id, name, totalSold, topProducts[], subcategories[]
- `SalesSubcategoryEntry` — id, categoryId, name, totalSold, topProducts[]
- `SalesProductEntry` — name, quantity
- `SalesCategoryPeriod` = `'week' | 'month' | 'year' | 'all'` (в api/dashboard.ts)

**Delivery Methods:**
- `DeliveryCheckoutField` — key, label, type ('input'|'select'), required, isEnabled, optionsJson (рядок JSON для підвантаження опцій)
- `DeliveryMethodResponse` — id, name, slug, isEnabled, settings (JSON рядок), checkoutFields[]
- `UpdateDeliveryMethodRequest` — isEnabled, settings, checkoutFields[]
- Два фіксованих методи: **Нова Пошта** (slug='nova-poshta', id=1), **Укрпошта** (slug='ukrposhta', id=2)
- Orders.DeliveryMethodId — FK на DeliveryMethods (замінив старий enum DeliveryMethod у DeliveryInfo)
- `AdminDeliveryResponse` тепер має `method` (slug), `methodName` (назва), `postalCode`

**Ribbon Print Types (конструктор):**
- `RibbonPrintTypeResponse` — id, name, slug, priceModifier, isActive, sortOrder
- `SaveRibbonPrintTypeRequest` — name, slug, priceModifier, isActive, sortOrder

**Ribbon Emblems (конструктор):**
- `RibbonEmblemResponse` — id, name, slug, svgUrlLeft (MinIO URL або null), svgUrlRight (MinIO URL або null), isActive, sortOrder (номер, не змінюється), position (місце у списку)
- `SaveRibbonEmblemRequest` — name, slug, isActive, position?
- SVG зберігається в MinIO: `emblems/{id}-left.svg` / `emblems/{id}-right.svg`
- Завантаження через `uploadRibbonEmblemSvg(id, 'left' | 'right', File)` — FormData multipart

**InfoPage:**
- `InfoPageResponse` — id, slug, title, content (markdown), order, updatedAt
- `UpdateInfoPageRequest` — title, content
- Фіксовані slug: `privacy`, `terms`, `delivery`, `returns` (посилання на неї вказано в Google Merchant Center), `faq` (питання починаються з `###`, з них сайт робить розмітку FAQPage)
- У тексті працює `{{ключ}}` будь-якого публічного налаштування і ціна за кілька штук: `{{price_ribbon_named_bulk*25}}`
- Сторінки засіваються `InfoPageSeeder` при першому старті бекенду (якщо таблиця порожня)
- Контент — Markdown; рендериться через `react-markdown` на клієнтському фронті

**Constructor Rules (правила конструктора):**
- Види друку: основний фольга. Плівку ховають на сезон вимикачем у «Типи друку». 3Д буває лише на синіх, синьо-жовтих і білих стрічках, інші кольори заборонені правилом `printType 3d → color` (новий колір стрічки теж додати туди, якщо 3Д на ньому немає). Імена на 3Д доклеюють плівкою
- `ConstructorIncompatibilityResponse` — id, typeA, slugA, typeB, isWarning, message, slugsB: string[]
- `SaveConstructorIncompatibilityRequest` — typeA, slugA, typeB, isWarning, message, slugsB[]
- `ConstructorForcedTextResponse` — id, triggerType, triggerSlug, targetField, message, values: string[]
- `SaveConstructorForcedTextRequest` — triggerType, triggerSlug, targetField, message, values[]
- `ConstructorRulesResponse` — incompatibilities[], forcedTexts[]
- `typeA/typeB/triggerType` — одне з: `'printType' | 'material' | 'font' | 'textColor' | 'color' | 'emblem'`
- `targetField` — `'mainText' | 'school'`
- `isWarning=false` → кнопка disabled + tooltip; `isWarning=true` → кнопка активна, але показує попередження

**Chat (онлайн чат):**
- `ChatSenderType` enum — `User | Admin` (зберігається як int в БД)
- `ChatMessageDto` — id, conversationId, senderType ('User'|'Admin'), senderId, text, sentAt, isRead
- `ChatConversationListItem` — id, userId, userFullName, userEmail?, lastMessageText?, lastMessageAt?, unreadCount
- `ChatConversation` entity — UserId FK, LastMessageAt, IsClosedByAdmin, Messages[]
- `ChatMessage` entity — ConversationId FK, SenderId, SenderType, Text, SentAt, IsRead
- `MarkMessagesReadAsync(conversationId, readBy)` — позначає як прочитані тільки повідомлення від ІНШОГО sender-а

## Особливості реалізації

**Система сповіщень адмінів:**
- SignalR подія `ReceiveAdminNotification` приходить у групу `admin:{id}` (Super Admin — `admin:0`)
- `ChatStore.connect()` реєструє обробник → `notificationsStore.handlePush(dto)`
- `NotificationsStore` зберігає `unreadCount` + список; `load()` запитує REST при вході
- `NotificationsPopover` рендериться в header поруч з іменем адміна; Badge показує unreadCount
- Тригери: `new_order`, `order_status_changed`, `order_status_changed:{statusName}` (sub-тригери), `new_user`
- Шаблони `{{variable}}` підставляються на бекенді; доступні змінні відображаються в MetadataTable у drawer
- Super Admin (id=0): тільки real-time push через SignalR, без запису в БД (немає рядка в таблиці Admins)
- Email відправляється через `SendRawEmailAsync` якщо `EmailEnabled=true`; Telegram надсилає бот (черга `TelegramMessages` на бекенді), отримувачами можуть бути лише адміни, які його під'єднали. Порожній шаблон: текст складає бекенд. У групи бот не пише, `telegramGroupEnabled` завжди false

**URL-based drawer opening (`?openId=X`):**
- Всі сторінки з drawer-редагуванням підтримують URL-параметр `?openId=X` — після завантаження даних автоматично відкривається drawer для запису з відповідним ID
- Паттерн: `const initialOpenId = useRef(searchParams.get('openId'))` → після fetch знаходить item за ID, викликає `openEdit(item)`, очищає ref та URL (`setSearchParams({}, { replace: true })`)
- CategoriesPage: також `?openSubcatId=X` — знаходить батьківську категорію, встановлює `selectedCategory`, відкриває sub-drawer
- HistoryPage використовує `Link` (React Router) а не `<a href>` для навігації до сутностей
- Всі таблиці мають колонку `ID` (width: 70px) як першу колонку

**SalesByCategoryBlock (Block 9 дашборду)** — двоярусна кругова діаграма Recharts:
- Внутрішнє кільце = категорії, зовнішнє = підкатегорії (вирівняні за кутом до батьківської категорії)
- При наведенні на сектор — ліва панель показує заголовок (назва + кількість шт.) + топ 10 продуктів
- За замовчуванням ліва панель показує топ підкатегорій з progress-bar
- Перемикач періоду: Тиждень / Місяць / Рік / Весь час
- `CAT_COLORS` / `CAT_COLORS_LIGHT` — 6 кольорів для внутр/зовн кілець
- `HoverState` = `{ type: 'category' | 'subcategory'; id: number } | null`

**ProductEditPage** — категорія завантажується з API (`getProductCategories`), при зміні категорії — cascading reset підкатегорії.

**DesignDetailPage** — превью `RibbonEditorPreview` отримує всі імена через `flatMap` по `state.classes`, перший клас передається як `className`. Email користувача — `Link` на `/users/:id`.

**WarehousePage** — `TransactionListItem` має дві частини після кількості:
- Колонка "Поставка/Замовлення" (ширина 120px): посилання на `/deliveries/:id` або `/orders/:id` з номером і датою
- Колонка "Нотатка": залишок тексту

**DeliveryDetailPage** — кнопка "і" (InfoCircleOutlined) у діях кожної позиції відкриває Drawer з Timeline прийомів (дата, кількість, нотатка).

**TransactionDrawer** (outcome) — необов'язковий Select "Замовлення" внизу форми: завантажує 100 останніх замовлень, показує номер + дату (secondary style через `optionRender`).

**RulesPage (Scratch-like UI):**
- Дві вкладки: Несумісності / Фіксований текст
- Кожне правило — картка з горизонтальними Select-ами: `Якщо [поле] = [slug] → [недоступні|попередження] [поле]:`
- Slug-опції для кожного типу завантажуються з відповідного ribbon API при завантаженні сторінки
- Збереження per-card (не глобальна кнопка); від'ємні ID для нових (ще не збережених) правил

**CertificateZoneEditor — масштабування дошки:**
- Зовнішній контейнер фіксований 640×500px — не змінює розмір при перемиканні орієнтації
- Внутрішній div з `transform: scale(scale); transformOrigin: top left` де `scale = min(640/canvasW, 500/canvasH)`
- Альбомна (640×453): scale≈1; Книжкова (453×640): scale≈0.78
- `CertificateZoneEditor` приймає `scale` prop; `handleMouseMove` ділить `dx/dy` на `scale` для коректних координат зон

**CertificatePreview canvas — рендер тексту:**
- Кожна текстова зона використовує `ctx.save(); ctx.beginPath(); ctx.rect(zone.x, zone.y, zone.width, zone.height); ctx.clip()` перед fillText — текст не виходить за межі зони
- Декоративні лінії (підкреслення заголовку, лінії підписантів) малюються в окремих save/restore блоках БЕЗ кліпування (вони навмисно виходять за межу зони)
- Той самий алгоритм ротації фону що у `CertificateEditorPreview` на frontend

**ChatPanel + FloatingChat (чат):**
- `ChatPanel` — shared компонент; ліва панель = список розмов (Avatar + ім'я + preview + unread badge); права панель = повідомлення + textarea input
- `FloatingChat` — `useLocation()` → `if (pathname === '/chats') return null`; overlay 520px wide; кнопка expand → `navigate('/chats')`; singleton `chatStore` використовується одночасно ChatsPage і FloatingChat
- `ChatsPage` — `margin: '0 -28px -24px'` для ChatPanel щоб притиснути до країв сторінки
- `chatStore.connect()` викликається в `AdminLayout` `useEffect` при монтуванні; `chatStore.unreadCount` — computed (sum unread по conversations)

**Товари через Excel** (`ProductsPage`, `ProductImportModal`): браузер лише читає файл у рядки клітинок (`utils/readSheets.ts`), а назви колонок, перевірки й порівняння з сайтом живуть на бекенді (`ProductSheetService`, правила в його CLAUDE.md). Той самий запит без `save` показує зміни, з `save` зберігає рядки без помилок. Фото додаються після збереження по одному: за посиланням або файлом, який людина вибрала у вікні імпорту (назва як у таблиці). Статуси товару в `constants/productStatus.ts`: «Прихований» (`isDeleted`) не видно на сайті, «Видалений» (ще й `isRemoved`) не видно і в списку, його показує прапорець «Показати видалені». Повернути можна будь-коли.

**Перехід між товарами** (`ProductNeighbors`, стрілки біля ID на сторінці товару): сусідні за ID товари з фільтром і пошуком, вибраними в списку. Незбережені зміни пропонує зберегти. Нове поле поза `Form` на цій сторінці має викликати `setChanged(true)`.

**Масова зміна статусу товарів** (`BulkStatusBar`): вибір зберігається між сторінками, скидається зі зміною фільтра за статусом і після дії. «Вибрати всі» бере всі товари за фільтром. Клас `bulk-bar` у `phone.css` тримає панель на екрані під час прокрутки.

**Масова зміна цін** (`/products/prices`, кнопка «Ціни» в товарах або «Змінити ціни» для вибраних): фільтр → правило → нові ціни в таблиці → перевірка → збереження. Рахує браузер (`utils/prices.ts`: `countPrice`, `findProducts`), сервер лише перевіряє. Правило діє на відмічені рядки, а без відмічених на всі знайдені. Рахується від ціни на сайті, тому повторне правило замінює попереднє, а прапорець «від уже нової ціни» додає до нього. Округлення ніколи не робить ціну нижчою при піднятті й вищою при зниженні. «Повернути старі ціни» кладе їх у таблицю, а не зберігає одразу; товари, чию ціну потім ще змінювали, пропускає. Перед збереженням попереджає про зміни від 30 % і про стрічки, що втрачають або отримують гуртову ціну (вона є лише в стрічок рівно за ціною іменної). Іменні й гуртові ціни тут не міняються, вони в «Ціни на стрічки».

**Превʼю в каталозі** (`PreviewEditor`, `PreviewCard`, `constants/previewShape.ts`): на сторінці товару кнопка «Налаштувати превʼю» вибирає форму (стандартна 3:2 або широка 5:1 на весь рядок, для стрічок) і частину головного фото. Зберігається одразу (`PUT /admin/products/{id}/preview`), зона в частках фото від 0 до 1. Пропорції ті самі, що в `ProductPicture.css` магазину: міняти в обох місцях, вибрані раніше зони після цього треба вибрати знову. Інше головне фото скидає зону, форма лишається.

**Наявність, артикул, вага** (сторінка товару): «Немає в наявності» лишає сторінку на сайті, але замовити товар не можна; «В наявності» прибирає з неї строк виготовлення. Назви в `constants/productAvailability.ts`. Артикул у кожного товару свій, за ним шукає список товарів, він видно в замовленні й на сайті. Вага й розміри однієї запакованої штуки: з них сервер рахує посилку (`order.parcel`), і `WaybillCard` підставляє її в накладну. Якщо в якомусь товарі замовлення їх немає, лишаються звичайні 2 кг і 30×20×12.

**Варіанти** (`VariantsCard`, у списку товарів кнопка «Об'єднати у варіанти»): окремі товари однієї групи, між якими покупець перемикається на сторінці. Зберігаються одразу, `PUT /admin/products/{id}/variants` задає всю групу. Назви кнопок беруться з характеристик «Напис», «Зображення», «Оздоблення», «Колір», «Матеріал», «Колір напису», «Розмір», «Особливості», «Емблема», «Ширина», «Довжина», «Діаметр», а найперше з «Варіант»: це назва, яку задають самі, щоб був один ряд кнопок (список у `ProductVariants.cs` бекенду), тому там мають бути різні значення. У каталозі група має одну картку: популярний варіант або той, що доданий першим, далі раз на 8 секунд картка показує наступний (в наявності й з фото). Стрічки згруповано так: один текст (хлопець і дівчина разом), один рік, один вид друку. Значки: один текст, окремо з бантом і без. Дзвоники: однаковий виріб, різні колір, оздоблення або діаметр. Прапорці й аксесуари: однаковий виріб, з написом і без разом.

**Шаблони Corel** (`pages/corel/`, право `products`): файли `.cdr` майстерні, у яких адмін обводить стрічки рамкою. Як у Corel, береться лише те, що лежить у рамці повністю; рамка, яка зачіпає вже вибране, змінює цей самий шаблон, інша починає новий. Імʼя, клас і школу `utils/corelTemplate.ts` знаходить за написами-зразками («Прізвище ім'я», «11 клас», «Ваш ліцей»), назву за номером ліворуч («№12»), і за цим номером пропонує товари. Кнопка «Файл Corel» (`components/corel/CorelButton.tsx`) є в позиції замовлення, коли `item.hasCorel`, і в дизайні стрічки. Файл складає бекенд (правила в його CLAUDE.md), картинки приходять з авторизацією, тому їх показує `CorelPicture`, а не звичайний `<img>`. Шрифти на картинці залежать від комп'ютера, у файлі вони з шаблону.

**Безкоштовна доставка**: `order.freeDelivery` фіксується при створенні замовлення, у формі накладної вона обирає «Доставку платить: Магазин». Способи оплати вмикаються в «Методи оплати» (накладний платіж зараз вимкнено).

**Телефон і малий екран (до 1100px)**: спільні правила в `src/phone.css`: меню в бічній панелі (кнопка в шапці), таблиці прокручуються всередині себе, поля форм одне під одним. Класи для сторінок: `phone-stack` (блоки поруч стають один під одним), `phone-hide`, `phone-show`. Перший блок сторінки (заголовок і кнопки) переноситься на кілька рядків сам. Перетягування зон грамоти працює лише мишкою, на телефоні координати вписують у поля.

**Джерело й чернетки**: `order.source` (назви в `ORDER_SOURCES`, `api/orders.ts`), фільтр у списку замовлень. Замовлення від AI-помічника (`isDraft`) чекає кнопки «Підтвердити» (`ConfirmDraftButton`); до того його немає в загальному списку, на дошці й у статистиці, видно за джерелом «AI-помічник» або за статусом. Статус чернетки (`status.isDraft`) у списках вибору не показувати.

**Дошка замовлень**: `pages/orders/OrderBoardPage.tsx`, перетягування без бібліотек, для телефона й клавіатури є меню на картці. Порядок задає сервер: спершу з отриманою передоплатою, далі найстаріші; завершені видно 2 тижні. Перед перенесенням у «Виробництво» й «Відправлено» питає підтвердження, бо покупцю йде лист. Оновлюється раз на хвилину.

**Метрики** (`/metrics`, право `dashboard`): `pages/metrics/MetricsPage.tsx`, `api/metrics.ts`. Замовлення за джерелом, звідки приходять на сайт (реклама Google окремо, `google_ads`; `order.fromAd`: натискали на рекламу за 30 днів до замовлення), чернетки від AI (створено, підтверджено, оплачено), виклики інструментів MCP, перевірка імен. Лічильники відвідувань і викликів працюють з 29.12.2026, раніших даних немає. «Шлях до покупки» (`StepsCard`) рахує відвідування за кроками з 01.01.2027. Блок «Пошук Google» (`GoogleSearchCard`) вантажиться окремо, дані із Search Console. Новий інструмент MCP: додати назву в `TOOLS`. Підсумок сезону: наприкінці травня, період «Сезон 2027».

**Реклама Google** (`/ads`, право `ads`): `pages/ads/`, `api/ads.ts`, назви станів і області в `constants/ads.ts`. Кампанії живуть у Google Ads, бекенд лише передає (`AdsService`). Одна кампанія тут це одна група з одним оголошенням; складніші, зроблені в Google Ads, мають `isEditable: false`, у них змінюються лише бюджет і стан. Нова кампанія завжди зупинена. Місячний ліміт (без ПДВ) змінює лише SuperAdmin. Оплатити чи додати картку через API не можна, тому кнопка «Оплата в Google».

**Облік оплати**: `pages/orders/PaymentCard.tsx` (записати й видалити оплату), `PaymentTag.tsx` (позначка в списку й деталях), прапорець «Чекає оплати» у списку замовлень. Післяплата в новій накладній дорівнює неоплаченому залишку, для повної оплати на рахунок вона 0. Реквізити: група `payment` у «Налаштування магазину».

**Листи покупцю**: рядок «Листи» в картці «Покупець» показує, що й коли надіслано (`order.customerEmails`). Лист про оплату вимикається прапорцем у формі оплати, про виробництво й відправлення йде сам при зміні статусу.

**Посилка Укрпошти**: `pages/orders/UkrposhtaCard.tsx`, дані для бланка з кнопками копіювання й поле номера. Після збереження сервер сам ставить «Відправлено» і пише покупцю.

**Самовивіз у Вінниці**: `pages/orders/PickupCard.tsx`. Накладної немає, «Відправлено» означає, що замовлення готове: покупцю йде лист, що його можна забирати. Адресу й години вписують у «Налаштування магазину» → «Самовивіз: адреса й години», бачить їх лише покупець із таким замовленням. Вимкнути: «Методи доставки».

**Ціни на стрічки**: «Налаштування магазину» → «Ціни на стрічки». Готові стрічки з каталогу без імені коштують стільки, скільки вказано в товарі, з іменем більшу з двох цін: свою або іменної. Для стрічки рівно за ціною іменної (100 атлас, 175 сатин) діє й гуртова ціна. На стрічках «без напису» імен немає.

**Кольори товарів**: `constants/productColors.ts`, той самий список у `ProductColors.cs` бекенду й у магазині.

**Накладна Нової Пошти**: `pages/orders/WaybillCard.tsx` у деталях замовлення (створити, етикетка, оновити статус, видалити), `api/waybills.ts`. Відправник, вид післяплати й перевірка ключа: `pages/settings/NovaPoshtaSenderCard.tsx`. Пошук міста й відділення: `components/nova-poshta/NovaPoshtaPointSelect.tsx`. `apiFetch` кидає помилку з текстом від сервера, його можна показувати користувачу.

Тригер `parcel_refused` («Покупець не забрав посилку») налаштовується в `NotificationsPage`.

**Чат після обриву**: `ChatStore.start()` під'єднується знову, входить у відкриту розмову і довантажує пропущене. Повідомлення стають прочитаними, лише коли панель чату на екрані (`panelShown`/`panelHidden`).

**Чат, старі повідомлення**: сервер віддає по 200 (`?before=ID`), кнопка «Показати попередні» в `ChatPanel`.

**Файли в чаті**: скріпка, вставка з буфера або перетягування в розмову, до 10 файлів по 10 МБ. Файли віддає лише API з токеном, тому `ChatFile` завантажує їх запитом і показує через `blob:`, а не посиланням; фото вантажаться, коли їх видно. Те, що покупець надіслав у Telegram-боті, теж видно тут.

**Завдання**: коли покупець виконав завдання, бекенд сам надсилає йому лист і повідомлення в Telegram про знижку. Окремих налаштувань для цього немає.

**Емблеми в замовленнях і дизайнах**: `hooks/useRibbonEmblems.ts` дає список разом із прихованими й видаленими та назву за номером (`emblemKey` = `sortOrder`). Сталого списку емблем у коді немає. Номер 5 це емблема 3Д-друку: ліва й права картинки різні й ширші за інші (`EMBLEM_3D` у `RibbonEditorPreview.tsx`, числа ті самі, що в магазині).

**Шрифти конструктора**: назву й `font-family` беріть із `useRibbonFonts` (він і підключає Google Fonts), список `FONTS` лише запасний. Новий шрифт: безкоштовний, з українськими літерами (ґ, є, і, ї), тоді пара до шрифту майстерні в `WorkshopFont` і ширина у `font-widths.json` бекенду.

**SVG-емблеми**: перед вставкою на сторінку проходять через `utils/cleanSvg.ts`.

## Правила ID

**Всі ID завжди `bigint`**: DB: `BIGINT` | Backend C#: `long` | Frontend TypeScript: `number`

## Команди

```bash
npm run dev      # http://localhost:5174
npm run build    # TypeScript check + Vite build
npm run lint     # ESLint
```

## Конфігурація

- Копіюй `.env.example` → `.env` і заповни `VITE_API_URL`
- `vercel.json` — SPA rewrites для Vercel деплою

## Деплой

Окремий проект на Vercel: `https://admin.vypusk.com.ua` (стара адреса `vypusknyk-plus-admin-phi.vercel.app` перенаправляє сюди, `vercel.json`). `VITE_API_URL` у Vercel env vars: `https://api.vypusk.com.ua`.

**Домен** `vypusk.com.ua` куплено в HOSTiQ, DNS з 30.12.2026 в Cloudflare (акаунт власника). Стара адреса API `75.119.152.4.sslip.io` вимкнена 30.12.2026 (відповідь 410), nginx лише перенаправляє з неї `/storage/` на новий домен, для старих посилань на картинки. Тому вона лишається в `img-src` CSP.

**Заголовки безпеки** (CSP та інші) у `vercel.json`. Нова зовнішня адреса (шрифт, скрипт, картинки) або новий домен API не запрацює, доки її не додати в CSP. Вбудовані скрипти заборонені.

## Деплой бекенду

Push у `main` репозиторію `vypusknyk-plus-backend` автоматично збирає образ і оновлює прод через GitHub Actions. Вручну нічого запускати не треба. Міграції застосовуються при старті API.

## Права ролей

- Бекенд перевіряє права на кожному адмін-ендпоінті (`[AdminPage("ключ")]`), меню лише ховає зайве.
- `authStore.canOpen(key)`: перевірка права на фронті; `AdminLayout` показує 403 замість сторінки без доступу.
- Нова сторінка: додати `pageKey` у меню `AdminLayout`, чекбокс у `RolesPage` і атрибут на контролер бекенду.
- Додаткові ключі: `chats`, `ads`, `settings.promotions`, `settings.notifications`, `settings.app`.

**Рядки журналу** (`components/audit/AuditCells.tsx`, `constants/auditLog.ts`): спільні для «Історії змін» і сторінки адміна. Нова сутність журналу: адреса в `ENTITY_ROUTE`.

## Вхід адміна

- **Двофакторний вхід** (`components/security/SecurityDrawer.tsx`, щит у шапці, `api/twoFactor.ts`): кожен адмін вмикає сам. `authStore.login` повертає `'code'`, коли потрібен код із застосунку або резервний.
- Втрачений телефон: SuperAdmin скидає двофакторний вхід на сторінці адміна. Для головного адміна з `.env` (ID 0) див. CLAUDE.md бекенду.
- Пароль адміна від 12 символів, для зміни свого потрібен поточний. Зміна пароля або ролі закриває сесії цього адміна.
- **Telegram** (`components/security/TelegramDrawer.tsx`, літачок у шапці, `api/telegram.ts`): кожен адмін сам під'єднує свій Telegram до бота магазину (окремий проект `vypusknyk-plus-bot`), для цього потрібен пароль. Посилання діє 10 хвилин і один раз. Права в боті ті самі, що в ролі, паролів, ролей і налаштувань там немає. Після зміни пароля чи ролі від'єднується. Дії з бота в «Історії змін» мають позначку «(через Telegram)». Поки на сервері не вказано ключ бота, вікно каже, що бот не налаштований.
- **Claude і ChatGPT** (`components/security/AssistantDrawer.tsx`, робот у шапці, `api/mcpTokens.ts`): кожен адмін сам створює посилання-ключ для AI-помічника, для цього потрібен пароль. Показується один раз. Права ті самі, що в ролі, паролів, ролей і налаштувань серед інструментів немає. Перестає діяти після зміни пароля чи ролі або через 90 днів без використання. Дії помічника в «Історії змін» мають позначку «(через AI)». Товари помічник додає лише прихованими, статус «Активний» вибирає людина. Новий інструмент: назва в `TOOLS` (`MetricsPage`) і речення в тексті цього вікна.
- Входи й невдалі спроби є в «Історії змін», про новий пристрій (`admin_device` у localStorage) іде лист.

## Nginx — WebSocket для SignalR

SignalR потребує спеціального блоку в nginx.conf для `/hubs/` шляху:

```nginx
location /hubs/ {
    proxy_pass http://api:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_cache_bypass $http_upgrade;
}
```

Рядок `X-Forwarded-For $remote_addr` потрібен і в `location /`: за ним API рахує ліміт запитів на адресу. Не міняти на `$proxy_add_x_forwarded_for`.

Окремий блок `location ~* ^/mcp/admin` пише журнал без шляху: в адресі особистий ключ адміна. Не прибирати.

Без блоку `/hubs/` WebSocket handshake падає і SignalR не може підключитись. Конфіг редагується вручну на сервері (`/etc/nginx/sites-available/vypusknyk`).

## Бекенд — важливі патерни

- **Global query filters** (`!e.IsDeleted`) на: User, Order, OrderItem, SavedDesign, CartItem, Product, Admin, **Supplier, Delivery**. При Include навігації з query filter — обов'язково завантажувати через окремий запит з `IgnoreQueryFilters()` щоб уникнути null.
- **apiFetch** — перевіряє `res.status === 204` перед `res.json()`. Ендпоінти що повертають "порожній успіх" мусять повертати 204, не 200.
- **Гостьові юзери** — `User.Email` і `User.PasswordHash` є nullable. Гості не можуть логінитись (`LoginAsync` фільтрує `!u.IsGuest`). Реєстрація з тим самим телефоном створює новий рядок, номер переходить до нього, замовлення лишаються за гостем.
- **SignalR JWT** — токен передається через query string `?access_token=` (не Authorization header). В `Program.cs` потрібен `JwtBearerEvents.OnMessageReceived` для читання з `context.Request.Query["access_token"]`.
- **ChatHub авторизація** — `IsAdmin()` перевіряє `Context.User.IsInRole("Admin")`; admin JWT має role claim "Admin", user JWT — ні.
- **Idempotent migrations** — для production де міграції могли частково застосуватись: використовувати `IF EXISTS`/`IF NOT EXISTS`/`ON CONFLICT DO NOTHING` замість EF Core `DropIndex`/`CreateTable`/`InsertData`.

## Клієнтський фронт (vypusknyk-plus-frontend) — Chat

- `src/stores/ChatStore.ts` — клас (не singleton), доданий до `RootStore`; `connect()` бере токен через `getToken()` з `src/api/token.ts`; `open()` → `unreadCount=0` + invoke MarkRead
- `src/components/chat/ChatWidget.tsx` — `observer()`; рендерить null якщо `!auth.isLoggedIn`; connects через `useEffect([auth.isLoggedIn])`; рожевий gradient кнопка 52×52 bottom-right; overlay 340×480px; unread badge
- `@microsoft/signalr` — npm пакет встановлений в обох проектах (admin + frontend)

## TODO

- [ ] Наповнити сторінки налаштувань (доставка, оплата, статуси, кольори)
