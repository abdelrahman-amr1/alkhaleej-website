import { MessageCircle } from 'lucide-react';
import { COMPANY_INFO, Lang, UI_COPY } from '../data/content';
import { buildGeneralWhatsappUrl } from '../utils/whatsapp';

interface FooterProps {
  lang: Lang;
  onOpenAdmin?: () => void;
}

export function Footer({ lang, onOpenAdmin }: FooterProps) {
  const t = UI_COPY[lang];
  const year = new Date().getFullYear();

  return (
    <>
      <footer className="border-t border-gold-400/15 bg-obsidian-950 pt-10 pb-24 sm:pb-14">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:pe-48 sm:text-start lg:px-8 lg:pe-52">
          <div className="flex items-center gap-3">
            <img src="/images/logo.png" alt={t.brandName} className="h-10 w-auto object-contain" />
            <div>
              <p className="text-sm font-bold text-gold-300">{t.footer.company}</p>
              <p className="text-xs text-zinc-400">
                {lang === 'ar' ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 sm:items-end">
            <p className="text-xs text-zinc-500">
              © {year} {t.brandName} — {t.footer.rights}
            </p>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-[11px] font-medium text-zinc-600 transition hover:text-gold-400"
              >
                {lang === 'ar' ? 'لوحة إدارة الأسطول' : 'Fleet Admin Panel'}
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Concierge Button */}
      <a
        href={buildGeneralWhatsappUrl(lang)}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 end-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3.5 text-xs font-extrabold text-white shadow-2xl ring-2 ring-emerald-300/30 transition duration-300 hover:scale-105 sm:text-sm"
      >
        <MessageCircle className="h-5 w-5" />
        <span>{t.footer.floatingWa}</span>
      </a>
    </>
  );
}
