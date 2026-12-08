import React, { useEffect, useState } from 'react';
import { Flame, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GALLERY_ITEMS } from '../data/menuData';
import RevealOnScroll from './reactbits/RevealOnScroll';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const DiningAmbianceGallery: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);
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
    <>
      <section id="dining-ambiance" className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-[#0c0d11]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <RevealOnScroll direction="up" distance={18} duration={0.4}>
              <h2 className="font-serif font-semibold text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
                Dining Ambiance
              </h2>
            </RevealOnScroll>
            <p className="text-sm text-[#888b96] mt-3">
              Salão, mesa, drinks e momentos no Braseiro São Pedro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_ITEMS.map((item, idx) => (
              <RevealOnScroll
                key={item.id}
                direction="up"
                distance={16}
                duration={0.4}
                delay={idx * 50}
              >
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  aria-label={`Ampliar ${item.caption}`}
                  className="press-scale group w-full text-left rounded-2xl overflow-hidden border border-[#d4a359]/20 bg-[#14161e]/80 cursor-pointer hover:border-[#d4a359]/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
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
                        className="hover-img-scale w-full h-full object-cover"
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
                </button>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-[#06070a]/90 backdrop-blur-md flex items-center justify-center p-5"
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Fechar visualização"
              className="press-scale absolute top-6 right-6 z-10 w-11 h-11 rounded-full border border-[#d4a359]/40 bg-[#14161c]/80 text-[#eed4a3] flex items-center justify-center hover:border-[#eed4a3]"
            >
              <X size={20} />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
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
    </>
  );
};
