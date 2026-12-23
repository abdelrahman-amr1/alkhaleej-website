import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Globe,
  MessageCircle,
  Phone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { COMPANY_INFO, Lang, UI_COPY } from '../data/content';
import { buildGeneralWhatsappUrl } from '../utils/whatsapp';

interface MaintenancePageProps {
  lang: Lang;
  onToggleLang: () => void;
}

// Target: Jan 1, 2027 00:00:00 Cairo Time (+02:00)
const PREP_START_MS = Date.parse('2026-12-23T00:00:00+02:00');
const NEW_YEAR_TARGET_MS = Date.parse('2027-01-01T00:00:00+02:00');

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progressPct: number;
  reached: boolean;
}

function computeCountdown(nowMs: number): CountdownState {
  const diff = Math.max(0, NEW_YEAR_TARGET_MS - nowMs);
  const totalWindow = Math.max(1, NEW_YEAR_TARGET_MS - PREP_START_MS);
  const elapsed = Math.min(totalWindow, Math.max(0, nowMs - PREP_START_MS));
  const progressPct = diff === 0 ? 100 : Math.min(99.9, Math.max(2, (elapsed / totalWindow) * 100));

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    progressPct,
    reached: diff === 0,
  };
}

const SPARKLES = [
  { top: '12%', left: '10%', size: 'h-2 w-2', delay: '0s' },
  { top: '18%', left: '84%', size: 'h-2.5 w-2.5', delay: '0.7s' },
  { top: '34%', left: '20%', size: 'h-1.5 w-1.5', delay: '1.2s' },
  { top: '28%', left: '72%', size: 'h-2 w-2', delay: '0.4s' },
  { top: '65%', left: '12%', size: 'h-2.5 w-2.5', delay: '1.5s' },
  { top: '72%', left: '88%', size: 'h-2 w-2', delay: '0.9s' },
  { top: '82%', left: '26%', size: 'h-1.5 w-1.5', delay: '1.8s' },
  { top: '14%', left: '48%', size: 'h-1.5 w-1.5', delay: '0.3s' },
];

export function MaintenancePage({ lang, onToggleLang }: MaintenancePageProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() => computeCountdown(Date.now()));
  const t = UI_COPY[lang];
  const isAr = lang === 'ar';

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  const units = isAr
    ? [
        { label: 'يوم', value: pad(countdown.days) },
        { label: 'ساعة', value: pad(countdown.hours) },
        { label: 'دقيقة', value: pad(countdown.minutes) },
        { label: 'ثانية', value: pad(countdown.seconds) },
      ]
    : [
        { label: 'Days', value: pad(countdown.days) },
        { label: 'Hours', value: pad(countdown.hours) },
        { label: 'Minutes', value: pad(countdown.minutes) },
        { label: 'Seconds', value: pad(countdown.seconds) },
      ];

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-obsidian-950 text-white">
      {/* Ambient Luxury Gold & Celebration Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gold-400/15 blur-[130px]" />
        <div className="absolute -bottom-32 -start-24 h-96 w-96 rounded-full bg-gold-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -end-24 h-80 w-80 rounded-full bg-amber-300/10 blur-[110px]" />
        {/* Subtle Gold Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #d4af37 1px, transparent 1px), linear-gradient(to bottom, #d4af37 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Animated Golden Celebration Sparkles */}
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            style={{ top: s.top, left: s.left, animationDelay: s.delay }}
            className={`absolute ${s.size} animate-ping rounded-full bg-gold-300/70`}
          />
        ))}
      </div>

      {/* Top Bar */}
      <header className="relative z-10 border-b border-gold-400/15 bg-obsidian-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt={t.brandName}
              className="h-11 w-auto object-contain sm:h-12"
            />
            <div className="border-s border-gold-400/25 ps-3">
              <p className="text-sm font-bold text-gold-300">{t.brandName}</p>
              <p className="text-[11px] text-zinc-400">{t.brandTagline}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-obsidian-850 px-3.5 py-1.5 text-xs font-semibold text-gold-200 transition hover:border-gold-400 hover:bg-obsidian-800"
          >
            <Globe className="h-3.5 w-3.5 text-gold-400" />
            <span>{isAr ? 'EN' : 'عربي'}</span>
          </button>
        </div>
      </header>

      {/* Main Celebration & Maintenance Card */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="glass-panel gold-border-glow relative w-full overflow-hidden rounded-3xl p-6 text-center sm:p-10">
          {/* Decorative Corner Year Watermark */}
          <div className="pointer-events-none select-none font-display text-[76px] font-bold leading-none tracking-widest text-gold-400/[0.06] sm:text-[130px]">
            2027
          </div>

          {/* Status & Celebration Badges */}
          <div className="-mt-10 mb-5 flex flex-wrap items-center justify-center gap-2.5 sm:-mt-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-bold text-gold-200">
              <Wrench className="h-3.5 w-3.5 text-gold-400" />
              {isAr ? 'الموقع تحت الصيانة والتطوير' : 'Website Under Maintenance'}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-gradient-to-r from-gold-400/20 to-amber-500/15 px-4 py-1.5 text-xs font-bold text-gold-200">
              <Sparkles className="h-3.5 w-3.5 animate-pulse text-gold-300" />
              {isAr ? 'استعداداً لاحتفالات رأس السنة 2027' : 'Preparing for New Year 2027'}
            </span>
          </div>

          {/* Festive Headline */}
          <p className="font-display text-sm font-semibold uppercase tracking-[0.28em] text-gold-400 sm:text-base">
            HAPPY NEW YEAR 2027
          </p>
          <h1 className="mt-2 text-2xl font-extrabold leading-snug text-white sm:text-4xl">
            {isAr ? (
              <>
                نستعد لانطلاقة استثنائية في{' '}
                <span className="gold-gradient-text">احتفالات رأس السنة 2027</span>
              </>
            ) : (
              <>
                Gearing Up for{' '}
                <span className="gold-gradient-text">New Year 2027 Celebrations</span>
              </>
            )}
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            {isAr
              ? 'نقوم حالياً بتحديث الموقع وتجهيز باقات وأسطول 2027 الفاخر ليليق بضيوفنا. الحجز وخدمة العملاء مستمران على مدار الساعة عبر واتساب والهاتف.'
              : 'We are currently upgrading our platform and preparing our exclusive 2027 luxury fleet and celebration offers. Bookings & 24/7 concierge remain fully available via WhatsApp and phone.'}
          </p>

          {/* Live Countdown Timer to 1/1/2027 */}
          <div className="mt-8">
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-gold-300 sm:text-sm">
              <CalendarClock className="h-4 w-4 text-gold-400" />
              <span>
                {countdown.reached
                  ? isAr
                    ? 'كل عام وأنتم بخير — عام سعيد 2027!'
                    : 'Happy New Year 2027!'
                  : isAr
                    ? 'العد التنازلي حتى يوم 1 / 1 / 2027'
                    : 'Countdown to January 1, 2027'}
              </span>
            </div>

            <div className="mx-auto grid max-w-xl grid-cols-4 gap-2.5 sm:gap-4">
              {units.map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-gold-400/25 bg-obsidian-900/90 px-2 py-3.5 shadow-inner sm:px-4 sm:py-5"
                >
                  <div
                    dir="ltr"
                    className="gold-gradient-text font-display text-2xl font-extrabold tabular-nums sm:text-4xl"
                  >
                    {unit.value}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-zinc-400 sm:text-xs">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Progress / Loading Bar Leading to Jan 1 */}
          <div className="mx-auto mt-7 max-w-xl text-start">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-zinc-300">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-gold-400" />
                {isAr
                  ? 'جاري تجهيز الموقع وتحديث الأسطول لـ 1 / 1 / 2027'
                  : 'Preparing 2027 Launch & Fleet Updates (Target: Jan 1)'}
              </span>
              <span dir="ltr" className="font-mono text-gold-300">
                {countdown.progressPct.toFixed(1)}%
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full border border-gold-400/25 bg-obsidian-900 p-0.5">
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200 transition-all duration-700"
                style={{ width: `${countdown.progressPct}%` }}
              >
                <span className="absolute inset-0 animate-pulse rounded-full bg-white/20" />
              </div>
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-zinc-500">
              <span>{isAr ? 'جاري التجهيز والصيانة' : 'In Maintenance'}</span>
              <span dir="ltr">01 / 01 / 2027</span>
            </div>
          </div>

          {/* 24/7 Booking & Contact CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={buildGeneralWhatsappUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-6 py-3 text-sm font-bold text-obsidian-950 shadow-gold transition hover:brightness-110 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {isAr ? 'الحجز الفوري عبر واتساب (24/7)' : 'Instant WhatsApp Booking (24/7)'}
              </span>
            </a>

            <a
              href={`tel:+${COMPANY_INFO.whatsappInternational}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold-400/35 bg-obsidian-850 px-6 py-3 text-sm font-semibold text-gold-200 transition hover:border-gold-400 hover:bg-obsidian-800 sm:w-auto"
            >
              <Phone className="h-4 w-4 text-gold-400" />
              <span dir="ltr">{COMPANY_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gold-400/10 py-4 text-center text-xs text-zinc-500">
        {isAr
          ? `شركة الخليج للخدمات السياحية وإيجار السيارات • ${COMPANY_INFO.addressAr}`
          : `Al-Khaleej Tourism & VIP Car Rental • ${COMPANY_INFO.addressEn}`}
      </footer>
    </div>
  );
}
