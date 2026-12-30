import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { ServiceListComponent, ServiceRow } from '../../shared/components/service-list.component';
import { MARKETING_SERVICES } from '../../core/config/services.data';

/** Maps each marketing service to the matching option in the contact form dropdown. */
const CONTACT_MAP: Record<string, string> = {
  'social-media': 'Social Media Management', 'graphic-design': 'Graphic Designing', video: 'Reels & Video Editing',
  seo: 'SEO', geo: 'GEO', ads: 'Meta Ads', stories: 'Social Media Management', email: 'Email Marketing',
  branding: 'Branding', consultation: 'Complete Digital Marketing',
};

/** Client work shown under a service. Services without an entry are text only. */
const WORK: Record<string, ServiceRow['work']> = {
  'social-media': {
    kind: 'slides', client: 'Instagram carousel for Sanket Arch',
    images: [1, 2, 3, 4, 5].map((n) => ({ src: `sanket-arch/carousel-${n}.webp`, alt: `Sanket Arch carousel, slide ${n}` })),
  },
  'graphic-design': {
    kind: 'pair', client: 'Launch poster for Shyamal, post for Sanket Arch',
    images: [
      { src: 'designs/shyamal-coming-soon.webp', alt: 'Shyamal launch poster' },
      { src: 'sanket-arch/post-1.webp', alt: 'Sanket Arch concept to reality post' },
    ],
  },
  branding: { kind: 'wide', client: 'Banner for Chaitrak', images: [{ src: 'designs/chaitrak-banner.webp', alt: 'Chaitrak banner' }] },
};

@Component({
  selector: 'app-digital-marketing',
  imports: [RouterLink, CtaSectionComponent, ServiceListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero t-yellow" aria-labelledby="dm-title">
    <div class="container page-hero__split">
      <h1 id="dm-title" class="display-l">Posts, reels, ads and SEO for your business.</h1>
      <div>
        <p class="lead">Take one service, or let us run all your digital marketing.</p>
        <a routerLink="/contact" [queryParams]="{ service: 'Complete Digital Marketing' }" class="btn btn--primary">Get a marketing plan</a>
      </div>
    </div>
  </section>

  <section class="section" aria-label="Services">
    <div class="container"><app-service-list [services]="services" /></div>
  </section>

  <app-cta-section [lines]="['Not sure what', 'you need?']" text="Tell us about your brand and goals. We'll suggest the right mix of services." />
  `,
})
export class DigitalMarketingComponent {
  protected readonly services: ServiceRow[] = MARKETING_SERVICES.map((s) => ({ ...s, contact: CONTACT_MAP[s.id] ?? 'Other', work: WORK[s.id] }));
}
