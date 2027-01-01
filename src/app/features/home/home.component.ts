import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { IconComponent } from '../../shared/components/icon.component';
import { HeroFormComponent } from './hero-form.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { CounterDirective } from '../../shared/directives/counter.directive';
import { MotionService } from '../../core/services/motion.service';
import { SITE } from '../../core/config/site.config';
import { PortfolioApi } from '../../core/api/portfolio.api';
import { PROJECTS, Project } from '../../core/config/portfolio.data';
import { DEV_SERVICES, MARKETING_SERVICES } from '../../core/config/services.data';
import { TESTIMONIALS } from '../../core/config/testimonials.data';

/** Projects that have their own section on this page. */
const SHOWN = ['sanket-arch', 'society-assets', 'shootzone'];
const APP = 'assets/projects/society-assets/';

function featured(list: Project[]): Project[] {
  return list.filter((p) => p.featured && !p.demo && !SHOWN.includes(p.slug)).slice(0, 4);
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, CtaSectionComponent, IconComponent, HeroFormComponent, RevealDirective, CounterDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private ctx?: gsap.Context;
  private destroyed = false;

  protected readonly site = SITE;
  // These sections appear by themselves once real (non-demo, non-sample) content is added.
  protected readonly moreWork = signal(featured(PROJECTS));
  protected readonly testimonials = TESTIMONIALS.filter((t) => !t.sample);

  /** Work strip under the headline: every piece keeps its own proportions at one shared height. */
  protected readonly strip = [
    { src: 'designs/shyamal-coming-soon.webp', w: 1000, h: 662, client: 'Shyamal', what: 'Launch poster' },
    { src: 'sanket-arch/carousel-5.webp', w: 540, h: 676, client: 'Sanket Arch', what: 'Instagram post' },
    { src: 'designs/chaitrak-banner.webp', w: 1600, h: 534, client: 'Chaitrak', what: 'Banner' },
    { src: 'designs/ars-logo.webp', w: 800, h: 666, client: 'ARS', what: 'Logo' },
    { src: 'shootzone.jpg', w: 1440, h: 900, client: 'ShootZone', what: 'Website' },
    { src: 'sanket-arch/post-1.webp', w: 540, h: 676, client: 'Sanket Arch', what: 'Instagram post' },
  ];

  protected readonly rooms = ['carousel-1', 'carousel-2', 'carousel-3', 'carousel-4', 'carousel-5'];

  protected readonly roles = [
    {
      name: 'Chairman', text: 'Sees collections, dues and balances, raises the monthly bills and tracks every expense.',
      screens: [
        { src: APP + 'chairman-dashboard.jpg', alt: 'Dashboard with collections and dues' },
        { src: APP + 'monthly-bills.jpg', alt: 'Monthly maintenance bills' },
        { src: APP + 'income-expenses.jpg', alt: 'Income and expenses' },
      ],
    },
    {
      name: 'Committee', text: 'Handles tasks, runs AGM voting and sends the reports.',
      screens: [
        { src: APP + 'committee-tasks.jpg', alt: 'Committee tasks' },
        { src: APP + 'agm-voting.jpg', alt: 'AGM resolution voting' },
        { src: APP + 'reports.jpg', alt: 'Collection and dues reports' },
      ],
    },
    {
      name: 'Member', text: 'Pays maintenance, creates a gate pass for guests and can send an SOS.',
      screens: [
        { src: APP + 'member-pay.jpg', alt: 'Member home with dues and notices' },
        { src: APP + 'guest-pass.jpg', alt: 'One-time guest pass' },
        { src: APP + 'sos.jpg', alt: 'SOS alert' },
      ],
    },
    {
      name: 'Security guard', text: 'Registers visitors at the gate and is warned about blocked ones.',
      screens: [
        { src: APP + 'gate-dashboard.jpg', alt: 'Gate dashboard' },
        { src: APP + 'guard-new-visitor.jpg', alt: 'New visitor entry' },
        { src: APP + 'blacklist-warning.jpg', alt: 'Blacklist warning' },
      ],
    },
  ];
  protected readonly role = signal(0);

  protected readonly services = [
    { title: 'Marketing', link: '/digital-marketing', items: MARKETING_SERVICES.map((s) => ({ id: s.id, title: s.title })) },
    { title: 'Development', link: '/development', items: DEV_SERVICES.map((s) => ({ id: s.id, title: s.title })) },
  ];

  constructor() {
    inject(PortfolioApi).projects().pipe(takeUntilDestroyed()).subscribe({
      next: (added) => {
        this.moreWork.set(featured([...PROJECTS, ...added]));
        setTimeout(() => this.motion.refresh()); // the new section moves everything below it
      },
      error: () => undefined, // the section simply stays hidden
    });
    afterNextRender(() => this.animate());
  }

  /** Arrow keys move between the role tabs, as screen reader users expect. */
  protected onRoleKey(e: KeyboardEvent): void {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    this.role.update((r) => (r + step + this.roles.length) % this.roles.length);
    this.host.nativeElement.querySelector<HTMLElement>(`#role-${this.role()}`)?.focus();
  }

  private animate(): void {
    if (this.motion.reduced) return;
    const { gsap } = this.motion;

    this.ctx = gsap.context(() => {
      // Paused until the first-visit intro has left the screen.
      const intro = gsap.from('.piece', { paused: true, y: 90, duration: 0.9, ease: 'power3.out', stagger: 0.09 });
      void this.motion.whenLoaded().then(() => {
        if (!this.destroyed) intro.play();
      });

      // The strip travels sideways as the page scrolls; on touch screens people swipe it instead.
      if (this.motion.finePointer) {
        const strip = this.host.nativeElement.querySelector<HTMLElement>('.strip')!;
        gsap.to('.strip__row', {
          x: () => -Math.max(0, strip.scrollWidth - strip.clientWidth) * 0.8, ease: 'none',
          scrollTrigger: { trigger: strip, start: 'top 60%', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
        });
      }
    }, this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.ctx?.revert();
  }
}
