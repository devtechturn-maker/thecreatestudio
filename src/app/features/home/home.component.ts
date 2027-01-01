import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { IconComponent } from '../../shared/components/icon.component';
import { ProjectCardComponent } from '../../shared/components/project-card.component';
import { HeroFormComponent } from './hero-form.component';
import { CounterDirective } from '../../shared/directives/counter.directive';
import { SITE } from '../../core/config/site.config';
import { PortfolioApi } from '../../core/api/portfolio.api';
import { Project } from '../../core/config/portfolio.data';
import { DEV_SERVICES, MARKETING_SERVICES } from '../../core/config/services.data';
import { TESTIMONIALS } from '../../core/config/testimonials.data';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CtaSectionComponent, IconComponent, ProjectCardComponent, HeroFormComponent, CounterDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly site = SITE;
  /** Projects ticked "Also show on the home page" in the admin panel. */
  protected readonly projects = signal<Project[]>([]);
  protected readonly testimonials = TESTIMONIALS.filter((t) => !t.sample);

  protected readonly pieces = [
    { src: 'designs/shyamal-coming-soon.webp', w: 1000, h: 662, client: 'Shyamal', what: 'Launch poster' },
    { src: 'sanket-arch/carousel-5.webp', w: 540, h: 676, client: 'Sanket Arch', what: 'Carousel' },
    { src: 'designs/ars-logo.webp', w: 800, h: 666, client: 'ARS', what: 'Logo' },
    { src: 'sanket-arch/post-1.webp', w: 540, h: 676, client: 'Sanket Arch', what: 'Post' },
  ];

  protected readonly services = [
    { title: 'Digital marketing', link: '/digital-marketing', items: MARKETING_SERVICES.map((s) => ({ id: s.id, title: s.title })) },
    { title: 'Websites and apps', link: '/development', items: DEV_SERVICES.map((s) => ({ id: s.id, title: s.title })) },
  ];

  constructor() {
    inject(PortfolioApi).projects().pipe(takeUntilDestroyed()).subscribe({
      next: (list) => this.projects.set(list.filter((p) => p.featured).slice(0, 4)),
      error: () => undefined, // the section simply stays hidden
    });
  }
}
