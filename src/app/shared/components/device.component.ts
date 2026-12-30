import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** A real screenshot inside a plain browser window or phone frame. */
@Component({
  selector: 'app-device',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'kind()' },
  template: `
    @if (kind() === 'browser') { <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span>{{ url() }}</span></div> }
    <img [src]="src()" [alt]="alt()" [attr.width]="kind() === 'browser' ? 1440 : 540" [attr.height]="kind() === 'browser' ? 900 : 1200" loading="lazy" />
  `,
  styles: `
    :host { display: block; overflow: hidden; background: #fff; box-shadow: 0 24px 60px -12px rgba(2, 24, 28, .42); }
    :host(.browser) { border-radius: 12px; }
    :host(.phone) { border: clamp(5px, .5vw, 7px) solid #0b1a1d; border-radius: clamp(20px, 2.4vw, 32px); background: #0b1a1d; }
    :host(.phone) img { border-radius: clamp(14px, 1.9vw, 25px); }
    img { width: 100%; height: auto; }
    .bar { display: flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; background: #e6eeed; }
    i { width: 8px; height: 8px; border-radius: 50%; background: #b3c5c4; }
    span { margin-left: 8px; padding: 2px 12px; border-radius: 6px; background: #fff; color: #48666b; font-size: 12px; line-height: 1.5; }
    span:empty { display: none; }
  `,
})
export class DeviceComponent {
  readonly kind = input.required<'browser' | 'phone'>();
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly url = input('');
}
