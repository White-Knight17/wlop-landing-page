import { Component } from '@angular/core';
import { CharacterSectionComponent } from '../character/character-section.component';

/**
 * Alice showcase — content block on the right, matching the original
 * content right, matching the original composition)
 */
@Component({
  selector: 'app-alice',
  standalone: true,
  imports: [CharacterSectionComponent],
  template: `
    <app-character-section
      id="alice"
      image="assets/secion-1/wlop-alice-bg.webp"
      title="Colores"
      text="Un personaje enigmático con una mirada que trasciende la realidad. Su diseño captura la
        esencia de la elegancia oscura, con detalles intrincados que revelan la maestría de WLOP en
        el arte digital."
      align="right"
    />
  `,
})
export class AliceComponent {}
