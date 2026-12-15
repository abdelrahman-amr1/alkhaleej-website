import { Building2, CarFront, Compass, MessageCircle, Plane } from 'lucide-react';
import { COMPANY_INFO, Lang, UI_COPY } from '../data/content';

interface ServicesSectionProps {
  lang: Lang;
}

const SERVICE_ICONS = [CarFront, Plane, Compass, Building2];

export function ServicesSection({ lang }: ServicesSectionProps) {
  const t = UI_COPY[lang];

  return (
    <section id="services" className="border-t border-white/5 bg-obsidian-950 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            {t.services.eyebrow}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
            {t.services.title}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            {t.services.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.items.map((item, idx) => {
            const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
            const msg =
              lang === 'ar'
                ? `السلام عليكم شركة الخليج، أرغب في الاستفسار عن خدمة: ${item.title}`
                : `Hello Al-Khaleej, I would like to inquire about: ${item.title}`;
            const waUrl = `https://wa.me/${COMPANY_INFO.whatsappInternational}?text=${encodeURIComponent(msg)}`;

            return (
              <div
                key={item.title}
                className="group glass-panel flex flex-col justify-between rounded-2xl border border-white/10 p-6 transition duration-300 hover:border-gold-400/45"
              >
                <div>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400/20 to-gold-600/10 text-gold-300 ring-1 ring-gold-400/30 transition group-hover:scale-105">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{item.desc}</p>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-gold-300 transition hover:text-gold-200"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  <span>{lang === 'ar' ? 'اطلب الخدمة عبر واتساب' : 'Inquire via WhatsApp'}</span>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
