'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Check } from 'lucide-react';
import { Locale, locales, languageNames, addLocaleToPathname, removeLocaleFromPathname } from '@/lib/i18n';

interface LanguageSwitcherProps {
  locale: Locale;
  compact?: boolean;
}

/**
 * Computer: both languages always visible as "EN | PT" — one click switches.
 * Phone (compact): a small "EN ▾" button that opens English / Português (owner's choice,
 * Dec 2026), which keeps the phone bar calm next to the logo and the menu button.
 */
export default function LanguageSwitcher({ locale, compact = false }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const getLocalePath = (targetLocale: Locale) => {
    const cleanPath = removeLocaleFromPathname(pathname);
    return addLocaleToPathname(cleanPath, targetLocale);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (compact) {
    return (
      <div ref={ref} className="relative font-nav">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="true"
          aria-expanded={open}
          aria-label={`Language: ${languageNames[locale]}`}
          className="h-11 px-2.5 flex items-center gap-1.5 text-[14px] font-medium uppercase text-charcoal"
        >
          {locale}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        {open && (
          <div role="menu" className="absolute right-0 top-[46px] w-40 bg-warm-white rounded-[14px] shadow-[0_10px_30px_rgba(0,0,0,0.25)] p-1.5 text-[15px] z-50">
            {locales.map((loc) => {
              const active = loc === locale;
              return (
                <Link
                  key={loc}
                  role="menuitem"
                  href={getLocalePath(loc)}
                  hrefLang={loc}
                  lang={loc}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between h-11 px-3 rounded-[10px] ${active ? 'text-terracotta bg-sand/30' : 'text-charcoal'}`}
                >
                  {languageNames[loc]}
                  {active && <Check className="w-4 h-4" aria-hidden />}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <nav aria-label="Language" className="flex items-center gap-1.5 text-sm font-nav tracking-wide">
      {locales.map((loc, i) => {
        const active = loc === locale;
        return (
          <span key={loc} className="flex items-center">
            {i > 0 && <span className="mx-1 text-stone/40 select-none" aria-hidden>|</span>}
            <Link
              href={getLocalePath(loc)}
              hrefLang={loc}
              lang={loc}
              aria-current={active ? 'true' : undefined}
              aria-label={languageNames[loc]}
              className={`px-1.5 py-1 uppercase transition-colors ${
                active ? 'text-terracotta font-medium underline underline-offset-4 decoration-terracotta/60' : 'text-stone hover:text-charcoal'
              }`}
            >
              {loc}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
