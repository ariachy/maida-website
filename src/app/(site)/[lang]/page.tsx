import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { isValidLocale } from '@/lib/i18n';
import { generatePageMetadata } from '@/lib/seo';
import { getServerTranslations } from '@/lib/translations';

// Components
import Hero from '@/components/sections/Hero';
import Story from '@/components/sections/Story';
import MenuHighlights from '@/components/sections/MenuHighlights';
import Visit from '@/components/sections/Visit';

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
    <div className="overflow-x-hidden">
      {/* First photo of the first screen, for phones and for computers (LCP) */}
      <link rel="preload" as="image" type="image/webp" href="/images/home-hero/phone-people.webp" media="(max-width: 767px)" />
      <link rel="preload" as="image" type="image/webp" href="/images/home-hero/computer-candles.webp" media="(min-width: 768px)" />
      <Hero translations={translations} locale={locale} />
      <Story translations={translations} locale={locale} />
      <MenuHighlights translations={translations} locale={locale} />
      <Visit translations={translations} locale={locale} />
    </div>
  );
}
