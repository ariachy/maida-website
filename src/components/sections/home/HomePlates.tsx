import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { homePhoto, homeSection } from '@/lib/homeContent';
import { EYEBROW, H2, LINK, PAD_X, SERIF, SERIF_FAMILY } from './shared';

/**
 * Three dishes from the current menu. Texts and photos: admin → Homepage → 3.
 * Phone: one swipe row, name on the photo. Computer: one large photo and two smaller ones.
 */
export default function HomePlates({ translations, locale }: { translations: any; locale: Locale }) {
  const lang = locale === 'pt' ? 'pt' : 'en';
  const t = homeSection(translations, lang, 'homePlates');
  const menuHref = `/${locale}/menu/`;

  const dishes = [1, 2, 3].map((n) => {
    const tag = t(`dish${n}Tag`);
    const name = t(`dish${n}Name`);
    return {
      n,
      tag: tag === '-' ? '' : tag,
      name,
      text: t(`dish${n}Text`),
      // the photo is described by the dish name, so a changed photo keeps a correct description
      photo: { ...homePhoto(translations, `dish${n}`, lang), alt: name },
    };
  });
  const [main, ...others] = dishes;

  const shade = 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(8,22,22,0.82)] to-transparent';

  return (
    <section className="pb-[68px] lg:pb-[130px]">
      <div className={`${PAD_X} flex items-end justify-between`}>
        <div>
          <p className={`${EYEBROW} text-terracotta`}>{t('eyebrow')}</p>
          <h2 style={SERIF} className={`${H2} mt-3 lg:mt-[18px] max-w-[8.5em] lg:max-w-none`}>
            {t('title')}
          </h2>
        </div>
        <Link href={menuHref} className={`${LINK} hidden lg:inline-block`}>
          {t('menuLink')} →
        </Link>
      </div>

      <div className="mt-[26px] flex gap-3.5 overflow-x-auto snap-x scroll-pl-7 md:scroll-pl-12 px-7 md:px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mt-[52px] lg:grid lg:grid-cols-[7fr_5fr] lg:gap-10 lg:overflow-visible lg:px-[8.33vw]">
        {/* Dish 1: the large photo, name on the photo */}
        <Link
          href={menuHref}
          className="relative flex-none snap-start w-[262px] h-[340px] overflow-hidden text-warm-white no-underline lg:w-auto lg:h-[700px] lg:row-span-2"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={main.photo.src}
            alt={main.photo.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: main.photo.pos }}
          />
          <div className={`${shade} h-[170px] lg:h-[300px]`} aria-hidden />
          <div className="absolute left-[18px] right-[18px] bottom-4 lg:left-9 lg:right-9 lg:bottom-9">
            {main.tag && <p className={`${EYEBROW} !text-[10px] lg:!text-[12px] text-[#f7b394]`}>{main.tag}</p>}
            <p style={SERIF} className="mt-1.5 mb-0 text-[25px] lg:mt-2.5 lg:text-[38px]">
              {main.name}
            </p>
            <p className="hidden lg:block mt-2 mb-0 text-[17px] leading-[1.65] text-warm-white/85">{main.text}</p>
          </div>
        </Link>

        {/* Dishes 2 and 3: name on the photo on phones, under the photo on computers */}
        {others.map((d) => (
          <Link
            key={d.n}
            href={menuHref}
            className="relative flex-none snap-start w-[262px] h-[340px] overflow-hidden text-warm-white no-underline lg:w-auto lg:h-auto lg:overflow-visible lg:text-charcoal"
          >
            <div className="absolute inset-0 lg:static lg:h-[250px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={d.photo.src}
                alt={d.photo.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                style={{ objectPosition: d.photo.pos }}
              />
            </div>
            <div className={`${shade} h-[170px] lg:hidden`} aria-hidden />
            <div className="absolute left-[18px] right-[18px] bottom-4 lg:static lg:mt-[18px]">
              {d.tag && <p className={`${EYEBROW} !text-[10px] text-[#f7b394] lg:hidden`}>{d.tag}</p>}
              <p style={SERIF_FAMILY} className="mt-1.5 mb-0 text-[25px] font-light lg:mt-0 lg:text-[24px] lg:font-normal">
                {d.name}
              </p>
              <p className="hidden lg:block mt-1.5 mb-0 text-[15px] leading-[1.55] text-[#5b6767]">{d.text}</p>
            </div>
          </Link>
        ))}
        {/* keeps the last card off the screen edge at the end of the swipe */}
        <div className="flex-none w-3.5 lg:hidden" aria-hidden />
      </div>

      <div className={`${PAD_X} pt-6 lg:hidden`}>
        <Link href={menuHref} className={`${LINK} inline-block`}>
          {t('menuLink')} →
        </Link>
      </div>
    </section>
  );
}
