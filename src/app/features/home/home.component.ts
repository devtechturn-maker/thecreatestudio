import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { DeviceComponent } from '../../shared/components/device.component';
import { GrowthFieldComponent } from '../../shared/components/growth-field.component';
import { IconComponent } from '../../shared/components/icon.component';
import { ProcessComponent } from '../../shared/components/process.component';
import { HeroFormComponent } from './hero-form.component';
import { MagneticDirective } from '../../shared/directives/magnetic.directive';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { CounterDirective } from '../../shared/directives/counter.directive';
import { MotionService } from '../../core/services/motion.service';
import { SITE } from '../../core/config/site.config';
import { PROJECTS } from '../../core/config/portfolio.data';
import { TESTIMONIALS } from '../../core/config/testimonials.data';

/** Projects whose work already appears in the services story. */
const IN_STORY = ['sanket-arch', 'society-assets', 'shootzone'];

@Component({
  selector: 'app-home',
  imports: [
    NgTemplateOutlet, RouterLink, CtaSectionComponent, DeviceComponent, GrowthFieldComponent, IconComponent, ProcessComponent,
    HeroFormComponent, MagneticDirective, RevealDirective, CounterDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private ctx?: gsap.Context;
  private chapters?: IntersectionObserver;
  private destroyed = false;

  protected readonly site = SITE;
  // These sections appear by themselves once real (non-demo, non-sample) content is added.
  protected readonly moreWork = PROJECTS.filter((p) => p.featured && !p.demo && !IN_STORY.includes(p.slug)).slice(0, 4);
  protected readonly testimonials = TESTIMONIALS.filter((t) => !t.sample);

  protected readonly statement = [
    { text: 'You have a business, but nobody finds you online.', key: false },
    { text: 'We build your website, your app and your marketing.', key: false },
    { text: 'Now your customers find you first.', key: true },
  ];

  /** Index of the service chapter in the middle of the screen; drives the sticky stage. */
  protected readonly active = signal(0);
  protected readonly feed = [['carousel-1', 'post-1', 'carousel-4'], ['carousel-5', 'carousel-2', 'carousel-3']];

  protected readonly services = [
    {
      title: 'Digital marketing', scene: 'social', link: '/digital-marketing', fragment: undefined, more: 'Marketing services',
      text: 'Get more customers from search, social media and ads.',
      items: ['SEO and Google ranking', 'Social media marketing', 'Google and Meta ads'],
      clients: [{ name: 'Sanket Arch', url: 'https://www.instagram.com/sanket.arch/' }],
    },
    {
      title: 'Website design', scene: 'web', link: '/development', fragment: 'websites', more: 'Website services',
      text: 'Fast websites that make visitors call, message or buy.',
      items: ['Business and online store sites', 'Landing pages', 'SEO built in'],
      clients: [{ name: 'ShootZone Photography', url: 'https://shootzone.in/' }, { name: 'Society Assets', url: 'https://societyassets.in/' }],
    },
    {
      title: 'Mobile apps', scene: 'app', link: '/development', fragment: 'mobile', more: 'App services',
      text: 'Android and iOS apps people enjoy and keep using.',
      items: ['UI and UX design', 'Android and iOS development', 'Launch and support'],
      clients: [{ name: 'Society Assets', url: 'https://societyassets.in/' }],
    },
  ];

  protected readonly designs = [
    { src: 'chaitrak-banner.webp', name: 'Chaitrak', type: 'Banner', shape: 'wide', w: 1600, h: 534 },
    { src: 'shyamal-coming-soon.webp', name: 'Shyamal', type: 'Launch poster', shape: 'half', w: 1000, h: 662 },
    { src: 'ars-logo.webp', name: 'ARS', type: 'Logo', shape: 'logo', w: 800, h: 666 },
  ];

  protected readonly steps = [
    { title: 'Talk', text: 'Tell us your idea and goals.' },
    { title: 'Plan', text: 'We share a clear plan and price.' },
    { title: 'Create', text: 'We design and build it with you.' },
    { title: 'Grow', text: 'We launch, track and improve.' },
  ];

  constructor() {
    afterNextRender(() => {
      this.watchChapters();
      this.animate();
    });
  }

  protected toServices(): void {
    this.host.nativeElement
      .querySelector('#services')
      ?.scrollIntoView({ behavior: this.motion.reduced ? 'auto' : 'smooth' });
  }

  private watchChapters(): void {
    const items = [...this.host.nativeElement.querySelectorAll('.chapter')];
    // A thin band across the middle of the screen: whichever chapter crosses it is active.
    this.chapters = new IntersectionObserver(
      (entries) => entries.filter((e) => e.isIntersecting).forEach((e) => this.active.set(items.indexOf(e.target))),
      { rootMargin: '-50% 0px -49% 0px' },
    );
    items.forEach((el) => this.chapters!.observe(el));
  }

  private animate(): void {
    if (this.motion.reduced) return;
    const { gsap } = this.motion;

    this.ctx = gsap.context(() => {
      // Hero: built paused so nothing flashes while the loader is still on screen.
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: 'power4.out', duration: 0.9 } })
        .from('.hero__title .line > span', { yPercent: 120, duration: 1.2, stagger: 0.12 })
        .from('.hero__kicker, .hero__text, .hero__actions', { y: 20, autoAlpha: 0, stagger: 0.1, clearProps: 'all' }, 0.35)
        .from('.hero__form', { y: 48, autoAlpha: 0, duration: 1.1, clearProps: 'all' }, 0.25);
      void this.motion.whenLoaded().then(() => {
        if (!this.destroyed) intro.play();
      });

      gsap.fromTo('.say .w', { opacity: 0.16 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.say__text', start: 'top 82%', end: 'bottom 48%', scrub: 0.4 },
      });
    }, this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.chapters?.disconnect();
    this.ctx?.revert();
  }
}
