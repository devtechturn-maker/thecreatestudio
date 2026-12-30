import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/components/icon.component';
import { GrowthFieldComponent } from '../../shared/components/growth-field.component';
import { TileArtComponent } from '../../shared/components/tile-art.component';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { MagneticDirective } from '../../shared/directives/magnetic.directive';
import { MARKETING_SERVICES } from '../../core/config/services.data';

/** Maps each marketing service to the matching option in the contact form dropdown. */
const CONTACT_MAP: Record<string, string> = {
  'social-media': 'Social Media Management', 'graphic-design': 'Graphic Designing', video: 'Reels & Video Editing',
  seo: 'SEO', geo: 'GEO', ads: 'Meta Ads', stories: 'Social Media Management', email: 'Email Marketing',
  branding: 'Branding', consultation: 'Complete Digital Marketing',
};

@Component({
  selector: 'app-digital-marketing',
  imports: [RouterLink, IconComponent, GrowthFieldComponent, TileArtComponent, CtaSectionComponent, RevealDirective, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero t-dark" aria-labelledby="dm-title">
    <app-growth-field />
    <div class="container">
      <h1 id="dm-title" class="display-l" appReveal="mask">
        <span class="line"><span>We grow brands</span></span>
        <span class="line"><span>through digital</span></span>
        <span class="line"><span>marketing.</span></span>
      </h1>
      <p class="lead" appReveal [revealDelay]="0.2">Complete digital marketing, from content that stops the scroll to campaigns that bring real customers. Strategy, creativity and data working together.</p>
      <div class="btn-row" appReveal [revealDelay]="0.3">
        <a routerLink="/contact" [queryParams]="{ service: 'Complete Digital Marketing' }" class="btn btn--primary" appMagnetic [strength]="0.15">Get a marketing plan <app-icon name="arrow" [size]="18" /></a>
        <a routerLink="/portfolio" class="btn btn--ghost">See creative work</a>
      </div>
    </div>
  </section>

  <section class="section" aria-label="Services">
    <div class="container layout">
      <nav class="snav" aria-label="Digital marketing services">
        @for (s of services; track s.id) {
          <a [href]="'/digital-marketing#' + s.id" (click)="go($event, s.id)" [class.is-active]="active() === s.id" [attr.data-id]="s.id">{{ short(s.title) }}</a>
        }
      </nav>

      <div class="list">
        @for (s of services; track s.id) {
          <article class="svc" [id]="s.id">
            <div class="svc__art" appReveal="image"><app-tile-art [name]="s.id" [label]="s.title" /></div>
            <h2 class="h2">{{ s.title }}</h2>
            <p class="lead">{{ s.description }}</p>
            <ul>
              @for (it of s.items; track it) { <li><app-icon name="check" [size]="18" />{{ it }}</li> }
            </ul>
            <a routerLink="/contact" [queryParams]="{ service: contactFor(s.id) }" class="link-arrow">Ask about {{ short(s.title) }} <app-icon name="arrow" [size]="18" /></a>
          </article>
        }
      </div>
    </div>
  </section>

  <app-cta-section [lines]="['Ready to grow', 'your brand?']" text="Tell us about your brand and goals. We'll recommend the right mix of services." button="Start your project" />
  `,
  styles: `
    .layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2.5rem; }
    .snav { position: sticky; top: 0; z-index: 20; display: flex; gap: 1.5rem; overflow-x: auto; margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter); background: var(--bg); border-bottom: 1px solid var(--line); scrollbar-width: none; }
    .snav::-webkit-scrollbar { display: none; }
    .snav a { flex: none; padding-block: 1rem; border-bottom: 3px solid transparent; font-weight: 600; color: var(--text-2); transition: color .3s, border-color .3s; }
    .snav a:hover, .snav a.is-active { color: var(--text); }
    .snav a.is-active { border-color: var(--accent); }
    .list { display: grid; gap: clamp(4.5rem, 9vw, 8rem); }
    .svc { display: grid; justify-items: start; gap: 1.25rem; scroll-margin-top: 90px; }
    .svc__art { width: 100%; margin-bottom: .75rem; border-radius: var(--radius-lg); overflow: hidden; background: var(--teal); }
    .svc ul { width: 100%; display: grid; gap: 0 2.5rem; margin-block: .5rem; }
    .svc li { display: flex; align-items: center; gap: .7rem; padding-block: .7rem; border-bottom: 1px solid var(--line); }
    .svc li app-icon { flex: none; color: var(--accent); }
    @media (min-width: 640px) { .svc ul { grid-template-columns: 1fr 1fr; } .svc__art { padding-inline: 14%; } }
    @media (min-width: 1000px) {
      .layout { grid-template-columns: 250px minmax(0, 1fr); gap: clamp(3rem, 7vw, 7rem); }
      .snav { top: calc(var(--nav-h) + 2rem); align-self: start; display: grid; gap: 0; margin: 0; padding: 0; overflow: visible; border-bottom: 0; border-left: 1px solid var(--line); }
      .snav a { padding: .55rem 0 .55rem 1.25rem; margin-left: -1px; border-bottom: 0; border-left: 3px solid transparent; }
      .svc { scroll-margin-top: calc(var(--nav-h) + 2rem); }
    }
  `,
})
export class DigitalMarketingComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly services = MARKETING_SERVICES;
  protected readonly active = signal(MARKETING_SERVICES[0].id);

  short(t: string): string {
    return t.replace(/\s*\(.*\)/, '').replace(' & Campaign Management', '').replace(' & Creative Content', '');
  }

  contactFor(id: string): string {
    return CONTACT_MAP[id] ?? 'Other';
  }

  go(e: Event, id: string): void {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', '/digital-marketing#' + id);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    for (let i = this.services.length - 1; i >= 0; i--) {
      const id = this.services[i].id;
      const el = document.getElementById(id);
      if (!el || el.getBoundingClientRect().top >= window.innerHeight * 0.4) continue;
      if (this.active() === id) return;
      this.active.set(id);
      // Phones: slide the strip sideways so the current service stays visible.
      const nav = this.host.nativeElement.querySelector<HTMLElement>('.snav');
      const link = nav?.querySelector<HTMLElement>(`[data-id="${id}"]`);
      if (nav && link && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: link.offsetLeft - 24, behavior: 'smooth' });
      return;
    }
  }
}
