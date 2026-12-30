import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../directives/reveal.directive';
import { IconComponent } from './icon.component';

/** Closing call to action, used across pages. Shares the footer colour so both read as one block. */
@Component({
  selector: 'app-cta-section',
  imports: [RouterLink, RevealDirective, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cta t-dark" aria-labelledby="cta-title">
      <div class="container">
        <h2 id="cta-title" class="display-l" appReveal="mask">
          @for (l of lines(); track $index) { <span class="line"><span>{{ l }}</span></span>{{ ' ' }} }
        </h2>
        <div class="side" appReveal>
          <p>{{ text() }}</p>
          <a routerLink="/contact" class="btn btn--primary">{{ button() }} <app-icon name="arrow" [size]="18" /></a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .cta { padding-block: clamp(4rem, 8vw, 7rem) clamp(1rem, 3vw, 2.5rem); background: var(--bg); }
    .container { display: grid; gap: 2rem; }
    .side { display: grid; justify-items: start; gap: 1.5rem; }
    p { max-width: 38ch; font-size: clamp(1.15rem, 1.5vw, 1.35rem); line-height: 1.45; color: var(--text-2); }
    @media (min-width: 900px) { .container { grid-template-columns: 1.6fr 1fr; align-items: end; gap: 4rem; } }
  `,
})
export class CtaSectionComponent {
  readonly lines = input<string[]>(['Tell us about', 'your business.']);
  readonly text = input('Message us today. We reply with a free plan within 24 hours.');
  readonly button = input('Contact us');
}
