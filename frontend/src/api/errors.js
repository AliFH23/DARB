const MESSAGES = {
  'Invalid email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'Email is already registered': 'هذا البريد الإلكتروني مسجّل مسبقاً.',
  'Your account has been suspended': 'تم إيقاف حسابك. تواصل مع فريق دَرْب.',
  'Authentication required': 'يجب تسجيل الدخول أولاً.',
  'Validation failed': 'تحقّق من البيانات المدخلة.',
  'You do not have permission to perform this action': 'لا تملك صلاحية لتنفيذ هذا الإجراء.',
  'A truck with this plate number already exists': 'رقم اللوحة مسجّل لشاحنة أخرى.',
  'A category with this name already exists': 'يوجد تصنيف بهذا الاسم.',
  'Selected category does not exist': 'التصنيف المختار غير موجود.',
  'Cannot delete a category that is used by trucks or shipments':
    'لا يمكن حذف تصنيف مستخدم في شاحنات أو شحنات.',
  'You have already placed a bid on this shipment': 'قدّمت عرضاً على هذه الشحنة مسبقاً.',
  'This shipment is no longer accepting bids': 'هذه الشحنة لم تعد تستقبل عروضاً.',
  'You cannot bid on your own shipment': 'لا يمكنك تقديم عرض على شحنتك.',
  'Please select one of your own trucks': 'اختر شاحنة من شاحناتك.',
  'The selected truck is inactive': 'الشاحنة المختارة غير مفعّلة.',
  'The selected truck type does not match the required category':
    'نوع الشاحنة لا يطابق النوع المطلوب للشحنة.',
  'Only pending shipments can be edited': 'يمكن تعديل الشحنات المعلّقة فقط.',
  'This shipment has already been assigned or closed': 'هذه الشحنة أُسندت أو أُغلقت مسبقاً.',
  'Only pending bids can be accepted': 'يمكن قبول العروض المعلّقة فقط.',
  'Only pending bids can be withdrawn': 'يمكن سحب العروض المعلّقة فقط.',
  'Too many failed attempts. Ask the shipper to generate a new OTP.':
    'محاولات خاطئة كثيرة. اطلب من صاحب الشحنة رمزاً جديداً.',
  'Current password is incorrect': 'كلمة المرور الحالية غير صحيحة.',
  'Image must be 2MB or smaller': 'حجم الصورة يجب ألا يتجاوز 2 ميغابايت.',
  'Only JPG, PNG and WEBP images are allowed': 'الصيغ المسموحة: JPG وPNG وWEBP.',
  'Admin accounts cannot be suspended': 'لا يمكن إيقاف حسابات المدراء.',
  'You cannot change your own status': 'لا يمكنك تغيير حالة حسابك.',
  'Accepted bids cannot be changed. Manage the shipment instead.':
    'لا يمكن تعديل عرض مقبول. أدِر الشحنة نفسها بدلاً من ذلك.',
  'This record already exists': 'هذا السجل موجود مسبقاً.',
  'Shipment not found': 'الشحنة غير موجودة.',
  'Category not found': 'التصنيف غير موجود.',
  'Truck not found': 'الشاحنة غير موجودة.',
  'Bid not found': 'العرض غير موجود.',
  'User not found': 'المستخدم غير موجود.',
    'Too many login attempts. Try again in 15 minutes.': 'محاولات دخول كثيرة. حاول بعد 15 دقيقة.',
  'Too many accounts created. Try again later.': 'أُنشئت حسابات كثيرة من هذا الجهاز. حاول لاحقاً.',
  'Too many delivery code attempts. Try again later.': 'محاولات كثيرة لرمز التسليم. حاول بعد قليل.',
  'Too many requests. Slow down and try again shortly.': 'طلبات كثيرة. انتظر قليلاً ثم حاول مجدداً.',
    'Request origin is not allowed': 'تم رفض الطلب لأنه صادر من مصدر غير موثوق.',
    'The uploaded file is not a valid image': 'الملف المرفوع ليس صورة صالحة.',  
};

const PATTERNS = [
  [/^Invalid OTP\. (\d+)/, (match) => `رمز التسليم غير صحيح. المحاولات المتبقية: ${match[1]}.`],
  [/^Cannot change shipment status/, () => 'لا يمكن نقل الشحنة إلى هذه الحالة.'],
  [/^Truck capacity \((\d+) kg\)/, (match) => `حمولة الشاحنة (${match[1]} كغ) أقل من وزن البضاعة.`],
];

const STATUS_FALLBACKS = {
  400: 'الطلب غير صالح.',
  401: 'انتهت الجلسة. سجّل دخولك من جديد.',
  403: 'لا تملك صلاحية الوصول.',
  404: 'العنصر المطلوب غير موجود.',
  409: 'يتعارض هذا الطلب مع بيانات موجودة.',
  429: 'محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.',
};

export const getErrorMessage = (error) => {
  if (!error?.response) {
    return 'تعذّر الاتصال بالخادم. تحقّق من اتصالك وحاول مجدداً.';
  }

  const { status, data } = error.response;
  const message = data?.message;

  if (message && MESSAGES[message]) {
    return MESSAGES[message];
  }

  for (const [pattern, translate] of PATTERNS) {
    const match = message?.match(pattern);
    if (match) return translate(match);
  }

  return STATUS_FALLBACKS[status] ?? 'حدث خطأ غير متوقع. حاول مرة أخرى.';
};

export const getFieldErrors = (error) => {
  const errors = error?.response?.data?.errors ?? [];
  return Object.fromEntries(errors.map(({ field }) => [field, 'قيمة غير صالحة']));
};