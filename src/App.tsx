/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import { AmbienceGallery } from './components/AmbienceGallery';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FeaturedSection } from './components/FeaturedSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { InteractiveDishStage } from './components/InteractiveDishStage';
import { MobileActionBar } from './components/MobileActionBar';
import { PopularDishes } from './components/PopularDishes';
import { ChefSpecials } from './components/ChefSpecials';
import { DiningAmbianceGallery } from './components/DiningAmbianceGallery';
import { CustomerTestimonials } from './components/CustomerTestimonials';
import { Navbar } from './components/Navbar';
import { CardapioPage } from './components/CardapioPage';
import { BebidasPage } from './components/BebidasPage';
import { EntradasPage } from './components/categories/EntradasPage';
import { CortesPage } from './components/categories/CortesPage';
import { AcompanhamentosPage } from './components/categories/AcompanhamentosPage';
import { ExecutivoPage } from './components/categories/ExecutivoPage';
import { SobremesasPage } from './components/categories/SobremesasPage';
import { VinhosPage } from './components/categories/VinhosPage';
import { ReservationModal } from './components/ReservationModal';
import { googleSignIn, initAuth, logout, testConnection } from './services/firebase';
import { upsertUserProfile } from './services/firestoreService';
import { MenuTabId, Reservation, ReservationDraft } from './types';
import {
  buildCardapioPath,
  buildCategoryRoute,
  CardapioFilterId,
  parseCardapioCategoryFromPath,
  parseCardapioFilterFromSearch,
} from './utils/menuFilter';

const WorkspaceConcierge = lazy(() =>
  import('./components/WorkspaceConcierge').then((m) => ({ default: m.WorkspaceConcierge }))
);

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left pointer-events-none bg-gradient-to-r from-[#c99748] via-[#f6deb0] to-[#d4a154] shadow-[0_0_12px_rgba(238,212,163,0.65)]"
    />
  );
}

function BraseiroApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [reservePrefill, setReservePrefill] = useState<Partial<ReservationDraft> | null>(
    null
  );

  useEffect(() => {
    const unsubscribe = initAuth(({ user: nextUser, accessToken: nextToken }) => {
      setUser(nextUser);
      setAccessToken(nextToken);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    void testConnection();
    const result = await googleSignIn();
    setUser(result.user);
    setAccessToken(result.accessToken);
    setAuthReady(true);
    await upsertUserProfile(result.user);
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setReservations([]);
  }, []);

  const openReserve = useCallback((prefill?: Partial<ReservationDraft>) => {
    void testConnection();
    setReservePrefill(prefill ?? null);
    setReserveModalOpen(true);
  }, []);

  const handleReservationCreated = useCallback((created: Reservation) => {
    setReservations((prev) => [created, ...prev]);
  }, []);

  const [pathname, setPathname] = useState(
    () => window.location.pathname.replace(/\/+$/, '') || '/'
  );
  const [locationSearch, setLocationSearch] = useState(() => window.location.search);
  const [pendingHash, setPendingHash] = useState<string | null>(
    () => window.location.hash.replace(/^#/, '') || null
  );

  useEffect(() => {
    if (pathname === '/admin') {
      void testConnection();
    }
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname.replace(/\/+$/, '') || '/');
      setLocationSearch(window.location.search);
      const nextHash = window.location.hash.replace(/^#/, '') || null;
      if (nextHash) setPendingHash(nextHash);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!pendingHash || pathname !== '/') return;
    const scrollToTarget = () => {
      const target = document.getElementById(pendingHash);
      if (!target) return;
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 96);
      window.scrollTo({ top, behavior: 'auto' });
    };

    const frame = window.requestAnimationFrame(() => {
      scrollToTarget();
    });
    const settleTimer = window.setTimeout(() => {
      scrollToTarget();
      setPendingHash(null);
    }, 180);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
    };
  }, [pendingHash, pathname]);

  const navigateTo = useCallback(
    (nextUrl: string, hashId?: string) => {
      const [rawPath, rawQuery = ''] = nextUrl.split('?');
      const normalized = rawPath.replace(/\/+$/, '') || '/';
      const nextSearch = rawQuery ? `?${rawQuery}` : '';
      const targetUrl = `${normalized}${nextSearch}${hashId ? `#${hashId}` : ''}`;

      if (normalized !== pathname || nextSearch !== locationSearch || hashId) {
        window.history.pushState({}, '', targetUrl);
      }

      if (normalized !== pathname) {
        setPathname(normalized);
        setLocationSearch(nextSearch);
        if (hashId) {
          setPendingHash(hashId);
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return;
      }

      if (nextSearch !== locationSearch) {
        setLocationSearch(nextSearch);
      }

      if (hashId) {
        const target = document.getElementById(hashId);
        if (target) {
          const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 96);
          window.scrollTo({ top, behavior: 'smooth' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [locationSearch, pathname]
  );

  const selectCategory = useCallback(
    (categoria: MenuTabId) => {
      navigateTo(buildCategoryRoute(categoria));
    },
    [navigateTo]
  );

  const openCardapio = useCallback(
    (categoria?: CardapioFilterId) => {
      if (categoria && categoria !== 'todas') {
        navigateTo(buildCategoryRoute(categoria));
        return;
      }
      navigateTo(buildCardapioPath(categoria));
    },
    [navigateTo]
  );

  const isAdminRoute = pathname === '/admin';
  const categorySubroute = parseCardapioCategoryFromPath(pathname);
  const cardapioFilter = parseCardapioFilterFromSearch(locationSearch);
  const isBebidasRoute =
    categorySubroute === 'bebidas' ||
    (pathname === '/cardapio' && cardapioFilter === 'bebidas');
  const isCardapioRoute = pathname === '/cardapio' && cardapioFilter !== 'bebidas';

  if (isBebidasRoute) {
    return (
      <div className="min-h-screen bg-[#08090c] text-[#f5efe6]">
        <Navbar
          currentPath="/cardapio/bebidas"
          onNavigate={navigateTo}
          onOpenReserve={() => openReserve()}
        />
        <BebidasPage
          onSelectCategory={selectCategory}
          onBackToMenu={() => navigateTo('/cardapio')}
          onNavigateHome={() => navigateTo('/')}
          onOpenReserve={(notes) => openReserve(notes ? { notes } : undefined)}
        />
        <MobileActionBar onOpenReserve={() => openReserve()} />
        <ReservationModal
          isOpen={reserveModalOpen}
          onClose={() => setReserveModalOpen(false)}
          user={user}
          prefill={reservePrefill}
          onReservationCreated={handleReservationCreated}
          onSignInRequest={handleGoogleSignIn}
        />
      </div>
    );
  }

  if (categorySubroute !== null) {
    const sharedProps = {
      onSelectCategory: selectCategory,
      onBackToMenu: () => navigateTo('/cardapio'),
      onNavigateHome: () => navigateTo('/'),
      onOpenReserve: (notes?: string) => openReserve(notes ? { notes } : undefined),
    };

    const renderCategoryPage = () => {
      switch (categorySubroute) {
        case 'entradas':
          return <EntradasPage {...sharedProps} />;
        case 'cortes':
          return <CortesPage {...sharedProps} />;
        case 'acompanhamentos':
          return <AcompanhamentosPage {...sharedProps} />;
        case 'executivo':
          return <ExecutivoPage {...sharedProps} />;
        case 'sobremesas':
          return <SobremesasPage {...sharedProps} />;
        case 'vinhos':
          return <VinhosPage {...sharedProps} />;
        default:
          return <EntradasPage {...sharedProps} />;
      }
    };

    return (
      <div className="min-h-screen bg-[#08090c] text-[#f5efe6]">
        <Navbar
          currentPath={pathname}
          onNavigate={navigateTo}
          onOpenReserve={() => openReserve()}
        />
        {renderCategoryPage()}
        <MobileActionBar onOpenReserve={() => openReserve()} />
        <ReservationModal
          isOpen={reserveModalOpen}
          onClose={() => setReserveModalOpen(false)}
          user={user}
          prefill={reservePrefill}
          onReservationCreated={handleReservationCreated}
          onSignInRequest={handleGoogleSignIn}
        />
      </div>
    );
  }

  if (isCardapioRoute) {
    return (
      <div className="min-h-screen bg-[#08090c] text-[#f5efe6]">
        <Navbar
          currentPath={pathname}
          onNavigate={navigateTo}
          onOpenReserve={() => openReserve()}
        />
        <CardapioPage
          initialFilter={cardapioFilter}
          onSelectCategory={selectCategory}
          onNavigateHome={() => navigateTo('/')}
          onOpenReserve={(notes) => openReserve(notes ? { notes } : undefined)}
        />
        <MobileActionBar onOpenReserve={() => openReserve()} />
        <ReservationModal
          isOpen={reserveModalOpen}
          onClose={() => setReserveModalOpen(false)}
          user={user}
          prefill={reservePrefill}
          onReservationCreated={handleReservationCreated}
          onSignInRequest={handleGoogleSignIn}
        />
      </div>
    );
  }

  if (isAdminRoute) {
    return (
      <>
        <div className="min-h-screen bg-[#0f1014] text-[#f5efe6]">
          <main className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10">
            <a href="/" className="inline-block mb-6 text-sm text-[#dfb774] hover:text-[#eed4a3]">
              ← Voltar ao site
            </a>
<Suspense fallback={<div className="min-h-[320px]" aria-hidden="true" />}>
          <WorkspaceConcierge
            authReady={authReady}
            user={user}
            accessToken={accessToken}
            reservations={reservations}
            onReservationsChange={setReservations}
            onGoogleSignIn={handleGoogleSignIn}
            onLogout={handleLogout}
            onOpenReserveWithPrefill={openReserve}
          />
          </Suspense>
          </main>
          <ReservationModal
            isOpen={reserveModalOpen}
            onClose={() => setReserveModalOpen(false)}
            user={user}
            prefill={reservePrefill}
            onReservationCreated={handleReservationCreated}
            onSignInRequest={handleGoogleSignIn}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#0f1014] text-[#f5efe6]">
        <ScrollProgressBar />
        <Navbar
          currentPath={pathname}
          onNavigate={navigateTo}
          onOpenReserve={() => openReserve()}
        />

        <main className="pb-20 md:pb-0">
          <Hero
            onOpenReserve={() => openReserve()}
            onOpenCardapio={() => openCardapio()}
          />
          <InteractiveDishStage
            onOpenReserveWithNotes={(notes) => openReserve({ notes })}
            onOpenCardapio={() => openCardapio()}
          />
          <PopularDishes onOpenCardapio={() => openCardapio()} />
          <FeaturedSection
            onOpenReserve={() => openReserve()}
            onOpenCardapio={openCardapio}
          />
          <ChefSpecials
            onOpenReserveWithDish={(notes) => openReserve({ notes })}
          />
          <DiningAmbianceGallery />
          <CustomerTestimonials onOpenReserve={() => openReserve()} />
          <AmbienceGallery />
          <Footer
            onOpenReserve={() => openReserve()}
            onOpenCardapio={() => openCardapio()}
          />
        </main>
        <MobileActionBar onOpenReserve={() => openReserve()} />

        <ReservationModal
          isOpen={reserveModalOpen}
          onClose={() => setReserveModalOpen(false)}
          user={user}
          prefill={reservePrefill}
          onReservationCreated={handleReservationCreated}
          onSignInRequest={handleGoogleSignIn}
        />
      </div>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BraseiroApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
