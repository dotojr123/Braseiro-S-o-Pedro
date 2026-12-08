import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  onOpenReserve: () => void;
}

const NAV_ITEMS = [
  { href: '#degustacao', label: 'Degustação' },
  { href: '#cardapio-completo', label: 'Cardápio' },
  { href: '#galeria', label: 'Ambiente' },
  { href: '#concierge', label: 'Concierge' },
  { href: '#contato', label: 'Localização' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenReserve }) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState('#degustacao');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-6 lg:px-8 pointer-events-none">
        <nav
          aria-label="Navegação Principal"
          className={`pointer-events-auto max-w-[1160px] mx-auto flex items-center justify-between gap-8 px-5 py-3 rounded-[14px] backdrop-blur-xl border transition-colors duration-300 ${
            scrolled
              ? 'bg-[#0c0d11]/92 border-[#d4a359]/40 shadow-[0_14px_40px_rgba(0,0,0,0.6)]'
              : 'bg-[#111217]/72 border-[#d4a359]/25 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
          }`}
        >
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-serif text-lg sm:text-xl font-semibold tracking-[0.12em] uppercase text-[#fbf1dc] whitespace-nowrap shrink-0"
          >
            Braseiro São Pedro
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <ul className="hidden md:flex items-center gap-6 lg:gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setActiveHref(item.href)}
                    className={`relative py-1.5 text-sm font-normal tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors ${
                      isActive ? 'text-[#fbf1dc]' : 'text-[#b7bac4] hover:text-[#fbf1dc]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#eed4a3] to-[#c99748]"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              type="button"
              onClick={onOpenReserve}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-xs font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 shadow-[0_6px_22px_rgba(212,163,89,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
            >
              Reservar Mesa
            </motion.button>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label={drawerOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={drawerOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[#d4a359]/30 text-[#eed4a3] hover:border-[#eed4a3]"
            >
              {drawerOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu Mobile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-30 bg-[#0a0b0e]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6 px-6 md:hidden"
          >
            {NAV_ITEMS.map((item, idx) => (
              <motion.a
                key={item.href}
                href={item.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => {
                  setActiveHref(item.href);
                  setDrawerOpen(false);
                }}
                className="font-serif text-3xl text-[#fbf1dc] tracking-wide hover:text-[#dfb774] transition-colors"
              >
                {item.label}
              </motion.a>
            ))}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => {
                setDrawerOpen(false);
                onOpenReserve();
              }}
              className="mt-4 inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold"
            >
              Reservar Mesa
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
