import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { homePhoto, homeSection } from '@/lib/homeContent';
import { EYEBROW, H2, LINK, SERIF, Em } from './shared';

/**
 * The bar. Texts and photo: admin → Homepage → 4.
 * Phone: one photo with the words on it. Computer: photo on the left, words and a short list on the right.
 */
export default function HomeBar({ translations, locale }: { translations: any; locale: Locale }) {
  const lang = locale === 'pt' ? 'pt' : 'en';
  const t = homeSection(translations, lang, 'homeBar');
  const photo = homePhoto(translations, 'bar', lang);
  const rows = [1, 2].map((n) => ({ label: t(`row${n}Label`), text: t(`row${n}Text`) })).filter((r) => r.label && r.text);

  return (
    <section className="relative h-[520px] overflow-hidden bg-charcoal text-warm-white lg:h-auto lg:grid lg:grid-cols-[5fr_7fr]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover lg:static lg:h-full lg:min-h-[680px] lg:max-h-[760px]"
        style={{ objectPosition: photo.pos }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[400px] lg:hidden"
        style={{ background: 'linear-gradient(to top, rgba(4,51,53,0.96) 35%, rgba(4,51,53,0))' }}
        aria-hidden
      />
      <div className="absolute left-7 right-7 bottom-10 md:left-12 md:right-12 lg:static lg:py-[110px] lg:pl-[7vw] lg:pr-[8.33vw]">
        <p className={`${EYEBROW} text-[#f7b394]`}>{t('eyebrow')}</p>
        <h2 style={SERIF} className={`${H2} mt-3 lg:mt-[18px]`}>
          <Em text={t('title')} />
        </h2>
        <p className="mt-3.5 mb-0 text-[15px] leading-[1.55] text-warm-white/85 lg:mt-[26px] lg:max-w-[520px] lg:text-[17px] lg:leading-[1.65]">
          {t('text')}
        </p>
        {rows.length > 0 && (
          <dl className="hidden lg:block mt-10 mb-0 border-t border-warm-white/20">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[200px_1fr] py-5 border-b border-warm-white/20">
                <dt className={`${EYEBROW} pt-1 text-[#f7b394]`}>{r.label}</dt>
                <dd style={SERIF} className="m-0 text-[22px]">
                  {r.text}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <Link href={`/${locale}/menu/#drinks`} className={`${LINK} inline-block mt-5 lg:mt-10`}>
          {t('link')} →
        </Link>
      </div>
    </section>
  );
}
