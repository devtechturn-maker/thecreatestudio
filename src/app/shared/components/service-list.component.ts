import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';
import { RevealDirective } from '../directives/reveal.directive';

export interface ServiceRow {
  id: string;
  title: string;
  description: string;
  items: string[];
  /** Option preselected in the contact form. */
  contact: string;
  /** Client work that shows this service. */
  work?: { kind: 'slides' | 'pair' | 'wide' | 'screens'; client: string; images: { src: string; alt: string }[] };
}

/** Services as full-width rows, with real client work under the ones we can show. */
@Component({
  selector: 'app-service-list',
  imports: [RouterLink, IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (s of services(); track s.id) {
      <article class="row" [id]="s.id">
        <h2>{{ s.title }}</h2>
        <div class="row__text">
          <p>{{ s.description }}</p>
          <ul>
            @for (it of s.items; track it) { <li>{{ it }}</li> }
          </ul>
          <a routerLink="/contact" [queryParams]="{ service: s.contact }" class="link-arrow">Ask about this <app-icon name="arrow" [size]="18" /></a>
        </div>
        @if (s.work; as w) {
          <figure>
            <div [class]="'work work--' + w.kind" appReveal="image">
              @for (i of w.images; track i.src) { <img [src]="'assets/projects/' + i.src" [alt]="i.alt" loading="lazy" /> }
            </div>
            <figcaption>{{ w.client }}</figcaption>
          </figure>
        }
      </article>
    }
  `,
  styles: `
    :host { display: block; }
    .row { display: grid; gap: 1.25rem clamp(2rem, 5vw, 5rem); padding-block: clamp(1.75rem, 3.5vw, 3rem) clamp(2.25rem, 4.5vw, 4rem); border-top: 3px solid var(--text); scroll-margin-top: var(--nav-h); }
    h2 { font-size: clamp(1.8rem, 3.2vw, 3rem); line-height: 1; }
    .row__text p { max-width: 46ch; font-size: clamp(1.15rem, 1.45vw, 1.35rem); line-height: 1.4; }
    ul { margin-top: 1.4rem; columns: 2; column-gap: 2rem; color: var(--text-2); }
    li { padding-block: .22rem; break-inside: avoid; line-height: 1.3; }
    .link-arrow { margin-top: 1.4rem; }
    figure { margin-top: 1rem; min-width: 0; }
    figcaption { margin-top: .6rem; color: var(--text-2); }
    .work { display: flex; overflow: hidden; }
    .work img { min-width: 0; object-fit: cover; }
    .work--slides img { flex: 1 1 0; width: 20%; }
    .work--pair { gap: clamp(.5rem, 1.2vw, 1.1rem); }
    .work--pair img { height: clamp(150px, 31vw, 420px); }
    .work--wide img { width: 100%; border: 1px solid var(--line); }
    .work--screens { gap: clamp(.4rem, 1.4vw, 1.25rem); padding: clamp(.9rem, 3vw, 2.75rem) clamp(.9rem, 3vw, 2.75rem) 0; background: #0f1b33; }
    .work--screens img { flex: 1 1 0; width: 20%; aspect-ratio: 9 / 15; object-position: top; border-radius: clamp(4px, .8vw, 12px) clamp(4px, .8vw, 12px) 0 0; }
    @media (max-width: 699.98px) { .work--slides img:nth-child(n + 4), .work--screens img:nth-child(n + 4) { display: none; } }
    @media (min-width: 900px) { .row { grid-template-columns: 1fr 1.15fr; } figure { grid-column: 1 / -1; } }
  `,
})
export class ServiceListComponent {
  readonly services = input.required<ServiceRow[]>();
}
