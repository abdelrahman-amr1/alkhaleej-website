import { ArrowUpDown, Eye, MessageCircle, Search, ShieldCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Lang, UI_COPY } from '../data/content';
import { CarCategory, FleetCar } from '../data/fleet';
import { buildCarWhatsappUrl, formatPrice } from '../utils/whatsapp';
import { CarDetailModal } from './CarDetailModal';

interface FleetMenuSectionProps {
  lang: Lang;
  cars: FleetCar[];
}

export function FleetMenuSection({ lang, cars }: FleetMenuSectionProps) {
  const t = UI_COPY[lang];
  const [activeTab, setActiveTab] = useState<CarCategory>('all');
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, number>>({});
  const [modalCar, setModalCar] = useState<FleetCar | null>(null);

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cars.filter((car) => {
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'egp' && car.tier === 'egp') ||
        (activeTab === 'vip' && car.tier === 'vip') ||
        car.category === activeTab;

      if (!matchesTab) return false;
      if (!q) return true;

      return (
        car.nameAr.toLowerCase().includes(q) ||
        car.nameEn.toLowerCase().includes(q) ||
        car.brand.toLowerCase().includes(q) ||
        String(car.year).includes(q)
      );
    });

    return [...list].sort((a, b) =>
      sortAsc ? a.sortOrderScore - b.sortOrderScore : b.sortOrderScore - a.sortOrderScore
    );
  }, [cars, activeTab, search, sortAsc]);

  return (
    <section id="menu" className="relative border-t border-white/5 bg-obsidian-950 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              {t.menu.eyebrow}
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
              {t.menu.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {t.menu.subtitle}
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-[260px]">
              <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.menu.searchPlaceholder}
                className="w-full rounded-full border border-white/10 bg-obsidian-850 py-2.5 pe-4 ps-10 text-xs text-white placeholder-zinc-500 outline-none transition focus:border-gold-400 sm:text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setSortAsc((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/30 bg-obsidian-850 px-4 py-2.5 text-xs font-semibold text-gold-200 transition hover:border-gold-400"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-gold-400" />
              <span>{sortAsc ? t.menu.sortAsc : t.menu.sortDesc}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {t.menu.tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as CarCategory)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold'
                    : 'border border-white/10 bg-obsidian-900 text-zinc-300 hover:border-gold-400/40 hover:text-white'
                }`}
              >
                {tab.id === 'all' ? `${lang === 'ar' ? 'الكل' : 'All'} (${cars.length})` : tab.label}
              </button>
            );
          })}
        </div>

        {/* Fleet Grid */}
        {filteredCars.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-white/10 bg-obsidian-900/70 p-12 text-center">
            <p className="text-base text-zinc-300">{t.menu.emptyText}</p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                setSearch('');
              }}
              className="mt-4 rounded-full bg-gold-400 px-6 py-2.5 text-xs font-bold text-obsidian-950"
            >
              {t.menu.resetFilters}
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCars.map((car) => {
              const vIdx = selectedVariants[car.id] ?? 0;
              const currentVariant = car.variants[vIdx] ?? car.variants[0];
              const badgeText = lang === 'ar' ? car.badgeAr : car.badgeEn;
              const carTitle = lang === 'ar' ? car.nameAr : car.nameEn;
              const variantLabel =
                lang === 'ar' ? currentVariant.labelAr : currentVariant.labelEn;

              return (
                <article
                  key={car.id}
                  className="group glass-panel flex flex-col overflow-hidden rounded-3xl border border-white/10 transition duration-300 hover:-translate-y-1 hover:border-gold-400/45 hover:shadow-gold"
                >
                  {/* Image Header */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-obsidian-900">
                    <img
                      src={currentVariant.image}
                      alt={carTitle}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/85 via-transparent to-obsidian-950/35" />

                    {/* Top Badges */}
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      {badgeText ? (
                        <span className="rounded-full border border-gold-400/40 bg-obsidian-950/80 px-3 py-1 text-[11px] font-bold text-gold-300 backdrop-blur-md">
                          {badgeText}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                        {car.year}
                      </span>
                    </div>

                    {/* Variant Dots / Switcher */}
                    {car.variants.length > 1 && (
                      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-1.5">
                        {car.variants.map((variant, idx) => (
                          <button
                            key={variant.image}
                            type="button"
                            onClick={() =>
                              setSelectedVariants((prev) => ({ ...prev, [car.id]: idx }))
                            }
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition ${
                              idx === vIdx
                                ? 'bg-gold-400 text-obsidian-950'
                                : 'bg-obsidian-950/75 text-zinc-200 hover:bg-obsidian-900'
                            }`}
                          >
                            {lang === 'ar' ? variant.labelAr : variant.labelEn}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-extrabold text-white">{carTitle}</h3>
                          <p className="text-xs text-zinc-400">
                            {car.brand} • {variantLabel}
                          </p>
                        </div>

                        {/* Price Tag */}
                        <div className="shrink-0 text-end">
                          <p className="text-xl font-black gold-gradient-text">
                            {formatPrice(car, lang)}
                          </p>
                          <p className="text-[11px] text-zinc-400">{t.menu.perDay}</p>
                        </div>
                      </div>

                      {/* Driver Included Strip */}
                      <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.menu.driverNote}</span>
                      </div>

                      {/* Specs */}
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300">
                          <Users className="h-3 w-3 text-gold-400" />
                          {car.seats} {lang === 'ar' ? 'ركاب' : 'Seats'}
                        </span>
                        {(lang === 'ar' ? car.specsAr : car.specsEn).slice(0, 2).map((spec) => (
                          <span
                            key={spec}
                            className="rounded-lg bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 grid grid-cols-5 gap-2">
                      <a
                        href={buildCarWhatsappUrl(car, lang, variantLabel)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" />
                        <span>{t.menu.bookCarBtn}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setModalCar(car)}
                        className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-gold-400/30 bg-obsidian-850 px-2.5 py-2.5 text-xs font-bold text-gold-200 transition hover:border-gold-400 hover:bg-obsidian-800"
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.menu.detailsBtn}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Detail & Custom Booking Modal */}
      {modalCar && (
        <CarDetailModal
          car={modalCar}
          initialVariantIndex={selectedVariants[modalCar.id] ?? 0}
          lang={lang}
          onClose={() => setModalCar(null)}
        />
      )}
    </section>
  );
}
