import {
  Component,
  afterNextRender,
  signal,
  ElementRef,
  viewChild,
  OnDestroy,
} from '@angular/core';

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

  showText = signal(false);
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Particle[] = [];
  private animationId: number | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private boundResize: (() => void) | null = null;
  private dpr = 1;

  constructor() {
    // afterNextRender runs ONLY in browser after Angular finishes rendering.
    // ViewChild refs (canvasRef) are guaranteed to be available by this point.
    afterNextRender(() => {
      // Hero text fades in quickly — a long delay hurts LCP and reads
      // as a broken page. The artwork is the moment; type follows fast.
      setTimeout(() => {
        this.showText.set(true);
      }, 600);

      // Decorative particles: skip entirely when the user prefers
      // reduced motion.
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.initParticles();
      }
    });
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.boundResize) {
      window.removeEventListener('resize', this.boundResize);
    }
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

    this.animate();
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

  private animate() {
    if (!this.ctx) return;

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

    this.animationId = requestAnimationFrame(() => this.animate());
  }
}
