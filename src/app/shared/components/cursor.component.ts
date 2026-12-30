import { ChangeDetectionStrategy, Component, DOCUMENT, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

/** "View" badge that follows the mouse over project images ([data-cursor="view"]). Desktop only. */
@Component({
  selector: 'app-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="badge" aria-hidden="true"><span>View</span></div>`,
  styles: `
    :host { position: fixed; inset: 0; z-index: 900; pointer-events: none; }
    .badge { position: fixed; top: 0; left: 0; }
    span { display: grid; place-items: center; width: 84px; height: 84px; margin: -42px 0 0 -42px; border-radius: 50%; background: var(--yellow); color: var(--ink); font-weight: 650; transform: scale(0); transition: transform .4s var(--ease); }
    :host(.is-on) span { transform: none; }
  `,
})
export class CursorComponent implements OnDestroy {
  private readonly motion = inject(MotionService);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private cleanup?: () => void;

  constructor() {
    afterNextRender(() => {
      if (!this.motion.finePointer || this.motion.reduced) return;
      const root = this.host.nativeElement;
      const badge = root.querySelector('.badge');
      const x = this.motion.gsap.quickTo(badge, 'x', { duration: 0.35, ease: 'power3' });
      const y = this.motion.gsap.quickTo(badge, 'y', { duration: 0.35, ease: 'power3' });
      const move = (e: PointerEvent) => {
        x(e.clientX);
        y(e.clientY);
        root.classList.toggle('is-on', e.pointerType === 'mouse' && e.target instanceof Element && !!e.target.closest('[data-cursor="view"]'));
      };
      this.doc.addEventListener('pointermove', move, { passive: true });
      this.cleanup = () => this.doc.removeEventListener('pointermove', move);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
