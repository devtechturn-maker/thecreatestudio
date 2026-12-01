import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IconComponent } from '../../shared/components/icon.component';
import { CtaSectionComponent } from '../../shared/components/cta-section.component';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { CREATIVE_CLIENTS, CreativeImage, ONE_TIME_DESIGNS } from '../../core/config/creatives.data';

type Filter = 'All' | 'Reels' | 'Posts' | 'Carousels' | 'Designs';

/** Social media portfolio: reels, posts and carousels made for clients. */
@Component({
  selector: 'app-creatives',
  imports: [IconComponent, CtaSectionComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './creatives.component.html',
  styleUrl: './creatives.component.scss',
  host: { '(document:keydown.escape)': 'zoom.set(null)' },
})
export class CreativesComponent {
  protected readonly clients = CREATIVE_CLIENTS;
  protected readonly designs = ONE_TIME_DESIGNS;
  protected readonly filters: Filter[] = ['All', 'Reels', 'Posts', 'Carousels', 'Designs'];
  protected readonly filter = signal<Filter>('All');
  protected readonly zoom = signal<CreativeImage | null>(null);

  protected readonly totals = computed(() => {
    const t = { All: 0, Reels: 0, Posts: 0, Carousels: 0, Designs: this.designs.length };
    for (const c of this.clients) {
      t.Reels += c.reels.length;
      t.Posts += c.posts.length;
      t.Carousels += c.carousels.length;
    }
    t.All = t.Reels + t.Posts + t.Carousels + t.Designs;
    return t;
  });

  /** True when the client has something to show under the current filter. */
  protected clientVisible(c: (typeof CREATIVE_CLIENTS)[number]): boolean {
    return (this.show('Reels') && c.reels.length > 0) || (this.show('Posts') && c.posts.length > 0) || (this.show('Carousels') && c.carousels.length > 0);
  }

  protected show(kind: Exclude<Filter, 'All'>): boolean {
    return this.filter() === 'All' || this.filter() === kind;
  }
}
