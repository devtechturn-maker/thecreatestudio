import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MagneticDirective } from '../directives/magnetic.directive';
import { RevealDirective } from '../directives/reveal.directive';
import { GrowthFieldComponent } from './growth-field.component';
import { IconComponent } from './icon.component';

/** Full-width yellow closing call to action, used across pages directly above the footer. */
@Component({
  selector: 'app-cta-section',
  imports: [RouterLink, MagneticDirective, RevealDirective, GrowthFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cta" aria-labelledby="cta-title">
      <app-growth-field tone="yellow" />
      <div class="container">
        <h2 id="cta-title" class="display-l" appReveal="mask">
          @for (l of lines(); track $index) { <span class="line"><span>{{ l }}</span></span>{{ ' ' }} }
        </h2>
        <p appReveal [revealDelay]="0.15">{{ text() }}</p>
        <a routerLink="/contact" class="btn btn--dark" appMagnetic [strength]="0.2">{{ button() }} <app-icon name="arrow" [size]="18" /></a>
      </div>
    </section>
  `,
  styles: `
    .cta { position: relative; overflow: hidden; padding-block: clamp(4.5rem, 10vw, 9rem); background: var(--yellow); color: var(--ink); --accent: var(--ink); --btn-hover-bg: var(--teal); --btn-hover-fg: #fff; }
    .container { position: relative; z-index: 1; display: grid; justify-items: start; gap: 1.5rem; }
    p { max-width: 38ch; font-size: clamp(1.05rem, 1.5vw, 1.3rem); line-height: 1.5; }
    .btn { margin-top: .75rem; }
  `,
})
export class CtaSectionComponent {
  readonly lines = input<string[]>(['Your idea.', 'Our creativity.']);
  readonly text = input('Message us today. We reply with a free plan within 24 hours.');
  readonly button = input('Start the conversation');
}
