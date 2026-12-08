import { animate } from 'animejs/animation';
import { onScroll } from 'animejs/events';
import { set, stagger } from 'animejs/utils';

/**
 * Shared motion language for the landing page.
 *
 * anime.js owns the interface motion (hero reveal, scroll reveals,
 * menu); GSAP keeps only the ScrollTrigger pinning and Lenis drives the
 * scroll. Every value here is a token so the page moves as one system
 * instead of a collection of unrelated durations.
 */
export const MOTION = {
  ease: 'out(3)',
  duration: {
    fast: 360,
    base: 620,
    slow: 900,
  },
  stagger: {
    tight: 45,
    base: 70,
  },
} as const;

/** True when the user asked the OS to reduce non-essential motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export interface ScrollRevealOptions {
  /** Element whose position triggers the reveal. */
  trigger: Element | string;
  /** Distance the target travels up into place, in px (or a percentage string). */
  y?: number | string;
  /** Delay between siblings, in ms. */
  staggerMs?: number;
  /** Delay before the first sibling, in ms. */
  delayMs?: number;
  duration?: number;
  /** Scroll threshold shorthand, container first: e.g. `'85% top'`. */
  enter?: string;
  leave?: string;
}

/**
 * Scroll reveal: children rise and fade in when the trigger crosses
 * the viewport, replay on re-entry, and pause off-screen.
 * Returns `null` under reduced motion after setting the final state.
 */
export function scrollReveal(
  targets: Parameters<typeof animate>[0],
  options: ScrollRevealOptions,
): ReturnType<typeof animate> | null {
  if (prefersReducedMotion()) {
    set(targets, { opacity: 1, y: 0 });
    return null;
  }

  return animate(targets, {
    opacity: [0, 1],
    y: [options.y ?? 40, typeof options.y === 'string' ? '0%' : 0],
    duration: options.duration ?? MOTION.duration.base,
    delay: stagger(options.staggerMs ?? MOTION.stagger.base, {
      start: options.delayMs ?? 0,
    }),
    ease: MOTION.ease,
    autoplay: onScroll({
      target: options.trigger,
      enter: options.enter ?? '85% top',
      leave: options.leave ?? 'top bottom',
      repeat: true,
      sync: false,
      onEnter: (self) => self.linked.restart(),
      onLeave: (self) => self.linked.pause(),
    }),
  });
}
