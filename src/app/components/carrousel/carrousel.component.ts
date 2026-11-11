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
 * and a single full-screen modal shared by every viewport size.
 * Keyboard: Escape closes, ←/→ navigate, Tab cycles inside the dialog.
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
  slideDirection = signal<'left' | 'right' | null>(null);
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
    if (this.slideDirection() !== null) return;
    this.slideDirection.set('left');
    const newIndex = this.modalImageIndex() - 1;
    this.modalImageIndex.set(newIndex < 0 ? this.images.length - 1 : newIndex);
    setTimeout(() => this.slideDirection.set(null), 400);
  }

  nextImage() {
    if (this.slideDirection() !== null) return;
    this.slideDirection.set('right');
    const newIndex = this.modalImageIndex() + 1;
    this.modalImageIndex.set(newIndex >= this.images.length ? 0 : newIndex);
    setTimeout(() => this.slideDirection.set(null), 400);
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
      const focusable = [this.closeBtn()?.nativeElement].filter(
        (el): el is HTMLButtonElement => !!el,
      );
      const arrows = Array.from(
        document.querySelectorAll<HTMLButtonElement>('.modal-arrow'),
      );
      const ring = [...focusable, ...arrows];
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
