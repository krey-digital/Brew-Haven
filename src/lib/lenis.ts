'use client';

import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';

let lenis: Lenis | null = null;

export function initLenis() {
  if (typeof window === 'undefined') return;
  
  // Create Lenis instance
  lenis = new Lenis({
    duration: 1.2, // Smooth scroll duration
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Easing function
    gestureDirection: 'vertical',
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2,
  } as any);

  // Sync Lenis with GSAP ticker
  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000); // Convert seconds to milliseconds
  });

  // Update ScrollTrigger on Lenis scroll
  lenis.on('scroll', () => {
    ScrollTrigger.update();
  });

  return lenis;
}

export function getLenis() {
  return lenis;
}

export function destroyLenis() {
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
}
