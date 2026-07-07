/* ========================================================
   Pressing Manager — app.js
   Features: i18n FR/AR, RTL, dark mode, all modules
   ======================================================== */

// ---- STATE ----
let me = {}, catalog = [], zones = [], selected = [], currentLang = 'fr', historyData = [], currentCategory = '__all__';
const $ = id => document.getElementById(id);

// ---- INLINE SVG ICONS (remplacent les emojis) ----
const ICONS = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m10.85 12.15 7.65-7.65M16 6l2 2M18 4l2 2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v5h-5"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 0 1 8.413 3.488 11.82 11.82 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.83 9.83 0 0 0 1.522 5.262l-.999 3.648 3.475-.911zm5.585-5.296c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
};
function ico(name){return (ICONS[name]||'').replace('<svg ','<svg width="1em" height="1em" style="vertical-align:-0.15em" ');}

// ---- TRANSLATIONS ----
const TRANSLATIONS = {
  fr: {
    dashboard: 'Dashboard', orders: 'Commandes', new_order: 'Nouvelle commande',
    pickup: 'Retrait', catalog: 'Catalogue', zones: 'Zones', employees: 'Employés',
    history: 'Historique', reminders: 'Rappels', logout: 'Déconnexion',
    received: 'Reçues', in_progress: 'En cours', washed: 'Lavées', ironed: 'Repassées',
    ready: 'Prêtes', completed: 'Retirées', cancelled: 'Annulées', all: 'Toutes',
    reminders_30: 'Rappels 30j', alerts_90: 'Alertes 90j',
    revenue_today: 'CA Aujourd\'hui', revenue_month: 'CA Mois',
    zone_board: 'Tableau des zones', catalog_visual: 'Catalogue visuel',
    selected_items: 'Articles sélectionnés', create_order: 'Valider le dépôt',
    categories: 'Catégories', deposit: 'Dépôt', clear: 'Vider', more_options: '+ Plus d\'options',
    add: 'Ajouter', photo_url: 'Photo (URL, optionnel)',
    customer_name: 'Nom du client', customer_phone: 'Téléphone', deposit_date: 'Date de dépôt',
    expected_date: 'Date prévue', service_type: 'Type de service', zone: 'Zone',
    auth_person: 'Personne autorisée (nom)', auth_relation: 'Lien avec client',
    notes: 'Notes', search: 'Rechercher', refresh: 'Actualiser',
    pickup_title: 'Retrait de commande', pickup_desc: 'Entrez le code unique de retrait.',
    catalog_manage: 'Gestion du catalogue', name_fr: 'Nom (fr)', name_ar: 'Nom (ar)',
    category: 'Catégorie', price: 'Prix (DH)', photo_emoji: 'Photo/Emoji',
    description: 'Description', add_item: 'Ajouter article',
    zones_manage: 'Gestion des zones', zone_name: 'Nom', zone_desc: 'Description',
    color: 'Couleur', add_zone: 'Ajouter zone',
    employees_manage: 'Gestion des employés', full_name: 'Nom complet',
    username: 'Identifiant', password: 'Mot de passe', create_employee: 'Créer employé',
    history_title: 'Historique complet', date_from: 'Du', date_to: 'Au',
    customer: 'Client / Tel', status: 'Statut', export_pdf: 'Export PDF',
    export_excel: 'Export Excel', order_num: 'N° Commande', phone: 'Téléphone',
    ready_date: 'Prêt le', pickup_date: 'Retrait le', amount: 'Montant', code: 'Code',
    reminders_title: 'Rappels & Alertes',
    send_whatsapp: 'Envoyer via WhatsApp', pickup_order: 'Remettre la commande',
    change_status: 'Changer statut',
    service_lavage: 'Lavage', service_repassage: 'Repassage',
    service_lavage_repassage: 'Lavage + Repassage', service_teinture: 'Teinture',
    service_nettoyage_sec: 'Nettoyage à sec', service_retouche: 'Retouche',
    service_autre: 'Autre',
    article_name: 'Nom de l\'article', quantity: 'Quantité', unit_price: 'Prix unitaire (DH)',
    total: 'Total', add_article: 'Ajouter un article manuellement', articles_list: 'Liste des articles',
    total_order: 'Total', details: 'Détails', articles: 'Articles', order_history: 'Historique',
    notify_whatsapp: 'Notifier le client par WhatsApp ?', pickup_order: 'Retrait',
    select_zone_target: 'Choisir la zone cible :',
    all_active: 'En cours (toutes)', quality_check: 'Contrôle qualité', delivery: 'Livraison',
    photo_upload: 'Ou téléverser une photo', upload: 'Téléverser', replace_photo: 'Remplacer la photo',
    pressing_name: 'Nom du pressing', edit_article: 'Modifier l\'article',
    save: 'Enregistrer', cancel: 'Annuler', confirm_delete: 'Supprimer définitivement cet article ?',
    article_deleted: 'Article supprimé', photo_updated: 'Photo mise à jour',
    subtitle_app: 'Gestion multi-pressing, catalogue, zones et WhatsApp.',
    search_placeholder: 'Rechercher commande, client, code…',
    no_orders: 'Aucune commande.', no_employees: 'Aucun employé.', no_results: 'Aucun résultat.',
    manager: 'Gérant', employee: 'Employé',
    archive_to_history: '→ Historique', retard: 'Retard',
    kpi_orders: 'Commandes', kpi_catalog_users: 'Catalogue & utilisateurs',
    total_orders: 'Total commandes', pending_orders: 'En attente',
    validated_orders: 'Validées', cancelled_orders: 'Annulées',
    total_articles: 'Total articles', out_of_stock: 'Articles indisponibles',
    total_users: 'Utilisateurs', evolution_title: 'Évolution des commandes',
    evo_daily: 'Par jour (14 derniers jours)', evo_weekly: 'Par semaine (8 dernières semaines)',
    evo_monthly: 'Par mois (12 derniers mois)', status_distribution: 'Répartition des commandes par statut',
    revenue_chart: "Chiffre d'affaires", orders_count: 'Nombre de commandes',
  },
  ar: {
    dashboard: 'لوحة القيادة', orders: 'الطلبات', new_order: 'طلب جديد',
    pickup: 'الاستلام', catalog: 'الكتالوج', zones: 'المناطق', employees: 'الموظفون',
    history: 'السجل', reminders: 'التذكيرات', logout: 'خروج',
    received: 'مُستلمة', in_progress: 'قيد التنفيذ', washed: 'مغسولة', ironed: 'مكوية',
    ready: 'جاهزة', completed: 'تم الاستلام', cancelled: 'ملغاة', all: 'الكل',
    reminders_30: 'تذكيرات 30 يوم', alerts_90: 'تنبيهات 90 يوم',
    revenue_today: 'رقم أعمال اليوم', revenue_month: 'رقم أعمال الشهر',
    zone_board: 'لوحة المناطق', catalog_visual: 'الكتالوج المرئي',
    selected_items: 'المقالات المختارة', create_order: 'تأكيد الإيداع',
    categories: 'الفئات', deposit: 'الإيداع', clear: 'تفريغ', more_options: '+ خيارات إضافية',
    add: 'إضافة', photo_url: 'صورة (رابط، اختياري)',
    customer_name: 'اسم العميل', customer_phone: 'الهاتف', deposit_date: 'تاريخ الإيداع',
    expected_date: 'التاريخ المتوقع', service_type: 'نوع الخدمة', zone: 'المنطقة',
    auth_person: 'الشخص المفوّض (الاسم)', auth_relation: 'الصلة بالعميل',
    notes: 'ملاحظات', search: 'بحث', refresh: 'تحديث',
    pickup_title: 'استلام الطلب', pickup_desc: 'أدخل رمز الاستلام الفريد.',
    catalog_manage: 'إدارة الكتالوج', name_fr: 'الاسم (بالفرنسية)', name_ar: 'الاسم (بالعربية)',
    category: 'الفئة', price: 'السعر (درهم)', photo_emoji: 'صورة / رمز',
    description: 'وصف', add_item: 'إضافة مقال',
    zones_manage: 'إدارة المناطق', zone_name: 'الاسم', zone_desc: 'الوصف',
    color: 'اللون', add_zone: 'إضافة منطقة',
    employees_manage: 'إدارة الموظفين', full_name: 'الاسم الكامل',
    username: 'اسم المستخدم', password: 'كلمة المرور', create_employee: 'إنشاء موظف',
    history_title: 'السجل الكامل', date_from: 'من', date_to: 'إلى',
    customer: 'العميل / الهاتف', status: 'الحالة', export_pdf: 'تصدير PDF',
    export_excel: 'تصدير Excel', order_num: 'رقم الطلب', phone: 'الهاتف',
    ready_date: 'جاهز في', pickup_date: 'استُلم في', amount: 'المبلغ', code: 'الرمز',
    reminders_title: 'التذكيرات والتنبيهات',
    send_whatsapp: 'إرسال عبر واتساب', pickup_order: 'تسليم الطلب',
    change_status: 'تغيير الحالة',
    service_lavage: 'غسيل', service_repassage: 'كي',
    service_lavage_repassage: 'غسيل + كي', service_teinture: 'صباغة',
    service_nettoyage_sec: 'تنظيف جاف', service_retouche: 'تعديل',
    service_autre: 'أخرى',
    // Nouvelles clés pour les nouvelles fonctionnalités
    article_name: 'اسم المقال', quantity: 'الكمية', unit_price: 'السعر الوحدة',
    total: 'المجموع', add_article: 'إضافة مقال يدوي', articles_list: 'قائمة المقالات',
    total_order: 'المجموع', no_article: 'لا يوجد مقال مُضاف بعد.',
    wa_ready_title: 'إرسال رسالة "جاهز" واتساب', wa_late_title: 'إرسال رسالة "تأخير" واتساب',
    confirm_pickup_msg: 'تأكيد استلام الطلب؟ الرمز:', article_ready: 'المقال جاهز',
    order_ready: 'الطلب جاهز!', order_created: 'تم إنشاء الطلب!',
    notify_whatsapp: 'هل تريد إرسال رسالة واتساب للعميل؟',
    status_updated: 'تم تحديث الحالة', zone_updated: 'تم تحديث المنطقة',
    archived: 'تم الأرشفة', cancelled_msg: 'تم إلغاء الطلب',
    cancel_reason: 'سبب الإلغاء؟', delete_zone: 'حذف هذه المنطقة؟',
    disable_article: 'تعطيل هذا المقال؟', delete_employee: 'حذف هذا الموظف؟',
    select_zone_target: 'اختر المنطقة الهدف:', items: 'مقال(ات)',
    orders_label: 'طلب(ات)', no_orders: 'لا توجد طلبات.',
    no_employees: 'لا يوجد موظفون.', no_reminders: 'لا توجد تذكيرات.',
    no_results: 'لا توجد نتائج.', code_required: 'أدخل رمزاً',
    invalid_code: 'الرمز غير صالح أو الطلب غير موجود.',
    order_not_ready: 'الطلب غير جاهز بعد.',
    select_at_least_one: 'اختر مقالاً واحداً على الأقل',
    name_phone_required: 'اسم العميل والهاتف مطلوبان',
    required_fields: 'الحقول المطلوبة مناقصة',
    confirm_pickup: 'تأكيد تسليم الطلب؟',
    order_handed: 'تم تسليم الطلب بنجاح!',
    order_handed_note: 'تم التسليم بنجاح.',
    choose_reminder: 'اختر نوع التذكير أعلاه.',
    reminders_30_banner: 'هذه الطلبات جاهزة منذ أكثر من 30 يوماً.',
    alerts_90_banner: 'هذه الطلبات في انتظار الاستلام منذ أكثر من 90 يوماً!',
    details: 'التفاصيل', articles: 'المقالات', order_history: 'سجل الطلب',
    not_located: 'غير محددة', new_price: 'السعر الجديد (درهم)',
    new_name: 'الاسم الجديد', manager: 'مدير', employee: 'موظف',
    professional_management: 'إدارة احترافية',
    all_active: 'الكل النشطة', quality_check: 'مراقبة الجودة', delivery: 'التسليم',
    photo_upload: 'أو ارفع صورة', upload: 'رفع', replace_photo: 'استبدال الصورة',
    pressing_name: 'اسم المصبنة', edit_article: 'تعديل المقال',
    save: 'حفظ', cancel: 'إلغاء', confirm_delete: 'حذف هذا المقال نهائياً؟',
    article_deleted: 'تم حذف المقال', photo_updated: 'تم تحديث الصورة',
    subtitle_app: 'إدارة المصابن، الكتالوج، المناطق والواتساب.',
    search_placeholder: 'ابحث عن طلب، عميل، رمز…',
    archive_to_history: '→ السجل', retard: 'تأخير',
    kpi_orders: 'الطلبات', kpi_catalog_users: 'الكتالوج والمستخدمون',
    total_orders: 'إجمالي الطلبات', pending_orders: 'قيد الانتظار',
    validated_orders: 'مؤكدة', cancelled_orders: 'ملغاة',
    total_articles: 'إجمالي المقالات', out_of_stock: 'مقالات غير متوفرة',
    total_users: 'المستخدمون', evolution_title: 'تطور الطلبات',
    evo_daily: 'يومياً (آخر 14 يوماً)', evo_weekly: 'أسبوعياً (آخر 8 أسابيع)',
    evo_monthly: 'شهرياً (آخر 12 شهراً)', status_distribution: 'توزيع الطلبات حسب الحالة',
    revenue_chart: 'رقم الأعمال', orders_count: 'عدد الطلبات',
  }
};

const STATUS_LABELS = {
  fr: {received:'Réception',in_progress:'Lavage',washed:'Séchage',ironed:'Repassage',quality_check:'Contrôle qualité',ready:'Prête (Stockage)',delivery:'Livraison',picked_up:'Retirée',completed:'Retirée',cancelled:'Annulée'},
  ar: {received:'الاستقبال',in_progress:'الغسيل',washed:'التجفيف',ironed:'الكي',quality_check:'مراقبة الجودة',ready:'جاهزة (التخزين)',delivery:'التسليم',picked_up:'تم الاستلام',completed:'تم الاستلام',cancelled:'ملغاة'}
};
const SERVICE_LABELS = {
  fr: {lavage:'Lavage',repassage:'Repassage',lavage_repassage:'Lavage + Repassage',teinture:'Teinture',nettoyage_sec:'Nettoyage à sec',retouche:'Retouche',autre:'Autre'},
  ar: {lavage:'غسيل',repassage:'كي',lavage_repassage:'غسيل + كي',teinture:'صباغة',nettoyage_sec:'تنظيف جاف',retouche:'تعديل',autre:'أخرى'}
};

// ---- i18n ----
function t(key) { return (TRANSLATIONS[currentLang] || TRANSLATIONS.fr)[key] || key; }
function labelStatus(s) { return (STATUS_LABELS[currentLang] || STATUS_LABELS.fr)[s] || s; }
function labelService(s) { return (SERVICE_LABELS[currentLang] || SERVICE_LABELS.fr)[s] || s; }

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('pressing_lang', lang);
  const html = document.documentElement;
  html.setAttribute('lang', lang === 'ar' ? 'ar' : 'fr');
  html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  $('btnFr').classList.toggle('active', lang === 'fr');
  $('btnAr').classList.toggle('active', lang === 'ar');
  // translate all data-t elements
  document.querySelectorAll('[data-t]').forEach(el => {
    const key = el.getAttribute('data-t');
    if (el.tagName === 'OPTION') el.text = t(key) || el.text;
    else el.textContent = t(key) || el.textContent;
  });
  document.querySelectorAll('[data-t-placeholder]').forEach(el => {
    const key = el.getAttribute('data-t-placeholder');
    const v = t(key); if (v) el.setAttribute('placeholder', v);
  });
  document.querySelectorAll('[data-t-title]').forEach(el => {
    const key = el.getAttribute('data-t-title');
    const v = t(key); if (v) el.setAttribute('title', v);
  });
  // Refresh dynamic widgets that need re-rendering after a language switch
  if ($('catalogList')) renderCatalogAdmin && renderCatalogAdmin();
  if ($('zoneBoard')) renderZoneBoard && renderZoneBoard();
  if ($('ordersList') && typeof loadOrders === 'function') loadOrders();
  if (dashboardData && me && me.role === 'gerant') { renderEvolutionChart(); renderStatusChart(); renderRevenueChart(); }
  if (typeof me === 'object' && me.role) {
    if ($('userRole')) $('userRole').textContent = me.role === 'gerant' ? t('manager') : t('employee');
  }
  // no-op anchor so existing closing brace stays valid
  // update service select options
  const svc = $('nc_service');
  if (svc) {
    const cur = svc.value;
    svc.innerHTML = Object.entries(SERVICE_LABELS[lang] || SERVICE_LABELS.fr)
      .map(([v, l]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${l}</option>`).join('');
  }
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  $('btnTheme').innerHTML = isDark ? ico('moon') : ico('sun');
  localStorage.setItem('pressing_theme', isDark ? 'light' : 'dark');
  if (dashboardData && me && me.role === 'gerant') { renderEvolutionChart(); renderStatusChart(); renderRevenueChart(); }
}

// ---- UTILS ----
function money(v) { return `${Math.round(Number(v || 0))} DH`; }
function fmtDate(d) {
  if (!d) return '-';
  const s = String(d).slice(0, 10);
  const p = s.split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : s;
}
// Icône SVG d'article selon son nom (remplace les emojis)
function articleIcon(name) {
  const n = (name || '').toLowerCase();
  const s = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">';
  const e = '</svg>';
  // Pantalon / jean
  if (n.includes('pantalon') || n.includes('jean') || n.includes('سروال') || n.includes('بنطلون'))
    return s + '<path d="M7 2h10l-1 9-2 11h-3l-1-9h0l-1 9H5L4 11 7 2z" transform="translate(1 0)"/><path d="M8 2h8"/>' + e;
  // Jupe
  if (n.includes('jupe') || n.includes('مونيك'))
    return s + '<path d="M8 4h8l3 16H5L8 4z"/><path d="M8 4h8"/>' + e;
  // Robe / ksoua / takchita
  if (n.includes('robe') || n.includes('takchita') || n.includes('كسوة') || n.includes('تكشيطة') || n.includes('فستان'))
    return s + '<path d="M9 3l-2 4 2 2-2 11h10l-2-11 2-2-2-4"/><path d="M9 3h6"/>' + e;
  // Costume / veste / manteau / jacket / blazer
  if (n.includes('costume') || n.includes('veste') || n.includes('manteau') || n.includes('jacket') || n.includes('blazer') || n.includes('بدلة') || n.includes('فيستة') || n.includes('مانطو') || n.includes('جاكيطة'))
    return s + '<path d="M8 3l4 3 4-3 4 4-3 3v9h-4l-1-7-1 7H7v-9L4 7l4-4z"/>' + e;
  // Djellaba / caftan / kamis / dfina (traditionnel long)
  if (n.includes('djellaba') || n.includes('caftan') || n.includes('kamis') || n.includes('dfina') || n.includes('جلابة') || n.includes('قفطان') || n.includes('قميص') || n.includes('دفينة'))
    return s + '<path d="M8 3l-3 4 2 2v12h10V9l2-2-3-4"/><path d="M8 3l4 3 4-3"/>' + e;
  // Tricot / pull / sweat
  if (n.includes('tricot') || n.includes('pull') || n.includes('sweat') || n.includes('تريكو'))
    return s + '<path d="M7 4 3 8l2 3 2-1v9h10v-9l2 1 2-3-4-4-4 2-4-2z"/>' + e;
  // T-shirt
  if (n.includes('tshirt') || n.includes('t-shirt') || n.includes('تشورت'))
    return s + '<path d="M8 3 4 6l2 3 2-1v9h8v-9l2 1 2-3-4-3-4 2-4-2z"/>' + e;
  // Cravate
  if (n.includes('cravate') || n.includes('رابط'))
    return s + '<path d="M10 3h4l-1 4 2 9-3 5-3-5 2-9-1-4z"/>' + e;
  // Tapis
  if (n.includes('tapis') || n.includes('زربية') || n.includes('سجادة'))
    return s + '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M3 3v3M21 3v3M3 18v3M21 18v3M7 9v6M17 9v6"/>' + e;
  // Couette / couverture / linge de lit
  if (n.includes('couette') || n.includes('couverture') || n.includes('غطية') || n.includes('لحاف'))
    return s + '<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M3 11h18"/>' + e;
  // Serviette / linge plié
  if (n.includes('serviette') || n.includes('linge') || n.includes('منشفة'))
    return s + '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M5 9h14M9 5v14"/>' + e;
  // Daim / cuir / nubuck (chaussure)
  if (n.includes('daim') || n.includes('cuir') || n.includes('nubuck') || n.includes('basket') || n.includes('chaussure'))
    return s + '<path d="M2 16h13l4 2h3v2H2v-4z"/><path d="M2 16V9l4 1 3 3 6 1"/>' + e;
  // Velours
  if (n.includes('velours') || n.includes('مخمل'))
    return s + '<path d="M7 4 4 7l2 2v11h12V9l2-2-3-3-4 2-4-2z"/>' + e;
  // Chemise (défaut habillé)
  if (n.includes('chemise') || n.includes('قميجة') || n.includes('shirt'))
    return s + '<path d="M8 3 4 6l2 3 2-1v9h8v-9l2 1 2-3-4-3-3 2h-1l-2-2z"/><path d="M12 7v7"/>' + e;
  // Défaut : cintre + vêtement
  return s + '<path d="M12 4a2 2 0 0 1 1 3.7L20 12v6H4v-6l7-4.3A2 2 0 0 1 12 4z"/>' + e;
}
async function api(url, opt = {}) {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opt });
  if (!r.ok) throw new Error((await r.json()).error || 'Erreur');
  return r.json();
}
function toast(msg, type = 'default') {
  const el = $('toast');
  el.textContent = msg;
  el.style.display = 'block';
  el.style.background = type === 'error' ? '#DC2626' : type === 'success' ? '#059669' : '#0F172A';
  clearTimeout(el._t);
  el._t = setTimeout(() => el.style.display = 'none', 4000);
}
function openWA(phone, msg, win) {
  const p = String(phone || '').replace(/\D/g, '');
  const wa = p.startsWith('212') ? p : p.startsWith('0') ? '212' + p.slice(1) : p;
  const url = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
  if (win && !win.closed) { win.location.href = url; }
  else { window.open(url, '_blank'); }
}
function closeModal(id) { $(id).classList.remove('open'); }

// ---- INIT ----
async function init() {
  // Restore lang & theme preferences
  const savedLang = localStorage.getItem('pressing_lang') || 'fr';
  const savedTheme = localStorage.getItem('pressing_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  $('btnTheme').innerHTML = savedTheme === 'dark' ? ico('sun') : ico('moon');
  setLang(savedLang);

  try {
    me = await api('/api/auth/me');
    $('userName').textContent = me.full_name;
    $('userRole').textContent = me.role === 'gerant' ? t('manager') : t('employee');
    $('tenantName').textContent = me.pressing_name || 'MASBANTI';
    document.querySelectorAll('.gerant-only').forEach(e => e.style.display = me.role === 'gerant' ? '' : 'none');
    setDates();
    // Le tableau de bord (et son API /api/dashboard) est réservé au gérant :
    // un employé ne le charge jamais, évitant tout appel inutile (et refusé) côté serveur.
    const tasks = [loadCatalog(), loadZones(), loadOrders()];
    if (me.role === 'gerant') tasks.push(loadDashboard());
    await Promise.all(tasks);
    // Employé : jamais de Dashboard, on atterrit directement sur les Commandes.
    showPage(me.role === 'gerant' ? 'dashboard' : 'orders');
  } catch (e) {
    location.href = '/login';
  }
}

function setDates() {
  const t = new Date();
  if ($('nc_deposit')) $('nc_deposit').value = t.toISOString().slice(0, 10);
  t.setDate(t.getDate() + 3);
  if ($('nc_pickup')) $('nc_pickup').value = t.toISOString().slice(0, 10);
}

// ---- NAVIGATION ----
const PAGE_TITLES = {
  dashboard: () => t('dashboard'), orders: () => t('orders'),
  new: () => t('new_order'), pickup: () => t('pickup'),
  catalog: () => t('catalog'), zones: () => t('zones'),
  employees: () => t('employees'), history: () => t('history'),
  reminders: () => t('reminders'),
  settings: () => currentLang === 'ar' ? '⚙️ الإعدادات' : '⚙️ Paramètres',
};

function showPage(p) {
  // Garde-fou : un employé ne peut jamais atteindre le Dashboard, même en
  // appelant showPage('dashboard') manuellement (ex. depuis la console).
  if (p === 'dashboard' && me && me.role !== 'gerant') p = 'orders';
  document.querySelectorAll('.page').forEach(x => x.classList.remove('active'));
  const el = $(p);
  if (el) el.classList.add('active');
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  const activeBtn = [...document.querySelectorAll('nav button')].find(b => b.getAttribute('onclick')?.includes(`'${p}'`));
  if (activeBtn) activeBtn.classList.add('active');
  $('pageTitle').textContent = (PAGE_TITLES[p] && PAGE_TITLES[p]()) || p;
  document.body.classList.remove('open');
  if (p === 'dashboard') loadDashboard();
  else if (p === 'orders') loadOrders();
  else if (p === 'catalog') loadCatalog();
  else if (p === 'zones') loadZones();
  else if (p === 'employees') loadEmployees();
  else if (p === 'history') loadHistory();
  else if (p === 'reminders') { $('remindersList').innerHTML = `<p class="muted">${currentLang === 'ar' ? 'اختر نوع التذكير أعلاه.' : 'Choisissez le type de rappel ci-dessus.'}</p>`; }
  else if (p === 'settings') loadWASettings();
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  location.href = '/login';
}

// ---- DASHBOARD ----
let dashboardData = null;
let _charts = {};

function chartColors() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    grid: dark ? 'rgba(255,255,255,.08)' : 'rgba(15,23,42,.06)',
    text: dark ? '#93A4BC' : '#64748B',
    primary: '#2563EB', accent: '#F97316', ok: '#10B981', warn: '#F59E0B', danger: '#EF4444', info: '#0EA5E9',
  };
}

function destroyChart(id) { if (_charts[id]) { _charts[id].destroy(); delete _charts[id]; } }

async function loadDashboard() {
  // Réservé au gérant : côté serveur /api/dashboard répond 403 à un employé.
  if (!me || me.role !== 'gerant') return;
  try {
    const d = await api('/api/dashboard');
    dashboardData = d;
    $('statTotalOrders').textContent = d.total || 0;
    $('statPendingOrders').textContent = d.pending || 0;
    $('statValidatedOrders').textContent = d.validated || 0;
    $('statCancelledOrders').textContent = d.cancelled || 0;
    $('statReceived').textContent = d.received || 0;
    $('statInProgress').textContent = (d.in_progress || 0) + (d.washed || 0) + (d.ironed || 0);
    $('statReady').textContent = d.ready || 0;
    $('statRem30').textContent = d.reminders_30 || 0;
    $('statAlert90').textContent = d.alerts_90 || 0;
    $('statRevDay').textContent = money(d.revenue_today);
    $('statRevMonth').textContent = money(d.revenue_month);
    $('statCatalogTotal').textContent = d.catalog_total || 0;
    $('statCatalogOut').textContent = d.catalog_out_of_stock || 0;
    $('statUsersTotal').textContent = d.users_total || 0;
    // Alert banners
    const banners = $('alertBanners');
    let html = '';
    if (d.alerts_90 > 0) html += `<div class="alert-banner">${ico('alert')} ${d.alerts_90} commande(s) non retirée(s) depuis plus de 90 jours. <button onclick="showPage('reminders')" style="margin-left:10px;border:0;background:transparent;color:inherit;font-weight:700;cursor:pointer;text-decoration:underline">Voir</button></div>`;
    if (d.reminders_30 > 0) html += `<div class="alert-banner warn">${ico('clock')} ${d.reminders_30} commande(s) prête(s) depuis plus de 30 jours. <button onclick="showPage('reminders')" style="margin-left:10px;border:0;background:transparent;color:inherit;font-weight:700;cursor:pointer;text-decoration:underline">Voir</button></div>`;
    banners.innerHTML = html;
    renderZoneBoard();
    renderEvolutionChart();
    renderStatusChart();
    renderRevenueChart();
  } catch (e) { toast('Erreur dashboard', 'error'); }
}

function renderEvolutionChart() {
  if (!dashboardData || !dashboardData.evolution || typeof Chart === 'undefined') return;
  const range = $('evoRange') ? $('evoRange').value : 'daily';
  const series = dashboardData.evolution[range] || [];
  const c = chartColors();
  const ctx = $('evolutionChart');
  if (!ctx) return;
  destroyChart('evolution');
  _charts.evolution = new Chart(ctx, {
    type: 'line',
    data: {
      labels: series.map(s => s.label),
      datasets: [{
        label: t('orders_count'),
        data: series.map(s => s.count),
        borderColor: c.primary, backgroundColor: 'rgba(37,99,235,.12)',
        tension: .35, fill: true, pointRadius: 3, pointBackgroundColor: c.primary,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: c.text } },
        y: { beginAtZero: true, ticks: { color: c.text, precision: 0 }, grid: { color: c.grid } }
      }
    }
  });
}

function renderStatusChart() {
  if (!dashboardData || typeof Chart === 'undefined') return;
  const c = chartColors();
  const ctx = $('statusChart');
  if (!ctx) return;
  const d = dashboardData;
  const labels = [t('received'), t('in_progress'), t('washed'), t('ironed'), t('ready'), t('completed'), t('cancelled')];
  const values = [d.received || 0, d.in_progress || 0, d.washed || 0, d.ironed || 0, d.ready || 0, d.completed || 0, d.cancelled || 0];
  destroyChart('status');
  _charts.status = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: [c.info, c.warn, '#1D4ED8', '#3730A3', c.ok, '#059669', c.danger],
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: c.text, boxWidth: 12, font: { size: 11 } } } }
    }
  });
}

function renderRevenueChart() {
  if (!dashboardData || typeof Chart === 'undefined') return;
  const c = chartColors();
  const ctx = $('revenueChart');
  if (!ctx) return;
  const d = dashboardData;
  destroyChart('revenue');
  _charts.revenue = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: [t('revenue_today'), t('revenue_month')],
      datasets: [{
        data: [Number(d.revenue_today || 0), Number(d.revenue_month || 0)],
        backgroundColor: [c.accent, c.primary], borderRadius: 8, maxBarThickness: 70,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: c.text } },
        y: { beginAtZero: true, ticks: { color: c.text }, grid: { color: c.grid } }
      }
    }
  });
}

// ---- CATALOG ----
async function loadCatalog() {
  try {
    catalog = await api('/api/catalog');
    renderCategories();
    filterCatalog($('catalogSearch') ? $('catalogSearch').value : '');
    renderCatalogAdmin();
  } catch (e) {}
}

// Liste des catégories (colonne gauche, type photo)
function renderCategories() {
  const el = $('catalogCategories');
  if (!el) return;
  const cats = [...new Set(catalog.filter(i => i.active !== 0).map(i => i.category || 'Divers'))];
  const allLabel = currentLang === 'ar' ? 'الكل' : 'Toutes';
  el.innerHTML =
    `<button class="${currentCategory === '__all__' ? 'active' : ''}" onclick="selectCategory('__all__')">${allLabel}</button>` +
    cats.map(c => `<button class="${currentCategory === c ? 'active' : ''}" onclick="selectCategory('${(c || '').replace(/'/g, "&#39;")}')">${c}</button>`).join('');
}

function selectCategory(cat) {
  currentCategory = cat;
  renderCategories();
  filterCatalog($('catalogSearch') ? $('catalogSearch').value : '');
}

function filterCatalog(q) {
  q = (q || '').trim().toLowerCase();
  let items = catalog.filter(i => i.active !== 0);
  if (currentCategory !== '__all__') items = items.filter(i => (i.category || 'Divers') === currentCategory);
  if (q) items = items.filter(i =>
    (i.name || '').toLowerCase().includes(q) ||
    (i.name_ar || '').includes(q) ||
    (i.category || '').toLowerCase().includes(q));
  renderPicker(items);
}

function photoHtml(it) {
  if (it.photo && (it.photo.startsWith('/') || it.photo.startsWith('http'))) {
    return `<img src="${it.photo}" alt="" onerror="this.parentNode.innerHTML=this.parentNode.dataset.fallback">`;
  }
  return articleIcon(it.name);
}

function isSelected(it) {
  return selected.some(s => s.catalog_item_id === it.id);
}

function renderPicker(items) {
  const el = $('catalogPicker');
  if (!el) return;
  const list = items || catalog.filter(i => i.active !== 0);
  if (!list.length) {
    el.innerHTML = `<p class="muted" style="grid-column:1/-1;padding:20px;text-align:center">${currentLang === 'ar' ? 'لا توجد مقالات.' : 'Aucun article.'}</p>`;
    return;
  }
  el.innerHTML = list.map(it =>
    `<div class="catalog-card ${isSelected(it) ? 'selected-card' : ''}" onclick='addItem(${JSON.stringify(it).replaceAll("'", "&#39;")})'>
      <div class="pic" data-fallback='${articleIcon(it.name).replaceAll("'", "&#39;")}'>${photoHtml(it)}</div>
      <b>${currentLang === 'ar' && it.name_ar ? it.name_ar : it.name}</b>
      <p class="cat-tag">${it.category || ''}</p>
      <span class="price">${money(it.price)}</span>
    </div>`).join('');
}

function addItem(it) {
  const svc = $('nc_service') ? $('nc_service').value : 'lavage_repassage';
  const unitPrice = parseFloat(it.price) || 0;
  selected.push({ catalog_item_id: it.id, article_type: it.name, category: it.category, service_type: svc, unit_price: unitPrice, quantity: 1, final_price: unitPrice, notes: '' });
  renderSelected();
  renderPicker();
  filterCatalog($('catalogSearch') ? $('catalogSearch').value : '');
  toast(`${it.name} ${currentLang === 'ar' ? 'مُضاف' : 'ajouté'}`, 'success');
}

function clearSelected() {
  if (!selected.length) return;
  selected = [];
  renderSelected();
  filterCatalog($('catalogSearch') ? $('catalogSearch').value : '');
}

function addManualItem() {
  const nameEl = $('nc_manual_name'), qtyEl = $('nc_manual_qty'), priceEl = $('nc_manual_price');
  if (!nameEl || !qtyEl || !priceEl) return;
  const name = nameEl.value.trim();
  if (!name) { toast(currentLang === 'ar' ? 'أدخل اسم المقال' : 'Entrez un nom d\'article', 'error'); return; }
  const qty = Math.max(1, parseInt(qtyEl.value) || 1);
  const unitPrice = parseFloat(priceEl.value) || 0;
  const svc = $('nc_service') ? $('nc_service').value : 'lavage_repassage';
  selected.push({ catalog_item_id: null, article_type: name, category: '', service_type: svc, unit_price: unitPrice, quantity: qty, final_price: unitPrice * qty, notes: '' });
  nameEl.value = ''; qtyEl.value = '1'; priceEl.value = '';
  renderSelected();
  toast(`${name} ${currentLang === 'ar' ? 'مُضاف' : 'ajouté'}`, 'success');
}

function updateItemQty(i, qty) {
  qty = Math.max(1, parseInt(qty) || 1);
  selected[i].quantity = qty;
  selected[i].final_price = (selected[i].unit_price || 0) * qty;
  renderSelected();
}

function updateItemPrice(i, price) {
  const p = parseFloat(price) || 0;
  selected[i].unit_price = p;
  selected[i].final_price = p * (selected[i].quantity || 1);
  renderSelected();
}

function renderSelected() {
  const el = $('selectedItems');
  if (!el) return;
  if (!selected.length) {
    el.innerHTML = `<p class="muted">${currentLang === 'ar' ? 'اضغط على البطاقات أو أضف مقالاً يدوياً أدناه.' : 'Cliquez sur les cartes du catalogue ou ajoutez un article manuellement ci-dessous.'}</p>`;
    renderOrderTotal();
    return;
  }
  el.innerHTML = `
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <thead>
        <tr style="background:var(--bg2);text-align:${currentLang==='ar'?'right':'left'}">
          <th style="padding:6px 8px">${currentLang==='ar'?'المقال':'Article'}</th>
          <th style="padding:6px 8px;text-align:center">${t('quantity')}</th>
          <th style="padding:6px 8px;text-align:center">${t('unit_price')}</th>
          <th style="padding:6px 8px;text-align:center">${t('total')}</th>
          <th style="padding:6px 8px;text-align:center"></th>
        </tr>
      </thead>
      <tbody>
        ${selected.map((it, i) => `<tr style="border-bottom:1px solid var(--border)">
          <td style="padding:6px 8px">
            <b>${it.article_type}</b><br>
            <small class="muted">${labelService(it.service_type || 'lavage_repassage')}</small>
          </td>
          <td style="padding:6px 8px;text-align:center">
            <input type="number" min="1" value="${it.quantity||1}" onchange="updateItemQty(${i},this.value)" style="width:55px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:3px">
          </td>
          <td style="padding:6px 8px;text-align:center">
            <input type="number" min="0" step="0.5" value="${it.unit_price||0}" onchange="updateItemPrice(${i},this.value)" style="width:70px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:3px">
          </td>
          <td style="padding:6px 8px;text-align:center"><b>${money(it.final_price)}</b></td>
          <td style="padding:6px 8px;text-align:center">
            <button type="button" onclick="selected.splice(${i},1);renderSelected()" style="border:0;background:none;color:var(--danger);cursor:pointer;font-size:14px;line-height:1">${ico('x')}</button>
          </td>
        </tr>`).join('')}
      </tbody>
    </table>`;
  renderOrderTotal();
}

function renderOrderTotal() {
  const totalEl = $('nc_total_display');
  if (!totalEl) return;
  const total = selected.reduce((s, it) => s + (parseFloat(it.final_price) || 0), 0);
  totalEl.textContent = money(total);
}

// ---- CREATE ORDER ----
async function createOrder() {
  if (!selected.length) { toast(currentLang === 'ar' ? 'اختر مقالاً واحداً على الأقل' : 'Sélectionne au moins un article', 'error'); return; }
  const data = {
    customer_name: $('nc_name').value.trim(),
    customer_phone: $('nc_phone').value.trim(),
    deposit_date: $('nc_deposit').value,
    expected_pickup_date: $('nc_pickup').value,
    service_type: $('nc_service').value,
    zone_id: $('nc_zone').value || null,
    authorized_person_name: $('nc_authname').value.trim(),
    authorized_person_relation: $('nc_authrel').value.trim(),
    notes: $('nc_notes').value.trim(),
    items: selected,
  };
  if (!data.customer_name || !data.customer_phone) { toast(currentLang === 'ar' ? 'اسم العميل والهاتف مطلوبان' : 'Nom et téléphone obligatoires', 'error'); return; }
  try {
    const res = await api('/api/orders', { method: 'POST', body: JSON.stringify(data) });
    selected = [];
    renderSelected();
    ['nc_name', 'nc_phone', 'nc_authname', 'nc_authrel', 'nc_notes'].forEach(id => { if ($(id)) $(id).value = ''; });
    setDates();
    toast(currentLang === 'ar' ? 'تم إنشاء الطلب!' : 'Commande créée !', 'success');
    if (res.whatsapp_msg) {
      showWALangModal(async (lang, win) => {
        try {
          const waRes = await api(`/api/whatsapp/depot/${res.order.id}?lang=${lang}`);
          openWA(data.customer_phone, waRes.message, win);
        } catch(e) { openWA(data.customer_phone, res.whatsapp_msg, win); }
      });
    }
    showPage('orders');
  } catch (e) { toast(e.message, 'error'); }
}

// ---- ORDERS LIST ----
async function loadOrders() {
  const st = $('statusFilter')?.value || 'active';
  // 'active' = commandes en cours (pas retirées ni annulées) — le backend filtre par défaut
  const arr = await api('/api/orders?status=' + (st === 'active' ? 'all' : st));
  renderOrders(arr);
}

function renderOrders(arr) {
  $('ordersList').innerHTML = arr.length ? arr.map(o => `
    <div class="order-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
        <span class="badge ${o.global_status}">${labelStatus(o.global_status)}</span>
        <span class="service-badge">${labelService(o.service_type || 'lavage_repassage')}</span>
      </div>
      <h3>${o.customer_name}</h3>
      <p class="order-meta">${o.order_number} · ${ico('key')} <b>${o.pickup_code}</b></p>
      <p class="order-meta">${ico('phone')} ${o.customer_phone}</p>
      <p class="order-meta">${ico('calendar')} ${fmtDate(o.deposit_date)} → ${fmtDate(o.expected_pickup_date)}</p>
      ${o.authorized_person_name ? `<p class="order-meta">${ico('user')} ${o.authorized_person_name}${o.authorized_person_relation ? ' — ' + o.authorized_person_relation : ''}</p>` : ''}
      <p class="order-meta">${ico('pin')} ${o.zone_name || '-'} · ${o.items_count} article(s) · <b>${money(o.total_price)}</b></p>
      <ul class="items-list">
        ${(o.items || []).map(it => `<li>
          <span>${it.article_type} <small class="muted">(${labelService(it.service_type || o.service_type)})</small></span>
          <span>
            ${money(it.final_price)}
            <span class="badge ${it.status}" style="margin-left:4px">${labelStatus(it.status)}</span>
            ${it.status !== 'ready' ? `<button onclick="markReady(${o.id},${it.id})" style="margin-left:4px;border:0;background:var(--ok);color:white;border-radius:8px;padding:3px 8px;cursor:pointer;font-size:11px;display:inline-flex">${ico('check')}</button>` : ''}
          </span>
        </li>`).join('')}
      </ul>
      <div class="actions">
        <button onclick="viewOrder(${o.id})">${ico('eye')} ${currentLang==='ar'?'تفاصيل':'Détails'}</button>
        <button onclick="changeStatus(${o.id},'${o.global_status}')">${ico('refresh')} ${t('change_status')}</button>
        <button onclick="sendWALate(${o.id},'${o.customer_phone.replace(/'/g, '')}')" style="padding:7px 11px;font-size:12px;background:#f59e0b;color:white;border:0;border-radius:10px;cursor:pointer">⏳ ${currentLang==='ar'?'تأخير':'Retard'}</button>
        <button onclick="moveOrder(${o.id})">${ico('pin')} ${t('zone')}</button>
        <button onclick="cancelOrder(${o.id})" class="danger">${ico('x')} ${currentLang==='ar'?'إلغاء':'Annuler'}</button>
        <button onclick="archiveOrder(${o.id})" class="btn-info">${ico('archive')} ${currentLang==='ar'?'→ Historique':'→ Historique'}</button>
      </div>
    </div>`).join('') : `<p class="muted" style="text-align:center;padding:40px">${currentLang === 'ar' ? 'لا توجد طلبات.' : 'Aucune commande.'}</p>`;
}

async function viewOrder(id) {
  const o = await api('/api/orders/' + id);
  $('modalTitle').textContent = o.order_number;
  $('modalContent').innerHTML = `
    <div class="pickup-info">
      <div class="pickup-info-item"><span>${t('customer_name')}</span><b>${o.customer_name}</b></div>
      <div class="pickup-info-item"><span>${t('phone')}</span><b>${o.customer_phone}</b></div>
      <div class="pickup-info-item"><span>${t('service_type')}</span><b>${labelService(o.service_type)}</b></div>
      <div class="pickup-info-item"><span>${t('status')}</span><b><span class="badge ${o.global_status}">${labelStatus(o.global_status)}</span></b></div>
      <div class="pickup-info-item"><span>${t('deposit_date')}</span><b>${fmtDate(o.deposit_date)}</b></div>
      <div class="pickup-info-item"><span>${t('expected_date')}</span><b>${fmtDate(o.expected_pickup_date)}</b></div>
      <div class="pickup-info-item"><span>${t('code')}</span><b style="font-size:20px;letter-spacing:2px;color:var(--p)">${o.pickup_code}</b></div>
      <div class="pickup-info-item"><span>${t('amount')}</span><b>${money(o.total_price)}</b></div>
      ${o.authorized_person_name ? `<div class="pickup-info-item"><span>${t('auth_person')}</span><b>${o.authorized_person_name}${o.authorized_person_relation ? ' — ' + o.authorized_person_relation : ''}</b></div>` : ''}
      ${o.notes ? `<div class="pickup-info-item" style="grid-column:span 2"><span>${t('notes')}</span><b>${o.notes}</b></div>` : ''}
    </div>
    <h3 style="margin-top:16px">Articles</h3>
    <ul class="items-list">
      ${(o.items || []).map(it => `<li><span>${it.article_type} <small class="muted">(${labelService(it.service_type)})</small></span> <span>${money(it.final_price)} <span class="badge ${it.status}">${labelStatus(it.status)}</span></span></li>`).join('')}
    </ul>
    ${o.history && o.history.length ? `<h3 style="margin-top:16px">Historique</h3><ul style="font-size:13px;padding-left:18px">${o.history.map(h => `<li><small class="muted">${fmtDate(h.timestamp)}</small> ${h.action} — ${h.details}</li>`).join('')}</ul>` : ''}`;
  $('orderModal').classList.add('open');
}

async function markReady(o, i) {
  try {
    const r = await api(`/api/orders/${o}/items/${i}/ready`, { method: 'PUT', body: '{}' });
    toast(r.all_ready ? 'Commande prête !' : 'Article prêt', 'success');
    if (r.all_ready && r.whatsapp_msg) {
      showWALangModal(async (lang, win) => {
        try {
          const waRes = await api(`/api/whatsapp/ready/${o}?lang=${lang}`);
          openWA(r.order.customer_phone, waRes.message, win);
        } catch(e) { openWA(r.order.customer_phone, r.whatsapp_msg, win); }
      });
    }
    loadOrders(); loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

async function changeStatus(id, current) {
  // picked_up se fait via la page Retrait (avec code), cancelled via le bouton Annuler
  const statuses = ['received', 'in_progress', 'washed', 'ironed', 'quality_check', 'ready', 'delivery'];
  const labels = statuses.map(s => `${labelStatus(s)}`);
  // Build a small inline select dialog
  const choice = await showSelectDialog(
    `${t('change_status')} (${currentLang==='ar'?'الحالي':'actuel'}: ${labelStatus(current)})`,
    statuses.map((s,i) => ({ value: s, label: labels[i] }))
  );
  if (!choice) return;
  const newSt = choice;
  try {
    const res = await api(`/api/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status: newSt }) });
    toast(currentLang==='ar' ? 'تم تحديث الحالة' : 'Statut mis à jour', 'success');
    if ((newSt === 'ready') && res.whatsapp_msg) {
      showWALangModal(async (lang, win) => {
        try {
          const waRes = await api(`/api/whatsapp/ready/${id}?lang=${lang}`);
          openWA(res.order.customer_phone, waRes.message, win);
        } catch(e) { openWA(res.order.customer_phone, res.whatsapp_msg, win); }
      });
    }
    loadOrders(); loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

// Generic select dialog (avoids broken prompt() on mobile)
function showSelectDialog(title, options) {
  return new Promise(resolve => {
    // Remove old dialog if any
    const old = $('_selectDialog');
    if (old) old.remove();
    const overlay = document.createElement('div');
    overlay.id = '_selectDialog';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center';
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--bg);border-radius:16px;padding:24px;min-width:280px;max-width:90vw;box-shadow:0 8px 40px rgba(0,0,0,.3)';
    box.innerHTML = `<h3 style="margin:0 0 16px;font-size:16px;text-align:${currentLang==='ar'?'right':'left'}">${title}</h3>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${options.map(o => `<button data-val="${o.value}" style="padding:10px 16px;border:1px solid var(--border);background:var(--bg2);border-radius:10px;cursor:pointer;font-size:14px;text-align:${currentLang==='ar'?'right':'left'};color:var(--text)">${o.label}</button>`).join('')}
      </div>
      <button id="_selectCancel" style="margin-top:16px;width:100%;padding:10px;border:1px solid var(--border);background:none;border-radius:10px;cursor:pointer;color:var(--muted)">${currentLang==='ar'?'إلغاء':'Annuler'}</button>`;
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    box.querySelectorAll('[data-val]').forEach(btn => btn.addEventListener('click', () => {
      overlay.remove(); resolve(btn.dataset.val);
    }));
    $('_selectCancel').addEventListener('click', () => { overlay.remove(); resolve(null); });
    overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); resolve(null); } });
  });
}

async function moveOrder(id) {
  if (!zones.length) { toast(currentLang==='ar'?'لا توجد مناطق':'Aucune zone disponible','error'); return; }
  const opts = zones.map(z => ({ value: String(z.id), label: z.name }));
  opts.unshift({ value: '', label: currentLang==='ar'?'غير محددة':'Non localisée' });
  const choice = await showSelectDialog(
    currentLang==='ar' ? t('select_zone_target') : 'Choisir la zone cible :',
    opts
  );
  if (choice === null) return; // cancelled
  try {
    await api(`/api/orders/${id}/move`, { method: 'PUT', body: JSON.stringify({ zone_id: choice ? Number(choice) : null }) });
    toast(currentLang==='ar' ? 'تم تحديث المنطقة' : 'Zone mise à jour', 'success');
    loadOrders(); loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

async function confirmPickup(id, code, phone) {
  if (!confirm(`Confirmer le retrait de la commande ? Code: ${code}`)) return;
  try {
    const order = await api(`/api/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status: 'picked_up' }) });
    toast('Commande retirée avec succès', 'success');
    loadOrders(); loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

async function sendWAReady(id, phone) {
  showWALangModal(async (lang, win) => {
    try {
      const res = await api(`/api/whatsapp/ready/${id}?lang=${lang}`);
      openWA(phone, res.message, win);
    } catch (e) { toast(e.message, 'error'); }
  });
}

async function sendWALate(id, phone) {
  showWALangModal(async (lang, win) => {
    try {
      const res = await api(`/api/whatsapp/late/${id}?lang=${lang}`);
      openWA(phone, res.message, win);
    } catch (e) { toast(e.message, 'error'); }
  });
}

function showWALangModal(callback) {
  const old = document.getElementById('_waLangModal');
  if (old) old.remove();
  const modal = document.createElement('div');
  modal.id = '_waLangModal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  modal.innerHTML = `<div style="background:var(--bg);color:var(--text);border-radius:18px;padding:26px 28px;width:min(360px,95%);box-shadow:0 12px 48px rgba(0,0,0,.35);text-align:center">
    <div style="font-size:28px;margin-bottom:6px">💬</div>
    <h3 style="margin:0 0 6px;font-size:16px">${currentLang==='ar' ? 'اختر لغة الرسالة' : 'Choisir la langue du message'}</h3>
    <p style="margin:0 0 18px;font-size:12px;color:var(--text-muted)">${currentLang==='ar' ? 'سيتم إرسال الرسالة باللغة المختارة' : 'Le message sera envoyé dans la langue choisie'}</p>
    <div style="display:flex;gap:12px;justify-content:center">
      <button id="_waFr" style="flex:1;padding:14px 10px;border:2px solid var(--p);background:var(--p);color:#fff;border-radius:12px;cursor:pointer;font-size:15px;font-weight:700">🇫🇷 Français</button>
      <button id="_waAr" style="flex:1;padding:14px 10px;border:2px solid var(--border);background:var(--bg2);color:var(--text);border-radius:12px;cursor:pointer;font-size:15px;font-weight:700">🇲🇦 العربية</button>
    </div>
    <button id="_waCancel" style="margin-top:14px;width:100%;padding:10px;border:1px solid var(--border);background:transparent;color:var(--text);border-radius:10px;cursor:pointer;font-size:13px">${currentLang==='ar' ? 'إلغاء' : 'Annuler'}</button>
  </div>`;
  document.body.appendChild(modal);
  const close = () => modal.remove();
  modal.querySelector('#_waFr').onclick = () => { const win = window.open('about:blank', '_blank'); close(); callback('fr', win); };
  modal.querySelector('#_waAr').onclick = () => { const win = window.open('about:blank', '_blank'); close(); callback('ar', win); };
  modal.querySelector('#_waCancel').onclick = close;
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
}

async function cancelOrder(id) {
  const reason = prompt(currentLang==='ar' ? 'سبب الإلغاء؟' : 'Motif d\'annulation ?') || '';
  try {
    await api(`/api/orders/${id}/cancel`, { method: 'PUT', body: JSON.stringify({ reason }) });
    toast('Commande annulée', 'success');
    loadOrders(); loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

async function archiveOrder(id) {
  if (!confirm(currentLang === 'ar' ? 'Archiver ce commande et le déplacer dans l\'Historique ?' : 'Archiver cette commande et la déplacer dans l\'Historique ?')) return;
  try {
    await api(`/api/orders/${id}/archive`, { method: 'PUT', body: '{}' });
    toast(currentLang === 'ar' ? 'Commande archivée dans l\'Historique' : 'Commande archivée dans l\'Historique', 'success');
    loadOrders(); loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

// moveOrder is defined above (replaced by showSelectDialog version)

async function searchOrders(q) {
  if (q.trim().length < 2) { loadOrders(); return; }
  renderOrders(await api('/api/search?q=' + encodeURIComponent(q)));
}

// ---- PICKUP MODULE ----
async function lookupPickup() {
  const code = ($('pickupCode').value || '').trim().toUpperCase();
  if (!code) { toast('Entrez un code', 'error'); return; }
  try {
    const o = await api('/api/pickup/' + code);
    renderPickupResult(o);
  } catch (e) {
    $('pickupResult').innerHTML = `<div class="alert-banner">${ico('alert')} ${currentLang === 'ar' ? 'الرمز غير صالح.' : 'Code invalide ou commande introuvable.'}</div>`;
  }
}

function renderPickupResult(o) {
  const isReady = o.global_status === 'ready';
  $('pickupResult').innerHTML = `
    <div class="pickup-result" style="border-color:${isReady ? 'var(--ok)' : 'var(--warn)'}">
      <h3>${o.customer_name}</h3>
      <div class="pickup-info">
        <div class="pickup-info-item"><span>${t('order_num')}</span><b>${o.order_number}</b></div>
        <div class="pickup-info-item"><span>${t('status')}</span><b><span class="badge ${o.global_status}">${labelStatus(o.global_status)}</span></b></div>
        <div class="pickup-info-item"><span>${t('service_type')}</span><b>${labelService(o.service_type)}</b></div>
        <div class="pickup-info-item"><span>${t('amount')}</span><b>${money(o.total_price)}</b></div>
        <div class="pickup-info-item"><span>${t('deposit_date')}</span><b>${fmtDate(o.deposit_date)}</b></div>
        <div class="pickup-info-item"><span>${t('phone')}</span><b>${o.customer_phone}</b></div>
        ${o.authorized_person_name ? `<div class="pickup-info-item"><span>${t('auth_person')}</span><b>${o.authorized_person_name}${o.authorized_person_relation ? ' — ' + o.authorized_person_relation : ''}</b></div>` : ''}
      </div>
      <h3 style="margin-top:12px">Articles</h3>
      <ul class="items-list">
        ${(o.items || []).map(it => `<li><span>${it.article_type}</span><span class="badge ${it.status}">${labelStatus(it.status)}</span></li>`).join('')}
      </ul>
      ${isReady ? `
        <br>
        <button class="primary" onclick="doPickup('${o.pickup_code}','${o.customer_phone}',${o.id})" style="width:100%;padding:16px;font-size:16px">
          ${ico('check')} ${t('pickup_order')}
        </button>` : `<div class="alert-banner warn" style="margin-top:12px">${ico('alert')} ${currentLang === 'ar' ? 'الطلب غير جاهز بعد.' : 'La commande n\'est pas encore prête.'}</div>`}
    </div>`;
}

async function doPickup(code, phone, id) {
  if (!confirm(currentLang === 'ar' ? 'تأكيد تسليم الطلب؟' : 'Confirmer la remise de la commande ?')) return;
  try {
    await api(`/api/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status: 'picked_up' }) });
    toast(currentLang === 'ar' ? 'تم تسليم الطلب!' : 'Commande remise avec succès !', 'success');
    $('pickupCode').value = '';
    $('pickupResult').innerHTML = `<div class="alert-banner" style="background:var(--ok);color:white;border-color:var(--ok)">${ico('check')} ${currentLang === 'ar' ? 'تم التسليم بنجاح.' : 'Commande remise et archivée dans l\'historique.'}</div>`;
    loadDashboard();
  } catch (e) { toast(e.message, 'error'); }
}

// ---- ZONES ----
async function loadZones() {
  zones = await api('/api/zones');
  const sel = $('nc_zone');
  if (sel) sel.innerHTML = `<option value="">${currentLang === 'ar' ? 'غير محددة' : 'Non localisée'}</option>` + zones.map(z => `<option value="${z.id}">${z.name}</option>`).join('');
  renderZones();
  renderZoneBoard();
}

function renderZoneBoard() {
  const board = $('zoneBoard');
  if (!board) return;
  api('/api/orders').then(orders => {
    board.innerHTML = zones.map(z => {
      const list = orders.filter(o => Number(o.zone_id) === Number(z.id) && !['picked_up', 'cancelled'].includes(o.global_status));
      return `<div class="zone-card" style="border-left-color:${z.color}">
        <h3>${z.name}</h3><p class="muted" style="font-size:12px">${z.description || ''}</p>
        <b>${list.length} ${currentLang === 'ar' ? 'طلب' : 'commande(s)'}</b>
        <ul>${list.slice(0, 5).map(o => `<li>${o.order_number} — ${o.customer_name} <span class="badge ${o.global_status}" style="font-size:10px">${labelStatus(o.global_status)}</span></li>`).join('')}</ul>
      </div>`;
    }).join('');
  });
}

function renderZones() {
  const el = $('zonesList');
  if (!el) return;
  el.innerHTML = zones.map(z => `<div class="zone-card" style="border-left-color:${z.color}">
    <h3>${z.name}</h3><p>${z.description || ''}</p>
    <button onclick="deleteZone(${z.id})" class="btn-danger" style="padding:7px 12px;font-size:12px;margin-top:8px">${ico('trash')} Supprimer</button>
  </div>`).join('');
}

async function saveZone() {
  await api('/api/zones', { method: 'POST', body: JSON.stringify({ name: $('zoneName').value, description: $('zoneDesc').value, color: $('zoneColor').value }) });
  $('zoneName').value = ''; $('zoneDesc').value = '';
  toast('Zone ajoutée', 'success'); loadZones();
}

async function deleteZone(id) {
  if (!confirm('Supprimer cette zone ?')) return;
  await api('/api/zones/' + id, { method: 'DELETE' });
  toast('Zone supprimée'); loadZones();
}

// ---- CATALOG ADMIN ----
function renderCatalogAdmin() {
  const el = $('catalogList');
  if (!el) return;
  el.innerHTML = catalog.map(it => `<div class="catalog-card" style="cursor:default" id="ccard_${it.id}">
    <div class="pic" data-fallback='${articleIcon(it.name).replaceAll("'", "&#39;")}'>${photoHtml(it)}</div>
    <b>${it.name}</b>${it.name_ar ? `<small class="muted" dir="rtl" style="display:block">${it.name_ar}</small>` : ''}
    <p class="muted" style="font-size:11px">${it.description || it.category || ''}</p>
    <span class="price">${money(it.price)}</span>
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px">
      <button onclick="photoUploadInline(${it.id})" title="${t('photo_upload')}" style="flex:1;min-width:80px;padding:5px 6px;font-size:11px;background:var(--p);color:#fff;border:0;border-radius:8px;cursor:pointer">📷 ${currentLang==='ar'?'رفع صورة':'Téléverser'}</button>
      ${it.photo ? `<button onclick="deletePhoto(${it.id})" title="${currentLang==='ar'?'حذف الصورة':'Supprimer image'}" style="padding:5px 8px;font-size:11px;background:#ef4444;color:#fff;border:0;border-radius:8px;cursor:pointer">🗑️</button>` : ''}
    </div>
    <input type="file" id="pf_${it.id}" accept="image/*" style="display:none" onchange="applyPhotoUpload(${it.id}, this)">
    <div class="actions" style="margin-top:6px">
      <button onclick="editCatalog(${it.id})" title="Modifier">${ico('edit')}</button>
      <button onclick="deleteCatalog(${it.id})" class="danger" title="Supprimer">${ico('trash')}</button>
    </div>
  </div>`).join('');
}

function photoUploadInline(id) {
  const input = document.getElementById('pf_' + id);
  if (input) input.click();
}

async function applyPhotoUpload(id, input) {
  if (!input.files || !input.files[0]) return;
  try {
    const fd = new FormData();
    fd.append('photo', input.files[0]);
    const r = await fetch('/api/catalog/' + id + '/photo', { method: 'POST', body: fd });
    const d = await r.json();
    if (!d.success) throw new Error(d.error || 'Erreur upload');
    // Update in-memory catalog and refresh card
    const idx = catalog.findIndex(x => x.id === id);
    if (idx !== -1) catalog[idx].photo = d.photo;
    renderCatalogAdmin();
    toast(t('photo_updated'), 'success');
  } catch (e) { toast(e.message, 'error'); }
}

async function deletePhoto(id) {
  if (!confirm(currentLang === 'ar' ? 'حذف صورة هذا المقال؟' : 'Supprimer la photo de cet article ?')) return;
  try {
    const payload = { ...catalog.find(x => x.id === id), photo: '' };
    await api('/api/catalog/' + id, { method: 'PUT', body: JSON.stringify(payload) });
    const idx = catalog.findIndex(x => x.id === id);
    if (idx !== -1) catalog[idx].photo = '';
    renderCatalogAdmin();
    toast(currentLang === 'ar' ? 'تم حذف الصورة' : 'Photo supprimée', 'success');
  } catch (e) { toast(e.message, 'error'); }
}

async function uploadCatalogPhoto(itemId, fileInput) {
  if (!fileInput || !fileInput.files || !fileInput.files[0]) return null;
  const fd = new FormData();
  fd.append('photo', fileInput.files[0]);
  const r = await fetch('/api/catalog/' + itemId + '/photo', { method: 'POST', body: fd });
  const d = await r.json();
  if (!d.success) throw new Error(d.error || 'Upload échoué');
  return d.photo;
}

async function saveCatalogItem() {
  try {
    const created = await api('/api/catalog', { method: 'POST', body: JSON.stringify({
      name: $('catName').value, name_ar: $('catAr').value,
      category: $('catCategory').value || 'Vêtements',
      price: $('catPrice').value, photo: $('catPhoto').value, description: $('catDesc').value
    }) });
    // Si un fichier a été choisi, on le téléverse après création
    const file = $('catPhotoFile');
    if (created && created.item && file && file.files && file.files[0]) {
      try { await uploadCatalogPhoto(created.item.id, file); } catch (err) { toast(err.message, 'error'); }
    }
    ['catName', 'catAr', 'catPrice', 'catPhoto', 'catDesc'].forEach(id => { if ($(id)) $(id).value = ''; });
    if (file) file.value = '';
    toast(currentLang === 'ar' ? 'تمت إضافة المقال' : 'Article ajouté', 'success');
    loadCatalog();
  } catch (e) { toast(e.message, 'error'); }
}

async function editCatalog(id) {
  const it = catalog.find(x => x.id === id);
  if (!it) return;
  const old = $('_editCatalog'); if (old) old.remove();
  const overlay = document.createElement('div');
  overlay.id = '_editCatalog';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  overlay.innerHTML = `<div style="background:var(--bg);color:var(--text);border-radius:16px;padding:22px;width:min(440px,100%);max-height:90vh;overflow:auto;box-shadow:0 10px 50px rgba(0,0,0,.35)">
    <h3 style="margin:0 0 14px">${t('edit_article')}</h3>
    <label style="display:block;font-size:12px;margin-bottom:8px">${t('name_fr')}<input id="_eName" value="${(it.name||'').replace(/"/g,'&quot;')}" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg2);color:var(--text)"></label>
    <label style="display:block;font-size:12px;margin-bottom:8px">${t('name_ar')}<input id="_eNameAr" value="${(it.name_ar||'').replace(/"/g,'&quot;')}" dir="auto" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg2);color:var(--text)"></label>
    <label style="display:block;font-size:12px;margin-bottom:8px">${t('category')}<input id="_eCat" value="${(it.category||'').replace(/"/g,'&quot;')}" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg2);color:var(--text)"></label>
    <label style="display:block;font-size:12px;margin-bottom:8px">${t('price')}<input id="_ePrice" type="number" min="0" value="${it.price||0}" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg2);color:var(--text)"></label>
    <label style="display:block;font-size:12px;margin-bottom:8px">${t('description')}<input id="_eDesc" value="${(it.description||'').replace(/"/g,'&quot;')}" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg2);color:var(--text)"></label>
    <div style="margin:10px 0;background:var(--bg2);border:1px solid var(--border);border-radius:10px;padding:12px">
      <div style="font-size:12px;font-weight:600;margin-bottom:8px">📷 ${t('replace_photo')}</div>
      <div style="display:flex;align-items:flex-start;gap:12px">
        <div id="_ePhotoPreview" style="width:72px;height:72px;border-radius:10px;border:1px solid var(--border);background:var(--bg);overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:28px">
          ${it.photo ? `<img src="${it.photo}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentNode.innerHTML='📦'">` : '📦'}
        </div>
        <div style="flex:1">
          <button id="_eBrowse" style="width:100%;padding:8px;background:var(--p);color:#fff;border:0;border-radius:8px;cursor:pointer;font-size:12px;margin-bottom:6px">📂 ${currentLang==='ar'?'اختيار صورة':'Choisir une image'}</button>
          <input id="_eFile" type="file" accept="image/*" style="display:none">
          <input id="_ePhotoUrl" placeholder="${t('photo_url')}" value="${(it.photo||'').replace(/"/g,'&quot;')}" style="width:100%;box-sizing:border-box;padding:7px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:11px">
          ${it.photo ? `<button id="_eDelPhoto" style="margin-top:6px;width:100%;padding:6px;background:#ef4444;color:#fff;border:0;border-radius:8px;cursor:pointer;font-size:11px">🗑️ ${currentLang==='ar'?'حذف الصورة':'Supprimer la photo'}</button>` : ''}
        </div>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button id="_eSave" class="primary" style="flex:1;padding:10px;border:0;background:var(--p);color:#fff;border-radius:10px;cursor:pointer;font-weight:700">${t('save')}</button>
      <button id="_eCancel" style="flex:1;padding:10px;border:1px solid var(--border);background:var(--bg2);color:var(--text);border-radius:10px;cursor:pointer">${t('cancel')}</button>
    </div>
  </div>`;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('#_eCancel').onclick = close;
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  // Wire browse button → file input
  overlay.querySelector('#_eBrowse').onclick = () => overlay.querySelector('#_eFile').click();
  // Preview chosen file
  overlay.querySelector('#_eFile').onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const prev = overlay.querySelector('#_ePhotoPreview');
    if (prev) prev.innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:cover">`;
    overlay.querySelector('#_ePhotoUrl').value = '';
  };
  // Delete photo
  const delBtn = overlay.querySelector('#_eDelPhoto');
  if (delBtn) delBtn.onclick = () => {
    overlay.querySelector('#_ePhotoUrl').value = '';
    overlay.querySelector('#_eFile').value = '';
    const prev = overlay.querySelector('#_ePhotoPreview');
    if (prev) prev.innerHTML = '📦';
    delBtn.style.display = 'none';
  };
  overlay.querySelector('#_eSave').onclick = async () => {
    try {
      const payload = {
        name: overlay.querySelector('#_eName').value.trim() || it.name,
        name_ar: overlay.querySelector('#_eNameAr').value.trim(),
        category: overlay.querySelector('#_eCat').value.trim() || 'Vêtements',
        price: parseFloat(overlay.querySelector('#_ePrice').value) || 0,
        description: overlay.querySelector('#_eDesc').value.trim(),
        photo: overlay.querySelector('#_ePhotoUrl').value.trim(),
        active: 1,
      };
      await api('/api/catalog/' + id, { method: 'PUT', body: JSON.stringify(payload) });
      const file = overlay.querySelector('#_eFile');
      if (file && file.files && file.files[0]) {
        await uploadCatalogPhoto(id, file);
      }
      toast(currentLang === 'ar' ? 'تم التعديل' : 'Article modifié', 'success');
      close(); loadCatalog();
    } catch (e) { toast(e.message, 'error'); }
  };
}

async function deleteCatalog(id) {
  if (!confirm(t('confirm_delete'))) return;
  try {
    await api('/api/catalog/' + id, { method: 'DELETE' });
    // mise à jour immédiate de l'UI sans attendre le rechargement
    catalog = catalog.filter(it => it.id !== id);
    renderCatalogAdmin();
    renderCategories();
    filterCatalog($('catalogSearch') ? $('catalogSearch').value : '');
    toast(t('article_deleted'), 'success');
    loadCatalog();
  } catch (e) { toast(e.message, 'error'); }
}

// ---- EMPLOYEES ----
async function loadEmployees() {
  const arr = await api('/api/employees');
  $('employeesList').innerHTML = arr.map(e => `<div class="selected-row">
    <span>${e.full_name} — <small class="muted">${e.username}</small></span>
    <button onclick="deleteEmployee(${e.id})" class="btn-danger" style="padding:6px 10px;font-size:12px">${ico('trash')}</button>
  </div>`).join('') || `<p class="muted">${currentLang === 'ar' ? 'لا يوجد موظفون.' : 'Aucun employé.'}</p>`;
}

async function createEmployee() {
  const fn = $('empName').value.trim(), un = $('empUser').value.trim(), pw = $('empPwd').value.trim();
  if (!fn || !un || !pw) { toast('Champs obligatoires', 'error'); return; }
  try {
    await api('/api/employees', { method: 'POST', body: JSON.stringify({ full_name: fn, username: un, password: pw }) });
    $('empName').value = $('empUser').value = $('empPwd').value = '';
    toast('Employé créé', 'success'); loadEmployees();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteEmployee(id) {
  if (!confirm('Supprimer cet employé ?')) return;
  await api('/api/employees/' + id, { method: 'DELETE' });
  toast('Employé supprimé'); loadEmployees();
}

// ---- HISTORY ----
async function loadHistory() {
  const params = new URLSearchParams();
  if ($('histDateFrom')?.value) params.set('date_from', $('histDateFrom').value);
  if ($('histDateTo')?.value) params.set('date_to', $('histDateTo').value);
  if ($('histCustomer')?.value) params.set('customer', $('histCustomer').value);
  if ($('histStatus')?.value && $('histStatus').value !== 'all') params.set('status', $('histStatus').value);
  historyData = await api('/api/history?' + params.toString());
  renderHistoryTable(historyData);
}

function renderHistoryTable(data) {
  const tbody = $('historyBody');
  tbody.innerHTML = data.map(o => `<tr>
    <td>${o.order_number}</td>
    <td>${o.customer_name}</td>
    <td>${o.customer_phone}</td>
    <td>${labelService(o.service_type)}</td>
    <td>${fmtDate(o.deposit_date)}</td>
    <td>${fmtDate(o.expected_pickup_date)}</td>
    <td>${o.actual_pickup_date ? fmtDate(o.actual_pickup_date) : '-'}</td>
    <td><b>${money(o.total_price)}</b></td>
    <td style="letter-spacing:1px;font-weight:700;color:var(--p)">${o.pickup_code}</td>
    <td><span class="badge ${o.global_status}">${labelStatus(o.global_status)}</span></td>
  </tr>`).join('') || `<tr><td colspan="10" style="text-align:center;color:var(--muted);padding:30px">${currentLang === 'ar' ? 'لا توجد نتائج.' : 'Aucun résultat.'}</td></tr>`;
}

function exportHistoryPDF() {
  if (!historyData.length) { toast('Aucune donnée à exporter', 'error'); return; }
  const rows = historyData.map(o =>
    `${o.order_number}\t${o.customer_name}\t${o.customer_phone}\t${labelService(o.service_type)}\t${fmtDate(o.deposit_date)}\t${fmtDate(o.expected_pickup_date)}\t${o.actual_pickup_date ? fmtDate(o.actual_pickup_date) : '-'}\t${money(o.total_price)}\t${o.pickup_code}\t${labelStatus(o.global_status)}`
  ).join('\n');
  const header = `N° Commande\tClient\tTéléphone\tService\tDépôt\tPrévu\tRetrait\tMontant\tCode\tStatut\n`;
  const w = window.open('', '_blank');
  w.document.write(`<html><head><title>Historique Pressing</title><style>body{font-family:Arial;font-size:12px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:6px}th{background:#6C3EF4;color:white}@media print{}</style></head><body>
    <h2>Historique — ${new Date().toLocaleDateString()}</h2>
    <table><thead><tr>${['N° Commande','Client','Téléphone','Service','Dépôt','Prévu','Retrait','Montant','Code','Statut'].map(h=>`<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${historyData.map(o=>`<tr><td>${o.order_number}</td><td>${o.customer_name}</td><td>${o.customer_phone}</td><td>${labelService(o.service_type)}</td><td>${fmtDate(o.deposit_date)}</td><td>${fmtDate(o.expected_pickup_date)}</td><td>${o.actual_pickup_date?fmtDate(o.actual_pickup_date):'-'}</td><td>${money(o.total_price)}</td><td>${o.pickup_code}</td><td>${labelStatus(o.global_status)}</td></tr>`).join('')}</tbody>
    </table><script>window.print();</scr`+`ipt></body></html>`);
  w.document.close();
}

function exportHistoryExcel() {
  if (!historyData.length) { toast('Aucune donnée à exporter', 'error'); return; }
  const header = ['N° Commande', 'Client', 'Téléphone', 'Service', 'Dépôt', 'Prévu', 'Retrait', 'Montant (DH)', 'Code Retrait', 'Statut'];
  const rows = historyData.map(o => [
    o.order_number, o.customer_name, o.customer_phone, labelService(o.service_type),
    fmtDate(o.deposit_date), fmtDate(o.expected_pickup_date),
    o.actual_pickup_date ? fmtDate(o.actual_pickup_date) : '-',
    Math.round(o.total_price || 0), o.pickup_code, labelStatus(o.global_status)
  ]);
  const csv = [header, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const bom = '\uFEFF';
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `historique_pressing_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
  toast('Export CSV téléchargé', 'success');
}

// ---- REMINDERS ----
async function loadReminders(days) {
  try {
    const data = await api(`/api/reminders/${days}days`);
    const el = $('remindersList');
    if (!data.length) {
      el.innerHTML = `<p class="muted" style="text-align:center;padding:30px">${ico('check')} ${currentLang === 'ar' ? 'لا توجد تذكيرات.' : 'Aucun rappel pour le moment.'}</p>`;
      return;
    }
    el.innerHTML = `
      ${days === 90 ? '<div class="alert-banner">'+ico('alert')+' Ces commandes sont en attente depuis plus de 90 jours !</div>' : '<div class="alert-banner warn">'+ico('clock')+' Ces commandes sont prêtes depuis plus de 30 jours.</div>'}
      <div class="grid">
        ${data.map(o => `<div class="order-card">
          <span class="badge ${o.global_status}">${labelStatus(o.global_status)}</span>
          <h3>${o.customer_name}</h3>
          <p class="order-meta">${ico('phone')} ${o.customer_phone}</p>
          <p class="order-meta">${ico('key')} ${o.pickup_code} · ${ico('calendar')} Dépôt: ${fmtDate(o.deposit_date)}</p>
          <p class="order-meta"><b>${money(o.total_price)}</b></p>
          <div class="actions">
            <button class="btn-wa" onclick="sendWAReminderLang(${o.id},'${o.customer_phone.replace(/'/g,'')}',${days})">${ico('whatsapp')} ${t('send_whatsapp')}</button>
          </div>
        </div>`).join('')}
      </div>`;
  } catch (e) { toast(e.message, 'error'); }
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', init);
// Allow pressing Enter in pickup code field
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.activeElement?.id === 'pickupCode') lookupPickup();
});

function sendWAReminderLang(id, phone, days) {
  const route = days === 90 ? 'alert90' : 'reminder30';
  showWALangModal(async (lang, win) => {
    try {
      const res = await api(`/api/whatsapp/${route}/${id}?lang=${lang}`);
      openWA(phone, res.message, win);
    } catch (e) { toast(e.message, 'error'); }
  });
}

// ---- WA TEMPLATES SETTINGS ----
let waTemplates = {};

async function loadWASettings() {
  try {
    waTemplates = await api('/api/settings/wa-templates');
    renderWASettings();
  } catch (e) { toast(e.message, 'error'); }
}

function renderWASettings() {
  const el = document.getElementById('waSettingsContainer');
  if (!el) return;
  const keys = Object.keys(waTemplates);
  el.innerHTML = keys.map(key => {
    const tpl = waTemplates[key];
    const labelFr = tpl.label?.fr || key;
    const labelAr = tpl.label?.ar || key;
    return `<div style="background:var(--bg2);border-radius:14px;padding:18px;margin-bottom:16px;border:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <span style="font-size:20px">💬</span>
        <div><b style="font-size:14px">${labelFr}</b>
        <span style="margin:0 8px;color:var(--text-muted)">·</span>
        <span style="font-size:13px;color:var(--text-muted)" dir="rtl">${labelAr}</span></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div>
          <label style="font-size:11px;font-weight:600;color:var(--text-muted);display:block;margin-bottom:4px">🇫🇷 Français</label>
          <textarea id="wat_${key}_fr" rows="6" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--bg);color:var(--text);font-size:12px;resize:vertical;font-family:inherit">${escHtml(tpl.fr)}</textarea>
          <button onclick="resetWATpl('${key}','fr')" style="margin-top:4px;font-size:11px;padding:4px 10px;border:1px solid var(--border);background:transparent;color:var(--text-muted);border-radius:8px;cursor:pointer">↩ Réinitialiser</button>
        </div>
        <div>
          <label style="font-size:11px;font-weight:600;color:var(--text-muted);display:block;margin-bottom:4px">🇲🇦 العربية</label>
          <textarea id="wat_${key}_ar" rows="6" dir="rtl" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--bg);color:var(--text);font-size:12px;resize:vertical;font-family:inherit">${escHtml(tpl.ar)}</textarea>
          <button onclick="resetWATpl('${key}','ar')" style="margin-top:4px;font-size:11px;padding:4px 10px;border:1px solid var(--border);background:transparent;color:var(--text-muted);border-radius:8px;cursor:pointer">↩ إعادة تعيين</button>
        </div>
      </div>
    </div>`;
  }).join('') +
  `<p style="font-size:11px;color:var(--text-muted);margin:0 0 12px">Variables disponibles : <code>{name}</code> <code>{num}</code> <code>{code}</code> <code>{date}</code></p>
   <button onclick="saveWASettings()" style="padding:12px 30px;background:var(--p);color:#fff;border:0;border-radius:12px;cursor:pointer;font-weight:700;font-size:14px">💾 Enregistrer les modèles</button>`;
}

function escHtml(s) {
  return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

async function saveWASettings() {
  const payload = {};
  for (const key of Object.keys(waTemplates)) {
    payload[key] = {
      fr: document.getElementById(`wat_${key}_fr`)?.value || '',
      ar: document.getElementById(`wat_${key}_ar`)?.value || '',
    };
  }
  try {
    await api('/api/settings/wa-templates', { method: 'PUT', body: JSON.stringify(payload) });
    waTemplates = await api('/api/settings/wa-templates');
    toast('✅ Modèles enregistrés', 'success');
  } catch (e) { toast(e.message, 'error'); }
}

async function resetWATpl(key, lang) {
  if (!confirm('Réinitialiser ce modèle ?')) return;
  try {
    const res = await api('/api/settings/wa-templates/reset', { method: 'POST', body: JSON.stringify({ key, lang }) });
    if (res.value) {
      const el = document.getElementById(`wat_${key}_${lang}`);
      if (el) el.value = res.value;
      toast('Réinitialisé', 'success');
    }
  } catch (e) { toast(e.message, 'error'); }
}
