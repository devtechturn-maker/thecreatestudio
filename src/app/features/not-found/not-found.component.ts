import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/components/icon.component';
import { GrowthFieldComponent } from '../../shared/components/growth-field.component';
import { MagneticDirective } from '../../shared/directives/magnetic.directive';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, IconComponent, GrowthFieldComponent, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="nf t-dark">
    <app-growth-field />
    <div class="container nf__inner">
      <h1 class="display-l">This page wandered off.</h1>
      <p class="lead">The page you're looking for doesn't exist or has moved.</p>
      <div class="btn-row">
        <a routerLink="/" class="btn btn--primary" appMagnetic>Back to home <app-icon name="arrow" [size]="18" /></a>
        <a routerLink="/contact" class="btn btn--ghost">Contact us</a>
      </div>
    </div>
  </section>`,
  styles: `
    .nf { position: relative; min-height: 92svh; display: grid; align-items: center; overflow: hidden; padding: calc(var(--nav-h) + 2rem) 0 4rem; background: var(--bg); }
    .nf__inner { position: relative; z-index: 1; display: grid; justify-items: start; gap: 1.5rem; }
    h1 { max-width: 10ch; }
  `,
})
export class NotFoundComponent {}
