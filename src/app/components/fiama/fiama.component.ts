import { Component } from '@angular/core';
import { CharacterSectionComponent } from '../character/character-section.component';

/**
 * Fiama showcase — artwork anchored left, content block left.
 */
@Component({
  selector: 'app-fiama',
  standalone: true,
  imports: [CharacterSectionComponent],
  template: `
    <app-character-section
      id="fiama"
      image="assets/secion-02/wlop-fiama.webp"
      title="Único"
      text="Un personaje que irradia fuerza y determinación. Su diseño combina elementos de fantasía
        con un estilo realista impresionante, mostrando la capacidad de WLOP para crear mundos
        vibrantes y personajes memorables."
      align="left"
    />
  `,
})
export class FiamaComponent {}
