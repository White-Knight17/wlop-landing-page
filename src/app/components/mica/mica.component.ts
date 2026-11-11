import { Component } from '@angular/core';
import { CharacterSectionComponent } from '../character/character-section.component';

/**
 * Mica showcase — artwork anchored right, content block right.
 */
@Component({
  selector: 'app-mica',
  standalone: true,
  imports: [CharacterSectionComponent],
  template: `
    <app-character-section
      id="mica"
      image="assets/secion-03/wlop-mica.webp"
      title="Personalidad"
      text="Un personaje con una personalidad única y cautivadora. Su diseño refleja la habilidad de
        WLOP para crear conexiones emocionales a través del arte, con expresiones que cuentan
        historias y detalles que invitan a la exploración."
      align="right"
    />
  `,
})
export class MicaComponent {}
