import React from 'react';
import { BentoMorphStudio } from './ui/bento-morph-studio';

interface InteractiveDishStageProps {
  onOpenReserveWithNotes: (notes: string) => void;
  onOpenCardapio: () => void;
}

export const InteractiveDishStage: React.FC<InteractiveDishStageProps> = ({
  onOpenReserveWithNotes,
  onOpenCardapio,
}) => {
  return (
    <section
      id="degustacao"
      className="scroll-mt-20 relative bg-[#0c0d11] border-t border-[#d4a359]/10"
      aria-label="Degustação na Brasa"
    >
      <BentoMorphStudio
        onOpenCardapio={onOpenCardapio}
        onOpenReserve={(notes) =>
          onOpenReserveWithNotes(notes ?? 'Reserva via Experiência Braseiro São Pedro')
        }
      />
    </section>
  );
};
