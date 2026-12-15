import { Award, Clock, ShieldCheck, Users } from 'lucide-react';
import { Lang, UI_COPY } from '../data/content';

interface AboutSectionProps {
  lang: Lang;
}

const ICONS = [ShieldCheck, Award, Clock, Users];

export function AboutSection({ lang }: AboutSectionProps) {
  const t = UI_COPY[lang];

  return (
    <section id="about" className="relative border-t border-white/5 bg-obsidian-900 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Narrative */}
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              {t.about.eyebrow}
            </span>
            <h2 className="mt-3 text-2xl font-extrabold leading-snug text-white sm:text-4xl">
              {t.about.title}
            </h2>
            <div className="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-gold-400 to-gold-600" />

            <p className="mt-6 text-base leading-relaxed text-zinc-300">{t.about.p1}</p>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">{t.about.p2}</p>

            <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-gold-400/25 bg-obsidian-850 px-5 py-3.5">
              <img src="/images/logo.png" alt="Al-Khaleej" className="h-9 w-auto object-contain" />
              <div className="text-xs">
                <p className="font-bold text-gold-300">
                  {lang === 'ar' ? 'معتمد لدى رجال الأعمال وضيوف الخليج' : 'Trusted by Executives & GCC Guests'}
                </p>
                <p className="text-zinc-400">
                  {lang === 'ar' ? '28 شارع السودان، الجيزة — مصر' : '28 El Sudan St, Giza — Egypt'}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Pillars */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {t.about.pillars.map((pillar, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <div
                  key={pillar.title}
                  className="glass-panel gold-border-glow rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-gold-400/50"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
