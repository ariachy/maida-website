'use client';

/**
 * ReserveClient - the /[lang]/reserve landing page body.
 *
 * Purpose-built for Google Ads / Meta Ads traffic. Layout (top to bottom):
 * photo → title → trust line (Google rating + street, Cais do Sodré) → hours (with DJ
 * pill) → Book button + WhatsApp line → booking terms → groups box (WhatsApp button +
 * phone, anchor #groups) → directions. Since Dec 2026 the photo and trust line sit on
 * the first phone screen, because most paid visitors arrive from a Google search and
 * have never seen Maída. No emblem; the navbar carries the wordmark.
 *
 * Booking opens on the visitor's click (no auto-open). In the default
 * 'redirect' mode the click opens TheFork in a new tab; nothing from
 * TheFork loads on this page beforehand.
 *
 * THEFORK EMBED: to show TheFork inline on this page instead of redirecting,
 * set mode: 'widget' + a widgetUrl in lib/booking.ts. This page then renders
 * the iframe below (showForkEmbed).
 */

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Locale } from '@/lib/i18n';
import {
  useBooking,
  useBookingConfirmationListener,
  trackBookingEvent,
} from '@/hooks/useBooking';
import { BOOKING_PROVIDER, BOOKING_CONFIG, RESTAURANT_INFO } from '@/lib/booking';
import { track } from '@/lib/analytics';

interface ReserveClientProps {
  translations: any;
  locale: Locale;
}

export default function ReserveClient({
  translations,
  locale,
}: ReserveClientProps) {
  const { openWidget, isOpening, unavailable } = useBooking(locale);
  useBookingConfirmationListener();

  const [showForkEmbed] = useState(
    BOOKING_PROVIDER === 'thefork' &&
      BOOKING_CONFIG.thefork.mode === 'widget' &&
      !!(BOOKING_CONFIG.thefork.widgetUrl[locale] || BOOKING_CONFIG.thefork.widgetUrl.en)
  );

  const isPt = locale === 'pt';

  // Opening hours are single-sourced from contact.hours in the locale dictionaries - 
  // the same keys the footer and the contact page render, edited in the admin under
  // Content → Contact → Opening Hours. The dictionary stores them in "Wed - Sun: 18:00"
  // form; this page prints the first ": " as " · " to keep its own look.
  const hoursSrc: Record<string, any> = translations?.contact?.hours || {};
  const hourLine = (key: string, fallback: string): string => {
    const v = hoursSrc[key];
    const s = typeof v === 'string' && v.trim() ? v : fallback;
    return s.replace(/:\s+/, ' · ');
  };
  // Thursday (#MeetMeAtMaída late night) is optional: the line only prints when the
  // admin field has text. Empty = hidden, no fallback - that is how it is switched off.
  const thursdayLine =
    typeof hoursSrc.thursday === 'string' && hoursSrc.thursday.trim()
      ? hourLine('thursday', '')
      : '';

  const t = {
    title: isPt ? 'RESERVAR' : 'RESERVE',
    cta: isPt ? 'Reservar mesa' : 'Book a table',
    loading: isPt ? 'A abrir…' : 'Opening…',
    hoursWeekdays: hourLine('midweek', isPt ? 'Qua - Dom: 18:00 - 23:30' : 'Wed - Sun: 18:00 - 23:30'),
    hoursThursday: thursdayLine,
    hoursWeekend: hourLine(
      'weekend',
      isPt ? 'Sex - Sáb: 18:00 até tarde (02:00)' : 'Fri - Sat: 18:00 till late (02:00)'
    ),
    kitchenWeekdays: hourLine('midweekKitchen', isPt ? 'Cozinha fecha às 23:00' : 'Kitchen closes 22:30'),
    kitchenWeekend: hourLine('weekendKitchen', isPt ? 'Cozinha fecha às 23:30' : 'Kitchen closes 23:00'),
    djPill: 'Maída Sessions',
    // Booking terms (card guarantee, cancellation window, admission) printed under the
    // Book button: a small label plus one short line per bullet. Admin: Content → Contact
    // → Reserve Page; one line of the field = one line on the page. Empty = hidden.
    policyTitle:
      typeof translations?.reserve?.policyTitle === 'string' && translations.reserve.policyTitle.trim()
        ? translations.reserve.policyTitle.trim()
        : isPt
          ? 'Condições de reserva'
          : 'Booking terms',
    policyLines: (typeof translations?.reserve?.policyNote === 'string'
      ? (translations.reserve.policyNote.split('\n') as string[])
      : []
    )
      .map((l) => l.trim())
      .filter(Boolean) as string[],
    closedLine: hourLine('closed', isPt ? 'Segunda e terça: Fechado' : 'Monday & Tuesday: Closed'),
    // Large-group threshold aligned with the contact form. It disagreed on both sides
    // before: this box said one number, contact.subjects.reservation said another.
    phoneBoxLabel: isPt
      ? 'Grupos de 8+, eventos privados ou outros pedidos'
      : 'Groups of 8+, private events or other requests',
    // Groups box (anchor #groups, used by the group-dinner ads). Title + lines are edited
    // in the admin under Content → Contact → Reserve Page; one line of the field = one
    // line on the page. Keys missing from the dictionary = the defaults below (so the box
    // works before the locale files on the server carry the keys). Both fields saved
    // EMPTY = the WhatsApp part is hidden and only the phone box prints, as before.
    groupsTitle:
      typeof translations?.reserve?.groupsTitle === 'string'
        ? translations.reserve.groupsTitle.trim()
        : isPt
          ? 'Grupos e eventos'
          : 'Groups and events',
    groupsLines: (typeof translations?.reserve?.groupsNote === 'string'
      ? (translations.reserve.groupsNote.split('\n') as string[])
      : isPt
        ? [
            'Menus de grupo para 12 a 55 pessoas, com DJ a pedido',
            'Envie-nos a data e o número de pessoas e respondemos com os menus',
          ]
        : [
            'Set menus for groups of 12 to 55, with a DJ on request',
            "Send us the date and number of guests and we'll reply with the menus",
          ]
    )
      .map((l) => l.trim())
      .filter(Boolean) as string[],
    groupsCta: isPt ? 'Falar connosco no WhatsApp' : 'Message us on WhatsApp',
    groupsWhatsappText: isPt
      ? 'Olá Maída! Gostaria de reservar um jantar de grupo. Data: … Número de pessoas: …'
      : 'Hi Maída! I would like to book a group dinner. Date: … Number of guests: …',
    groupsCall: isPt ? 'ou ligue' : 'or call',
    // Second path right under the Book button, for anyone the online booking does not
    // work for (card step, no slot at the time wanted, a browser that blocks the page).
    helpLead: isPt ? 'Não consegue reservar online?' : "Can't book online?",
    helpCta: isPt ? 'Reserve por WhatsApp' : 'Book by WhatsApp',
    helpWhatsappText: isPt
      ? 'Olá Maída! Gostaria de reservar uma mesa. Data: … Hora: … Número de pessoas: …'
      : 'Hi Maída! I would like to book a table. Date: … Time: … Number of guests: …',
    directions: isPt ? 'Como chegar' : 'Directions',
    // Trust line under the title: Google rating (links to the Maps listing, where the
    // reviews are) + street and neighbourhood. Admin: Content → Contact → Reserve Page →
    // "Rating Line". Key missing = the default below; saved EMPTY = the rating is hidden
    // and only the street prints. Keep it in line with the Google profile.
    ratingLine:
      typeof translations?.reserve?.ratingLine === 'string'
        ? translations.reserve.ratingLine.trim()
        : isPt
          ? '4,8 ★ no Google'
          : '4.8 ★ on Google',
    placeLine: isPt ? 'Rua da Boavista 66 · Cais do Sodré' : 'Rua da Boavista 66 · Cais do Sodré',
    photoAlt: isPt
      ? 'Mesa da Maída com pratos libaneses para partilhar e cocktails'
      : 'A table at Maída with Lebanese sharing plates and cocktails',
    unavailable: isPt
      ? 'O sistema de reservas demorou a responder. Tente novamente ou ligue-nos.'
      : 'The booking system is taking a moment. Try again, or give us a call.',
  };

  useEffect(() => {
    trackBookingEvent('reserve_page_view', { locale });
    // No provider script loads on this page in redirect mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPhoneClick = () => trackBookingEvent('phone_click');
  const onDirectionsClick = () => trackBookingEvent('directions_click');
  // The rating opens the Google Maps listing: counted as a directions click with its own
  // place, so GTM needs no change and the GA4 report can still tell the two apart.
  const onRatingClick = () =>
    trackBookingEvent('directions_click', { cta_location: 'reserve_rating', locale });
  // Same event name + params as the footer WhatsApp link, so GTM needs no change.
  const onGroupsWhatsappClick = () =>
    track('whatsapp_click', { cta_location: 'reserve_groups', locale });

  const onHelpWhatsappClick = () =>
    track('whatsapp_click', { cta_location: 'reserve_help', locale });
  const helpWhatsappHref = `https://wa.me/${RESTAURANT_INFO.phoneHref.replace(/\D/g, '')}?text=${encodeURIComponent(
    t.helpWhatsappText
  )}`;

  const showGroups = !!t.groupsTitle || t.groupsLines.length > 0;
  const groupsWhatsappHref = `https://wa.me/${RESTAURANT_INFO.phoneHref.replace(/\D/g, '')}?text=${encodeURIComponent(
    t.groupsWhatsappText
  )}`;

  return (
    <section className="min-h-screen flex flex-col items-center bg-warm-white px-4 pt-28 md:pt-36 pb-20">
      <div className="w-full max-w-sm text-center">
        {/* Photo: the home-page hero, already preloaded on every page by the layout.
            Rendered straight away (no fade-in) so it never sits blank on a slow phone. */}
        <div className="relative w-full aspect-[2/1] overflow-hidden rounded-xl">
          <Image
            src="/images/hero/maida-table.webp"
            alt={t.photoAlt}
            fill
            sizes="(min-width: 640px) 384px, 100vw"
            className="object-cover"
            priority
            unoptimized
          />
        </div>

        {/* Title */}
        <h1 className="mt-6 font-display text-fluid-3xl text-charcoal tracking-[0.12em]">
          {t.title}
        </h1>

        {/* Trust line: Google rating + where */}
        <p className="mt-2 text-xs text-stone">
          {t.ratingLine && (
            <>
              <a
                href={RESTAURANT_INFO.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onRatingClick}
                className="text-charcoal hover:text-terracotta transition-colors"
              >
                {t.ratingLine}
              </a>
              <span aria-hidden="true"> · </span>
            </>
          )}
          {t.placeLine}
        </p>

        {/* Hours */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 mb-8"
        >
          <p className="text-sm text-charcoal">{t.hoursWeekdays}</p>
          <p className="text-xs text-stone mt-0.5">{t.kitchenWeekdays}</p>
          {t.hoursThursday && (
            <p className="text-sm text-charcoal mt-2">{t.hoursThursday}</p>
          )}
          <p className={`text-sm text-charcoal ${t.hoursThursday ? 'mt-1' : 'mt-2'}`}>
            {t.hoursWeekend}
          </p>
          <p className="text-xs text-stone mt-0.5">{t.kitchenWeekend}</p>
          <p className="font-display italic text-rust text-xs mt-0.5">
            {t.djPill}
          </p>
          {/* Closed day on its own line, last and quiet */}
          <p className="text-sm text-stone mt-3">{t.closedLine}</p>
        </motion.div>

        {/* 4 - Booking */}
        {showForkEmbed ? (
          <div className="mb-10 border border-sand bg-white">
            <iframe
              src={BOOKING_CONFIG.thefork.widgetUrl[locale] || BOOKING_CONFIG.thefork.widgetUrl.en}
              title="Reservations"
              className="w-full"
              style={{ minHeight: 560, border: 0 }}
            />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-6"
          >
            <button
              onClick={() => openWidget('button', 'reserve_page')}
              disabled={isOpening}
              className="btn btn-primary w-full py-3 text-sm md:text-base disabled:opacity-70"
            >
              {isOpening ? t.loading : t.cta}
            </button>
            {unavailable && (
              <p className="mt-4 text-sm text-terracotta">{t.unavailable}</p>
            )}
            <p className="mt-3 text-xs text-stone">
              {t.helpLead}{' '}
              <a
                href={helpWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onHelpWhatsappClick}
                className="inline-block py-1 text-terracotta underline underline-offset-4 hover:text-charcoal transition-colors"
              >
                {t.helpCta}
              </a>
            </p>
          </motion.div>
        )}

        {/* 5 - Booking terms: card guarantee, cancellation window, admission */}
        {t.policyLines.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mb-8 px-2"
          >
            <p className="text-[10px] tracking-[0.15em] uppercase text-stone mb-1.5">
              {t.policyTitle}
            </p>
            {t.policyLines.map((line: string, i: number) => (
              <p key={i} className="text-[11px] leading-relaxed text-stone">
                {line}
              </p>
            ))}
          </motion.div>
        )}

        {/* 6 - Groups: WhatsApp button + phone (anchor #groups for the group-dinner ads).
            Without admin text it falls back to the plain tappable phone box. */}
        <motion.div
          id="groups"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="mb-8 scroll-mt-28"
        >
          {showGroups ? (
            <div className="w-full bg-sand/40 rounded-lg px-4 py-4">
              {t.groupsTitle && (
                <h2 className="text-[11px] tracking-[0.15em] uppercase text-charcoal mb-1.5">
                  {t.groupsTitle}
                </h2>
              )}
              {t.groupsLines.map((line: string, i: number) => (
                <p key={i} className="text-xs leading-relaxed text-stone">
                  {line}
                </p>
              ))}
              <a
                href={groupsWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onGroupsWhatsappClick}
                className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-charcoal px-6 py-2.5 text-sm text-charcoal transition-colors hover:border-terracotta hover:text-terracotta"
              >
                {t.groupsCta}
              </a>
              <a
                href={RESTAURANT_INFO.phoneHref}
                onClick={onPhoneClick}
                className="mt-2.5 inline-block py-1 text-xs text-stone hover:text-terracotta transition-colors"
              >
                {t.groupsCall} {RESTAURANT_INFO.phone}
              </a>
            </div>
          ) : (
            <a
              href={RESTAURANT_INFO.phoneHref}
              onClick={onPhoneClick}
              className="block w-full bg-sand/40 hover:bg-sand/60 transition-colors rounded-lg px-4 py-3"
            >
              <span className="block text-[11px] text-stone leading-relaxed">
                {t.phoneBoxLabel}
              </span>
              <span className="block text-sm text-charcoal mt-1">
                {RESTAURANT_INFO.phone}
              </span>
            </a>
          )}
        </motion.div>

        {/* 7 - Directions, last */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="text-xs text-stone"
        >
          {RESTAURANT_INFO.address.split(',')[0]}, Lisboa ·{' '}
          <a
            href={RESTAURANT_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onDirectionsClick}
            className="text-terracotta hover:underline underline-offset-4"
          >
            {t.directions}
          </a>
        </motion.p>
      </div>
    </section>
  );
}
