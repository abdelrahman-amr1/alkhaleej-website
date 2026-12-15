import { COMPANY_INFO, Lang } from '../data/content';
import { FleetCar } from '../data/fleet';

export function formatPrice(car: FleetCar, lang: Lang): string {
  if (car.currency === 'USD') {
    return `$${car.priceValue}`;
  }
  const num = car.priceValue.toLocaleString('en-US');
  return lang === 'ar' ? `${num} ج.م` : `${num} EGP`;
}

export function buildWhatsappUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${COMPANY_INFO.whatsappInternational}&text=${encodeURIComponent(
    message
  )}`;
}

export function buildCarWhatsappUrl(
  car: FleetCar,
  lang: Lang,
  variantLabel?: string,
  serviceType?: string
): string {
  const price = formatPrice(car, lang);
  const message =
    lang === 'ar'
      ? [
          'السلام عليكم أ/ محمد معتز،',
          'أرغب في الاستفسار / الحجز من موقع شركة الخليج:',
          `• السيارة: ${car.nameAr} (${car.year})`,
          variantLabel ? `• اللون/الفئة: ${variantLabel}` : null,
          `• السعر المعلن: ${price} / يوم (شامل السائق داخل القاهرة)`,
          serviceType ? `• نوع الخدمة: ${serviceType}` : null,
        ]
          .filter(Boolean)
          .join('\n')
      : [
          'Hello Mr. Mohamed Motaaz,',
          'I would like to inquire / book from Al-Khaleej website:',
          `• Vehicle: ${car.nameEn} (${car.year})`,
          variantLabel ? `• Option/Color: ${variantLabel}` : null,
          `• Listed Rate: ${price} / day (Chauffeur included in Cairo)`,
          serviceType ? `• Service Type: ${serviceType}` : null,
        ]
          .filter(Boolean)
          .join('\n');

  return buildWhatsappUrl(message);
}

export function buildGeneralWhatsappUrl(lang: Lang): string {
  const msg =
    lang === 'ar'
      ? 'السلام عليكم شركة الخليج، أرغب في الاستفسار عن حجز سيارة.'
      : 'Hello Al-Khaleej, I would like to inquire about booking a vehicle.';
  return buildWhatsappUrl(msg);
}

export function buildFormWhatsappUrl(params: {
  lang: Lang;
  name: string;
  phone: string;
  car: string;
  date: string;
  notes: string;
}): string {
  const { lang, name, phone, car, date, notes } = params;
  const msg =
    lang === 'ar'
      ? [
          'طلب حجز جديد من موقع شركة الخليج:',
          `• الاسم: ${name || 'غير محدد'}`,
          `• رقم التواصل: ${phone || 'غير محدد'}`,
          `• السيارة المطلوبة: ${car}`,
          date ? `• التاريخ: ${date}` : null,
          notes ? `• ملاحظات: ${notes}` : null,
        ]
          .filter(Boolean)
          .join('\n')
      : [
          'New Booking Request from Al-Khaleej Website:',
          `• Name: ${name || 'Not specified'}`,
          `• Contact Phone: ${phone || 'Not specified'}`,
          `• Requested Vehicle: ${car}`,
          date ? `• Date: ${date}` : null,
          notes ? `• Notes: ${notes}` : null,
        ]
          .filter(Boolean)
          .join('\n');

  return buildWhatsappUrl(msg);
}
