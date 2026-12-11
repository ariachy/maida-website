'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    // When pathname or search params change, navigation is complete
    setIsNavigating(false);
  }, [pathname, searchParams]);

  // Safety net: never leave the veil up for more than 8 seconds, whatever started it.
  useEffect(() => {
    if (!isNavigating) return;
    const id = setTimeout(() => setIsNavigating(false), 8000);
    return () => clearTimeout(id);
  }, [isNavigating]);

  useEffect(() => {
    // Listen for clicks on links to show loading state immediately
    const handleClick = (e: MouseEvent) => {
      // A click that does not leave the page must not start the loading veil, because only a
      // page change clears it. Opening in a new tab (Ctrl, Cmd, Shift, middle button) stays here.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement;
      const link = target.closest('a');
      
      // data-stay marks a link whose click is handled on the page itself. Example: on the
      // phone first screen the first tap on "plates" only picks the word (found 11 Dec 2026:
      // the veil and the loading line stayed on screen after that tap).
      if (link && link.dataset.stay !== 'true') {
        const href = link.getAttribute('href');
        // Only show loader for internal navigation (not external links or anchors)
        if (href && href.startsWith('/') && !href.startsWith('/#')) {
          // Don't show if it's the same page
          if (href !== pathname) {
            setIsNavigating(true);
          }
        }
      }
    };

    // Capture phase: read data-stay before the page's own click handler changes it.
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [pathname]);

  return (
    <AnimatePresence>
      {isNavigating && (
        <>
          {/* Progress bar at top */}
          <motion.div
            className="fixed top-0 left-0 right-0 h-1 bg-terracotta z-[9999] origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 0.9 }}
            exit={{ scaleX: 1, opacity: 0 }}
            transition={{ 
              scaleX: { duration: 2, ease: 'easeOut' },
              opacity: { duration: 0.3, delay: 0.1 }
            }}
          />
          
          {/* Optional: Subtle overlay to indicate loading */}
          <motion.div
            className="fixed inset-0 bg-warm-white/30 backdrop-blur-[1px] z-[9998] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
        </>
      )}
    </AnimatePresence>
  );
}
