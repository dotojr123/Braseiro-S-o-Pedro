import React from 'react';
import { Testimonials } from './ui/unique-testimonial';

interface CustomerTestimonialsProps {
  onOpenReserve?: () => void;
}

export const CustomerTestimonials: React.FC<CustomerTestimonialsProps> = () => {
  return (
    <section
      id="testimonials"
      aria-label="Avaliações dos clientes"
      className="scroll-mt-20 py-14 sm:py-20 px-5 sm:px-8 border-y border-[#d4a359]/10 bg-[#0a0b0e] overflow-x-clip"
    >
      <div className="mx-auto max-w-4xl">
        <Testimonials />
      </div>
    </section>
  );
};
