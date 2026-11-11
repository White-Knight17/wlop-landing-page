import {
  Component,
  effect,
  signal,
  HostListener,
  viewChild,
  ElementRef,
} from '@angular/core';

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
export class CarrouselComponent {
  hoveredIndex = signal<number | null>(null);
  modalOpen = signal(false);
  modalImageIndex = signal(0);
  dragging = signal(false);
  dragX = signal(0);
  private pointerId: number | null = null;
  private startX = 0;
  private previouslyFocused: HTMLElement | null = null;

  closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  /** Gallery images are generated: assets/galeria/wlop-cr1..16.webp */
  readonly images = Array.from({ length: 16 }, (_, i) => `wlop-cr${i + 1}.webp`);

  constructor() {
    // Move focus into the dialog once it is rendered so keyboard
    // users start inside it, instead of landing behind the overlay.
    effect(() => {
      if (this.modalOpen()) {
        this.closeBtn()?.nativeElement.focus();
      }
    });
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
      const arrows = Array.from(
        document.querySelectorAll<HTMLButtonElement>('.modal-arrow'),
      );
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
