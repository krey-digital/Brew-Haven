import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Fade in elements from bottom with stagger
 */
export function animateFadeInUp(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.8,
    stagger: 0.1,
    delay: 0,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, y: 30 });
  gsap.to(selector, {
    autoAlpha: 1,
    y: 0,
    duration: defaults.duration,
    stagger: defaults.stagger,
    delay: defaults.delay,
    scrollTrigger: {
      trigger: selector,
      start: "top 85%",
      end: "top 60%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Scale in animation
 */
export function animateScaleIn(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.8,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, scale: 0.8 });
  gsap.to(selector, {
    autoAlpha: 1,
    scale: 1,
    duration: defaults.duration,
    scrollTrigger: {
      trigger: selector,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Slide in from left
 */
export function animateSlideInLeft(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.8,
    stagger: 0.1,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, x: -50 });
  gsap.to(selector, {
    autoAlpha: 1,
    x: 0,
    duration: defaults.duration,
    stagger: defaults.stagger,
    scrollTrigger: {
      trigger: selector,
      start: "top 85%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Slide in from right
 */
export function animateSlideInRight(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.8,
    stagger: 0.1,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, x: 50 });
  gsap.to(selector, {
    autoAlpha: 1,
    x: 0,
    duration: defaults.duration,
    stagger: defaults.stagger,
    scrollTrigger: {
      trigger: selector,
      start: "top 85%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Rotate in animation
 */
export function animateRotateIn(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.8,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, rotation: -180, scale: 0.5 });
  gsap.to(selector, {
    autoAlpha: 1,
    rotation: 0,
    scale: 1,
    duration: defaults.duration,
    scrollTrigger: {
      trigger: selector,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Text reveal - letter by letter
 */
export function animateTextReveal(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.05,
    stagger: 0.02,
    ...options,
  };

  gsap.set(selector, { perspective: 400 });
  gsap.set(`${selector} span`, { autoAlpha: 0, rotationZ: -10, z: 300 });

  gsap.to(`${selector} span`, {
    autoAlpha: 1,
    rotationZ: 0,
    z: 0,
    duration: defaults.duration,
    stagger: defaults.stagger,
    scrollTrigger: {
      trigger: selector,
      start: "top 85%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Counter animation
 */
export function animateCounter(selector: string, from: number, to: number, options: any = {}) {
  const defaults = {
    duration: 2,
    ...options,
  };

  gsap.to(selector, {
    innerText: to,
    duration: defaults.duration,
    snap: { innerText: 1 },
    scrollTrigger: {
      trigger: selector,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Parallax effect
 */
export function animateParallax(selector: string, speed = -100, options: any = {}) {
  gsap.to(selector, {
    y: speed,
    ease: "none",
    scrollTrigger: {
      trigger: selector,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      ...(options.scrollTrigger || {}),
    },
  });
}

/**
 * Pin and animate (keep element in view while scrolling)
 */
export function animatePinned(selector: string, duration = 3, options: any = {}) {
  gsap.to(selector, {
    scrollTrigger: {
      trigger: selector,
      start: "top top",
      end: `+=${duration * 1000}`,
      scrub: 1,
      pin: true,
      markers: false,
      ...(options.scrollTrigger || {}),
    },
  });
}

/**
 * Stagger cards animation
 */
export function animateCardStagger(selector: string, options: any = {}) {
  const defaults = {
    duration: 0.6,
    stagger: 0.15,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, y: 50, rotation: -5 });
  gsap.to(selector, {
    autoAlpha: 1,
    y: 0,
    rotation: 0,
    duration: defaults.duration,
    stagger: defaults.stagger,
    scrollTrigger: {
      trigger: selector,
      start: "top 80%",
      toggleActions: "play none none reverse",
    },
  });
}

/**
 * Line draw animation (SVG)
 */
export function animateLineDraw(selector: string, options: any = {}) {
  const defaults = {
    duration: 1.5,
    ...options,
  };

  const paths = document.querySelectorAll(`${selector} path`);
  paths.forEach((path: any) => {
    const length = path.getTotalLength();
    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    gsap.to(path, {
      strokeDashoffset: 0,
      duration: defaults.duration,
      scrollTrigger: {
        trigger: selector,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
    });
  });
}

/**
 * Gradient shift animation
 */
export function animateGradientShift(selector: string, options: any = {}) {
  const defaults = {
    duration: 3,
    ...options,
  };

  gsap.to(selector, {
    backgroundPosition: "200% center",
    duration: defaults.duration,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
}

/**
 * Blur in effect
 */
export function animateBlurIn(selector: string, options: any = {}) {
  const defaults = {
    duration: 1,
    ...options,
  };

  gsap.set(selector, { autoAlpha: 0, filter: "blur(10px)" });
  gsap.to(selector, {
    autoAlpha: 1,
    filter: "blur(0px)",
    duration: defaults.duration,
    scrollTrigger: {
      trigger: selector,
      start: "top 85%",
      toggleActions: "play none none reverse",
    },
  });
}
