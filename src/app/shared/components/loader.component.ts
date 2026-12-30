import { ChangeDetectionStrategy, Component, DOCUMENT, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';
import { BrandComponent } from './brand.component';

/** Short first-visit intro: the logo appears, then the panel lifts off the page. Once per session. */
@Component({
  selector: 'app-loader',
  imports: [BrandComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  @if (visible()) {
    <div class="loader t-dark" role="status" aria-live="polite">
      <span class="sr-only">Loading TheCreateStudio</span>
      <div class="mark" aria-hidden="true"><app-brand [large]="true" /></div>
    </div>
  }`,
  styles: `
    .loader { position: fixed; inset: 0; z-index: 9999; background: var(--bg); display: grid; place-content: center; border-bottom: 6px solid var(--yellow); }
  `,
})
export class LoaderComponent {
  protected readonly visible = signal(true);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private readonly doc = inject(DOCUMENT);

  constructor() {
    afterNextRender(() => {
      const el = this.host.nativeElement.querySelector<HTMLElement>('.loader');
      const ready = () => this.doc.body.classList.remove('is-loading');
      const finish = () => {
        ready();
        this.visible.set(false);
      };
      // Safety net: never block the page for long.
      setTimeout(finish, 3500);
      let seen = false;
      try {
        seen = sessionStorage.getItem('tcs-loaded') === '1';
        sessionStorage.setItem('tcs-loaded', '1');
      } catch { /* storage unavailable */ }
      if (this.motion.reduced || !el || seen) {
        setTimeout(finish, 60);
        return;
      }
      this.motion.gsap.timeline({ onComplete: finish })
        .from(el.querySelector('.mark'), { autoAlpha: 0, scale: 0.94, duration: 0.6, ease: 'power3.out' })
        .to(el.querySelector('.mark'), { y: -40, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, '+=0.45')
        .to(el, { yPercent: -101, duration: 0.8, ease: 'power4.inOut', onStart: () => { setTimeout(ready, 250); } }, '-=0.15');
    });
  }
}
