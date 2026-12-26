import { useEffect, useRef } from 'react';

// Calls onChange with how far a tall section has been scrolled through, from 0 to 1.
export function useScrolled(ref, onChange) {
  const report = useRef(onChange);
  report.current = onChange;
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = ref.current.getBoundingClientRect();
      report.current(Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - innerHeight))), box);
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
    };
  }, [ref]);
}
