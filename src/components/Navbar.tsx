import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, hashId?: string) => void;
  onOpenReserve: () => void;
}

interface NavItem {
  href: string;
  label: string;
  path: string;
  hashId?: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Início', path: '/' },
  { href: '/#degustacao', label: 'Degustação', path: '/', hashId: 'degustacao' },
  { href: '/cardapio', label: 'Cardápio', path: '/cardapio' },
  { href: '/#galeria', label: 'Ambiente', path: '/', hashId: 'galeria' },
  { href: '/#contato', label: 'Localização', path: '/', hashId: 'contato' },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onOpenReserve,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeHomeHref, setActiveHomeHref] = useState('/');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 30;
      setScrolled((prev) => (prev === next ? prev : next));
      if (currentPath === '/' && window.scrollY < 160) {
        setActiveHomeHref('/');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  useEffect(() => {
    if (currentPath !== '/') return;
    const sectionItems = NAV_ITEMS.filter((item) => item.hashId);
    const elements = sectionItems
      .map((item) => document.getElementById(item.hashId!))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHomeHref(`/#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentPath]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isCardapioSection = currentPath === '/cardapio' || currentPath.startsWith('/cardapio/');

  const isItemActive = (item: NavItem) => {
    if (isCardapioSection) {
      return item.path === '/cardapio';
    }
    if (currentPath === '/') {
      return activeHomeHref === item.href;
    }
    return false;
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem,
    closeDrawer = false
  ) => {
    e.preventDefault();
    if (closeDrawer) setDrawerOpen(false);
    if (item.path === '/') {
      setActiveHomeHref(item.href);
    }
    onNavigate(item.path, item.hashId);
  };

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-40 px-4 sm:px-6 lg:px-8 pointer-events-none">
        <nav
          aria-label="Navegação Principal"
          className={`pointer-events-auto max-w-[1160px] mx-auto flex items-center justify-between gap-8 px-5 py-3 rounded-[14px] backdrop-blur-xl border transition-[background-color,border-color,box-shadow] duration-200 ${
            scrolled
              ? 'bg-[#0c0d11]/92 border-[#d4a359]/40 shadow-[0_14px_40px_rgba(0,0,0,0.6)]'
              : 'bg-[#111217]/72 border-[#d4a359]/25 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
          }`}
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setDrawerOpen(false);
              setActiveHomeHref('/');
              onNavigate('/');
            }}
            aria-label="Braseiro São Pedro — Voltar ao início"
            className="relative flex items-center w-[124px] sm:w-[148px] h-[44px] sm:h-[52px] shrink-0 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
          >
            <img
              src="/assets/aistudio/teste__1080_x_1920_px___500_x_500_px___247_x_95_px___1__89f3571a.png"
              alt="Braseiro São Pedro — Est. 2025"
              width={247}
              height={95}
              className="w-full h-full object-contain select-none pointer-events-none"
            />
          </a>

          <ul className="hidden md:flex items-center gap-6 lg:gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = isItemActive(item);
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={item.path === '/cardapio' && isCardapioSection ? 'page' : undefined}
                    onClick={(e) => handleNavClick(e, item)}
                    className={`relative py-1.5 text-sm font-normal tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
                      isActive ? 'text-[#fbf1dc]' : 'text-[#b7bac4] hover:text-[#fbf1dc]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        aria-hidden="true"
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#eed4a3] to-[#c99748]"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenReserve}
              className="hover-lift hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-xs font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 shadow-[0_6px_22px_rgba(212,163,89,0.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
            >
              Reservar Mesa
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label={drawerOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={drawerOpen}
              className="press-scale md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[#d4a359]/30 text-[#eed4a3] hover:border-[#eed4a3]"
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
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="fixed inset-0 z-30 bg-[#0a0b0e]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6 px-6 md:hidden"
          >
            {NAV_ITEMS.map((item, idx) => (
              <motion.a
                key={item.href}
                href={item.href}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ delay: idx * 0.03, duration: 0.22, ease: EASE_OUT }}
                onClick={(e) => handleNavClick(e, item, true)}
                className={`press-scale font-serif text-3xl tracking-wide transition-colors ${
                  isItemActive(item)
                    ? 'text-[#dfb774]'
                    : 'text-[#fbf1dc] hover:text-[#dfb774]'
                }`}
              >
                {item.label}
              </motion.a>
            ))}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ delay: 0.12, duration: 0.22, ease: EASE_OUT }}
              onClick={() => {
                setDrawerOpen(false);
                onOpenReserve();
              }}
              className="press-scale mt-4 inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold"
            >
              Reservar Mesa
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
