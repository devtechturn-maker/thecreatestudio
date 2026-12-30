import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { IconComponent } from '../../shared/components/icon.component';
import { GrowthFieldComponent } from '../../shared/components/growth-field.component';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { PortfolioApi, PortfolioData } from '../../core/api/portfolio.api';

type Filter = 'All' | 'Posts' | 'Carousels' | 'Designs';
interface CreativeImage { src: string; caption: string }
interface ViewClient {
  id: string; name: string; handle: string | null; instagram: string | null; logo: string | null;
  posts: CreativeImage[]; carousels: { id: string; title: string; slides: CreativeImage[] }[];
}
interface ViewDesign extends CreativeImage { id: string; client: string; type: string; logo: boolean; wide: boolean }

/** Social media portfolio: posts, carousels and one-time designs, managed from Admin → Portfolio. */
@Component({
  selector: 'app-creatives',
  imports: [IconComponent, GrowthFieldComponent, CtaSectionComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './creatives.component.html',
  styleUrl: './creatives.component.scss',
  host: {
    '(document:keydown.escape)': 'close()',
    '(document:keydown.arrowleft)': 'step(-1)',
    '(document:keydown.arrowright)': 'step(1)',
  },
})
export class CreativesComponent {
  protected readonly clients = signal<ViewClient[]>([]);
  protected readonly designs = signal<ViewDesign[]>([]);
  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly filters: Filter[] = ['All', 'Posts', 'Carousels', 'Designs'];
  protected readonly filter = signal<Filter>('All');
  /** Full-size viewer: one image, or every slide of a carousel. */
  protected readonly viewer = signal<{ items: CreativeImage[]; index: number } | null>(null);
  private touchX = 0;
  private swipedAt = 0;

  protected readonly totals = computed(() => {
    const t = { All: 0, Posts: 0, Carousels: 0, Designs: this.designs().length };
    for (const c of this.clients()) {
      t.Posts += c.posts.length;
      t.Carousels += c.carousels.length;
    }
    t.All = t.Posts + t.Carousels + t.Designs;
    return t;
  });

  /** True when the client has something to show under the current filter. */
  protected clientVisible(c: ViewClient): boolean {
    return (this.show('Posts') && c.posts.length > 0) || (this.show('Carousels') && c.carousels.length > 0);
  }

  constructor() {
    inject(PortfolioApi).get().subscribe({
      next: (d) => {
        this.apply(d);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  private apply(d: PortfolioData): void {
    const img = (i: { src: string; caption: string }) => ({ src: i.src, caption: i.caption });
    this.clients.set(d.clients.map((c) => ({
      id: c.id, name: c.name, handle: c.handle, instagram: c.instagramUrl, logo: c.logo,
      posts: c.posts.filter((p) => p.images.length).map((p) => img(p.images[0])),
      carousels: c.carousels.filter((k) => k.images.length).map((k) => ({ id: k.id, title: k.title, slides: k.images.map(img) })),
    })));
    this.designs.set(d.designs.filter((x) => x.images.length).map((x) => ({
      id: x.id, src: x.images[0].src, caption: x.title, client: x.designClient ?? '', type: x.designType ?? '', logo: x.showWhole, wide: x.wide,
    })));
  }

  protected open(items: CreativeImage[], index = 0): void {
    this.viewer.set({ items, index });
  }

  protected close(): void {
    this.viewer.set(null);
  }

  /** Tapping the dark area closes the viewer, but not the tap a swipe leaves behind. */
  protected backdrop(): void {
    if (Date.now() - this.swipedAt > 500) this.close();
  }

  protected goTo(index: number): void {
    const v = this.viewer();
    if (v && index >= 0 && index < v.items.length) this.viewer.set({ ...v, index });
  }

  protected step(by: number): void {
    const v = this.viewer();
    if (v) this.goTo(v.index + by);
  }

  protected touchStart(e: TouchEvent): void {
    this.touchX = e.changedTouches[0]?.clientX ?? 0;
  }

  /** A sideways swipe of 40px or more changes slide. */
  protected touchEnd(e: TouchEvent): void {
    const dx = (e.changedTouches[0]?.clientX ?? 0) - this.touchX;
    if (Math.abs(dx) < 40) return;
    this.swipedAt = Date.now();
    this.step(dx < 0 ? 1 : -1);
  }

  protected show(kind: Exclude<Filter, 'All'>): boolean {
    return this.filter() === 'All' || this.filter() === kind;
  }
}
