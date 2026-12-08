import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  afterNextRender,
  effect,
  signal,
  viewChild,
} from '@angular/core';
import { animate } from 'animejs/animation';
import { onScroll } from 'animejs/events';
import { createScope, type Scope } from 'animejs/scope';
import { createTimeline } from 'animejs/timeline';
import { set } from 'animejs/utils';
import { MOTION, prefersReducedMotion, scrollReveal } from '../../motion/motion';

/**
 * Gallery: skewed thumbnails in a responsive grid (2 → 3 → 4 columns)
 * opening a carousel-style lightbox.
 *
 * The dialog is a real track: all slides coexist and the strip
 * translates physically, so the outgoing image is visible while the
 * next one enters (no enter-only "teleport" animation).
 * Mouse/touch drag on the viewport, arrows + ←/→ keys on desktop,
 * Escape closes, Tab cycles inside the dialog. Navigation is clamped
 * at the ends — no wrap-around sweep across the whole strip.
 */
@Component({
  selector: 'app-carrousel',
  templateUrl: './carrousel.component.html',
  styleUrl: './carrousel.component.css',
})
export class CarrouselComponent implements OnDestroy {
  hoveredIndex = signal<number | null>(null);
  modalOpen = signal(false);
  modalImageIndex = signal(0);
  dragging = signal(false);
  dragX = signal(0);
  private pointerId: number | null = null;
  private startX = 0;
  private previouslyFocused: HTMLElement | null = null;
  private readonly galleryRoot = viewChild<ElementRef<HTMLElement>>('galleryRoot');
  private scope: Scope | null = null;

  closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  modalViewport = viewChild<ElementRef<HTMLElement>>('modalViewport');

  /** Gallery images are generated: assets/galeria/wlop-cr1..16.webp */
  readonly images = Array.from({ length: 16 }, (_, i) => `wlop-cr${i + 1}.webp`);

  constructor() {
    // Move focus into the dialog once it is rendered so keyboard
    // users start inside it, instead of landing behind the overlay.
    effect(() => {
      if (this.modalOpen()) {
        this.closeBtn()?.nativeElement.focus();
        this.animateModalIn();
      }
    });

    afterNextRender(() => this.initReveal());
  }

  ngOnDestroy() {
    this.scope?.revert();
    this.scope = null;
  }

  /**
   * Gallery entrance: the title rises out of its mask while the skewed
   * thumbnails settle in a short wave. The skew lives on the item, so
   * the reveal animates the inner content and never fights the hover
   * transform.
   */
  private initReveal() {
    const root = this.galleryRoot()?.nativeElement;
    if (!root) return;

    this.scope = createScope({
      root,
      defaults: { ease: MOTION.ease },
      mediaQueries: {
        reduce: '(prefers-reduced-motion: reduce)',
      },
    });

    this.scope.add((self) => {
      const title = root.querySelector<HTMLElement>('.gallery-title');
      const grid = root.querySelector<HTMLElement>('.gallery-grid');
      const tiles = root.querySelectorAll<HTMLElement>('.parallelogram-content');
      if (!title || !grid) return;

      if (self?.matches['reduce']) {
        set([title, ...tiles], { opacity: 1, y: 0 });
        return;
      }

      set(title, { y: '110%' });

      createTimeline({
        defaults: { ease: MOTION.ease },
        autoplay: onScroll({
          target: title.closest<HTMLElement>('.gallery-title-mask') ?? title,
          enter: '85% top',
          leave: 'top bottom',
          repeat: true,
          sync: false,
          onEnter: (observer) => observer.linked.restart(),
          onLeave: (observer) => observer.linked.pause(),
        }),
      }).add(title, { y: ['110%', '0%'], duration: 820 });

      scrollReveal(tiles, {
        trigger: grid,
        y: 34,
        staggerMs: MOTION.stagger.tight,
        duration: 600,
        delayMs: 60,
        enter: '85% top',
      });
    });
  }

  /**
   * Lightbox entrance: the dialog's viewport settles a couple of pixels
   * forward while the CSS overlay fades, so the open feels physical
   * without animating the whole track.
   */
  private animateModalIn() {
    if (prefersReducedMotion()) return;

    const viewport = this.modalViewport()?.nativeElement;
    if (!viewport) return;

    set(viewport, { opacity: 0, scale: 0.97 });
    const run = () =>
      animate(viewport, {
        opacity: [0, 1],
        scale: [0.97, 1],
        duration: MOTION.duration.fast,
        ease: MOTION.ease,
      });

    if (this.scope) {
      this.scope.execute(run);
    } else {
      run();
    }
  }

  onHover(index: number) {
    this.hoveredIndex.set(index);
  }

  onLeave() {
    this.hoveredIndex.set(null);
  }

  openModal(index: number) {
    this.previouslyFocused = document.activeElement as HTMLElement;
    this.modalImageIndex.set(index);
    this.dragX.set(0);
    this.modalOpen.set(true);
  }

  closeModal() {
    this.modalOpen.set(false);
    // Return focus to trigger element
    if (this.previouslyFocused) {
      this.previouslyFocused.focus();
      this.previouslyFocused = null;
    }
  }

  prevImage() {
    if (this.modalImageIndex() > 0) {
      this.modalImageIndex.update((i) => i - 1);
    }
  }

  nextImage() {
    if (this.modalImageIndex() < this.images.length - 1) {
      this.modalImageIndex.update((i) => i + 1);
    }
  }

  /* ─── Drag / swipe navigation ─── */

  onPointerDown(event: PointerEvent) {
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.dragging.set(true);
    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is best-effort; drag still works over the viewport.
    }
  }

  onPointerMove(event: PointerEvent) {
    if (!this.dragging() || event.pointerId !== this.pointerId) return;
    this.dragX.set(event.clientX - this.startX);
  }

  onPointerUp(event: PointerEvent) {
    if (!this.dragging() || event.pointerId !== this.pointerId) return;
    const dx = this.dragX();
    const viewport = event.currentTarget as HTMLElement;
    this.dragging.set(false);
    this.dragX.set(0);
    this.pointerId = null;
    // Release past ~20% of the viewport (or 80px, whichever is smaller)
    if (Math.abs(dx) > Math.min(80, viewport.clientWidth * 0.2)) {
      if (dx < 0) {
        this.nextImage();
      } else {
        this.prevImage();
      }
    }
  }

  onPointerCancel() {
    this.dragging.set(false);
    this.dragX.set(0);
    this.pointerId = null;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (!this.modalOpen()) return;

    if (event.key === 'Escape') {
      this.closeModal();
    } else if (event.key === 'ArrowLeft') {
      this.prevImage();
    } else if (event.key === 'ArrowRight') {
      this.nextImage();
    } else if (event.key === 'Tab') {
      // Minimal focus trap: cycle through the three dialog controls.
      const close = this.closeBtn()?.nativeElement;
      const arrows = Array.from(document.querySelectorAll<HTMLButtonElement>('.modal-arrow'));
      const ring = [...(close ? [close] : []), ...arrows];
      if (ring.length < 2) return;
      const first = ring[0];
      const last = ring[ring.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }
}
