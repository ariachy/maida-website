'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { Locale } from '@/lib/i18n';
import { useBooking } from '@/hooks/useBooking';

interface NavbarProps {
  translations: any;
  locale: Locale;
}

export default function Navbar({ translations, locale }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDiscoverOpen, setIsDiscoverOpen] = useState(false);
  const [isMobileDiscoverOpen, setIsMobileDiscoverOpen] = useState(false);
  const discoverRef = useRef<HTMLLIElement>(null);
  const pathname = usePathname();
  
  const nav = translations?.nav || {};
  const footer = translations?.footer || {};
  
  // TheFork booking hook
  const { openWidget, isOpening } = useBooking(locale);
  
  // Helper function to safely get translation value
  const t = (key: string, fallback: string): string => {
    const value = nav[key];
    if (!value) return fallback;
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && value.label) return value.label;
    return fallback;
  };
  
  // Helper for footer translations (for discover links)
  const tf = (key: string, fallback: string): string => {
    const value = footer[key];
    if (!value) return fallback;
    if (typeof value === 'string') return value;
    return fallback;
  };
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (discoverRef.current && !discoverRef.current.contains(e.target as Node)) {
        setIsDiscoverOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsDiscoverOpen(false);
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);
  
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);
  
  // Navigation links with translations
  const navLinks = [
    { href: `/${locale}`, label: t('home', 'Home'), segment: '' },
    { href: `/${locale}/story`, label: t('story', 'Story'), segment: 'story' },
    { href: `/${locale}/menu`, label: t('menu', 'Menu'), segment: 'menu' },
    { href: `/${locale}/maida-sessions`, label: t('events', 'Maída Sessions'), segment: 'maida-sessions' },
    { href: `/${locale}/contact`, label: t('contact', 'Contact'), segment: 'contact' },
  ];
  
  // Discover dropdown links with translations
  // The `divider: true` flag adds visual separation above the link in the dropdown.
  const discoverLinks = [
    { href: `/${locale}/faq`, label: tf('faq', 'FAQ'), segment: 'faq', divider: false },
    { href: `/${locale}/join-us`, label: tf('joinUs', 'Join Us'), segment: 'join-us', divider: true },
  ];
  
  const isActiveLink = (segment: string) => {
    const pathSegments = pathname.split('/').filter(Boolean);
    const currentSegment = pathSegments[1] || '';
    return currentSegment === segment;
  };
  
  const isDiscoverActive = discoverLinks.some(link => isActiveLink(link.segment));

  // Homepage on computers: the bar of the "people, plates, playlists" design (links left,
  // cream logo centred, language and Reserve right). It is see-through over the first
  // screen and keeps exactly the same layout and height when the visitor scrolls; only
  // the colours change: cream bar, dark green text and the terracotta logo, like the bar
  // on the other pages (owner, 11 Dec 2026: same layout when scrolling, not dark green).
  // Phones, and every other page, keep the usual cream bar.
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;
  const overHero = isHome && !isScrolled;
  const heroLinks = navLinks.filter((l) => l.segment !== '');
  
  // Button text from translations
  const bookTableText = t('bookTable', 'Book a table');
  const loadingText = t('loading', 'Loading...');
  const discoverText = t('discover', 'Discover');
  
  return (
    <>
      <motion.nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 bg-warm-white/95 backdrop-blur-xl py-3 md:py-4 ${
          isScrolled ? 'shadow-sm' : ''
        } ${isHome && overHero ? 'md:bg-transparent md:backdrop-blur-none' : ''}`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Computer, homepage: the same bar at the top and when scrolled */}
        {isHome && (
          <div className={`hidden md:grid grid-cols-3 items-center h-[112px] px-14 text-[12px] tracking-[0.22em] uppercase transition-colors duration-500 ${overHero ? 'text-warm-white' : 'text-charcoal'}`} style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}>
            <ul className="flex items-center gap-9">
              {heroLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="relative group">
                    {link.segment === 'maida-sessions' ? 'Sessions' : link.label}
                    <span className="absolute -bottom-1 left-0 h-px w-0 bg-current transition-all duration-300 group-hover:w-full" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex justify-center">
              <Link href={`/${locale}`} aria-label="Maída">
                <Image src={overHero ? '/images/brand/logo-light.svg' : '/images/brand/logo.svg'} alt="maída" width={160} height={64} className="w-[118px] h-auto" priority />
              </Link>
            </div>
            <div className="flex justify-end items-center gap-9">
              <span className="flex items-center gap-2">
                {(['en', 'pt'] as const).map((loc, i) => (
                  <span key={loc} className="flex items-center gap-2">
                    {i > 0 && <span className="opacity-50" aria-hidden>/</span>}
                    <Link
                      href={loc === locale ? `/${locale}/` : `/${loc}/`}
                      hrefLang={loc}
                      lang={loc}
                      aria-current={loc === locale ? 'true' : undefined}
                      className={loc === locale ? '' : 'opacity-70 hover:opacity-100'}
                    >
                      {loc.toUpperCase()}
                    </Link>
                  </span>
                ))}
              </span>
              <button
                onClick={() => openWidget('button', 'navbar_desktop')}
                disabled={isOpening}
                className="uppercase tracking-[0.22em] pb-1 border-b border-current disabled:opacity-70"
              >
                {isOpening ? loadingText : (locale === 'pt' ? 'Reservar' : 'Reserve')}
              </button>
            </div>
          </div>
        )}

        <div className={`max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between ${isHome ? 'md:hidden' : ''}`}>
          {/* Logo */}
          <Link href={`/${locale}`} className="relative z-10">
            <Image
              src="/images/brand/logo.svg"
              alt="maída"
              width={160}
              height={64}
              className="h-14 md:h-16 w-auto"
              priority
            />
          </Link>
          
          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-8 lg:gap-12">
            {navLinks.map((link) => {
              const isActive = isActiveLink(link.segment);
              
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`relative font-nav text-base lg:text-lg transition-colors duration-300 tracking-wide group ${
                      isActive
                        ? 'text-terracotta'
                        : 'text-stone hover:text-terracotta'
                    }`}
                  >
                    {link.label}
                    <span 
                      className={`absolute -bottom-1 left-0 h-px bg-terracotta transition-all duration-400 ease-out ${
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      }`} 
                    />
                  </Link>
                </li>
              );
            })}
            
            {/* Discover Dropdown */}
            <li 
              ref={discoverRef}
              className="relative"
            >
              <button
                onClick={() => setIsDiscoverOpen(!isDiscoverOpen)}
                className={`flex items-center gap-1 font-nav text-base lg:text-lg transition-colors duration-300 tracking-wide ${
                  isDiscoverActive ? 'text-terracotta' : 'text-stone hover:text-terracotta'
                }`}
              >
                {discoverText}
                <ChevronDown 
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isDiscoverOpen ? 'rotate-180' : ''
                  }`} 
                />
              </button>
              
              <AnimatePresence>
                {isDiscoverOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-2"
                  >
                    <div className="bg-warm-white shadow-lg border border-sand/50 py-2 min-w-[180px]">
                      {discoverLinks.map((link) => {
                        const isActive = isActiveLink(link.segment);
                        
                        return (
                          <div key={link.href}>
                            {link.divider && (
                              <div className="my-2 mx-4 border-t border-sand/60" />
                            )}
                            <Link
                              href={link.href}
                              onClick={() => setIsDiscoverOpen(false)}
                              className={`block px-5 py-2.5 font-nav text-sm transition-colors ${
                                isActive 
                                  ? 'text-terracotta bg-sand/30' 
                                  : 'text-stone hover:text-terracotta hover:bg-sand/20'
                              }`}
                            >
                              {link.label}
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          </ul>
          
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher locale={locale} />
            {/* Desktop Reserve Button */}
            <button
              onClick={() => openWidget('button', 'navbar_desktop')}
              disabled={isOpening}
              className="btn btn-ghost text-sm py-2 px-5 font-nav disabled:opacity-70"
            >
              {isOpening ? loadingText : bookTableText}
            </button>
          </div>
          
          <div className="flex md:hidden items-center gap-3">
            <LanguageSwitcher locale={locale} compact />
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-charcoal"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </motion.nav>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-charcoal/50 z-50 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            <motion.div
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-warm-white z-50 md:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <div className="flex flex-col h-full p-6">
                <div className="flex justify-end mb-8">
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 text-charcoal"
                    aria-label="Close menu"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <nav className="flex-1">
                  <ul className="space-y-6">
                    {navLinks.map((link, index) => {
                      const isActive = isActiveLink(link.segment);
                      
                      return (
                        <motion.li
                          key={link.href}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Link
                            href={link.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`font-nav text-2xl transition-colors ${
                              isActive
                                ? 'text-terracotta'
                                : 'text-charcoal hover:text-terracotta'
                            }`}
                          >
                            {link.label}
                          </Link>
                        </motion.li>
                      );
                    })}
                    
                    {/* Mobile Discover Dropdown */}
                    <motion.li
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: navLinks.length * 0.1 }}
                    >
                      <button
                        onClick={() => setIsMobileDiscoverOpen(!isMobileDiscoverOpen)}
                        className={`flex items-center gap-2 font-nav text-2xl transition-colors ${
                          isDiscoverActive ? 'text-terracotta' : 'text-charcoal'
                        }`}
                      >
                        {discoverText}
                        <ChevronDown 
                          className={`w-5 h-5 transition-transform duration-200 ${
                            isMobileDiscoverOpen ? 'rotate-180' : ''
                          }`} 
                        />
                      </button>
                      
                      <AnimatePresence>
                        {isMobileDiscoverOpen && (
                          <motion.ul
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="mt-3 ml-4 space-y-3 overflow-hidden"
                          >
                            {discoverLinks.map((link) => {
                              const isActive = isActiveLink(link.segment);
                              
                              return (
                                <li key={link.href} className={link.divider ? 'pt-3 mt-3 border-t border-sand/60' : ''}>
                                  <Link
                                    href={link.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`block font-nav text-lg transition-colors ${
                                      isActive 
                                        ? 'text-terracotta' 
                                        : 'text-stone hover:text-terracotta'
                                    }`}
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  </ul>
                </nav>
                
                {/* Mobile Reserve Button */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openWidget('button', 'navbar_mobile');
                    }}
                    disabled={isOpening}
                    className="btn btn-primary w-full disabled:opacity-70"
                  >
                    {isOpening ? loadingText : bookTableText}
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
