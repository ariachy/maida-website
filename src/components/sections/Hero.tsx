'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { useBooking } from '@/hooks/useBooking';

interface HeroProps {
  translations: any;
  locale: Locale;
}

// Default homepage photo: the candle-lit room. Two sizes so phones don't
// download the big one. Admin can override it with hero.image (one path).
const DEFAULT_IMAGE_SMALL = '/images/hero/maida-candles-1200.webp';
const DEFAULT_IMAGE_LARGE = '/images/hero/maida-candles-2400.webp';

export default function Hero({ translations, locale }: HeroProps) {
  const hero = translations?.hero || {};
  const nav = translations?.nav || {};
  const isPt = locale === 'pt';

  const { openWidget, isOpening } = useBooking(locale);

  // Read a hero text from the admin content, with a fallback per language.
  const t = (key: string, en: string, pt: string): string => {
    const value = hero[key];
    if (typeof value === 'string' && value.trim()) return value;
    if (value && typeof value === 'object' && (value.label || value.value)) return value.label || value.value;
    return isPt ? pt : en;
  };

  const customImage = typeof hero.image === 'string' && hero.image.trim() ? hero.image.trim() : '';

  const hours = [
    {
      days: t('hoursMidweekDays', 'Wed, Thu, Sun', 'Qua, Qui, Dom'),
      time: t('hoursMidweekTime', '18:00–23:30', '18:00–23:30'),
    },
    {
      days: t('hoursWeekendDays', 'Fri – Sat', 'Sex – Sáb'),
      time: t('hoursWeekendTime', '18:00–02:00', '18:00–02:00'),
    },
    {
      days: t('hoursClosedDays', 'Mon & Tue', 'Seg e Ter'),
      time: t('hoursClosedLabel', 'Closed', 'Encerrado'),
    },
  ];

  const shortcutClass =
    'flex items-center justify-center text-center rounded-full border border-warm-white/40 text-warm-white text-sm px-3 py-2.5 hover:bg-warm-white/10 transition-colors';

  return (
    <>
      <section className="relative h-[46svh] min-h-[320px] md:h-[68svh] md:min-h-[480px] flex items-center justify-center overflow-hidden">
        {/* Background photo */}
        <div className="absolute inset-0">
          {customImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={customImage}
              alt={t('imageAlt', 'Maída restaurant-bar in Cais do Sodré', 'Maída, restaurante-bar no Cais do Sodré')}
              className="absolute inset-0 w-full h-full object-cover"
              fetchPriority="high"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={DEFAULT_IMAGE_SMALL}
              srcSet={`${DEFAULT_IMAGE_SMALL} 1200w, ${DEFAULT_IMAGE_LARGE} 2400w`}
              sizes="100vw"
              alt={t('imageAlt', 'Candle-lit tables at Maída in the evening', 'Mesas à luz das velas na Maída, ao fim do dia')}
              className="absolute inset-0 w-full h-full object-cover object-[50%_45%]"
              fetchPriority="high"
            />
          )}
          {/* Overlay for text readability */}
          <div className="absolute inset-0 bg-charcoal/45" />
        </div>

        {/* Arabic watermark, centred behind the title */}
        <div className="arabic-watermark top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-warm-white/10">
          مائدة
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center pt-10 md:pt-20">
          <motion.div
            className="mb-6 md:mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <p className="text-xs md:text-base tracking-[0.2em] uppercase text-warm-white/90 mb-0">
              {t('badge', 'Restaurant-bar', 'Restaurante-bar')}
            </p>
            <p className="inline-flex items-center gap-4 text-[11px] md:text-xs tracking-[0.3em] uppercase text-terracotta-light mt-1">
              <span className="w-8 h-px bg-terracotta-light" />
              {t('location', 'Cais do Sodré, Lisboa', 'Cais do Sodré, Lisboa')}
              <span className="w-8 h-px bg-terracotta-light" />
            </p>
          </motion.div>

          <h1 className="font-display text-[2.6rem] leading-none md:text-fluid-5xl font-medium">
            <span className="block leading-[0.95]">
              <motion.span
                className="block text-warm-white"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.3, ease: [0.19, 1, 0.22, 1] }}
              >
                {t('title1', 'people, plates,', 'pessoas, pratos,')}
              </motion.span>
            </span>
            <span className="block mt-2 md:mt-4">
              <motion.span
                className="block text-terracotta-light italic"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.45, ease: [0.19, 1, 0.22, 1] }}
              >
                {t('title2', 'playlists.', 'playlists.')}
              </motion.span>
            </span>
          </h1>
        </div>
      </section>

      {/* Info band: what, where, when, and the four ways in. */}
      <section className="bg-charcoal text-warm-white">
        <motion.div
          className="max-w-4xl mx-auto px-5 pt-5 pb-7 md:py-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
            <button
              onClick={() => openWidget('button', 'hero')}
              disabled={isOpening}
              className="flex items-center justify-center text-center rounded-full bg-terracotta text-warm-white text-sm font-medium px-3 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-70"
            >
              {isOpening ? nav.loading || (isPt ? 'A carregar...' : 'Loading...') : nav.bookTable || (isPt ? 'Reservar mesa' : 'Book a table')}
            </button>
            <Link href={`/${locale}/menu`} className={shortcutClass}>
              {nav.menu || 'Menu'}
            </Link>
            <Link href={`/${locale}/maida-sessions`} className={shortcutClass}>
              {t('sessionsLabel', 'Maída Sessions', 'Maída Sessions')}
            </Link>
            <Link href={`/${locale}/reserve#groups`} className={shortcutClass}>
              {t('groupsLabel', 'Groups and events', 'Grupos e eventos')}
            </Link>
          </div>

          <p className="mt-5 text-center text-sm md:text-base font-medium tracking-[0.12em] uppercase">
            {t('address', 'Rua da Boavista 66 · Cais do Sodré', 'Rua da Boavista 66 · Cais do Sodré')}
          </p>

          <div className="mt-4 grid grid-cols-3 divide-x divide-warm-white/25 text-center">
            {hours.map((h) => (
              <div key={h.days} className="px-1.5">
                <p className="text-[11px] md:text-xs tracking-[0.12em] uppercase text-warm-white/70">{h.days}</p>
                <p className="mt-1 text-sm md:text-base font-medium whitespace-nowrap">{h.time}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-center text-[15px] md:text-lg leading-relaxed text-warm-white/90 max-w-2xl mx-auto">
            {t(
              'intro',
              'Mediterranean-Lebanese restaurant and bar in Cais do Sodré: plates for sharing, bread baked in-house, cocktails with Lebanese flavours, and DJs later in the week.',
              'Restaurante e bar mediterrânico-libanês no Cais do Sodré: pratos para partilhar, pão feito na casa, cocktails com sabores libaneses e DJs ao fim da semana.'
            )}
          </p>
        </motion.div>
      </section>
    </>
  );
}
