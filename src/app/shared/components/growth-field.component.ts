import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, afterNextRender, inject, input, viewChild } from '@angular/core';
import { MotionService } from '../../core/services/motion.service';

const GAP = 15; // px between lines
const REACH = 110; // px around the pointer that reacts

/**
 * Signature backdrop: a field of thin lines that rises from left to right like a growth curve,
 * sways slowly and lifts under the pointer. Decorative only. Sleeps while off screen and is
 * drawn once, without movement, for visitors who prefer reduced motion.
 */
@Component({
  selector: 'app-growth-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
    canvas { display: block; width: 100%; height: 100%; }
  `,
})
export class GrowthFieldComponent implements OnDestroy {
  /** 'dark': light lines for deep teal sections. 'yellow': ink lines for the yellow section. */
  readonly tone = input<'dark' | 'yellow'>('dark');

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motion = inject(MotionService);
  private cleanup?: () => void;

  constructor() {
    afterNextRender(() => this.start());
  }

  private start(): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    const host = this.host.nativeElement;
    const area = host.parentElement; // listens to the whole section, since this layer ignores the pointer
    if (!ctx || !area) return;

    const still = this.motion.reduced;
    const [line, lit] = this.tone() === 'dark' ? ['128, 228, 208', '254, 225, 25'] : ['26, 21, 1', '26, 21, 1'];
    let w = 0, h = 0, raf = 0, visible = false, grown = still ? 1 : 0, last = 0;
    let px = -9999, tx = -9999, heat = 0, hot = false; // smoothed pointer x, its target, and strength

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.5;
      const count = Math.ceil(w / GAP);
      const peak = w >= 700 ? 0.66 : this.tone() === 'yellow' ? 0.3 : 0.45; // keep clear of the text on phones
      for (let i = 0; i <= count; i++) {
        const x = i * GAP + 0.5;
        const t = x / w;
        const own = Math.min(1, Math.max(0, grown * 1.7 - t * 0.7)); // lines grow in from left to right
        const eased = 1 - Math.pow(1 - own, 3);
        const sway = Math.sin(t * 9 + time * 0.55) * 0.035 + Math.sin(t * 23 - time * 0.8) * 0.018;
        const near = heat * Math.exp(-((x - px) ** 2) / (2 * REACH ** 2));
        const y = h - h * (0.07 + peak * Math.pow(t, 2.1) + sway + near * 0.13) * eased;
        const g = ctx.createLinearGradient(0, y, 0, h);
        const color = near > 0.25 ? lit : line;
        g.addColorStop(0, `rgba(${color}, ${0.34 + near * 0.6})`);
        g.addColorStop(1, `rgba(${color}, ${0.02 + near * 0.06})`);
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(${color}, ${0.6 + near * 0.4})`;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    };

    const frame = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000 || 0);
      last = ms;
      if (grown < 1 && !document.body.classList.contains('is-loading')) grown = Math.min(1, grown + dt / 1.8);
      px += (tx - px) * Math.min(1, dt * 9);
      heat += ((hot ? 1 : 0) - heat) * Math.min(1, dt * 5);
      draw(ms / 1000);
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      cancelAnimationFrame(raf);
      if (visible && !still) raf = requestAnimationFrame(frame);
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(last / 1000);
    });
    resize.observe(host);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    seen.observe(host);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX - area.getBoundingClientRect().left;
      if (!hot && heat < 0.05) px = tx;
      hot = true;
    };
    const leave = () => (hot = false);
    if (!still) {
      area.addEventListener('pointermove', move, { passive: true });
      area.addEventListener('pointerleave', leave);
    }
    this.cleanup = () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
    };
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
