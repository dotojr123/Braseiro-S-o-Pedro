'use client';

type MarqueeItem = {
  id: string;
  label: string;
  href?: string;
};

interface GradientMarqueeProps {
  items: MarqueeItem[];
  speed?: number;
  className?: string;
  onItemClick?: (item: MarqueeItem) => void;
}

const GradientMarquee: React.FC<GradientMarqueeProps> = ({
  items,
  speed = 40,
  className = '',
  onItemClick,
}) => {
  const renderTrack = (suffix: string, ariaHidden?: boolean) => (
    <div className="flex shrink-0 items-center gap-6 pr-6" aria-hidden={ariaHidden}>
      {items.map((item) => {
        const isExternal = Boolean(item.href?.startsWith('http'));
        return (
          <a
            key={`${item.id}${suffix}`}
            href={item.href}
            onClick={(e) => {
              if (!isExternal && onItemClick) {
                e.preventDefault();
                onItemClick(item);
              }
            }}
            className="press-scale inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4a359]/30 bg-[#14161e]/80 text-[#dfb774] text-xs font-medium hover:bg-[#d4a359]/20 hover:text-[#fbf1dc]"
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            <span className="text-[#eed4a3]" aria-hidden="true">
              ◆
            </span>
            {item.label}
          </a>
        );
      })}
    </div>
  );

  return (
    <div className={`marquee-wrap relative overflow-hidden ${className}`}>
      <div
        className="marquee-track flex w-max whitespace-nowrap animate-[marquee_40s_linear_infinite]"
        style={{ animationDuration: `${speed}s` }}
      >
        {renderTrack('')}
        {renderTrack('-copy', true)}
      </div>
      <span
        aria-hidden="true"
        className="absolute left-0 top-0 h-full w-16 bg-gradient-to-r from-[#0a0b0e] to-transparent pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-[#0a0b0e] to-transparent pointer-events-none"
      />
    </div>
  );
};

export default GradientMarquee;
