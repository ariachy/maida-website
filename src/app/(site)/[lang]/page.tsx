import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { isValidLocale } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { getServerTranslations } from '@/lib/translations';

// Components
import Hero from '@/components/sections/Hero';
import HomeIntro from '@/components/sections/home/HomeIntro';
import HomePlates from '@/components/sections/home/HomePlates';
import HomeBar from '@/components/sections/home/HomeBar';
import HomeSessions from '@/components/sections/home/HomeSessions';
import HomeFind from '@/components/sections/home/HomeFind';
import { homePhoto } from '@/lib/homeContent';

// Static + on-demand revalidation. A translations/all publish busts the [lang]
// layout (which includes this page); hourly is the safety-net fallback.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  const locale = params.lang;

  if (!isValidLocale(locale)) {
    return {};
  }

  const isPortuguese = locale === 'pt';

  return generatePageMetadata({
    title: isPortuguese
      ? 'Maída - Sabores Mediterrânicos. Alma Libanesa | Lisboa'
      : 'Maída - Mediterranean Flavours. Lebanese Soul | Lisbon',
    description: isPortuguese
      ? 'Um lugar de encontro para pratos partilhados, vinhos naturais e noites que perduram. Restaurante-bar em Cais do Sodré, Lisboa.'
      : 'A gathering place for shared plates, natural wines, and evenings that linger. Restaurant-bar in Cais do Sodré, Lisbon.',
    path: '',
    locale,
  });
}

export default async function HomePage({
  params,
}: {
  params: { lang: string };
}) {
  const locale = params.lang;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const translations = await getServerTranslations(locale);

  return (
    <div className="overflow-x-hidden bg-warm-white text-charcoal" style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}>
      {/* First photo of the first screen, for phones and for computers (LCP) */}
      <link rel="preload" as="image" type="image/webp" href={homePhoto(translations, 'heroPhonePeople').src} media="(max-width: 767px)" />
      <link rel="preload" as="image" type="image/webp" href={homePhoto(translations, 'heroOpening').src} media="(min-width: 768px)" />
      {/*
        The homepage, top to bottom (Dec 2026). Every text and photo can be changed in the
        admin panel under Content → Homepage; the standard versions are in src/lib/homeContent.ts.
      */}
      <Hero translations={translations} locale={locale} />
      <HomeIntro translations={translations} locale={locale} />
      <HomePlates translations={translations} locale={locale} />
      <HomeBar translations={translations} locale={locale} />
      <HomeSessions translations={translations} locale={locale} />
      <HomeFind translations={translations} locale={locale} />
    </div>
  );
}
