import {
  deleteArchivePrice,
  deleteArchiveWithdrawal,
  deleteSupply,
  deleteVendor,
  deleteWithdrawal,
  ensureDentalExpiryColumns,
  fetchDentalStock,
  insertArchivePrice,
  insertArchiveWithdrawal,
  insertDisposal,
  insertReport,
  insertSupply,
  insertVendor,
  insertWithdrawal,
  insertWithdrawalLog,
  listAppUsers,
  listLoginAccounts,
  loadProcurementData,
  loginUser,
  manageAppUser,
  deleteExternalSupply,
  deleteClinicStock,
  deleteCleaningItem,
  deleteCleaningWithdrawal,
  saveCleaningItem,
  saveCleaningWithdrawal,
  saveClinicStock,
  insertWarehouseInput,
  insertDispense,
  deleteDispense,
  ensureDentalWarehouseKindColumn,
  saveActivity,
  saveExternalSupply,
  saveSupplyRequest,
  updateSupply,
  updateVendor,
  upsertClinicNames,
} from "./supabaseClient.js";

const KEY = "anwar-khaybar-procurement";

const DEFAULT_LOW_STOCK = 2;

const EXTERNAL_SECTIONS = [
  ["endo", "sectionEndo"],
  ["filling", "sectionFilling"],
  ["ortho", "sectionOrtho"],
  ["pedo", "sectionPedo"],
  ["surgery", "sectionSurgery"],
  ["prostho", "sectionProstho"],
  ["general", "sectionGeneral"],
];

const CLINICS = [
  { id: "ahmed", ar: "عيادة دكتور أحمد", en: "Dr. Ahmed clinic", letter: "أ", color: "#0d6e6e", warehouses: ["dental", "general"] },
  { id: "faten", ar: "عيادة دكتورة فاتن", en: "Dr. Faten clinic", letter: "ف", color: "#0b2c3d", warehouses: ["dental", "general"] },
  { id: "sara", ar: "عيادة دكتورة سارة", en: "Dr. Sarah clinic", letter: "س", color: "#c9a227", warehouses: ["dental", "general"] },
  { id: "emergency", ar: "عيادة الطوارئ", en: "Emergency clinic", letter: "ط", color: "#b42318", warehouses: ["medical", "general"] },
  { id: "lab", ar: "المختبر", en: "Laboratory", letter: "م", color: "#1d4e89", warehouses: ["medical", "general"] },
  { id: "obgyn", ar: "عيادة النساء والولادة", en: "Obstetrics and gynecology clinic", letter: "ن", color: "#7a3e6d", warehouses: ["medical", "general"] },
  { id: "internal", ar: "عيادة الباطنة", en: "Internal medicine clinic", letter: "ب", color: "#0f6e56", warehouses: ["medical", "general"] },
];

const WAREHOUSES = [
  { id: "dental", ar: "مستودع الأسنان", en: "Dental warehouse" },
  { id: "general", ar: "مستودع عام", en: "General warehouse" },
  { id: "medical", ar: "مستودع طب بشري", en: "Medical warehouse" },
];

const DEPARTMENT_ACCOUNTS = [
  { clinicId: "lab", staffKind: "doctor" },
  { clinicId: "internal", staffKind: "doctor" },
  { clinicId: "obgyn", staffKind: "doctor" },
  { clinicId: "emergency", staffKind: "nurse" },
];

const LOGIN_PLACES = [
  { id: "office", ar: "الإدارة", en: "Administration", users: [
    { username: "البندري", ar: "البندري", en: "Al-Bandari", role: "admin" },
    { username: "يوسف الجهني", ar: "يوسف الجهني", en: "Yousef Al-Juhani", role: "admin" },
    { username: "النائب", ar: "النائب", en: "Deputy", role: "deputy" },
  ]},
  { id: "ahmed", users: [
    { username: "الطبيب أحمد", ar: "الطبيب أحمد", en: "Doctor Ahmed", role: "staff", staffKind: "doctor" },
    { username: "التمريض أماني", ar: "التمريض أماني", en: "Nurse Amani", role: "staff", staffKind: "nurse" },
  ]},
  { id: "faten", users: [
    { username: "الطبيب فاتن", ar: "الطبيب فاتن", en: "Doctor Faten", role: "staff", staffKind: "doctor" },
    { username: "التمريض رضا", ar: "التمريض رضا", en: "Nurse Reda", role: "staff", staffKind: "nurse" },
  ]},
  { id: "sara", users: [
    { username: "الطبيب سارة", ar: "الطبيب سارة", en: "Doctor Sarah", role: "staff", staffKind: "doctor" },
    { username: "التمريض أسماء", ar: "التمريض أسماء", en: "Nurse Asmaa", role: "staff", staffKind: "nurse" },
  ]},
  { id: "internal", users: [
    { username: "الطبيب أماني", ar: "الطبيب أماني", en: "Doctor Amani", role: "staff", staffKind: "doctor" },
  ]},
  { id: "obgyn", users: [
    { username: "الطبيب مروة", ar: "الطبيب مروة", en: "Doctor Marwa", role: "staff", staffKind: "doctor" },
  ]},
  { id: "lab", users: [
    { username: "المختبر", ar: "المختبر", en: "Laboratory", role: "staff", staffKind: "doctor" },
  ]},
  { id: "emergency", users: [
    { username: "تمريض عليا", ar: "تمريض عليا", en: "Nurse Olya", role: "staff", staffKind: "nurse" },
  ]},
];

const I18N = {
  ar: {
    hospitalName: "مستشفى أنوار خيبر",
    sidebarTitle: "متابعة المخزون و طلبات العيادات",
    loginSubtitle: "متابعة المخزون و طلبات العيادات",
    chooseAccount: "اختر الحساب",
    username: "اسم المستخدم",
    selectClinic: "اختر العيادة",
    selectUser: "اختر المستخدم",
    loginUser: "المستخدم",
    piecesPerBox: "حبات العلبة الواحدة",
    boxQty: "الكمية بالعلب",
    pieces: "حبات",
    selectUnit: "اختر الوحدة",
    unitBox: "علبة",
    unitBag: "كيس",
    unitGallon: "جالون",
    unitPacket: "بكت",
    unitPiece: "حبة",
    applyLoginNames: "تثبيت أسماء الدخول",
    loginNamesHint: "يثبت الأسماء الظاهرة في شاشة الدخول. الحساب الموجود يحتفظ بكلمة مروره، والحساب الجديد تظهر كلمة مروره مرة واحدة.",
    loginNamesReady: "الأسماء جاهزة. الحسابات الموجودة احتفظت بكلمات مرورها.",
    usernameTaken: "اسم الدخول مستخدم لحساب آخر.",
    saveUsername: "حفظ الاسم",
    usernameEmpty: "اكتب اسم المستخدم.",
    packNeedSql: "شغّل ملف sql/add_pack_and_login_names.sql مرة واحدة حتى يُحفظ عدد حبات العلبة وأسماء الدخول.",
    password: "كلمة المرور",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    settings: "إعدادات",
    clinicNames: "أسماء العيادات",
    saveClinicNames: "حفظ أسماء العيادات",
    clinicReport: "تقرير العيادة",
    dashboard: "لوحة التحكم",
    hospitalData: "بيانات المستشفى",
    supabaseConnected: "تم الاتصال بقاعدة البيانات",
    supabaseNoTables: "الاتصال ناجح، لكن لم يتم العثور على جداول مطابقة بعد.",
    supabaseError: "تعذر الاتصال بقاعدة البيانات",
    dbSaveError: "تعذر حفظ البيانات في قاعدة البيانات",
    dbLoadError: "تعذر قراءة البيانات من قاعدة البيانات",
    savedReports: "التقارير المحفوظة",
    saveReport: "حفظ التقرير",
    reportSaved: "تم حفظ التقرير",
    withdrawals: "مسحوبات العيادات",
    clinicRequests: "طلبات العيادة",
    supplies: "مستلزمات",
    dentalSupplies: "مستلزمات الأسنان",
    emergencySupplies: "مستلزمات الطوارئ",
    warehouse: "المستودع",
    warehouses: "المستودعات",
    dentalWarehouse: "مستودع الأسنان",
    generalWarehouse: "مستودع عام",
    medicalWarehouse: "مستودع طب بشري",
    warehouseHint: "كميات مستلزمات الأسنان المتاحة. أي سحب من العيادات يخصم من هذه الكمية.",
    dentalWarehouseHint: "مستودع الأسنان. عيادات الأسنان تسحب منه، ويمكنها أيضاً السحب من المستودع العام.",
    generalWarehouseHint: "مستلزمات مشتركة لكل العيادات. أي سحب من هذا المستودع يخصم من كميته.",
    medicalWarehouseHint: "مستودع المختبر والباطنة والنساء والولادة والطوارئ. السحب يخصم من هذه الكمية.",
    warehouseKindNeedSql: "لتفعيل المستودعات الجديدة وسجل المدخلات والصرف، شغّل ملف sql/add_departments.sql مرة واحدة ثم أعد تحميل الصفحة.",
    inputsArchive: "المدخلات",
    inputsHint: "كل كمية تُضاف إلى أحد المستودعات تُسجل هنا.",
    dispense: "صرف",
    dispenseDone: "تم الصرف",
    selectItem: "اختر الصنف",
    dispenseArchive: "أرشيف الصرف",
    weeklyDispense: "صرف الأسبوع",
    monthlyDispense: "صرف الشهر",
    weeklyValue: "قيمة الأسبوع",
    monthlyValue: "قيمة الشهر",
    expectedDays: "المدة المتوقعة بالأيام",
    onHand: "الكمية لدى القسم",
    pieWithdrawals: "حصة المسحوبات",
    noDispenseRate: "لا توجد حركة صرف كافية",
    createDepartmentUsers: "إنشاء حسابات الأقسام",
    departmentUsersHint: "ينشئ طبيباً للمختبر وطبيباً للباطنة وطبيباً للنساء والولادة وتمريضاً للطوارئ. تظهر بيانات الدخول مرة واحدة.",
    consumptionArchive: "أرشيف الاستهلاك",
    cleaningWarehouse: "مستودع مستلزمات النظافة",
    cleaningWarehouseHint: "أصناف النظافة والمطهرات والكميات المتاحة.",
    cleaningWithdrawals: "مسحوبات النظافة",
    cleaningWithdrawalsHint: "تسجيل سحب مستلزمات النظافة باسم الطالب، ويُخصم من رصيد المستودع.",
    cleaningAvailable: "الأصناف المتوفرة",
    minStock: "الحد الأدنى للتنبيه",
    minStockNeedSql: "شغّل ملف sql/add_item_min_stock.sql مرة واحدة حتى يُحفظ حد التنبيه لكل صنف.",
    department: "اسم الطالب",
    cleaningNeedSql: "نفّذ ملف sql/add_cleaning_supplies.sql مرة واحدة في Supabase لتفعيل مستلزمات النظافة.",
    cleaningLowCard: "مواد النظافة قاربت على النفاد",
    cleaningLowAlert: "تنبيه: يوجد {count} من مواد النظافة عند الحد الأدنى أو أقل. يلزم الشراء لتغطية النقص.",
    cleaningLowClear: "لا توجد مواد نظافة قاربة على النفاد.",
    cleaningLowTitle: "مواد النظافة التي تحتاج شراء",
    stockQty: "الكمية في المستودع (علب)",
    boxes: "علب",
    saveStock: "حفظ الكمية",
    warehouseExpirySaved: "تم حفظ تاريخ الصلاحية",
    expiryNeedSql: "تاريخ الصلاحية لم يُحفظ. شغّل ملف sql/add_expiry_and_disposals.sql مرة واحدة ثم أعد المحاولة.",
    externalQtyPending: "لم تُحفظ الكمية وتاريخ الصلاحية. شغّل ملف sql/add_external_supply_qty.sql مرة واحدة في قاعدة البيانات ثم أعد الحفظ.",
    externalQtySaved: "تم حفظ الكمية في المستودع",
    lowStockTitle: "تنبيه: منتجات على وشك النفاد",
    lowStockItem: "الكمية المتبقية من {name} هي {qty} علب، والمنتج على وشك النفاد.",
    lowStockCard: "قاربت على النفاد",
    lowStockCardAlert: "تنبيه: يوجد {count} من الأصناف وصلت إلى حد النفاد المحدد لها.",
    lowStockCardClear: "لا توجد مستلزمات قاربت على النفاد.",
    expiryCard: "قاربت صلاحيتها على الانتهاء",
    expiryCardAlert: "تحذير: يوجد {count} من الأصناف قاربت صلاحيتها أو تالفة.",
    expiryCardClear: "لا توجد مستلزمات قاربت صلاحيتها أو تالفة.",
    expiryDate: "تاريخ انتهاء الصلاحية",
    damagedItem: "الصنف تالف",
    damaged: "تالف",
    dispose: "إتلاف",
    confirmDispose: "هل تريد إتلاف الكمية المتبقية من {name} ({qty} علب)؟ لن تبقى في المستودع.",
    disposalReport: "تقرير الإتلاف",
    disposalReason: "سبب الإتلاف",
    reasonDamaged: "تالف",
    reasonExpired: "منتهي الصلاحية",
    reasonNear: "قارب انتهاء الصلاحية",
    daysLeft: "الأيام المتبقية",
    expiredSince: "منتهية منذ {days} يوم",
    expiresToday: "تنتهي اليوم",
    daysRemaining: "متبقي {days} يوم",
    noExpiry: "غير محدد",
    disposalValue: "قيمة الإتلاف",
    disposalTotal: "إجمالي قيمة الإتلاف",
    expiryHint: "يظهر الصنف هنا إذا كان تالفاً، أو إذا تبقى على صلاحيته شهران أو أقل.",
    insufficientStock: "الكمية المتاحة في المستودع لا تكفي لهذا السحب.",
    stockRequired: "حدّد الكمية المتاحة في المستودع قبل تسجيل السحب.",
    itemNotInWarehouse: "الصنف غير موجود في المستودع.",
    archive: "أرشيف",
    archiveWithdrawals: "ملفات السحوبات",
    archivePrices: "سجل الأسعار",
    archiveCharts: "أرشيف التقارير",
    withdrawalReportsArchive: "تقارير السحوبات",
    clinicDispenseArchive: "صرف العيادات",
    withdrawalReports: "تقارير المسحوبات",
    dispenseReports: "تقارير الصرف",
    archiveRequests: "الطلبات السابقة",
    searchProduct: "ابحث باسم المنتج",
    allClinics: "كل العيادات",
    goToItem: "الانتقال",
    requestDate: "تاريخ الطلب",
    printClinicRequests: "طباعة طلبات العيادة",
    currentMonthRequests: "طلبات الشهر الحالي",
    withdrawalPie: "مسحوبات الشهر",
    activityLog: "سجل العمليات",
    activityTime: "الساعة",
    activityAction: "العملية",
    activityDetail: "التفاصيل",
    allAccounts: "كل الحسابات",
    actLogin: "تسجيل الدخول",
    actLogout: "تسجيل الخروج",
    actRequestSend: "إرسال طلب",
    actRequestAccept: "قبول طلب",
    actRequestReject: "رفض طلب",
    actRequestEdit: "تعديل طلب",
    actRequestSave: "حفظ طلب",
    actWithdrawalAdd: "تسجيل مسحوب",
    actWithdrawalDelete: "حذف مسحوب",
    actDispense: "صرف من مخزون القسم",
    actDispenseDelete: "حذف صرف",
    actSupplyAdd: "إضافة صنف",
    actSupplyUpdate: "تعديل صنف",
    actSupplyDelete: "حذف صنف",
    actVendorAdd: "إضافة مورد",
    actVendorDelete: "حذف مورد",
    actStockSave: "تحديث كمية المستودع",
    actDispose: "إتلاف",
    actExternalAdd: "إضافة مستلزم خارجي",
    actExternalUpdate: "تحديث كمية المستلزم الخارجي",
    actExternalDelete: "حذف مستلزم خارجي",
    actCleaningAdd: "إضافة صنف نظافة",
    actCleaningUpdate: "تعديل صنف نظافة",
    actCleaningDelete: "حذف صنف نظافة",
    actCleaningWithdraw: "سحب مستلزم نظافة",
    actCleaningWithdrawDelete: "حذف مسحوب نظافة",
    actClinicNames: "تغيير أسماء العيادات",
    actClinicStockAdd: "إضافة صنف لمخزون العيادة",
    actUserCreate: "إنشاء حساب",
    actUserBan: "حظر حساب",
    actUserUnban: "إلغاء حظر حساب",
    actUserReset: "تغيير كلمة مرور حساب",
    actUserRename: "تغيير اسم مستخدم",
    searchItems: "ابحث عن صنف...",
    chartByVendor: "تغيّر الأسعار لكل مورد",
    chartCompare: "مقارنة أسعار الموردين",
    back: "رجوع",
    yearFile: "سنة",
    monthFile: "شهر",
    months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    weeklyReport: "التقرير الأسبوعي",
    monthlyReport: "التقرير الشهري",
    yearlyReport: "التقرير السنوي",
    close: "إغلاق",
    noData: "لا توجد بيانات",
    currency: "ر.س",
    print: "طباعة",
    savePdf: "حفظ PDF",
    loginError: "بيانات الدخول غير صحيحة",
    loginServerError: "تعذر التحقق من كلمة المرور. نفّذ ملف sql/secure_login.sql مرة واحدة في Supabase.",
    medicalSupplies: "مستلزمات الأسنان",
    vendors: "الموردون",
    addItem: "إضافة صنف",
    saveItem: "حفظ الصنف",
    itemName: "اسم الصنف",
    unitSize: "الحجم أو الوحدة",
    itemType: "النوع",
    vendor: "المورد",
    price: "السعر",
    bestPrices: "أفضل الأسعار",
    bestVendor: "أفضل مورد",
    lastUpdate: "تاريخ آخر تحديث",
    addVendor: "إضافة مورد",
    saveVendor: "حفظ المورد",
    vendorName: "اسم المورد",
    contactPerson: "الشخص المسؤول",
    phone: "رقم الجوال",
    email: "البريد الإلكتروني",
    emailOptional: "البريد الإلكتروني (اختياري)",
    confirmDeleteVendor: "هل تريد حذف هذا المورد؟",
    confirmDeleteItem: "هل تريد حذف هذا المنتج؟",
    confirmDeleteWithdrawal: "هل تريد حذف هذا المسحوب؟",
    confirmDeleteArchive: "هل تريد حذف هذا السجل من أرشيف السحوبات؟",
    confirmDeleteArchiveFile: "هل تريد حذف كل سجلات هذا الملف من الأرشيف؟",
    confirmDeletePrice: "هل تريد حذف هذا السجل من سجل الأسعار؟",
    deleteVendor: "حذف",
    vendorNotes: "ملاحظات",
    selectVendor: "اختر المورد",
    priceDiffs: "فروق الأسعار",
    sharedItems: "مقارنة الأصناف لدى أكثر من مورد",
    cheapest: "الأرخص",
    updatePrice: "تحديث السعر",
    edit: "تعديل",
    cancel: "إلغاء",
    savePrice: "حفظ السعر",
    none: "لا يوجد",
    noSharedItems: "لا توجد أصناف مشتركة بين أكثر من مورد بعد.",
    date: "التاريخ",
    quantity: "الكمية",
    requester: "الطالب",
    addWithdrawal: "إضافة مسحوب",
    selectProduct: "اختر المنتج",
    clinicTotals: "إجمالي كل العيادات",
    clinic: "العيادة",
    lines: "عدد المسحوبات",
    amount: "الإجمالي",
    reportTitle: "تقرير",
    reportWeekly: "أسبوعي",
    reportMonthly: "شهري",
    reportYearly: "سنوي",
    clinicTotal: "إجمالي العيادة",
    grandTotal: "الإجمالي النهائي",
    productsCount: "عدد الأصناف",
    vendorsCount: "عدد الموردين",
    withdrawalsCount: "عدد المسحوبات",
    withdrawalsAmount: "إجمالي المسحوبات",
    lineTotal: "الإجمالي",
    unitPrice: "سعر الوحدة",
    accountRole: "الدور",
    requests: "الطلبات",
    clinicStocks: "مخزون العيادات",
    myClinicStock: "مخزون العيادة",
    addClinicItem: "إضافة صنف موجود في العيادة",
    clinicItemList: "قائمة مخزون العيادات",
    clinicItemListHint: "اكتب الصنف ثم اختر العيادة. بعد الإضافة يحدد الطاقم العلب الكاملة والعلب المفتوحة وتاريخ الصلاحية.",
    assignClinic: "إضافة للعيادة",
    clinicItemExists: "هذا الصنف مضاف لهذه العيادة مسبقاً.",
    clinicItemSearch: "اختر صنفاً أو اكتب الاسم",
    clinicItemOtherSection: "هذا الصنف موجود في قسم {section}. سيتم إضافة الكمية في القسم الخاص به.",
    staffQtyHint: "اختر صنفاً من القائمة أو اكتب الاسم. إذا كان الصنف موجوداً تُضاف الكمية إليه، ثم أدخل العلب الكاملة والعلب المفتوحة وتاريخ الصلاحية.",
    completeBox: "العلبة الكاملة",
    openBoxes: "العلب المفتوحة",
    openBoxesNeedSql: "شغّل ملف sql/add_open_boxes.sql مرة واحدة حتى تُحفظ العلب المفتوحة.",
    clinicSectionNeedSql: "شغّل ملف sql/add_clinic_section.sql مرة واحدة حتى يُحفظ قسم الصنف في مخزون العيادة.",
    staffNoClinicItems: "لم تُضف أصناف لهذه العيادة بعد. الإضافة من حساب المسؤول أو النائب.",
    externalRequests: "طلبات خارجية",
    externalSupplies: "المستلزمات الخارجية",
    externalSuppliesHint: "قائمة للطلب من خارج المستشفى، مقسمة على الأقسام السبعة.",
    alertsTitle: "التنبيهات",
    guideTitle: "دليل الاستخدام",
    alertsEmpty: "لا توجد تنبيهات.",
    alertPlacesHint: "اختر العيادة أو المستودع. الرقم هو عدد التنبيهات في ذلك المكان.",
    alertSectionsHint: "اختر القسم. الرقم هو عدد التنبيهات في ذلك القسم.",
    alertItemsHint: "هذه الأصناف في المكان المحدد. الانتقال يفتح مكان التنبيه.",
    openAlertPlace: "فتح المكان",
    warehousesPlace: "المستودع",
    noExternalProducts: "لا توجد مستلزمات خارجية. أضفها من صفحة المستلزمات الخارجية.",
    noExternalSection: "لا توجد أصناف في هذا القسم.",
    externalSection: "القسم",
    externalSectionNeedSql: "شغّل ملف sql/add_external_section.sql مرة واحدة حتى يُحفظ قسم الصنف.",
    sectionEndo: "العصب",
    sectionFilling: "الحشوات",
    sectionOrtho: "التقويم",
    sectionPedo: "الأطفال",
    sectionSurgery: "الجراحة",
    sectionProstho: "التركيبات",
    sectionGeneral: "عامة",
    internalRequests: "طلبات داخلية",
    cleaningRequests: "طلبات النظافة",
    noCleaningProducts: "لا توجد مستلزمات نظافة متوفرة في المستودع.",
    cleaningRequestNeedSql: "نفّذ ملف sql/add_cleaning_requests.sql مرة واحدة في Supabase لتفعيل طلبات النظافة.",
    disposeRequest: "طلب إتلاف",
    returnRequest: "إعادة إلى المستودع",
    requestKind: "نوع الطلب",
    requestStatus: "الحالة",
    pending: "قيد الانتظار",
    accepted: "مقبول",
    rejected: "مرفوض",
    accept: "قبول",
    reject: "رفض",
    editRequest: "تعديل",
    saveRequest: "حفظ الطلب",
    requestSaved: "تم حفظ الطلب",
    sendRequest: "إرسال الطلب",
    requestNote: "ملاحظة",
    requestSent: "تم إرسال الطلب",
    approvedWithdrawals: "المسحوبات المعتمدة",
    warehouseStaffHint: "الأصناف المتوفرة في المستودع.",
    availableItems: "الأصناف المتوفرة",
    roleAdmin: "المسؤول",
    roleDeputy: "النائب",
    roleStaff: "طاقم العيادة",
    roleDoctor: "طبيب",
    roleNurse: "تمريض",
    accountBanned: "هذا الحساب محظور",
    passwordRule: "كلمة المرور يجب أن تكون 6 أرقام",
    userAdmin: "إدارة الحسابات",
    adminPassword: "كلمة مرور المسؤول",
    showUsers: "عرض الحسابات",
    addUser: "إضافة مستخدم",
    banUser: "حظر",
    unbanUser: "إلغاء الحظر",
    resetPassword: "تغيير كلمة المرور",
    staffKind: "الوظيفة",
    newAccount: "بيانات الحساب الجديد",
    passwordOnce: "تبقى كلمة المرور ظاهرة في جدول الحسابات.",
    passwordMissing: "غير محفوظة",
    savePassword: "حفظ",
    loginFixSql: "شغّل ملف sql/fix_login_password.sql مرة واحدة ثم أعد تحميل الصفحة.",
    adminLimit: "لا يمكن إضافة أكثر من مسؤولين اثنين.",
    deputyLimit: "يوجد نائب واحد بالفعل.",
    staffLimit: "هذه الوظيفة موجودة مسبقاً لهذه العيادة.",
    usersNeedSql: "نفّذ ملف sql/add_roles_and_requests.sql في Supabase لتفعيل إدارة الحسابات.",
    clinicAlertClear: "لا توجد تنبيهات على مخزون العيادة.",
    lowClinicStock: "الكمية المتبقية من {name} هي {qty}، والصنف قارب على النفاد.",
    clinicExpiryAlert: "{name} تنتهي صلاحيته خلال {days} يوم.",
    clinicExpiredAlert: "{name} منتهي الصلاحية.",
    savedMark: "محفوظ",
    confirmAccept: "هل تريد قبول هذا الطلب؟",
    confirmReject: "هل تريد رفض هذا الطلب؟",
    noRequestProducts: "لا توجد أصناف مطابقة لهذا النوع من الطلب.",
    disposeNote: "سبب عدم الإبلاغ عن قرب انتهاء المنتج",
    disposeNoteRequired: "الملاحظة إجبارية: اكتب سبب عدم الإبلاغ عن قرب انتهاء المنتج.",
    returnPendingAlert: "يوجد طلب إعادة إلى المستودع بانتظار القبول أو الرفض.",
    disposePendingAlert: "يوجد طلب إتلاف بانتظار القبول.",
    actClinicStockDelete: "حذف صنف من مخزون العيادة",
    actClinicStockRename: "تعديل اسم صنف في مخزون العيادة",
  },
  en: {
    hospitalName: "Anwar Khaybar Hospital",
    sidebarTitle: "Inventory and clinic requests",
    loginSubtitle: "Inventory and clinic requests",
    chooseAccount: "Choose an account",
    username: "Username",
    selectClinic: "Choose a clinic",
    selectUser: "Choose a user",
    loginUser: "User",
    piecesPerBox: "Pieces in one box",
    boxQty: "Quantity in boxes",
    pieces: "pieces",
    selectUnit: "Choose a unit",
    unitBox: "Box",
    unitBag: "Bag",
    unitGallon: "Gallon",
    unitPacket: "Packet",
    unitPiece: "Piece",
    applyLoginNames: "Apply login names",
    loginNamesHint: "Sets the names shown on the login screen. An existing account keeps its password. A new account shows its password once.",
    loginNamesReady: "The names are ready. Existing accounts kept their passwords.",
    usernameTaken: "That login name is already used by another account.",
    saveUsername: "Save name",
    usernameEmpty: "Enter the username.",
    packNeedSql: "Run sql/add_pack_and_login_names.sql once so the pieces per box and the login names can be saved.",
    password: "Password",
    login: "Sign in",
    logout: "Log out",
    settings: "Settings",
    clinicNames: "Clinic names",
    saveClinicNames: "Save clinic names",
    clinicReport: "Clinic report",
    dashboard: "Dashboard",
    hospitalData: "Hospital data",
    supabaseConnected: "Connected to the database",
    supabaseNoTables: "Connected, but no matching tables were found yet.",
    supabaseError: "Could not connect to the database",
    dbSaveError: "Could not save data to the database",
    dbLoadError: "Could not read data from the database",
    savedReports: "Saved reports",
    saveReport: "Save report",
    reportSaved: "Report saved",
    withdrawals: "Clinic withdrawals",
    clinicRequests: "Clinic requests",
    supplies: "Supplies",
    dentalSupplies: "Dental supplies",
    emergencySupplies: "Emergency supplies",
    warehouse: "Warehouse",
    warehouses: "Warehouses",
    dentalWarehouse: "Dental warehouse",
    generalWarehouse: "General warehouse",
    medicalWarehouse: "Medical warehouse",
    warehouseHint: "Available dental supply quantities. Clinic withdrawals are deducted from this stock.",
    dentalWarehouseHint: "Dental warehouse. Dental clinics withdraw from it, and they can also withdraw shared items from the general warehouse.",
    generalWarehouseHint: "Supplies shared by every clinic. A withdrawal reduces this quantity.",
    medicalWarehouseHint: "Warehouse for the laboratory, internal medicine, obstetrics, and emergency. A withdrawal reduces this quantity.",
    warehouseKindNeedSql: "To enable the new warehouses, the input log, and dispensing, run sql/add_departments.sql once, then reload the page.",
    inputsArchive: "Inputs",
    inputsHint: "Every quantity added to a warehouse is recorded here.",
    dispense: "Dispense",
    dispenseDone: "Dispensed",
    selectItem: "Choose an item",
    dispenseArchive: "Dispense archive",
    weeklyDispense: "Dispensed this week",
    monthlyDispense: "Dispensed this month",
    weeklyValue: "Week value",
    monthlyValue: "Month value",
    expectedDays: "Expected days left",
    onHand: "Quantity on hand",
    pieWithdrawals: "Withdrawal share",
    noDispenseRate: "Not enough dispensing history",
    createDepartmentUsers: "Create department accounts",
    departmentUsersHint: "Creates a doctor for the laboratory, internal medicine, and obstetrics, plus a nurse for emergency. The login details are shown once.",
    consumptionArchive: "Consumption archive",
    cleaningWarehouse: "Cleaning supplies warehouse",
    cleaningWarehouseHint: "Cleaning supplies, disinfectants, and available quantities.",
    cleaningWithdrawals: "Cleaning withdrawals",
    cleaningWithdrawalsHint: "Record cleaning supplies issued to a requester. The warehouse balance is reduced automatically.",
    cleaningAvailable: "Available items",
    minStock: "Low-stock threshold",
    minStockNeedSql: "Run sql/add_item_min_stock.sql once so each item can keep its own alert threshold.",
    department: "Requester name",
    cleaningNeedSql: "Run sql/add_cleaning_supplies.sql once in Supabase to enable cleaning supplies.",
    cleaningLowCard: "Cleaning supplies are running low",
    cleaningLowAlert: "Alert: {count} cleaning items are at or below the minimum. Purchase is needed to cover the shortage.",
    cleaningLowClear: "No cleaning supplies are running low.",
    cleaningLowTitle: "Cleaning supplies that need purchasing",
    stockQty: "Warehouse quantity (boxes)",
    boxes: "boxes",
    saveStock: "Save quantity",
    warehouseExpirySaved: "Expiry date saved",
    expiryNeedSql: "The expiry date was not saved. Run sql/add_expiry_and_disposals.sql once, then try again.",
    externalQtyPending: "Quantity and expiry were not saved. Run sql/add_external_supply_qty.sql once in the database, then save again.",
    externalQtySaved: "Quantity saved in the warehouse",
    lowStockTitle: "Alert: items are running low",
    lowStockItem: "{name} has {qty} boxes left and is about to run out.",
    lowStockCard: "Running low",
    lowStockCardAlert: "Alert: {count} items have reached their own low-stock limit.",
    lowStockCardClear: "No supplies are running low.",
    expiryCard: "Nearing expiry",
    expiryCardAlert: "Warning: {count} items are near expiry or damaged.",
    expiryCardClear: "No supplies are near expiry or damaged.",
    expiryDate: "Expiry date",
    damagedItem: "Item is damaged",
    damaged: "Damaged",
    dispose: "Dispose",
    confirmDispose: "Dispose the remaining quantity of {name} ({qty} boxes)? It will leave the warehouse.",
    disposalReport: "Disposal report",
    disposalReason: "Disposal reason",
    reasonDamaged: "Damaged",
    reasonExpired: "Expired",
    reasonNear: "Nearing expiry",
    daysLeft: "Days remaining",
    expiredSince: "Expired {days} days ago",
    expiresToday: "Expires today",
    daysRemaining: "{days} days left",
    noExpiry: "Not set",
    disposalValue: "Disposal value",
    disposalTotal: "Total disposal value",
    expiryHint: "An item appears here when it is damaged, or when two months or fewer remain before it expires.",
    insufficientStock: "The warehouse does not have enough of this item for the withdrawal.",
    stockRequired: "Set the available warehouse quantity before recording a withdrawal.",
    itemNotInWarehouse: "This item is not in the warehouse.",
    archive: "Archive",
    archiveWithdrawals: "Withdrawal files",
    archivePrices: "Price history",
    archiveCharts: "Report archive",
    withdrawalReportsArchive: "Withdrawal reports",
    clinicDispenseArchive: "Clinic dispensing",
    withdrawalReports: "Withdrawal reports",
    dispenseReports: "Dispense reports",
    archiveRequests: "Previous requests",
    searchProduct: "Search by product name",
    allClinics: "All clinics",
    goToItem: "Go to item",
    requestDate: "Request date",
    printClinicRequests: "Print clinic requests",
    currentMonthRequests: "Current month requests",
    withdrawalPie: "This month withdrawals",
    activityLog: "Activity log",
    activityTime: "Time",
    activityAction: "Action",
    activityDetail: "Details",
    allAccounts: "All accounts",
    actLogin: "Sign in",
    actLogout: "Sign out",
    actRequestSend: "Send request",
    actRequestAccept: "Accept request",
    actRequestReject: "Reject request",
    actRequestEdit: "Edit request",
    actRequestSave: "Save request",
    actWithdrawalAdd: "Record withdrawal",
    actWithdrawalDelete: "Delete withdrawal",
    actDispense: "Dispense from department stock",
    actDispenseDelete: "Delete a dispense",
    actSupplyAdd: "Add item",
    actSupplyUpdate: "Edit item",
    actSupplyDelete: "Delete item",
    actVendorAdd: "Add supplier",
    actVendorDelete: "Delete supplier",
    actStockSave: "Update warehouse quantity",
    actDispose: "Dispose",
    actExternalAdd: "Add external supply",
    actExternalUpdate: "Update external supply quantity",
    actExternalDelete: "Delete external supply",
    actCleaningAdd: "Add cleaning item",
    actCleaningUpdate: "Edit cleaning item",
    actCleaningDelete: "Delete cleaning item",
    actCleaningWithdraw: "Withdraw cleaning item",
    actCleaningWithdrawDelete: "Delete cleaning withdrawal",
    actClinicNames: "Change clinic names",
    actClinicStockAdd: "Add a clinic inventory item",
    actUserCreate: "Create account",
    actUserBan: "Ban account",
    actUserUnban: "Unban account",
    actUserReset: "Reset account password",
    actUserRename: "Rename account",
    searchItems: "Search items...",
    chartByVendor: "Price changes per supplier",
    chartCompare: "Supplier price comparison",
    back: "Back",
    yearFile: "Year",
    monthFile: "Month",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    weeklyReport: "Weekly report",
    monthlyReport: "Monthly report",
    yearlyReport: "Yearly report",
    close: "Close",
    noData: "No data",
    currency: "SAR",
    print: "Print",
    savePdf: "Save PDF",
    loginError: "Invalid login details",
    loginServerError: "Could not verify the password. Run sql/secure_login.sql once in Supabase.",
    medicalSupplies: "Dental supplies",
    vendors: "Suppliers",
    addItem: "Add item",
    saveItem: "Save item",
    itemName: "Item name",
    unitSize: "Size / unit",
    itemType: "Type",
    vendor: "Supplier",
    price: "Price",
    bestPrices: "Best prices",
    bestVendor: "Best supplier",
    lastUpdate: "Last update",
    addVendor: "Add supplier",
    saveVendor: "Save supplier",
    vendorName: "Supplier name",
    contactPerson: "Contact person",
    phone: "Mobile",
    email: "Email",
    emailOptional: "Email (optional)",
    confirmDeleteVendor: "Delete this supplier?",
    confirmDeleteItem: "Delete this product?",
    confirmDeleteWithdrawal: "Delete this withdrawal?",
    confirmDeleteArchive: "Delete this record from the withdrawal archive?",
    confirmDeleteArchiveFile: "Delete every record in this archive file?",
    confirmDeletePrice: "Delete this record from the price log?",
    deleteVendor: "Delete",
    vendorNotes: "Notes",
    selectVendor: "Select supplier",
    priceDiffs: "Price differences",
    sharedItems: "Compare items offered by more than one supplier",
    cheapest: "Cheapest",
    updatePrice: "Update price",
    edit: "Edit",
    cancel: "Cancel",
    savePrice: "Save price",
    none: "None",
    noSharedItems: "No items are offered by more than one supplier yet.",
    date: "Date",
    quantity: "Quantity",
    requester: "Requester",
    addWithdrawal: "Add withdrawal",
    selectProduct: "Select product",
    clinicTotals: "All clinics total",
    clinic: "Clinic",
    lines: "Withdrawals count",
    amount: "Total",
    reportTitle: "Report",
    reportWeekly: "Weekly",
    reportMonthly: "Monthly",
    reportYearly: "Yearly",
    clinicTotal: "Clinic total",
    grandTotal: "Final total",
    productsCount: "Items count",
    vendorsCount: "Suppliers count",
    withdrawalsCount: "Withdrawals count",
    withdrawalsAmount: "Withdrawals total",
    lineTotal: "Line total",
    unitPrice: "Unit price",
    accountRole: "Role",
    requests: "Requests",
    clinicStocks: "Clinic inventory",
    myClinicStock: "Clinic inventory",
    addClinicItem: "Add an item already in the clinic",
    clinicItemList: "Clinic item list",
    clinicItemListHint: "Write the item, choose the clinic, then add it. Clinic staff then set the complete boxes, the open boxes, and the expiry date.",
    assignClinic: "Add to clinic",
    clinicItemExists: "This item is already assigned to that clinic.",
    clinicItemSearch: "Choose an item or type the name",
    clinicItemOtherSection: "This item already exists in the {section} section. The quantity will be added in that section.",
    staffQtyHint: "Choose an item from the list or type the name. If the item already exists, the quantity is added to it. Then enter the complete boxes, the open boxes, and the expiry date.",
    completeBox: "Complete boxes",
    openBoxes: "Open boxes",
    openBoxesNeedSql: "Run sql/add_open_boxes.sql once so open boxes can be saved.",
    clinicSectionNeedSql: "Run sql/add_clinic_section.sql once so the clinic item section can be saved.",
    staffNoClinicItems: "No items have been assigned to this clinic yet. An admin or deputy adds them.",
    externalRequests: "External requests",
    externalSupplies: "External supplies",
    externalSuppliesHint: "A request list from outside the hospital, split into the seven sections.",
    alertsTitle: "Alerts",
    guideTitle: "User guide",
    alertsEmpty: "There are no alerts.",
    alertPlacesHint: "Choose a clinic or warehouse. The number is how many alerts are in that place.",
    alertSectionsHint: "Choose a section. The number is how many alerts are in that section.",
    alertItemsHint: "These items are in the selected place. Go opens the alert location.",
    openAlertPlace: "Open location",
    warehousesPlace: "Warehouse",
    noExternalProducts: "There are no external supplies yet. Add them on the external supplies page.",
    noExternalSection: "There are no items in this section.",
    externalSection: "Section",
    externalSectionNeedSql: "Run sql/add_external_section.sql once so the item section can be saved.",
    sectionEndo: "Endodontics",
    sectionFilling: "Fillings",
    sectionOrtho: "Orthodontics",
    sectionPedo: "Pediatrics",
    sectionSurgery: "Surgery",
    sectionProstho: "Prosthodontics",
    sectionGeneral: "General",
    internalRequests: "Internal requests",
    cleaningRequests: "Cleaning requests",
    noCleaningProducts: "No cleaning supplies are available in the warehouse.",
    cleaningRequestNeedSql: "Run sql/add_cleaning_requests.sql once in Supabase to enable cleaning requests.",
    disposeRequest: "Disposal request",
    returnRequest: "Return to warehouse",
    requestKind: "Request type",
    requestStatus: "Status",
    pending: "Pending",
    accepted: "Accepted",
    rejected: "Rejected",
    accept: "Accept",
    reject: "Reject",
    editRequest: "Edit",
    saveRequest: "Save request",
    requestSaved: "Request saved",
    sendRequest: "Send request",
    requestNote: "Note",
    requestSent: "Request sent",
    approvedWithdrawals: "Approved withdrawals",
    warehouseStaffHint: "Items available in the warehouse.",
    availableItems: "Available items",
    roleAdmin: "Admin",
    roleDeputy: "Deputy",
    roleStaff: "Clinic staff",
    roleDoctor: "Doctor",
    roleNurse: "Nurse",
    accountBanned: "This account is banned",
    passwordRule: "The password must be 6 digits",
    userAdmin: "Account management",
    adminPassword: "Admin password",
    showUsers: "Show accounts",
    addUser: "Add user",
    banUser: "Ban",
    unbanUser: "Unban",
    resetPassword: "Change password",
    staffKind: "Role in clinic",
    newAccount: "New account",
    passwordOnce: "The password stays visible in the account table.",
    passwordMissing: "Not saved",
    savePassword: "Save",
    loginFixSql: "Run sql/fix_login_password.sql once, then reload the page.",
    adminLimit: "There can be only two admins.",
    deputyLimit: "A deputy already exists.",
    staffLimit: "This clinic already has that staff role.",
    usersNeedSql: "Run sql/add_roles_and_requests.sql in Supabase to enable account management.",
    clinicAlertClear: "No clinic inventory alerts.",
    lowClinicStock: "{name} has {qty} left and is running low.",
    clinicExpiryAlert: "{name} expires in {days} days.",
    clinicExpiredAlert: "{name} is expired.",
    savedMark: "Saved",
    confirmAccept: "Accept this request?",
    confirmReject: "Reject this request?",
    noRequestProducts: "No matching items for this request type.",
    disposeNote: "Reason the near-expiry was not reported",
    disposeNoteRequired: "The note is required: write why the near-expiry was not reported.",
    returnPendingAlert: "A return-to-warehouse request is waiting for acceptance or rejection.",
    disposePendingAlert: "A disposal request is waiting for acceptance.",
    actClinicStockDelete: "Delete a clinic inventory item",
    actClinicStockRename: "Rename a clinic inventory item",
  },
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function uid(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}

function clinicName(id) {
  const custom = state.clinicNames && state.clinicNames[id];
  if (custom && String(custom).trim()) return String(custom).trim();
  const c = CLINICS.find((x) => x.id === id);
  if (!c) return id;
  return state.lang === "ar" ? c.ar : c.en;
}

function defaultClinicName(id) {
  const c = CLINICS.find((x) => x.id === id);
  if (!c) return id;
  return state.lang === "ar" ? c.ar : c.en;
}

function seed() {
  return {
    session: null,
    lang: "ar",
    suppliers: [],
    supplyItems: [],
    withdrawals: [],
    reports: [],
    withdrawalArchive: [],
    priceHistory: [],
    deletedWithdrawalIds: [],
    deletedSupplyIds: [],
    deletedArchiveWithdrawalIds: [],
    deletedArchivePriceIds: [],
    deletedArchivePriceKeys: [],
    disposals: [],
    clinicNames: {},
    requests: [],
    clinicStock: [],
    externalSupplies: [],
    cleaningItems: [],
    cleaningWithdrawals: [],
    cleaningMissing: false,
    activityLog: [],
    warehouseInputs: [],
    dispenses: [],
    warehouseInputsMissing: false,
    dispensesMissing: false,
    warehouseKindReady: true,
  };
}

function load() {
  localStorage.removeItem("anwar-khaybar-procurement-backup");
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    stored = {};
  }
  const data = seed();
  data.session = stored.session && typeof stored.session === "object" ? stored.session : null;
  data.lang = stored.lang && I18N[stored.lang] ? stored.lang : "ar";
  save(data);
  return data;
}

function save(data) {
  localStorage.setItem(KEY, JSON.stringify({
    session: data?.session || null,
    lang: data?.lang && I18N[data.lang] ? data.lang : "ar",
  }));
}

let state = load();

function t(key) {
  return (I18N[state.lang] || I18N.ar)[key] || key;
}

const UNIT_OPTIONS = [
  ["علبة", "unitBox"],
  ["كيس", "unitBag"],
  ["جالون", "unitGallon"],
  ["بكت", "unitPacket"],
  ["حبة", "unitPiece"],
];

function unitSelectHtml(selected = "", opts = {}) {
  const current = String(selected || "").trim();
  const known = UNIT_OPTIONS.some(([value]) => value === current);
  const extra = current && !known ? `<option value="${escapeAttr(current)}" selected>${escapeAttr(current)}</option>` : "";
  const options = UNIT_OPTIONS.map(([value, key]) => `<option value="${value}" ${value === current ? "selected" : ""}>${t(key)}</option>`).join("");
  const idAttr = opts.id ? ` id="${escapeAttr(opts.id)}"` : "";
  const nameAttr = opts.name === false ? "" : ` name="${escapeAttr(opts.name || "unit")}"`;
  return `<select${idAttr}${nameAttr} required><option value="">${t("selectUnit")}</option>${extra}${options}</select>`;
}

function setUnitField(field, unit) {
  const value = String(unit || "").trim();
  if (!field || !value) return;
  if (field.tagName === "SELECT") {
    if (![...field.options].some((option) => option.value === value)) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      field.appendChild(option);
    }
    field.value = value;
    return;
  }
  field.value = value;
}

function applyI18n() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.getElementById("lang-btn").textContent = state.lang === "ar" ? "English" : "العربية";
  document.getElementById("login-lang-btn").textContent = state.lang === "ar" ? "English" : "العربية";
  document.title = t("hospitalName");
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  fillLoginChoices();
  applyAccess();
}

function roleOf() {
  return state.session?.role || "admin";
}

function isStaff() {
  return roleOf() === "staff";
}

function isDoctor() {
  return isStaff() && state.session?.staffKind === "doctor";
}

function isAdmin() {
  return roleOf() === "admin";
}

function isManager() {
  return roleOf() === "admin" || roleOf() === "deputy";
}

function canSeePrices() {
  return isManager();
}

function sessionClinic() {
  return state.session?.clinicId || "";
}

function roleLabel() {
  if (roleOf() === "deputy") return t("roleDeputy");
  if (roleOf() === "staff") return state.session?.staffKind === "nurse" ? t("roleNurse") : t("roleDoctor");
  return t("roleAdmin");
}

function applyAccess() {
  const staff = Boolean(state.session) && isStaff();
  document.body.classList.toggle("role-staff", staff);
  document.querySelectorAll("[data-manager-only]").forEach((el) => {
    el.hidden = staff;
  });
  document.querySelectorAll("[data-nav-clinic]").forEach((el) => {
    el.textContent = staff ? t("myClinicStock") : t("clinicStocks");
  });
  document.querySelectorAll("[data-nav-withdrawals]").forEach((el) => {
    el.textContent = staff ? t("clinicRequests") : t("withdrawals");
  });
  const hint = document.querySelector("#page-warehouse [data-i18n='warehouseHint']");
  if (hint) hint.textContent = staff ? t("warehouseStaffHint") : t("warehouseHint");
  if (state.session) {
    const name = state.session.username || "";
    const nameEl = document.getElementById("user-name");
    const initial = document.getElementById("user-initial");
    if (nameEl) nameEl.textContent = `${name} — ${roleLabel()}`;
    if (initial) initial.textContent = (state.session.letter || name).slice(0, 1);
  }
}

const MANAGER_PAGES = new Set(["supplies", "emergency", "archive", "warehouse", "external", "cleaning", "cleaning-withdrawals", "clinic-list"]);

function openPage(page) {
  if (state.session && isStaff() && MANAGER_PAGES.has(page)) page = "dashboard";
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.getElementById("page-" + page)?.classList.add("active");
  if (page === "clinic-stock") renderClinicStock();
  if (page === "alerts") renderAlertsPage();
  if (page === "guide") renderGuide();
  if (page === "requests") renderRequests();
  if (page === "warehouse") renderWarehouse();
  if (page === "cleaning") renderCleaning();
  if (page === "archive") renderArchive();
  if (page === "archive" && document.getElementById("archive-charts")?.classList.contains("active")) {
    requestAnimationFrame(() => renderArchiveCharts());
  }
}

function showApp(loggedIn) {
  document.getElementById("login-screen").style.display = loggedIn ? "none" : "grid";
  document.getElementById("app").classList.toggle("visible", loggedIn);
}

function supplierById(id) {
  return state.suppliers.find((s) => s.id === id);
}

function packSize(value) {
  const count = Math.floor(Number(value));
  return Number.isFinite(count) && count > 0 ? count : 1;
}

function pieceCount(boxes, perBox) {
  return Math.max(0, Math.floor(Number(boxes) || 0)) * packSize(perBox);
}

function countUnits(value) {
  const count = Math.floor(Number(value));
  return Number.isFinite(count) && count > 0 ? count : 0;
}

function totalPieces(boxes, pieces, perBox) {
  return pieceCount(boxes, perBox);
}

function packFromScope(scope) {
  const packInput = scope.querySelector("[data-pack-input], [name=piecesPerBox]");
  if (packInput) return packInput.value;
  const form = scope.matches?.("form") ? scope : scope.closest("form");
  if (form?.dataset.withdrawForm) {
    const id = form.querySelector('[name="productName"]')?.value;
    const product = (state.supplyItems || []).find((item) => String(item.id) === String(id));
    return product?.piecesPerBox;
  }
  if (form?.dataset.dispenseForm) {
    const stock = (state.clinicStock || []).find((row) => String(row.id) === String(form.querySelector('[name="stockId"]')?.value) && row.clinicId === form.dataset.dispenseForm);
    return rowPack(stock);
  }
  return 1;
}

function syncPieceQty(scope) {
  if (!scope) return;
  const pieces = scope.querySelector("[data-pieces-input], [name=pieces]");
  const boxes = scope.querySelector("[data-boxes-input], [name=boxes]");
  if (!pieces || !boxes) return;
  pieces.readOnly = true;
  pieces.value = String(pieceCount(boxes.value, packFromScope(scope)));
}

function syncAllPieceQty(root = document) {
  root.querySelectorAll("form, #warehouse-table tr").forEach((scope) => {
    if (scope.querySelector("[name=pieces], [data-pieces-input]")) syncPieceQty(scope);
  });
}

function rememberRenderedWarehouseInputs() {
  document.querySelectorAll("#warehouse-table [data-save-stock]").forEach((btn) => {
    const id = String(btn.dataset.saveStock);
    if (warehouseStockDirty.has(id)) return;
    const row = btn.closest("tr");
    if (!row) return;
    const boxes = row.querySelector("[data-boxes-input]")?.value ?? "";
    const pack = row.querySelector("[data-pack-input]")?.value ?? "";
    warehouseInputShown.set(id, `${boxes}|${pack}`);
  });
}

function splitPieces(total, perBox) {
  const per = packSize(perBox);
  const count = Math.max(0, Math.floor(Number(total) || 0));
  return { boxes: Math.floor(count / per), pieces: count % per };
}

function formatPack(total, perBox) {
  if (total == null || total === "") return "—";
  const per = packSize(perBox);
  const parts = splitPieces(total, per);
  if (per <= 1) return `${parts.boxes} ${t("boxes")}`;
  const text = [];
  if (parts.boxes) text.push(`${parts.boxes} ${t("boxes")}`);
  if (parts.pieces) text.push(`${parts.pieces} ${t("pieces")}`);
  return text.length ? text.join(" و ") : `0 ${t("boxes")}`;
}

function rescaleCount(count, oldPer, newPer) {
  const previous = packSize(oldPer);
  const next = packSize(newPer);
  if (previous === next || count == null || count === "") return count;
  return Math.round((Number(count) / previous) * next);
}

function rowPack(row) {
  if (row?.piecesPerBox) return packSize(row.piecesPerBox);
  const linked = (state.supplyItems || []).find(
    (item) => String(item.id) === String(row?.productId) || itemNameKey(item.itemName) === itemNameKey(row?.productName)
  );
  return packSize(linked?.piecesPerBox);
}

function loginPlaceLabel(place) {
  if (place.ar) return state.lang === "ar" ? place.ar : place.en;
  return clinicName(place.id);
}

let liveLoginUsers = null;

function loginPlaces() {
  if (!liveLoginUsers?.length) return LOGIN_PLACES;
  const groups = new Map();
  liveLoginUsers.forEach((user) => {
    const placeId = user.role === "staff" && user.clinicId ? user.clinicId : "office";
    if (!groups.has(placeId)) groups.set(placeId, []);
    groups.get(placeId).push({
      username: user.username,
      ar: user.username,
      en: user.username,
      role: user.role || "admin",
      staffKind: user.staffKind || "",
    });
  });
  const order = LOGIN_PLACES.map((place) => place.id);
  return [...groups.keys()]
    .sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)))
    .map((id) => {
      const known = LOGIN_PLACES.find((place) => place.id === id);
      return known ? { ...known, users: groups.get(id) } : { id, users: groups.get(id) };
    });
}

async function refreshLoginAccounts() {
  const listed = await listLoginAccounts();
  if (listed.error || !listed.users?.length) return;
  liveLoginUsers = listed.users;
  if (!state.session) fillLoginChoices();
}

function fillLoginUsers() {
  const clinic = document.getElementById("login-clinic");
  const user = document.getElementById("login-user");
  if (!clinic || !user) return;
  const place = loginPlaces().find((entry) => entry.id === clinic.value);
  const previous = user.value;
  const users = place?.users || [];
  user.innerHTML = `<option value="">${escapeAttr(t("selectUser"))}</option>` + users
    .map((entry) => `<option value="${escapeAttr(entry.username)}">${escapeAttr(state.lang === "ar" ? entry.ar : entry.en)}</option>`)
    .join("");
  if (users.some((entry) => entry.username === previous)) user.value = previous;
}

function fillLoginChoices() {
  const clinic = document.getElementById("login-clinic");
  if (!clinic) return;
  const places = loginPlaces();
  const previous = clinic.value;
  clinic.innerHTML = `<option value="">${escapeAttr(t("selectClinic"))}</option>` + places
    .map((place) => `<option value="${escapeAttr(place.id)}">${escapeAttr(loginPlaceLabel(place))}</option>`)
    .join("");
  if (places.some((place) => place.id === previous)) clinic.value = previous;
  fillLoginUsers();
}

function table(headers, rows) {
  if (!rows.length) return `<p class="empty">${t("noData")}</p>`;
  return `<table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

function itemNameKey(name) {
  return (name || "").trim().toLowerCase();
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[ىیي]/g, "ي")
    .replace(/[کك]/g, "ك")
    .replace(/ة/g, "ه")
    .replace(/[\u200c\u200d\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function catalogQuery(key) {
  return normalizeSearchText(document.querySelector(`[data-catalog-search="${key}"]`)?.value || "");
}

function matchesCatalogName(name, key) {
  const query = catalogQuery(key);
  if (!query) return true;
  return normalizeSearchText(name).includes(query);
}

function itemPrice(item) {
  return Number(item.price != null ? item.price : item.bestPrice) || 0;
}

function listUnitPrice(item, perBox) {
  if (!item) return 0;
  return itemPrice(item) / packSize(perBox == null ? item.piecesPerBox : perBox);
}

function isEmergency(item) {
  return item?.category === "emergency";
}

function isDental(item) {
  return Boolean(item) && !isEmergency(item);
}

function trackedStock(item) {
  if (!item || item.stock == null || item.stock === "") return null;
  const value = Number(item.stock);
  return Number.isFinite(value) ? value : null;
}

function stockAfterMovement(before, fetched, delta) {
  const start = before == null ? null : Number(before);
  const read = fetched == null || fetched === "" ? null : Number(fetched);
  const moved = Number(delta) || 0;
  if (read != null && Number.isFinite(read) && (start == null || read !== start)) return read;
  if (start == null || !Number.isFinite(start)) return Number.isFinite(read) ? read : null;
  return start + moved;
}

function releaseWarehouseQtyDraft(id) {
  const key = String(id || "");
  warehouseStockDirty.delete(key);
  warehouseInputShown.delete(key);
}

function alertThreshold(value) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= 0 ? number : DEFAULT_LOW_STOCK;
}

function isBelowStockAlert(quantity, limit) {
  if (quantity == null || quantity === "") return false;
  const value = Number(quantity);
  return Number.isFinite(value) && value <= alertThreshold(limit);
}

function lowStockItems() {
  return state.supplyItems.filter((item) => {
    if (!isDental(item)) return false;
    return isBelowStockAlert(trackedStock(item), item.minStock);
  });
}

function lowCleaningItems() {
  return (state.cleaningItems || [])
    .filter((item) => Number(item.stock) <= Number(item.minStock))
    .sort((a, b) => Number(a.stock) - Number(b.stock));
}

let dashPanel = null;

function twoMonthLimit() {
  const limit = new Date();
  limit.setHours(0, 0, 0, 0);
  limit.setMonth(limit.getMonth() + 2);
  return limit;
}

function withinTwoMonths(date) {
  const days = daysUntil(date);
  if (days == null || days < 0) return false;
  return new Date(`${date}T00:00:00`).getTime() <= twoMonthLimit().getTime();
}

function daysUntil(date) {
  if (!date) return null;
  const target = new Date(`${date}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function expiryConcern(item) {
  if (!isDental(item)) return null;
  const stock = trackedStock(item);
  if (stock == null || stock <= 0) return null;
  if (item.damaged) return "damaged";
  const days = daysUntil(item.expiryDate);
  if (days == null) return null;
  if (days < 0) return "expired";
  return withinTwoMonths(item.expiryDate) ? "near" : null;
}

function expiryItems() {
  return state.supplyItems
    .filter((item) => expiryConcern(item))
    .sort((a, b) => (daysUntil(a.expiryDate) ?? -9999) - (daysUntil(b.expiryDate) ?? -9999));
}

function daysLabel(date) {
  const days = daysUntil(date);
  if (days == null) return t("noExpiry");
  if (days < 0) return t("expiredSince").replace("{days}", Math.abs(days));
  if (days === 0) return t("expiresToday");
  return t("daysRemaining").replace("{days}", days);
}

function disposalReasonLabel(reason) {
  if (reason === "expired") return t("reasonExpired");
  if (reason === "near") return t("reasonNear");
  return t("reasonDamaged");
}

function applySavedSupply(item, row) {
  const expiryDate = row.expiryDate === undefined ? item.expiryDate || "" : row.expiryDate || "";
  const damaged = row.damaged === undefined ? item.damaged === true : row.damaged === true;
  const minStock = row.minStock === undefined ? item.minStock : row.minStock;
  const piecesPerBox = row.piecesPerBox === undefined ? item.piecesPerBox : row.piecesPerBox;
  const warehouse = row.warehouse || item.warehouse || "dental";
  Object.assign(item, row, { expiryDate, damaged, minStock, piecesPerBox, warehouse });
}

function bestOffer(name, item) {
  const pool = item && isEmergency(item) ? state.supplyItems.filter(isEmergency) : state.supplyItems.filter(isDental);
  const same = pool.filter((i) => itemNameKey(i.itemName) === itemNameKey(name));
  if (!same.length) return null;
  return same.reduce((a, b) => (itemPrice(a) <= itemPrice(b) ? a : b));
}

function allProducts() {
  return state.supplyItems.slice().sort((a, b) => a.itemName.localeCompare(b.itemName, "ar"));
}

function itemWarehouse(item) {
  return item?.warehouse === "general" || item?.warehouse === "medical" ? item.warehouse : "dental";
}

function warehouseName(id) {
  const row = WAREHOUSES.find((entry) => entry.id === id);
  if (!row) return id;
  return state.lang === "ar" ? row.ar : row.en;
}

function clinicWarehouses(clinicId) {
  return CLINICS.find((clinic) => clinic.id === clinicId)?.warehouses || ["dental", "general"];
}

function productsForClinic(clinicId) {
  const allowed = new Set(clinicWarehouses(clinicId));
  return allProducts().filter((product) => isDental(product) && allowed.has(itemWarehouse(product)));
}

function itemChoiceLabel(item) {
  const name = item?.itemName || item?.productName || "";
  const type = String(item?.type || "").trim();
  return type ? `${name} — ${type}` : name;
}

function productChoiceLabel(product) {
  return itemChoiceLabel(product);
}

function productOptions() {
  return `<option value="">${t("selectProduct")}</option>` + allProducts()
    .map((p) => `<option value="${p.id}">${productChoiceLabel(p)}</option>`)
    .join("");
}

function productComboHtml() {
  return `<div class="combo" data-product-combo>
    <input class="combo-input" type="text" autocomplete="off" placeholder="${escapeAttr(t("searchItems"))}" required />
    <input type="hidden" name="productName" />
    <div class="combo-list" hidden></div>
  </div>`;
}

function clinicItemComboHtml() {
  return `<div class="combo" data-clinic-item-combo>
    <input class="combo-input" name="itemName" type="text" autocomplete="off" placeholder="${escapeAttr(t("clinicItemSearch"))}" required />
    <div class="combo-list" hidden></div>
  </div>`;
}

function clinicItemNameMatch(left, right) {
  const a = String(left || "").trim();
  const b = String(right || "").trim();
  if (!a || !b) return false;
  return itemNameKey(a) === itemNameKey(b) || normalizeSearchText(a) === normalizeSearchText(b);
}

function findStaffClinicItem(clinicId, productName) {
  const rows = clinicAssignedRows(clinicId);
  const byName = rows.find((row) => clinicItemNameMatch(row.productName, productName));
  if (byName) return byName;
  const catalog = [...(state.supplyItems || []), ...(state.externalSupplies || [])].find((item) =>
    clinicItemNameMatch(item.itemName, productName)
  );
  if (!catalog) return null;
  return rows.find((row) => String(row.productId) === String(catalog.id)) || null;
}

function clinicItemChoices(clinicId) {
  const seen = new Set();
  const choices = [];
  clinicAssignedRows(clinicId)
    .slice()
    .sort((a, b) => String(a.productName || "").localeCompare(String(b.productName || ""), state.lang === "ar" ? "ar" : "en"))
    .forEach((row) => {
      const key = normalizeSearchText(row.productName);
      if (!key || seen.has(key)) return;
      seen.add(key);
      choices.push({
        id: `stock:${row.id}`,
        name: row.productName,
        unit: row.unit || "",
        section: clinicItemSection(row),
        inClinic: true,
      });
    });
  [...productsForClinic(clinicId), ...(state.externalSupplies || [])].forEach((item) => {
    const name = item.itemName || item.productName || "";
    const key = normalizeSearchText(name);
    if (!key || seen.has(key)) return;
    seen.add(key);
    choices.push({
      id: `catalog:${item.id}`,
      name,
      unit: item.unit || "",
      section: item.section ? externalSectionOf(item) : "",
      inClinic: false,
    });
  });
  return choices;
}

function clinicItemChoiceLabel(choice) {
  return choice.inClinic ? `${choice.name} — ${sectionName(choice.section)}` : choice.name;
}

function fillSelects() {
  const sOpts = `<option value="">${t("selectVendor")}</option>` + state.suppliers.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
  document.querySelectorAll(".supplier-select").forEach((sel) => {
    const current = sel.value;
    sel.innerHTML = sOpts;
    if (current) sel.value = current;
  });
  document.querySelectorAll(".product-select").forEach((sel) => {
    const current = sel.value;
    sel.innerHTML = productOptions();
    if (current) sel.value = current;
  });
}

function persist() {
  save(state);
  renderAll();
}

function notifyDbError(message) {
  alert(`${t("dbSaveError")}${message ? `: ${message}` : ""}`);
}

function stockErrorMessage(error) {
  const msg = String(error || "");
  if (/insufficient_stock/i.test(msg)) return t("insufficientStock");
  if (/stock_required/i.test(msg)) return t("stockRequired");
  return "";
}

function sameRecord(left, right) {
  const ids = [left?.id, left?.sourceId].filter((value) => value != null && value !== "").map(String);
  return ids.some((id) => id === String(right?.id || "") || id === String(right?.sourceId || ""));
}

function priceArchiveKey(row) {
  return [
    String(row.itemId || ""),
    String(row.itemName || "").trim().toLowerCase(),
    String(row.supplierId || ""),
    Number(row.price) || 0,
    row.date || "",
  ].join("|");
}

function priceEntryFromItem(item) {
  return {
    itemId: item.id,
    itemName: item.itemName,
    type: item.type,
    unit: item.unit,
    supplierId: item.supplierId,
    supplierName: supplierById(item.supplierId)?.name || item.supplierName || "",
    price: itemPrice(item),
    date: item.updatedAt || todayISO(),
  };
}

async function logPrice(item) {
  if (!Array.isArray(state.priceHistory)) state.priceHistory = [];
  const entry = priceEntryFromItem(item);
  const saved = await insertArchivePrice(entry);
  if (saved.error || !saved.row) {
    notifyDbError(saved.error);
    return;
  }
    state.priceHistory.unshift(saved.row);
}

function chartsTabVisible() {
  return (
    document.getElementById("app")?.classList.contains("visible") &&
    document.getElementById("page-archive")?.classList.contains("active") &&
    document.getElementById("archive-charts")?.classList.contains("active")
  );
}

async function archiveWithdrawal(row) {
  if (!Array.isArray(state.withdrawalArchive)) state.withdrawalArchive = [];
  const saved = await insertArchiveWithdrawal({ ...row, sourceId: row.id });
  if (saved.error || !saved.row) {
    notifyDbError(saved.error);
    return;
  }
  state.withdrawalArchive.unshift(saved.row);
}

function monthLabel(monthNum) {
  return (I18N[state.lang].months || I18N.ar.months)[monthNum - 1] || monthNum;
}

let archiveYear = null;
let archiveMonth = null;
let archiveRequestYear = null;
let archiveRequestMonth = null;
let archiveReportYear = null;
let archiveReportMonth = null;
let archiveReportFolder = "";
let archiveDispenseYear = null;
let archiveDispenseMonth = null;
let consumptionChart;
let consumptionClinic = "ahmed";
let reportChoiceClinic = "";
let warehouseView = "dental";
let managerClinicId = "";
let requestClinicId = "";
let alertView = "";
let alertPlace = "";
let alertSection = "";

function supplyRows(items, includeStock) {
  return items.map((item) => {
    const best = bestOffer(item.itemName, item);
    const isBest = best && best.id === item.id;
    const stock = trackedStock(item);
    const stockCell = includeStock ? `<td class="${isBelowStockAlert(stock, item.minStock) ? "stock-low" : ""}">${stock == null ? "—" : stock + " " + t("boxes")}</td><td>${alertThreshold(item.minStock)}</td>` : "";
    const expiryCell = includeStock ? `<td>${item.expiryDate || t("noExpiry")}</td><td>${item.damaged ? `<span class="badge badge-danger">${t("damaged")}</span>` : t("none")}</td>` : "";
    return `<tr>
      <td>${item.itemName}</td>
      <td>${item.unit}</td>
      <td>${item.type}</td>
      <td>${supplierById(item.supplierId)?.name || ""}</td>
      <td>${itemPrice(item)} ${t("currency")}${isBest ? ` <span class="badge badge-best">${t("cheapest")}</span>` : ""}</td>
      <td>${best ? itemPrice(best) + " " + t("currency") : ""}</td>
      <td>${best ? supplierById(best.supplierId)?.name || "" : ""}</td>
      ${stockCell}
      ${expiryCell}
      <td>${item.updatedAt || ""}</td>
      <td>
        <button class="btn btn-sm btn-navy" type="button" data-edit-item="${item.id}">${t("edit")}</button>
        <button class="btn btn-sm btn-danger" type="button" data-del-item="${item.id}">${t("deleteVendor")}</button>
      </td>
    </tr>`;
  });
}

function supplyItemHeaders(includeStock) {
  const headers = [t("itemName"), t("unitSize"), t("itemType"), t("vendor"), t("price"), t("bestPrices"), t("bestVendor")];
  if (includeStock) headers.push(t("stockQty"), t("minStock"), t("expiryDate"), t("damaged"));
  headers.push(t("lastUpdate"), "");
  return headers;
}

function renderSupplyCategory() {
  const dentalTable = document.getElementById("table-dental");
  const emergencyTable = document.getElementById("table-emergency");
  if (dentalTable) dentalTable.innerHTML = table(supplyItemHeaders(true), supplyRows(state.supplyItems.filter(isDental).filter((item) => itemWarehouse(item) === "dental").filter((item) => matchesCatalogName(item.itemName, "dental")), true));
  if (emergencyTable) emergencyTable.innerHTML = table(supplyItemHeaders(false), supplyRows(state.supplyItems.filter(isEmergency).filter((item) => matchesCatalogName(item.itemName, "emergency")), false));
}


function sectionName(id) {
  const row = EXTERNAL_SECTIONS.find(([key]) => key === id);
  return row ? t(row[1]) : t("sectionGeneral");
}

function clinicBoxTotal(row) {
  return countUnits(row?.quantity) + countUnits(row?.openBoxes);
}

function clinicNeedsStockAlert(row) {
  const closed = countUnits(row?.quantity);
  const open = countUnits(row?.openBoxes);
  const total = closed + open;
  if (total <= 0) return false;
  if (closed === 1 && open === 1) return true;
  return total < 2;
}

function clinicHasExpiryAlert(row) {
  if (clinicBoxTotal(row) <= 0) return false;
  const days = daysUntil(row.expiryDate);
  if (days == null) return false;
  return days < 0 || withinTwoMonths(row.expiryDate);
}

function alertGoButton(attrs) {
  const data = Object.entries(attrs)
    .map(([key, value]) => `data-${key}="${escapeAttr(value)}"`)
    .join(" ");
  return `<button class="btn btn-sm btn-navy" type="button" data-alert-go ${data}>${t("goToItem")}</button>`;
}

function alertItemRow(name, detail, section, goHtml, extra = "") {
  return `<div class="alert-item">
    <div><strong>${escapeAttr(name)}</strong><br /><small>${escapeAttr(section)}</small>${detail ? `<br />${escapeAttr(detail)}` : ""}</div>
    <div>${extra}${goHtml}</div>
  </div>`;
}

function clinicAlertMatch(row, kind) {
  return kind === "expiry" ? clinicHasExpiryAlert(row) : clinicNeedsStockAlert(row);
}

function clinicAlertCount(clinicId, kind, section) {
  return clinicAssignedRows(clinicId).filter((row) => {
    if (section && clinicItemSection(row) !== section) return false;
    return clinicAlertMatch(row, kind);
  }).length;
}

function clinicPlaceAlertCount(clinicId, section) {
  return clinicAlertCount(clinicId, "low", section) + clinicAlertCount(clinicId, "expiry", section);
}

function warehouseAlertCount(warehouseId, kind) {
  if (kind === "expiry") return expiryItems().filter((item) => itemWarehouse(item) === warehouseId).length;
  return lowStockItems().filter((item) => itemWarehouse(item) === warehouseId).length;
}

function warehousePlaceAlertCount(warehouseId) {
  return warehouseAlertCount(warehouseId, "low") + warehouseAlertCount(warehouseId, "expiry");
}

function cleaningAlertCount() {
  return lowCleaningItems().length;
}

function alertKindCount(kind) {
  const clinics = isStaff() ? [sessionClinic()] : CLINICS.map((clinic) => clinic.id);
  const clinicCount = clinics.reduce((sum, clinicId) => sum + clinicAlertCount(clinicId, kind), 0);
  if (!isManager()) return clinicCount;
  if (kind === "expiry") {
    return clinicCount + expiryItems().length;
  }
  return clinicCount + lowStockItems().length + cleaningAlertCount();
}

function clinicAlertItemRows(clinicId, kind, section) {
  return clinicAssignedRows(clinicId)
    .filter((row) => clinicAlertMatch(row, kind) && (!section || clinicItemSection(row) === section))
    .map((row) => {
      const detail = kind === "low"
        ? `${countUnits(row.quantity)} ${t("completeBox")} · ${countUnits(row.openBoxes)} ${t("openBoxes")}`
        : daysLabel(row.expiryDate);
      return alertItemRow(
        row.productName,
        detail,
        `${clinicName(clinicId)} — ${sectionName(clinicItemSection(row))}`,
        alertGoButton({ "go-page": "clinic-stock", "go-clinic": clinicId, "go-section": clinicItemSection(row) })
      );
    });
}

function warehouseAlertItemRows(kind, warehouseId) {
  if (kind === "expiry") {
    return expiryItems()
      .filter((item) => !warehouseId || itemWarehouse(item) === warehouseId)
      .map((item) => alertItemRow(
        item.itemName,
        daysLabel(item.expiryDate),
        warehouseName(itemWarehouse(item)),
        alertGoButton({ "go-page": "warehouse", "go-warehouse": itemWarehouse(item) }),
        `<button class="btn btn-sm btn-danger" type="button" data-dispose-item="${escapeAttr(item.id)}">${t("dispose")}</button> `
      ));
  }
  return lowStockItems()
    .filter((item) => !warehouseId || itemWarehouse(item) === warehouseId)
    .slice()
    .sort((a, b) => trackedStock(a) - trackedStock(b))
    .map((item) => alertItemRow(
      item.itemName,
      formatPack(trackedStock(item), item.piecesPerBox),
      warehouseName(itemWarehouse(item)),
      alertGoButton({ "go-page": "warehouse", "go-warehouse": itemWarehouse(item) })
    ));
}

function cleaningAlertItemRows() {
  return lowCleaningItems().map((item) => alertItemRow(
    item.itemName,
    String(Number(item.stock) || 0),
    t("cleaningWarehouse"),
    alertGoButton({ "go-page": "cleaning" })
  ));
}

function alertCountBadge(count) {
  return `<span class="tab-count">${Number(count) || 0}</span>`;
}

function alertPlaceButton(attrs, iconHtml, label, count) {
  const data = Object.entries(attrs)
    .map(([key, value]) => `data-${key}="${escapeAttr(value)}"`)
    .join(" ");
  return `<button class="module-btn alert-place-btn" type="button" ${data}>
    ${alertCountBadge(count)}
    ${iconHtml}
    <span>${escapeAttr(label)}</span>
  </button>`;
}

function currentAlertKind() {
  return alertView === "expiry" ? "expiry" : "low";
}

function alertGoPlaceButton() {
  if (isStaff() || alertPlace.startsWith("clinic:")) {
    const clinicId = isStaff() ? sessionClinic() : alertPlace.slice(7);
    return `<button class="btn btn-navy" type="button" data-alert-go data-go-page="clinic-stock" data-go-clinic="${escapeAttr(clinicId)}" data-go-section="${escapeAttr(alertSection || "general")}">${t("openAlertPlace")}</button>`;
  }
  if (alertPlace.startsWith("wh:")) {
    return `<button class="btn btn-navy" type="button" data-alert-go data-go-page="warehouse" data-go-warehouse="${escapeAttr(alertPlace.slice(3))}">${t("openAlertPlace")}</button>`;
  }
  if (alertPlace === "cleaning") {
    return `<button class="btn btn-navy" type="button" data-alert-go data-go-page="cleaning">${t("openAlertPlace")}</button>`;
  }
  return "";
}

function renderAlertBadge() {
  const bell = document.getElementById("alert-bell");
  const badge = document.getElementById("alert-count");
  if (!bell || !badge) return;
  const count = alertKindCount("low") + alertKindCount("expiry");
  badge.hidden = count < 1;
  badge.textContent = String(count);
  bell.setAttribute("aria-label", `${t("alertsTitle")} ${count}`);
}

function renderAlertsPage() {
  const panel = document.getElementById("alerts-page-panel");
  renderAlertBadge();
  if (!panel) return;
  const kind = currentAlertKind();
  const title = alertView === "expiry" ? t("expiryCard") : t("lowStockCard");
  if (!alertView) {
    panel.innerHTML = `<div class="alert-page-choices">
      <button class="alert-choice" type="button" data-alert-view="low">📦<br />${t("lowStockCard")}<br /><small>${alertKindCount("low")}</small></button>
      <button class="alert-choice" type="button" data-alert-view="expiry">⏳<br />${t("expiryCard")}<br /><small>${alertKindCount("expiry")}</small></button>
    </div>`;
    return;
  }
  if (isStaff()) {
    const clinicId = sessionClinic();
    if (!alertSection) {
      const buttons = EXTERNAL_SECTIONS.map(([id, key]) => alertPlaceButton(
        { "alert-section": id },
        "",
        t(key),
        clinicAlertCount(clinicId, kind, id)
      )).join("");
      panel.innerHTML = `<div class="alert-toolbar">
          <button class="btn btn-ghost" type="button" data-alert-back>${t("back")}</button>
        </div>
        <h3>${title}</h3>
        <p class="empty">${t("alertSectionsHint")}</p>
        <div class="alert-place-grid">${buttons}</div>`;
      return;
    }
    const rows = clinicAlertItemRows(clinicId, kind, alertSection);
    panel.innerHTML = `<div class="alert-toolbar">
        <button class="btn btn-ghost" type="button" data-alert-back>${t("back")}</button>
        ${alertGoPlaceButton()}
      </div>
      <h3>${title} — ${escapeAttr(clinicName(clinicId))} — ${escapeAttr(sectionName(alertSection))} ${alertCountBadge(rows.length)}</h3>
      <p class="empty">${t("alertItemsHint")}</p>
      <div class="card">${rows.length ? rows.join("") : `<p class="empty">${t("alertsEmpty")}</p>`}</div>`;
    return;
  }
  if (!alertPlace) {
    const clinicButtons = CLINICS.map((clinic) => alertPlaceButton(
      { "alert-place": `clinic:${clinic.id}` },
      `<span class="icon" style="background:${clinic.color}">${clinic.letter}</span>`,
      clinicName(clinic.id),
      clinicAlertCount(clinic.id, kind)
    )).join("");
    const warehouseButtons = WAREHOUSES.map((entry) => alertPlaceButton(
      { "alert-place": `wh:${entry.id}` },
      `<span class="report-icon">🏬</span>`,
      warehouseName(entry.id),
      warehouseAlertCount(entry.id, kind)
    )).join("");
    const cleaningButton = kind === "low"
      ? alertPlaceButton({ "alert-place": "cleaning" }, `<span class="report-icon">🧼</span>`, t("cleaningWarehouse"), cleaningAlertCount())
      : "";
    panel.innerHTML = `<div class="alert-toolbar">
        <button class="btn btn-ghost" type="button" data-alert-back>${t("back")}</button>
      </div>
      <h3>${title}</h3>
      <p class="empty">${t("alertPlacesHint")}</p>
      <div class="alert-place-grid">${clinicButtons}${warehouseButtons}${cleaningButton}</div>`;
    return;
  }
  if (alertPlace.startsWith("clinic:") && !alertSection) {
    const clinicId = alertPlace.slice(7);
    const buttons = EXTERNAL_SECTIONS.map(([id, key]) => alertPlaceButton(
      { "alert-section": id },
      "",
      t(key),
      clinicAlertCount(clinicId, kind, id)
    )).join("");
    panel.innerHTML = `<div class="alert-toolbar">
        <button class="btn btn-ghost" type="button" data-alert-back>${t("back")}</button>
      </div>
      <h3>${title} — ${escapeAttr(clinicName(clinicId))} ${alertCountBadge(clinicAlertCount(clinicId, kind))}</h3>
      <p class="empty">${t("alertSectionsHint")}</p>
      <div class="alert-place-grid">${buttons}</div>`;
    return;
  }
  let rows = [];
  let placeTitle = "";
  if (alertPlace.startsWith("clinic:")) {
    const clinicId = alertPlace.slice(7);
    rows = clinicAlertItemRows(clinicId, kind, alertSection);
    placeTitle = `${clinicName(clinicId)} — ${sectionName(alertSection)}`;
  } else if (alertPlace.startsWith("wh:")) {
    const warehouseId = alertPlace.slice(3);
    rows = warehouseAlertItemRows(kind, warehouseId);
    placeTitle = warehouseName(warehouseId);
  } else if (alertPlace === "cleaning") {
    rows = cleaningAlertItemRows();
    placeTitle = t("cleaningWarehouse");
  }
  panel.innerHTML = `<div class="alert-toolbar">
      <button class="btn btn-ghost" type="button" data-alert-back>${t("back")}</button>
      ${alertGoPlaceButton()}
    </div>
    <h3>${title} — ${escapeAttr(placeTitle)} ${alertCountBadge(rows.length)}</h3>
    <p class="empty">${t("alertItemsHint")}</p>
    <div class="card">${rows.length ? rows.join("") : `<p class="empty">${t("alertsEmpty")}</p>`}</div>`;
}

function renderAlertCenter() {
  renderAlertBadge();
  if (document.getElementById("page-alerts")?.classList.contains("active")) renderAlertsPage();
}

function guideAudience() {
  if (isAdmin()) return "admin";
  if (roleOf() === "deputy") return "deputy";
  if (isDoctor()) return "doctor";
  if (isStaff()) return "nurse";
  return "admin";
}

function guideCopy() {
  const ar = state.lang !== "en";
  const managerOps = ar
    ? [
        ["الدخول", [
          "اختر الإدارة ثم اسم الحساب، وأدخل كلمة المرور المكونة من 6 أرقام.",
          "من الشريط العلوي يمكن تغيير اللغة أو تسجيل الخروج.",
          "زر الإعدادات أسفل الصفحة يفتح أسماء العيادات وحالة الاتصال.",
        ]],
        ["لوحة التحكم", [
          "الأزرار تفتح الطلبات ومخزون العيادات وقائمة المخزون والمسحوبات والمستودعات والنظافة والتنبيهات.",
          "رقم الطلبات يوضح الطلبات قيد الانتظار، واسم القسم يظهر بجانب الطلب.",
          "التقارير الأسبوعية والشهرية والسنوية وتقرير الإتلاف خاصة بالإدارة.",
        ]],
        ["الطلبات", [
          "اختر نوع الطلب ثم العيادة. الرقم على العيادة والقسم يوضح الطلبات المنتظرة.",
          "راجع الطلب ثم اقبل أو ارفض أو عدّل الكمية قبل القبول.",
          "قبول الطلب الداخلي يضيف الصنف مباشرة إلى مسحوبات العيادة ويخصمه من المستودع.",
          "قبول طلب الإعادة يرجع الكمية إلى المستودع، وقبول الإتلاف يسجل الإتلاف.",
        ]],
        ["مخزون العيادات", [
          "اضغط اسم العيادة ثم اختر القسم الذي تريد عرضه.",
          "الرقم على القسم هو عدد التنبيهات فيه.",
          "يمكن تعديل اسم الصنف أو حذفه، والطباعة تشمل كل أقسام العيادة.",
        ]],
        ["قائمة مخزون العيادات", [
          "اكتب اسم الصنف والوحدة وعدد الحبات ثم اختر العيادة وأضفه.",
          "بعد الإضافة يحدد طاقم العيادة العلب الكاملة والعلب المفتوحة وتاريخ الصلاحية.",
        ]],
        ["مسحوبات العيادات", [
          "اختر العيادة لإضافة مسحوب أو مراجعة المسحوبات والمبالغ.",
          "تبويب الإجمالي يعرض مجموع كل العيادات.",
        ]],
        ["المستودعات", [
          "اختر مستودع الأسنان أو العام أو طب بشري.",
          "أضف الصنف أو عدّل الكمية وتاريخ الصلاحية والحد الأدنى للتنبيه.",
          "عيادات الأسنان تسحب من مستودع الأسنان والمستودع العام، والعيادات الطبية من مستودع طب بشري والمستودع العام.",
        ]],
        ["المستلزمات الخارجية", [
          "اختر القسم ثم أضف الصنف أو عدّله أو احذفه.",
          "هذه القائمة يستخدمها الطاقم عند إرسال طلب خارجي.",
        ]],
        ["مستلزمات الأسنان والطوارئ", [
          "في مستلزمات الأسنان أضف الأصناف والموردين وراجع فروق الأسعار.",
          "في مستلزمات الطوارئ أضف الأصناف وعدّلها.",
        ]],
        ["مستودع النظافة", [
          "أضف أصناف النظافة وعدّل كمياتها.",
          "من مسحوبات النظافة سجّل السحب باسم الطالب، ويُخصم من رصيد المستودع.",
        ]],
        ["التنبيهات", [
          "افتح صفحة التنبيهات ثم اختر قاربت على النفاد أو قاربت صلاحيتها على الانتهاء.",
          "اختر العيادة أو المستودع ثم القسم، وافتح المكان للوصول إلى الصنف.",
        ]],
        ["التقارير والأرشيف", [
          "من لوحة التحكم افتح التقرير الأسبوعي أو الشهري أو السنوي، ثم اختر العيادة ونوع التقرير.",
          "الأرشيف يحفظ ملفات السحوبات وسجل الأسعار والمدخلات والطلبات السابقة وأرشيف التقارير وسجل العمليات.",
        ]],
      ]
    : [
        ["Sign in", [
          "Choose Administration, then the account name, and enter the 6-digit password.",
          "Use the top bar to change the language or sign out.",
          "The settings button at the bottom opens clinic names and the connection status.",
        ]],
        ["Dashboard", [
          "The buttons open requests, clinic stock, the clinic item list, withdrawals, warehouses, cleaning, and alerts.",
          "The requests number shows pending requests, and the section name appears beside the request.",
          "Weekly, monthly, yearly, and disposal reports are for administration.",
        ]],
        ["Requests", [
          "Choose the request type, then the clinic. The number on the clinic and section shows pending requests.",
          "Review the request, then accept, reject, or edit the quantity before accepting.",
          "Accepting an internal request adds the item to clinic withdrawals and deducts it from the warehouse.",
          "Accepting a return puts the quantity back in the warehouse. Accepting disposal records the disposal.",
        ]],
        ["Clinic stock", [
          "Press the clinic name, then choose the section you want to view.",
          "The number on the section is how many alerts it has.",
          "You can edit or delete an item name. Print includes every section of the clinic.",
        ]],
        ["Clinic item list", [
          "Enter the item name, unit, and pieces per box, then choose the clinic and add it.",
          "After it is added, clinic staff set the complete boxes, open boxes, and expiry date.",
        ]],
        ["Clinic withdrawals", [
          "Choose a clinic to add a withdrawal or review withdrawals and amounts.",
          "The totals tab shows the sum for all clinics.",
        ]],
        ["Warehouses", [
          "Choose the dental, general, or medical warehouse.",
          "Add an item or update quantity, expiry date, and the low-stock threshold.",
          "Dental clinics draw from the dental and general warehouses. Medical clinics draw from the medical and general warehouses.",
        ]],
        ["External supplies", [
          "Choose a section, then add, edit, or delete an item.",
          "Clinic staff use this list when they send an external request.",
        ]],
        ["Dental and emergency supplies", [
          "In dental supplies, add items and suppliers and review price differences.",
          "In emergency supplies, add and edit items.",
        ]],
        ["Cleaning warehouse", [
          "Add cleaning items and update their quantities.",
          "In cleaning withdrawals, record the withdrawal under the requester name. The quantity is deducted from the warehouse.",
        ]],
        ["Alerts", [
          "Open the alerts page, then choose items running low or items nearing expiry.",
          "Choose the clinic or warehouse, then the section, and open the location to reach the item.",
        ]],
        ["Reports and archive", [
          "From the dashboard, open the weekly, monthly, or yearly report, then choose the clinic and report type.",
          "The archive keeps withdrawal files, the price log, inputs, previous requests, the reports archive, and the activity log.",
        ]],
      ];
  const staffOps = ar
    ? [
        ["الدخول", [
          "اختر عيادتك ثم اسم الحساب، وأدخل كلمة المرور المكونة من 6 أرقام.",
          "من الشريط العلوي يمكن تغيير اللغة أو تسجيل الخروج.",
        ]],
        ["لوحة التحكم", [
          "تظهر لك الطلبات ومخزون العيادة وطلبات العيادة والتنبيهات ودليل الاستخدام.",
          "هذه الصفحات خاصة بعيادتك فقط.",
        ]],
        ["مخزون العيادة", [
          "اختر القسم لعرض أصنافه.",
          "أضف صنفاً باختياره من القائمة أو بكتابة الاسم. إذا كان موجوداً تُضاف الكمية إليه.",
          "إذا كان الصنف في قسم آخر يظهر تنبيه، وتُضاف الكمية في قسمه.",
          "حدّث العلب الكاملة والعلب المفتوحة وتاريخ الصلاحية ثم احفظ الكمية.",
          "إذا لم يظهر الصنف في القائمة، يُضاف أولاً من الإدارة.",
        ]],
        ["الطلبات", [
          "اختر نوع الطلب: خارجي أو داخلي أو نظافة أو إتلاف أو إعادة إلى المستودع.",
          "في الطلب الخارجي اختر القسم ثم الصنف والكمية وأرسل الطلب.",
          "طلب الإتلاف يحتاج ملاحظة.",
          "تابع حالة الطلب: قيد الانتظار أو مقبول أو مرفوض.",
        ]],
        ["طلبات العيادة", [
          "هذه الصفحة تعرض الطلبات المقبولة لعيادتك: الصنف والتاريخ والكمية ونوع الطلب.",
        ]],
        ["التنبيهات", [
          "افتح التنبيهات ثم اختر قاربت على النفاد أو قاربت صلاحيتها على الانتهاء.",
          "اختر القسم لعرض الأصناف، ثم افتح المكان للوصول إلى مخزون العيادة.",
        ]],
      ]
    : [
        ["Sign in", [
          "Choose your clinic, then the account name, and enter the 6-digit password.",
          "Use the top bar to change the language or sign out.",
        ]],
        ["Dashboard", [
          "You see requests, clinic inventory, clinic requests, alerts, and the user guide.",
          "These pages are for your clinic only.",
        ]],
        ["Clinic inventory", [
          "Choose a section to view its items.",
          "Add an item by choosing it from the list or typing the name. If it already exists, the quantity is added to it.",
          "If the item is in another section, a notice appears and the quantity is added in that section.",
          "Update the complete boxes, open boxes, and expiry date, then save the quantity.",
          "If the item is not in the list, administration adds it first.",
        ]],
        ["Requests", [
          "Choose the request type: external, internal, cleaning, disposal, or return to the warehouse.",
          "For an external request, choose the section, then the item and quantity, and send the request.",
          "A disposal request needs a note.",
          "Follow the request status: pending, accepted, or rejected.",
        ]],
        ["Clinic requests", [
          "This page shows accepted requests for your clinic: item, date, quantity, and request type.",
        ]],
        ["Alerts", [
          "Open alerts, then choose items running low or items nearing expiry.",
          "Choose a section to view the items, then open the location to reach clinic inventory.",
        ]],
      ];
  if (ar) {
    return {
      admin: {
        role: "دليل المسؤول",
        intro: "هذا الدليل لحساب المسؤول. يوضح متابعة المخزون والطلبات، وإدارة الحسابات من الإعدادات.",
        sections: [
          ...managerOps,
          ["الإعدادات والحسابات", [
            "من الإعدادات يمكن تعديل أسماء العيادات.",
            "إدارة الحسابات للمسؤول فقط: أدخل كلمة مرور المسؤول ثم اعرض الحسابات.",
            "يمكن إضافة مستخدم أو حظره أو تغيير كلمة مروره. كلمة المرور 6 أرقام.",
            "لا يمكن إضافة أكثر من مسؤولين اثنين، ويوجد نائب واحد فقط.",
          ]],
        ],
      },
      deputy: {
        role: "دليل النائب",
        intro: "هذا الدليل لحساب النائب. يوضح متابعة المخزون والطلبات والتقارير. إدارة الحسابات خاصة بالمسؤول.",
        sections: [
          ...managerOps,
          ["الإعدادات", [
            "من الإعدادات يمكن تعديل أسماء العيادات ومتابعة حالة الاتصال.",
          ]],
        ],
      },
      doctor: {
        role: "دليل الطبيب",
        intro: "هذا الدليل لحساب الطبيب. يوضح عمل العيادة: المخزون والطلبات والصرف والتنبيهات.",
        sections: [
          ...staffOps.slice(0, 3),
          ["صرف الأصناف", [
            "في مخزون العيادة اختر القسم، ثم اختر الصنف من القائمة. يظهر كل صنف فيه علب مفتوحة أو مقفلة.",
            "أدخل الكمية والتاريخ ثم اضغط صرف.",
            "الصرف يبدأ من العلب المفتوحة، وإذا لم تكفِ الكمية يكمل من العلب المقفلة.",
          ]],
          ...staffOps.slice(3),
        ],
      },
      nurse: {
        role: "دليل التمريض",
        intro: "هذا الدليل لحساب التمريض. يوضح تحديث مخزون العيادة وإرسال الطلبات ومتابعة التنبيهات.",
        sections: staffOps,
      },
    };
  }
  return {
    admin: {
      role: "Admin guide",
      intro: "This guide is for the admin account. It covers stock, requests, and account management in settings.",
      sections: [
        ...managerOps,
        ["Settings and accounts", [
          "Settings can change clinic names.",
          "Account management is for the admin only: enter the admin password, then show the accounts.",
          "You can add a user, ban a user, or change a password. The password is 6 digits.",
          "There can be at most two admins, and only one deputy.",
        ]],
      ],
    },
    deputy: {
      role: "Deputy guide",
      intro: "This guide is for the deputy account. It covers stock, requests, and reports. Account management belongs to the admin.",
      sections: [
        ...managerOps,
        ["Settings", [
          "Settings can change clinic names and show the connection status.",
        ]],
      ],
    },
    doctor: {
      role: "Doctor guide",
      intro: "This guide is for the doctor account. It covers clinic stock, requests, dispensing, and alerts.",
      sections: [
        ...staffOps.slice(0, 3),
        ["Dispensing items", [
          "In clinic inventory, choose the section, then the item. Every item with open or closed boxes appears in the list.",
          "Enter the quantity and the date, then press Dispense.",
          "Dispensing starts with the open boxes. If they are not enough, the rest comes from the closed boxes.",
        ]],
        ...staffOps.slice(3),
      ],
    },
    nurse: {
      role: "Nursing guide",
      intro: "This guide is for the nursing account. It covers updating clinic stock, sending requests, and following alerts.",
      sections: staffOps,
    },
  };
}

function renderGuide() {
  const panel = document.getElementById("guide-panel");
  if (!panel) return;
  const guide = guideCopy()[guideAudience()];
  if (!guide) {
    panel.innerHTML = "";
    return;
  }
  panel.innerHTML = `<p class="guide-role">${escapeAttr(guide.role)}</p>
    <p class="guide-intro">${escapeAttr(guide.intro)}</p>
    ${guide.sections.map(([title, steps]) => `<div class="card guide-section">
      <h3>${escapeAttr(title)}</h3>
      <ol>${steps.map((step) => `<li>${escapeAttr(step)}</li>`).join("")}</ol>
    </div>`).join("")}`;
}

function renderDashboardAlerts() {
  const cards = document.getElementById("dash-cards");
  const detail = document.getElementById("dash-detail");
  if (cards) cards.innerHTML = "";
  if (detail) {
    detail.hidden = true;
    detail.innerHTML = "";
  }
  if (!canSeePrices()) {
    const report = document.getElementById("disposal-report");
    if (report) report.innerHTML = "";
    renderAlertCenter();
    return;
  }
  renderAlertCenter();
  renderDisposalReport();
}

function renderDisposalReport() {
  const box = document.getElementById("disposal-report");
  if (!box) return;
  const rows = (state.disposals || []).slice().sort((a, b) => (b.disposedAt || "").localeCompare(a.disposedAt || ""));
  const total = rows.reduce((sum, row) => sum + Number(row.quantity) * Number(row.unitPrice), 0);
  box.innerHTML = `
    <div class="dash-detail-head">
      <h3>${t("disposalReport")}</h3>
      ${rows.length ? `<button class="btn btn-navy" type="button" data-print-disposal>${t("print")}</button>` : ""}
    </div>
    <div id="disposal-report-print">
      ${table(
        [t("date"), t("itemName"), t("quantity"), t("disposalReason"), t("expiryDate"), t("disposalValue")],
        rows.map(
          (row) => `<tr>
            <td>${row.disposedAt || ""}</td>
            <td>${row.productName}</td>
            <td>${row.quantity} ${t("boxes")}</td>
            <td>${disposalReasonLabel(row.reason)}</td>
            <td>${row.expiryDate || t("noExpiry")}</td>
            <td>${Number(row.quantity) * Number(row.unitPrice)} ${t("currency")}</td>
          </tr>`
        )
      )}
      ${rows.length ? `<p><strong>${t("disposalTotal")}: ${total} ${t("currency")}</strong></p>` : ""}
    </div>`;
}

async function disposeItem(id) {
  const item = state.supplyItems.find((row) => String(row.id) === String(id));
  const qty = trackedStock(item);
  if (!item || qty == null || qty <= 0) return;
  const reason = expiryConcern(item) || "damaged";
  if (!confirm(t("confirmDispose").replace("{name}", item.itemName).replace("{qty}", qty))) return;
  const previousStock = item.stock;
  const previousDamaged = item.damaged === true;
  item.stock = 0;
  item.damaged = false;
  item.updatedAt = todayISO();
  const updated = await updateSupply(item, state.suppliers);
  if (updated.error || !updated.row) {
    item.stock = previousStock;
    item.damaged = previousDamaged;
    notifyDbError(updated.error);
    return;
  }
  applySavedSupply(item, updated.row);
  item.stock = 0;
  item.damaged = false;
  const saved = await insertDisposal({
    productId: item.id,
    productName: item.itemName,
    unit: item.unit,
    type: item.type,
    supplierName: supplierById(item.supplierId)?.name || item.supplierName || "",
    quantity: qty,
    unitPrice: itemPrice(item),
    reason,
    expiryDate: item.expiryDate || "",
    disposedAt: todayISO(),
  });
  if (saved.error || !saved.row) {
    item.stock = previousStock;
    item.damaged = previousDamaged;
    const rolled = await updateSupply(item, state.suppliers);
    if (rolled.row) applySavedSupply(item, rolled.row);
    notifyDbError(saved.error);
    return;
  }
  if (!Array.isArray(state.disposals)) state.disposals = [];
  state.disposals.unshift(saved.row);
  await recordActivity("dispose", `${item.itemName} — ${qty}`);
  persist();
}

function warehouseDrafts() {
  const drafts = new Map();
  document.querySelectorAll("#warehouse-table [data-save-stock]").forEach((btn) => {
    const row = btn.closest("tr");
    if (!row) return;
    const id = String(btn.dataset.saveStock);
    const boxes = row.querySelector("[data-boxes-input]")?.value ?? "";
    const pack = row.querySelector("[data-pack-input]")?.value ?? "";
    const shown = warehouseInputShown.get(id);
    const current = `${boxes}|${pack}`;
    if (shown !== undefined && current !== shown) warehouseStockDirty.set(id, current);
    drafts.set(id, {
      expiry: row.querySelector("[data-expiry-input]")?.value || "",
      damaged: Boolean(row.querySelector("[data-damaged-input]")?.checked),
    });
  });
  return drafts;
}

function warehouseAddForm(kind) {
  if (!canSeePrices()) return "";
  const supplierOptions = `<option value="">${t("selectVendor")}</option>` + state.suppliers.map((supplier) => `<option value="${escapeAttr(supplier.id)}">${escapeAttr(supplier.name)}</option>`).join("");
  const note = kind !== "dental" && state.warehouseKindReady === false ? `<div class="clinic-alert">${t("warehouseKindNeedSql")}</div>` : "";
  return `${note}<div class="card"><h3>${t("addItem")} — ${escapeAttr(warehouseName(kind))}</h3>
    <form class="form-grid" id="warehouse-add-form">
      <input type="hidden" name="warehouse" value="${escapeAttr(kind)}" />
      <div><label>${t("itemName")}</label><input name="itemName" required /></div>
      <div><label>${t("unitSize")}</label>${unitSelectHtml()}</div>
      <div><label>${t("itemType")}</label><input name="type" required /></div>
      <div><label>${t("vendor")}</label><select name="supplierId">${supplierOptions}</select></div>
      <div><label>${t("price")}</label><input name="price" type="number" min="0" step="0.01" required /></div>
      <div><label>${t("piecesPerBox")}</label><input name="piecesPerBox" type="number" min="1" step="1" value="1" required /></div>
      <div><label>${t("boxQty")}</label><input name="boxes" type="number" min="0" step="1" value="0" /></div>
      <div><label>${t("minStock")}</label><input name="minStock" type="number" min="0" step="1" required /></div>
      <div><label>${t("expiryDate")}</label><input name="expiryDate" type="date" /></div>
      <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
    </form>
  </div>`;
}

function renderWarehouse() {
  const box = document.getElementById("warehouse-table");
  if (!box) return;
  const tabs = document.getElementById("warehouse-tabs");
  const panel = document.getElementById("warehouse-panel");
  const hint = document.getElementById("warehouse-hint");
  if (tabs) {
    tabs.innerHTML = WAREHOUSES.map((entry) => `<button class="subnav-btn ${warehouseView === entry.id ? "active" : ""}" type="button" data-warehouse="${entry.id}">${escapeAttr(warehouseName(entry.id))}${alertCountBadge(warehousePlaceAlertCount(entry.id))}</button>`).join("");
  }
  if (hint) hint.textContent = t(warehouseView === "general" ? "generalWarehouseHint" : warehouseView === "medical" ? "medicalWarehouseHint" : "dentalWarehouseHint");
  if (panel) panel.innerHTML = warehouseAddForm(warehouseView);
  const drafts = warehouseDrafts();
  const items = state.supplyItems.filter(isDental).filter((item) => itemWarehouse(item) === warehouseView).filter((item) => matchesCatalogName(item.itemName, "warehouse"));
  if (!canSeePrices()) {
    const available = items.filter((item) => {
      const stock = trackedStock(item);
      return stock == null || stock > 0;
    });
    const rows = available.map((item) => {
      const stock = trackedStock(item);
      return `<tr>
        <td>${escapeAttr(item.itemName)}</td>
        <td>${escapeAttr(item.unit)}</td>
        <td>${escapeAttr(item.type)}</td>
        <td>${stock == null ? "—" : formatPack(stock, item.piecesPerBox)}</td>
      </tr>`;
    });
    box.innerHTML = `<h3>${t("availableItems")}</h3>${table([t("itemName"), t("unitSize"), t("itemType"), t("stockQty")], rows)}`;
    return;
  }
  const rows = items.map((item) => {
    const stock = trackedStock(item);
    const draft = drafts.get(String(item.id));
    const expiryValue = draft ? draft.expiry : item.expiryDate || "";
    const damaged = draft ? draft.damaged : item.damaged === true;
    const split = splitPieces(stock, item.piecesPerBox);
    const savedKey = `${split.boxes}|${packSize(item.piecesPerBox)}`;
    const shownStock = warehouseShownStock.get(String(item.id));
    if (shownStock !== undefined && shownStock !== stock) warehouseStockDirty.delete(String(item.id));
    if (warehouseStockDirty.get(String(item.id)) === savedKey) warehouseStockDirty.delete(String(item.id));
    const dirty = warehouseStockDirty.get(String(item.id));
    const [dirtyBoxes, dirtyPack] = dirty ? String(dirty).split("|") : [];
    const boxesValue = dirty ? dirtyBoxes : String(split.boxes);
    const packValue = dirty ? dirtyPack : String(packSize(item.piecesPerBox));
    warehouseInputShown.set(String(item.id), dirty || savedKey);
    warehouseShownStock.set(String(item.id), stock);
    const notice = warehouseNotice && String(warehouseNotice.id) === String(item.id)
      ? `<div class="qty-saved">${escapeAttr(warehouseNotice.text)}</div>`
      : "";
    return `<tr>
      <td>${item.itemName}</td>
      <td>${item.unit}</td>
      <td>${item.type}</td>
      <td class="${isBelowStockAlert(stock, item.minStock) ? "stock-low" : ""}">${stock == null ? "—" : formatPack(stock, item.piecesPerBox)}</td>
      <td>${formatPack(alertThreshold(item.minStock), item.piecesPerBox)}</td>
      <td><input data-expiry-input type="date" value="${escapeAttr(expiryValue)}" /></td>
      <td><input data-damaged-input type="checkbox" ${damaged ? "checked" : ""} /></td>
      <td>
        <div class="pack-inputs">
          <input data-pack-input type="number" min="1" step="1" value="${escapeAttr(packValue)}" title="${escapeAttr(t("piecesPerBox"))}" placeholder="${escapeAttr(t("piecesPerBox"))}" />
          <input data-boxes-input type="number" min="0" step="1" value="${escapeAttr(boxesValue)}" title="${escapeAttr(t("boxQty"))}" placeholder="${escapeAttr(t("boxes"))}" />
        </div>
      </td>
      <td>
        <button class="btn btn-sm btn-navy" type="button" data-edit-item="${escapeAttr(item.id)}">${t("edit")}</button>
        <button class="btn btn-sm btn-primary" type="button" data-save-stock="${escapeAttr(item.id)}">${t("saveStock")}</button>
        <button class="btn btn-sm btn-danger" type="button" data-del-item="${escapeAttr(item.id)}">${t("deleteVendor")}</button>
        ${notice}
      </td>
    </tr>`;
  });
  const sqlNote = warehouseView !== "dental" && state.warehouseKindReady === false ? `<div class="clinic-alert">${t("warehouseKindNeedSql")}</div>` : "";
  box.innerHTML = `<h3>${escapeAttr(warehouseName(warehouseView))} ${alertCountBadge(warehousePlaceAlertCount(warehouseView))}</h3>${sqlNote}${table([t("itemName"), t("unitSize"), t("itemType"), t("stockQty"), t("minStock"), t("expiryDate"), t("damaged"), t("saveStock"), ""], rows)}`;
}

function renderPriceDiffs() {
  const groups = {};
  state.supplyItems.filter(isDental).forEach((item) => {
    const key = itemNameKey(item.itemName);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });
  const shared = Object.values(groups).filter((list) => new Set(list.map((i) => i.supplierId)).size > 1);
  let html = `<div class="card table-wrap"><h3>${t("sharedItems")}</h3>`;
  if (!shared.length) {
    html += `<p class="empty">${t("noSharedItems")}</p></div>`;
  } else {
    html += shared
      .map((list) => {
        const name = list[0].itemName;
        const min = Math.min(...list.map(itemPrice));
        const rows = list
          .slice()
          .sort((a, b) => itemPrice(a) - itemPrice(b))
          .map((item) => {
            const cheap = itemPrice(item) === min;
            return `<tr>
              <td>${supplierById(item.supplierId)?.name || ""}</td>
              <td>${item.unit}</td>
              <td>${itemPrice(item)} ${t("currency")} ${cheap ? `<span class="badge badge-best">${t("cheapest")}</span>` : ""}</td>
              <td>${item.updatedAt || ""}</td>
              <td>
                <button class="btn btn-sm btn-navy" type="button" data-edit-item="${item.id}">${t("edit")}</button>
                <button class="btn btn-sm btn-danger" type="button" data-del-item="${item.id}">${t("deleteVendor")}</button>
              </td>
            </tr>`;
          });
        return `<h4>${name}</h4>${table([t("vendor"), t("unitSize"), t("price"), t("lastUpdate"), ""], rows)}`;
      })
      .join("");
    html += "</div>";
  }
  html += state.suppliers
    .map((s) => {
      const items = state.supplyItems.filter((i) => isDental(i) && i.supplierId === s.id);
      const rows = items.map((item) => {
        const best = bestOffer(item.itemName, item);
        return `<tr>
          <td>${item.itemName}</td>
          <td>${itemPrice(item)} ${t("currency")}</td>
          <td>${best ? supplierById(best.supplierId)?.name || "" : ""} — ${best ? itemPrice(best) + " " + t("currency") : ""}</td>
          <td>
            <button class="btn btn-sm btn-navy" type="button" data-edit-item="${item.id}">${t("edit")}</button>
            <button class="btn btn-sm btn-danger" type="button" data-del-item="${item.id}">${t("deleteVendor")}</button>
          </td>
        </tr>`;
      });
      return `<div class="card table-wrap vendor-block"><h3>${s.name}</h3>${table([t("itemName"), t("price"), t("bestVendor"), ""], rows)}</div>`;
    })
    .join("");
  document.getElementById("price-diffs").innerHTML = html;
}

function renderSupplies() {
  if (canSeePrices()) renderSupplyCategory();
  renderWarehouse();
  renderDashboardAlerts();
  if (!canSeePrices()) {
    const dental = document.getElementById("table-dental");
    const diffs = document.getElementById("price-diffs");
    const vendors = document.getElementById("table-vendors");
    if (dental) dental.innerHTML = "";
    if (diffs) diffs.innerHTML = "";
    if (vendors) vendors.innerHTML = "";
    return;
  }
  document.getElementById("table-vendors").innerHTML = table(
    [t("vendorName"), t("contactPerson"), t("phone"), t("email"), t("vendorNotes"), ""],
    state.suppliers.map(
      (s) => `<tr>
        <td>${s.name}</td>
        <td>${s.contact}</td>
        <td>${s.phone}</td>
        <td>${s.email || t("none")}</td>
        <td>${s.notes || t("none")}</td>
        <td>
          <button class="btn btn-sm btn-navy" type="button" data-edit-vendor="${s.id}">${t("edit")}</button>
          <button class="btn btn-sm btn-danger" type="button" data-del-vendor="${s.id}">${t("deleteVendor")}</button>
        </td>
      </tr>`
    )
  );
  renderPriceDiffs();
}

function withdrawalRows(list) {
  return list.map(
    (w) => `<tr>
      <td>${w.productName}</td>
      <td>${w.date}</td>
      <td>${w.quantity}</td>
      <td>${w.requester}</td>
      <td>${Number(w.unitPrice)} ${t("currency")}</td>
      <td>${Number(w.quantity) * Number(w.unitPrice)} ${t("currency")}</td>
      <td><button class="btn btn-sm btn-danger" type="button" data-del-withdraw="${w.id}" data-del-clinic="${w.clinicId}">${t("deleteVendor")}</button></td>
    </tr>`
  );
}

function renderWithdrawals() {
  const nav = document.getElementById("clinic-subnav");
  const pages = document.getElementById("clinic-pages");
  if (!nav || !pages) return;
  if (!canSeePrices()) {
    nav.innerHTML = "";
    const list = (state.requests || []).filter(
      (row) =>
        row.status === "accepted" &&
        row.clinicId === sessionClinic() &&
        (row.kind === "internal" || row.kind === "external" || row.kind === "cleaning")
    );
    const rows = list.map(
      (row) => `<tr>
        <td>${escapeAttr(row.productName)}</td>
        <td>${escapeAttr((row.reviewedAt || row.createdAt || "").slice(0, 10))}</td>
        <td>${Number(row.quantity) || 0}</td>
        <td>${requestKindLabel(row.kind)}</td>
      </tr>`
    );
    pages.innerHTML = `<div class="card table-wrap"><h3>${t("approvedWithdrawals")}</h3>${table([t("itemName"), t("date"), t("quantity"), t("requestKind")], rows)}</div>`;
    return;
  }
  const active = document.querySelector("#clinic-subnav .subnav-btn.active")?.dataset.clinic || "ahmed";
  nav.innerHTML =
    CLINICS.map(
      (c) => `<button class="subnav-btn ${c.id === active ? "active" : ""}" type="button" data-clinic="${c.id}">${clinicName(c.id)}</button>`
    ).join("") +
    `<button class="subnav-btn ${active === "totals" ? "active" : ""}" type="button" data-clinic="totals">${t("clinicTotals")}</button>`;

  pages.innerHTML =
    CLINICS.map((c) => {
      const list = state.withdrawals.filter((w) => w.clinicId === c.id);
      const sum = list.reduce((s, w) => s + Number(w.quantity) * Number(w.unitPrice), 0);
      return `<div class="subpage ${c.id === active ? "active" : ""}" id="clinic-${c.id}">
        <div class="card">
          <h3>${t("addWithdrawal")}</h3>
          <form class="form-grid" data-withdraw-form="${c.id}">
            <div><label>${t("itemName")}</label>${productComboHtml()}</div>
            <div><label>${t("date")}</label><input name="date" type="date" value="${todayISO()}" required /></div>
            <div><label>${t("boxQty")}</label><input name="boxes" type="number" min="0" step="1" value="0" /></div>
            <div><label>${t("requester")}</label><input name="requester" required /></div>
            <div class="full"><button class="btn btn-primary" type="submit">${t("addWithdrawal")}</button></div>
          </form>
        </div>
        <div class="card table-wrap">
          <h3>${clinicName(c.id)} — ${sum} ${t("currency")}</h3>
          ${table([t("itemName"), t("date"), t("quantity"), t("requester"), t("unitPrice"), t("lineTotal"), ""], withdrawalRows(list))}
        </div>
      </div>`;
    }).join("") +
    `<div class="subpage ${active === "totals" ? "active" : ""}" id="clinic-totals">
      <div class="card table-wrap">
        <h3>${t("clinicTotals")}</h3>
        ${table(
          [t("clinic"), t("lines"), t("amount")],
          CLINICS.map((c) => {
            const list = state.withdrawals.filter((w) => w.clinicId === c.id);
            const sum = list.reduce((s, w) => s + Number(w.quantity) * Number(w.unitPrice), 0);
            return `<tr><td>${clinicName(c.id)}</td><td>${list.length}</td><td>${sum} ${t("currency")}</td></tr>`;
          }).concat([
            `<tr><td><strong>${t("amount")}</strong></td><td><strong>${state.withdrawals.length}</strong></td><td><strong>${state.withdrawals.reduce((s, w) => s + Number(w.quantity) * Number(w.unitPrice), 0)} ${t("currency")}</strong></td></tr>`,
          ])
        )}
      </div>
      <div class="card table-wrap">
        ${table(
          [t("clinic"), t("itemName"), t("date"), t("quantity"), t("requester"), t("unitPrice"), t("lineTotal"), ""],
          state.withdrawals.map(
            (w) => `<tr>
              <td>${clinicName(w.clinicId)}</td>
              <td>${w.productName}</td>
              <td>${w.date}</td>
              <td>${w.quantity}</td>
              <td>${w.requester}</td>
              <td>${Number(w.unitPrice)} ${t("currency")}</td>
              <td>${Number(w.quantity) * Number(w.unitPrice)} ${t("currency")}</td>
              <td><button class="btn btn-sm btn-danger" type="button" data-del-withdraw="${w.id}" data-del-clinic="${w.clinicId}">${t("deleteVendor")}</button></td>
            </tr>`
          )
        )}
      </div>
    </div>`;

  fillSelects();
  bindWithdrawForms();
}

async function adjustDentalStock(product, delta) {
  if (!product || !isDental(product)) return { ok: true };
  const current = trackedStock(product);
  if (current == null) return { ok: false, error: t("stockRequired") };
  const next = current + delta;
  if (next < 0) return { ok: false, error: t("insufficientStock") };
  const previous = product.stock;
  product.stock = next;
  const result = await updateSupply(product, state.suppliers);
  if (result.error || !result.row) {
    product.stock = previous;
    return { ok: false, error: result.error || t("dbSaveError") };
  }
  Object.assign(product, result.row);
  if (product.stock == null) product.stock = next;
  return { ok: true };
}

function bindProductCombo(combo) {
  const input = combo.querySelector(".combo-input");
  const hidden = combo.querySelector('input[name="productName"]');
  const list = combo.querySelector(".combo-list");
  let active = -1;

  function matchingProducts() {
    const query = normalizeSearchText(input.value);
    const clinicId = combo.closest("[data-withdraw-form]")?.dataset.withdrawForm || "";
    const pool = clinicId ? productsForClinic(clinicId) : allProducts().filter((product) => isDental(product));
    return pool.filter((product) => {
      if (!query) return true;
      return normalizeSearchText(productChoiceLabel(product)).includes(query);
    });
  }

  function renderList() {
    const items = matchingProducts().slice(0, 40);
    active = items.length ? 0 : -1;
    list.innerHTML = items.length
      ? items.map((product, index) => `<button type="button" class="combo-option${index === active ? " active" : ""}" data-id="${escapeAttr(product.id)}">${escapeAttr(productChoiceLabel(product))}</button>`).join("")
      : `<p class="combo-empty">${escapeAttr(t("noData"))}</p>`;
    list.hidden = false;
  }

  function choose(id) {
    const product = state.supplyItems.find((item) => String(item.id) === String(id));
    if (!product) return;
    hidden.value = product.id;
    input.value = productChoiceLabel(product);
    list.hidden = true;
    syncPieceQty(combo.closest("form"));
  }

  input.addEventListener("focus", renderList);
  input.addEventListener("input", () => {
    hidden.value = "";
    renderList();
  });
  input.addEventListener("keydown", (e) => {
    const options = [...list.querySelectorAll(".combo-option")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (list.hidden) renderList();
      const next = [...list.querySelectorAll(".combo-option")];
      if (!next.length) return;
      active = e.key === "ArrowDown" ? Math.min(active + 1, next.length - 1) : Math.max(active - 1, 0);
      next.forEach((option, index) => option.classList.toggle("active", index === active));
      next[active]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && !list.hidden && normalizeSearchText(input.value) && options[active]) {
      e.preventDefault();
      choose(options[active].dataset.id);
    } else if (e.key === "Escape") {
      list.hidden = true;
    }
  });
  list.addEventListener("mousedown", (e) => {
    const option = e.target.closest(".combo-option");
    if (!option) return;
    e.preventDefault();
    choose(option.dataset.id);
  });
  input.addEventListener("blur", () => {
    setTimeout(() => {
      list.hidden = true;
      if (hidden.value || !normalizeSearchText(input.value)) return;
      const query = normalizeSearchText(input.value);
      const exact = allProducts().filter((product) => normalizeSearchText(productChoiceLabel(product)) === query || normalizeSearchText(product.itemName) === query);
      if (exact.length === 1) choose(exact[0].id);
    }, 120);
  });
}

function bindClinicItemCombo(combo) {
  const input = combo.querySelector(".combo-input");
  const list = combo.querySelector(".combo-list");
  const form = combo.closest("form");
  let active = -1;

  function matchingChoices() {
    const query = normalizeSearchText(input.value);
    return clinicItemChoices(sessionClinic()).filter((choice) => {
      if (!query) return true;
      return normalizeSearchText(clinicItemChoiceLabel(choice)).includes(query) || normalizeSearchText(choice.name).includes(query);
    });
  }

  function fillChoice(choice) {
    if (!choice || !form) return;
    input.value = choice.name;
    const unitInput = form.querySelector('[name="unit"]');
    const sectionSelect = form.querySelector('[name="section"]');
    if (choice.unit && unitInput) setUnitField(unitInput, choice.unit);
    if (choice.section && sectionSelect && !choice.inClinic) sectionSelect.value = choice.section;
  }

  function renderList() {
    const items = matchingChoices().slice(0, 40);
    active = items.length ? 0 : -1;
    list.innerHTML = items.length
      ? items.map((choice, index) => `<button type="button" class="combo-option${index === active ? " active" : ""}" data-id="${escapeAttr(choice.id)}">${escapeAttr(clinicItemChoiceLabel(choice))}</button>`).join("")
      : `<p class="combo-empty">${escapeAttr(t("noData"))}</p>`;
    list.hidden = false;
  }

  function choose(id) {
    const choice = clinicItemChoices(sessionClinic()).find((item) => item.id === id);
    if (!choice) return;
    fillChoice(choice);
    list.hidden = true;
  }

  input.addEventListener("focus", renderList);
  input.addEventListener("input", () => {
    renderList();
    const exact = clinicItemChoices(sessionClinic()).find((choice) => clinicItemNameMatch(choice.name, input.value));
    if (exact) fillChoice(exact);
  });
  input.addEventListener("keydown", (e) => {
    const options = [...list.querySelectorAll(".combo-option")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (list.hidden) renderList();
      const next = [...list.querySelectorAll(".combo-option")];
      if (!next.length) return;
      active = e.key === "ArrowDown" ? Math.min(active + 1, next.length - 1) : Math.max(active - 1, 0);
      next.forEach((option, index) => option.classList.toggle("active", index === active));
      next[active]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && !list.hidden && normalizeSearchText(input.value) && options[active]) {
      e.preventDefault();
      choose(options[active].dataset.id);
    } else if (e.key === "Escape") {
      list.hidden = true;
    }
  });
  list.addEventListener("mousedown", (e) => {
    const option = e.target.closest(".combo-option");
    if (!option) return;
    e.preventDefault();
    choose(option.dataset.id);
  });
  input.addEventListener("blur", () => {
    setTimeout(() => {
      list.hidden = true;
      const exact = clinicItemChoices(sessionClinic()).find((choice) => clinicItemNameMatch(choice.name, input.value));
      if (exact) fillChoice(exact);
    }, 120);
  });
}

function bindWithdrawForms() {
  document.querySelectorAll("[data-product-combo]").forEach(bindProductCombo);
  document.querySelectorAll("[data-withdraw-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const productId = data.get("productName");
      const product = state.supplyItems.find((p) => p.id === productId);
      if (!product) {
        alert(t("selectProduct"));
        return;
      }
      if (isDental(product)) {
        const days = daysUntil(product.expiryDate);
        if (days != null && days < 0) {
          alert(t("itemNotInWarehouse"));
          return;
        }
      }
      const row = {
        clinicId: form.dataset.withdrawForm,
        productId: product ? product.id : "",
        productName: product ? product.itemName : "",
        date: data.get("date"),
        quantity: totalPieces(data.get("boxes"), data.get("pieces"), product?.piecesPerBox),
        requester: data.get("requester").trim(),
        unitPrice: listUnitPrice(product),
      };
      if (row.quantity < 1) return;
      if (product && isDental(product)) {
        const available = trackedStock(product);
        if (available == null) {
          alert(t("stockRequired"));
          return;
        }
        if (available < row.quantity) {
          alert(t("insufficientStock"));
          return;
        }
      }
      let result = await insertWithdrawalLog({
        ...row,
        affectsStock: Boolean(product && isDental(product)),
      });
      if (result.missing) {
        if (product && isDental(product)) {
          const stockResult = await adjustDentalStock(product, -row.quantity);
          if (!stockResult.ok) {
            alert(stockResult.error);
            return;
          }
        }
        result = await insertWithdrawal(row);
      if (result.error) {
          if (product && isDental(product)) await adjustDentalStock(product, row.quantity);
        notifyDbError(result.error);
          return;
        }
      } else if (result.error) {
        const friendly = stockErrorMessage(result.error);
        if (friendly) alert(friendly);
        else notifyDbError(result.error);
        return;
      } else if (product && isDental(product)) {
        product.stock = stockAfterMovement(trackedStock(product), result.stock, -row.quantity);
        releaseWarehouseQtyDraft(product.id);
      }
      const target = findClinicStockTarget(row.clinicId, row.productId, row.productName);
      const addedToClinic = await changeClinicStock(
        row.clinicId,
        target ? target.productId : row.productId,
        target ? target.expiryDate || "" : product?.expiryDate || "",
        countUnits(data.get("boxes")),
        {
          stockId: target?.id,
          productName: target?.productName || row.productName,
          unit: target?.unit || product?.unit || "",
          piecesPerBox: target ? undefined : product?.piecesPerBox,
        }
      );
      if (!addedToClinic) {
        await deleteWithdrawal(result.row.id, row.clinicId);
        if (product && isDental(product)) {
          const before = trackedStock(product);
          const fresh = await fetchDentalStock(product.id);
          product.stock = stockAfterMovement(before, fresh.found ? fresh.stock : null, row.quantity);
          releaseWarehouseQtyDraft(product.id);
        }
        return;
      }
      state.withdrawals.unshift(result.row);
      await archiveWithdrawal(result.row);
      await recordActivity("withdrawal_add", `${clinicName(row.clinicId)} — ${row.productName} — ${row.quantity}`);
      form.reset();
      persist();
    });
  });
}

function inRange(dateStr, days) {
  const d = new Date(dateStr);
  const now = new Date();
  const from = new Date();
  from.setDate(now.getDate() - (days - 1));
  d.setHours(0, 0, 0, 0);
  from.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return d >= from && d <= now;
}

function localMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function reportRows(kind) {
  if (kind === "weekly") {
    const list = state.withdrawals.filter((w) => inRange(w.date, 7));
    return { days: 7, list };
  }
  if (kind === "yearly") {
    const year = String(new Date().getFullYear());
    const list = state.withdrawals.filter((w) => String(w.date || "").startsWith(year));
    return { days: 365, list };
  }
  const month = localMonthKey();
  const list = state.withdrawals.filter((w) => String(w.date || "").startsWith(month));
  return { days: 30, list };
}

function withdrawalShares(list) {
  const shares = new Map();
  (list || []).forEach((row) => {
    const key = row.productName || "";
    shares.set(key, (shares.get(key) || 0) + (Number(row.quantity) || 0));
  });
  return [...shares.entries()]
    .map(([label, value]) => ({ label, value }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);
}

function pieSvg(shares) {
  const size = 220;
  const cx = 110;
  const cy = 110;
  const r = 92;
  const total = shares.reduce((sum, row) => sum + row.value, 0);
  if (!total) return `<p class="empty">${t("noData")}</p>`;
  const colors = chartColors();
  let angle = -Math.PI / 2;
  const slices = shares.map((row, index) => {
    const sweep = (row.value / total) * Math.PI * 2;
    const start = angle;
    const end = angle + sweep;
    angle = end;
    const large = sweep > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const mid = start + sweep / 2;
    const lx = cx + (shares.length === 1 ? 0 : r * 0.58) * Math.cos(mid);
    const ly = cy + (shares.length === 1 ? 0 : r * 0.58) * Math.sin(mid);
    const path = shares.length === 1
      ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors[index % colors.length]}" />`
      : `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${colors[index % colors.length]}" />`;
    return `${path}<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="15" font-weight="700">${row.value}</text>`;
  }).join("");
  const legend = shares.map((row, index) => `<div><span style="display:inline-block;width:10px;height:10px;background:${colors[index % colors.length]}"></span> ${escapeAttr(row.label)}: ${row.value}</div>`).join("");
  return `<div class="report-chart"><svg viewBox="0 0 ${size} ${size}" width="6cm" height="6cm" role="img" aria-label="${escapeAttr(t("withdrawalPie"))}">${slices}</svg><div class="pie-legend">${legend}</div></div>`;
}

function reportLabel(kind) {
  if (kind === "weekly") return t("reportWeekly");
  if (kind === "yearly") return t("reportYearly");
  return t("reportMonthly");
}

function showDisposalReport() {
  const box = document.getElementById("disposal-report");
  const btn = document.querySelector('[data-report="disposal"]');
  const wasOpen = btn?.classList.contains("active");
  document.querySelectorAll("[data-report]").forEach((item) => item.classList.remove("active"));
  const listEl = document.getElementById("clinic-report-list");
  if (listEl) listEl.hidden = true;
  if (!box) return;
  if (wasOpen) {
    box.hidden = true;
    return;
  }
  btn?.classList.add("active");
  box.hidden = false;
  renderDisposalReport();
  box.scrollIntoView({ block: "nearest" });
}

function showClinicReports(kind) {
  reportChoiceClinic = "";
  document.querySelectorAll("[data-report]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.report === kind);
  });
  const disposal = document.getElementById("disposal-report");
  if (disposal) disposal.hidden = true;
  const listEl = document.getElementById("clinic-report-list");
  listEl.hidden = false;
  listEl.innerHTML = CLINICS.map(
    (c) => `<button class="clinic-report-btn" type="button" data-report-kind="${kind}" data-report-clinic="${c.id}">
      <span class="icon" style="background:${c.color}">${c.letter}</span>
      <span>${t("clinicReport")} — ${clinicName(c.id)}</span>
    </button>`
  ).join("");
}

function showClinicReportChoices(kind, clinicId) {
  reportChoiceClinic = clinicId;
  const listEl = document.getElementById("clinic-report-list");
  if (!listEl) return;
  listEl.hidden = false;
  listEl.innerHTML = `<button class="btn btn-ghost" type="button" data-report-clinics-back="${escapeAttr(kind)}">${t("back")}</button>
    <h3>${escapeAttr(clinicName(clinicId))}</h3>
    <div class="report-choice-grid">
      <button class="module-btn" type="button" data-report-choice="withdrawals" data-report-kind="${escapeAttr(kind)}" data-report-clinic="${escapeAttr(clinicId)}">
        <span class="report-icon">📤</span>
        <span>${t("withdrawalReports")}</span>
      </button>
      <button class="module-btn" type="button" data-report-choice="dispense" data-report-kind="${escapeAttr(kind)}" data-report-clinic="${escapeAttr(clinicId)}">
        <span class="report-icon">💊</span>
        <span>${t("dispenseReports")}</span>
      </button>
    </div>`;
}

function dispenseReportRows(kind, clinicId) {
  const rows = (state.dispenses || []).filter((row) => row.clinicId === clinicId);
  if (kind === "yearly") {
    const year = String(new Date().getFullYear());
    return rows.filter((row) => String(row.date || "").startsWith(year));
  }
  const month = localMonthKey();
  return rows.filter((row) => String(row.date || "").startsWith(month));
}

function showDispenseReport(kind, clinicId) {
  const label = reportLabel(kind);
  const items = dispenseReportRows(kind, clinicId);
  const sum = items.reduce((total, row) => total + (Number(row.quantity) || 0) * (Number(row.unitPrice) || 0), 0);
  const rows = items.map(
    (row) => `<tr>
      <td>${escapeAttr(row.productName)}</td>
      <td>${escapeAttr(row.date)}</td>
      <td>${Number(row.quantity) || 0}</td>
      <td>${(Number(row.quantity) || 0) * (Number(row.unitPrice) || 0)} ${t("currency")}</td>
    </tr>`
  );
  const title = `${t("dispenseReports")} — ${label} — ${clinicName(clinicId)}`;
  const chart = kind === "monthly" ? `<h3>${t("dispense")}</h3>${pieSvg(withdrawalShares(items))}` : "";
  openModal(`
    <h2>${title}</h2>
    <div class="toolbar">
      <button class="btn btn-navy" type="button" id="report-print">${t("print")}</button>
    </div>
    <div id="report-print-area">
      <h3>${escapeAttr(clinicName(clinicId))}</h3>
      ${items.length ? table([t("itemName"), t("date"), t("quantity"), t("amount")], rows) : `<p class="empty">${t("noData")}</p>`}
      <p><strong>${t("clinicTotal")}:</strong> ${sum} ${t("currency")}</p>
      ${chart}
    </div>
  `);
  document.getElementById("report-print").onclick = () => printHtml(document.getElementById("report-print-area").innerHTML, title);
}

function showReport(kind, clinicId) {
  const label = reportLabel(kind);
  const { list } = reportRows(kind);
  const items = list.filter((w) => w.clinicId === clinicId);
  const clinic = CLINICS.find((c) => c.id === clinicId);
  const sum = items.reduce((s, w) => s + Number(w.quantity) * Number(w.unitPrice), 0);
  const rows = items.map(
    (w) => `<tr>
      <td>${w.productName}</td>
      <td>${w.date}</td>
      <td>${w.quantity}</td>
      <td>${w.requester}</td>
      <td>${Number(w.quantity) * Number(w.unitPrice)} ${t("currency")}</td>
    </tr>`
  );
  const title = `${t("reportTitle")} ${label} — ${clinicName(clinicId)}`;
  const chart = kind === "monthly" ? `<h3>${t("withdrawalPie")}</h3>${pieSvg(withdrawalShares(items))}` : "";
  const payload = {
    title,
    reportType: kind,
    clinicId,
    total: sum,
    items: items.map((w) => ({
      productName: w.productName,
      date: w.date,
      quantity: w.quantity,
      requester: w.requester,
      amount: Number(w.quantity) * Number(w.unitPrice),
    })),
  };
  openModal(`
    <h2>${title}</h2>
    <div class="toolbar">
      <button class="btn btn-primary" type="button" id="report-save">${t("saveReport")}</button>
      <button class="btn btn-navy" type="button" id="report-print">${t("print")}</button>
      <button class="btn btn-primary" type="button" id="report-pdf">${t("savePdf")}</button>
    </div>
    <div id="report-print-area">
      <h3>${clinic ? clinicName(clinic.id) : ""}</h3>
      ${table([t("itemName"), t("date"), t("quantity"), t("requester"), t("amount")], rows)}
      <p><strong>${t("clinicTotal")}:</strong> ${sum} ${t("currency")}</p>
      ${chart}
    </div>
  `);
  document.getElementById("report-print").onclick = () => printHtml(document.getElementById("report-print-area").innerHTML, title);
  document.getElementById("report-pdf").onclick = () => exportReportPdf(kind, title);
  document.getElementById("report-save").onclick = async () => {
    const btn = document.getElementById("report-save");
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    const saved = await insertReport(payload);
    if (saved.error || !saved.row) {
      btn.disabled = false;
      notifyDbError(saved.error);
      return;
    }
    state.reports.unshift(saved.row);
    save(state);
    btn.textContent = t("reportSaved");
  };
}

function printHtml(inner, title) {
  const dir = state.lang === "ar" ? "rtl" : "ltr";
  const w = window.open("", "_blank", "width=900,height=900");
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html lang="${state.lang}" dir="${dir}"><head><meta charset="UTF-8" /><title>${title}</title>
    <style>body{font-family:"Segoe UI",Tahoma,sans-serif;padding:24px} table{width:100%;border-collapse:collapse} th,td{border:1px solid #ccc;padding:8px;text-align:start} .report-chart{margin-top:18px} .report-chart svg{width:6cm;height:6cm;display:block} .pie-legend{margin-top:8px;font-size:13px}</style>
    </head><body><h1>${title}</h1>${inner}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}

function exportReportPdf(kind, label) {
  const area = document.getElementById("report-print-area");
  const title = `${t("reportTitle")} ${label}`;
  if (window.html2pdf) {
    window.html2pdf()
      .set({
        margin: 10,
        filename: `report-${kind}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
      })
      .from(area)
      .save();
    return;
  }
  printHtml(area.innerHTML, title);
}

function openModal(html) {
  document.getElementById("modal-body").innerHTML = html;
  document.getElementById("modal").classList.add("open");
}

function closeModal() {
  document.getElementById("modal").classList.remove("open");
}

function asciiDigits(value) {
  return String(value || "").replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).trim();
}

function escapeAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function openEditVendor(id) {
  const s = supplierById(id);
  if (!s) return;
  openModal(`
    <h2>${t("edit")} — ${s.name}</h2>
    <form class="form-grid" id="edit-vendor-form">
      <input type="hidden" id="edit-vendor-id" value="${s.id}" />
      <div><label>${t("vendorName")}</label><input id="ev-name" value="${escapeAttr(s.name)}" required /></div>
      <div><label>${t("contactPerson")}</label><input id="ev-contact" value="${escapeAttr(s.contact)}" required /></div>
      <div><label>${t("phone")}</label><input id="ev-phone" value="${escapeAttr(s.phone)}" required /></div>
      <div><label>${t("emailOptional")}</label><input id="ev-email" type="email" value="${escapeAttr(s.email)}" /></div>
      <div class="full"><label>${t("vendorNotes")}</label><textarea id="ev-notes">${escapeAttr(s.notes)}</textarea></div>
      <div class="full"><button class="btn btn-primary" type="submit">${t("saveVendor")}</button></div>
    </form>
  `);
}

function openEditItem(itemId) {
  const item = state.supplyItems.find((i) => i.id === itemId);
  if (!item) return;
  const sOpts = `<option value="">${t("selectVendor")}</option>` + state.suppliers
    .map((s) => `<option value="${s.id}" ${s.id === item.supplierId ? "selected" : ""}>${escapeAttr(s.name)}</option>`)
    .join("");
  openModal(`
    <h2>${t("edit")}</h2>
    <form class="form-grid" id="edit-item-form">
      <input type="hidden" id="edit-full-item-id" value="${item.id}" />
      <div><label>${t("itemName")}</label><input id="ei-name" value="${escapeAttr(item.itemName)}" required /></div>
      <div><label>${t("unitSize")}</label>${unitSelectHtml(item.unit, { id: "ei-unit", name: false })}</div>
      <div><label>${t("itemType")}</label><input id="ei-type" value="${escapeAttr(item.type)}" required /></div>
      <div><label>${t("vendor")}</label><select id="ei-supplier" required>${sOpts}</select></div>
      <div><label>${t("price")}</label><input id="ei-price" type="number" min="0" step="0.01" value="${itemPrice(item)}" required /></div>
      ${isDental(item) ? `<div><label>${t("stockQty")}</label><input id="ei-stock" type="number" min="0" step="1" value="${trackedStock(item) == null ? "" : trackedStock(item)}" required /></div>
      <div><label>${t("minStock")}</label><input id="ei-min-stock" type="number" min="0" step="1" value="${alertThreshold(item.minStock)}" required /></div>
      <div><label>${t("expiryDate")}</label><input id="ei-expiry" type="date" value="${escapeAttr(item.expiryDate)}" /></div>
      <div><label><input id="ei-damaged" type="checkbox" ${item.damaged ? "checked" : ""} /> ${t("damagedItem")}</label></div>` : ""}
      <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
    </form>
  `);
}

function renderArchiveWithdrawals() {
  const box = document.getElementById("archive-files");
  if (!box) return;
  const rows = state.withdrawalArchive || [];
  if (!rows.length) {
    box.innerHTML = `<p class="empty">${t("noData")}</p>`;
    return;
  }
  if (!archiveYear) {
    const years = [...new Set(rows.map((w) => (w.date || "").slice(0, 4)).filter(Boolean))].sort().reverse();
    box.innerHTML = `<h3>${t("archiveWithdrawals")}</h3><div class="archive-files">${years
      .map((y) => {
        const count = rows.filter((w) => (w.date || "").startsWith(y)).length;
        return `<div class="archive-file-card">
          <button class="archive-file" type="button" data-arch-year="${y}">📁 ${y}<small>${count}</small></button>
          <button class="btn btn-sm btn-danger" type="button" data-del-archive-year="${y}">${t("deleteVendor")}</button>
        </div>`;
      })
      .join("")}</div>`;
    return;
  }
  if (!archiveMonth) {
    const months = [...new Set(rows.filter((w) => (w.date || "").startsWith(archiveYear)).map((w) => (w.date || "").slice(5, 7)))].sort();
    box.innerHTML = `<button class="btn btn-ghost" type="button" data-arch-back="year">${t("back")}</button>
      <h3>${t("yearFile")} ${archiveYear}</h3>
      <div class="archive-files">${months
        .map((m) => {
          const count = rows.filter((w) => (w.date || "").startsWith(`${archiveYear}-${m}`)).length;
          return `<div class="archive-file-card">
            <button class="archive-file" type="button" data-arch-month="${m}">📄 ${monthLabel(Number(m))}<small>${count}</small></button>
            <button class="btn btn-sm btn-danger" type="button" data-del-archive-month="${m}">${t("deleteVendor")}</button>
          </div>`;
        })
        .join("")}</div>`;
    return;
  }
  const list = rows.filter((w) => (w.date || "").startsWith(`${archiveYear}-${archiveMonth}`));
  box.innerHTML = `<button class="btn btn-ghost" type="button" data-arch-back="month">${t("back")}</button>
    <h3>${monthLabel(Number(archiveMonth))} ${archiveYear}</h3>
    <div id="archive-withdrawals-print">
    ${table(
      [t("clinic"), t("itemName"), t("date"), t("quantity"), t("requester"), t("unitPrice"), t("lineTotal"), ""],
      list.map(
        (w) => `<tr>
          <td>${clinicName(w.clinicId)}</td>
          <td>${w.productName}</td>
          <td>${w.date}</td>
          <td>${w.quantity}</td>
          <td>${w.requester}</td>
          <td>${Number(w.unitPrice)} ${t("currency")}</td>
          <td>${Number(w.quantity) * Number(w.unitPrice)} ${t("currency")}</td>
          <td class="archive-delete-col"><button class="btn btn-sm btn-danger" type="button" data-del-archive="${escapeAttr(w.id)}">${t("deleteVendor")}</button></td>
        </tr>`
      )
    )}
    </div>`;
}

function renderArchivePrices() {
  const q = (document.getElementById("price-search")?.value || "").trim().toLowerCase();
  const list = (state.priceHistory || [])
    .slice()
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .filter((p) => !q || (p.itemName || "").toLowerCase().includes(q) || (p.type || "").toLowerCase().includes(q));
  document.getElementById("archive-prices-table").innerHTML = table(
    [t("itemName"), t("itemType"), t("unitSize"), t("vendor"), t("price"), t("date"), ""],
    list.map(
      (p) => `<tr>
        <td>${p.itemName}</td>
        <td>${p.type || ""}</td>
        <td>${p.unit || ""}</td>
        <td>${supplierById(p.supplierId)?.name || p.supplierName || ""}</td>
        <td>${p.price} ${t("currency")}</td>
        <td>${p.date}</td>
        <td class="archive-delete-col"><button class="btn btn-sm btn-danger" type="button" data-del-price="${escapeAttr(p.id)}">${t("deleteVendor")}</button></td>
      </tr>`
    )
  );
}

function renderArchiveInputs() {
  const box = document.getElementById("archive-inputs-table");
  if (!box) return;
  const note = state.warehouseInputsMissing ? `<div class="clinic-alert">${t("warehouseKindNeedSql")}</div>` : "";
  const rows = (state.warehouseInputs || []).map((row) => `<tr>
    <td>${escapeAttr(row.date)}</td>
    <td>${escapeAttr(warehouseName(row.warehouse))}</td>
    <td>${escapeAttr(row.productName)}</td>
    <td>${escapeAttr(row.unit)}</td>
    <td>${Number(row.quantity) || 0}</td>
  </tr>`);
  box.innerHTML = `${note}<h3>${t("inputsArchive")}</h3><p class="empty">${t("inputsHint")}</p>${rows.length ? table([t("date"), t("warehouse"), t("itemName"), t("unitSize"), t("quantity")], rows) : `<p class="empty">${t("noData")}</p>`}`;
}

function consumptionRows(clinicId) {
  const dispenses = (state.dispenses || []).filter((row) => row.clinicId === clinicId);
  const names = new Map();
  dispenses.forEach((row) => names.set(itemNameKey(row.productName), row));
  clinicRows(clinicId).forEach((row) => {
    if (!names.has(itemNameKey(row.productName))) names.set(itemNameKey(row.productName), row);
  });
  return [...names.values()].map((sample) => {
    const key = itemNameKey(sample.productName);
    const related = dispenses.filter((row) => itemNameKey(row.productName) === key);
    const week = related.filter((row) => inRange(row.date, 7));
    const month = related.filter((row) => inRange(row.date, 30));
    const weekQty = week.reduce((sum, row) => sum + Number(row.quantity), 0);
    const monthQty = month.reduce((sum, row) => sum + Number(row.quantity), 0);
    const weekValue = week.reduce((sum, row) => sum + Number(row.quantity) * Number(row.unitPrice), 0);
    const monthValue = month.reduce((sum, row) => sum + Number(row.quantity) * Number(row.unitPrice), 0);
    const held = clinicRows(clinicId)
      .filter((row) => itemNameKey(row.productName) === key)
      .reduce((sum, row) => sum + clinicBoxTotal(row), 0);
    const days = weekQty > 0 ? Math.max(0, Math.round(held / (weekQty / 7))) : null;
    return { name: sample.productName, held, weekQty, monthQty, weekValue, monthValue, days };
  }).sort((a, b) => b.monthQty - a.monthQty || a.name.localeCompare(b.name, "ar"));
}

function archivedWithdrawals() {
  const current = localMonthKey();
  return (state.withdrawals || []).filter((row) => {
    const month = String(row.date || "").slice(0, 7);
    return month && month !== current;
  });
}

function fillRequestArchiveClinic() {
  const select = document.getElementById("request-archive-clinic");
  if (!select) return;
  const current = select.value;
  select.innerHTML = `<option value="">${t("allClinics")}</option>${CLINICS.map((clinic) => `<option value="${escapeAttr(clinic.id)}">${escapeAttr(clinicName(clinic.id))}</option>`).join("")}`;
  if ([...select.options].some((option) => option.value === current)) select.value = current;
}

function requestArchiveMatches(row) {
  const product = normalizeSearchText(document.getElementById("request-archive-product")?.value || "");
  const clinicId = document.getElementById("request-archive-clinic")?.value || "";
  if (clinicId && row.clinicId !== clinicId) return false;
  if (product && !normalizeSearchText(row.productName).includes(product)) return false;
  return true;
}

function requestArchiveTable(list) {
  const rows = list.map((row) => `<tr>
    <td>${escapeAttr(clinicName(row.clinicId))}</td>
    <td>${escapeAttr(requestKindLabel(row.kind))}</td>
    <td>${escapeAttr(row.productName)}</td>
    <td>${Number(row.quantity) || 0}</td>
    <td>${escapeAttr(requestDay(row))}</td>
    <td>${escapeAttr(row.note || "")}</td>
    <td>${escapeAttr(requestStatusLabel(row.status))}</td>
  </tr>`);
  return table([t("clinic"), t("requestKind"), t("itemName"), t("quantity"), t("requestDate"), t("requestNote"), t("requestStatus")], rows);
}

function renderArchivePreviousRequests() {
  const box = document.getElementById("archive-requests-files");
  if (!box || !canSeePrices()) return;
  fillRequestArchiveClinic();
  const product = (document.getElementById("request-archive-product")?.value || "").trim();
  const clinicId = document.getElementById("request-archive-clinic")?.value || "";
  const all = (state.requests || []).slice().sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  if (product || clinicId) {
    const list = all.filter(requestArchiveMatches);
    box.innerHTML = list.length ? requestArchiveTable(list) : `<p class="empty">${t("noData")}</p>`;
    return;
  }
  if (!archiveRequestYear) {
    const years = [...new Set(all.map((row) => requestDay(row).slice(0, 4)).filter(Boolean))].sort().reverse();
    box.innerHTML = years.length
      ? `<h3>${t("archiveRequests")}</h3><div class="archive-files">${years.map((year) => {
          const count = all.filter((row) => requestDay(row).startsWith(year)).length;
          return `<button class="archive-file" type="button" data-req-year="${year}">📁 ${year}<small>${count}</small></button>`;
        }).join("")}</div>`
      : `<p class="empty">${t("noData")}</p>`;
    return;
  }
  if (!archiveRequestMonth) {
    const months = [...new Set(all.filter((row) => requestDay(row).startsWith(archiveRequestYear)).map((row) => requestDay(row).slice(5, 7)).filter(Boolean))].sort();
    box.innerHTML = `<button class="btn btn-ghost" type="button" data-req-back="year">${t("back")}</button>
      <h3>${t("yearFile")} ${archiveRequestYear}</h3>
      <div class="archive-files">${months.map((month) => {
        const count = all.filter((row) => requestDay(row).startsWith(`${archiveRequestYear}-${month}`)).length;
        return `<button class="archive-file" type="button" data-req-month="${month}">📄 ${monthLabel(Number(month))}<small>${count}</small></button>`;
      }).join("")}</div>`;
    return;
  }
  const list = all.filter((row) => requestDay(row).startsWith(`${archiveRequestYear}-${archiveRequestMonth}`));
  box.innerHTML = `<button class="btn btn-ghost" type="button" data-req-back="month">${t("back")}</button>
    <h3>${monthLabel(Number(archiveRequestMonth))} ${archiveRequestYear}</h3>
    ${list.length ? requestArchiveTable(list) : `<p class="empty">${t("noData")}</p>`}`;
}

function archiveClinicTabs(clinicId) {
  return CLINICS.map((clinic) => `<button class="subnav-btn ${clinic.id === clinicId ? "active" : ""}" type="button" data-consumption-clinic="${clinic.id}">${escapeAttr(clinicName(clinic.id))}</button>`).join("");
}

function renderWithdrawalReportArchive(clinicId) {
  const rows = archivedWithdrawals();
  const tabs = archiveClinicTabs(clinicId);
  if (!archiveReportYear) {
    const years = [...new Set(rows.map((row) => String(row.date || "").slice(0, 4)).filter(Boolean))].sort().reverse();
    const files = years.length
      ? `<div class="archive-files">${years.map((year) => {
          const count = rows.filter((row) => String(row.date || "").startsWith(year)).length;
          return `<button class="archive-file" type="button" data-report-year="${year}">📁 ${year}<small>${count}</small></button>`;
        }).join("")}</div>`
      : `<p class="empty">${t("noData")}</p>`;
    return `<button class="btn btn-ghost" type="button" data-archive-report-home>${t("back")}</button>
      <h3>${t("withdrawalReportsArchive")}</h3>
      ${files}`;
  }
  if (!archiveReportMonth) {
    const months = [...new Set(rows.filter((row) => String(row.date || "").startsWith(archiveReportYear)).map((row) => String(row.date || "").slice(5, 7)).filter(Boolean))].sort();
    const yearRows = rows.filter((row) => String(row.date || "").startsWith(archiveReportYear) && row.clinicId === clinicId);
    return `<button class="btn btn-ghost" type="button" data-report-back="year">${t("back")}</button>
      <h3>${t("withdrawalReportsArchive")} — ${t("yearFile")} ${archiveReportYear}</h3>
      <div class="subnav">${tabs}</div>
      <div class="card"><h3>${t("reportYearly")} — ${escapeAttr(clinicName(clinicId))}</h3>${pieSvg(withdrawalShares(yearRows))}</div>
      <div class="archive-files">${months.map((month) => {
        const count = rows.filter((row) => String(row.date || "").startsWith(`${archiveReportYear}-${month}`)).length;
        return `<button class="archive-file" type="button" data-report-month="${month}">📄 ${monthLabel(Number(month))}<small>${count}</small></button>`;
      }).join("")}</div>`;
  }
  const list = rows.filter((row) => String(row.date || "").startsWith(`${archiveReportYear}-${archiveReportMonth}`) && row.clinicId === clinicId);
  const body = list.map((row) => `<tr>
    <td>${escapeAttr(row.productName)}</td>
    <td>${escapeAttr(row.date)}</td>
    <td>${row.quantity}</td>
    <td>${escapeAttr(row.requester || "")}</td>
    <td>${Number(row.quantity) * Number(row.unitPrice)} ${t("currency")}</td>
  </tr>`);
  return `<button class="btn btn-ghost" type="button" data-report-back="month">${t("back")}</button>
    <h3>${t("withdrawalReportsArchive")} — ${monthLabel(Number(archiveReportMonth))} ${archiveReportYear} — ${escapeAttr(clinicName(clinicId))}</h3>
    <div class="subnav">${tabs}</div>
    <div class="card table-wrap">${list.length ? table([t("itemName"), t("date"), t("quantity"), t("requester"), t("amount")], body) : `<p class="empty">${t("noData")}</p>`}</div>
    <div class="card"><h3>${t("withdrawalPie")}</h3>${pieSvg(withdrawalShares(list))}</div>`;
}

function renderDispenseArchive(clinicId) {
  const rows = (state.dispenses || []).filter((row) => row.clinicId === clinicId);
  const allRows = state.dispenses || [];
  const tabs = archiveClinicTabs(clinicId);
  const usage = consumptionRows(clinicId);
  const usageRows = usage.map((row) => `<tr>
    <td>${escapeAttr(row.name)}</td>
    <td>${row.held}</td>
    <td>${row.weekQty}</td>
    <td>${row.monthQty}</td>
    <td>${row.days == null ? t("noDispenseRate") : row.days}</td>
    <td>${row.weekValue} ${t("currency")}</td>
    <td>${row.monthValue} ${t("currency")}</td>
  </tr>`);
  if (!archiveDispenseYear) {
    const years = [...new Set(allRows.map((row) => String(row.date || "").slice(0, 4)).filter(Boolean))].sort().reverse();
    const files = years.length
      ? `<div class="archive-files">${years.map((year) => {
          const count = allRows.filter((row) => String(row.date || "").startsWith(year)).length;
          return `<button class="archive-file" type="button" data-dispense-year="${year}">📁 ${year}<small>${count}</small></button>`;
        }).join("")}</div>`
      : `<p class="empty">${t("noData")}</p>`;
    return `<button class="btn btn-ghost" type="button" data-archive-report-home>${t("back")}</button>
      <h3>${t("clinicDispenseArchive")}</h3>
      <div class="subnav">${tabs}</div>
      ${files}
      <div class="card table-wrap">
        <h3>${t("dispense")} — ${escapeAttr(clinicName(clinicId))}</h3>
        ${usageRows.length ? table([t("itemName"), t("onHand"), t("weeklyDispense"), t("monthlyDispense"), t("expectedDays"), t("weeklyValue"), t("monthlyValue")], usageRows) : `<p class="empty">${t("noData")}</p>`}
      </div>`;
  }
  if (!archiveDispenseMonth) {
    const months = [...new Set(allRows.filter((row) => String(row.date || "").startsWith(archiveDispenseYear)).map((row) => String(row.date || "").slice(5, 7)).filter(Boolean))].sort();
    return `<button class="btn btn-ghost" type="button" data-dispense-back="year">${t("back")}</button>
      <h3>${t("clinicDispenseArchive")} — ${t("yearFile")} ${archiveDispenseYear}</h3>
      <div class="subnav">${tabs}</div>
      <div class="archive-files">${months.map((month) => {
        const count = allRows.filter((row) => String(row.date || "").startsWith(`${archiveDispenseYear}-${month}`)).length;
        return `<button class="archive-file" type="button" data-dispense-month="${month}">📄 ${monthLabel(Number(month))}<small>${count}</small></button>`;
      }).join("")}</div>`;
  }
  const list = rows.filter((row) => String(row.date || "").startsWith(`${archiveDispenseYear}-${archiveDispenseMonth}`));
  const body = list.map((row) => `<tr>
    <td>${escapeAttr(row.date)}</td>
    <td>${escapeAttr(row.productName)}</td>
    <td>${Number(row.quantity) || 0}</td>
    <td>${(Number(row.quantity) || 0) * (Number(row.unitPrice) || 0)} ${t("currency")}</td>
    <td class="archive-delete-col"><button class="btn btn-sm btn-danger" type="button" data-del-dispense="${escapeAttr(row.id)}">${t("deleteVendor")}</button></td>
  </tr>`);
  return `<button class="btn btn-ghost" type="button" data-dispense-back="month">${t("back")}</button>
    <h3>${t("clinicDispenseArchive")} — ${monthLabel(Number(archiveDispenseMonth))} ${archiveDispenseYear} — ${escapeAttr(clinicName(clinicId))}</h3>
    <div class="subnav">${tabs}</div>
    <div class="card table-wrap">${list.length ? table([t("date"), t("itemName"), t("quantity"), t("amount"), ""], body) : `<p class="empty">${t("noData")}</p>`}</div>`;
}

function renderArchiveCharts() {
  const box = document.getElementById("archive-charts-print");
  if (!box || !canSeePrices()) return;
  const clinicId = CLINICS.some((clinic) => clinic.id === consumptionClinic) ? consumptionClinic : CLINICS[0].id;
  consumptionClinic = clinicId;
  const note = state.dispensesMissing ? `<div class="clinic-alert">${t("warehouseKindNeedSql")}</div>` : "";
  if (archiveReportFolder === "withdrawals") {
    box.innerHTML = `${note}<div class="card">${renderWithdrawalReportArchive(clinicId)}</div>`;
    return;
  }
  if (archiveReportFolder === "dispense") {
    box.innerHTML = `${note}<div class="card">${renderDispenseArchive(clinicId)}</div>`;
    return;
  }
  const withdrawalCount = archivedWithdrawals().length;
  const dispenseCount = (state.dispenses || []).length;
  box.innerHTML = `${note}<div class="card"><div class="archive-files">
    <button class="archive-file" type="button" data-archive-report-file="withdrawals">📁 ${t("withdrawalReportsArchive")}<small>${withdrawalCount}</small></button>
    <button class="archive-file" type="button" data-archive-report-file="dispense">📁 ${t("clinicDispenseArchive")}<small>${dispenseCount}</small></button>
  </div></div>`;
}

function drawConsumptionChart(labels, values) {
  const canvas = document.getElementById("consumption-chart");
  if (!canvas || typeof Chart === "undefined") return;
  if (consumptionChart) consumptionChart.destroy();
  const colors = chartColors();
  consumptionChart = new Chart(canvas, {
    type: "pie",
    data: {
      labels: labels.length ? labels : [t("noData")],
      datasets: [{
        data: values.length ? values : [1],
        backgroundColor: (labels.length ? labels : [""]).map((_, index) => colors[index % colors.length]),
      }],
    },
    options: { responsive: true, plugins: { legend: { position: "bottom" } } },
  });
}

function chartColors() {
  return ["#0d6e6e", "#c9a227", "#0b2c3d", "#1b8a5a", "#c47a12", "#5b717a", "#b42318"];
}

function activityStamp(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "", time: "" };
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return { day, time };
}

function activityActionLabel(action) {
  const key = {
    login: "actLogin",
    logout: "actLogout",
    request_send: "actRequestSend",
    request_accept: "actRequestAccept",
    request_reject: "actRequestReject",
    request_edit: "actRequestEdit",
    request_save: "actRequestSave",
    withdrawal_add: "actWithdrawalAdd",
    withdrawal_delete: "actWithdrawalDelete",
    dispense: "actDispense",
    dispense_delete: "actDispenseDelete",
    supply_add: "actSupplyAdd",
    supply_update: "actSupplyUpdate",
    supply_delete: "actSupplyDelete",
    vendor_add: "actVendorAdd",
    vendor_delete: "actVendorDelete",
    stock_save: "actStockSave",
    dispose: "actDispose",
    external_add: "actExternalAdd",
    external_update: "actExternalUpdate",
    external_delete: "actExternalDelete",
    cleaning_add: "actCleaningAdd",
    cleaning_update: "actCleaningUpdate",
    cleaning_delete: "actCleaningDelete",
    cleaning_withdraw: "actCleaningWithdraw",
    cleaning_withdraw_delete: "actCleaningWithdrawDelete",
    clinic_names: "actClinicNames",
    clinic_stock_add: "actClinicStockAdd",
    clinic_stock_delete: "actClinicStockDelete",
    clinic_stock_rename: "actClinicStockRename",
    user_create: "actUserCreate",
    user_ban: "actUserBan",
    user_unban: "actUserUnban",
    user_reset: "actUserReset",
    user_rename: "actUserRename",
  }[action];
  return key ? t(key) : action;
}

function activityRoleText(entry) {
  if (entry.role === "deputy") return t("roleDeputy");
  if (entry.role === "staff") {
    const kind = entry.staffKind === "nurse" ? t("roleNurse") : t("roleDoctor");
    return entry.clinicId ? `${kind} — ${clinicName(entry.clinicId)}` : kind;
  }
  return t("roleAdmin");
}

async function recordActivity(action, detail) {
  const session = state.session;
  if (!session?.username) return;
  const entry = {
    id: crypto.randomUUID(),
    username: session.username,
    role: session.role || "admin",
    staffKind: session.staffKind || "",
    clinicId: session.clinicId || "",
    action,
    detail: detail || "",
    at: new Date().toISOString(),
  };
  if (!Array.isArray(state.activityLog)) state.activityLog = [];
  state.activityLog.unshift(entry);
  const saved = await saveActivity(entry);
  if (saved?.row) Object.assign(entry, saved.row);
}

function renderActivityLog() {
  const box = document.getElementById("activity-log");
  const filter = document.getElementById("activity-account");
  if (!box) return;
  const entries = state.activityLog || [];
  if (filter) {
    const current = filter.value;
    const names = [...new Set(entries.map((entry) => entry.username).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar"));
    filter.innerHTML = `<option value="">${t("allAccounts")}</option>${names.map((name) => `<option value="${escapeAttr(name)}">${escapeAttr(name)}</option>`).join("")}`;
    if (current) filter.value = current;
  }
  const selected = filter?.value || "";
  const list = entries
    .filter((entry) => !selected || entry.username === selected)
    .slice()
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (!list.length) {
    box.innerHTML = `<p class="empty">${t("noData")}</p>`;
    return;
  }
  const days = [...new Set(list.map((entry) => activityStamp(entry.at).day))];
  box.innerHTML = days
    .map((day) => {
      const rows = list
        .filter((entry) => activityStamp(entry.at).day === day)
        .map((entry) => `<tr>
          <td>${escapeAttr(activityStamp(entry.at).time)}</td>
          <td>${escapeAttr(entry.username)}</td>
          <td>${escapeAttr(activityRoleText(entry))}</td>
          <td>${escapeAttr(activityActionLabel(entry.action))}</td>
          <td>${escapeAttr(entry.detail)}</td>
        </tr>`);
      return `<h3>${escapeAttr(day)}</h3>${table([t("activityTime"), t("username"), t("accountRole"), t("activityAction"), t("activityDetail")], rows)}`;
    })
    .join("");
}

function renderArchive() {
  if (!canSeePrices()) {
    const files = document.getElementById("archive-files");
    const prices = document.getElementById("archive-prices-table");
    const activity = document.getElementById("activity-log");
    if (files) files.innerHTML = "";
    if (prices) prices.innerHTML = "";
    if (activity) activity.innerHTML = "";
    return;
  }
  renderArchiveWithdrawals();
  renderArchivePrices();
  renderArchiveInputs();
  renderArchivePreviousRequests();
  renderArchiveCharts();
  renderActivityLog();
}

let requestTab = "external";
let externalSection = "general";
let externalCatalogSection = "general";
let clinicStockSection = "general";

function clinicRows(clinicId) {
  return (state.clinicStock || []).filter((row) => row.clinicId === clinicId && Number(row.quantity) > 0);
}

function clinicAssignedRows(clinicId) {
  return (state.clinicStock || []).filter((row) => row.clinicId === clinicId);
}

function requestKindLabel(kind) {
  if (kind === "external") return t("externalRequests");
  if (kind === "cleaning") return t("cleaningRequests");
  if (kind === "dispose") return t("disposeRequest");
  if (kind === "return") return t("returnRequest");
  return t("internalRequests");
}

function requestStatusLabel(status) {
  if (status === "accepted") return t("accepted");
  if (status === "rejected") return t("rejected");
  return t("pending");
}

function catalogPrice(productId) {
  const item = state.supplyItems.find((row) => String(row.id) === String(productId));
  if (!item) return "—";
  return `${itemPrice(item)} ${t("currency")}`;
}

function clinicAlertLimit(row) {
  if (row?.minStock != null && row.minStock !== "") return alertThreshold(row.minStock);
  return DEFAULT_LOW_STOCK;
}

function clinicAlertLines(row) {
  const lines = [];
  if (clinicNeedsStockAlert(row)) {
    lines.push(t("lowClinicStock").replace("{name}", row.productName).replace("{qty}", clinicBoxTotal(row)));
  }
  const days = daysUntil(row.expiryDate);
  if (days != null && days < 0) lines.push(t("clinicExpiredAlert").replace("{name}", row.productName));
  else if (withinTwoMonths(row.expiryDate)) lines.push(t("clinicExpiryAlert").replace("{name}", row.productName).replace("{days}", days));
  return lines;
}

function clinicTable(rows, allowDelete, allowRename) {
  const showLimit = !isStaff();
  const headers = [t("itemName"), t("unitSize"), t("completeBox"), t("openBoxes")];
  if (showLimit) headers.push(t("minStock"));
  headers.push(t("expiryDate"), t("daysLeft"));
  if (canSeePrices()) headers.push(t("price"));
  if (allowDelete || allowRename) headers.push("");
  const body = rows.map((row) => {
    const limit = showLimit ? `<td>${clinicAlertLimit(row)}</td>` : "";
    const price = canSeePrices() ? `<td>${catalogPrice(row.productId)}</td>` : "";
    const actions = [];
    if (allowRename) {
      actions.push(`<button class="btn btn-sm btn-navy" type="button" data-edit-clinic-name="${escapeAttr(row.id)}">${t("edit")}</button>`);
    }
    if (allowDelete) {
      actions.push(`<button class="btn btn-sm btn-danger" type="button" data-del-clinic="${escapeAttr(row.id)}">${t("deleteVendor")}</button>`);
    }
    const remove = actions.length ? `<td class="row-actions">${actions.join(" ")}</td>` : "";
    const name = allowRename
      ? `<span data-clinic-name-label>${escapeAttr(row.productName)}</span>
         <form class="name-edit" data-clinic-rename="${escapeAttr(row.id)}" hidden>
           <input name="productName" value="${escapeAttr(row.productName)}" required />
           <button class="btn btn-sm btn-primary" type="submit">${t("saveItem")}</button>
           <button class="btn btn-sm" type="button" data-cancel-clinic-name>${t("cancel")}</button>
         </form>`
      : escapeAttr(row.productName);
    const complete = countUnits(row.quantity);
    return `<tr>
      <td>${name}</td>
      <td>${escapeAttr(row.unit)}</td>
      <td class="${clinicNeedsStockAlert(row) ? "stock-low" : ""}">${complete}</td>
      <td>${countUnits(row.openBoxes)}</td>
      ${limit}
      <td>${escapeAttr(row.expiryDate || t("noExpiry"))}</td>
      <td>${daysLabel(row.expiryDate)}</td>
      ${price}
      ${remove}
    </tr>`;
  });
  return table(headers, body);
}

function renderStaffAlerts() {
  const box = document.getElementById("staff-alerts");
  if (box) box.innerHTML = "";
  renderAlertCenter();
}

function staffClinicQtyTable(rows) {
  const headers = [t("itemName"), t("unitSize"), t("externalSection"), t("completeBox"), t("openBoxes"), t("expiryDate"), t("daysLeft"), ""];
  const body = rows.map((row) => `<tr>
      <td>${escapeAttr(row.productName)}</td>
      <td>${escapeAttr(row.unit)}</td>
      <td><select data-clinic-section="${escapeAttr(row.id)}">${externalSectionOptions(clinicItemSection(row))}</select></td>
      <td><input data-complete-qty type="number" min="0" step="1" value="${countUnits(row.quantity)}" /></td>
      <td><input data-open-qty type="number" min="0" step="1" value="${countUnits(row.openBoxes)}" /></td>
      <td><input data-clinic-expiry type="date" value="${escapeAttr(row.expiryDate || "")}" /></td>
      <td>${daysLabel(row.expiryDate)}</td>
      <td><button class="btn btn-sm btn-primary" type="button" data-save-clinic-qty="${escapeAttr(row.id)}">${t("saveStock")}</button></td>
    </tr>`);
  return table(headers, body);
}

function dispenseForm(clinicId) {
  if (!isDoctor() || clinicId !== sessionClinic()) return "";
  const rows = clinicAssignedRows(clinicId).filter((row) => clinicItemSection(row) === clinicStockSection && clinicBoxTotal(row) > 0);
  if (!rows.length) return "";
  const options = rows.map((row) => `<option value="${escapeAttr(row.id)}">${escapeAttr(row.productName)} — ${t("completeBox")} ${countUnits(row.quantity)} · ${t("openBoxes")} ${countUnits(row.openBoxes)}</option>`).join("");
  const note = state.dispensesMissing ? `<div class="clinic-alert">${t("warehouseKindNeedSql")}</div>` : "";
  return `${note}<form class="form-grid" data-dispense-form="${escapeAttr(clinicId)}">
    <div><label>${t("itemName")}</label><select name="stockId" required><option value="">${t("selectItem")}</option>${options}</select></div>
    <div><label>${t("quantity")}</label><input name="quantity" type="number" min="1" step="1" value="1" required /></div>
    <div><label>${t("date")}</label><input name="date" type="date" value="${todayISO()}" required /></div>
    <div class="full"><button class="btn btn-primary" type="submit">${t("dispense")}</button></div>
  </form>`;
}

function renderClinicStock() {
  const title = document.getElementById("clinic-stock-title");
  const panel = document.getElementById("clinic-stock-panel");
  if (!panel) return;
  if (isStaff()) {
    if (title) title.textContent = t("myClinicStock");
    const allRows = clinicAssignedRows(sessionClinic());
    const rows = allRows.filter((row) => clinicItemSection(row) === clinicStockSection);
    const list = rows.length
      ? staffClinicQtyTable(rows)
      : `<p class="empty">${allRows.length ? t("noExternalSection") : t("staffNoClinicItems")}</p>`;
    panel.innerHTML = `
      <div class="card">
        <h3>${t("addClinicItem")}</h3>
        ${externalSectionNav(clinicStockSection, "data-clinic-section-tab", Object.fromEntries(EXTERNAL_SECTIONS.map(([id]) => [id, clinicPlaceAlertCount(sessionClinic(), id)])))}
        <p class="empty">${t("staffQtyHint")}</p>
        <form class="form-grid" id="clinic-stock-form">
          <div><label>${t("itemName")}</label>${clinicItemComboHtml()}</div>
          <div><label>${t("unitSize")}</label>${unitSelectHtml()}</div>
          <div><label>${t("externalSection")}</label><select name="section">${externalSectionOptions(clinicStockSection)}</select></div>
          <div><label>${t("completeBox")}</label><input name="completeBoxes" type="number" min="0" step="1" value="0" /></div>
          <div><label>${t("openBoxes")}</label><input name="openBoxes" type="number" min="0" step="1" value="0" /></div>
          <div><label>${t("expiryDate")}</label><input name="expiryDate" type="date" /></div>
          <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
        </form>
      </div>
      <div class="card table-wrap"><h3>${escapeAttr(clinicName(sessionClinic()))}</h3>${dispenseForm(sessionClinic())}${list}</div>`;
    panel.querySelectorAll("[data-clinic-item-combo]").forEach(bindClinicItemCombo);
    renderStaffAlerts();
    return;
  }
  if (title) title.textContent = t("clinicStocks");
  if (!managerClinicId || !CLINICS.some((clinic) => clinic.id === managerClinicId)) {
    managerClinicId = "";
    panel.innerHTML = `<div class="toolbar" style="margin-bottom:12px"><button class="btn btn-navy" type="button" data-print-clinic="all">${t("print")} ${t("clinicStocks")}</button></div>
      <div class="clinic-pick">${CLINICS.map((clinic) => `<button class="module-btn" type="button" data-manager-clinic="${escapeAttr(clinic.id)}">
        <span class="icon" style="background:${clinic.color}">${clinic.letter}</span>
        <span>${escapeAttr(clinicName(clinic.id))}</span>
      </button>`).join("")}</div>`;
    renderStaffAlerts();
    return;
  }
  const assigned = clinicAssignedRows(managerClinicId);
  const section = EXTERNAL_SECTIONS.some(([id]) => id === clinicStockSection) ? clinicStockSection : "general";
  clinicStockSection = section;
  const rows = assigned
    .filter((row) => clinicItemSection(row) === section)
    .slice()
    .sort((a, b) => String(a.productName || "").localeCompare(String(b.productName || ""), state.lang === "ar" ? "ar" : "en"));
  const sectionKey = EXTERNAL_SECTIONS.find(([id]) => id === section)?.[1] || "sectionGeneral";
  panel.innerHTML = `<div class="toolbar" style="margin-bottom:12px">
      <button class="btn btn-ghost" type="button" data-manager-clinic="">${t("back")}</button>
      <button class="btn btn-navy" type="button" data-print-clinic="${escapeAttr(managerClinicId)}">${t("print")}</button>
    </div>
    <h3>${escapeAttr(clinicName(managerClinicId))}</h3>
    ${externalSectionNav(section, "data-clinic-section-tab", Object.fromEntries(EXTERNAL_SECTIONS.map(([id]) => [id, clinicPlaceAlertCount(managerClinicId, id)])))}
    <div class="card table-wrap" id="clinic-section-${section}">
      <h3>${t(sectionKey)} ${alertCountBadge(clinicPlaceAlertCount(managerClinicId, section))}</h3>
      ${rows.length ? clinicTable(rows, true) : `<p class="empty">${t("noExternalSection")}</p>`}
    </div>`;
  renderStaffAlerts();
}

function renderClinicItemList() {
  const panel = document.getElementById("clinic-list-panel");
  if (!panel) return;
  if (!isManager()) {
    panel.innerHTML = "";
    return;
  }
  const clinicOptions = CLINICS.map((clinic) => `<option value="${escapeAttr(clinic.id)}">${escapeAttr(clinicName(clinic.id))}</option>`).join("");
  const lists = CLINICS.map((clinic) => {
    const rows = clinicAssignedRows(clinic.id);
    return `<div class="card table-wrap">
      <h3>${escapeAttr(clinicName(clinic.id))}</h3>
      ${rows.length ? clinicTable(rows, true, true) : `<p class="empty">${t("noData")}</p>`}
    </div>`;
  }).join("");
  panel.innerHTML = `
    <div class="card">
      <h3>${t("assignClinic")}</h3>
      <form class="form-grid" id="clinic-list-form">
        <div><label>${t("itemName")}</label><input name="itemName" required /></div>
        <div><label>${t("unitSize")}</label>${unitSelectHtml()}</div>
        <div><label>${t("piecesPerBox")}</label><input name="piecesPerBox" type="number" min="1" step="1" value="1" required /></div>
        <div><label>${t("clinic")}</label><select name="clinicId" required><option value="">${t("selectClinic")}</option>${clinicOptions}</select></div>
        <div class="full"><button class="btn btn-primary" type="submit">${t("assignClinic")}</button></div>
      </form>
    </div>
    ${lists}`;
}

function printClinicStock(clinicId) {
  if (!isManager()) return;
  const clinics = clinicId && clinicId !== "all" ? CLINICS.filter((clinic) => clinic.id === clinicId) : CLINICS;
  const inner = clinics
    .map((clinic) => {
      const assigned = clinicAssignedRows(clinic.id);
      const body = EXTERNAL_SECTIONS.map(([id, key]) => {
        const rows = assigned.filter((row) => clinicItemSection(row) === id);
        return `<h3>${t(key)}</h3>${rows.length ? clinicTable(rows) : `<p>${t("noExternalSection")}</p>`}`;
      }).join("");
      return `<h2>${escapeAttr(clinicName(clinic.id))}</h2>${body}`;
    })
    .join("");
  printHtml(inner, clinicId && clinicId !== "all" ? clinicName(clinicId) : t("clinicStocks"));
}

async function adjustClinicBoxes(stock, closedDelta, openDelta) {
  if (!stock) return false;
  const previousClosed = countUnits(stock.quantity);
  const previousOpen = countUnits(stock.openBoxes);
  const nextClosed = previousClosed + Math.floor(Number(closedDelta) || 0);
  const nextOpen = previousOpen + Math.floor(Number(openDelta) || 0);
  if (nextClosed < 0 || nextOpen < 0) return false;
  stock.quantity = nextClosed;
  stock.openBoxes = nextOpen;
  const saved = await saveClinicStock(stock);
  if (saved?.error) {
    stock.quantity = previousClosed;
    stock.openBoxes = previousOpen;
    notifyDbError(saved.error);
    return false;
  }
  if (saved?.openSkipped && nextOpen !== previousOpen) {
    stock.quantity = previousClosed;
    stock.openBoxes = previousOpen;
    await saveClinicStock(stock);
    alert(t("openBoxesNeedSql"));
    return false;
  }
  if (saved?.row) {
    Object.assign(stock, saved.row, {
      quantity: nextClosed,
      openBoxes: saved.row.openBoxes === undefined ? nextOpen : saved.row.openBoxes,
      piecesPerBox: saved.row.piecesPerBox === undefined ? stock.piecesPerBox : saved.row.piecesPerBox,
      section: saved.row.section || stock.section,
    });
  }
  return true;
}

async function submitDispense(form) {
  const clinicId = form.dataset.dispenseForm;
  if (!isDoctor() || clinicId !== sessionClinic()) return;
  const data = new FormData(form);
  const stock = (state.clinicStock || []).find((row) => String(row.id) === String(data.get("stockId")) && row.clinicId === clinicId);
  const quantity = Math.floor(Number(data.get("quantity")));
  if (!stock || !Number.isFinite(quantity) || quantity < 1) return;
  const openAvail = countUnits(stock.openBoxes);
  const closedAvail = countUnits(stock.quantity);
  if (quantity > openAvail + closedAvail) {
    alert(t("insufficientStock"));
    return;
  }
  const open = Math.min(quantity, openAvail);
  const closed = quantity - open;
  const catalog = (state.supplyItems || []).find((item) => String(item.id) === String(stock.productId) || itemNameKey(item.itemName) === itemNameKey(stock.productName));
  const reduced = await adjustClinicBoxes(stock, -closed, -open);
  if (!reduced) return;
  const saved = await insertDispense({
    clinicId,
    productId: stock.productId,
    productName: stock.productName,
    quantity,
    unitPrice: listUnitPrice(catalog),
    date: String(data.get("date") || todayISO()),
  });
  if (saved.missing) {
    state.dispensesMissing = true;
    await adjustClinicBoxes(stock, closed, open);
    alert(t("warehouseKindNeedSql"));
    persist();
    return;
  }
  if (saved.error || !saved.row) {
    await adjustClinicBoxes(stock, closed, open);
    notifyDbError(saved.error);
    return;
  }
  saved.row.openBoxes = open;
  if (!Array.isArray(state.dispenses)) state.dispenses = [];
  state.dispenses.unshift(saved.row);
  await recordActivity("dispense", `${clinicName(clinicId)} — ${stock.productName} — ${t("openBoxes")} ${open} — ${t("completeBox")} ${closed}`);
  persist();
  alert(t("dispenseDone"));
}

async function removeDispense(id) {
  if (!isManager()) return;
  const row = (state.dispenses || []).find((item) => String(item.id) === String(id));
  if (!row || !confirm(t("confirmDeleteWithdrawal"))) return;
  const existing = (state.clinicStock || []).find((item) => item.clinicId === row.clinicId && String(item.productId) === String(row.productId));
  const expiry = existing?.expiryDate || "";
  const open = row.openBoxes == null ? 0 : countUnits(row.openBoxes);
  const closed = row.openBoxes == null ? Number(row.quantity) || 0 : Math.max(0, (Number(row.quantity) || 0) - open);
  const restored = existing && row.openBoxes != null
    ? await adjustClinicBoxes(existing, closed, open)
    : await changeClinicStock(row.clinicId, row.productId, expiry, Number(row.quantity) || 0, { productName: row.productName, unit: existing?.unit || "" });
  if (!restored) return;
  const result = await deleteDispense(row.id);
  if (result.error) {
    if (existing && row.openBoxes != null) await adjustClinicBoxes(existing, -closed, -open);
    else await changeClinicStock(row.clinicId, row.productId, expiry, -(Number(row.quantity) || 0), { productName: row.productName, unit: existing?.unit || "" });
    notifyDbError(result.error);
    return;
  }
  state.dispenses = (state.dispenses || []).filter((item) => String(item.id) !== String(id));
  await recordActivity("dispense_delete", `${clinicName(row.clinicId)} — ${row.productName} — ${row.quantity}`);
  persist();
}

function namedLoginUsers() {
  return LOGIN_PLACES.flatMap((place) => place.users.map((user) => ({
    ...user,
    clinicId: place.id === "office" ? "" : place.id,
  })));
}

async function assignNamedAccounts() {
  if (!isAdmin()) return;
  const password = asciiDigits(document.getElementById("admin-pass")?.value || "");
  if (!/^\d{6}$/.test(password)) {
    alert(t("passwordRule"));
    return;
  }
  let actor = state.session?.username || "";
  const listed = await listAppUsers(actor, password);
  if (listed.error) {
    alert(userAdminMessage(listed.error));
    return;
  }
  let users = listed.users || [];
  const created = [];
  const directory = namedLoginUsers();

  async function refreshUsers() {
    const again = await listAppUsers(actor, password);
    if (!again.error) users = again.users || [];
  }

  for (const spec of directory) {
    if (users.some((user) => user.username === spec.username && user.banned !== true)) continue;
    const match = users.find((user) => {
      if (user.banned || user.username === spec.username) return false;
      if (directory.some((item) => item.username === user.username)) return false;
      if (spec.role === "admin") return user.role === "admin";
      if (spec.role === "deputy") return user.role === "deputy";
      return user.role === "staff" && user.clinicId === spec.clinicId && user.staffKind === spec.staffKind;
    });
    if (match) {
      const renamed = await manageAppUser({
        p_actor: actor,
        p_password: password,
        p_action: "rename",
        p_target: match.username,
        p_username: spec.username,
      });
      if (renamed.error || renamed.ok === false) {
        alert(userAdminMessage(renamed.message || renamed.error));
        return;
      }
      if (match.username === actor) {
        actor = spec.username;
        state.session.username = spec.username;
        save(state);
        applyAccess();
      }
      await refreshUsers();
      continue;
    }
    const result = await manageAppUser({
      p_actor: actor,
      p_password: password,
      p_action: "create",
      p_role: spec.role,
      p_clinic_id: spec.clinicId,
      p_staff_kind: spec.staffKind || "",
      p_username: spec.username,
    });
    if (result.error || result.ok === false) {
      if (/staff_limit|admin_limit|deputy_limit|username_taken/.test(result.message || "")) continue;
      alert(userAdminMessage(result.message || result.error));
      return;
    }
    created.push({ username: result.username, password: result.password });
    await recordActivity("user_create", result.username);
    await refreshUsers();
  }

  const notice = `<p>${created.length ? t("passwordOnce") : t("loginNamesReady")}</p>`;
  await refreshUserTable(password, notice);
}

async function createDepartmentAccounts() {
  if (!isAdmin()) return;
  const password = asciiDigits(document.getElementById("admin-pass")?.value || "");
  if (!/^\d{6}$/.test(password)) {
    alert(t("passwordRule"));
    return;
  }
  const lines = [];
  for (const spec of DEPARTMENT_ACCOUNTS) {
    const label = `${clinicName(spec.clinicId)} — ${spec.staffKind === "nurse" ? t("roleNurse") : t("roleDoctor")}`;
    const result = await manageAppUser({
      p_actor: state.session?.username || "",
      p_password: password,
      p_action: "create",
      p_role: "staff",
      p_clinic_id: spec.clinicId,
      p_staff_kind: spec.staffKind,
    });
    if (result?.ok) {
      lines.push(`<p><strong>${escapeAttr(label)}</strong><br>${t("username")}: ${escapeAttr(result.username)}<br>${t("password")}: ${escapeAttr(result.password)}</p>`);
      await recordActivity("user_create", `${result.username} — ${label}`);
    } else if (/staff_limit/.test(result?.message || "")) {
      lines.push(`<p>${escapeAttr(label)}: ${escapeAttr(t("staffLimit"))}</p>`);
    } else {
      lines.push(`<p>${escapeAttr(label)}: ${escapeAttr(userAdminMessage(result?.message || result?.error))}</p>`);
    }
  }
  const box = document.getElementById("user-admin-result");
  if (box) box.innerHTML = `<div class="card"><h3>${t("newAccount")}</h3>${lines.join("")}<p>${t("passwordOnce")}</p></div>`;
}

async function addStaffClinicItem(form) {
  if (!isStaff() || !sessionClinic()) return;
  const data = new FormData(form);
  const clinicId = sessionClinic();
  const productName = String(data.get("itemName") || "").trim();
  let unit = String(data.get("unit") || "").trim();
  const expiryDate = String(data.get("expiryDate") || "");
  if (!productName) return;
  const catalog = [...(state.supplyItems || []), ...(state.externalSupplies || [])].find((item) => clinicItemNameMatch(item.itemName, productName));
  const piecesPerBox = 1;
  const quantity = countUnits(data.get("completeBoxes"));
  const openBoxes = countUnits(data.get("openBoxes"));
  const existing = findStaffClinicItem(clinicId, productName);
  if (existing) {
    if (!unit) unit = existing.unit || catalog?.unit || "";
    const existingSection = clinicItemSection(existing);
    const chosenSection = externalSectionOf({ section: data.get("section") });
    if (existingSection !== chosenSection) {
      alert(t("clinicItemOtherSection").replace("{section}", sectionName(existingSection)));
    }
    const previousQty = Number(existing.quantity) || 0;
    const previousOpen = countUnits(existing.openBoxes);
    const previousExpiry = existing.expiryDate || "";
    existing.quantity = countUnits(existing.quantity) + quantity;
    existing.openBoxes = previousOpen + openBoxes;
    if (!existing.expiryDate && expiryDate) existing.expiryDate = expiryDate;
    const saved = await saveClinicStock(existing);
    if (saved?.error) {
      existing.quantity = previousQty;
      existing.openBoxes = previousOpen;
      existing.expiryDate = previousExpiry;
      notifyDbError(saved.error);
      return;
    }
    if (saved?.row) {
      Object.assign(existing, saved.row, {
        quantity: existing.quantity,
        openBoxes: saved.row.openBoxes === undefined ? existing.openBoxes : saved.row.openBoxes,
        expiryDate: saved.row.expiryDate === undefined ? existing.expiryDate : saved.row.expiryDate,
        section: saved.row.section || existing.section,
      });
    }
    if (saved?.openSkipped) alert(t("openBoxesNeedSql"));
    clinicStockSection = existingSection;
    await recordActivity("clinic_stock_add", `${clinicName(clinicId)} — ${existing.productName} — ${quantity}`);
    form.reset();
    persist();
    return;
  }
  if (!unit) unit = catalog?.unit || "";
  if (!unit) return;
  const productId = catalog?.id || crypto.randomUUID();
  const added = await changeClinicStock(clinicId, productId, expiryDate, quantity, {
    productName,
    unit,
    piecesPerBox,
    minStock: DEFAULT_LOW_STOCK,
  });
  if (!added) return;
  const row = clinicAssignedRows(clinicId).find((item) => String(item.productId) === String(productId) && (item.expiryDate || "") === expiryDate);
  if (row) {
    row.productName = productName;
    row.unit = unit;
    row.piecesPerBox = piecesPerBox;
    row.expiryDate = expiryDate;
    row.openBoxes = openBoxes;
    row.section = externalSectionOf({ section: data.get("section") });
    const saved = await saveClinicStock(row);
    if (saved?.row) Object.assign(row, saved.row, {
      productName,
      unit,
      quantity: row.quantity,
      piecesPerBox,
      openBoxes: saved.row.openBoxes === undefined ? openBoxes : saved.row.openBoxes,
      expiryDate: saved.row.expiryDate === undefined ? expiryDate : saved.row.expiryDate,
      section: saved.row.section || row.section,
    });
    if (saved?.packSkipped) alert(t("packNeedSql"));
    if (saved?.openSkipped) alert(t("openBoxesNeedSql"));
    if (saved?.sectionSkipped && row.section !== "general") alert(t("clinicSectionNeedSql"));
  }
  await recordActivity("clinic_stock_add", `${clinicName(clinicId)} — ${productName} — ${quantity}`);
  form.reset();
  persist();
}

async function assignClinicItem(form) {
  if (!isManager()) return;
  const data = new FormData(form);
  const clinicId = String(data.get("clinicId") || "");
  const productName = String(data.get("itemName") || "").trim();
  const unit = String(data.get("unit") || "").trim();
  const piecesPerBox = packSize(data.get("piecesPerBox"));
  if (!clinicId || !productName || !unit) return;
  const catalog = (state.supplyItems || []).find((item) => itemNameKey(item.itemName) === itemNameKey(productName));
  const existing = clinicAssignedRows(clinicId).find((row) =>
    itemNameKey(row.productName) === itemNameKey(productName) || (catalog && String(row.productId) === String(catalog.id))
  );
  if (existing) {
    alert(t("clinicItemExists"));
    return;
  }
  const productId = catalog?.id || crypto.randomUUID();
  const added = await changeClinicStock(clinicId, productId, "", 0, {
    productName,
    unit,
    piecesPerBox,
    minStock: DEFAULT_LOW_STOCK,
  });
  if (!added) return;
  const row = clinicAssignedRows(clinicId).find((item) => String(item.productId) === String(productId) && !(item.expiryDate || ""));
  if (row) {
    row.productName = productName;
    row.unit = unit;
    row.piecesPerBox = piecesPerBox;
    const saved = await saveClinicStock(row);
    if (saved?.row) Object.assign(row, saved.row, { productName, unit, quantity: row.quantity, piecesPerBox });
    if (saved?.packSkipped) alert(t("packNeedSql"));
  }
  await recordActivity("clinic_stock_add", `${clinicName(clinicId)} — ${productName}`);
  form.reset();
  persist();
}

async function saveStaffClinicQty(id) {
  if (!isStaff() || !sessionClinic()) return;
  const row = clinicAssignedRows(sessionClinic()).find((item) => String(item.id) === String(id));
  const tr = document.querySelector(`[data-save-clinic-qty="${CSS.escape(String(id))}"]`)?.closest("tr");
  if (!row || !tr) return;
  const quantity = countUnits(tr.querySelector("[data-complete-qty]")?.value);
  const openBoxes = countUnits(tr.querySelector("[data-open-qty]")?.value);
  const expiryDate = tr.querySelector("[data-clinic-expiry]")?.value || "";
  const previous = Number(row.quantity) || 0;
  const previousOpen = countUnits(row.openBoxes);
  const previousExpiry = row.expiryDate || "";
  const previousSection = row.section;
  const section = externalSectionOf({ section: tr.querySelector("[data-clinic-section]")?.value });
  row.quantity = quantity;
  row.openBoxes = openBoxes;
  row.expiryDate = expiryDate;
  row.section = section;
  const saved = await saveClinicStock(row);
  if (saved?.error) {
    row.quantity = previous;
    row.openBoxes = previousOpen;
    row.expiryDate = previousExpiry;
    row.section = previousSection;
    notifyDbError(saved.error);
    return;
  }
  if (saved?.row) Object.assign(row, saved.row, {
    quantity,
    openBoxes: saved.row.openBoxes === undefined ? openBoxes : saved.row.openBoxes,
    expiryDate: saved.row.expiryDate === undefined ? expiryDate : saved.row.expiryDate,
    piecesPerBox: saved.row.piecesPerBox === undefined ? row.piecesPerBox : saved.row.piecesPerBox,
    section: saved.row.section || section,
  });
  if (saved?.sectionSkipped) row.section = previousSection;
  if (saved?.openSkipped) alert(t("openBoxesNeedSql"));
  await recordActivity("clinic_stock_add", `${clinicName(sessionClinic())} — ${row.productName} — ${quantity} — ${row.expiryDate || t("noExpiry")}`);
  persist();
}

async function renameClinicItem(id, productName) {
  if (!isManager()) return;
  const row = (state.clinicStock || []).find((item) => String(item.id) === String(id));
  const next = String(productName || "").trim();
  if (!row || !next) return;
  if (itemNameKey(next) === itemNameKey(row.productName)) {
    persist();
    return;
  }
  const duplicate = clinicAssignedRows(row.clinicId).some(
    (item) => String(item.id) !== String(row.id) && itemNameKey(item.productName) === itemNameKey(next)
  );
  if (duplicate) {
    alert(t("clinicItemExists"));
    return;
  }
  const previous = row.productName;
  row.productName = next;
  const saved = await saveClinicStock(row);
  if (saved?.error || !saved?.row) {
    row.productName = previous;
    notifyDbError(saved?.error);
    persist();
    return;
  }
  Object.assign(row, saved.row, {
    productName: next,
    quantity: row.quantity,
    openBoxes: saved.row.openBoxes === undefined ? row.openBoxes : saved.row.openBoxes,
    expiryDate: saved.row.expiryDate === undefined ? row.expiryDate : saved.row.expiryDate,
    section: saved.row.section || row.section,
    piecesPerBox: saved.row.piecesPerBox === undefined ? row.piecesPerBox : saved.row.piecesPerBox,
  });
  await recordActivity("clinic_stock_rename", `${clinicName(row.clinicId)} — ${previous} — ${next}`);
  persist();
}

async function removeClinicStock(id) {
  if (!isManager()) return;
  const row = (state.clinicStock || []).find((item) => String(item.id) === String(id));
  if (!row || !confirm(t("confirmDeleteItem"))) return;
  const result = await deleteClinicStock(row.id);
  if (result.error) {
    notifyDbError(result.error);
    return;
  }
  state.clinicStock = (state.clinicStock || []).filter((item) => String(item.id) !== String(id));
  await recordActivity("clinic_stock_delete", `${clinicName(row.clinicId)} — ${row.productName}`);
  persist();
}

function clinicChoiceLabel(row) {
  const catalog = (state.supplyItems || []).find(
    (item) => String(item.id) === String(row.productId) || itemNameKey(item.itemName) === itemNameKey(row.productName)
  );
  return itemChoiceLabel({ itemName: row.productName, type: catalog?.type || "" });
}

function externalSectionOf(item) {
  const id = String(item?.section || "");
  return EXTERNAL_SECTIONS.some(([key]) => key === id) ? id : "general";
}

function clinicItemSection(row) {
  const saved = String(row?.section || "");
  if (saved && EXTERNAL_SECTIONS.some(([key]) => key === saved)) return saved;
  const name = normalizeSearchText(row?.productName);
  const linked = (state.externalSupplies || []).find(
    (item) =>
      (row?.productId && String(item.id) === String(row.productId)) ||
      (name && normalizeSearchText(item.itemName) === name)
  );
  return linked ? externalSectionOf(linked) : "general";
}

function externalSectionOptions(selected) {
  const current = externalSectionOf({ section: selected });
  return EXTERNAL_SECTIONS.map(([id, key]) => `<option value="${id}" ${id === current ? "selected" : ""}>${escapeAttr(t(key))}</option>`).join("");
}

function externalSectionNav(active, attr, counts) {
  return `<div class="subnav">${EXTERNAL_SECTIONS.map(([id, key]) => {
    const count = Number(counts?.[id]) || 0;
    const badge = counts ? `<span class="tab-count">${count}</span>` : "";
    return `<button class="subnav-btn ${active === id ? "active" : ""}" type="button" ${attr}="${id}">${t(key)}${badge}</button>`;
  }).join("")}</div>`;
}

function requestSectionLabel(row) {
  if (!row) return "";
  if (row.kind === "cleaning") return t("cleaningWarehouse");
  if (row.kind === "external") {
    const item = (state.externalSupplies || []).find(
      (entry) => String(entry.id) === String(row.productId) || itemNameKey(entry.itemName) === itemNameKey(row.productName)
    );
    return sectionName(externalSectionOf(item));
  }
  if (row.kind === "dispose" || row.kind === "return") {
    const stock = (state.clinicStock || []).find(
      (entry) =>
        entry.clinicId === row.clinicId &&
        (String(entry.productId) === String(row.productId) || itemNameKey(entry.productName) === itemNameKey(row.productName))
    );
    return sectionName(clinicItemSection(stock || { productId: row.productId, productName: row.productName }));
  }
  const linked = (state.externalSupplies || []).find((entry) => itemNameKey(entry.itemName) === itemNameKey(row.productName));
  if (linked) return sectionName(externalSectionOf(linked));
  const product = (state.supplyItems || []).find(
    (entry) => String(entry.id) === String(row.productId) || itemNameKey(entry.itemName) === itemNameKey(row.productName)
  );
  return product ? warehouseName(itemWarehouse(product)) : t("internalRequests");
}

function pendingSectionCounts(clinicId) {
  const counts = {};
  (state.requests || []).forEach((row) => {
    if (row.status !== "pending" || row.kind !== "external") return;
    if (clinicId && row.clinicId !== clinicId) return;
    const item = (state.externalSupplies || []).find(
      (entry) => String(entry.id) === String(row.productId) || itemNameKey(entry.itemName) === itemNameKey(row.productName)
    );
    const section = externalSectionOf(item);
    counts[section] = (counts[section] || 0) + 1;
  });
  return counts;
}

function pendingSectionSummary(clinicId) {
  const counts = new Map();
  (state.requests || []).forEach((row) => {
    if (row.status !== "pending" || row.clinicId !== clinicId) return;
    const label = `${requestKindLabel(row.kind)} — ${requestSectionLabel(row)}`;
    counts.set(label, (counts.get(label) || 0) + 1);
  });
  return [...counts.entries()].map(([label, count]) => `${label} ${count}`).join(" · ");
}

function requestChoices(kind) {
  if (kind === "return") {
    return clinicRows(sessionClinic()).map((row) => ({
      value: row.id,
      label: clinicChoiceLabel(row),
      max: Number(row.quantity) || 1,
    }));
  }
  if (kind === "dispose") {
    return clinicRows(sessionClinic())
      .filter((row) => {
        const days = daysUntil(row.expiryDate);
        return days != null && days < 0;
      })
      .map((row) => ({
        value: row.id,
        label: clinicChoiceLabel(row),
        max: Number(row.quantity) || 1,
      }));
  }
  if (kind === "external") {
    return (state.externalSupplies || []).map((item) => ({
      value: item.id,
      label: itemChoiceLabel(item),
      max: "",
      section: externalSectionOf(item),
    }));
  }
  if (kind === "cleaning") {
    return (state.cleaningItems || [])
      .filter((item) => Number(item.stock) > 0)
      .map((item) => ({ value: item.id, label: itemChoiceLabel(item), max: "" }));
  }
  const allowed = new Set(clinicWarehouses(sessionClinic()));
  return state.supplyItems
    .filter(isDental)
    .filter((item) => !sessionClinic() || allowed.has(itemWarehouse(item)))
    .filter((item) => {
      if (kind !== "internal") return true;
      const stock = trackedStock(item);
      return stock == null || stock > 0;
    })
    .map((item) => ({ value: item.id, label: itemChoiceLabel(item), max: "" }));
}

function requestActions(row) {
  if (!isManager()) return "";
  const id = escapeAttr(row.id);
  const review = row.status !== "pending"
    ? ""
    : row.kind === "dispose"
      ? `<button class="btn btn-sm btn-primary" type="button" data-accept-request="${id}">${t("accept")}</button>
       <button class="btn btn-sm btn-navy" type="button" data-edit-request="${id}">${t("editRequest")}</button>`
      : `<button class="btn btn-sm btn-primary" type="button" data-accept-request="${id}">${t("accept")}</button>
       <button class="btn btn-sm btn-danger" type="button" data-reject-request="${id}">${t("reject")}</button>
       <button class="btn btn-sm btn-navy" type="button" data-edit-request="${id}">${t("editRequest")}</button>`;
  return `<div class="request-actions">${review}
    <button class="btn btn-sm" type="button" data-print-request="${id}">${t("print")}</button>
    <button class="btn btn-sm btn-navy" type="button" data-save-request="${id}">${t("saveRequest")}</button>
  </div>`;
}

function requestDay(row) {
  return activityStamp(row?.createdAt).day || String(row?.createdAt || "").slice(0, 10);
}

function requestOnPage(row) {
  return requestDay(row).startsWith(localMonthKey()) || row.status === "pending";
}

function requestMatchesTab(row) {
  if (row.kind !== requestTab) return false;
  if (requestTab !== "external") return true;
  const item = (state.externalSupplies || []).find(
    (entry) => String(entry.id) === String(row.productId) || itemNameKey(entry.itemName) === itemNameKey(row.productName)
  );
  return externalSectionOf(item) === externalSection;
}

function requestTableRows(list) {
  const headers = isManager()
    ? [t("clinic"), t("externalSection"), t("itemName"), t("quantity"), t("requestDate"), t("requestNote"), t("requestStatus"), ""]
    : [t("externalSection"), t("itemName"), t("quantity"), t("requestDate"), t("requestStatus")];
  const rows = list.map((row) => {
    const status = `${requestStatusLabel(row.status)}${row.saved ? ` · ${t("savedMark")}` : ""}`;
    if (!isManager()) {
      return `<tr>
        <td>${escapeAttr(requestSectionLabel(row))}</td>
        <td>${escapeAttr(row.productName)}</td>
        <td>${Number(row.quantity) || 0}</td>
        <td>${escapeAttr(requestDay(row) || "")}</td>
        <td>${escapeAttr(status)}</td>
      </tr>`;
    }
    return `<tr>
      <td>${escapeAttr(clinicName(row.clinicId))}</td>
      <td>${escapeAttr(requestSectionLabel(row))}</td>
      <td>${escapeAttr(row.productName)}</td>
      <td>${Number(row.quantity) || 0}</td>
      <td>${escapeAttr(requestDay(row) || "")}</td>
      <td>${escapeAttr(row.note || "")}</td>
      <td>${escapeAttr(status)}</td>
      <td>${requestActions(row)}</td>
    </tr>`;
  });
  return { headers, rows };
}

function printClinicRequests(clinicId) {
  if (!isManager()) return;
  const list = (state.requests || []).filter((row) => row.clinicId === clinicId && requestOnPage(row));
  const rows = list.map((row) => `<tr>
    <td>${escapeAttr(requestKindLabel(row.kind))}</td>
    <td>${escapeAttr(requestSectionLabel(row))}</td>
    <td>${escapeAttr(row.productName)}</td>
    <td>${Number(row.quantity) || 0}</td>
    <td>${escapeAttr(requestDay(row))}</td>
    <td>${escapeAttr(row.note || "")}</td>
    <td>${escapeAttr(requestStatusLabel(row.status))}</td>
  </tr>`);
  printHtml(
    table([t("requestKind"), t("externalSection"), t("itemName"), t("quantity"), t("requestDate"), t("requestNote"), t("requestStatus")], rows),
    `${t("requests")} — ${clinicName(clinicId)}`
  );
}

function renderRequests() {
  const tabs = document.getElementById("request-tabs");
  const panel = document.getElementById("request-panel");
  const pill = document.getElementById("request-count");
  if (pill) {
    const pendingCount = (state.requests || []).filter((row) => row.status === "pending").length;
    pill.hidden = !isManager() || !pendingCount;
    pill.textContent = String(pendingCount);
  }
  const sectionPill = document.getElementById("request-sections");
  if (sectionPill) {
    const labels = [];
    (state.requests || []).forEach((row) => {
      if (row.status !== "pending") return;
      const label = requestSectionLabel(row);
      if (label && !labels.includes(label)) labels.push(label);
    });
    sectionPill.hidden = !isManager() || !labels.length;
    sectionPill.textContent = labels.join(" · ");
  }
  if (!tabs || !panel) return;
  tabs.innerHTML = [
    ["external", "externalRequests"],
    ["internal", "internalRequests"],
    ["cleaning", "cleaningRequests"],
    ["dispose", "disposeRequest"],
    ["return", "returnRequest"],
  ]
    .map(([kind, key]) => {
      const pending = isManager()
        ? (state.requests || []).filter((row) => row.kind === kind && row.status === "pending" && (!requestClinicId || row.clinicId === requestClinicId)).length
        : 0;
      return `<button class="subnav-btn ${requestTab === kind ? "active" : ""}" type="button" data-request-tab="${kind}">${t(key)}${pending ? `<span class="tab-count">${pending}</span>` : ""}</button>`;
    })
    .join("");
  const choices = isStaff() ? requestChoices(requestTab) : [];
  const visibleChoices = requestTab === "external" ? choices.filter((choice) => choice.section === externalSection) : choices;
  const emptyText = requestTab === "external"
    ? t("noExternalSection")
    : requestTab === "cleaning"
      ? t("noCleaningProducts")
      : t("noRequestProducts");
  const externalLink = requestTab === "external" && isManager()
    ? `<p><button class="btn btn-navy" type="button" data-open-page="external">${t("externalSupplies")}</button></p>`
    : "";
  const sectionNav = requestTab === "external"
    ? externalSectionNav(externalSection, "data-external-section", isManager() ? pendingSectionCounts(requestClinicId) : null)
    : "";
  const noteLabel = requestTab === "dispose" ? t("disposeNote") : t("requestNote");
  const noteRequired = requestTab === "dispose" ? "required" : "";
  const form = isStaff()
    ? `<div class="card"><h3>${t("sendRequest")}</h3>
        ${sectionNav}
        ${visibleChoices.length ? `<form class="form-grid" data-request-form>
          <div><label>${t("itemName")}</label><select name="itemId" required><option value="">${t("selectItem")}</option>${visibleChoices.map((choice) => `<option value="${escapeAttr(choice.value)}">${escapeAttr(choice.label)}</option>`).join("")}</select></div>
          <div><label>${t("quantity")}</label><input name="quantity" type="number" min="1" step="1" required /></div>
          <div class="full"><label>${noteLabel}</label><input name="note" ${noteRequired} /></div>
          <div class="full"><button class="btn btn-primary" type="submit">${t("sendRequest")}</button></div>
        </form>` : `<p class="empty">${emptyText}</p>`}
      </div>`
    : requestTab === "external" && isManager()
      ? sectionNav
      : "";
  if (isManager() && (!requestClinicId || !CLINICS.some((clinic) => clinic.id === requestClinicId))) {
    requestClinicId = "";
    const icons = CLINICS.map((clinic) => {
      const pending = (state.requests || []).filter((row) => row.clinicId === clinic.id && row.status === "pending").length;
      const sections = pendingSectionSummary(clinic.id);
      return `<button class="module-btn" type="button" data-request-clinic="${escapeAttr(clinic.id)}">
        <span class="icon" style="background:${clinic.color}">${clinic.letter}</span>
        <span>${escapeAttr(clinicName(clinic.id))}</span>
        ${sections ? `<span class="pending-sections">${escapeAttr(sections)}</span>` : ""}
        ${pending ? `<span class="module-count">${pending}</span>` : ""}
      </button>`;
    }).join("");
    panel.innerHTML = `${externalLink}${form}<p class="empty">${t("currentMonthRequests")}</p><div class="clinic-pick">${icons}</div>`;
    return;
  }
  const list = (state.requests || []).filter((row) => {
    if (!requestOnPage(row) || !requestMatchesTab(row)) return false;
    if (isStaff() && row.clinicId !== sessionClinic()) return false;
    if (isManager() && row.clinicId !== requestClinicId) return false;
    return true;
  });
  const pendingNotice = isManager() && list.some((row) => row.status === "pending") && requestTab === "return"
    ? `<div class="clinic-alert">${t("returnPendingAlert")}</div>`
    : isManager() && list.some((row) => row.status === "pending") && requestTab === "dispose"
      ? `<div class="clinic-alert">${t("disposePendingAlert")}</div>`
      : "";
  const { headers, rows } = requestTableRows(list);
  const clinicBar = isManager()
    ? `<div class="toolbar" style="margin-bottom:12px">
        <button class="btn btn-ghost" type="button" data-request-clinic="">${t("back")}</button>
        <button class="btn btn-navy" type="button" data-print-clinic-requests="${escapeAttr(requestClinicId)}">${t("printClinicRequests")}</button>
      </div>`
    : "";
  const heading = isManager() ? `${requestKindLabel(requestTab)} — ${clinicName(requestClinicId)}` : requestKindLabel(requestTab);
  panel.innerHTML = `${externalLink}${pendingNotice}${form}${clinicBar}<div class="card table-wrap"><h3>${escapeAttr(heading)}</h3><p class="empty">${t("currentMonthRequests")}</p>${table(headers, rows)}</div>`;
}

async function persistRequest(req) {
  const saved = await saveSupplyRequest(req);
  if (saved.error) {
    notifyDbError(saved.error);
    return false;
  }
  if (saved.row) Object.assign(req, saved.row);
  persist();
  return true;
}

function withdrawnBoxes(quantity, perBox) {
  const pack = packSize(perBox);
  const pieces = Math.floor(Number(quantity) || 0);
  if (pieces < 1) return 0;
  if (pack > 1 && pieces % pack === 0) return pieces / pack;
  return pieces;
}

function findClinicStockTarget(clinicId, productId, productName) {
  const rows = (state.clinicStock || []).filter((row) => row.clinicId === clinicId);
  const name = normalizeSearchText(productName);
  const sameName = rows.filter((row) => name && normalizeSearchText(row.productName) === name);
  const sameId = rows.filter((row) => productId && String(row.productId) === String(productId));
  const pool = sameName.length ? sameName : sameId;
  if (!pool.length) return null;
  return pool.slice().sort((a, b) => {
    const aEmpty = a.expiryDate ? 1 : 0;
    const bEmpty = b.expiryDate ? 1 : 0;
    if (aEmpty !== bEmpty) return aEmpty - bEmpty;
    return String(a.id).localeCompare(String(b.id));
  })[0];
}

async function changeClinicStock(clinicId, productId, expiryDate, delta, meta) {
  if (!Array.isArray(state.clinicStock)) state.clinicStock = [];
  const expiry = expiryDate || "";
  let row = meta?.stockId
    ? state.clinicStock.find((item) => item.clinicId === clinicId && String(item.id) === String(meta.stockId))
    : null;
  if (!row) {
    row = state.clinicStock.find(
      (item) => item.clinicId === clinicId && String(item.productId) === String(productId) && (item.expiryDate || "") === expiry
    );
  }
  if (!row) {
    if (delta < 0) return false;
    row = {
      id: crypto.randomUUID(),
      clinicId,
      productId: String(productId || ""),
      productName: meta?.productName || "",
      unit: meta?.unit || "",
      quantity: 0,
      expiryDate: expiry,
      minStock: meta?.minStock != null && meta.minStock !== "" ? alertThreshold(meta.minStock) : undefined,
    };
    state.clinicStock.push(row);
  }
  if (meta?.piecesPerBox != null && meta.piecesPerBox !== "") row.piecesPerBox = packSize(meta.piecesPerBox);
  else if (!row.piecesPerBox) {
    const linkedPack = (state.supplyItems || []).find(
      (item) => isDental(item) && (String(item.id) === String(productId) || String(item.sourceId) === String(productId))
    );
    if (linkedPack?.piecesPerBox) row.piecesPerBox = packSize(linkedPack.piecesPerBox);
  }
  if (meta?.minStock != null && meta.minStock !== "") row.minStock = alertThreshold(meta.minStock);
  else if (row.minStock == null || row.minStock === "") row.minStock = DEFAULT_LOW_STOCK;
  const previous = Number(row.quantity) || 0;
  const next = previous + delta;
  if (next < 0) return false;
  row.quantity = next;
  const saved = await saveClinicStock(row);
  if (saved.error) {
    row.quantity = previous;
    notifyDbError(saved.error);
    return false;
  }
  if (saved.row) {
    const minStock = saved.row.minStock === undefined ? row.minStock : saved.row.minStock;
    const piecesPerBox = saved.row.piecesPerBox === undefined ? row.piecesPerBox : saved.row.piecesPerBox;
    const openBoxes = saved.row.openBoxes === undefined ? row.openBoxes : saved.row.openBoxes;
    const section = saved.row.section || row.section;
    Object.assign(row, saved.row, { quantity: next, minStock, piecesPerBox, openBoxes, section });
  }
  return true;
}

async function submitRequest(form) {
  if (!isStaff() || !sessionClinic()) return;
  const data = new FormData(form);
  const qty = Number(data.get("quantity"));
  if (!qty || qty < 1) return;
  const itemId = data.get("itemId");
  let productId = "";
  let productName = "";
  let expiryDate = "";
  if (requestTab === "dispose" || requestTab === "return") {
    const stock = (state.clinicStock || []).find((row) => row.id === itemId && row.clinicId === sessionClinic());
    if (!stock || qty > Number(stock.quantity)) {
      alert(t("insufficientStock"));
      return;
    }
    productId = stock.productId;
    productName = stock.productName;
    expiryDate = stock.expiryDate || "";
  } else if (requestTab === "external") {
    const product = (state.externalSupplies || []).find((item) => String(item.id) === String(itemId));
    if (!product) return;
    productId = product.id;
    productName = product.itemName;
  } else if (requestTab === "cleaning") {
    const product = (state.cleaningItems || []).find((item) => String(item.id) === String(itemId));
    if (!product) return;
    productId = product.id;
    productName = product.itemName;
  } else {
    const product = state.supplyItems.find((item) => String(item.id) === String(itemId));
    if (!product) return;
    productId = product.id;
    productName = product.itemName;
    expiryDate = product.expiryDate || "";
  }
  const note = String(data.get("note") || "").trim();
  if (requestTab === "dispose" && !note) {
    alert(t("disposeNoteRequired"));
    return;
  }
  const row = {
    id: crypto.randomUUID(),
    kind: requestTab,
    clinicId: sessionClinic(),
    productId,
    productName,
    quantity: qty,
    expiryDate,
    note,
    status: "pending",
    createdBy: state.session?.username || "",
    createdAt: new Date().toISOString(),
    reviewedBy: "",
    reviewedAt: "",
    applied: false,
    saved: false,
  };
  const saved = await saveSupplyRequest(row);
  if (saved.error) {
    if (row.kind === "cleaning" && /check constraint|23514/i.test(saved.error)) alert(t("cleaningRequestNeedSql"));
    else notifyDbError(saved.error);
    return;
  }
  state.requests.unshift(saved.row || row);
  await recordActivity("request_send", `${requestKindLabel(row.kind)} — ${row.productName} — ${row.quantity}`);
  persist();
  alert(t("requestSent"));
}

async function recordInternalWithdrawal(req) {
  const product = (state.supplyItems || []).find(
    (item) => String(item.id) === String(req.productId) || itemNameKey(item.itemName) === itemNameKey(req.productName)
  );
  if (!product) {
    alert(t("itemNotInWarehouse"));
    return false;
  }
  if (isDental(product)) {
    const days = daysUntil(product.expiryDate);
    if (days != null && days < 0) {
      alert(t("itemNotInWarehouse"));
      return false;
    }
  }
  const boxes = countUnits(req.quantity);
  const pieces = pieceCount(boxes, product.piecesPerBox);
  if (boxes < 1 || pieces < 1) return false;
  if (isDental(product)) {
    const available = trackedStock(product);
    if (available == null) {
      alert(t("stockRequired"));
      return false;
    }
    if (available < pieces) {
      alert(t("insufficientStock"));
      return false;
    }
  }
  const row = {
    clinicId: req.clinicId,
    productId: product.id,
    productName: product.itemName || req.productName,
    date: todayISO(),
    quantity: pieces,
    requester: req.createdBy || clinicName(req.clinicId),
    unitPrice: listUnitPrice(product),
  };
  let result = await insertWithdrawalLog({
    ...row,
    affectsStock: isDental(product),
  });
  if (result.missing) {
    if (isDental(product)) {
      const stockResult = await adjustDentalStock(product, -pieces);
      if (!stockResult.ok) {
        alert(stockResult.error);
        return false;
      }
    }
    result = await insertWithdrawal(row);
    if (result.error) {
      if (isDental(product)) await adjustDentalStock(product, pieces);
      notifyDbError(result.error);
      return false;
    }
  } else if (result.error) {
    const friendly = stockErrorMessage(result.error);
    if (friendly) alert(friendly);
    else notifyDbError(result.error);
    return false;
  } else if (isDental(product)) {
    product.stock = stockAfterMovement(trackedStock(product), result.stock, -pieces);
    releaseWarehouseQtyDraft(product.id);
  }
  const target = findClinicStockTarget(row.clinicId, row.productId, row.productName);
  const addedToClinic = await changeClinicStock(
    row.clinicId,
    target ? target.productId : row.productId,
    target ? target.expiryDate || "" : product.expiryDate || "",
    boxes,
    {
      stockId: target?.id,
      productName: target?.productName || row.productName,
      unit: target?.unit || product.unit || "",
      piecesPerBox: target ? undefined : product.piecesPerBox,
    }
  );
  if (!addedToClinic) {
    await deleteWithdrawal(result.row.id, row.clinicId);
    if (isDental(product)) {
      const before = trackedStock(product);
      const fresh = await fetchDentalStock(product.id);
      product.stock = stockAfterMovement(before, fresh.found ? fresh.stock : null, pieces);
      releaseWarehouseQtyDraft(product.id);
    }
    return false;
  }
  if (!Array.isArray(state.withdrawals)) state.withdrawals = [];
  state.withdrawals.unshift(result.row);
  await archiveWithdrawal(result.row);
  await recordActivity("withdrawal_add", `${clinicName(row.clinicId)} — ${row.productName} — ${row.quantity}`);
  return result.row;
}

async function acceptRequest(id) {
  const req = (state.requests || []).find((row) => row.id === id);
  if (!req || !isManager() || req.status !== "pending" || req.applied) return;
  if (!confirm(t("confirmAccept"))) return;
  const qty = Number(req.quantity) || 0;
  const externalItem = (state.externalSupplies || []).find((item) => String(item.id) === String(req.productId));
  const product = state.supplyItems.find((item) => String(item.id) === String(req.productId));
  const meta = { productName: req.productName, unit: (req.kind === "external" ? externalItem?.unit : product?.unit) || "" };
  let recordedWithdrawal = null;
  if (req.kind === "internal") {
    recordedWithdrawal = await recordInternalWithdrawal(req);
    if (!recordedWithdrawal) return;
  }
  if (req.kind === "return") {
    if (product) {
      const moved = await adjustDentalStock(product, qty);
      if (!moved.ok) {
        alert(moved.error || t("stockRequired"));
        return;
      }
    }
    const reduced = await changeClinicStock(req.clinicId, req.productId, req.expiryDate || "", -qty, meta);
    if (!reduced) {
      if (product) await adjustDentalStock(product, -qty);
      alert(t("insufficientStock"));
      return;
    }
  } else if (req.kind === "dispose") {
    const reduced = await changeClinicStock(req.clinicId, req.productId, req.expiryDate || "", -qty, meta);
    if (!reduced) {
      alert(t("insufficientStock"));
      return;
    }
    const saved = await insertDisposal({
      productId: req.productId,
      productName: req.productName,
      unit: product?.unit || "",
      type: product?.type || "",
      supplierName: product ? supplierById(product.supplierId)?.name || "" : "",
      quantity: qty,
      unitPrice: product ? itemPrice(product) : 0,
      reason: "expired",
      expiryDate: req.expiryDate || "",
      disposedAt: todayISO(),
    });
    if (saved.error || !saved.row) {
      await changeClinicStock(req.clinicId, req.productId, req.expiryDate || "", qty, meta);
      notifyDbError(saved.error);
      return;
    }
    if (!Array.isArray(state.disposals)) state.disposals = [];
    state.disposals.unshift(saved.row);
  }
  req.status = "accepted";
  req.applied = true;
  req.reviewedBy = state.session?.username || "";
  req.reviewedAt = new Date().toISOString();
  await recordActivity("request_accept", `${requestKindLabel(req.kind)} — ${req.productName} — ${req.quantity}`);
  const saved = await persistRequest(req);
  if (!saved && recordedWithdrawal) {
    await deleteWithdrawal(recordedWithdrawal.id, req.clinicId);
    state.withdrawals = (state.withdrawals || []).filter((row) => String(row.id) !== String(recordedWithdrawal.id));
    const withdrawn = (state.supplyItems || []).find(
      (item) => String(item.id) === String(recordedWithdrawal.productId) || itemNameKey(item.itemName) === itemNameKey(req.productName)
    );
    if (withdrawn && isDental(withdrawn)) {
      const pieces = Number(recordedWithdrawal.quantity) || pieceCount(countUnits(req.quantity), withdrawn.piecesPerBox);
      const before = trackedStock(withdrawn);
      const fresh = await fetchDentalStock(withdrawn.id);
      withdrawn.stock = stockAfterMovement(before, fresh.found ? fresh.stock : null, pieces);
      releaseWarehouseQtyDraft(withdrawn.id);
    }
    const target = findClinicStockTarget(req.clinicId, recordedWithdrawal.productId, recordedWithdrawal.productName || req.productName);
    if (target) await changeClinicStock(req.clinicId, target.productId, target.expiryDate || "", -countUnits(req.quantity), { stockId: target.id, productName: target.productName });
    req.status = "pending";
    req.applied = false;
    persist();
    return;
  }
  if (recordedWithdrawal) {
    renderWithdrawals();
    renderClinicStock();
    renderWarehouse();
  }
}

async function rejectRequest(id) {
  const req = (state.requests || []).find((row) => row.id === id);
  if (!req || !isManager() || req.status !== "pending") return;
  if (!confirm(t("confirmReject"))) return;
  req.status = "rejected";
  req.reviewedBy = state.session?.username || "";
  req.reviewedAt = new Date().toISOString();
  await recordActivity("request_reject", `${requestKindLabel(req.kind)} — ${req.productName} — ${req.quantity}`);
  await persistRequest(req);
}

function printRequest(id) {
  const req = (state.requests || []).find((row) => row.id === id);
  if (!req) return;
  printHtml(
    `<table>
      <tr><th>${t("requestKind")}</th><td>${requestKindLabel(req.kind)}</td></tr>
      <tr><th>${t("clinic")}</th><td>${escapeAttr(clinicName(req.clinicId))}</td></tr>
      <tr><th>${t("itemName")}</th><td>${escapeAttr(req.productName)}</td></tr>
      <tr><th>${t("quantity")}</th><td>${Number(req.quantity) || 0}</td></tr>
      <tr><th>${t("requestDate")}</th><td>${escapeAttr(requestDay(req))}</td></tr>
      <tr><th>${t("requestNote")}</th><td>${escapeAttr(req.note || "")}</td></tr>
      <tr><th>${t("requestStatus")}</th><td>${requestStatusLabel(req.status)}</td></tr>
    </table>`,
    t("requests")
  );
}

function openEditRequest(id) {
  const req = (state.requests || []).find((row) => String(row.id) === String(id));
  if (!req || !isManager() || req.status !== "pending") return;
  openModal(`
    <h3>${t("editRequest")}</h3>
    <form class="form-grid" id="request-edit-form">
      <input type="hidden" name="id" value="${escapeAttr(req.id)}" />
      <div><label>${t("itemName")}</label><input value="${escapeAttr(req.productName)}" disabled /></div>
      <div><label>${t("quantity")}</label><input name="quantity" type="number" min="1" step="1" value="${Number(req.quantity) || 1}" required /></div>
      <div class="full"><label>${t("requestNote")}</label><input name="note" value="${escapeAttr(req.note || "")}" /></div>
      <div class="full"><button class="btn btn-primary" id="request-edit-save" type="button">${t("saveRequest")}</button></div>
    </form>
  `);
  document.getElementById("request-edit-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
  });
  document.getElementById("request-edit-save")?.addEventListener("click", () => saveEditedRequest());
}

async function saveEditedRequest() {
  const form = document.getElementById("request-edit-form");
  if (!form || !isManager()) return;
  const data = new FormData(form);
  const req = (state.requests || []).find((row) => String(row.id) === String(data.get("id")));
  const quantity = Math.floor(Number(data.get("quantity")));
  if (!req || req.status !== "pending" || !Number.isFinite(quantity) || quantity < 1) return;
  const previous = { quantity: req.quantity, note: req.note, saved: req.saved };
  req.quantity = quantity;
  req.note = String(data.get("note") || "").trim();
  req.saved = true;
  const ok = await persistRequest(req);
  if (!ok) {
    req.quantity = previous.quantity;
    req.note = previous.note;
    req.saved = previous.saved;
    return;
  }
  await recordActivity("request_edit", `${requestKindLabel(req.kind)} — ${req.productName} — ${req.quantity}`);
  closeModal();
  renderRequests();
}

function userAdminMessage(code) {
  const text = String(code || "");
  if (/admin_limit/.test(text)) return t("adminLimit");
  if (/deputy_limit/.test(text)) return t("deputyLimit");
  if (/staff_limit/.test(text)) return t("staffLimit");
  if (/username_taken/.test(text)) return t("usernameTaken");
  if (/invalid_password/.test(text)) return t("passwordRule");
  if (/invalid_action/.test(text)) return t("loginFixSql");
  if (/admin_required/.test(text)) return t("loginError");
  if (/schema cache|Could not find the function/i.test(text)) return t("packNeedSql");
  if (/list_app_users|manage_app_user/i.test(text)) return t("usersNeedSql");
  return text;
}

function renderUserTable(users, notice = "") {
  const box = document.getElementById("user-admin-result");
  if (!box) return;
  const rows = (users || []).map((user) => {
    const role = user.role === "deputy" ? t("roleDeputy") : user.role === "staff" ? (user.staffKind === "nurse" ? t("roleNurse") : t("roleDoctor")) : t("roleAdmin");
    const clinic = user.clinicId ? clinicName(user.clinicId) : "";
    const banLabel = user.banned ? t("unbanUser") : t("banUser");
    const action = user.banned ? "unban" : "ban";
    const savedPassword = asciiDigits(user.password || "");
    return `<tr>
      <td><input class="user-name-input" data-user-name value="${escapeAttr(user.username)}"></td>
      <td><input class="user-pass-input" data-user-pass value="${escapeAttr(savedPassword)}" inputmode="numeric" maxlength="6" placeholder="${escapeAttr(t("passwordMissing"))}"></td>
      <td>${escapeAttr(role)}</td>
      <td>${escapeAttr(clinic)}</td>
      <td>${user.banned ? t("accountBanned") : t("accepted")}</td>
      <td>
        <button class="btn btn-sm btn-navy" type="button" data-user-action="rename" data-user-target="${escapeAttr(user.username)}">${t("saveUsername")}</button>
        <button class="btn btn-sm btn-danger" type="button" data-user-action="${action}" data-user-target="${escapeAttr(user.username)}">${banLabel}</button>
        <button class="btn btn-sm btn-navy" type="button" data-user-action="setpass" data-user-target="${escapeAttr(user.username)}">${t("savePassword")}</button>
        <button class="btn btn-sm btn-navy" type="button" data-user-action="reset" data-user-target="${escapeAttr(user.username)}">${t("resetPassword")}</button>
      </td>
    </tr>`;
  });
  box.innerHTML = `${notice}${table([t("username"), t("password"), t("accountRole"), t("clinic"), t("requestStatus"), ""], rows)}`;
}

async function refreshUserTable(password, notice = "") {
  const listed = await listAppUsers(state.session?.username || "", password);
  if (listed.error) {
    alert(userAdminMessage(listed.error));
    return false;
  }
  renderUserTable(listed.users, notice);
  return true;
}

function showNewCredentials(username, password) {
  const box = document.getElementById("user-admin-result");
  if (!box) return;
  box.innerHTML = `<div class="card">
    <h3>${t("newAccount")}</h3>
    <p>${t("username")}: <strong>${escapeAttr(username)}</strong></p>
    <p>${t("password")}: <strong>${escapeAttr(password)}</strong></p>
    <p>${t("passwordOnce")}</p>
  </div>`;
}

function userAdminHtml() {
  if (!isAdmin()) return "";
  const clinics = CLINICS.map((clinic) => `<option value="${clinic.id}">${escapeAttr(clinicName(clinic.id))}</option>`).join("");
  return `
    <h3>${t("userAdmin")}</h3>
    <form class="form-grid" id="user-auth-form">
      <div class="full"><label>${t("adminPassword")}</label><input id="admin-pass" type="password" inputmode="numeric" maxlength="6" required /></div>
      <div class="full"><button class="btn btn-navy" type="submit">${t("showUsers")}</button></div>
    </form>
    <div id="user-admin-result"></div>
    <form class="form-grid" id="user-create-form">
      <div><label>${t("roleAdmin")} / ${t("roleDeputy")} / ${t("roleStaff")}</label>
        <select id="new-user-role" name="role">
          <option value="admin">${t("roleAdmin")}</option>
          <option value="deputy">${t("roleDeputy")}</option>
          <option value="staff">${t("roleStaff")}</option>
        </select>
      </div>
      <div id="new-user-clinic-wrap" hidden><label>${t("clinic")}</label><select name="clinicId">${clinics}</select></div>
      <div id="new-user-kind-wrap" hidden><label>${t("staffKind")}</label>
        <select name="staffKind"><option value="doctor">${t("roleDoctor")}</option><option value="nurse">${t("roleNurse")}</option></select>
      </div>
      <div class="full"><button class="btn btn-primary" type="submit">${t("addUser")}</button></div>
    </form>
    <div class="card">
      <h3>${t("applyLoginNames")}</h3>
      <p>${t("loginNamesHint")}</p>
      <button class="btn btn-navy" type="button" id="apply-login-names">${t("applyLoginNames")}</button>
    </div>`;
}

let externalQtyNotice = null;
let warehouseNotice = null;
const warehouseSaveChain = new Map();
const warehouseInputShown = new Map();
const warehouseStockDirty = new Map();
const warehouseShownStock = new Map();

function externalQtyStatus(item) {
  if (!externalQtyNotice || String(externalQtyNotice.id) !== String(item.id)) return "";
  if (!externalQtyNotice.ok) return `<div class="clinic-alert">${t("externalQtyPending")}</div>`;
  const expiry = externalQtyNotice.expiry ? ` — ${escapeAttr(externalQtyNotice.expiry)}` : "";
  return `<div class="qty-saved">${t("externalQtySaved")}: ${Number(externalQtyNotice.stock) || 0}${expiry}</div>`;
}

function renderExternalSupplies() {
  const panel = document.getElementById("external-supply-panel");
  if (!panel) return;
  const items = (state.externalSupplies || []).filter(
    (item) => externalSectionOf(item) === externalCatalogSection && matchesCatalogName(item.itemName, "external")
  );
  const sectionNav = externalSectionNav(externalCatalogSection, "data-external-catalog");
  const form = isManager()
    ? `<div class="card"><h3>${t("addItem")}</h3>
        ${sectionNav}
        <form class="form-grid" id="external-supply-form">
          <div><label>${t("itemName")}</label><input name="itemName" required /></div>
          <div><label>${t("unitSize")}</label>${unitSelectHtml()}</div>
          <div><label>${t("itemType")}</label><input name="type" required /></div>
          <div><label>${t("externalSection")}</label><select name="section">${externalSectionOptions(externalCatalogSection)}</select></div>
          <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
        </form>
      </div>`
    : sectionNav;
  const headers = isManager()
    ? [t("itemName"), t("unitSize"), t("itemType"), t("externalSection"), ""]
    : [t("itemName"), t("unitSize"), t("itemType"), t("externalSection")];
  const rows = items.map((item) => {
    const sectionSelect = isManager()
      ? `<select data-set-section="${escapeAttr(item.id)}">${externalSectionOptions(externalSectionOf(item))}</select>`
      : escapeAttr(t(EXTERNAL_SECTIONS.find(([key]) => key === externalSectionOf(item))?.[1] || "sectionGeneral"));
    const actions = isManager()
      ? `<td>
        <button class="btn btn-sm btn-navy" type="button" data-edit-external="${escapeAttr(item.id)}">${t("edit")}</button>
        <button class="btn btn-sm btn-danger" type="button" data-del-external="${escapeAttr(item.id)}">${t("deleteVendor")}</button>
      </td>`
      : "";
    return `<tr>
      <td>${escapeAttr(item.itemName)}</td>
      <td>${escapeAttr(item.unit)}</td>
      <td>${escapeAttr(item.type)}</td>
      <td>${sectionSelect}</td>
      ${actions}
    </tr>`;
  });
  panel.innerHTML = `${form}<div class="card table-wrap"><h3>${t("externalSupplies")}</h3>${isManager() ? "" : sectionNav}${table(headers, rows)}</div>`;
}

async function syncExternalStockToWarehouse(item, { preserveQuantity = false, applyQuantity = false } = {}) {
  const existing = (state.supplyItems || []).find((entry) => String(entry.sourceId) === String(item.id));
  const mirror = {
    id: item.id,
    category: "dental",
    itemName: item.itemName,
    unit: item.unit || "",
    type: item.type || "",
    supplierId: item.supplierId || "",
    supplierName: item.supplierName || "",
    price: Number(item.price) || 0,
    stock: applyQuantity ? Number(item.stock) || 0 : preserveQuantity && existing ? existing.stock : null,
    expiryDate: applyQuantity ? item.expiryDate || "" : preserveQuantity && existing ? existing.expiryDate || "" : "",
    damaged: preserveQuantity && existing ? existing.damaged === true : false,
    minStock: (preserveQuantity || applyQuantity) && existing && existing.minStock != null ? existing.minStock : item.minStock,
    warehouse: "dental",
  };
  const result = await updateSupply(mirror, state.suppliers);
  if (result.error || !result.row) return { ok: false, error: result.error || t("dbSaveError") };
  const row = result.row;
  if (row.expiryDate === undefined) row.expiryDate = mirror.expiryDate;
  if (row.damaged === undefined) row.damaged = false;
  if (row.minStock === undefined) row.minStock = mirror.minStock;
  const index = (state.supplyItems || []).findIndex(
    (entry) => String(entry.sourceId) === String(item.id) || String(entry.id) === String(row.id)
  );
  if (index >= 0) state.supplyItems[index] = { ...state.supplyItems[index], ...row, category: "dental" };
  else state.supplyItems.unshift({ ...row, category: "dental" });
  return { ok: true, minStockSkipped: result.minStockSkipped === true };
}

async function addExternalSupply(form) {
  if (!isManager()) return;
  const data = new FormData(form);
  const row = {
    id: crypto.randomUUID(),
    itemName: String(data.get("itemName") || "").trim(),
    unit: String(data.get("unit") || "").trim(),
    type: String(data.get("type") || "").trim(),
    section: externalSectionOf({ section: data.get("section") }),
    supplierId: "",
    supplierName: "",
    price: 0,
    minStock: DEFAULT_LOW_STOCK,
    stock: 0,
    expiryDate: "",
  };
  if (!row.itemName) return;
  const saved = await saveExternalSupply(row);
  if (saved.error) {
    notifyDbError(saved.error);
    return;
  }
  const stored = { ...row, ...(saved.row || {}), section: saved.row?.section || row.section };
  if (saved.sectionSkipped && stored.section !== "general") alert(t("externalSectionNeedSql"));
  if (!Array.isArray(state.externalSupplies)) state.externalSupplies = [];
  state.externalSupplies.unshift(stored);
  await recordActivity("external_add", stored.itemName);
  form.reset();
  persist();
}

async function saveExternalSupplyDetails() {
  if (!isManager()) return;
}

function openEditExternal(id) {
  if (!isManager()) return;
  const item = (state.externalSupplies || []).find((row) => String(row.id) === String(id));
  if (!item) return;
  openModal(`
    <h2>${t("edit")}</h2>
    <form class="form-grid" id="edit-external-form" onsubmit="event.preventDefault()">
      <input type="hidden" name="id" value="${escapeAttr(item.id)}" />
      <div><label>${t("itemName")}</label><input name="itemName" value="${escapeAttr(item.itemName)}" required /></div>
      <div><label>${t("unitSize")}</label>${unitSelectHtml(item.unit)}</div>
      <div><label>${t("itemType")}</label><input name="type" value="${escapeAttr(item.type)}" required /></div>
      <div><label>${t("externalSection")}</label><select name="section">${externalSectionOptions(externalSectionOf(item))}</select></div>
      <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
    </form>
  `);
  document.getElementById("edit-external-form").addEventListener("submit", (e) => {
    e.preventDefault();
    saveEditedExternal(e.target);
  });
}

async function saveEditedExternal(form) {
  if (!isManager()) return;
  const data = new FormData(form);
  const item = (state.externalSupplies || []).find((row) => String(row.id) === String(data.get("id")));
  if (!item) return;
  const previousSection = externalSectionOf(item);
  item.itemName = String(data.get("itemName") || "").trim();
  item.unit = String(data.get("unit") || "").trim();
  item.type = String(data.get("type") || "").trim();
  item.section = externalSectionOf({ section: data.get("section") });
  if (!item.itemName) return;
  const saved = await saveExternalSupply(item);
  if (saved.error) {
    item.section = previousSection;
    notifyDbError(saved.error);
    return;
  }
  if (saved.sectionSkipped && item.section !== previousSection) {
    item.section = previousSection;
    alert(t("externalSectionNeedSql"));
    return;
  }
  if (saved.row) {
    const section = saved.row.section || item.section;
    Object.assign(item, saved.row, { section });
  }
  await recordActivity("external_update", item.itemName);
  closeModal();
  persist();
}

async function saveExternalSection(id, section) {
  if (!isManager()) return;
  const item = (state.externalSupplies || []).find((row) => String(row.id) === String(id));
  if (!item) return;
  const next = externalSectionOf({ section });
  const previous = externalSectionOf(item);
  if (next === previous) return;
  item.section = next;
  const saved = await saveExternalSupply(item);
  if (saved.error) {
    item.section = previous;
    notifyDbError(saved.error);
    persist();
    return;
  }
  if (saved.sectionSkipped) {
    item.section = previous;
    alert(t("externalSectionNeedSql"));
    persist();
    return;
  }
  if (saved.row) {
    Object.assign(item, saved.row, {
      section: saved.row.section || next,
      stock: item.stock,
      expiryDate: item.expiryDate,
    });
  }
  await recordActivity("external_update", `${item.itemName} — ${t(EXTERNAL_SECTIONS.find(([key]) => key === next)?.[1] || "sectionGeneral")}`);
  persist();
}

async function removeExternalMirrorsFromWarehouse() {
  const ids = new Set((state.externalSupplies || []).map((item) => String(item.id)));
  const mirrors = (state.supplyItems || []).filter(
    (entry) => ids.has(String(entry.sourceId || "")) || ids.has(String(entry.id || ""))
  );
  for (const entry of mirrors) {
    const result = await deleteSupply(entry.id);
    if (result.error) {
      notifyDbError(result.error);
      return;
    }
    state.supplyItems = state.supplyItems.filter((item) => String(item.id) !== String(entry.id));
  }
}

async function removeExternalSupply(id) {
  if (!isManager()) return;
  const item = (state.externalSupplies || []).find((row) => String(row.id) === String(id));
  if (!item || !confirm(t("confirmDeleteItem"))) return;
  const result = await deleteExternalSupply(item.id);
  if (result.error) {
    notifyDbError(result.error);
    return;
  }
  state.externalSupplies = state.externalSupplies.filter((row) => String(row.id) !== String(id));
  const removed = await deleteSupply(item.id);
  if (removed.error) notifyDbError(removed.error);
  state.supplyItems = (state.supplyItems || []).filter(
    (entry) => String(entry.sourceId) !== String(item.id) && String(entry.id) !== String(item.id)
  );
  await recordActivity("external_delete", item.itemName);
  persist();
}

function cleaningSqlNote() {
  return state.cleaningMissing ? `<p class="clinic-alert">${t("cleaningNeedSql")}</p>` : "";
}

function cleaningSupplierOptions(selected) {
  return `<option value="">${t("selectVendor")}</option>` + (state.suppliers || [])
    .map((supplier) => `<option value="${escapeAttr(supplier.id)}" ${String(supplier.id) === String(selected) ? "selected" : ""}>${escapeAttr(supplier.name)}</option>`)
    .join("");
}

function renderCleaning() {
  const panel = document.getElementById("cleaning-panel");
  if (!panel) return;
  const items = (state.cleaningItems || []).filter((item) => matchesCatalogName(item.itemName, "cleaning"));
  const visible = isManager() ? items : items.filter((item) => Number(item.stock) > 0);
  const form = isManager()
    ? `<div class="card"><h3>${t("addItem")}</h3>
        <form class="form-grid" id="cleaning-form">
          <div><label>${t("itemName")}</label><input name="itemName" required /></div>
          <div><label>${t("unitSize")}</label>${unitSelectHtml()}</div>
          <div><label>${t("itemType")}</label><input name="type" required /></div>
          <div><label>${t("vendor")}</label><select name="supplierId">${cleaningSupplierOptions("")}</select></div>
          <div><label>${t("price")}</label><input name="price" type="number" min="0" step="0.01" required /></div>
          <div><label>${t("stockQty")}</label><input name="stock" type="number" min="0" step="1" required /></div>
          <div><label>${t("minStock")}</label><input name="minStock" type="number" min="0" step="1" value="1" required /></div>
          <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
        </form>
      </div>`
    : "";
  const headers = isManager()
    ? [t("itemName"), t("unitSize"), t("itemType"), t("vendor"), t("price"), t("stockQty"), t("minStock"), ""]
    : [t("itemName"), t("unitSize"), t("itemType"), t("stockQty")];
  const rows = visible.map((item) => {
    const low = Number(item.stock) <= Number(item.minStock);
    if (!isManager()) {
      return `<tr>
        <td>${escapeAttr(item.itemName)}</td>
        <td>${escapeAttr(item.unit)}</td>
        <td>${escapeAttr(item.type)}</td>
        <td class="${low ? "stock-low" : ""}">${Number(item.stock) || 0}</td>
      </tr>`;
    }
    const supplier = item.supplierName || supplierById(item.supplierId)?.name || "";
    return `<tr>
      <td>${escapeAttr(item.itemName)}</td>
      <td>${escapeAttr(item.unit)}</td>
      <td>${escapeAttr(item.type)}</td>
      <td>${escapeAttr(supplier)}</td>
      <td>${Number(item.price) || 0} ${t("currency")}</td>
      <td class="${low ? "stock-low" : ""}">${Number(item.stock) || 0}</td>
      <td>${Number(item.minStock) || 0}</td>
      <td>
        <button class="btn btn-sm btn-navy" type="button" data-edit-cleaning="${escapeAttr(item.id)}">${t("edit")}</button>
        <button class="btn btn-sm btn-danger" type="button" data-del-cleaning="${escapeAttr(item.id)}">${t("deleteVendor")}</button>
      </td>
    </tr>`;
  });
  panel.innerHTML = `${cleaningSqlNote()}${form}<div class="card table-wrap"><h3>${isManager() ? t("cleaningWarehouse") : t("cleaningAvailable")} ${isManager() ? alertCountBadge(cleaningAlertCount()) : ""}</h3>${table(headers, rows)}</div>`;
}

function renderCleaningWithdrawals() {
  const panel = document.getElementById("cleaning-withdrawals-panel");
  if (!panel) return;
  const available = (state.cleaningItems || []).filter((item) => Number(item.stock) > 0);
  const options = available
    .map((item) => `<option value="${escapeAttr(item.id)}">${escapeAttr(itemChoiceLabel(item))}</option>`)
    .join("");
  const form = `<div class="card"><h3>${t("addWithdrawal")}</h3>
      ${available.length ? `<form class="form-grid" id="cleaning-withdraw-form">
        <div><label>${t("itemName")}</label><select name="itemId" required><option value="">${t("selectItem")}</option>${options}</select></div>
        <div><label>${t("department")}</label><input name="department" required /></div>
        <div><label>${t("quantity")}</label><input name="quantity" type="number" min="1" step="1" required /></div>
        <div><label>${t("date")}</label><input name="date" type="date" value="${todayISO()}" required /></div>
        <div class="full"><button class="btn btn-primary" type="submit">${t("addWithdrawal")}</button></div>
      </form>` : `<p class="empty">${t("noData")}</p>`}
    </div>`;
  const headers = isManager()
    ? [t("date"), t("department"), t("itemName"), t("quantity"), t("unitPrice"), t("lineTotal"), ""]
    : [t("date"), t("department"), t("itemName"), t("quantity")];
  const rows = (state.cleaningWithdrawals || []).map((row) => {
    const price = isManager()
      ? `<td>${Number(row.unitPrice) || 0} ${t("currency")}</td><td>${(Number(row.quantity) || 0) * (Number(row.unitPrice) || 0)} ${t("currency")}</td>`
      : "";
    const remove = isManager()
      ? `<td><button class="btn btn-sm btn-danger" type="button" data-del-cleaning-withdraw="${escapeAttr(row.id)}">${t("deleteVendor")}</button></td>`
      : "";
    return `<tr>
      <td>${escapeAttr(row.date)}</td>
      <td>${escapeAttr(row.department)}</td>
      <td>${escapeAttr(row.itemName)}</td>
      <td>${Number(row.quantity) || 0}</td>
      ${price}
      ${remove}
    </tr>`;
  });
  panel.innerHTML = `${cleaningSqlNote()}${form}<div class="card table-wrap"><h3>${t("cleaningWithdrawals")}</h3>${table(headers, rows)}</div>`;
}

function openEditCleaning(id) {
  if (!isManager()) return;
  const item = (state.cleaningItems || []).find((row) => String(row.id) === String(id));
  if (!item) return;
  openModal(`
    <h2>${t("edit")}</h2>
    <form class="form-grid" id="edit-cleaning-form" onsubmit="event.preventDefault()">
      <input type="hidden" name="id" value="${escapeAttr(item.id)}" />
      <div><label>${t("itemName")}</label><input name="itemName" value="${escapeAttr(item.itemName)}" required /></div>
      <div><label>${t("unitSize")}</label>${unitSelectHtml(item.unit)}</div>
      <div><label>${t("itemType")}</label><input name="type" value="${escapeAttr(item.type)}" required /></div>
      <div><label>${t("vendor")}</label><select name="supplierId">${cleaningSupplierOptions(item.supplierId)}</select></div>
      <div><label>${t("price")}</label><input name="price" type="number" min="0" step="0.01" value="${Number(item.price) || 0}" required /></div>
      <div><label>${t("stockQty")}</label><input name="stock" type="number" min="0" step="1" value="${Number(item.stock) || 0}" required /></div>
      <div><label>${t("minStock")}</label><input name="minStock" type="number" min="0" step="1" value="${Number(item.minStock) || 0}" required /></div>
      <div class="full"><button class="btn btn-primary" type="submit">${t("saveItem")}</button></div>
    </form>
  `);
  document.getElementById("edit-cleaning-form").addEventListener("submit", (e) => {
    e.preventDefault();
    saveEditedCleaning(e.target);
  });
}

async function saveCleaningRecord(item, action) {
  const saved = await saveCleaningItem(item);
  if (saved.missing) {
    state.cleaningMissing = true;
    alert(t("cleaningNeedSql"));
    return null;
  }
  if (saved.error || !saved.row) {
    notifyDbError(saved.error);
    return null;
  }
  const index = (state.cleaningItems || []).findIndex((row) => String(row.id) === String(saved.row.id) || String(row.id) === String(item.id));
  if (index >= 0) state.cleaningItems[index] = saved.row;
  else state.cleaningItems.unshift(saved.row);
  await recordActivity(action, item.itemName);
  return saved.row;
}

async function addCleaningItem(form) {
  if (!isManager()) return;
  const data = new FormData(form);
  const supplierId = String(data.get("supplierId") || "");
  const item = {
    id: crypto.randomUUID(),
    itemName: String(data.get("itemName") || "").trim(),
    unit: String(data.get("unit") || "").trim(),
    type: String(data.get("type") || "").trim(),
    supplierId,
    supplierName: supplierById(supplierId)?.name || "",
    price: Number(data.get("price")) || 0,
    stock: Number(data.get("stock")) || 0,
    minStock: Number(data.get("minStock")) || 0,
  };
  if (!item.itemName) return;
  const saved = await saveCleaningRecord(item, "cleaning_add");
  if (!saved) return;
  form.reset();
  persist();
}

async function saveEditedCleaning(form) {
  if (!isManager()) return;
  const data = new FormData(form);
  const item = (state.cleaningItems || []).find((row) => String(row.id) === String(data.get("id")));
  if (!item) return;
  const supplierId = String(data.get("supplierId") || "");
  item.itemName = String(data.get("itemName") || "").trim();
  item.unit = String(data.get("unit") || "").trim();
  item.type = String(data.get("type") || "").trim();
  item.supplierId = supplierId;
  item.supplierName = supplierById(supplierId)?.name || "";
  item.price = Number(data.get("price")) || 0;
  item.stock = Number(data.get("stock")) || 0;
  item.minStock = Number(data.get("minStock")) || 0;
  if (!item.itemName) return;
  const saved = await saveCleaningRecord(item, "cleaning_update");
  if (!saved) return;
  closeModal();
  persist();
}

async function removeCleaningItem(id) {
  if (!isManager()) return;
  const item = (state.cleaningItems || []).find((row) => String(row.id) === String(id));
  if (!item || !confirm(t("confirmDeleteItem"))) return;
  const result = await deleteCleaningItem(item.id);
  if (result.error) {
    notifyDbError(result.error);
    return;
  }
  state.cleaningItems = (state.cleaningItems || []).filter((row) => String(row.id) !== String(id));
  await recordActivity("cleaning_delete", item.itemName);
  persist();
}

async function changeCleaningStock(item, delta) {
  const previous = Number(item.stock) || 0;
  const next = previous + delta;
  if (next < 0) return false;
  item.stock = next;
  const saved = await saveCleaningItem(item);
  if (saved.missing || saved.error || !saved.row) {
    item.stock = previous;
    if (saved.missing) {
      state.cleaningMissing = true;
      alert(t("cleaningNeedSql"));
    } else notifyDbError(saved.error);
    return false;
  }
  Object.assign(item, saved.row, { stock: next });
  return true;
}

async function addCleaningWithdrawal(form) {
  const data = new FormData(form);
  const item = (state.cleaningItems || []).find((row) => String(row.id) === String(data.get("itemId")));
  const quantity = Number(data.get("quantity"));
  const department = String(data.get("department") || "").trim();
  if (!item || !department || !Number.isFinite(quantity) || quantity < 1) return;
  if (quantity > Number(item.stock)) {
    alert(t("insufficientStock"));
    return;
  }
  const row = {
    id: crypto.randomUUID(),
    itemId: item.id,
    itemName: item.itemName,
    unit: item.unit,
    department,
    quantity,
    unitPrice: itemPrice(item),
    date: String(data.get("date") || todayISO()),
  };
  const saved = await saveCleaningWithdrawal(row);
  if (saved.missing) {
    state.cleaningMissing = true;
    alert(t("cleaningNeedSql"));
    return;
  }
  if (saved.error || !saved.row) {
    notifyDbError(saved.error);
    return;
  }
  const reduced = await changeCleaningStock(item, -quantity);
  if (!reduced) {
    await deleteCleaningWithdrawal(saved.row.id);
    return;
  }
  state.cleaningWithdrawals.unshift(saved.row);
  await recordActivity("cleaning_withdraw", `${department} — ${item.itemName} — ${quantity}`);
  form.reset();
  persist();
}

async function removeCleaningWithdrawal(id) {
  if (!isManager()) return;
  const row = (state.cleaningWithdrawals || []).find((item) => String(item.id) === String(id));
  if (!row || !confirm(t("confirmDeleteWithdrawal"))) return;
  const item = (state.cleaningItems || []).find((entry) => String(entry.id) === String(row.itemId));
  if (item) {
    const restored = await changeCleaningStock(item, Number(row.quantity) || 0);
    if (!restored) return;
  }
  const result = await deleteCleaningWithdrawal(row.id);
  if (result.error) {
    if (item) await changeCleaningStock(item, -(Number(row.quantity) || 0));
    notifyDbError(result.error);
    return;
  }
  state.cleaningWithdrawals = (state.cleaningWithdrawals || []).filter((entry) => String(entry.id) !== String(id));
  await recordActivity("cleaning_withdraw_delete", `${row.department} — ${row.itemName} — ${row.quantity}`);
  persist();
}

function renderAll() {
  applyI18n();
  fillSelects();
  renderSupplies();
  renderWithdrawals();
  renderArchive();
  renderRequests();
  renderClinicStock();
  renderGuide();
  renderClinicItemList();
  renderExternalSupplies();
  renderCleaning();
  renderCleaningWithdrawals();
  renderAlertCenter();
  syncAllPieceQty();
  rememberRenderedWarehouseInputs();
}

document.addEventListener("input", (e) => {
  const field = e.target.closest("[name=boxes], [name=piecesPerBox], [data-boxes-input], [data-pack-input]");
  if (!field) return;
  syncPieceQty(field.closest("form, tr"));
});
document.addEventListener("change", (e) => {
  const field = e.target.closest("[name=stockId]");
  if (!field) return;
  syncPieceQty(field.closest("form"));
});

document.getElementById("login-clinic")?.addEventListener("change", fillLoginUsers);

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const user = document.getElementById("login-user").value.trim();
  const pass = asciiDigits(document.getElementById("login-pass").value);
  if (!user || !pass) return;
  if (!/^\d{6}$/.test(pass)) {
    alert(t("passwordRule"));
    return;
  }
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;
  const result = await loginUser(user, pass);
  if (submitBtn) submitBtn.disabled = false;
  document.getElementById("login-pass").value = "";
  if (result.error) {
    alert(t("loginServerError"));
    return;
  }
  if (result.banned) {
    alert(t("accountBanned"));
    return;
  }
  if (!result.user) {
    alert(t("loginError"));
    return;
  }
  state.session = {
    username: result.user.username,
    letter: result.user.letter || "",
    color: result.user.color || "",
    role: result.user.role || "admin",
    clinicId: result.user.clinicId || "",
    staffKind: result.user.staffKind || "",
  };
  await recordActivity("login", "");
  save(state);
  startSession();
});

document.getElementById("logout-btn").addEventListener("click", async () => {
  await recordActivity("logout", "");
  state.session = null;
  persist();
  document.getElementById("login-user").value = "";
  document.getElementById("login-pass").value = "";
  showApp(false);
});

document.getElementById("lang-btn").addEventListener("click", () => {
  state.lang = state.lang === "ar" ? "en" : "ar";
  persist();
});
document.getElementById("login-lang-btn").addEventListener("click", () => {
  state.lang = state.lang === "ar" ? "en" : "ar";
  save(state);
  applyI18n();
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => openPage(btn.dataset.page));
});

document.querySelectorAll("#page-archive [data-archive]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#page-archive [data-archive]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll("#page-archive .subpage").forEach((p) => p.classList.remove("active"));
    document.getElementById("archive-" + btn.dataset.archive).classList.add("active");
    if (btn.dataset.archive === "charts") {
      archiveReportFolder = "";
      archiveReportYear = null;
      archiveReportMonth = null;
      archiveDispenseYear = null;
      archiveDispenseMonth = null;
      requestAnimationFrame(() => renderArchiveCharts());
    }
    if (btn.dataset.archive === "requests") renderArchivePreviousRequests();
  });
});

function archiveRowKeys(row) {
  return [row?.id, row?.sourceId].filter((value) => value != null && value !== "").map(String);
}

function notDeletedArchive(row) {
  return !archiveRowKeys(row).some((id) => (state.deletedArchiveWithdrawalIds || []).includes(id));
}

async function removeArchiveRows(rows) {
  for (const row of rows) {
    const result = await deleteArchiveWithdrawal(row.id);
    if (result.error) {
      notifyDbError(result.error);
      return false;
    }
    archiveRowKeys(row).forEach((id) => {
      if (!state.deletedArchiveWithdrawalIds.includes(id)) state.deletedArchiveWithdrawalIds.push(id);
    });
  }
  const gone = new Set(rows.flatMap(archiveRowKeys));
  state.withdrawalArchive = (state.withdrawalArchive || []).filter((row) => !archiveRowKeys(row).some((id) => gone.has(id)));
  if (archiveYear && !(state.withdrawalArchive || []).some((row) => (row.date || "").startsWith(archiveYear))) {
    archiveYear = null;
    archiveMonth = null;
  } else if (archiveMonth && !(state.withdrawalArchive || []).some((row) => (row.date || "").startsWith(`${archiveYear}-${archiveMonth}`))) {
    archiveMonth = null;
  }
  persist();
  return true;
}

document.getElementById("archive-files").addEventListener("click", async (e) => {
  const rowDelete = e.target.closest("[data-del-archive]");
  const yearDelete = e.target.closest("[data-del-archive-year]");
  const monthDelete = e.target.closest("[data-del-archive-month]");
  if (rowDelete || yearDelete || monthDelete) {
    const rows = state.withdrawalArchive || [];
    let targets = [];
    if (rowDelete) {
      if (!confirm(t("confirmDeleteArchive"))) return;
      targets = rows.filter((row) => String(row.id) === String(rowDelete.dataset.delArchive));
    } else if (yearDelete) {
      if (!confirm(t("confirmDeleteArchiveFile"))) return;
      targets = rows.filter((row) => (row.date || "").startsWith(yearDelete.dataset.delArchiveYear));
    } else {
      if (!confirm(t("confirmDeleteArchiveFile"))) return;
      targets = rows.filter((row) => (row.date || "").startsWith(`${archiveYear}-${monthDelete.dataset.delArchiveMonth}`));
    }
    if (targets.length) await removeArchiveRows(targets);
    return;
  }
  const yearBtn = e.target.closest("[data-arch-year]");
  const monthBtn = e.target.closest("[data-arch-month]");
  const back = e.target.closest("[data-arch-back]");
  if (yearBtn) {
    archiveYear = yearBtn.dataset.archYear;
    archiveMonth = null;
    renderArchiveWithdrawals();
  }
  if (monthBtn) {
    archiveMonth = monthBtn.dataset.archMonth;
    renderArchiveWithdrawals();
  }
  if (back) {
    if (back.dataset.archBack === "month") archiveMonth = null;
    else {
      archiveYear = null;
      archiveMonth = null;
    }
    renderArchiveWithdrawals();
  }
});

document.getElementById("page-archive").addEventListener("click", async (e) => {
  const priceDelete = e.target.closest("[data-del-price]");
  if (priceDelete) {
    if (!confirm(t("confirmDeletePrice"))) return;
    const row = (state.priceHistory || []).find((item) => String(item.id) === String(priceDelete.dataset.delPrice));
    if (!row) return;
    const result = await deleteArchivePrice(row.id);
    if (result.error) {
      notifyDbError(result.error);
      return;
    }
    if (!Array.isArray(state.deletedArchivePriceIds)) state.deletedArchivePriceIds = [];
    if (!Array.isArray(state.deletedArchivePriceKeys)) state.deletedArchivePriceKeys = [];
    const id = String(row.id);
    if (id && !state.deletedArchivePriceIds.includes(id)) state.deletedArchivePriceIds.push(id);
    const key = priceArchiveKey(row);
    if (!state.deletedArchivePriceKeys.includes(key)) state.deletedArchivePriceKeys.push(key);
    state.priceHistory = state.priceHistory.filter((item) => String(item.id) !== id);
    persist();
    return;
  }
  const printBtn = e.target.closest("[data-print-archive]");
  if (printBtn) printArchive(printBtn.dataset.printArchive);
  const reqYear = e.target.closest("[data-req-year]");
  if (reqYear) {
    archiveRequestYear = reqYear.dataset.reqYear;
    archiveRequestMonth = null;
    renderArchivePreviousRequests();
    return;
  }
  const reqMonth = e.target.closest("[data-req-month]");
  if (reqMonth) {
    archiveRequestMonth = reqMonth.dataset.reqMonth;
    renderArchivePreviousRequests();
    return;
  }
  const reqBack = e.target.closest("[data-req-back]");
  if (reqBack) {
    if (reqBack.dataset.reqBack === "year") archiveRequestYear = null;
    archiveRequestMonth = null;
    renderArchivePreviousRequests();
    return;
  }
  const reportFile = e.target.closest("[data-archive-report-file]");
  if (reportFile) {
    archiveReportFolder = reportFile.dataset.archiveReportFile;
    archiveReportYear = null;
    archiveReportMonth = null;
    archiveDispenseYear = null;
    archiveDispenseMonth = null;
    renderArchiveCharts();
    return;
  }
  const reportHome = e.target.closest("[data-archive-report-home]");
  if (reportHome) {
    archiveReportFolder = "";
    archiveReportYear = null;
    archiveReportMonth = null;
    archiveDispenseYear = null;
    archiveDispenseMonth = null;
    renderArchiveCharts();
    return;
  }
  const reportYear = e.target.closest("[data-report-year]");
  if (reportYear) {
    archiveReportYear = reportYear.dataset.reportYear;
    archiveReportMonth = null;
    renderArchiveCharts();
    return;
  }
  const reportMonth = e.target.closest("[data-report-month]");
  if (reportMonth) {
    archiveReportMonth = reportMonth.dataset.reportMonth;
    renderArchiveCharts();
    return;
  }
  const reportBack = e.target.closest("[data-report-back]");
  if (reportBack) {
    if (reportBack.dataset.reportBack === "year") archiveReportYear = null;
    archiveReportMonth = null;
    renderArchiveCharts();
    return;
  }
  const dispenseYear = e.target.closest("[data-dispense-year]");
  if (dispenseYear) {
    archiveDispenseYear = dispenseYear.dataset.dispenseYear;
    archiveDispenseMonth = null;
    renderArchiveCharts();
    return;
  }
  const dispenseMonth = e.target.closest("[data-dispense-month]");
  if (dispenseMonth) {
    archiveDispenseMonth = dispenseMonth.dataset.dispenseMonth;
    renderArchiveCharts();
    return;
  }
  const dispenseBack = e.target.closest("[data-dispense-back]");
  if (dispenseBack) {
    if (dispenseBack.dataset.dispenseBack === "year") archiveDispenseYear = null;
    archiveDispenseMonth = null;
    renderArchiveCharts();
  }
});

document.getElementById("price-search").addEventListener("input", renderArchivePrices);
document.getElementById("request-archive-product")?.addEventListener("input", renderArchivePreviousRequests);
document.getElementById("request-archive-clinic")?.addEventListener("change", renderArchivePreviousRequests);
document.querySelectorAll("[data-catalog-search]").forEach((input) => {
  input.addEventListener("input", () => {
    const key = input.dataset.catalogSearch;
    if (key === "dental" || key === "emergency") {
      if (canSeePrices()) renderSupplyCategory();
    } else if (key === "warehouse") renderWarehouse();
    else if (key === "external") renderExternalSupplies();
    else if (key === "cleaning") renderCleaning();
  });
});
document.getElementById("activity-account").addEventListener("change", renderActivityLog);
document.getElementById("page-warehouse").addEventListener("click", (e) => {
  const tab = e.target.closest("[data-warehouse]");
  if (!tab) return;
  warehouseView = tab.dataset.warehouse;
  renderWarehouse();
});

document.getElementById("page-warehouse").addEventListener("submit", async (e) => {
  if (e.target.id !== "warehouse-add-form") return;
  e.preventDefault();
  await addWarehouseItem(e.target);
});

document.getElementById("page-archive").addEventListener("click", (e) => {
  const clinicBtn = e.target.closest("[data-consumption-clinic]");
  if (clinicBtn) {
    consumptionClinic = clinicBtn.dataset.consumptionClinic;
    renderArchiveCharts();
    return;
  }
  const remove = e.target.closest("[data-del-dispense]");
  if (remove) removeDispense(remove.dataset.delDispense);
});

function warehouseRowValues(row, includeStock) {
  const boxesText = row.querySelector("[data-boxes-input]")?.value ?? "";
  const packText = row.querySelector("[data-pack-input]")?.value ?? "";
  let stock;
  let piecesPerBox;
  if (includeStock && (boxesText !== "" || packText !== "")) {
    piecesPerBox = packSize(packText);
    stock = totalPieces(boxesText, 0, piecesPerBox);
    if (!Number.isFinite(stock) || stock < 0) return null;
  }
  return {
    stock,
    piecesPerBox,
    expiry: row.querySelector("[data-expiry-input]")?.value || "",
    damaged: Boolean(row.querySelector("[data-damaged-input]")?.checked),
  };
}

function queueWarehouseSave(row, includeStock) {
  const button = row.querySelector("[data-save-stock]");
  const item = state.supplyItems.find((entry) => String(entry.id) === String(button?.dataset.saveStock));
  const values = warehouseRowValues(row, includeStock);
  if (!item || !values) return;
  const previous = warehouseSaveChain.get(item.id) || Promise.resolve();
  const run = previous.then(() => writeWarehouseRow(item, values));
  warehouseSaveChain.set(item.id, run.catch(() => {}));
}

async function recordWarehouseInput(item, quantity) {
  const amount = Number(quantity);
  if (!item || !Number.isFinite(amount) || amount <= 0) return;
  const saved = await insertWarehouseInput({
    warehouse: itemWarehouse(item),
    productId: item.id,
    productName: item.itemName,
    unit: item.unit || "",
    quantity: amount,
    date: todayISO(),
  });
  if (saved.missing) {
    state.warehouseInputsMissing = true;
    return;
  }
  if (saved.error || !saved.row) {
    notifyDbError(saved.error);
    return;
  }
  if (!Array.isArray(state.warehouseInputs)) state.warehouseInputs = [];
  state.warehouseInputs.unshift(saved.row);
}

async function addWarehouseItem(form) {
  if (!isManager()) return;
  const data = new FormData(form);
  const warehouse = String(data.get("warehouse") || "dental");
  if (warehouse !== "dental") {
    const ready = await ensureDentalWarehouseKindColumn();
    state.warehouseKindReady = ready;
    if (!ready) {
      alert(t("warehouseKindNeedSql"));
      return;
    }
  }
  const item = {
    category: "dental",
    warehouse,
    itemName: String(data.get("itemName") || "").trim(),
    unit: String(data.get("unit") || "").trim(),
    type: String(data.get("type") || "").trim(),
    supplierId: data.get("supplierId"),
    price: Number(data.get("price")) || 0,
    piecesPerBox: packSize(data.get("piecesPerBox")),
    stock: totalPieces(data.get("boxes"), data.get("pieces"), data.get("piecesPerBox")),
    minStock: alertThreshold(data.get("minStock")),
    expiryDate: data.get("expiryDate") || "",
    damaged: false,
    updatedAt: todayISO(),
  };
  if (!item.itemName || !item.unit || !item.type || !Number.isFinite(item.stock) || item.stock < 0) return;
  const result = await insertSupply(item, state.suppliers);
  if (result.error || !result.row) {
    notifyDbError(result.error);
    return;
  }
  if (!result.row.warehouse) result.row.warehouse = warehouse;
  if (result.row.expiryDate === undefined) result.row.expiryDate = item.expiryDate;
  if (result.row.minStock === undefined) result.row.minStock = item.minStock;
  state.supplyItems.unshift(result.row);
  await logPrice(result.row);
  if (item.stock > 0) await recordWarehouseInput(result.row, item.stock);
  await recordActivity("supply_add", `${warehouseName(warehouse)} — ${item.itemName}`);
  if (result.minStockSkipped) alert(t("minStockNeedSql"));
  if (result.packSkipped) alert(t("packNeedSql"));
  form.reset();
  persist();
}

async function writeWarehouseRow(item, values) {
  const previous = {
    stock: item.stock,
    piecesPerBox: item.piecesPerBox,
    minStock: item.minStock,
    expiryDate: item.expiryDate || "",
    damaged: item.damaged === true,
  };
  if (values.piecesPerBox !== undefined && packSize(values.piecesPerBox) !== packSize(item.piecesPerBox)) {
    item.minStock = rescaleCount(item.minStock, item.piecesPerBox, values.piecesPerBox);
    item.piecesPerBox = values.piecesPerBox;
  }
  if (values.stock !== undefined) item.stock = values.stock;
  item.expiryDate = values.expiry;
  item.damaged = values.damaged;
  if (item.expiryDate === previous.expiryDate && item.damaged === previous.damaged && (values.stock === undefined || item.stock === previous.stock)) return;
  item.updatedAt = todayISO();
  const result = await updateSupply(item, state.suppliers);
  if (result.error || !result.row) {
    item.stock = previous.stock;
    item.piecesPerBox = previous.piecesPerBox;
    item.minStock = previous.minStock;
    item.expiryDate = previous.expiryDate;
    item.damaged = previous.damaged;
    notifyDbError(result.error);
    return;
  }
  applySavedSupply(item, result.row);
  if (values.stock !== undefined && item.stock == null) item.stock = values.stock;
  if (values.expiry && result.row.expiryDate === undefined) {
    item.expiryDate = previous.expiryDate;
    item.damaged = previous.damaged;
    alert(t("expiryNeedSql"));
    persist();
    return;
  }
  warehouseNotice = { id: item.id, text: t("warehouseExpirySaved") };
  if (result.packSkipped && values.piecesPerBox !== undefined) alert(t("packNeedSql"));
  if (values.stock !== undefined) {
    warehouseStockDirty.delete(String(item.id));
    const added = Number(item.stock) - (previous.stock == null ? 0 : Number(previous.stock));
    if (added > 0) await recordWarehouseInput(item, added);
  }
  await recordActivity("stock_save", `${item.itemName} — ${item.expiryDate || t("noExpiry")}`);
  persist();
}

document.getElementById("page-warehouse").addEventListener("change", (e) => {
  const field = e.target.closest("[data-expiry-input], [data-damaged-input]");
  if (!field) return;
  const row = field.closest("tr");
  if (row) queueWarehouseSave(row, false);
});

document.getElementById("page-warehouse").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-save-stock]");
  if (!btn) return;
  const row = btn.closest("tr");
  if (row) queueWarehouseSave(row, true);
});

document.querySelectorAll("#page-supplies .subnav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#page-supplies .subnav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll("#page-supplies .subpage").forEach((p) => p.classList.remove("active"));
    document.getElementById("sub-" + btn.dataset.sub).classList.add("active");
  });
});

document.getElementById("clinic-subnav").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-clinic]");
  if (!btn) return;
  document.querySelectorAll("#clinic-subnav .subnav-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll("#clinic-pages .subpage").forEach((p) => p.classList.remove("active"));
  const id = btn.dataset.clinic === "totals" ? "clinic-totals" : "clinic-" + btn.dataset.clinic;
  document.getElementById(id)?.classList.add("active");
});

document.getElementById("alert-bell")?.addEventListener("click", () => {
  alertView = "";
  alertPlace = "";
  alertSection = "";
  openPage("alerts");
});
document.getElementById("page-alerts")?.addEventListener("click", async (e) => {
  const viewBtn = e.target.closest("[data-alert-view]");
  if (viewBtn) {
    alertView = viewBtn.dataset.alertView;
    alertPlace = "";
    alertSection = "";
    renderAlertsPage();
    return;
  }
  const backBtn = e.target.closest("[data-alert-back]");
  if (backBtn) {
    if (alertSection) alertSection = "";
    else if (alertPlace) alertPlace = "";
    else alertView = "";
    renderAlertsPage();
    return;
  }
  const placeBtn = e.target.closest("[data-alert-place]");
  if (placeBtn) {
    alertPlace = placeBtn.dataset.alertPlace || "";
    alertSection = "";
    renderAlertsPage();
    return;
  }
  const sectionBtn = e.target.closest("[data-alert-section]");
  if (sectionBtn) {
    alertSection = sectionBtn.dataset.alertSection || "";
    if (isStaff()) alertPlace = `clinic:${sessionClinic()}`;
    renderAlertsPage();
    return;
  }
  const goBtn = e.target.closest("[data-alert-go]");
  if (goBtn) {
    const page = goBtn.dataset.goPage;
    if (page === "clinic-stock") {
      if (isManager()) managerClinicId = goBtn.dataset.goClinic || "";
      clinicStockSection = goBtn.dataset.goSection || "general";
    }
    if (page === "warehouse") warehouseView = goBtn.dataset.goWarehouse || "dental";
    openPage(page);
    if (page === "clinic-stock" && isManager() && goBtn.dataset.goSection) {
      document.getElementById(`clinic-section-${goBtn.dataset.goSection}`)?.scrollIntoView({ block: "start" });
    }
    return;
  }
  const disposeBtn = e.target.closest("[data-dispose-item]");
  if (disposeBtn) await disposeItem(disposeBtn.dataset.disposeItem);
});

document.getElementById("page-dashboard").addEventListener("click", async (e) => {
  const moduleBtn = e.target.closest("[data-module]");
  if (moduleBtn) {
    if (moduleBtn.dataset.module === "clinic-stock") managerClinicId = "";
    if (moduleBtn.dataset.module === "requests") requestClinicId = "";
    openPage(moduleBtn.dataset.module);
    return;
  }
  const panelBtn = e.target.closest("[data-dash-panel]");
  if (panelBtn) {
    const next = panelBtn.dataset.dashPanel;
    dashPanel = dashPanel === next ? null : next;
    renderDashboardAlerts();
    if (dashPanel) document.getElementById("dash-detail")?.scrollIntoView({ block: "nearest" });
    return;
  }
  const disposeBtn = e.target.closest("[data-dispose-item]");
  if (disposeBtn) {
    await disposeItem(disposeBtn.dataset.disposeItem);
    return;
  }
  const printBtn = e.target.closest("[data-print-disposal]");
  if (printBtn) {
    const box = document.getElementById("disposal-report-print");
    printHtml(box ? box.innerHTML : "", t("disposalReport"));
  }
});

document.querySelectorAll("[data-report]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.report === "disposal") showDisposalReport();
    else showClinicReports(btn.dataset.report);
  });
});

document.getElementById("page-external").addEventListener("submit", async (e) => {
  if (e.target.id !== "external-supply-form") return;
  e.preventDefault();
  await addExternalSupply(e.target);
});

document.getElementById("page-external").addEventListener("input", (e) => {
  const field = e.target.closest("[data-external-stock], [data-external-expiry]");
  if (!field || !externalQtyNotice) return;
  const rowId = field.closest("tr")?.querySelector("[data-save-external]")?.dataset.saveExternal;
  if (rowId && String(rowId) === String(externalQtyNotice.id)) {
    externalQtyNotice = null;
    field.closest("tr")?.querySelector(".qty-saved, .clinic-alert")?.remove();
  }
});

document.getElementById("page-external").addEventListener("change", async (e) => {
  const select = e.target.closest("[data-set-section]");
  if (!select) return;
  await saveExternalSection(select.dataset.setSection, select.value);
});

document.getElementById("page-external").addEventListener("click", async (e) => {
  const sectionBtn = e.target.closest("[data-external-catalog]");
  if (sectionBtn) {
    externalCatalogSection = sectionBtn.dataset.externalCatalog;
    renderExternalSupplies();
    return;
  }
  const editBtn = e.target.closest("[data-edit-external]");
  if (editBtn) {
    openEditExternal(editBtn.dataset.editExternal);
    return;
  }
  const saveBtn = e.target.closest("[data-save-external]");
  if (saveBtn) {
    await saveExternalSupplyDetails(saveBtn.dataset.saveExternal);
    return;
  }
  const button = e.target.closest("[data-del-external]");
  if (!button) return;
  await removeExternalSupply(button.dataset.delExternal);
});

document.getElementById("page-requests").addEventListener("click", async (e) => {
  const openBtn = e.target.closest("[data-open-page]");
  if (openBtn) {
    openPage(openBtn.dataset.openPage);
    return;
  }
  const sectionBtn = e.target.closest("[data-external-section]");
  if (sectionBtn) {
    externalSection = sectionBtn.dataset.externalSection;
    renderRequests();
    return;
  }
  const tab = e.target.closest("[data-request-tab]");
  if (tab) {
    requestTab = tab.dataset.requestTab;
    renderRequests();
    return;
  }
  const clinicBtn = e.target.closest("[data-request-clinic]");
  if (clinicBtn) {
    requestClinicId = clinicBtn.dataset.requestClinic;
    renderRequests();
    return;
  }
  const printClinicBtn = e.target.closest("[data-print-clinic-requests]");
  if (printClinicBtn) {
    printClinicRequests(printClinicBtn.dataset.printClinicRequests);
    return;
  }
  const acceptBtn = e.target.closest("[data-accept-request]");
  if (acceptBtn) {
    await acceptRequest(acceptBtn.dataset.acceptRequest);
    return;
  }
  const rejectBtn = e.target.closest("[data-reject-request]");
  if (rejectBtn) {
    await rejectRequest(rejectBtn.dataset.rejectRequest);
    return;
  }
  const editBtn = e.target.closest("[data-edit-request]");
  if (editBtn) {
    openEditRequest(editBtn.dataset.editRequest);
    return;
  }
  const printBtn = e.target.closest("[data-print-request]");
  if (printBtn) {
    printRequest(printBtn.dataset.printRequest);
    return;
  }
  const saveBtn = e.target.closest("[data-save-request]");
  if (saveBtn) {
    const req = (state.requests || []).find((row) => row.id === saveBtn.dataset.saveRequest);
    if (!req || !isManager()) return;
    req.saved = true;
    await recordActivity("request_save", `${requestKindLabel(req.kind)} — ${req.productName} — ${req.quantity}`);
    const ok = await persistRequest(req);
    if (ok) alert(t("requestSaved"));
  }
});

document.getElementById("page-requests").addEventListener("submit", async (e) => {
  const form = e.target.closest("[data-request-form]");
  if (!form) return;
  e.preventDefault();
  await submitRequest(form);
});

document.getElementById("page-clinic-stock").addEventListener("submit", async (e) => {
  const dispense = e.target.closest("[data-dispense-form]");
  if (dispense) {
    e.preventDefault();
    await submitDispense(dispense);
    return;
  }
  if (e.target.id !== "clinic-stock-form") return;
  e.preventDefault();
  await addStaffClinicItem(e.target);
});

document.getElementById("page-clinic-list").addEventListener("submit", async (e) => {
  const rename = e.target.closest("[data-clinic-rename]");
  if (rename) {
    e.preventDefault();
    await renameClinicItem(rename.dataset.clinicRename, rename.productName.value);
    return;
  }
  if (e.target.id !== "clinic-list-form") return;
  e.preventDefault();
  await assignClinicItem(e.target);
});

document.getElementById("page-clinic-list").addEventListener("click", async (e) => {
  const edit = e.target.closest("[data-edit-clinic-name]");
  if (edit) {
    const tr = edit.closest("tr");
    const label = tr?.querySelector("[data-clinic-name-label]");
    const form = tr?.querySelector("[data-clinic-rename]");
    if (!tr || !label || !form) return;
    label.hidden = true;
    edit.hidden = true;
    form.hidden = false;
    form.productName.focus();
    form.productName.select();
    return;
  }
  const cancel = e.target.closest("[data-cancel-clinic-name]");
  if (cancel) {
    const tr = cancel.closest("tr");
    const label = tr?.querySelector("[data-clinic-name-label]");
    const form = tr?.querySelector("[data-clinic-rename]");
    const editButton = tr?.querySelector("[data-edit-clinic-name]");
    if (label) label.hidden = false;
    if (form) form.hidden = true;
    if (editButton) editButton.hidden = false;
    return;
  }
  const button = e.target.closest("[data-del-clinic]");
  if (!button) return;
  await removeClinicStock(button.dataset.delClinic);
});

document.getElementById("page-clinic-stock").addEventListener("change", async (e) => {
  const select = e.target.closest("[data-clinic-section]");
  if (!select || !isStaff()) return;
  const row = clinicAssignedRows(sessionClinic()).find((item) => String(item.id) === String(select.dataset.clinicSection));
  if (!row) return;
  const next = externalSectionOf({ section: select.value });
  const previous = row.section;
  if (clinicItemSection(row) === next && previous) return;
  row.section = next;
  const saved = await saveClinicStock(row);
  if (saved?.error) {
    row.section = previous;
    notifyDbError(saved.error);
    persist();
    return;
  }
  if (saved?.sectionSkipped) {
    row.section = previous;
    alert(t("clinicSectionNeedSql"));
    persist();
    return;
  }
  if (saved?.row) {
    Object.assign(row, saved.row, {
      section: saved.row.section || next,
      quantity: row.quantity,
      openBoxes: saved.row.openBoxes === undefined ? row.openBoxes : saved.row.openBoxes,
      expiryDate: row.expiryDate,
    });
  }
  persist();
});

document.getElementById("page-clinic-stock").addEventListener("click", async (e) => {
  const clinicBtn = e.target.closest("[data-manager-clinic]");
  if (clinicBtn) {
    managerClinicId = clinicBtn.dataset.managerClinic;
    renderClinicStock();
    return;
  }
  const sectionBtn = e.target.closest("[data-clinic-section-tab]");
  if (sectionBtn) {
    clinicStockSection = sectionBtn.dataset.clinicSectionTab;
    renderClinicStock();
    return;
  }
  const printBtn = e.target.closest("[data-print-clinic]");
  if (printBtn) {
    printClinicStock(printBtn.dataset.printClinic);
    return;
  }
  const qtyBtn = e.target.closest("[data-save-clinic-qty]");
  if (qtyBtn) {
    await saveStaffClinicQty(qtyBtn.dataset.saveClinicQty);
    return;
  }
  const button = e.target.closest("[data-del-clinic]");
  if (!button) return;
  await removeClinicStock(button.dataset.delClinic);
});

document.getElementById("page-cleaning").addEventListener("submit", async (e) => {
  if (e.target.id !== "cleaning-form") return;
  e.preventDefault();
  await addCleaningItem(e.target);
});

document.getElementById("page-cleaning").addEventListener("click", async (e) => {
  const editBtn = e.target.closest("[data-edit-cleaning]");
  if (editBtn) {
    openEditCleaning(editBtn.dataset.editCleaning);
    return;
  }
  const deleteBtn = e.target.closest("[data-del-cleaning]");
  if (deleteBtn) await removeCleaningItem(deleteBtn.dataset.delCleaning);
});

document.getElementById("page-cleaning-withdrawals").addEventListener("submit", async (e) => {
  if (e.target.id !== "cleaning-withdraw-form") return;
  e.preventDefault();
  await addCleaningWithdrawal(e.target);
});

document.getElementById("page-cleaning-withdrawals").addEventListener("click", async (e) => {
  const button = e.target.closest("[data-del-cleaning-withdraw]");
  if (!button) return;
  await removeCleaningWithdrawal(button.dataset.delCleaningWithdraw);
});

document.getElementById("clinic-report-list").addEventListener("click", (e) => {
  const back = e.target.closest("[data-report-clinics-back]");
  if (back) {
    showClinicReports(back.dataset.reportClinicsBack);
    return;
  }
  const choice = e.target.closest("[data-report-choice]");
  if (choice) {
    if (choice.dataset.reportChoice === "dispense") showDispenseReport(choice.dataset.reportKind, choice.dataset.reportClinic);
    else showReport(choice.dataset.reportKind, choice.dataset.reportClinic);
    return;
  }
  const btn = e.target.closest("[data-report-clinic]");
  if (!btn) return;
  if (btn.dataset.reportKind === "monthly" || btn.dataset.reportKind === "yearly") {
    showClinicReportChoices(btn.dataset.reportKind, btn.dataset.reportClinic);
    return;
  }
  showReport(btn.dataset.reportKind, btn.dataset.reportClinic);
});

document.getElementById("settings-btn").addEventListener("click", () => {
  openModal(settingsDbHtml());
});

document.querySelectorAll("[data-supply-form]").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const item = {
      category: form.dataset.supplyForm === "emergency" ? "emergency" : "dental",
      itemName: data.get("itemName").trim(),
      unit: data.get("unit").trim(),
      type: data.get("type").trim(),
      supplierId: data.get("supplierId"),
      price: Number(data.get("price")),
      piecesPerBox: form.dataset.supplyForm === "emergency" ? undefined : packSize(data.get("piecesPerBox")),
      stock: form.dataset.supplyForm === "emergency" ? null : totalPieces(data.get("boxes"), data.get("pieces"), data.get("piecesPerBox")),
      minStock: form.dataset.supplyForm === "emergency" ? undefined : alertThreshold(data.get("minStock")),
      expiryDate: form.dataset.supplyForm === "emergency" ? "" : data.get("expiryDate") || "",
      damaged: form.dataset.supplyForm === "emergency" ? false : data.get("damaged") === "on",
      warehouse: "dental",
      updatedAt: todayISO(),
    };
    const result = await insertSupply(item, state.suppliers);
    if (result.error) {
      notifyDbError(result.error);
      return;
    }
    if (result.row.expiryDate === undefined) result.row.expiryDate = item.expiryDate || "";
    if (result.row.damaged === undefined) result.row.damaged = item.damaged === true;
    if (result.row.minStock === undefined) result.row.minStock = item.minStock;
    if (!result.row.warehouse) result.row.warehouse = item.warehouse || "dental";
    state.supplyItems.unshift(result.row);
    await logPrice(result.row);
    if (item.category !== "emergency" && Number(item.stock) > 0) await recordWarehouseInput(result.row, Number(item.stock));
    await recordActivity("supply_add", item.itemName);
    if (result.minStockSkipped) alert(t("minStockNeedSql"));
    if (result.packSkipped) alert(t("packNeedSql"));
    form.reset();
    persist();
  });
});

document.getElementById("vendor-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const vendor = {
    name: document.getElementById("v-name").value.trim(),
    contact: document.getElementById("v-contact").value.trim(),
    phone: document.getElementById("v-phone").value.trim(),
    email: document.getElementById("v-email").value.trim(),
    notes: document.getElementById("v-notes").value.trim(),
  };
  const result = await insertVendor(vendor);
  if (result.error || !result.row) {
    notifyDbError(result.error);
    return;
  }
  state.suppliers.unshift(result.row);
  await recordActivity("vendor_add", vendor.name);
  e.target.reset();
  persist();
});

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal").addEventListener("click", async (e) => {
  if (e.target.id === "modal") closeModal();
  const userBtn = e.target.closest("[data-user-action]");
  if (!userBtn) return;
  const password = asciiDigits(document.getElementById("admin-pass")?.value || "");
  if (!/^\d{6}$/.test(password)) {
    alert(t("passwordRule"));
    return;
  }
  const action = userBtn.dataset.userAction;
  const target = userBtn.dataset.userTarget;
  if (action !== "setpass" && action !== "rename" && target === state.session?.username) return;
  const nextPassword = action === "setpass"
    ? asciiDigits(userBtn.closest("tr")?.querySelector("[data-user-pass]")?.value || "")
    : "";
  const nextName = action === "rename"
    ? userBtn.closest("tr")?.querySelector("[data-user-name]")?.value.trim() || ""
    : "";
  if (action === "setpass" && !/^\d{6}$/.test(nextPassword)) {
    alert(t("passwordRule"));
    return;
  }
  if (action === "rename" && !nextName) {
    alert(t("usernameEmpty"));
    return;
  }
  if (action === "rename" && nextName === target) return;
  const result = await manageAppUser({
    p_actor: state.session?.username || "",
    p_password: password,
    p_action: action === "setpass" ? "set_password" : action,
    p_target: target,
    p_username: action === "setpass" ? nextPassword : nextName,
  });
  if (result.error || result.ok === false) {
    alert(userAdminMessage(result.message || result.error));
    return;
  }
  if (action === "rename" && state.session?.username === target) {
    state.session.username = result.username || nextName;
    state.session.letter = state.session.username.slice(0, 1);
    const nameEl = document.getElementById("user-name");
    const initialEl = document.getElementById("user-initial");
    if (nameEl) nameEl.textContent = state.session.username;
    if (initialEl) initialEl.textContent = state.session.letter;
    save(state);
  }
  const userAction = action === "ban" ? "user_ban" : action === "unban" ? "user_unban" : action === "reset" || action === "setpass" ? "user_reset" : action === "rename" ? "user_rename" : "";
  if (userAction) await recordActivity(userAction, action === "rename" ? `${target} → ${nextName}` : target);
  if (action === "rename") refreshLoginAccounts();
  const listPassword = action === "setpass" && target === state.session?.username ? nextPassword : password;
  if (listPassword !== password) {
    const adminPass = document.getElementById("admin-pass");
    if (adminPass) adminPass.value = listPassword;
  }
  await refreshUserTable(listPassword);
});
document.getElementById("modal").addEventListener("click", async (e) => {
  if (e.target.id !== "apply-login-names") return;
  await assignNamedAccounts();
});
document.getElementById("modal").addEventListener("change", (e) => {
  if (e.target.id !== "new-user-role") return;
  const staff = e.target.value === "staff";
  const clinicWrap = document.getElementById("new-user-clinic-wrap");
  const kindWrap = document.getElementById("new-user-kind-wrap");
  if (clinicWrap) clinicWrap.hidden = !staff;
  if (kindWrap) kindWrap.hidden = !staff;
});
document.getElementById("modal").addEventListener("submit", async (e) => {
  if (e.target.id === "user-auth-form") {
    e.preventDefault();
    const password = asciiDigits(document.getElementById("admin-pass")?.value || "");
    if (!/^\d{6}$/.test(password)) {
      alert(t("passwordRule"));
      return;
    }
    await refreshUserTable(password);
    return;
  }
  if (e.target.id === "user-create-form") {
    e.preventDefault();
    const password = asciiDigits(document.getElementById("admin-pass")?.value || "");
    if (!/^\d{6}$/.test(password)) {
      alert(t("passwordRule"));
      return;
    }
    const data = new FormData(e.target);
    const role = data.get("role");
    const result = await manageAppUser({
      p_actor: state.session?.username || "",
      p_password: password,
      p_action: "create",
      p_role: role,
      p_clinic_id: role === "staff" ? data.get("clinicId") : "",
      p_staff_kind: role === "staff" ? data.get("staffKind") : "",
    });
    if (result.error || result.ok === false) {
      alert(userAdminMessage(result.message || result.error));
      return;
    }
    await recordActivity("user_create", `${result.username} — ${role === "staff" ? (data.get("staffKind") === "nurse" ? t("roleNurse") : t("roleDoctor")) : role === "deputy" ? t("roleDeputy") : t("roleAdmin")}`);
    await refreshUserTable(password, `<p>${t("passwordOnce")}</p>`);
    return;
  }
  if (e.target.id === "request-edit-form") {
    e.preventDefault();
    await saveEditedRequest();
    return;
  }
  if (e.target.id === "clinic-names-form") {
    e.preventDefault();
    const data = new FormData(e.target);
    const names = {};
    for (const clinic of CLINICS) {
      const value = String(data.get(clinic.id) || "").trim();
      if (!value) return;
      names[clinic.id] = value;
    }
    const result = await upsertClinicNames(names);
    if (result.error) {
      notifyDbError(result.error);
      return;
    }
    state.clinicNames = names;
    await recordActivity("clinic_names", "");
    persist();
    closeModal();
    return;
  }
  if (e.target.id === "edit-item-form") {
    e.preventDefault();
    const item = state.supplyItems.find((i) => i.id === document.getElementById("edit-full-item-id").value);
    if (item) {
      item.itemName = document.getElementById("ei-name").value.trim();
      item.unit = document.getElementById("ei-unit").value.trim();
      item.type = document.getElementById("ei-type").value.trim();
      item.supplierId = document.getElementById("ei-supplier").value;
      item.price = Number(document.getElementById("ei-price").value);
      const stockInput = document.getElementById("ei-stock");
      if (stockInput) item.stock = Number(stockInput.value);
      const minInput = document.getElementById("ei-min-stock");
      if (minInput) item.minStock = alertThreshold(minInput.value);
      const expiryInput = document.getElementById("ei-expiry");
      const damagedInput = document.getElementById("ei-damaged");
      if (expiryInput) item.expiryDate = expiryInput.value || "";
      if (damagedInput) item.damaged = damagedInput.checked;
      item.updatedAt = todayISO();
      const result = await updateSupply(item, state.suppliers);
      if (result.error) {
        notifyDbError(result.error);
        return;
      }
      applySavedSupply(item, result.row || item);
      await logPrice(item);
      await recordActivity("supply_update", item.itemName);
      if (result.minStockSkipped) alert(t("minStockNeedSql"));
      persist();
    }
    closeModal();
    return;
  }
  if (e.target.id === "edit-vendor-form") {
    e.preventDefault();
    const vendor = supplierById(document.getElementById("edit-vendor-id").value);
    if (vendor) {
      vendor.name = document.getElementById("ev-name").value.trim();
      vendor.contact = document.getElementById("ev-contact").value.trim();
      vendor.phone = document.getElementById("ev-phone").value.trim();
      vendor.email = document.getElementById("ev-email").value.trim();
      vendor.notes = document.getElementById("ev-notes").value.trim();
      const result = await updateVendor(vendor);
      if (result.row) Object.assign(vendor, result.row);
      persist();
    }
    closeModal();
  }
});

document.addEventListener("click", async (e) => {
  const editItem = e.target.closest("[data-edit-item]");
  if (editItem) {
    openEditItem(editItem.dataset.editItem);
    return;
  }
  const editVendor = e.target.closest("[data-edit-vendor]");
  if (editVendor) openEditVendor(editVendor.dataset.editVendor);
  const delVendor = e.target.closest("[data-del-vendor]");
  if (delVendor) {
    if (!confirm(t("confirmDeleteVendor"))) return;
    const id = delVendor.dataset.delVendor;
    const removedVendor = state.suppliers.find((s) => s.id === id);
    await deleteVendor(id);
    state.suppliers = state.suppliers.filter((s) => s.id !== id);
    await recordActivity("vendor_delete", removedVendor?.name || "");
    persist();
    return;
  }
  const delItem = e.target.closest("[data-del-item]");
  if (delItem) {
    if (!confirm(t("confirmDeleteItem"))) return;
    const id = delItem.dataset.delItem;
    const result = await deleteSupply(id);
    if (result.error) {
      notifyDbError(result.error);
      return;
    }
    const removedItem = state.supplyItems.find((i) => String(i.id) === String(id));
    state.supplyItems = state.supplyItems.filter((i) => String(i.id) !== String(id));
    if (!state.deletedSupplyIds.includes(id)) state.deletedSupplyIds.push(id);
    await recordActivity("supply_delete", removedItem?.itemName || "");
    persist();
    return;
  }
  const delWithdraw = e.target.closest("[data-del-withdraw]");
  if (delWithdraw) {
    if (!confirm(t("confirmDeleteWithdrawal"))) return;
    const id = delWithdraw.dataset.delWithdraw;
    const clinicId = delWithdraw.dataset.delClinic;
    const withdrawn = state.withdrawals.find((w) => String(w.id) === String(id));
    const product = withdrawn ? state.supplyItems.find((p) => String(p.id) === String(withdrawn.productId)) : null;
    const result = await deleteWithdrawal(id, clinicId);
    if (result.error) {
      notifyDbError(result.error);
      return;
    }
    if (result.fromLog && product && isDental(product)) {
      const before = trackedStock(product);
      const fresh = await fetchDentalStock(product.id);
      product.stock = stockAfterMovement(before, fresh.found ? fresh.stock : null, Number(withdrawn?.quantity) || 0);
      releaseWarehouseQtyDraft(product.id);
    } else if (!result.fromLog && product && isDental(product) && trackedStock(product) != null) {
      const stockResult = await adjustDentalStock(product, Number(withdrawn.quantity) || 0);
      if (!stockResult.ok) {
        alert(stockResult.error);
        return;
      }
    }
    if (withdrawn) {
      const target = findClinicStockTarget(withdrawn.clinicId, withdrawn.productId, withdrawn.productName);
      await changeClinicStock(
        withdrawn.clinicId,
        target ? target.productId : withdrawn.productId,
        target ? target.expiryDate || "" : product?.expiryDate || "",
        -withdrawnBoxes(withdrawn.quantity, target?.piecesPerBox || product?.piecesPerBox),
        { stockId: target?.id, productName: target?.productName || withdrawn.productName, unit: target?.unit || product?.unit || "" }
      );
    }
    state.withdrawals = state.withdrawals.filter((w) => String(w.id) !== String(id));
    if (!state.deletedWithdrawalIds.includes(id)) state.deletedWithdrawalIds.push(id);
    await recordActivity("withdrawal_delete", withdrawn ? `${clinicName(withdrawn.clinicId)} — ${withdrawn.productName} — ${withdrawn.quantity}` : "");
    persist();
  }
});

function rowsToHtmlTable(rows) {
  if (!rows.length) return `<p class="empty">${t("noData")}</p>`;
  const headers = Object.keys(rows[0]);
  return table(
    headers,
    rows.map((row) => `<tr>${headers.map((h) => `<td>${row[h] ?? ""}</td>`).join("")}</tr>`)
  );
}

function cloudList(result) {
  if (!result || result.missing || result.error) return [];
  return result.rows || [];
}

function notDeletedSupply(row) {
  const ids = [row.id, row.sourceId].filter((value) => value != null && value !== "").map(String);
  return !ids.some((id) => (state.deletedSupplyIds || []).includes(id));
}

function notDeletedWithdrawal(row) {
  const ids = [row.id, row.sourceId].filter((value) => value != null && value !== "").map(String);
  return !ids.some((id) => (state.deletedWithdrawalIds || []).includes(id));
}

async function overlayCategory(tableResult, wantEmergency) {
  const other = state.supplyItems.filter((item) => isEmergency(item) !== wantEmergency);
  const cloud = cloudList(tableResult).filter(notDeletedSupply).map((row) => ({
    ...row,
    expiryDate: row.expiryDate || "",
    damaged: row.damaged === true,
  }));
  state.supplyItems = [...other, ...cloud];
}

async function overlayInventoryTables(result) {
  await ensureDentalExpiryColumns();
  await overlayCategory(result.dentalWarehouse, false);
  await overlayCategory(result.emergencySupplies, true);
}

async function mergeDuplicateClinicItems() {
  const groups = new Map();
  for (const row of state.clinicStock || []) {
    const name = normalizeSearchText(row.productName);
    if (!name) continue;
    const key = `${row.clinicId}\n${name}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  for (const rows of groups.values()) {
    if (rows.length < 2) continue;
    const ordered = rows.slice().sort((a, b) => {
      const aEmpty = a.expiryDate ? 1 : 0;
      const bEmpty = b.expiryDate ? 1 : 0;
      if (aEmpty !== bEmpty) return aEmpty - bEmpty;
      return String(a.id).localeCompare(String(b.id));
    });
    const keep = ordered[0];
    for (const extra of ordered.slice(1)) {
      const previousQty = Number(keep.quantity) || 0;
      const previousOpen = countUnits(keep.openBoxes);
      const previousExpiry = keep.expiryDate || "";
      const quantity = previousQty + (Number(extra.quantity) || 0);
      const openBoxes = previousOpen + countUnits(extra.openBoxes);
      const expiryDate = previousExpiry || extra.expiryDate || "";
      keep.quantity = quantity;
      keep.openBoxes = openBoxes;
      keep.expiryDate = expiryDate;
      const saved = await saveClinicStock(keep);
      if (saved?.error) {
        keep.quantity = previousQty;
        keep.openBoxes = previousOpen;
        keep.expiryDate = previousExpiry;
        notifyDbError(saved.error);
        return;
      }
      if (saved?.openSkipped && openBoxes !== previousOpen) {
        keep.quantity = previousQty;
        keep.openBoxes = previousOpen;
        keep.expiryDate = previousExpiry;
        alert(t("openBoxesNeedSql"));
        return;
      }
      if (saved?.row) {
        Object.assign(keep, saved.row, {
          quantity,
          openBoxes: saved.row.openBoxes === undefined ? openBoxes : saved.row.openBoxes,
          expiryDate: saved.row.expiryDate === undefined ? expiryDate : saved.row.expiryDate,
          piecesPerBox: saved.row.piecesPerBox === undefined ? keep.piecesPerBox : saved.row.piecesPerBox,
          minStock: saved.row.minStock === undefined ? keep.minStock : saved.row.minStock,
        });
      }
      const removed = await deleteClinicStock(extra.id);
      if (removed?.error) {
        notifyDbError(removed.error);
        return;
      }
      state.clinicStock = state.clinicStock.filter((row) => String(row.id) !== String(extra.id));
    }
  }
}

async function applyClinicDefaultThreshold() {
  const rows = (state.clinicStock || []).filter((row) => alertThreshold(row.minStock) !== DEFAULT_LOW_STOCK);
  for (const row of rows) {
    const previous = row.minStock;
    row.minStock = DEFAULT_LOW_STOCK;
    const saved = await saveClinicStock(row);
    if (saved?.error) {
      row.minStock = previous;
      notifyDbError(saved.error);
      return;
    }
    if (saved?.minStockSkipped) {
      row.minStock = previous;
      alert(t("minStockNeedSql"));
      return;
    }
    if (saved?.row) {
      Object.assign(row, saved.row, {
        minStock: DEFAULT_LOW_STOCK,
        quantity: row.quantity,
        piecesPerBox: saved.row.piecesPerBox === undefined ? row.piecesPerBox : saved.row.piecesPerBox,
      });
    }
  }
}

async function hydrateFromDatabase() {
  const result = await loadProcurementData();
  if (!result.connection.ok) throw new Error(result.error || result.connection.message);

  state.supplyItems = [];
  await overlayInventoryTables(result);

  const withdrawalLog = result.withdrawalLog;
  state.withdrawals = withdrawalLog && !withdrawalLog.missing && !withdrawalLog.error
    ? (withdrawalLog.rows || []).filter(notDeletedWithdrawal)
    : (result.withdrawals || []).filter(notDeletedWithdrawal);
  state.reports = result.reports || [];
  state.withdrawalArchive = (result.archiveWithdrawals || []).filter(notDeletedArchive);
  state.priceHistory = (result.archivePrices || []).filter((row) => !(state.deletedArchivePriceIds || []).includes(String(row.id)));
  state.disposals = cloudList(result.disposalLog);
  const clinicCloud = result.clinicNames;
  const clinicNames = clinicCloud && !clinicCloud.missing && !clinicCloud.error ? { ...(clinicCloud.names || {}) } : {};
  delete clinicNames.low_stock_limit;
  state.clinicNames = clinicNames;
  state.requests = cloudList(result.supplyRequests);
  state.clinicStock = cloudList(result.clinicInventory);
  await mergeDuplicateClinicItems();
  await applyClinicDefaultThreshold();
  state.externalSupplies = cloudList(result.externalSupplies);
  await removeExternalMirrorsFromWarehouse();
  state.activityLog = cloudList(result.activityLog);
  state.cleaningItems = cloudList(result.cleaningInventory);
  state.cleaningWithdrawals = cloudList(result.cleaningWithdrawals);
  state.cleaningMissing = Boolean(result.cleaningInventory?.missing || result.cleaningWithdrawals?.missing);
  state.warehouseInputs = cloudList(result.warehouseInputs);
  state.dispenses = cloudList(result.dispenses);
  state.warehouseInputsMissing = Boolean(result.warehouseInputs?.missing);
  state.dispensesMissing = Boolean(result.dispenses?.missing);
  state.warehouseKindReady = await ensureDentalWarehouseKindColumn();
  state.suppliers = result.vendors || [];

  renderAll();
  return result;
}

let dbStatusText = "";

function settingsDbHtml() {
  const fields = CLINICS.map(
    (clinic) => `<div class="full"><label>${defaultClinicName(clinic.id)}</label><input name="${clinic.id}" value="${escapeAttr(clinicName(clinic.id))}" required /></div>`
  ).join("");
  return `
    <h3>${t("clinicNames")}</h3>
    <form class="form-grid" id="clinic-names-form">
      ${fields}
      <div class="full"><button class="btn btn-primary" type="submit">${t("saveClinicNames")}</button></div>
    </form>
    ${userAdminHtml()}
    <h3>${t("hospitalData")}</h3>
    <p class="empty">${dbStatusText || t("supabaseConnected")}</p>
  `;
}

function printArchive(kind) {
  if (kind === "withdrawals") {
    const box = document.getElementById("archive-files");
    const clone = box ? box.cloneNode(true) : null;
    clone?.querySelectorAll(".archive-delete-col, [data-del-archive-year], [data-del-archive-month]").forEach((el) => el.remove());
    printHtml(clone ? clone.innerHTML : "", t("archiveWithdrawals"));
    return;
  }
  if (kind === "activity") {
    const box = document.getElementById("activity-log");
    printHtml(box ? box.innerHTML : "", t("activityLog"));
    return;
  }
  if (kind === "prices") {
    const box = document.getElementById("archive-prices-print");
    const clone = box ? box.cloneNode(true) : null;
    clone?.querySelectorAll(".archive-delete-col").forEach((el) => el.remove());
    printHtml(clone ? clone.innerHTML : "", t("archivePrices"));
    return;
  }
  if (kind === "requests") {
    const box = document.getElementById("archive-requests-files");
    printHtml(box ? box.innerHTML : "", t("archiveRequests"));
    return;
  }
  const box = document.getElementById("archive-charts-print");
  const clone = box ? box.cloneNode(true) : null;
  clone?.querySelectorAll(".archive-delete-col, button").forEach((el) => el.remove());
  printHtml(clone ? clone.innerHTML : "", t("archiveCharts"));
}

async function loadHospitalDataFromCloud() {
  try {
    const loaded = await hydrateFromDatabase();
    dbStatusText = loaded.error
      ? `${t("supabaseConnected")} — ${loaded.error}`
      : t("supabaseConnected");
  } catch (err) {
    dbStatusText = `${t("dbLoadError")}: ${err.message || err}`;
  }
}

async function startSession() {
  const name = state.session?.username || "";
  document.getElementById("user-name").textContent = name;
  document.getElementById("user-initial").textContent = name.slice(0, 1);
  showApp(true);
  renderAll();
  await loadHospitalDataFromCloud();
}

applyI18n();
refreshLoginAccounts();
if (state.session) startSession();
else showApp(false);
