import { useState } from 'react';
import { ArrowDownLeft, ArrowDownRight, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { Lang, UI_COPY } from '../data/content';
import { buildGeneralWhatsappUrl } from '../utils/whatsapp';

interface HeroProps {
  lang: Lang;
}

const SHOWCASE_SLIDES = [
  {
    src: '/images/cars/rr-vogue-2026-front.jpg',
    titleAr: 'رانج روفر فوج 2026',
    titleEn: 'Range Rover Vogue 2026',
    tagAr: '$500 / يوم • فئة ملكية',
    tagEn: '$500 / day • Royal Class',
  },
  {
    src: '/images/cars/g63-2022-black.jpg',
    titleAr: 'مرسيدس G63 AMG',
    titleEn: 'Mercedes-AMG G63',
    tagAr: '$500 / يوم • متاح 3 ألوان',
    tagEn: '$500 / day • 3 Colors',
  },
  {
    src: '/images/cars/land-cruiser-2024.jpg',
    titleAr: 'تويوتا لاند كروزر 2024',
    titleEn: 'Toyota Land Cruiser 2024',
    tagAr: '$275 / يوم • اختيار ضيوف الخليج',
    tagEn: '$275 / day • Gulf Favorite',
  },
  {
    src: '/images/cars/s450-2021.jpg',
    titleAr: 'مرسيدس S450',
    titleEn: 'Mercedes-Benz S450',
    tagAr: '$200 / يوم • رجال الأعمال',
    tagEn: '$200 / day • Executive',
  },
];

export function Hero({ lang }: HeroProps) {
  const t = UI_COPY[lang];
  const [slideIdx, setSlideIdx] = useState(0);
  const current = SHOWCASE_SLIDES[slideIdx];
  const ArrowIcon = lang === 'ar' ? ArrowDownLeft : ArrowDownRight;

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-obsidian-950 pt-28 pb-16 sm:pt-36 sm:pb-24"
    >
      {/* Ambient Radial Gold Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 start-1/2 h-[540px] w-[780px] -translate-x-1/2 rounded-full bg-gold-400/10 blur-[140px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Copy Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-gold-300">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            <span>{t.hero.eyebrow}</span>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.3rem] lg:leading-[1.18]">
            <span>{t.hero.titleLine1}</span>
            <span className="mt-2 block gold-gradient-text">{t.hero.titleLine2}</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {t.hero.subtitle}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#menu"
              className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-7 py-3.5 text-sm font-extrabold text-obsidian-950 shadow-gold transition duration-300 hover:scale-[1.02] hover:shadow-gold-lg"
            >
              <span>{t.hero.ctaMenu}</span>
              <ArrowIcon className="h-4 w-4" />
            </a>

            <a
              href={buildGeneralWhatsappUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-gold-400/40 bg-obsidian-850 px-6 py-3.5 text-sm font-bold text-gold-200 transition hover:border-gold-400 hover:bg-obsidian-800"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              <span>{t.hero.ctaWhatsapp}</span>
            </a>
          </div>

          {/* KPI Stats */}
          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-8">
            {t.hero.stats.map((st) => (
              <div key={st.label}>
                <p className="text-2xl font-extrabold gold-gradient-text sm:text-3xl">{st.value}</p>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">{st.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Luxury Visual Column */}
        <div className="lg:col-span-6">
          <div className="gold-border-glow relative overflow-hidden rounded-3xl bg-obsidian-900 p-2.5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-obsidian-950">
              <img
                src={current.src}
                alt={lang === 'ar' ? current.titleAr : current.titleEn}
                className="h-full w-full object-cover transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/15 to-transparent" />

              {/* Floating Badge */}
              <div className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-obsidian-950/80 px-3.5 py-1.5 text-xs font-semibold text-gold-200 backdrop-blur-md">
                <ShieldCheck className="h-4 w-4 text-gold-400" />
                <span>{lang === 'ar' ? 'الأسطول الرسمي المعتمد' : 'Verified Official Fleet'}</span>
              </div>

              {/* Caption */}
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-lg font-extrabold text-white sm:text-xl">
                    {lang === 'ar' ? current.titleAr : current.titleEn}
                  </p>
                  <p className="text-xs font-semibold text-gold-300 sm:text-sm">
                    {lang === 'ar' ? current.tagAr : current.tagEn}
                  </p>
                </div>
                <a
                  href="#menu"
                  className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-gold-400 hover:text-obsidian-950"
                >
                  {lang === 'ar' ? 'عرض كل المنيو' : 'Full Menu'}
                </a>
              </div>
            </div>

            {/* Thumbnail Switcher */}
            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {SHOWCASE_SLIDES.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`group relative overflow-hidden rounded-xl border transition ${
                    idx === slideIdx
                      ? 'border-gold-400 ring-1 ring-gold-400/60'
                      : 'border-white/10 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={s.src}
                    alt={lang === 'ar' ? s.titleAr : s.titleEn}
                    className="h-14 w-full object-cover sm:h-16"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
