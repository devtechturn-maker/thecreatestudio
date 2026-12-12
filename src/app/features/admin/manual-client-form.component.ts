import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminProposalsApi } from '../../core/api/proposals.api';
import { AdminProposal, apiError } from '../../core/api/api.models';
import { MOBILE_PATTERN, MobileNumberDirective, toMobileDigits } from '../../shared/directives/mobile-number.directive';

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
        <div class="field">
          <label for="mcAmount">Total fee (₹) *</label>
          <div class="input-affix"><span class="input-affix__sym" aria-hidden="true">₹</span><input id="mcAmount" type="number" min="0" step="0.01" inputmode="decimal" class="input" formControlName="amount" /></div>
        </div>
      </div>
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
    amount: [0, [Validators.required, Validators.min(0)]],
    note: ['', Validators.maxLength(2000)],
  });

  protected readonly invalidMsg = computed(() => (this.submitted() && this.form.invalid ? 'Please fill in the name, the work and the total fee correctly.' : ''));

  ngOnInit(): void {
    const p = this.existing();
    if (p) {
      this.form.setValue({
        clientName: p.clientName, clientPhone: toMobileDigits(p.clientPhone ?? ''), clientEmail: p.clientEmail ?? '',
        clientCompany: p.clientCompany ?? '', title: p.title, amount: p.amountPaise / 100, note: p.summary ?? '',
      });
    }
  }

  protected save(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body = {
      clientName: v.clientName.trim(), clientPhone: v.clientPhone.trim(), clientEmail: v.clientEmail.trim(),
      clientCompany: v.clientCompany.trim(), title: v.title.trim(), amountPaise: Math.round(Number(v.amount) * 100), note: v.note.trim(),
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
