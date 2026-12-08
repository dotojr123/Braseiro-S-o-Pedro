import React, { useEffect, useState } from 'react';
import { Flame, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GALLERY_ITEMS } from '../data/menuData';
import FoldText from './reactbits/FoldText';
import TiltedCard from './reactbits/TiltedCard';

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const AmbienceGallery: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(
    null
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  return (
    <section
      id="galeria"
      className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-gradient-to-b from-[#14161c]/65 to-[#0c0d11]/85 overflow-hidden"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <header className="text-center mb-10 sm:mb-14">
          <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
            Atmosfera &amp; Hospitalidade
          </p>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] text-[#eed4a3]">
            <FoldText
              text="Ambiente & Gastronomia"
              splitBy="char"
              hinge="top"
              foldStyle="paper"
              duration={0.65}
              stagger={0.03}
              foldAngle={90}
              creaseShading={0.5}
              trigger="scroll"
              hoverRefold={true}
              refoldRadius={130}
              refoldAngle={34}
              fontSize="clamp(2rem, 4vw, 2.85rem)"
              fontWeight={500}
              color="#eed4a3"
              className="font-serif !tracking-[0.005em] !leading-[1.15]"
            />
          </h2>
          <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GALLERY_ITEMS.map((item) => (
            <TiltedCard
              key={item.id}
              imageSrc={!failedImages[item.id] ? item.image : undefined}
              altText={item.alt}
              captionText={item.caption}
              containerWidth="100%"
              imageWidth="100%"
              containerHeight="clamp(230px, 26vw, 330px)"
              imageHeight="clamp(230px, 26vw, 330px)"
              radius={14}
              rotateAmplitude={10}
              scaleOnHover={1.03}
              glare={0.32}
              glareColor="#f6deb0"
              shadow={0.55}
              showTooltip={false}
              displayOverlayContent={true}
              overlayDepth={26}
              flipOnClick={false}
              onClick={() => setSelectedItem(item)}
              style={
                {
                  '--tc-rim-color': 'rgba(212, 163, 89, 0.28)',
                  '--tc-rim-light': 'rgba(238, 212, 163, 0.22)',
                  '--tc-shadow-color': 'rgba(0, 0, 0, 0.72)',
                } as React.CSSProperties
              }
              overlayContent={
                <div className="w-full h-full flex items-end">
                  <div className="w-full pt-12 pb-3.5 px-4 bg-gradient-to-t from-[#0a0b0e]/92 via-[#0a0b0e]/50 to-transparent rounded-b-[14px]">
                    <span className="text-sm text-[#fbf1dc] tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                      {item.caption}
                    </span>
                  </div>
                </div>
              }
            >
              {failedImages[item.id] && (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#161820] text-[#dfb774]">
                  <Flame size={28} />
                  <span className="font-serif text-base text-[#fbf1dc]">
                    {item.caption}
                  </span>
                </div>
              )}
              {!failedImages[item.id] && (
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  className="hidden"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                  }
                />
              )}
            </TiltedCard>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-[#06070a]/88 backdrop-blur-md flex items-center justify-center p-5"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Fechar visualização"
              className="absolute top-6 right-6 w-11 h-11 rounded-full border border-[#d4a359]/40 bg-[#14161c]/80 text-[#eed4a3] flex items-center justify-center hover:border-[#eed4a3]"
            >
              <X size={20} />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.26, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[920px] w-full flex flex-col items-center gap-3"
            >
              <img
                src={selectedItem.image}
                alt={selectedItem.alt}
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-auto rounded-[14px] border border-[#eed4a3]/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
              />
              <p className="text-sm text-[#eed4a3] text-center">{selectedItem.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
