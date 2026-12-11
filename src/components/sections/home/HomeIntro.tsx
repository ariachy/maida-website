import Link from 'next/link';
import { Locale } from '@/lib/i18n';
import { homeSection } from '@/lib/homeContent';
import { EYEBROW, LINK, PAD_X, SERIF, Em } from './shared';

/** One sentence about Maída, right under the first screen. Texts: admin → Homepage → 2. */
export default function HomeIntro({ translations, locale }: { translations: any; locale: Locale }) {
  const lang = locale === 'pt' ? 'pt' : 'en';
  const t = homeSection(translations, lang, 'homeIntro');

  return (
    // Phone: a compact, centred block (eyebrow on one line, sentence with even line lengths,
    // then the two opening lines in small capitals). Computer: the same, larger, with the story link.
    <section className={`${PAD_X} pt-14 pb-12 text-center lg:pt-[130px] lg:pb-[110px]`}>
      <p className={`${EYEBROW} !text-[10px] !tracking-[0.2em] lg:!text-[12px] lg:!tracking-[0.3em] text-terracotta [text-wrap:balance]`}>
        {t('eyebrow')}
      </p>
      <p
        style={SERIF}
        className="mt-4 mb-0 mx-auto max-w-[20em] text-[24px] leading-[1.32] [text-wrap:balance] lg:mt-8 lg:max-w-[1040px] lg:text-[clamp(34px,3.05vw,44px)] lg:leading-[1.28]"
      >
        <Em text={t('sentence')} className="text-terracotta" />
      </p>
      <Link href={`/${locale}/story/`} className={`${LINK} hidden lg:inline-block mt-10`}>
        {t('storyLink')} →
      </Link>
      <div className="lg:hidden">
        <span className="block mx-auto mt-7 w-10 h-px bg-terracotta/60" aria-hidden />
        <p className="mt-5 mb-0 text-[11px] leading-[2] tracking-[0.18em] uppercase text-[#3d4d4d]">
          {t('hours1')}
          <br />
          {t('hours2')}
        </p>
      </div>
    </section>
  );
}
