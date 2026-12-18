import { Check, Copy, ExternalLink, Instagram, MapPin, MessageCircle, Phone, UserCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { COMPANY_INFO, Lang, UI_COPY } from '../data/content';
import { FleetCar } from '../data/fleet';
import { buildFormWhatsappUrl, formatPrice } from '../utils/whatsapp';

interface ContactSectionProps {
  lang: Lang;
  cars: FleetCar[];
}

export function ContactSection({ lang, cars }: ContactSectionProps) {
  const t = UI_COPY[lang];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [carChoice, setCarChoice] = useState<string>('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(COMPANY_INFO.phoneDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;
    const url = buildFormWhatsappUrl({
      lang,
      name,
      phone,
      car: carChoice || t.contact.form.anyCar,
      date,
      notes,
    });
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (!popup) {
      window.location.href = url;
    }
  };

  return (
    <section id="contact" className="border-t border-white/5 bg-obsidian-900 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Quick Booking Form */}
          <div className="glass-panel gold-border-glow rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              {t.contact.eyebrow}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              {t.contact.title}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">{t.contact.subtitle}</p>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  {t.contact.form.name}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.contact.form.namePlaceholder}
                  className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-gold-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  {t.contact.form.phone}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.contact.form.phonePlaceholder}
                  className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-gold-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  {t.contact.form.car}
                </label>
                <select
                  value={carChoice}
                  onChange={(e) => setCarChoice(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 text-sm text-white outline-none transition focus:border-gold-400"
                >
                  <option value="">{t.contact.form.anyCar}</option>
                  {cars.map((c) => {
                    const label = `${lang === 'ar' ? c.nameAr : c.nameEn} (${c.year}) — ${formatPrice(c, lang)}`;
                    return (
                      <option key={c.id} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  {t.contact.form.date}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 text-sm text-white outline-none transition focus:border-gold-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
                  {t.contact.form.service}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.contact.form.servicePlaceholder}
                  className="w-full rounded-xl border border-white/10 bg-obsidian-950 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-gold-400"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>{t.contact.form.submit}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Direct Contact Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-obsidian-950 p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="text-xl font-extrabold text-white">{t.contact.infoTitle}</h3>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl bg-gold-400/15 p-2.5 text-gold-300">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">{t.contact.managerLabel}</p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      {lang === 'ar' ? COMPANY_INFO.managerAr : COMPANY_INFO.managerEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">{t.contact.phoneLabel}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:${COMPANY_INFO.phoneInternationalDisplay.replace(/\s+/g, '')}`}
                        dir="ltr"
                        className="inline-block text-base font-extrabold text-gold-300 hover:underline"
                      >
                        {COMPANY_INFO.phoneDisplay} ({COMPANY_INFO.phoneInternationalDisplay})
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-obsidian-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 transition hover:border-gold-400/50 hover:text-gold-200"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>{lang === 'ar' ? 'تم النسخ' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl bg-gold-400/15 p-2.5 text-gold-300">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">{t.contact.addressLabel}</p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      {lang === 'ar' ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
                    </p>
                    <a
                      href={COMPANY_INFO.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 hover:underline"
                    >
                      <span>{t.contact.openMap}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="mb-3 text-xs font-semibold text-zinc-400">{t.contact.socialLabel}</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={COMPANY_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-obsidian-900 px-4 py-2.5 text-xs font-bold text-white transition hover:border-gold-400/50 hover:text-gold-300"
                >
                  <Instagram className="h-4 w-4 text-pink-400" />
                  <span dir="ltr">{COMPANY_INFO.instagramHandle}</span>
                </a>

                <a
                  href={COMPANY_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-obsidian-900 px-4 py-2.5 text-xs font-bold text-white transition hover:border-gold-400/50 hover:text-gold-300"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-blue-500 text-[10px] font-black text-white">
                    f
                  </span>
                  <span dir="ltr">{COMPANY_INFO.facebookHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
