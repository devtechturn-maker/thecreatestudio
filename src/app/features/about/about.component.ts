import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-about',
  imports: [RouterLink, CtaSectionComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero t-yellow" aria-labelledby="about-title">
    <div class="container">
      <h1 id="about-title" class="display-l">One team for your marketing, your website and your app.</h1>
    </div>
  </section>

  <section class="section" aria-label="About TheCreateStudio">
    <div class="container story">
      <p class="story__lead">Many businesses hire a designer, a marketer and a developer separately, then spend their own time explaining the same thing to all three.</p>
      <div>
        <p>At TheCreateStudio they sit in one team. The people designing your posts know what your website looks like, and the people building your app know what your ads promise.</p>
        <p>Our mission is to make professional digital solutions accessible to businesses through creativity, innovation and technology. We want to become a trusted creative and technology partner for brands looking to grow in the digital world.</p>
      </div>
    </div>
  </section>

  <section class="doors" aria-label="What we do">
    <a routerLink="/digital-marketing">
      <div class="doors__img" appReveal="image"><img src="assets/projects/designs/shyamal-coming-soon.webp" alt="Launch poster designed for Shyamal" width="1000" height="662" loading="lazy" /></div>
      <h2>Digital marketing</h2>
      <p>Social media, design, video, SEO, ads and branding</p>
    </a>
    <a routerLink="/development">
      <div class="doors__img" appReveal="image"><img src="assets/projects/shootzone.jpg" alt="Website built for ShootZone Photography" width="1440" height="900" loading="lazy" /></div>
      <h2>Websites and apps</h2>
      <p>Websites, web applications, mobile apps and UI/UX</p>
    </a>
  </section>

  <section class="section" aria-labelledby="expect-title">
    <div class="container expect">
      <h2 id="expect-title" class="h2">What working with us is like</h2>
      <dl>
        @for (e of expect; track e.title) { <div><dt>{{ e.title }}</dt><dd>{{ e.text }}</dd></div> }
      </dl>
    </div>
  </section>

  <app-cta-section />
  `,
  styles: `
    .story, .expect { display: grid; gap: 1.75rem clamp(2rem, 5vw, 5rem); }
    .story__lead { font-size: clamp(1.6rem, 2.7vw, 2.5rem); font-weight: 600; line-height: 1.15; letter-spacing: -.01em; text-wrap: pretty; }
    .story div { display: grid; gap: 1.1rem; align-content: start; font-size: clamp(1.15rem, 1.4vw, 1.3rem); line-height: 1.45; color: var(--text-2); }
    .doors { display: grid; gap: 2.5rem 0; }
    .doors a { display: block; }
    .doors__img { overflow: hidden; aspect-ratio: 16 / 10; }
    .doors img { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: transform 1s var(--ease); }
    .doors h2 { margin: 1.25rem var(--gutter) 0; font-size: clamp(1.8rem, 3.2vw, 3rem); }
    .doors h2 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .16em; text-decoration-color: transparent; transition: text-decoration-color .25s; }
    .doors p { margin: .4rem var(--gutter) 0; color: var(--text-2); }
    @media (hover: hover) { .doors a:hover img { transform: scale(1.03); } .doors a:hover h2 { text-decoration-color: currentColor; } }
    dl { margin: 0; }
    dl div { display: grid; gap: .35rem 2rem; padding-block: 1.25rem; border-top: 1px solid var(--line-strong); }
    dt { font-size: 1.35rem; font-weight: 650; line-height: 1.2; }
    dd { margin: 0; color: var(--text-2); }
    @media (min-width: 700px) { .doors { grid-template-columns: 1fr 1fr; } dl div { grid-template-columns: 1fr 1.4fr; } }
    @media (min-width: 900px) { .story { grid-template-columns: 1.15fr 1fr; } }
    @media (min-width: 1100px) { .expect { grid-template-columns: 1fr 1.9fr; } }
  `,
})
export class AboutComponent {
  protected readonly expect = [
    { title: 'One contact person', text: 'You talk to one person throughout, whatever services you take.' },
    { title: 'Clear timelines', text: 'You know what is being made and when, and our reports are honest.' },
    { title: 'Work tied to a goal', text: 'Every piece has a purpose: more awareness, more leads, more sales or less manual work.' },
    { title: 'Ideas backed by research', text: 'We look at your audience and your goals before we design.' },
    { title: 'Reliable technology', text: 'We build with current, well-supported tools, chosen for speed and security.' },
    { title: 'Help after launch', text: 'We keep maintaining and improving what we made.' },
  ];
}
