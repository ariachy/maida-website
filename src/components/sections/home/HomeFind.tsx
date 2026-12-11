'use client';

import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { useBooking } from '@/hooks/useBooking';
import { track } from '@/lib/analytics';
import { RESTAURANT_INFO } from '@/lib/booking';
import FindUsMap from '@/components/sections/FindUsMap';
import { homeSection } from '@/lib/homeContent';
import { EYEBROW, H2, LINK, PAD_X, SERIF } from './shared';

/**
 * Find us: address, opening hours, booking, and one line for groups.
 * Texts: admin → Homepage → 6. The map is the live Google map (after cookie consent).
 */
export default function HomeFind({ translations, locale }: { translations: any; locale: Locale }) {
  const lang = locale === 'pt' ? 'pt' : 'en';
  const t = homeSection(translations, lang, 'homeFind');
  const nav = translations?.nav || {};
  const bookTable: string = (typeof nav.bookTable === 'string' && nav.bookTable) || (lang === 'pt' ? 'Reservar mesa' : 'Book a table');
  const loading: string = (typeof nav.loading === 'string' && nav.loading) || (lang === 'pt' ? 'A abrir...' : 'Loading...');
  const { openWidget, isOpening } = useBooking(locale);

  const rows = [1, 2, 3].map((n) => ({ n, days: t(`row${n}Days`), hours: t(`row${n}Hours`), quiet: n === 3 }));
  const whatsappHref = `https://wa.me/${RESTAURANT_INFO.phoneHref.replace(/\D/g, '')}?text=${encodeURIComponent(
    lang === 'pt' ? 'Olá Maída! Gostaria de fazer uma reserva.' : 'Hi Maída! I would like to make a reservation.'
  )}`;

  return (
    <section className={`${PAD_X} pt-16 pb-[60px] lg:py-[120px] lg:grid lg:grid-cols-[5fr_6fr] lg:gap-20 lg:items-start`}>
      <div>
        <p className={`${EYEBROW} text-terracotta`}>{t('eyebrow')}</p>
        <h2 style={SERIF} className={`${H2} mt-3 lg:mt-[18px]`}>
          {t('title')}
        </h2>
        <p style={SERIF} className="mt-5 mb-0 text-[20px] leading-[1.4] lg:mt-[30px] lg:text-[24px]">
          {t('address')}
        </p>
        <a
          href={RESTAURANT_INFO.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('directions_click', { cta_location: 'homepage_text', locale })}
          className={`${LINK} inline-block mt-3 lg:mt-4`}
        >
          {t('directions')} →
        </a>

        <dl className="mt-[26px] mb-0 border-t border-charcoal/15 text-[15px] lg:mt-9 lg:text-[17px]">
          {rows.map((r) => (
            <div
              key={r.n}
              className={`flex justify-between gap-4 py-[13px] border-b border-charcoal/15 lg:py-[15px] ${r.quiet ? 'text-[#6b7777]' : ''}`}
            >
              <dt>{r.days}</dt>
              <dd className="m-0 whitespace-nowrap">{r.hours}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2.5 mb-0 text-[13px] text-[#6b7777] lg:mt-3.5 lg:text-[14px]">{t('kitchenNote')}</p>

        <div className="mt-[26px] lg:mt-9 lg:flex lg:items-center lg:gap-8">
          <button
            onClick={() => openWidget('button', 'home_find_us')}
            disabled={isOpening}
            className="w-full h-[54px] rounded-full bg-terracotta text-warm-white text-[16px] whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-70 lg:w-auto lg:h-auto lg:rounded-none lg:px-10 lg:py-[19px] lg:text-[14px] lg:tracking-[0.22em] lg:uppercase"
          >
            {isOpening ? (
              loading
            ) : (
              <>
                <span className="lg:hidden">{bookTable}</span>
                <span className="hidden lg:inline">{t('button')}</span>
              </>
            )}
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('whatsapp_click', { cta_location: 'homepage_find_us', locale })}
            className={`${LINK} hidden lg:inline-block`}
          >
            {t('whatsapp')}
          </a>
        </div>

        {/* Groups and events: one quiet line (the full box is on the booking page, #groups) */}
        <p className="mt-[22px] mb-0 text-center text-[15px] text-[#3d4d4d] lg:mt-9 lg:text-left lg:text-[17px]">
          {t('groupsLead')}{' '}
          <Link
            href={`/${locale}/reserve/#groups`}
            className="whitespace-nowrap text-charcoal no-underline border-b border-current pb-0.5 transition-opacity hover:opacity-75"
          >
            {t('groupsCta')} →
          </Link>
        </p>
      </div>

      <div className="relative mt-8 h-[190px] overflow-hidden lg:mt-0 lg:h-[560px]">
        <FindUsMap locale={locale} />
      </div>
    </section>
  );
}
