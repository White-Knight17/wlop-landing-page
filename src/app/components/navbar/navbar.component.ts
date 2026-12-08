import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  afterNextRender,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { animate } from 'animejs/animation';
import { createScope, type Scope } from 'animejs/scope';
import { set, stagger } from 'animejs/utils';
import { MOTION, prefersReducedMotion } from '../../motion/motion';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnDestroy {
  scrolled = signal(false);
  menuOpen = signal(false);

  private readonly navRef = viewChild<ElementRef<HTMLElement>>('navRoot');
  private readonly menuRef = viewChild<ElementRef<HTMLElement>>('mainMenu');
  private scope: Scope | null = null;

  constructor() {
    afterNextRender(() => {
      const nav = this.navRef()?.nativeElement;
      if (nav) {
        this.scope = createScope({ root: nav });
      }
    });
  }

  ngOnDestroy() {
    this.scope?.revert();
    this.scope = null;
  }

  menuItems = [
    { label: 'Arte', id: 'section-alice' },
    { label: 'Galería', id: 'section-galeria' },
    { label: 'Contacto', id: 'section-contacto' },
  ];

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 50);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      this.resetMenuItems();
    }
  }

  toggleMenu() {
    const open = !this.menuOpen();
    this.menuOpen.set(open);

    if (open) {
      this.animateMenuIn();
    } else {
      this.resetMenuItems();
    }
  }

  /**
   * Stagger the mobile menu items in. The panel's fade is CSS; the
   * items carry the reading order. Reduced motion leaves them in place.
   */
  private animateMenuIn() {
    const items = this.menuItemsElements();
    if (!items.length) return;

    if (prefersReducedMotion()) {
      set(items, { opacity: 1, y: 0 });
      return;
    }

    set(items, { opacity: 0, y: 16 });
    const run = () =>
      animate(items, {
        opacity: [0, 1],
        y: [16, 0],
        duration: MOTION.duration.fast,
        delay: stagger(55),
        ease: MOTION.ease,
      });

    if (this.scope) {
      this.scope.execute(run);
    } else {
      run();
    }
  }

  private resetMenuItems() {
    const items = this.menuItemsElements();
    if (items.length) {
      set(items, { opacity: 1, y: 0 });
    }
  }

  private menuItemsElements(): HTMLElement[] {
    const menu = this.menuRef()?.nativeElement;
    return menu ? Array.from(menu.querySelectorAll<HTMLElement>('.menu-item')) : [];
  }

  scrollTo(id: string) {
    this.menuOpen.set(false);
    this.resetMenuItems();
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth',
      });
    }
  }
}
