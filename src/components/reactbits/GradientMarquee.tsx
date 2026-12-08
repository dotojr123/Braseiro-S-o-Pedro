'use client';

import { useRef, useState, useEffect } from 'react';

type MarqueeItem = {
  id: string;
  label: string;
  href?: string;
};

interface GradientMarqueeProps {
  items: MarqueeItem[];
  speed?: number;
  className?: string;
  gradientFrom?: string;
  gradientVia?: string;
  gradientTo?: string;
}

const GradientMarquee: React.FC<GradientMarqueeProps> = ({
  items,
  speed = 40,
  className = '',
  gradientFrom = 'transparent',
  gradientVia = '#d4a359',
  gradientTo = 'transparent',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => {
      setWidth(root.scrollWidth);
    });
    ro.observe(root);
    setWidth(root.scrollWidth);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className={`relative overflow-hidden ${className}`}
      style={{ maskImage: 'linear-gradient(to right, black 0%, black 100%)' }}
    >
      <div
        className="inline-flex gap-8 whitespace-nowrap animate-[marquee_40s_linear_infinite]"
        style={{
          animationDuration: `${speed}s`,
          animationTimingFunction: 'linear',
          animationIterationCount: 'infinite',
          '--marquee-translate': `-${width}px`,
        }}
      >
        {items.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4a359]/30 bg-[#14161e]/80 text-[#dfb774] text-xs font-medium hover:bg-[#d4a359]/20 hover:text-[#fbf1dc] transition-colors"
            target={item.href ? '_blank' : undefined}
            rel={item.href ? 'noopener noreferrer' : undefined}
          >
            <span className="text-[#eed4a3]">◆</span>
            {item.label}
          </a>
        ))}
        {items.map((item) => (
          <a
            key={item.id + '-copy'}
            href={item.href}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4a359]/30 bg-[#14161e]/80 text-[#dfb774] text-xs font-medium hover:bg-[#d4a359]/20 hover:text-[#fbf1dc] transition-colors"
            target={item.href ? '_blank' : undefined}
            rel={item.href ? 'noopener noreferrer' : undefined}
          >
            <span className="text-[#eed4a3]">◆</span>
            {item.label}
          </a>
        ))}
      </div>
      {/* gradient masks on both ends */}
      <span
        className="absolute left-0 top-0 h-full w-16 bg-gradient-to-r from-[#0a0b0e] to-transparent pointer-events-none"
      />
      <span
        className="absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-[#0a0b0e] to-transparent pointer-events-none"
      />
    </div>
  );
};

export default GradientMarquee;
