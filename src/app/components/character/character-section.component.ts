import { Component, ElementRef, OnDestroy, afterNextRender, input, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { onScroll } from 'animejs/events';
import { createScope, type Scope } from 'animejs/scope';
import { createTimeline } from 'animejs/timeline';
import { set } from 'animejs/utils';
import { MOTION } from '../../motion/motion';

/**
 * Shared presentational component for the full-screen character
 * showcases (Alice, Fiama, Mica). Full-bleed artwork with a single
 * quiet content block: hairline, Cinzel title, short paragraph.
 * Content is bottom-anchored on phones (where thumbs cover the
 * middle of the screen) and vertically centered on larger screens.
 *
 * Motion: when the section pins, the hairline draws, the title rises
 * out of a mask and the paragraph settles under it. One timeline, one
 * scroll observer, settled immediately under reduced motion.
 */
@Component({
  selector: 'app-character-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-section.component.html',
  styleUrl: './character-section.component.css',
})
export class CharacterSectionComponent implements OnDestroy {
  /** Asset path of the full-bleed artwork. */
  image = input.required<string>();
  /** Display title, rendered in Cinzel. */
  title = input.required<string>();
  /** Short descriptive paragraph. */
  text = input.required<string>();
  /** Which side the content block sits on for lg+ screens. Renamed from
      `align`: a static `align` attribute on the host triggers the legacy
      HTML presentational hint and silently right-aligns every descendant. */
  side = input<'left' | 'right'>('left');

  private readonly rootRef = viewChild<ElementRef<HTMLElement>>('root');
  private scope: Scope | null = null;

  constructor() {
    afterNextRender(() => this.initReveal());
  }

  ngOnDestroy() {
    this.scope?.revert();
    this.scope = null;
  }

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
      const rule = root.querySelector<HTMLElement>('.character-rule');
      const title = root.querySelector<HTMLElement>('.character-title');
      const copy = root.querySelector<HTMLElement>('.character-copy');
      if (!rule || !title || !copy) return;

      if (self?.matches['reduce']) {
        set([rule, title, copy], { opacity: 1, y: 0, scaleX: 1 });
        return;
      }

      set(rule, { opacity: 0, scaleX: 0 });
      set(title, { y: '110%' });
      set(copy, { opacity: 0, y: 28 });

      createTimeline({
        defaults: { ease: MOTION.ease },
        autoplay: onScroll({
          target: root,
          enter: '35% top',
          leave: 'top bottom',
          repeat: true,
          sync: false,
          onEnter: (observer) => observer.linked.restart(),
          onLeave: (observer) => observer.linked.pause(),
        }),
      })
        .add(rule, {
          scaleX: [0, 1],
          opacity: [0, 1],
          duration: MOTION.duration.fast,
        })
        .add(title, { y: ['110%', '0%'], duration: 820 }, '-=260')
        .add(copy, { y: [28, 0], opacity: [0, 1], duration: MOTION.duration.base }, '<+=70');
    });
  }
}
