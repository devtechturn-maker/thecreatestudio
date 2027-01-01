import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="nf">
    <div class="container">
      <h1 class="display-l">We can’t find that page.</h1>
      <p class="lead">The link may be old or mistyped. Try one of these:</p>
      <ul>
        <li><a routerLink="/">Home</a></li>
        <li><a routerLink="/work">Our work</a></li>
        <li><a routerLink="/digital-marketing">Digital marketing</a></li>
        <li><a routerLink="/development">Websites and apps</a></li>
        <li><a routerLink="/contact">Contact</a></li>
      </ul>
    </div>
  </section>`,
  styles: `
    .nf { min-height: 85svh; padding: calc(var(--nav-h) + clamp(2rem, 6vw, 5rem)) 0 4rem; background: var(--bg); }
    .lead { margin-top: 1.25rem; }
    ul { margin-top: 1.75rem; max-width: 34rem; border-top: 1px solid var(--line); }
    a { display: block; padding: .8rem 0; border-bottom: 1px solid var(--line); font-weight: 500; }
    a:hover { text-decoration: underline; text-underline-offset: 3px; }
  `,
})
export class NotFoundComponent {}
