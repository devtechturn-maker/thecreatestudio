import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminProposalsApi } from '../../core/api/proposals.api';
import { AdminProposal, apiError } from '../../core/api/api.models';
import { MOBILE_PATTERN, MobileNumberDirective, toMobileDigits } from '../../shared/directives/mobile-number.directive';
import { todayIST } from '../../core/api/ledger.api';

/**
 * Add or edit a manual client: work agreed without a proposal (e.g. friends and relatives).
 * Only the total fee is needed; payments are then recorded on the client's page.
 */
@Component({
  selector: 'app-manual-client-form',
  imports: [ReactiveFormsModule, MobileNumberDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="adm-card mc" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <h2 class="h4">{{ existing() ? 'Edit client details' : 'Add a client without a proposal' }}</h2>
      @if (!existing()) { <p class="muted small">For work agreed directly, e.g. with friends or relatives. You can record cash, UPI or bank payments right after.</p> }
      @if (error()) { <p class="adm-alert" role="alert">{{ error() }}</p> }
      <div class="row">
        <div class="field"><label for="mcName">Client name *</label><input id="mcName" class="input" formControlName="clientName" /></div>
        <div class="field"><label for="mcPhone">Mobile</label><input id="mcPhone" type="tel" class="input" formControlName="clientPhone" appMobileNumber placeholder="10-digit mobile" /></div>
      </div>
      <div class="row">
        <div class="field"><label for="mcEmail">Email</label><input id="mcEmail" type="email" class="input" formControlName="clientEmail" placeholder="Optional" /></div>
        <div class="field"><label for="mcCompany">Company</label><input id="mcCompany" class="input" formControlName="clientCompany" placeholder="Optional" /></div>
      </div>
      <div class="row">
        <div class="field"><label for="mcTitle">Work / project *</label><input id="mcTitle" class="input" formControlName="title" placeholder="e.g. Shop website" /></div>
        <fieldset class="field billing">
          <legend>How do they pay? *</legend>
          <div class="seg">
            <label [class.on]="form.controls.billing.value === 'ONCE'"><input type="radio" formControlName="billing" value="ONCE" /> One-time fee</label>
            <label [class.on]="form.controls.billing.value === 'MONTHLY'"><input type="radio" formControlName="billing" value="MONTHLY" /> Every month</label>
          </div>
        </fieldset>
      </div>
      @if (form.controls.billing.value === 'MONTHLY') {
        <div class="row">
          <div class="field">
            <label for="mcMonthly">Fee per month (₹) *</label>
            <div class="input-affix"><span class="input-affix__sym" aria-hidden="true">₹</span><input id="mcMonthly" type="number" min="1" step="0.01" inputmode="decimal" class="input" formControlName="monthly" /></div>
          </div>
          <div class="field">
            <label for="mcStart">Billing starts on *</label>
            <input id="mcStart" type="date" class="input" formControlName="start" />
            <small>Each month's fee is due on this day of the month.</small>
          </div>
        </div>
      } @else {
        <div class="row">
          <div class="field">
            <label for="mcAmount">Total fee (₹) *</label>
            <div class="input-affix"><span class="input-affix__sym" aria-hidden="true">₹</span><input id="mcAmount" type="number" min="0" step="0.01" inputmode="decimal" class="input" formControlName="amount" /></div>
          </div>
        </div>
      }
      <div class="field"><label for="mcNote">Note</label><textarea id="mcNote" class="input" rows="2" formControlName="note" placeholder="Optional, only you see this"></textarea></div>
      @if (invalidMsg()) { <p class="error-msg">{{ invalidMsg() }}</p> }
      <div class="btn-row">
        <button class="btn btn--primary btn--sm" [disabled]="busy()">{{ busy() ? 'Saving…' : existing() ? 'Save changes' : 'Add client' }}</button>
        <button type="button" class="btn btn--ghost btn--sm" (click)="cancelled.emit()">Cancel</button>
      </div>
    </form>
  `,
  styles: `
    .mc { display: grid; gap: 1rem; margin-bottom: 1.5rem; }
    .row { display: grid; gap: 1rem; }
    @media (min-width: 700px) { .row { grid-template-columns: 1fr 1fr; } }
    .small { font-size: .88rem; }
    .billing { border: 0; padding: 0; margin: 0; min-width: 0; }
    .billing legend { font-family: var(--f-alt); font-weight: 600; font-size: .9rem; margin-bottom: .5rem; padding: 0; }
    .seg { display: flex; flex-wrap: wrap; gap: .5rem; }
    .seg label { display: inline-flex; align-items: center; gap: .45rem; padding: .7rem 1rem; border-radius: 999px; border: 1px solid var(--line-strong); cursor: pointer; font-weight: 600; font-size: .9rem; }
    .seg label.on { background: var(--yellow); color: var(--ink); border-color: var(--yellow); }
    .seg input { accent-color: var(--ink); }
  `,
})
export class ManualClientFormComponent {
  /** Pass a manual client to edit it; leave empty to add a new one. */
  readonly existing = input<AdminProposal | null>(null);
  readonly saved = output<AdminProposal>();
  readonly cancelled = output<void>();

  private readonly api = inject(AdminProposalsApi);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly submitted = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    clientName: ['', [Validators.required, Validators.maxLength(120)]],
    clientPhone: ['', Validators.pattern(MOBILE_PATTERN)],
    clientEmail: ['', [Validators.email, Validators.maxLength(255)]],
    clientCompany: ['', Validators.maxLength(160)],
    title: ['', [Validators.required, Validators.maxLength(200)]],
    billing: ['ONCE' as 'ONCE' | 'MONTHLY'],
    amount: [0, [Validators.required, Validators.min(0)]],
    monthly: [0],
    start: [todayIST()],
    note: ['', Validators.maxLength(2000)],
  });

  protected readonly invalidMsg = computed(() => (this.submitted() && this.form.invalid ? 'Please fill in the name, the work and the fee correctly.' : ''));

  ngOnInit(): void {
    const p = this.existing();
    if (p) {
      this.form.setValue({
        clientName: p.clientName, clientPhone: toMobileDigits(p.clientPhone ?? ''), clientEmail: p.clientEmail ?? '',
        clientCompany: p.clientCompany ?? '', title: p.title, note: p.summary ?? '',
        billing: p.monthlyFeePaise ? 'MONTHLY' : 'ONCE',
        amount: p.monthlyFeePaise ? 0 : p.amountPaise / 100,
        monthly: p.monthlyFeePaise ? p.monthlyFeePaise / 100 : 0,
        start: p.billingStart ?? todayIST(),
      });
    }
  }

  protected save(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const monthly = v.billing === 'MONTHLY';
    if (monthly && (!(Number(v.monthly) > 0) || !v.start)) {
      this.error.set('Enter the fee per month and the day billing starts.');
      return;
    }
    const body = {
      clientName: v.clientName.trim(), clientPhone: v.clientPhone.trim(), clientEmail: v.clientEmail.trim(),
      clientCompany: v.clientCompany.trim(), title: v.title.trim(), note: v.note.trim(),
      amountPaise: monthly ? 0 : Math.round(Number(v.amount) * 100),
      monthlyFeePaise: monthly ? Math.round(Number(v.monthly) * 100) : null,
      billingStart: monthly ? v.start : null,
    };
    const p = this.existing();
    this.busy.set(true);
    this.error.set('');
    (p ? this.api.updateManual(p.id, body) : this.api.createManual(body)).subscribe({
      next: (saved) => this.saved.emit(saved),
      error: (e) => {
        this.error.set(apiError(e));
        this.busy.set(false);
      },
    });
  }
}
