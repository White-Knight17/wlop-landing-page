import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Shared presentational component for the full-screen character
 * showcases (Alice, Fiama, Mica). Full-bleed artwork with a single
 * quiet content block: hairline, Cinzel title, short paragraph.
 * Content is bottom-anchored on phones (where thumbs cover the
 * middle of the screen) and vertically centered on larger screens.
 */
@Component({
  selector: 'app-character-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-section.component.html',
  styleUrl: './character-section.component.css',
})
export class CharacterSectionComponent {
  /** Asset path of the full-bleed artwork. */
  image = input.required<string>();
  /** Display title, rendered in Cinzel. */
  title = input.required<string>();
  /** Short descriptive paragraph. */
  text = input.required<string>();
  /** Which side the content block sits on for lg+ screens. */
  align = input<'left' | 'right'>('left');
}
