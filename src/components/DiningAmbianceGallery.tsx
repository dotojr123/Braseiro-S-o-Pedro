import React, { useState, useEffect } from 'react';
import { Flame, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GALLERY_ITEMS } from '../data/menuData';
import FoldText from './reactbits/FoldText';
import RevealOnScroll from './reactbits/RevealOnScroll';

export const DiningAmbianceGallery: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <section id="dining-ambiance" className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-[#0c0d11]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <RevealOnScroll direction="up" distance={30} duration={0.8} delay={60}>
              <FoldText
                text="Dining Ambiance"
                splitBy="word"
                hinge="top"
                foldStyle="paper"
                duration={0.6}
                stagger={0.03}
                foldAngle={90}
                creaseShading={0.5}
                trigger="scroll"
                hoverRefold={true}
                refoldRadius={130}
                refoldAngle={34}
                fontSize="clamp(1.75rem,4vw,2.5rem)"
                fontWeight={600}
                color="#eed4a3"
                className="font-serif !tracking-[0.005em] !leading-[1.15]"
              />
            </RevealOnScroll>
            <p className="text-sm text-[#888b96] mt-3">
              Salão, mesa, drinks e momentos no Braseiro São Pedro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                className="group rounded-2xl overflow-hidden border border-[#d4a359]/20 bg-[#14161e]/80 cursor-pointer"
                onClick={() => setSelectedItem(item)}
              >
                <RevealOnScroll
                  direction="up"
                  distance={20}
                  duration={0.6}
                  delay={idx * 80 + 100}
                >
                  <div className="relative h-[260px] overflow-hidden">
                    {!failedImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#161820] text-[#dfb774]">
                        <Flame size={28} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d11]/90 via-transparent to-transparent flex items-end p-5">
                      <span className="text-sm font-medium text-[#fbf1dc]">{item.caption}</span>
                    </div>
                  </div>
                </RevealOnScroll>
              </div>
            ))}
          </div>
        </div>
      </section>
      {selectedItem && <Lightbox item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </>
  );
};

const Lightbox: React.FC<{ item: (typeof GALLERY_ITEMS)[number]; onClose: () => void }> = ({
  item,
  onClose,
}) => {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[#06070a]/90 backdrop-blur-md flex items-center justify-center p-5"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar visualização"
          className="absolute top-6 right-6 z-10 w-11 h-11 rounded-full border border-[#d4a359]/40 bg-[#14161c]/80 text-[#eed4a3] flex items-center justify-center hover:border-[#eed4a3] transition-colors"
        >
          <X size={20} />
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-[920px] w-full flex flex-col items-center gap-3"
        >
          <img
            src={item.image}
            alt={item.alt}
            referrerPolicy="no-referrer"
            className="max-h-[80vh] w-auto rounded-[14px] border border-[#eed4a3]/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
          />
          <p className="text-sm text-[#eed4a3] text-center">{item.caption}</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
