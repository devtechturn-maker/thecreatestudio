import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { IconComponent } from '../../shared/components/icon.component';
import { DropdownComponent } from '../../shared/components/dropdown/dropdown.component';
import { MOBILE_PATTERN, MobileNumberDirective } from '../../shared/directives/mobile-number.directive';
import { Web3FormsService } from '../../core/services/web3forms.service';
import { CONTACT_SERVICES } from '../../core/config/services.data';

type Status = 'idle' | 'sending' | 'success' | 'error';
const COOLDOWN_MS = 60_000;

/**
 * Short enquiry form in the home page hero. Sends through Web3Forms like the Contact page,
 * with the same spam controls (honeypot, minimum fill time, cooldown).
 */
@Component({
  selector: 'app-hero-form',
  imports: [ReactiveFormsModule, IconComponent, DropdownComponent, MobileNumberDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card">
      @if (status() === 'success') {
        <div class="done" role="status" aria-live="polite" tabindex="-1">
          <span class="done__icon"><app-icon name="check" [size]="30" /></span>
          <h2 class="card__title">Thank you!</h2>
          <p>Your request has been sent. We'll get back to you soon.</p>
          <button type="button" class="btn btn--ghost btn--sm" (click)="status.set('idle')">Send another request</button>
        </div>
      } @else {
        <h2 id="hero-form-title" class="card__title">Get a free growth plan</h2>
        <p class="card__sub">Tell us what you need. We'll reply with ideas and next steps.</p>

        <form class="form" [formGroup]="form" (ngSubmit)="submit()" novalidate aria-labelledby="hero-form-title">
          <div class="hp" aria-hidden="true">
            <label for="hf-botcheck">Leave this field empty</label>
            <input id="hf-botcheck" type="checkbox" formControlName="botcheck" tabindex="-1" autocomplete="off" />
          </div>

          <div class="row">
            <div class="field">
              <label for="hf-name">Name <span class="req">*</span></label>
              <input id="hf-name" class="input" formControlName="name" autocomplete="name" placeholder="Your name"
                     [class.is-invalid]="invalid('name')" [attr.aria-invalid]="invalid('name')" aria-describedby="hf-name-err" />
              @if (invalid('name')) { <span id="hf-name-err" class="error-msg" role="alert">Please enter your name.</span> }
            </div>
            <div class="field">
              <label for="hf-phone">Phone <span class="req">*</span></label>
              <input id="hf-phone" type="tel" class="input" formControlName="phone" appMobileNumber autocomplete="tel-national" placeholder="10-digit mobile"
                     [class.is-invalid]="invalid('phone')" [attr.aria-invalid]="invalid('phone')" aria-describedby="hf-phone-err" />
              @if (invalid('phone')) { <span id="hf-phone-err" class="error-msg" role="alert">Enter a 10-digit mobile number.</span> }
            </div>
          </div>

          <div class="field">
            <label for="hf-email">Email <span class="req">*</span></label>
            <input id="hf-email" type="email" class="input" formControlName="email" autocomplete="email" placeholder="you@example.com"
                   [class.is-invalid]="invalid('email')" [attr.aria-invalid]="invalid('email')" aria-describedby="hf-email-err" />
            @if (invalid('email')) { <span id="hf-email-err" class="error-msg" role="alert">Please enter a valid email address.</span> }
          </div>

          <div class="field">
            <span id="hf-service-label" class="dd-label" (click)="services.focus()">Services <span class="req">*</span></span>
            <app-dropdown #services controlId="hf-service" labelId="hf-service-label" errorId="hf-service-err" formControlName="services"
                          placeholder="Select services" noun="services" nounOne="service" [multiple]="true" [options]="options"
                          [invalid]="invalid('services')" />
            @if (invalid('services')) { <span id="hf-service-err" class="error-msg" role="alert">Please select at least one service.</span> }
          </div>

          <div class="field">
            <label for="hf-message">Message <span class="optional">(optional)</span></label>
            <textarea id="hf-message" class="input" formControlName="message" rows="2" placeholder="A line about your business or goal"></textarea>
          </div>

          @if (status() === 'error') {
            <p class="fail" role="alert"><app-icon name="close" [size]="18" /> {{ errorText() }}</p>
          }

          <button type="submit" class="btn btn--primary submit" [disabled]="status() === 'sending'" [attr.aria-busy]="status() === 'sending'">
            @if (status() === 'sending') { <span class="spinner" aria-hidden="true"></span> Sending… } @else { Send my request <app-icon name="arrow" [size]="18" /> }
          </button>
          <p class="note">Sent securely via Web3Forms and used only to reply to you.</p>
        </form>
      }
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .card { position: relative; padding: clamp(1.25rem, 2.6vw, 2rem); border-radius: clamp(22px, 3vw, 32px); background: var(--teal-deep);
      border: 1px solid var(--line-strong); box-shadow: 0 30px 70px rgba(0, 0, 0, .35); }
    .card::before { content: ''; position: absolute; inset: -1px; z-index: -1; border-radius: inherit; background: var(--coral); transform: translate(8px, 8px); }
    .card__title { font-family: var(--f-display); font-size: clamp(1.35rem, 2.2vw, 1.75rem); line-height: 1.15; letter-spacing: -.02em; }
    .card__sub { margin-top: .4rem; color: var(--ice); font-size: .92rem; line-height: 1.45; }
    .form { display: grid; gap: .85rem; margin-top: 1.1rem; }
    .row { display: grid; gap: .85rem; grid-template-columns: minmax(0, 1fr); }
    @media (min-width: 480px) { .row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .field { gap: .35rem; }
    .field label, .dd-label { font-size: .82rem; }
    .dd-label { justify-self: start; font-family: var(--f-alt); font-weight: 600; }
    .input { padding: .75rem .95rem; font-size: .95rem; }
    textarea.input { min-height: 0; resize: vertical; }
    :host ::ng-deep app-dropdown .trigger { min-height: 50px; padding: .6rem .95rem; font-size: .95rem; }
    .req { color: var(--yellow); }
    .optional { color: var(--ice); font-weight: 500; }
    .hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
    .submit { width: 100%; justify-content: center; margin-top: .25rem; }
    .spinner { width: 18px; height: 18px; border-radius: 50%; border: 2px solid rgba(8,34,38,.3); border-top-color: var(--on-accent); animation: spin .7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .note { color: var(--ice); font-size: .75rem; text-align: center; opacity: .85; }
    .fail { display: flex; gap: .5rem; align-items: flex-start; padding: .75rem .9rem; border-radius: 12px; font-size: .85rem;
      background: rgba(248,113,113,.1); border: 1px solid rgba(248,113,113,.4); color: #fecaca; }
    .done { display: grid; gap: .8rem; justify-items: start; padding: 1rem 0; }
    .done p { color: var(--ice); }
    .done__icon { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: var(--yellow); color: var(--ink); }
  `,
})
export class HeroFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(Web3FormsService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly options = CONTACT_SERVICES;
  protected readonly status = signal<Status>('idle');
  protected readonly errorText = signal('');
  private readonly openedAt = Date.now();
  private lastSent = 0;

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.pattern(MOBILE_PATTERN)]],
    email: ['', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
    services: this.fb.nonNullable.control<string[]>([], Validators.required),
    message: ['', Validators.maxLength(2000)],
    botcheck: [false],
  });

  /** Moves focus to the first field (used by the hero's "Get a free growth plan" button). */
  focusFirst(): void {
    const first = this.host.nativeElement.querySelector<HTMLElement>('#hf-name');
    this.host.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => first?.focus({ preventScroll: true }), 350);
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected submit(): void {
    if (this.status() === 'sending') return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.status.set('idle');
      setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.is-invalid')?.focus());
      return;
    }
    const v = this.form.getRawValue();
    if (v.botcheck || Date.now() - this.openedAt < 3000) return this.fail('Your request could not be processed. Please try again in a moment.');
    if (Date.now() - this.lastSent < COOLDOWN_MS) return this.fail('You just sent a request. Please wait a minute before sending another.');
    if (!this.api.isConfigured) return this.fail('The form is not set up yet. Please use the Contact page or reach us directly.');

    this.status.set('sending');
    this.form.disable({ emitEvent: false });
    this.api
      .submit({
        name: v.name.trim(),
        company: '',
        email: v.email.trim(),
        phone: v.phone,
        service_required: v.services.length === 1 ? v.services[0] : `${v.services.join(', ')} (${v.services.length} services)`,
        social_media_accounts: '',
        project_budget: 'Not asked (home page quick form)',
        message: v.message.trim() ? `[Home page form] ${v.message.trim()}` : '[Home page form] No message added.',
        preferred_contact_method: 'Not asked (home page quick form)',
        botcheck: v.botcheck,
      })
      .pipe(finalize(() => this.form.enable({ emitEvent: false })))
      .subscribe({
        next: () => {
          this.lastSent = Date.now();
          this.status.set('success');
          this.form.reset({ botcheck: false });
        },
        error: (err: unknown) => {
          let msg = 'Something went wrong while sending. Please try again, or use the Contact page.';
          if (err instanceof HttpErrorResponse && err.status === 0) msg = 'Network error. Please check your connection and try again.';
          else if (err instanceof HttpErrorResponse && err.error?.message) msg = `Could not send: ${err.error.message}`;
          else if (err instanceof Error && err.message) msg = `Could not send: ${err.message}`;
          this.fail(msg);
        },
      });
  }

  private fail(msg: string): void {
    this.errorText.set(msg);
    this.status.set('error');
  }
}
