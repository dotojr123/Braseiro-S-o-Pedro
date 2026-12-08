/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import { AmbienceGallery } from './components/AmbienceGallery';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FeaturedSection } from './components/FeaturedSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { InteractiveDishStage } from './components/InteractiveDishStage';
import { Navbar } from './components/Navbar';
import { OfficialMenu } from './components/OfficialMenu';
import ClickSpark from './components/reactbits/ClickSpark';
import { ReservationModal } from './components/ReservationModal';
import { WorkspaceConcierge } from './components/WorkspaceConcierge';
import { googleSignIn, initAuth, logout } from './services/firebase';
import { upsertUserProfile } from './services/firestoreService';
import { Reservation, ReservationDraft } from './types';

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
    setReservePrefill(prefill ?? null);
    setReserveModalOpen(true);
  }, []);

  const handleReservationCreated = useCallback((created: Reservation) => {
    setReservations((prev) => [created, ...prev]);
  }, []);

  return (
    <ClickSpark
      sparkColor={['#f6deb0', '#dfb774', '#d4a359']}
      sparkSize={9}
      sparkRadius={22}
      sparkCount={8}
      duration={440}
      glow={0.65}
    >
      <div className="min-h-screen bg-[#0f1014] text-[#f5efe6]">
        <ScrollProgressBar />
        <Navbar onOpenReserve={() => openReserve()} />

        <main>
          <Hero onOpenReserve={() => openReserve()} />
          <InteractiveDishStage
            onOpenReserveWithNotes={(notes) => openReserve({ notes })}
          />
          <FeaturedSection onOpenReserve={() => openReserve()} />
          <OfficialMenu />
          <AmbienceGallery />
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
          <Footer onOpenReserve={() => openReserve()} />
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
    </ClickSpark>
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
