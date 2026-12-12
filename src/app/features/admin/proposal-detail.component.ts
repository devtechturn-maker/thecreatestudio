import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { DatePipe, LowerCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminProposalsApi, saveBlob } from '../../core/api/proposals.api';
import { AuthService } from '../../core/api/auth.service';
import { AdminProposal, apiError, formatINR } from '../../core/api/api.models';
import { LedgerApi } from '../../core/api/ledger.api';
import { SignaturePadComponent } from '../../shared/components/signature-pad.component';
import { StatusBadgeComponent } from './status-badge.component';
import { SharePanelComponent } from './share-panel.component';
import { PaymentPanelComponent } from './payment-panel.component';
import { ManualClientFormComponent } from './manual-client-form.component';

@Component({
  selector: 'app-proposal-detail',
  imports: [RouterLink, DatePipe, LowerCasePipe, FormsModule, SignaturePadComponent, StatusBadgeComponent, SharePanelComponent, PaymentPanelComponent, ManualClientFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './proposal-detail.component.html',
  styleUrl: './proposal-detail.component.scss',
})
export class ProposalDetailComponent {
  readonly id = input.required<string>();
  private readonly api = inject(AdminProposalsApi);
  private readonly auth = inject(AuthService);

  protected readonly p = signal<AdminProposal | null>(null);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly busy = signal(false);
  protected readonly signerName = signal('');
  protected readonly signature = signal<string | null>(null);
  protected readonly emailConfigured = signal(false);
  protected readonly emailProblem = signal('');
  protected readonly inr = formatINR;
  protected readonly editing = signal(false);
  private readonly ledger = inject(LedgerApi);
  private readonly received = signal(0);

  /** Monthly clients: each billed month with how much of it is paid (payments fill the oldest month first). */
  protected readonly months = computed(() => {
    const p = this.p();
    if (!p?.monthlyFeePaise || !p.billingStart) return [];
    const fee = p.monthlyFeePaise;
    let left = this.received();
    const [y, m, d] = p.billingStart.split('-').map(Number);
    const rows = [];
    for (let i = 0; i < p.monthsBilled; i++) {
      const due = new Date(Date.UTC(y, m - 1 + i, 1));
      const day = Math.min(d, new Date(Date.UTC(due.getUTCFullYear(), due.getUTCMonth() + 1, 0)).getUTCDate());
      const paid = Math.min(fee, Math.max(left, 0));
      left -= fee;
      rows.push({ label: due.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }), dueOn: `${day} ${due.toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' })}`, paid, fee });
    }
    return rows.reverse(); // newest first
  });
  protected readonly paidAhead = computed(() => {
    const p = this.p();
    return p?.monthlyFeePaise ? Math.max(this.received() - p.monthlyFeePaise * p.monthsBilled, 0) : 0;
  });

  protected monthly(action: 'stop' | 'resume'): void {
    const p = this.p();
    if (!p) return;
    if (action === 'stop' && !confirm(`Stop monthly billing for ${p.clientName}? No new months will be added after this month.`)) return;
    this.api.monthly(p.id, action).subscribe({
      next: (u) => { this.p.set(u); this.notice.set(action === 'stop' ? 'Monthly billing stopped.' : 'Monthly billing resumed.'); this.loadReceived(u.id); },
      error: (e) => this.error.set(apiError(e)),
    });
  }

  private loadReceived(id: string): void {
    this.ledger.account(id).subscribe({ next: (a) => this.received.set(a.balance.paidPaise), error: () => this.received.set(0) });
  }

  protected readonly isDraft = computed(() => this.p()?.status === 'DRAFT');
  protected readonly canCancel = computed(() => ['DRAFT', 'SENT', 'VIEWED'].includes(this.p()?.status ?? ''));

  constructor() {
    effect(() => this.load(this.id()));
    this.api.integrations().subscribe({ next: (s) => { this.emailConfigured.set(s.emailConfigured); this.emailProblem.set(s.emailProblem ?? ''); }, error: (e) => this.emailProblem.set(apiError(e)) });
  }

  protected manualSaved(p: AdminProposal): void {
    this.p.set(p);
    this.loadReceived(p.id);
    this.editing.set(false);
    this.notice.set('Details saved.');
  }

  load(id: string): void {
    this.loadReceived(id);
    this.api.get(id).subscribe({
      next: (p) => {
        this.p.set(p);
        if (!this.signerName()) this.signerName.set(p.ownerSignerName ?? this.auth.user()?.name ?? '');
      },
      error: (e) => this.error.set(apiError(e)),
    });
  }

  sign(): void {
    const sig = this.signature();
    if (!sig || this.signerName().trim().length < 2) {
      this.error.set('Enter your name and draw your signature.');
      return;
    }
    this.run(this.api.sign(this.id(), this.signerName().trim(), sig), 'Signed. You can now send it to the client.');
  }

  send(): void {
    const p = this.p();
    if (!p || !confirm(`Send proposal ${p.number} to ${p.clientEmail}? Its content will be locked.`)) return;
    this.busy.set(true);
    this.error.set('');
    this.api.send(this.id()).subscribe({
      next: (r) => {
        this.p.set(r.proposal);
        this.notice.set(r.emailSent
          ? `Emailed to ${r.proposal.clientEmail}.`
          : `Marked as sent, but the email was not sent. ${r.emailError ?? ''} You can share the link below instead.`);
        this.busy.set(false);
      },
      error: (e) => { this.error.set(apiError(e)); this.busy.set(false); },
    });
  }

  cancel(): void {
    const p = this.p();
    if (!p || !confirm(`Cancel proposal ${p.number}? The client link will stop working.`)) return;
    this.run(this.api.cancel(this.id()), 'Proposal cancelled.');
  }

  downloadPdf(): void {
    const p = this.p();
    if (!p) return;
    this.api.pdf(this.id()).subscribe({
      next: (b) => saveBlob(b, `${p.number}${p.signedPdfHash ? '-signed' : ''}.pdf`),
      error: (e) => this.error.set(apiError(e)),
    });
  }

  private run(obs: ReturnType<AdminProposalsApi['get']>, ok: string): void {
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    obs.subscribe({
      next: (p) => { this.p.set(p); this.notice.set(ok); this.busy.set(false); },
      error: (e) => { this.error.set(apiError(e)); this.busy.set(false); },
    });
  }

  lines(text: string): string[] {
    return text.split(/\r?\n/);
  }

  eventLabel(t: string): string {
    return t.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
  }
}
