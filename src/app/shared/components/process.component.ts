import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

/** Numbered steps joined by a line that fills as the visitor scrolls. */
@Component({
  selector: 'app-process',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol [class.three]="steps().length !== 4">
      @for (s of steps(); track s.title; let i = $index) {
        <li>
          <span class="track" aria-hidden="true"><i class="fill"></i></span>
          <div class="body">
            <h3>{{ i + 1 }}. {{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </div>
        </li>
      }
    </ol>
  `,
  styles: `
    ol { list-style: none; margin: 0; padding: 0; display: grid; }
    li { display: grid; grid-template-columns: 3px 1fr; gap: 1.5rem; }
    .track { background: var(--line-strong); }
    .fill { display: block; width: 100%; height: 100%; background: var(--yellow); transform-origin: 0 0; }
    .body { padding-block: .1rem 2.5rem; }
    li:last-child .body { padding-bottom: 0; }
    h3 { font-size: clamp(1.3rem, 2vw, 1.75rem); }
    p { margin-top: .6rem; color: var(--text-2); max-width: 34ch; }
    @media (min-width: 800px) {
      ol { grid-template-columns: repeat(4, 1fr); }
      ol.three { grid-template-columns: repeat(3, 1fr); row-gap: 3.5rem; }
      li { grid-template-columns: 1fr; grid-template-rows: 3px 1fr; }
      .body { padding: 0 1.75rem 0 0; }
    }
  `,
})
export class ProcessComponent implements OnDestroy {
  readonly steps = input.required<{ title: string; text: string }[]>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private mm?: gsap.MatchMedia;

  constructor() {
    afterNextRender(() => {
      if (this.motion.reduced) return;
      const { gsap } = this.motion;
      const root = this.host.nativeElement;
      const build = (axis: 'scaleX' | 'scaleY') => {
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root, start: 'top 78%', end: axis === 'scaleY' ? 'bottom 65%' : 'top 30%', scrub: 0.6 } });
        root.querySelectorAll('li').forEach((li) => {
          tl.from(li.querySelector('.fill'), { [axis]: 0, duration: 1 }).from(li.querySelector('.body'), { opacity: 0.3, duration: 0.5 }, '<');
        });
      };
      this.mm = gsap.matchMedia();
      this.mm.add('(min-width: 800px)', () => build('scaleX'));
      this.mm.add('(max-width: 799.98px)', () => build('scaleY'));
    });
  }

  ngOnDestroy(): void {
    this.mm?.revert();
  }
}
