'use client';

import { useEffect, useRef, useState } from 'react';

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  duration?: number;
}

const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  className = '',
  threshold = 0.12,
  rootMargin = '-8% 0px -8% 0px',
  once = true,
  delay = 0,
  direction = 'up',
  distance = 20,
  duration = 0.45,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    setReducedMotion(Boolean(mq?.matches));
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq?.addEventListener('change', onChange);
    return () => mq?.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  const offset = visible || reducedMotion ? 0 : distance;
  let transform = 'translate3d(0, 0, 0)';
  if (offset !== 0) {
    if (direction === 'up') transform = `translate3d(0, ${offset}px, 0)`;
    else if (direction === 'down') transform = `translate3d(0, -${offset}px, 0)`;
    else if (direction === 'left') transform = `translate3d(${offset}px, 0, 0)`;
    else if (direction === 'right') transform = `translate3d(-${offset}px, 0, 0)`;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: reducedMotion ? undefined : transform,
        transitionProperty: reducedMotion ? 'opacity' : 'transform, opacity',
        transitionDuration: `${reducedMotion ? 0.18 : duration}s`,
        transitionTimingFunction: reducedMotion ? 'ease' : 'var(--ease-out)',
        transitionDelay: delay ? `${delay}ms` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export default RevealOnScroll;
