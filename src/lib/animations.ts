import { gsap } from "@/lib/gsap";

/**
 * Initialize scroll-triggered animations for all elements matching a selector
 * Each element gets its own trigger for reliable performance
 */
export function initScrollAnimations() {
  console.log("🎬 Initializing scroll animations...");

  // Helper function to animate elements
  const animateElements = (selector: string, fromState: any, toState: any, staggerDelay = 0) => {
    const elements = document.querySelectorAll(selector);
    console.log(`Found ${elements.length} elements for selector: ${selector}`);
    
    if (elements.length === 0) return;

    elements.forEach((el: any, index: number) => {
      try {
        // Set initial state
        gsap.set(el, fromState);

        // Animate to final state with ScrollTrigger
        gsap.to(el, {
          ...toState,
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            end: "top 70%",
            toggleActions: "play none none reverse",
            markers: false,
          },
          delay: index * staggerDelay,
        });
      } catch (e) {
        console.error(`Error animating element:`, e);
      }
    });
  };

  try {
    // ========== FADE IN UP ==========
    console.log("Setting up fade-in animations...");
    animateElements(".eyebrow", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.05);
    animateElements(
      ".section-head h2",
      { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, duration: 0.8 },
      0.1
    );
    animateElements(
      ".section-head p",
      { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, duration: 0.7 },
      0.05
    );

    // ========== SCALE IN ==========
    console.log("Setting up scale animations...");
    animateElements(".best-emoji", { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.7 }, 0.05);

    // ========== BUTTONS ==========
    animateElements(".page-pad .btn", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.6 }, 0.1);

    // ========== GALLERY SHOTS ==========
    animateElements(".shot", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.08);

    // ========== FOOTER ==========
    animateElements(".footer-grid > div", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.1);
    animateElements(".footer nav a", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.05);

    // ========== NAVBAR ==========
    animateElements(".navbar", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 });
    animateElements(".nav-links a", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.05);

    // ========== PILLS ==========
    animateElements(".pill", { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, 0.05);

    // ========== CARDS ==========
    animateElements(".card", { autoAlpha: 0, y: 40, rotation: -3 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.6 }, 0.1);

    // ========== CART LINES ==========
    animateElements(".cart-line", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.08);

    // ========== CHECKOUT ==========
    const checkout = document.querySelector(".checkout") as HTMLElement;
    if (checkout) {
      console.log("Setting up checkout animation...");
      gsap.set(checkout, { autoAlpha: 0, x: 50 });
      gsap.to(checkout, {
        autoAlpha: 1,
        x: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: checkout,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }

    // ========== ADMIN ==========
    animateElements(".admin-bar", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 });
    animateElements(".tabs button", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, 0.08);
    animateElements(".order", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.1);
    animateElements(".table-wrap tr", { autoAlpha: 0, y: 15 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.05);

    console.log("✅ Scroll animations initialized successfully!");
  } catch (error) {
    console.error("❌ Error initializing animations:", error);
  }
}
