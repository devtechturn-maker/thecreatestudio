import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';

@Component({
  selector: 'app-about',
  imports: [RouterLink, CtaSectionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <section class="page-hero" aria-labelledby="about-title">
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

  <section aria-label="What we do"><div class="container doors">
    <a routerLink="/digital-marketing">
      <div class="doors__img"><img src="assets/projects/designs/shyamal-coming-soon.webp" alt="Launch poster designed for Shyamal" width="1000" height="662" loading="lazy" /></div>
      <h2>Digital marketing</h2>
      <p>Social media, design, video, SEO, ads and branding</p>
    </a>
    <a routerLink="/development">
      <div class="doors__img"><img src="assets/projects/shootzone.jpg" alt="Website built for ShootZone Photography" width="1440" height="900" loading="lazy" /></div>
      <h2>Websites and apps</h2>
      <p>Websites, web applications, mobile apps and UI/UX</p>
    </a>
  </div></section>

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
    .story, .expect { display: grid; gap: 1.5rem clamp(2rem, 5vw, 4rem); }
    .story__lead { font-size: 1.375rem; font-weight: 500; line-height: 1.4; letter-spacing: -.01em; text-wrap: pretty; }
    .story div { display: grid; gap: 1rem; align-content: start; color: var(--text-2); }
    .doors { display: grid; gap: 2rem 1.5rem; }
    .doors__img { overflow: hidden; aspect-ratio: 16 / 10; border: 1px solid var(--line); border-radius: var(--radius-lg); }
    .doors img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
    .doors h2 { margin-top: 1rem; font-size: 1.25rem; }
    .doors p { margin-top: .2rem; color: var(--text-2); }
    dl { display: grid; gap: 1.75rem 2.5rem; margin: 0; }
    dt { font-weight: 600; }
    dd { margin: .25rem 0 0; color: var(--text-2); }
    @media (hover: hover) { .doors a:hover h2 { text-decoration: underline; text-underline-offset: 3px; } }
    @media (min-width: 700px) { .doors, dl { grid-template-columns: 1fr 1fr; } }
    @media (min-width: 900px) { .story { grid-template-columns: 1fr 1fr; } .expect { grid-template-columns: 1fr 2fr; } }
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
