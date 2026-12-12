package in.thecreatestudio.backend.proposal;

import in.thecreatestudio.backend.common.ApiException;
import in.thecreatestudio.backend.common.ClientInfo;
import in.thecreatestudio.backend.common.Hashing;
import jakarta.persistence.Basic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;

/** A proposal / service agreement sent to a client for acceptance and e-signature. */
@Entity
@Table(name = "proposal")
public class Proposal {

    static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Kolkata");

    @Id
    private UUID id;

    @Column(nullable = false, unique = true)
    private String number;

    @Column(nullable = false)
    private String title;

    @Column(name = "client_name", nullable = false)
    private String clientName;

    @Column(name = "client_email", nullable = false)
    private String clientEmail;

    @Column(name = "client_phone")
    private String clientPhone;

    @Column(name = "client_company")
    private String clientCompany;

    @Column(nullable = false, columnDefinition = "text")
    private String summary;

    @Column(nullable = false, columnDefinition = "text")
    private String scope;

    @Column(nullable = false, columnDefinition = "text")
    private String terms;

    @Column(nullable = false, length = 3)
    private String currency = "INR";

    @Column(name = "amount_paise", nullable = false)
    private long amountPaise;

    @Column(name = "advance_paise", nullable = false)
    private long advancePaise;

    @Column(name = "valid_until")
    private LocalDate validUntil;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProposalStatus status;

    @Column(name = "public_token", nullable = false, unique = true)
    private String publicToken;

    @Column(name = "content_hash")
    private String contentHash;

    @Column(name = "owner_signer_name")
    private String ownerSignerName;

    @Column(name = "owner_signature", columnDefinition = "text")
    private String ownerSignature;

    @Column(name = "owner_signed_at")
    private Instant ownerSignedAt;

    @Column(name = "owner_signed_ip")
    private String ownerSignedIp;

    @Column(name = "client_signer_name")
    private String clientSignerName;

    @Column(name = "client_signature", columnDefinition = "text")
    private String clientSignature;

    @Column(name = "client_signed_at")
    private Instant clientSignedAt;

    @Column(name = "client_signed_ip")
    private String clientSignedIp;

    @Column(name = "client_user_agent")
    private String clientUserAgent;

    @Column(name = "terms_accepted_at")
    private Instant termsAcceptedAt;

    @Column(name = "sent_at")
    private Instant sentAt;

    @Column(name = "first_viewed_at")
    private Instant firstViewedAt;

    @Column(name = "requested_total_paise")
    private Long requestedTotalPaise;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "due_note")
    private String dueNote;

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Basic(fetch = FetchType.LAZY)
    @Column(name = "signed_pdf")
    private byte[] signedPdf;

    @Column(name = "signed_pdf_hash")
    private String signedPdfHash;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    private long version;

    /** Work agreed without a proposal: no signing, no PDF, no client link — payments only. */
    @Column(nullable = false)
    private boolean manual;

    /** Monthly billing (manual clients only): this fee is due on the start day of every month. */
    @Column(name = "monthly_fee_paise")
    private Long monthlyFeePaise;

    @Column(name = "billing_start")
    private LocalDate billingStart;

    /** Last day billed; null while monthly billing is running. */
    @Column(name = "billing_end")
    private LocalDate billingEnd;

    protected Proposal() {}

    Proposal(String number) {
        this.id = UUID.randomUUID();
        this.number = number;
        this.status = ProposalStatus.DRAFT;
        this.publicToken = Hashing.randomToken(32);
        this.createdAt = Instant.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    void touch() {
        this.updatedAt = Instant.now();
    }

    /** A manual client starts "signed" so payments can be recorded right away. */
    static Proposal manual(String number, ManualClient c) {
        Proposal p = new Proposal(number);
        p.manual = true;
        p.summary = "";
        p.scope = "";
        p.terms = "";
        p.advancePaise = 0;
        p.applyManual(c, 0);
        p.status = ProposalStatus.SIGNED;
        return p;
    }

    /** Edits a manual client's details. The fee cannot go below what has already been received. */
    void applyManual(ManualClient c, long receivedPaise) {
        if (!manual) throw ApiException.conflict("Only manual clients can be edited this way.");
        boolean monthly = c.monthlyFeePaise() != null;
        if (monthly) {
            if (c.monthlyFeePaise() <= 0) throw ApiException.badRequest("Enter the monthly fee.");
            if (c.billingStart() == null) throw ApiException.badRequest("Choose the month billing starts.");
            if (billingEnd != null && billingEnd.isBefore(c.billingStart())) throw ApiException.badRequest("Billing was stopped before that start date.");
        } else if (c.amountPaise() < receivedPaise) {
            throw ApiException.badRequest("The total fee cannot be less than the " + PdfService.formatMoney(receivedPaise, getCurrency()) + " already received.");
        }
        this.title = c.title().trim();
        this.clientName = c.clientName().trim();
        this.clientEmail = c.clientEmail() == null || c.clientEmail().isBlank() ? null : c.clientEmail().trim().toLowerCase();
        this.clientPhone = c.clientPhone() == null || c.clientPhone().isBlank() ? null : c.clientPhone().trim();
        this.clientCompany = c.clientCompany() == null || c.clientCompany().isBlank() ? null : c.clientCompany().trim();
        this.summary = c.note() == null ? "" : c.note().trim();
        if (monthly) {
            this.monthlyFeePaise = c.monthlyFeePaise();
            this.billingStart = c.billingStart();
            this.amountPaise = 0; // the total is calculated from the months billed
            this.requestedTotalPaise = null;
            this.dueDate = null;
            this.dueNote = null;
        } else {
            this.monthlyFeePaise = null;
            this.billingStart = null;
            this.billingEnd = null;
            this.amountPaise = c.amountPaise();
            if (requestedTotalPaise != null && requestedTotalPaise > amountPaise) requestedTotalPaise = amountPaise;
        }
    }

    boolean isMonthly() {
        return monthlyFeePaise != null;
    }

    /** Months whose start day has arrived, from billingStart up to today (or the day billing stopped). */
    long monthsBilled(LocalDate today) {
        if (!isMonthly()) return 0;
        LocalDate upTo = billingEnd != null && billingEnd.isBefore(today) ? billingEnd : today;
        return upTo.isBefore(billingStart) ? 0 : java.time.temporal.ChronoUnit.MONTHS.between(billingStart, upTo) + 1;
    }

    /** Stops adding new months; months already started stay billed. */
    void stopMonthly(LocalDate today) {
        if (!isMonthly()) throw ApiException.conflict("This client is not billed monthly.");
        if (billingEnd != null) throw ApiException.conflict("Monthly billing is already stopped.");
        this.billingEnd = today.isBefore(billingStart) ? billingStart : today;
    }

    void resumeMonthly() {
        if (!isMonthly()) throw ApiException.conflict("This client is not billed monthly.");
        this.billingEnd = null;
    }

    boolean isManual() {
        return manual;
    }

    // ---------------------------------------------------------------- behaviour

    void updateContent(ProposalContent c) {
        requireStatus("edited", ProposalStatus.DRAFT);
        if (c.advancePaise() > c.amountPaise()) throw ApiException.badRequest("Advance cannot be more than the total amount.");
        this.title = c.title();
        this.clientName = c.clientName();
        this.clientEmail = c.clientEmail().trim().toLowerCase();
        this.clientPhone = c.clientPhone();
        this.clientCompany = c.clientCompany();
        this.summary = c.summary();
        this.scope = c.scope();
        this.terms = c.terms();
        this.amountPaise = c.amountPaise();
        this.advancePaise = c.advancePaise();
        this.validUntil = c.validUntil();
        // Any edit invalidates an earlier owner signature: the owner must re-sign what they send.
        clearOwnerSignature();
    }

    void ownerSign(String signerName, String signaturePng, ClientInfo info) {
        requireStatus("signed by you", ProposalStatus.DRAFT);
        this.ownerSignerName = signerName;
        this.ownerSignature = signaturePng;
        this.ownerSignedAt = Instant.now();
        this.ownerSignedIp = info.ip();
        this.contentHash = computeContentHash();
    }

    void markSent() {
        requireStatus("sent", ProposalStatus.DRAFT);
        if (ownerSignature == null) throw ApiException.conflict("Please sign the proposal before sending it.");
        if (!computeContentHash().equals(contentHash)) throw ApiException.conflict("Content changed after signing. Please sign again.");
        this.status = ProposalStatus.SENT;
        this.sentAt = Instant.now();
    }

    /** Returns true the first time the client opens the link. */
    boolean markViewed() {
        if (status == ProposalStatus.SENT) {
            status = ProposalStatus.VIEWED;
            firstViewedAt = Instant.now();
            return true;
        }
        return false;
    }

    void clientSign(String signerName, String signaturePng, ClientInfo info) {
        requireStatus("signed", ProposalStatus.SENT, ProposalStatus.VIEWED);
        if (isExpired()) throw ApiException.conflict("This proposal has expired. Please contact us for an updated proposal.");
        if (!computeContentHash().equals(contentHash)) throw ApiException.conflict("This proposal can no longer be signed. Please contact us.");
        Instant now = Instant.now();
        this.termsAcceptedAt = now;
        this.clientSignerName = signerName;
        this.clientSignature = signaturePng;
        this.clientSignedAt = now;
        this.clientSignedIp = info.ip();
        this.clientUserAgent = info.userAgent();
        if (firstViewedAt == null) firstViewedAt = now;
        this.status = ProposalStatus.SIGNED;
    }

    void attachSignedPdf(byte[] pdf) {
        this.signedPdf = pdf;
        this.signedPdfHash = Hashing.sha256Hex(pdf);
    }

    /** PAID means the whole fee has been received; cancelling a payment re-opens it. */
    void syncPaid(long receivedPaise) {
        long total = getAmountPaise();
        // A monthly client is only "paid" once billing has stopped and every billed month is paid.
        boolean complete = total > 0 && receivedPaise >= total && (!isMonthly() || billingEnd != null);
        if (status == ProposalStatus.SIGNED && complete) {
            status = ProposalStatus.PAID;
            paidAt = Instant.now();
        } else if (status == ProposalStatus.PAID && !complete) {
            status = ProposalStatus.SIGNED;
            paidAt = null;
        }
        touch(); // always bump the version, even when the status is unchanged
    }

    void requestPayment(long requestedTotal, LocalDate by, String note) {
        this.requestedTotalPaise = requestedTotal;
        this.dueDate = by;
        this.dueNote = note;
    }

    /** Amount the client should pay now: what was requested so far, minus what was received. */
    long dueNow(long receivedPaise) {
        if (status != ProposalStatus.SIGNED) return 0;
        if (isMonthly()) return Math.max(getAmountPaise() - receivedPaise, 0);
        long requested = requestedTotalPaise == null ? advancePaise : requestedTotalPaise;
        return Math.max(Math.min(requested, amountPaise) - receivedPaise, 0);
    }

    void cancel() {
        requireStatus("cancelled", ProposalStatus.DRAFT, ProposalStatus.SENT, ProposalStatus.VIEWED);
        this.status = ProposalStatus.CANCELLED;
        this.cancelledAt = Instant.now();
    }

    boolean isExpired() {
        return validUntil != null && LocalDate.now(BUSINESS_ZONE).isAfter(validUntil);
    }

    /** SHA-256 of everything the client agrees to — proves the signed text was not altered. */
    String computeContentHash() {
        String canonical = String.join("\u001F",
                number, nz(title), nz(clientName), nz(clientEmail), nz(clientPhone), nz(clientCompany),
                nz(summary), nz(scope), nz(terms), currency, Long.toString(amountPaise), Long.toString(advancePaise),
                validUntil == null ? "" : validUntil.toString());
        return Hashing.sha256Hex(canonical);
    }

    private void clearOwnerSignature() {
        this.ownerSignerName = null;
        this.ownerSignature = null;
        this.ownerSignedAt = null;
        this.ownerSignedIp = null;
        this.contentHash = null;
    }

    private void requireStatus(String action, ProposalStatus... allowed) {
        for (ProposalStatus s : allowed) if (s == status) return;
        throw ApiException.conflict("A proposal in status " + status + " cannot be " + action + ".");
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }

    // ---------------------------------------------------------------- getters

    public UUID getId() { return id; }
    public String getNumber() { return number; }
    public String getTitle() { return title; }
    public String getClientName() { return clientName; }
    public String getClientEmail() { return clientEmail; }
    public String getClientPhone() { return clientPhone; }
    public String getClientCompany() { return clientCompany; }
    public String getSummary() { return summary; }
    public String getScope() { return scope; }
    public String getTerms() { return terms; }
    public String getCurrency() { return currency; }
    /** For monthly clients: fee × months billed so far (today in India). */
    public long getAmountPaise() { return isMonthly() ? monthlyFeePaise * monthsBilled(LocalDate.now(BUSINESS_ZONE)) : amountPaise; }
    public Long getMonthlyFeePaise() { return monthlyFeePaise; }
    public LocalDate getBillingStart() { return billingStart; }
    public LocalDate getBillingEnd() { return billingEnd; }
    public long getAdvancePaise() { return advancePaise; }
    public LocalDate getValidUntil() { return validUntil; }
    public ProposalStatus getStatus() { return status; }
    public String getPublicToken() { return publicToken; }
    public String getContentHash() { return contentHash; }
    public String getOwnerSignerName() { return ownerSignerName; }
    public String getOwnerSignature() { return ownerSignature; }
    public Instant getOwnerSignedAt() { return ownerSignedAt; }
    public String getOwnerSignedIp() { return ownerSignedIp; }
    public String getClientSignerName() { return clientSignerName; }
    public String getClientSignature() { return clientSignature; }
    public Instant getClientSignedAt() { return clientSignedAt; }
    public String getClientSignedIp() { return clientSignedIp; }
    public String getClientUserAgent() { return clientUserAgent; }
    public Instant getTermsAcceptedAt() { return termsAcceptedAt; }
    public Instant getSentAt() { return sentAt; }
    public Instant getFirstViewedAt() { return firstViewedAt; }
    public LocalDate getDueDate() { return dueDate; }
    public String getDueNote() { return dueNote; }
    public Instant getPaidAt() { return paidAt; }
    public Instant getCancelledAt() { return cancelledAt; }
    public byte[] getSignedPdf() { return signedPdf; }
    public String getSignedPdfHash() { return signedPdfHash; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
