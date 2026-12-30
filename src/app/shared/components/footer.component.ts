import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandComponent } from './brand.component';
import { IconComponent } from './icon.component';
import { SITE, whatsappLink } from '../../core/config/site.config';

/** Site footer. Contact details and socials appear once set in site.config.ts. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink, BrandComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer t-dark">
      <div class="container">
        <div class="top">
          <div class="about">
            <a routerLink="/" aria-label="TheCreateStudio home"><app-brand /></a>
            <p>We create. You grow.</p>
            @if (socials.length) {
              <ul class="socials">
                @for (s of socials; track s.name) {
                  <li><a [href]="s.url" target="_blank" rel="noopener noreferrer" [attr.aria-label]="s.label"><app-icon [name]="s.name" [size]="20" /></a></li>
                }
              </ul>
            }
          </div>

          @for (g of groups; track g.title) {
            <nav [attr.aria-label]="g.title">
              <h2>{{ g.title }}</h2>
              <ul>
                @for (l of g.links; track l.label) { <li><a [routerLink]="l.path" [fragment]="l.fragment"><span>{{ l.label }}</span></a></li> }
              </ul>
            </nav>
          }

          @if (site.contact.email || site.contact.phone || site.contact.address) {
            <div>
              <h2>Contact</h2>
              <ul>
                @if (site.contact.email) { <li><a [href]="'mailto:' + site.contact.email"><span>{{ site.contact.email }}</span></a></li> }
                @if (site.contact.phone) { <li><a [href]="'tel:' + site.contact.phone.replaceAll(' ', '')"><span>{{ site.contact.phone }}</span></a></li> }
                @if (site.contact.address) { <li>{{ site.contact.address }}</li> }
              </ul>
            </div>
          }
        </div>

        <div class="end">
          <p>© {{ year }} TheCreateStudio.in</p>
          <ul>
            <li><a routerLink="/privacy-policy"><span>Privacy policy</span></a></li>
            <li><a routerLink="/terms"><span>Terms</span></a></li>
          </ul>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .footer { margin-top: -1px; background: var(--bg); color: var(--text-2); padding-block: clamp(3.5rem, 7vw, 6rem) max(1.75rem, env(safe-area-inset-bottom)); font-size: 1rem; }
    .top { display: grid; gap: 2.75rem 2rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .about { grid-column: 1 / -1; display: grid; gap: 1.25rem; justify-items: start; align-content: start; }
    .about p { max-width: 24ch; font-size: 1.15rem; line-height: 1.4; color: var(--text); }
    h2 { font-size: 1rem; letter-spacing: 0; color: var(--text); margin-bottom: .9rem; }
    a:not(.socials a) { display: inline-flex; align-items: center; min-height: 36px; transition: color .3s; }
    a > span { background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .45s var(--ease); }
    a:hover { color: var(--text); }
    a:hover > span { background-size: 100% 1px; }
    .socials { display: flex; gap: .6rem; }
    .socials a { width: 44px; height: 44px; display: grid; place-items: center; border: 1px solid var(--line-strong); border-radius: 10px; transition: background .3s, color .3s; }
    .socials a:hover { background: var(--yellow); color: var(--ink); }
    .end { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: .25rem 2rem; margin-top: clamp(2.5rem, 6vw, 5rem); padding-top: 1.25rem; border-top: 1px solid var(--line); font-size: .925rem; }
    .end ul { display: flex; gap: 1.5rem; }
    @media (min-width: 900px) { .top { grid-template-columns: 2fr; grid-auto-flow: column; grid-auto-columns: 1fr; } .about { grid-column: auto; } }
  `,
})
export class FooterComponent {
  protected readonly site = SITE;
  protected readonly year = new Date().getFullYear();
  protected readonly groups: { title: string; links: { path: string; label: string; fragment?: string }[] }[] = [
    {
      title: 'Services',
      links: [
        { path: '/digital-marketing', label: 'Digital marketing' },
        { path: '/development', label: 'Websites', fragment: 'websites' },
        { path: '/development', label: 'Mobile apps', fragment: 'mobile' },
        { path: '/development', label: 'UI/UX design', fragment: 'uiux' },
      ],
    },
    {
      title: 'Company',
      links: [
        { path: '/about', label: 'About' },
        { path: '/work', label: 'Our work' },
        { path: '/portfolio', label: 'Portfolio' },
        { path: '/contact', label: 'Contact' },
      ],
    },
  ];
  protected readonly socials = [
    { name: 'instagram', label: 'Instagram', url: SITE.social.instagram },
    { name: 'linkedin', label: 'LinkedIn', url: SITE.social.linkedin },
    { name: 'facebook', label: 'Facebook', url: SITE.social.facebook },
    { name: 'whatsapp', label: 'WhatsApp', url: whatsappLink() },
  ].filter((s) => !!s.url);
}
