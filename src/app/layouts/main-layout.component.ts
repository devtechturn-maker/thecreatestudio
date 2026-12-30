import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../shared/components/navbar/navbar.component';
import { FooterComponent } from '../shared/components/footer.component';
import { FloatingActionsComponent } from '../shared/components/floating-actions.component';
import { MotionService } from '../core/services/motion.service';

/** Site shell: navbar, animated route outlet (page transitions), footer, floating actions. */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, FloatingActionsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main" (click)="skip($event)">Skip to content</a>
    <app-navbar />
    <div class="curtain" #curtain aria-hidden="true"></div>
    <main id="main" class="t-light" tabindex="-1" #main>
      <router-outlet (activate)="onActivate()" />
    </main>
    <app-footer />
    <app-floating-actions />
  `,
  styles: `
    main { display: block; outline: none; min-height: 60vh; background: var(--bg); }
    .curtain { position: fixed; inset: 0; z-index: 95; background: #062d34; border-bottom: 6px solid var(--yellow); transform: translateY(-101%); pointer-events: none; }
  `,
})
export class MainLayoutComponent {
  private readonly motion = inject(MotionService);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly curtain = viewChild.required<ElementRef<HTMLElement>>('curtain');
  private first = true;

  onActivate(): void {
    const { gsap, ScrollTrigger } = this.motion;
    if (this.first || this.motion.reduced) {
      this.first = false;
      this.motion.refresh();
      return;
    }
    // Page transition: a panel in the hero's own colour lifts away while the new headline rises.
    gsap.timeline({ onComplete: () => ScrollTrigger.refresh() })
      .fromTo(this.curtain().nativeElement, { yPercent: 0, y: 0 }, { yPercent: -101, duration: 0.75, ease: 'power4.inOut' });
  }

  skip(e: Event): void {
    e.preventDefault();
    this.main().nativeElement.focus();
  }
}
