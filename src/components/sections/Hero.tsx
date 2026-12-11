'use client';

/**
 * Homepage first screen: "people, plates, playlists."
 *
 * Phone (below md): the three words take turns every 4 s, each with its own photo.
 *   The active word shows its link ("Our story →" etc.). Tapping an inactive word
 *   picks it (and stops the turns); tapping the active word, or its link, opens the page.
 *   One full-width "Book a table" button at the bottom.
 * Computer (md and up): full-screen photos change slowly (candle-lit room first),
 *   pointing at a word brings in its photo and draws its line; clicking opens the page.
 *   A fine outlined "Reserve a table" button, hours and address in the bottom corners.
 *   The navbar is transparent over this screen (see Navbar.tsx, homepage only).
 *
 * Photos live in /public/images/home-hero/ — static images are cached for a year,
 * so a changed photo needs a NEW file name, not an overwrite.
 * Every text has an EN and PT fallback, and can be overridden in translations (hero.*).
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { useBooking } from '@/hooks/useBooking';

interface HeroProps {
  translations: any;
  locale: Locale;
}

const FALLBACK = {
  en: {
    badge: 'Restaurant-bar',
    location: 'Cais do Sodré, Lisboa',
    people: 'people,',
    plates: 'plates,',
    playlists: 'playlists.',
    peopleLabel: 'Our story',
    platesLabel: 'The menu',
    playlistsLabel: 'Maída Sessions',
    reserve: 'Reserve a table',
    hoursLine: 'Wednesday to Sunday · from 18:00',
    addressLine: 'Rua da Boavista 66, Lisboa',
  },
  pt: {
    badge: 'Restaurante-bar',
    location: 'Cais do Sodré, Lisboa',
    people: 'pessoas,',
    plates: 'pratos,',
    playlists: 'playlists.',
    peopleLabel: 'A nossa história',
    platesLabel: 'O menu',
    playlistsLabel: 'Maída Sessions',
    reserve: 'Reservar mesa',
    hoursLine: 'Quarta a domingo · a partir das 18:00',
    addressLine: 'Rua da Boavista 66, Lisboa',
  },
} as const;

type Key = keyof (typeof FALLBACK)['en'];

// Same Google Maps link as the rest of the site (Visit, Contact, JSON-LD)
const MAPS_URL = 'https://maps.app.goo.gl/mYPmDCBEvfEQq1yz8';

function Pin({ size = 12 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={Math.round(size * 1.25)} viewBox="0 0 12 15" className="flex-none">
      <path d="M6 14.2C6 14.2 11 9.3 11 5.6A5 5 0 0 0 1 5.6C1 9.3 6 14.2 6 14.2Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="6" cy="5.6" r="1.7" fill="currentColor" />
    </svg>
  );
}

const PHONE_PHOTOS = [
  { src: '/images/home-hero/phone-people.webp', pos: '50% 60%', alt: { en: 'Guests outside Maída at night', pt: 'Clientes à porta da Maída à noite' } },
  // plates and playlists use the same photos as the computer version (owner's choice)
  { src: '/images/home-hero/computer-plates.webp', pos: '50% 50%', alt: { en: 'A table with mezze, cocktails and dishes to share', pt: 'Uma mesa com mezze, cocktails e pratos para partilhar' } },
  { src: '/images/home-hero/computer-playlists.webp', pos: '42% 50%', alt: { en: 'A DJ mixing records during a Maída Session', pt: 'Um DJ a passar discos numa Maída Session' } },
];

// index 0 is shown while nobody points at a word; 1-3 belong to people / plates / playlists
const COMPUTER_PHOTOS = [
  { src: '/images/home-hero/computer-candles.webp', pos: '50% 50%', alt: { en: 'Candle-lit tables at Maída in the evening', pt: 'Mesas à luz das velas na Maída ao fim do dia' } },
  { src: '/images/home-hero/computer-people.webp', pos: '50% 50%', alt: { en: 'Guests outside Maída at night', pt: 'Clientes à porta da Maída à noite' } },
  { src: '/images/home-hero/computer-plates.webp', pos: '50% 55%', alt: { en: 'A table with mezze, cocktails and dishes to share', pt: 'Uma mesa com mezze, cocktails e pratos para partilhar' } },
  { src: '/images/home-hero/computer-playlists.webp', pos: '50% 30%', alt: { en: 'A DJ mixing records during a Maída Session', pt: 'Um DJ a passar discos numa Maída Session' } },
];

export default function Hero({ translations, locale }: HeroProps) {
  const hero = translations?.hero || {};
  const nav = translations?.nav || {};
  const lang: 'en' | 'pt' = locale === 'pt' ? 'pt' : 'en';
  const t = (key: Key): string => {
    const v = hero[key];
    return typeof v === 'string' && v.trim() ? v : FALLBACK[lang][key];
  };
  const bookTable: string = (typeof nav.bookTable === 'string' && nav.bookTable) || (lang === 'pt' ? 'Reservar mesa' : 'Book a table');
  const loading: string = (typeof nav.loading === 'string' && nav.loading) || (lang === 'pt' ? 'A abrir...' : 'Loading...');

  const { openWidget, isOpening } = useBooking(locale);

  const words = [
    { word: t('people'), label: t('peopleLabel'), href: `/${locale}/story/` },
    { word: t('plates'), label: t('platesLabel'), href: `/${locale}/menu/` },
    { word: t('playlists'), label: t('playlistsLabel'), href: `/${locale}/maida-sessions/` },
  ];

  // Phone: which word is showing; turns stop once the visitor taps a word
  const [phoneActive, setPhoneActive] = useState(0);
  const [phoneAuto, setPhoneAuto] = useState(true);
  // Computer: photo shown while idle (0-3), and the word being pointed at (-1 = none)
  const [idle, setIdle] = useState(0);
  const [hover, setHover] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
  }, []);

  useEffect(() => {
    if (!phoneAuto || reducedMotion) return;
    const id = setInterval(() => setPhoneActive((i) => (i + 1) % 3), 4000);
    return () => clearInterval(id);
  }, [phoneAuto, reducedMotion]);

  useEffect(() => {
    if (hover !== -1 || reducedMotion) return;
    const id = setInterval(() => setIdle((i) => (i + 1) % 4), 6000);
    return () => clearInterval(id);
  }, [hover, reducedMotion]);

  const computerPhoto = hover !== -1 ? hover + 1 : idle;
  const computerWord = computerPhoto - 1; // -1 while the candle-lit room shows

  return (
    <section className="relative h-[100svh] min-h-[600px] overflow-hidden bg-charcoal text-warm-white">
      {/* ───────────── Phone ───────────── */}
      <div className="md:hidden absolute inset-0">
        {PHONE_PHOTOS.map((p, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.src}
            src={p.src}
            alt={k === phoneActive ? p.alt[lang] : ''}
            aria-hidden={k === phoneActive ? undefined : true}
            loading={k === 0 ? 'eager' : 'lazy'}
            fetchPriority={k === 0 ? 'high' : undefined}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ease-out"
            style={{ objectPosition: p.pos, opacity: k === phoneActive ? 1 : 0 }}
          />
        ))}
        <div className="absolute inset-0" style={{ background: 'rgba(4, 51, 53, 0.45)' }} />

        <div className="absolute left-8 right-8 top-[144px] font-display">
          <p className="m-0 text-[18px] tracking-[0.28em] uppercase">{t('badge')}</p>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={lang === 'pt' ? `${t('location')}: abrir no Google Maps` : `${t('location')}: open in Google Maps`}
            className="mt-2.5 inline-flex items-center gap-2 text-[13px] tracking-[0.3em] uppercase text-[#f79c77]"
          >
            <Pin />
            <span className="border-b border-[#f79c77]/60 pb-0.5">{t('location')}</span>
          </a>
        </div>

        <nav aria-label="Explore Maída" className="absolute left-8 right-8 bottom-[150px] flex flex-col gap-[30px] font-display">
          {words.map((w, k) => {
            const on = k === phoneActive;
            return (
              <div key={w.href}>
                <Link
                  href={w.href}
                  onTouchStart={() => { setPhoneActive(k); setPhoneAuto(false); }}
                  aria-label={`${w.word.replace(/[,.]$/, '')}: ${w.label}`}
                  className="flex items-center justify-between gap-3"
                >
                  <span
                    className={`block text-[clamp(44px,14.6vw,64px)] leading-[1.02] tracking-[-0.015em] transition-colors duration-700 ${k === 2 ? 'italic' : ''}`}
                    style={{ color: on ? (k === 2 ? '#f79c77' : '#FEFCF9') : 'rgba(254, 252, 249, 0.62)' }}
                  >
                    {w.word}
                  </span>
                  <span
                    aria-hidden
                    className="flex-none w-11 h-11 rounded-full flex items-center justify-center border transition-colors duration-500"
                    style={{
                      borderColor: on ? '#f79c77' : 'rgba(254, 252, 249, 0.55)',
                      background: on ? '#f79c77' : 'transparent',
                      color: on ? '#043335' : '#FEFCF9',
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 9h10M10 5l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </Link>
                <div
                  className="overflow-hidden transition-all duration-500"
                  style={{ maxHeight: on ? 30 : 0, opacity: on ? 1 : 0, marginTop: on ? 8 : 0 }}
                >
                  <Link
                    href={w.href}
                    tabIndex={-1}
                    aria-hidden
                    className="inline-block font-nav text-[12px] tracking-[0.14em] uppercase text-warm-white border-b border-[#f79c77] pb-[3px]"
                  >
                    {w.label} →
                  </Link>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="absolute left-5 right-5" style={{ bottom: 'calc(34px + env(safe-area-inset-bottom))' }}>
          <button
            onClick={() => openWidget('button', 'hero')}
            disabled={isOpening}
            className="w-full h-[54px] rounded-full bg-[#C04A37] text-warm-white font-display text-[18px] disabled:opacity-70"
          >
            {isOpening ? loading : bookTable}
          </button>
        </div>
      </div>

      {/* ───────────── Computer ───────────── */}
      <div className="hidden md:block absolute inset-0" style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }} onMouseLeave={() => setHover(-1)}>
        {COMPUTER_PHOTOS.map((p, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.src}
            src={p.src}
            alt={k === computerPhoto ? p.alt[lang] : ''}
            aria-hidden={k === computerPhoto ? undefined : true}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              objectPosition: p.pos,
              opacity: k === computerPhoto ? 1 : 0,
              transform: `scale(${k === computerPhoto && !reducedMotion ? 1.06 : 1})`,
              transition: 'opacity 1.6s ease, transform 9s ease-out',
            }}
          />
        ))}
        <div className="absolute inset-0" style={{ background: 'rgba(8, 22, 22, 0.42)' }} />

        <div className="absolute left-0 right-0 z-[2] flex flex-col items-center text-center" style={{ bottom: 'clamp(110px, 16vh, 146px)' }}>
          <p className="m-0 text-[13px] tracking-[0.34em] uppercase text-warm-white/90">
            {t('badge')}
            <span className="inline-block w-9 h-px bg-warm-white/60 align-middle mx-3.5" aria-hidden />
            {t('location')}
          </p>

          <nav aria-label="Explore Maída" className="mt-[30px] flex items-start gap-[clamp(40px,5vw,72px)]">
            {words.map((w, k) => {
              const on = k === computerWord;
              return (
                <Link
                  key={w.href}
                  href={w.href}
                  onMouseEnter={() => setHover(k)}
                  onFocus={() => setHover(k)}
                  className="flex flex-col items-center no-underline"
                >
                  <span
                    className={`text-[clamp(52px,5.3vw,76px)] leading-[1.05] tracking-[-0.01em] ${k === 2 ? 'italic text-[#f7b394]' : ''}`}
                    style={{ fontFamily: 'var(--font-fraunces), Georgia, serif', fontWeight: 300, fontVariationSettings: "'opsz' 144" }}
                  >
                    {w.word}
                  </span>
                  <span
                    className="block h-px mt-3.5 bg-warm-white"
                    style={{ width: on ? '100%' : 28, opacity: on ? 0.9 : 0.45, transition: 'width .7s ease, opacity .7s' }}
                    aria-hidden
                  />
                  <span className="mt-3 text-[12px] tracking-[0.26em] uppercase" style={{ opacity: on ? 1 : 0.8, transition: 'opacity .7s' }}>
                    {w.label} →
                  </span>
                </Link>
              );
            })}
          </nav>

          <button
            onClick={() => openWidget('button', 'hero')}
            disabled={isOpening}
            className="mt-[46px] px-11 py-[19px] border border-warm-white/75 text-[14px] tracking-[0.24em] uppercase transition-colors hover:bg-warm-white hover:text-charcoal disabled:opacity-70"
          >
            {isOpening ? loading : t('reserve')}
          </button>
        </div>

        <div className="absolute left-14 right-14 bottom-10 z-[2] flex justify-between items-end text-[11px] tracking-[0.24em] uppercase text-warm-white/80">
          <span>{t('hoursLine')}</span>
          <span className="w-px h-11 bg-warm-white/50" aria-hidden />
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={lang === 'pt' ? 'Abrir no Google Maps' : 'Open in Google Maps'}
            className="inline-flex items-center gap-2.5 border-b border-warm-white/50 hover:border-warm-white pb-1 transition-colors"
          >
            <Pin size={11} />
            {t('addressLine')}
          </a>
        </div>
      </div>
    </section>
  );
}
