import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

export type RevealVariant = 'up' | 'fade' | 'mask' | 'stagger' | 'image';

/**
 * Scroll-triggered reveal. Usage:
 *   <div appReveal>…</div>
 *   <ul appReveal="stagger"><li data-reveal-item>…</li></ul>
 *   <h2 appReveal="mask"><span class="line"><span>Text</span></span></h2>
 * Waits for the page loader, and all tweens & ScrollTriggers are reverted when the host is destroyed.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnDestroy {
  readonly appReveal = input<RevealVariant | ''>('');
  readonly revealDelay = input(0);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private ctx?: gsap.Context;
  private destroyed = false;

  constructor() {
    afterNextRender(() => this.init());
  }

  private init(): void {
    const host = this.el.nativeElement;
    if (this.motion.reduced) return;
    const { gsap, ScrollTrigger } = this.motion;

    this.ctx = gsap.context(() => {
      const tween = this.build(host).delay(this.revealDelay());
      ScrollTrigger.create({
        trigger: host, start: 'top 88%', once: true,
        onEnter: () => void this.motion.whenLoaded().then(() => { if (!this.destroyed) tween.play(); }),
      });
    }, host);
  }

  private build(host: HTMLElement): gsap.core.Tween {
    const { gsap } = this.motion;
    const base = { paused: true, ease: 'power3.out' };
    switch (this.appReveal() || 'up') {
      case 'stagger':
        return gsap.from(host.querySelectorAll('[data-reveal-item]'), { ...base, y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.07, clearProps: 'all' });
      case 'mask': {
        const lines = host.querySelectorAll('.line > span');
        return gsap.from(lines.length ? lines : host, { ...base, yPercent: 120, duration: 1.1, ease: 'power4.out', stagger: 0.11 });
      }
      case 'image':
        return gsap.fromTo(host, { clipPath: 'inset(100% 0% 0% 0%)' }, { ...base, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut', clearProps: 'clipPath' });
      case 'fade':
        return gsap.from(host, { ...base, autoAlpha: 0, duration: 1 });
      default:
        return gsap.from(host, { ...base, y: 32, autoAlpha: 0, duration: 0.9, clearProps: 'all' });
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.ctx?.revert();
  }
}
