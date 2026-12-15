import { useState } from 'react';
import { Globe, Menu, MessageCircle, X } from 'lucide-react';
import { Lang, UI_COPY } from '../data/content';
import { buildGeneralWhatsappUrl } from '../utils/whatsapp';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
}

export function Navbar({ lang, onToggleLang }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const t = UI_COPY[lang];

  const links = [
    { href: '#home', label: t.nav.home },
    { href: '#menu', label: t.nav.menu },
    { href: '#about', label: t.nav.about },
    { href: '#services', label: t.nav.services },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-gold-400/15 bg-obsidian-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a href="#home" className="flex items-center gap-3 group">
          <img
            src="/images/logo.png"
            alt={t.brandName}
            className="h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-12"
          />
          <div className="hidden border-s border-gold-400/25 ps-3 sm:block">
            <p className="text-sm font-bold tracking-wide text-gold-300">{t.brandName}</p>
            <p className="text-[11px] text-zinc-400 line-clamp-1">{t.brandTagline}</p>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-zinc-300 transition-colors hover:text-gold-300"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle language"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-obsidian-850 px-3 py-1.5 text-xs font-semibold text-gold-200 transition hover:border-gold-400 hover:bg-obsidian-800"
          >
            <Globe className="h-3.5 w-3.5 text-gold-400" />
            <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          <a
            href={buildGeneralWhatsappUrl(lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2 text-xs font-bold text-obsidian-950 shadow-gold transition hover:brightness-110 sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.nav.bookNow}</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-obsidian-850 p-2 text-zinc-200 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-gold-400/15 bg-obsidian-900/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-3">
            {links.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-white/5 hover:text-gold-300"
              >
                {item.label}
              </a>
            ))}
            <a
              href={buildGeneralWhatsappUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-3 text-sm font-bold text-obsidian-950"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t.nav.bookNow}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
