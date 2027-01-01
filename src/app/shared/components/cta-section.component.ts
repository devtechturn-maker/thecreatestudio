import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';

/** Closing call to action, used across pages.  */
@Component({
  selector: 'app-cta-section',
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cta" aria-labelledby="cta-title">
      <div class="container">
        <div>
          <h2 id="cta-title" class="h2">{{ lines().join(' ') }}</h2>
          <p>{{ text() }}</p>
        </div>
        <a routerLink="/contact" class="btn btn--primary">{{ button() }} <app-icon name="arrow" [size]="16" /></a>
      </div>
    </section>
  `,
  styles: `
    .cta { border-top: 1px solid var(--line); padding-block: clamp(3rem, 5vw, 4.5rem); background: var(--bg); }
    .container { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1.75rem 3rem; }
    p { margin-top: .6rem; max-width: 56ch; color: var(--text-2); }
  `,
})
export class CtaSectionComponent {
  readonly lines = input<string[]>(['Tell us about', 'your business.']);
  readonly text = input('Message us today. We reply with a free plan within 24 hours.');
  readonly button = input('Contact us');
}
