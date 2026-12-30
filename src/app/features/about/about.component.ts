import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/components/icon.component';
import { DeviceComponent } from '../../shared/components/device.component';
import { GrowthFieldComponent } from '../../shared/components/growth-field.component';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-about',
  imports: [RouterLink, IconComponent, DeviceComponent, GrowthFieldComponent, CtaSectionComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero t-dark" aria-labelledby="about-title">
    <app-growth-field />
    <div class="container">
      <h1 id="about-title" class="display-l" appReveal="mask">
        <span class="line"><span>Marketing, design</span></span>
        <span class="line"><span>and technology</span></span>
        <span class="line"><span>under one roof.</span></span>
      </h1>
    </div>
  </section>

  <section class="section" aria-labelledby="who-title">
    <div class="container who">
      <h2 id="who-title" class="h2" appReveal>TheCreateStudio is a creative digital agency helping businesses build a powerful digital presence.</h2>
      <div class="who__text" appReveal [revealDelay]="0.1">
        <p>Most businesses juggle a designer, a marketer and a developer who never talk to each other.</p>
        <p>We bring all three together so your brand, your content and your product tell one consistent story and grow together.</p>
        <a routerLink="/work" class="btn btn--primary">See our work <app-icon name="arrow" [size]="18" /></a>
      </div>
    </div>
  </section>

  <section class="section mv t-dark" aria-label="Mission and vision">
    <div class="container mv__grid">
      <article appReveal>
        <h2 class="h4">Our mission</h2>
        <p>To make professional digital solutions accessible to businesses through creativity, innovation, and technology.</p>
      </article>
      <article appReveal [revealDelay]="0.12">
        <h2 class="h4">Our vision</h2>
        <p>To become a trusted creative and technology partner for brands looking to grow in the digital world.</p>
      </article>
    </div>
  </section>

  <section class="section" aria-labelledby="diff-title">
    <div class="container diff">
      <div class="diff__head">
        <h2 id="diff-title" class="h2" appReveal="mask"><span class="line"><span>Six reasons</span></span><span class="line"><span>brands choose us</span></span></h2>
        <p class="lead" appReveal>We're built around how modern businesses actually grow: online, across channels, with marketing and technology working as one.</p>
      </div>
      <ul class="diff__list">
        @for (d of diffs; track d.title) {
          <li appReveal>
            <app-icon [name]="d.icon" [size]="28" />
            <div>
              <h3 class="h3">{{ d.title }}</h3>
              <p class="muted">{{ d.text }}</p>
            </div>
          </li>
        }
      </ul>
    </div>
  </section>

  <section class="section section--alt" aria-labelledby="two-title">
    <div class="container">
      <div class="section-head"><h2 id="two-title" class="h2" appReveal="mask"><span class="line"><span>Two divisions,</span></span><span class="line"><span>one goal: your growth</span></span></h2></div>
      <div class="two">
        <a routerLink="/digital-marketing" class="two__card two__card--dm" appReveal>
          <div class="two__media posts" aria-hidden="true">
            @for (p of ['carousel-5', 'post-1', 'carousel-2']; track p) { <img [src]="'assets/projects/sanket-arch/' + p + '.webp'" alt="" width="540" height="676" loading="lazy" /> }
          </div>
          <h3 class="h3">Digital marketing and brand growth</h3>
          <span class="link-arrow">See marketing services <app-icon name="arrow" [size]="18" /></span>
        </a>
        <a routerLink="/development" class="two__card two__card--dev" appReveal [revealDelay]="0.1">
          <div class="two__media" aria-hidden="true"><app-device kind="browser" url="shootzone.in" src="assets/projects/shootzone.jpg" alt="" /></div>
          <h3 class="h3">Website and app development</h3>
          <span class="link-arrow">See development services <app-icon name="arrow" [size]="18" /></span>
        </a>
      </div>
    </div>
  </section>

  <app-cta-section />
  `,
  styles: `
    .who, .diff { display: grid; gap: 2rem clamp(2.5rem, 7vw, 7rem); }
    .who__text { display: grid; gap: 1.25rem; align-content: start; justify-items: start; font-size: clamp(1.05rem, 1.3vw, 1.2rem); color: var(--text-2); }
    .who__text p { max-width: 56ch; }
    .who__text .btn { margin-top: .75rem; }
    .mv { background: var(--bg); }
    .mv__grid { display: grid; gap: 3rem clamp(2.5rem, 7vw, 7rem); }
    .mv article { padding-top: 1.5rem; border-top: 3px solid var(--yellow); }
    .mv h2 { color: var(--text-2); }
    .mv p { margin-top: 1.25rem; font-stretch: var(--wide); font-weight: 600; font-size: clamp(1.4rem, 2.5vw, 2.2rem); letter-spacing: -.025em; line-height: 1.2; text-wrap: pretty; }
    .diff__head { display: grid; gap: 1.5rem; align-content: start; }
    .diff__list li { display: grid; grid-template-columns: auto 1fr; gap: 1.5rem; padding-block: 1.9rem; border-top: 1px solid var(--line); }
    .diff__list li:last-child { border-bottom: 1px solid var(--line); }
    .diff__list app-icon { margin-top: .2rem; color: var(--accent); }
    .diff__list p { margin-top: .5rem; max-width: 52ch; }
    .two { display: grid; gap: clamp(1.25rem, 2vw, 2rem); }
    .two__card { display: grid; justify-items: start; align-content: start; gap: 1rem; }
    .two__media { position: relative; width: 100%; aspect-ratio: 16 / 11; margin-bottom: .5rem; overflow: hidden; border-radius: var(--radius-lg); }
    .two__card--dm .two__media { background: var(--teal); }
    .two__card--dev .two__media { background: var(--yellow); }
    .posts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4%; padding: 0 7%; align-items: center; }
    .posts img { border-radius: 10px; transition: transform .8s var(--ease); }
    .posts img:nth-child(odd) { transform: translateY(9%); }
    .posts img:nth-child(even) { transform: translateY(-9%); }
    .two__media app-device { position: absolute; left: 9%; right: 9%; top: 14%; transition: transform .8s var(--ease); }
    @media (hover: hover) {
      .two__card:hover .posts img:nth-child(odd) { transform: translateY(-5%); }
      .two__card:hover .posts img:nth-child(even) { transform: translateY(5%); }
      .two__card:hover app-device { transform: translateY(-5%); }
      .two__card:hover .link-arrow::after { animation: redraw .8s var(--ease); }
    }
    @media (min-width: 900px) {
      .who { grid-template-columns: 1.25fr 1fr; }
      .mv__grid, .two { grid-template-columns: 1fr 1fr; }
      .diff { grid-template-columns: 1fr 1.25fr; }
      .diff__head { position: sticky; top: calc(var(--nav-h) + 2.5rem); align-self: start; }
    }
  `,
})
export class AboutComponent {
  protected readonly diffs = [
    { icon: 'layers', title: 'Marketing + Development Under One Roof', text: 'One team handles your brand, content, website and app, so it stays consistent, faster and simpler for you.' },
    { icon: 'bulb', title: 'Creative and Strategic Approach', text: 'Bold ideas grounded in research, goals and a clear understanding of your audience.' },
    { icon: 'cpu', title: 'Modern Technology', text: 'We build with current, reliable frameworks for speed, security and scalability.' },
    { icon: 'chart', title: 'Business-Focused Solutions', text: 'Every deliverable is tied to a business outcome: awareness, leads, sales or efficiency.' },
    { icon: 'mail', title: 'Transparent Communication', text: 'Clear timelines, honest reporting and a single point of contact throughout.' },
    { icon: 'handshake', title: 'Long-Term Support', text: 'We continue to maintain, improve and grow with you long after launch.' },
  ];
}
