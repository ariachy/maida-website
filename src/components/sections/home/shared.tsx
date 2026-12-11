import { Fragment, type CSSProperties } from 'react';

/**
 * Shared look of the homepage sections (below the first screen).
 * Light serif (Fraunces) for titles, DM Sans for everything else — both already
 * loaded by the site layout.
 */

export const SERIF: CSSProperties = { fontFamily: 'var(--font-fraunces), Georgia, serif', fontWeight: 300 };
/** Serif without a fixed weight, for texts whose weight changes between phone and computer */
export const SERIF_FAMILY: CSSProperties = { fontFamily: 'var(--font-fraunces), Georgia, serif' };
export const SANS: CSSProperties = { fontFamily: 'var(--font-dm-sans), sans-serif' };

/** Small spaced capitals above a title */
export const EYEBROW = 'm-0 text-[11px] lg:text-[12px] tracking-[0.24em] lg:tracking-[0.3em] uppercase';
/** Section title */
export const H2 =
  'm-0 text-[34px] leading-[1.08] tracking-[-0.01em] lg:text-[clamp(44px,4.2vw,60px)] lg:leading-[1.06]';
/** Underlined small-capitals link (add inline-block or hidden lg:inline-block yourself) */
export const LINK =
  'whitespace-nowrap text-[12px] lg:text-[13px] tracking-[0.2em] lg:tracking-[0.22em] uppercase pb-[5px] lg:pb-1.5 border-b border-current no-underline transition-opacity hover:opacity-75';
/** Side padding: 28px on phones, 120px on a 1440px-wide screen */
export const PAD_X = 'px-7 md:px-12 lg:px-[8.33vw]';

/** Shows *starred* words in italics (and the given colour). */
export function Em({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <em key={i} className={className}>
            {part}
          </em>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}
