import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { ServiceListComponent, ServiceRow } from '../../shared/components/service-list.component';
import { DEV_PROCESS, DEV_SERVICES, TECH_STACK } from '../../core/config/services.data';

const CONTACT_MAP: Record<string, string> = {
  websites: 'Website Development', 'web-apps': 'Web Application Development', mobile: 'Mobile App Development', uiux: 'UI/UX Design',
};

const screens = (names: string[]) => names.map((n) => ({ src: `society-assets/${n}.jpg`, alt: `Society Assets app: ${n.replaceAll('-', ' ')}` }));

/** Client work shown under a service. */
const WORK: Record<string, ServiceRow['work']> = {
  websites: { kind: 'wide', client: 'Website for ShootZone Photography', images: [{ src: 'shootzone.jpg', alt: 'ShootZone Photography website' }] },
  mobile: {
    kind: 'screens', client: 'Society Assets, an app for housing societies',
    images: screens(['member-pay', 'chairman-dashboard', 'guest-pass', 'agm-voting', 'gate-dashboard']),
  },
};

@Component({
  selector: 'app-development',
  imports: [RouterLink, CtaSectionComponent, ServiceListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero t-yellow" aria-labelledby="dev-title">
    <div class="container page-hero__split">
      <h1 id="dev-title" class="display-l">Websites and apps your customers can actually use.</h1>
      <div>
        <p class="lead">Business websites, online stores, web applications and mobile apps, designed and developed by one team.</p>
        <a routerLink="/contact" [queryParams]="{ service: 'Website Development' }" class="btn btn--primary">Discuss your project</a>
      </div>
    </div>
  </section>

  <section class="section" aria-label="Development services">
    <div class="container"><app-service-list [services]="services" /></div>
  </section>

  <section class="section section--alt" aria-labelledby="dproc-title">
    <div class="container cols">
      <h2 id="dproc-title" class="h2">How a project runs</h2>
      <ol>
        @for (s of process; track s.title) { <li><h3>{{ s.title }}</h3><p>{{ s.text }}</p></li> }
      </ol>
    </div>
  </section>

  <section class="section" aria-labelledby="stack-title">
    <div class="container cols">
      <h2 id="stack-title" class="h2">What we build with</h2>
      <dl>
        @for (s of stack; track s.group) { <div><dt>{{ s.group }}</dt><dd>{{ s.items.join(', ') }}</dd></div> }
      </dl>
    </div>
  </section>

  <app-cta-section [lines]="['Have a project', 'in mind?']" text="Share your requirements and we'll suggest the right technology, timeline and plan." />
  `,
  styles: `
    .cols { display: grid; gap: 2rem clamp(2rem, 5vw, 5rem); }
    @media (min-width: 900px) { .cols { grid-template-columns: 1fr 1.15fr; } }
    ol { margin: 0; padding: 0; list-style: none; counter-reset: step; }
    li { counter-increment: step; display: grid; grid-template-columns: 2.5rem 1fr; padding-block: 1.1rem; border-top: 1px solid var(--line-strong); }
    li::before { content: counter(step); font-size: 1.4rem; font-weight: 700; line-height: 1.2; }
    li h3 { font-size: 1.4rem; line-height: 1.2; }
    li p { grid-column: 2; margin-top: .35rem; max-width: 52ch; color: var(--text-2); }
    dl { margin: 0; }
    dl div { display: grid; grid-template-columns: 7.5rem 1fr; gap: 1rem; padding-block: 1rem; border-top: 1px solid var(--line-strong); }
    dt { color: var(--text-2); }
    dd { margin: 0; font-size: 1.25rem; font-weight: 600; line-height: 1.3; }
  `,
})
export class DevelopmentComponent {
  protected readonly services: ServiceRow[] = DEV_SERVICES.map((s) => ({ ...s, contact: CONTACT_MAP[s.id] ?? 'Other', work: WORK[s.id] }));
  protected readonly stack = TECH_STACK;
  protected readonly process = DEV_PROCESS;
}
