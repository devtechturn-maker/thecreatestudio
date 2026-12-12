import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { LoaderComponent } from './shared/components/loader.component';
import { CursorComponent } from './shared/components/cursor.component';
import { SeoData, SeoService } from './core/services/seo.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoaderComponent, CursorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-loader /><app-cursor /><router-outlet />`,
})
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  constructor() {
    this.seo.addOrganizationSchema();

    // Scrolling the mouse wheel over a focused number field changes its value (6000 became 5999.98).
    // Taking focus away first lets the page scroll and leaves the amount untouched.
    inject(DOCUMENT).addEventListener('wheel', (e) => {
      const el = e.target;
      if (el instanceof HTMLInputElement && el.type === 'number' && el === document.activeElement) el.blur();
    }, { passive: true });
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e) => {
        let r = this.route.snapshot;
        while (r.firstChild) r = r.firstChild;
        const data = r.data['seo'] as SeoData | undefined;
        if (data) this.seo.update(data, (e as NavigationEnd).urlAfterRedirects);
      });
  }
}
