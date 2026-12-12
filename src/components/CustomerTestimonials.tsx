import React from 'react';
import { PainPointTestimonials } from './ui/scattered-testimonials';

interface CustomerTestimonialsProps {
  onOpenReserve?: () => void;
}

export const CustomerTestimonials: React.FC<CustomerTestimonialsProps> = ({
  onOpenReserve,
}) => {
  return (
    <section
      id="testimonials"
      className="scroll-mt-20 py-14 sm:py-20 px-5 sm:px-8 border-y border-[#d4a359]/10 bg-[#0a0b0e] overflow-x-clip"
    >
      <PainPointTestimonials onCtaClick={onOpenReserve} />
    </section>
  );
};
