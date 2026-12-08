import { Component, ElementRef, OnDestroy, afterNextRender, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { onScroll } from 'animejs/events';
import { createScope, type Scope } from 'animejs/scope';
import { createTimeline } from 'animejs/timeline';
import { set } from 'animejs/utils';
import { FormErrors } from '../../interfaces/form-validation.interface';
import { MOTION } from '../../motion/motion';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contacto.component.html',
  styleUrl: './contacto.component.css',
})
export class ContactoComponent implements OnDestroy {
  formData = {
    nombre: '',
    mail: '',
    asunto: '',
  };

  errors: FormErrors[] = [];
  submitted = false;
  submittedName = '';

  private readonly rootRef = viewChild<ElementRef<HTMLElement>>('contactRoot');
  private scope: Scope | null = null;

  constructor() {
    afterNextRender(() => this.initReveal());
  }

  ngOnDestroy() {
    this.scope?.revert();
    this.scope = null;
  }

  /**
   * Contact entrance: the heading rises from its mask, the form and the
   * info column follow in reading order. One observer, one timeline.
   */
  private initReveal() {
    const root = this.rootRef()?.nativeElement;
    if (!root) return;

    this.scope = createScope({
      root,
      defaults: { ease: MOTION.ease },
      mediaQueries: {
        reduce: '(prefers-reduced-motion: reduce)',
      },
    });

    this.scope.add((self) => {
      const title = root.querySelector<HTMLElement>('.contact-title');
      const form = root.querySelector<HTMLElement>('.contact-form-panel');
      const info = root.querySelector<HTMLElement>('.contact-info');
      if (!title || !form || !info) return;

      if (self?.matches['reduce']) {
        set([title, form, info], { opacity: 1, y: 0 });
        return;
      }

      set(title, { y: '110%' });
      set(form, { opacity: 0, y: 36 });
      set(info, { opacity: 0, y: 36 });

      createTimeline({
        defaults: { ease: MOTION.ease },
        autoplay: onScroll({
          target: root,
          enter: '85% top',
          leave: 'top bottom',
          repeat: true,
          sync: false,
          onEnter: (observer) => observer.linked.restart(),
          onLeave: (observer) => observer.linked.pause(),
        }),
      })
        .add(title, { y: ['110%', '0%'], duration: 820 })
        .add(form, { y: [36, 0], opacity: [0, 1], duration: MOTION.duration.base }, '-=460')
        .add(info, { y: [36, 0], opacity: [0, 1], duration: MOTION.duration.base }, '<+=100');
    });
  }

  /** Message for a specific field, so each input shows its own error. */
  errorFor(field: string): string | null {
    return this.errors.find((e) => e.field === field)?.message ?? null;
  }

  onSubmit() {
    this.errors = [];
    this.submitted = false;

    // Validate
    if (!this.formData.nombre.trim()) {
      this.errors.push({
        field: 'nombre',
        message: 'El nombre es obligatorio',
        elementId: 'nombre-error',
      });
    }

    if (!this.formData.mail.trim()) {
      this.errors.push({
        field: 'mail',
        message: 'El email es obligatorio',
        elementId: 'mail-error',
      });
    } else if (!this.isValidEmail(this.formData.mail)) {
      this.errors.push({
        field: 'mail',
        message: 'Ingresa un email válido',
        elementId: 'mail-error',
      });
    }

    if (!this.formData.asunto.trim()) {
      this.errors.push({
        field: 'asunto',
        message: 'El asunto es obligatorio',
        elementId: 'asunto-error',
      });
    }

    if (this.errors.length > 0) {
      // Form is invalid - errors are displayed via aria-live
      return;
    }

    // Valid: confirm to the visitor instead of silently clearing the
    // form. This demo has no backend, so the copy says so.
    this.submittedName = this.formData.nombre.trim();
    this.submitted = true;
    this.formData = { nombre: '', mail: '', asunto: '' };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
