import { Component, afterNextRender, ElementRef, viewChild, OnDestroy } from '@angular/core';
import { animate } from 'animejs/animation';
import { createScope, type Scope } from 'animejs/scope';
import { createTimeline } from 'animejs/timeline';
import { set, stagger } from 'animejs/utils';
import { MOTION, prefersReducedMotion } from '../../motion/motion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent implements OnDestroy {
  canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('particleCanvas');
  contentRef = viewChild<ElementRef<HTMLElement>>('heroContent');
  backgroundRef = viewChild<ElementRef<HTMLElement>>('heroBg');

  private scope: Scope | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Particle[] = [];
  private particleLoopId: number | null = null;
  private particlesRunning = false;
  private particlesObserver: IntersectionObserver | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private boundResize: (() => void) | null = null;
  private dpr = 1;

  constructor() {
    // afterNextRender runs ONLY in the browser, after Angular finishes
    // rendering. ViewChild refs are available by this point.
    afterNextRender(() => {
      this.initIntro();

      // Decorative particles: skip entirely when the user prefers
      // reduced motion.
      if (!prefersReducedMotion()) {
        this.initParticles();
      }
    });
  }

  ngOnDestroy() {
    this.scope?.revert();
    this.scope = null;
    this.particlesRunning = false;
    this.cancelParticleLoop();
    this.particlesObserver?.disconnect();
    this.particlesObserver = null;
    if (this.boundResize) {
      window.removeEventListener('resize', this.boundResize);
    }
  }

  /**
   * The hero is the page's first impression: the title rises glyph by
   * glyph, the gold rule draws itself, and the copy settles under it.
   * Everything is transform/opacity, and reduced motion gets the final
   * frame immediately.
   */
  private initIntro() {
    const content = this.contentRef()?.nativeElement;
    if (!content) return;

    this.scope = createScope({
      root: content,
      defaults: { ease: MOTION.ease },
      mediaQueries: {
        reduce: '(prefers-reduced-motion: reduce)',
      },
    });

    this.scope.add((self) => {
      // The stage is hidden in CSS until we are ready to animate it, so
      // the first paint never shows the unstyled layout.
      set(content, { opacity: 1 });

      if (self?.matches['reduce']) {
        set('.hero-eyebrow, .hero-title, .hero-rule, .hero-copy', {
          opacity: 1,
          y: 0,
          scaleX: 1,
        });
        return;
      }

      const chars = content.querySelectorAll<HTMLElement>('.hero-char');
      if (!chars.length) return;

      set('.hero-eyebrow', { opacity: 0, y: 12 });
      set(chars, { opacity: 0, y: '100%' });
      set('.hero-rule', { opacity: 0, scaleX: 0 });
      set('.hero-copy', { opacity: 0, y: 18 });

      createTimeline({ defaults: { ease: MOTION.ease } })
        .add('.hero-eyebrow', {
          y: [12, 0],
          opacity: [0, 1],
          duration: MOTION.duration.fast,
        })
        .add(
          chars,
          {
            y: ['100%', '0%'],
            opacity: [0, 1],
            duration: MOTION.duration.slow,
            delay: stagger(MOTION.stagger.base),
            ease: 'out(4)',
          },
          '-=220',
        )
        .add(
          '.hero-rule',
          { scaleX: [0, 1], opacity: [0, 1], duration: MOTION.duration.fast },
          '-=520',
        )
        .add(
          '.hero-copy',
          { y: [24, 0], opacity: [0, 1], duration: MOTION.duration.base },
          '<+=60',
        );

      // Slow background push-in gives the artwork depth without a
      // repaint loop: one transform, then it rests.
      const background = this.backgroundRef()?.nativeElement;
      if (background) {
        animate(background, { scale: [1.08, 1], duration: 1800, ease: 'out(2)' });
      }
    });
  }

  private initParticles() {
    this.canvas = this.canvasRef()?.nativeElement ?? null;
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;

    // Render at device pixel ratio so particles stay crisp on
    // high-density (retina/mobile) screens.
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.resizeCanvas();
    this.boundResize = () => this.resizeCanvas();
    window.addEventListener('resize', this.boundResize);

    // Fewer particles on small screens
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 30 : 80;

    for (let i = 0; i < particleCount; i++) {
      this.particles.push(this.createParticle());
    }

    this.particlesRunning = true;
    this.startParticleLoop();

    // The canvas is decorative: stop its rAF work once the hero scrolls
    // away instead of burning frames for the rest of the page.
    if (typeof IntersectionObserver !== 'undefined') {
      this.particlesObserver = new IntersectionObserver((entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        this.particlesRunning = visible;
        if (visible) {
          this.startParticleLoop();
        } else {
          this.cancelParticleLoop();
        }
      });
      this.particlesObserver.observe(this.canvas);
    }
  }

  private createParticle(): Particle {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const size = Math.random() * 2 + 0.5;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size,
      alpha: Math.random() * 0.5 + 0.2,
    };
  }

  private resizeCanvas() {
    if (!this.canvas || !this.ctx) return;
    this.canvas.width = window.innerWidth * this.dpr;
    this.canvas.height = window.innerHeight * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private startParticleLoop() {
    if (this.particleLoopId !== null || !this.particlesRunning) return;
    this.particleLoopId = requestAnimationFrame(() => this.renderParticles());
  }

  private cancelParticleLoop() {
    if (this.particleLoopId !== null) {
      cancelAnimationFrame(this.particleLoopId);
      this.particleLoopId = null;
    }
  }

  private renderParticles() {
    this.particleLoopId = null;
    if (!this.ctx || !this.particlesRunning) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.ctx.clearRect(0, 0, w, h);

    this.particles.forEach((p) => {
      // Update position
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      // Draw particle
      this.ctx!.beginPath();
      this.ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx!.fillStyle = `rgba(212, 175, 55, ${p.alpha})`;
      this.ctx!.fill();

      // Draw connections (subtle)
      this.particles.forEach((p2) => {
        if (p === p2) return;
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 100) {
          this.ctx!.beginPath();
          this.ctx!.moveTo(p.x, p.y);
          this.ctx!.lineTo(p2.x, p2.y);
          this.ctx!.strokeStyle = `rgba(212, 175, 55, ${0.1 * (1 - dist / 100)})`;
          this.ctx!.stroke();
        }
      });
    });

    this.particleLoopId = requestAnimationFrame(() => this.renderParticles());
  }
}
