import { useId, useState } from 'react';

/** Hover or keyboard focus shows a gauge's tooltip; the tooltip describes the gauge for screen readers */
export function useGaugeTooltip() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return {
    open,
    id,
    triggerProps: {
      tabIndex: 0,
      'aria-describedby': id,
      onMouseEnter: () => setOpen(true),
      onMouseLeave: () => setOpen(false),
      onFocus: () => setOpen(true),
      onBlur: () => setOpen(false),
    },
  };
}
