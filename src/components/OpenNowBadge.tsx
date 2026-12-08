import React, { useEffect, useState } from 'react';
import { currentSaoPauloMinutes, isOpenAtMinutes } from '../utils/openNow';

export const OpenNowBadge: React.FC = () => {
  const [open, setOpen] = useState(() => isOpenAtMinutes(currentSaoPauloMinutes()));

  useEffect(() => {
    const id = window.setInterval(() => setOpen(isOpenAtMinutes(currentSaoPauloMinutes())), 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p
      className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-[#d4a359]/30 bg-[#16171d]/70 text-xs text-[#fbf1dc]"
      role="status"
    >
      <span
        aria-hidden="true"
        className={`w-2 h-2 rounded-full ${open ? 'bg-emerald-400' : 'bg-rose-400'}`}
      />
      {open ? 'Aberto agora · até 01h' : 'Fechado agora · abre às 11h'}
    </p>
  );
};
