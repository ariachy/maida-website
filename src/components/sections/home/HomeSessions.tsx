'use client';

import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { useBooking } from '@/hooks/useBooking';
import { homePhoto, homeSection } from '@/lib/homeContent';
import { EYEBROW, H2, LINK, SERIF, Em } from './shared';

/**
 * Maída Sessions: the music, with the timeline of a Friday or Saturday night.
 * Texts and photo: admin → Homepage → 5.
 */
export default function HomeSessions({ translations, locale }: { translations: any; locale: Locale }) {
  const lang = locale === 'pt' ? 'pt' : 'en';
  const t = homeSection(translations, lang, 'homeSessions');
  const photo = homePhoto(translations, 'sessions', lang);
  const nav = translations?.nav || {};
  const bookTable: string = (typeof nav.bookTable === 'string' && nav.bookTable) || (lang === 'pt' ? 'Reservar mesa' : 'Book a table');
  const loading: string = (typeof nav.loading === 'string' && nav.loading) || (lang === 'pt' ? 'A abrir...' : 'Loading...');
  const { openWidget, isOpening } = useBooking(locale);

  // the third stop is the highlighted one ("Party mode")
  const stops = [1, 2, 3, 4].map((n) => ({ n, time: t(`time${n}`), label: t(`label${n}`), on: n === 3 }));

  return (
    <section className="bg-[#0d1c1c] text-warm-white lg:grid lg:grid-cols-[11fr_7fr]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className="block w-full h-[400px] object-cover lg:order-2 lg:h-full lg:min-h-[740px] lg:max-h-[820px]"
        style={{ objectPosition: photo.pos }}
      />
      <div className="px-7 pt-10 pb-14 md:px-12 lg:order-1 lg:py-[110px] lg:pl-[8.33vw] lg:pr-[6.25vw]">
        <p className={`${EYEBROW} !tracking-[0.2em] lg:!tracking-[0.3em] text-[#f7b394]`}>{t('eyebrow')}</p>
        <h2 style={SERIF} className={`${H2} mt-3 lg:mt-[18px]`}>
          <Em text={t('title')} className="text-[#f7b394]" />
        </h2>
        <p className="mt-3.5 mb-0 text-[15px] leading-[1.55] text-warm-white/85 lg:mt-[26px] lg:max-w-[560px] lg:text-[17px] lg:leading-[1.65]">
          {t('text')}
        </p>

        <ol className="relative mt-[30px] mb-0 p-0 list-none grid grid-cols-4 lg:mt-[52px]">
          <span className="absolute inset-x-0 top-[5px] h-px bg-warm-white/25 lg:top-1.5" aria-hidden />
          {stops.map((s) => (
            <li key={s.n} className={s.on ? 'text-[#f7b394]' : ''}>
              <span
                className={`relative block w-[11px] h-[11px] rounded-full lg:w-[13px] lg:h-[13px] ${s.on ? 'bg-[#f7b394]' : 'bg-warm-white'}`}
                aria-hidden
              />
              <p style={SERIF} className="mt-3.5 mb-0 text-[21px] lg:mt-[22px] lg:text-[30px]">
                {s.time}
              </p>
              <p className={`mt-[5px] mb-0 pr-1 text-[9px] tracking-[0.16em] uppercase lg:mt-2 lg:text-[11px] lg:tracking-[0.3em] ${s.on ? '' : 'text-warm-white/75'}`}>
                {s.label}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 lg:mt-14 lg:flex lg:items-center lg:gap-9">
          <button
            onClick={() => openWidget('button', 'home_sessions')}
            disabled={isOpening}
            className="w-full h-[54px] rounded-full bg-[#f7b394] text-[#0d1c1c] text-[16px] whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-70 lg:w-auto lg:h-auto lg:rounded-none lg:px-10 lg:py-[19px] lg:text-[14px] lg:tracking-[0.22em] lg:uppercase"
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
          <div className="mt-5 text-center lg:mt-0">
            <Link href={`/${locale}/maida-sessions/`} className={`${LINK} inline-block`}>
              {t('link')} →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
