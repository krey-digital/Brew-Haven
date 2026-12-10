'use client';

import { useEffect } from 'react';
import { initLenis, destroyLenis } from '@/lib/lenis';

export default function LenisScroll() {
  useEffect(() => {
    // Initialize Lenis on client side only
    const lenis = initLenis();

    return () => {
      destroyLenis();
    };
  }, []);

  return null; // This component doesn't render anything
}
