import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../shared/components/navbar/navbar.component';
import { FooterComponent } from '../shared/components/footer.component';
import { FloatingActionsComponent } from '../shared/components/floating-actions.component';
import { MotionService } from '../core/services/motion.service';

/** Site shell: navbar, page, footer, floating actions. */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, FloatingActionsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main" (click)="skip($event)">Skip to content</a>
    <app-navbar />
    <main id="main" class="t-light" tabindex="-1" #main>
      <router-outlet (activate)="onActivate()" />
    </main>
    <app-footer />
    <app-floating-actions />
  `,
  styles: `
    main { display: block; outline: none; min-height: 60vh; background: var(--bg); }
  `,
})
export class MainLayoutComponent {
  private readonly motion = inject(MotionService);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  onActivate(): void {
    this.motion.refresh();
  }

  skip(e: Event): void {
    e.preventDefault();
    this.main().nativeElement.focus();
  }
}
