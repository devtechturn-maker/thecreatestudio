import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';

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

/** Services as rows, with real client work under the ones we can show. */
@Component({
  selector: 'app-service-list',
  imports: [RouterLink, IconComponent],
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
            <div [class]="'work work--' + w.kind">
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
    .row { display: grid; gap: 1rem clamp(2rem, 5vw, 4rem); padding-block: clamp(2rem, 4vw, 3rem); border-top: 1px solid var(--line); scroll-margin-top: var(--nav-h); }
    h2 { font-size: 1.375rem; }
    .row__text p { max-width: 60ch; }
    ul { margin-top: 1.1rem; columns: 2; column-gap: 2rem; max-width: 40rem; font-size: .9375rem; color: var(--text-2); }
    li { padding-block: .2rem; break-inside: avoid; line-height: 1.4; }
    .link-arrow { margin-top: 1.25rem; }
    figure { margin-top: .75rem; min-width: 0; }
    figcaption { margin-top: .6rem; font-size: .875rem; color: var(--text-2); }
    .work { display: flex; gap: .6rem; overflow: hidden; }
    .work img { min-width: 0; object-fit: cover; border: 1px solid var(--line); border-radius: var(--radius); }
    .work--slides img, .work--screens img { flex: 1 1 0; width: 20%; }
    .work--pair img { height: clamp(130px, 19vw, 240px); }
    .work--wide img { width: 100%; max-height: 380px; object-position: top; }
    @media (max-width: 699.98px) { .work--slides img:nth-child(n + 4), .work--screens img:nth-child(n + 4) { display: none; } }
    @media (min-width: 900px) { .row { grid-template-columns: 1fr 2fr; } figure { grid-column: 2; } }
  `,
})
export class ServiceListComponent {
  readonly services = input.required<ServiceRow[]>();
}
