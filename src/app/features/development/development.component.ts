import { ChangeDetectionStrategy, Component, afterRenderEffect, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconComponent } from '../../shared/components/icon.component';
import { DeviceComponent } from '../../shared/components/device.component';
import { GrowthFieldComponent } from '../../shared/components/growth-field.component';
import { ProcessComponent } from '../../shared/components/process.component';
import { TileArtComponent } from '../../shared/components/tile-art.component';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { MagneticDirective } from '../../shared/directives/magnetic.directive';
import { MotionService } from '../../core/services/motion.service';
import { DEV_PROCESS, DEV_SERVICES, TECH_STACK } from '../../core/config/services.data';

const CONTACT_MAP: Record<string, string> = {
  websites: 'Website Development', 'web-apps': 'Web Application Development', mobile: 'Mobile App Development', uiux: 'UI/UX Design',
};

@Component({
  selector: 'app-development',
  imports: [RouterLink, IconComponent, DeviceComponent, GrowthFieldComponent, ProcessComponent, TileArtComponent, CtaSectionComponent, RevealDirective, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero t-dark" aria-labelledby="dev-title">
    <app-growth-field />
    <div class="container hero-grid">
      <div>
        <h1 id="dev-title" class="display-l" appReveal="mask">
          <span class="line"><span>We build</span></span>
          <span class="line"><span>powerful</span></span>
          <span class="line"><span>websites</span></span>
          <span class="line"><span>and apps.</span></span>
        </h1>
        <p class="lead" appReveal [revealDelay]="0.2">Modern websites, web applications and mobile apps, engineered for speed, security and growth.</p>
        <div class="btn-row" appReveal [revealDelay]="0.3">
          <a routerLink="/contact" [queryParams]="{ service: 'Website Development' }" class="btn btn--primary" appMagnetic [strength]="0.15">Discuss your project <app-icon name="arrow" [size]="18" /></a>
          <a routerLink="/work" class="btn btn--ghost">See our work</a>
        </div>
      </div>
      <div class="made" appReveal [revealDelay]="0.25">
        <app-device kind="browser" url="shootzone.in" src="assets/projects/shootzone.jpg" alt="ShootZone Photography website, built by TheCreateStudio" />
        <app-device kind="phone" src="assets/projects/society-assets/chairman-dashboard.jpg" alt="Society Assets app, built by TheCreateStudio" />
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="dev-services">
    <div class="container">
      <h2 id="dev-services" class="sr-only">Development services</h2>
      <div class="filters" role="tablist" aria-label="Development service categories">
        @for (g of groups; track g.id; let i = $index) {
          <button type="button" role="tab" [id]="'tab-' + g.id" [attr.aria-selected]="tab() === i" [attr.aria-controls]="'panel-' + g.id"
                  [attr.tabindex]="tab() === i ? 0 : -1" [class.is-active]="tab() === i" (click)="tab.set(i)" (keydown)="onTabKey($event)">{{ g.title }}</button>
        }
      </div>

      @for (g of groups; track g.id; let i = $index) {
        <div class="panel" role="tabpanel" [id]="'panel-' + g.id" [attr.aria-labelledby]="'tab-' + g.id" [hidden]="tab() !== i">
          <span [id]="g.id" class="anchor"></span>
          <div class="panel__head">
            <h3 class="h2">{{ g.title }}</h3>
            <p class="lead">{{ g.description }}</p>
          </div>
          <ul class="tiles">
            @for (it of g.items; track it; let j = $index) {
              <li class="tile" [style.animation-delay]="j * 45 + 'ms'">
                <app-tile-art [name]="it" />
                <span>{{ it }}</span>
              </li>
            }
          </ul>
          <a routerLink="/contact" [queryParams]="{ service: contactFor(g.id) }" class="btn btn--primary">Ask about {{ g.title }} <app-icon name="arrow" [size]="18" /></a>
        </div>
      }
    </div>
  </section>

  <section class="section section--alt" aria-labelledby="stack-title">
    <div class="container stack">
      <div>
        <h2 id="stack-title" class="h2" appReveal="mask"><span class="line"><span>Tools we</span></span><span class="line"><span>build with</span></span></h2>
        <p class="lead" appReveal>Proven, modern technologies chosen for what each project needs.</p>
      </div>
      <dl>
        @for (s of stack; track s.group) {
          <div appReveal>
            <dt>{{ s.group }}</dt>
            <dd>@for (t of s.items; track t) { <span>{{ t }}</span> }</dd>
          </div>
        }
      </dl>
    </div>
  </section>

  <section class="section t-dark" aria-labelledby="dproc-title">
    <div class="container">
      <div class="section-head"><h2 id="dproc-title" class="h2" appReveal="mask"><span class="line"><span>From first call</span></span><span class="line"><span>to long after launch</span></span></h2></div>
      <app-process [steps]="process" />
    </div>
  </section>

  <app-cta-section [lines]="['Have an idea?', 'Let\\'s build it.']" text="Share your requirements and we'll suggest the right technology, timeline and plan." button="Start your project" />
  `,
  styles: `
    .hero-grid { display: grid; gap: 3.5rem; align-items: center; }
    @media (min-width: 1100px) { .hero-grid { grid-template-columns: 1.25fr 1fr; } }
    .made { position: relative; max-width: 620px; padding-bottom: 9%; }
    .made .browser { width: 92%; }
    .made .phone { position: absolute; right: 0; bottom: 0; width: 27%; }
    .panel { min-width: 0; display: grid; gap: clamp(2rem, 4vw, 3rem); animation: in .6s var(--ease); }
    .anchor { position: absolute; margin-top: -160px; }
    .panel__head { display: grid; gap: 1.25rem; }
    @media (min-width: 900px) { .panel__head { grid-template-columns: 1.5fr 1fr; align-items: end; gap: 3rem; } }
    .tiles { display: grid; gap: 2rem 1.25rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    @media (min-width: 760px) { .tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (min-width: 1100px) { .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .tile { display: grid; align-content: start; gap: .8rem; font-weight: 600; line-height: 1.3; animation: in .6s var(--ease) both; }
    .tile app-tile-art { border-radius: 14px; overflow: hidden; background: var(--teal); }
    .panel > .btn { justify-self: start; max-width: 100%; height: auto; min-height: var(--h); padding-block: .6rem; white-space: normal; }
    @keyframes in { from { opacity: 0; transform: translateY(16px); } }
    .stack { display: grid; gap: 2.5rem; }
    .stack .lead { margin-top: 1.25rem; }
    @media (min-width: 900px) { .stack { grid-template-columns: 1fr 1.4fr; gap: clamp(3rem, 7vw, 7rem); } }
    dl { margin: 0; }
    dl > div { display: grid; gap: .6rem 2rem; padding-block: 1.6rem; border-top: 1px solid var(--line); }
    @media (min-width: 600px) { dl > div { grid-template-columns: 130px 1fr; } }
    dt { color: var(--text-2); line-height: 1.9; }
    dd { margin: 0; display: flex; flex-wrap: wrap; gap: .35rem 1.6rem; font-stretch: var(--wide); font-weight: 600; font-size: clamp(1.15rem, 1.7vw, 1.45rem); letter-spacing: -.015em; }
  `,
})
export class DevelopmentComponent {
  protected readonly groups = DEV_SERVICES;
  protected readonly stack = TECH_STACK;
  protected readonly process = DEV_PROCESS;
  protected readonly tab = signal(0);

  constructor() {
    const motion = inject(MotionService);
    // Tabs differ in height, so the scroll animations below need new trigger positions.
    afterRenderEffect(() => {
      this.tab();
      motion.refresh();
    });
    // Support deep links like /development#mobile
    inject(ActivatedRoute).fragment.pipe(takeUntilDestroyed()).subscribe((hash) => {
      const idx = DEV_SERVICES.findIndex((g) => g.id === hash);
      if (idx >= 0) this.tab.set(idx);
    });
  }

  contactFor(id: string): string {
    return CONTACT_MAP[id] ?? 'Other';
  }

  onTabKey(e: KeyboardEvent): void {
    const n = this.groups.length;
    let i = this.tab();
    if (e.key === 'ArrowRight') i = (i + 1) % n;
    else if (e.key === 'ArrowLeft') i = (i - 1 + n) % n;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = n - 1;
    else return;
    e.preventDefault();
    this.tab.set(i);
    document.getElementById('tab-' + this.groups[i].id)?.focus();
  }
}
