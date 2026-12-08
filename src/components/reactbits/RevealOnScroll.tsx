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
  rootMargin = '-10% 0px -10% 0px',
  once = true,
  delay = 0,
  direction = 'up',
  distance = 24,
  duration = 0.6,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const triggeredRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!triggeredRef.current || !once) {
            triggeredRef.current = true;
            setTimeout(() => setVisible(true), delay);
          }
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once, delay]);

  const axis = direction === 'up' || direction === 'down' ? 'y' : 'x';
  const sign = direction === 'up' || direction === 'left' ? 1 : -1;
  const initial = visible
    ? { opacity: 1, [axis]: 0 }
    : { opacity: 0, [axis]: sign * distance };

  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: visible ? 1 : 0, transform: `translate${axis === 'y' ? 'Y' : 'X'}(${initial[axis]}px)` }}
    >
      {visible ? (
        <span
          style={{
            transition: `all ${duration}s ${delay ? `cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms` : 'cubic-bezier(0.22, 1, 0.36, 1)'}`,
            opacity: 1,
            [axis]: 0,
            display: 'inline-block',
          }}
        >
          {children}
        </span>
      ) : (
        <span style={{ opacity: 0, [axis]: sign * distance }}>
          {children}
        </span>
      )}
    </div>
  );
};

export default RevealOnScroll;
