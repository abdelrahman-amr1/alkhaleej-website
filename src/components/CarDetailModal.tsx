import { CheckCircle2, MessageCircle, ShieldCheck, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Lang, UI_COPY } from '../data/content';
import { FleetCar } from '../data/fleet';
import { buildCarWhatsappUrl, formatPrice } from '../utils/whatsapp';

interface CarDetailModalProps {
  car: FleetCar;
  initialVariantIndex: number;
  lang: Lang;
  onClose: () => void;
}

export function CarDetailModal({
  car,
  initialVariantIndex,
  lang,
  onClose,
}: CarDetailModalProps) {
  const t = UI_COPY[lang];
  const [variantIndex, setVariantIndex] = useState(initialVariantIndex);
  const serviceOptions = [
    t.menu.tripCairo,
    t.menu.tripAirport,
    t.menu.tripOutside,
    t.menu.tripCorporate,
  ];
  const [selectedService, setSelectedService] = useState<string>(serviceOptions[0]);

  const currentVariant = car.variants[variantIndex] ?? car.variants[0];
  const variantLabel = lang === 'ar' ? currentVariant.labelAr : currentVariant.labelEn;
  const carName = lang === 'ar' ? car.nameAr : car.nameEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel gold-border-glow relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gold-400">
              {t.menu.modalTitle}
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              {carName} ({car.year})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full border border-white/10 bg-obsidian-850 p-2 text-zinc-300 transition hover:border-gold-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {/* Image Preview */}
          <div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian-950">
              <img
                src={currentVariant.image}
                alt={carName}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {car.variants.length > 1 && (
              <div className="mt-3">
                <p className="mb-2 text-xs font-semibold text-zinc-400">{t.menu.selectColor}</p>
                <div className="flex flex-wrap gap-2">
                  {car.variants.map((v, idx) => (
                    <button
                      key={v.image}
                      type="button"
                      onClick={() => setVariantIndex(idx)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        idx === variantIndex
                          ? 'border-gold-400 bg-gold-400/20 text-gold-200'
                          : 'border-white/10 bg-obsidian-850 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {lang === 'ar' ? v.labelAr : v.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Configurator */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between rounded-2xl border border-gold-400/25 bg-obsidian-850 px-4 py-3">
                <div>
                  <span className="text-2xl font-black gold-gradient-text">
                    {formatPrice(car, lang)}
                  </span>
                  <span className="ms-1 text-xs text-zinc-400">{t.menu.perDay}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  {t.menu.driverNote}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <Users className="h-4 w-4 text-gold-400" />
                  <span>
                    {car.seats} {lang === 'ar' ? 'ركاب' : 'Passengers'} • {car.brand} {car.year}
                  </span>
                </div>
                {(lang === 'ar' ? car.specsAr : car.specsEn).map((s) => (
                  <div key={s} className="flex items-center gap-2 text-xs text-zinc-300">
                    <CheckCircle2 className="h-4 w-4 text-gold-400" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="mb-2 text-xs font-bold text-gold-300">{t.menu.tripTypeLabel}</p>
                <div className="grid grid-cols-1 gap-2">
                  {serviceOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedService(option)}
                      className={`rounded-xl border px-3.5 py-2 text-start text-xs font-semibold transition ${
                        selectedService === option
                          ? 'border-gold-400 bg-gold-400/15 text-gold-200'
                          : 'border-white/10 bg-obsidian-850 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <a
              href={buildCarWhatsappUrl(car, lang, variantLabel, selectedService)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
            >
              <MessageCircle className="h-5 w-5" />
              <span>{t.menu.confirmWhatsapp}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
