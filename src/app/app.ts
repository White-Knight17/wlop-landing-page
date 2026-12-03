import {
  Component,
  afterNextRender,
  ViewChildren,
  QueryList,
  ElementRef,
  OnDestroy,
  Inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DOCUMENT } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { NavbarComponent } from './components/navbar/navbar.component';
import { HeroComponent } from './components/hero/hero.component';
import { AliceComponent } from './components/alice/alice.component';
import { FiamaComponent } from './components/fiama/fiama.component';
import { MicaComponent } from './components/mica/mica.component';
import { CarrouselComponent } from './components/carrousel/carrousel.component';
import { ContactoComponent } from './components/contacto/contacto.component';
import { FooterComponent } from './components/footer/footer.component';
import { prefersReducedMotion } from './motion/motion';

/** Sections that stay pinned while their artwork is on screen. */
const PINNED_SECTION_IDS = ['section-alice', 'section-fiama', 'section-mica'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    HeroComponent,
    AliceComponent,
    FiamaComponent,
    MicaComponent,
    CarrouselComponent,
    ContactoComponent,
    FooterComponent,
  ],
  template: `
    <a href="#main-content" class="skip-link">Saltar al contenido principal</a>
    <app-navbar></app-navbar>
    <main id="main-content">
      <div class="scroll-container">
        <section #section class="section-item" id="section-hero">
          <app-hero></app-hero>
        </section>
        <section #section class="section-item pinned" id="section-alice">
          <app-alice></app-alice>
        </section>
        <section #section class="section-item pinned" id="section-fiama">
          <app-fiama></app-fiama>
        </section>
        <section #section class="section-item pinned" id="section-mica">
          <app-mica></app-mica>
        </section>
        <section #section class="section-item" id="section-galeria">
          <app-carrousel></app-carrousel>
        </section>
        <section #section class="section-item" id="section-contacto">
          <app-contacto></app-contacto>
        </section>
      </div>
    </main>
    <app-footer></app-footer>
  `,
  styleUrl: './app.css',
})
export class App implements OnDestroy {
  @ViewChildren('section') sections!: QueryList<ElementRef>;
  private lenis: Lenis | null = null;
  private readonly lenisTicker = (time: number) => this.lenis?.raf(time * 1000);

  constructor(@Inject(DOCUMENT) private document: Document) {
    // Schema.org structured data - browser-only, no SSR needed
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'WLOP',
      url: 'https://wlop.art/',
    });
    this.document.head.appendChild(script);

    // afterNextRender runs ONLY in the browser, after Angular finishes
    // rendering the component and its children.
    afterNextRender(() => {
      // Reduced motion: native scroll, no pinning, no smooth scroll.
      // Interface motion lives in each component and settles itself.
      if (prefersReducedMotion()) return;

      gsap.registerPlugin(ScrollTrigger);
      this.initLenis();
      requestAnimationFrame(() => this.setupPinning());

      // Web fonts change scroll heights; re-measure once they are ready
      // so pin start/end offsets stay accurate.
      this.document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined);
    });
  }

  ngOnDestroy() {
    gsap.ticker.remove(this.lenisTicker);
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    this.lenis?.destroy();
    this.lenis = null;
  }

  private initLenis() {
    this.lenis = new Lenis({
      duration: 0.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    // Keep ScrollTrigger in sync with Lenis' scroll position.
    this.lenis.on('scroll', ScrollTrigger.update);

    // Drive Lenis from GSAP's ticker so both share one frame loop.
    gsap.ticker.add(this.lenisTicker);
  }

  private setupPinning() {
    ScrollTrigger.refresh();

    this.sections.forEach((ref) => {
      const section = ref.nativeElement as HTMLElement;
      if (!PINNED_SECTION_IDS.includes(section.id)) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=100%',
        pin: true,
        pinSpacing: false,
        scrub: false,
        markers: false,
      });
    });
  }
}
