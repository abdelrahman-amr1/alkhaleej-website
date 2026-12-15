# شركة الخليج لخدمات رجال الأعمال والسياحة وإيجار السيارات
**Al-Khaleej Business, Tourism & VIP Car Rental Services**

## التشغيل محلياً
```bash
npm install
npm run dev
```

## بناء النسخة النهائية للنشر
```bash
npm run build
```
يتم إنشاء ملفات الموقع الجاهزة بالكامل داخل مجلد `dist/`.

## النشر المجاني على Netlify (`alkhaleej.netlify.app`)
1. ادخل على [app.netlify.com](https://app.netlify.com).
2. **الطريقة الأسرع (بدون إعدادات):** اسحب مجلد `dist/` وأفلته في **Netlify Drop**، ثم من **Site configuration -> Change site name** اكتب `alkhaleej` ليصبح الرابط الرسمي: `https://alkhaleej.netlify.app`.
3. **أو عبر GitHub:** ارفع هذا المشروع إلى مستودع على حسابك في GitHub ثم اربطه في Netlify (إعدادات البناء `npm run build` والمجلد `dist` مضبوطة تلقائياً في `netlify.toml`).
